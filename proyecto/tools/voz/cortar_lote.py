"""Saca muchos guiones de UNA grabación larga (lote de 30 guiones, 2026-12-24).

Entrada: la grabación en WAV mono 44,1 kHz a -8 dB, una lista de cortes JSON y el texto de los guiones.
  cortes.json = {"1": {"r": [inicio, fin], "c": [[quitar_desde, quitar_hasta], ...]}, ...}  (segundos de la grabación)
En "c" van las tomas repetidas (siempre se queda la última buena). Cada punto se ajusta solo al silencio más cercano (±0,12 s).
Después: volumen parejo, sin respiraciones ni huecos (tighten.py + pausas.py) y velocidad guion a guion
para que todos vayan al mismo ritmo (OBJ palabras por minuto, entre MIN y MAX).
Pasa del tope habitual de 1,1x solo porque en este lote Adnan leyó lento a propósito para que se acelerase.

Para encontrar las repeticiones hay que transcribir FRASE A FRASE (cortando por silencios):
con el audio seguido, Whisper se calla los arranques en falso.

python3 -I tools/voz/cortar_lote.py <grabacion.wav> <cortes.json> <guiones.txt> <carpeta_salida> [solo,estos,numeros]
"""
import json, os, re, subprocess, sys, tempfile, wave
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
SR, OBJ, MIN, MAX = 44100, 232, 1.08, 1.22


def ff(*a):
    return subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-y", *a], capture_output=True, text=True, check=True).stderr


def leer(p):
    with wave.open(p) as f:
        if (f.getframerate(), f.getnchannels(), f.getsampwidth()) != (SR, 1, 2):
            sys.exit(f"{p}: tiene que ser WAV mono de 16 bits a {SR} Hz")
        return np.frombuffer(f.readframes(f.getnframes()), np.int16).astype(np.float64) / 32768


def main():
    src, cortes, guiones, out = sys.argv[1:5]
    x = leer(src)
    C = json.load(open(cortes, encoding="utf-8"))
    txt = open(guiones, encoding="utf-8").read()
    solo = sys.argv[5].split(",") if len(sys.argv) > 5 else list(C)
    os.makedirs(out, exist_ok=True)
    n = len(x) // 441
    e = 20 * np.log10(np.sqrt((x[: n * 441].reshape(-1, 441) ** 2).mean(1)) + 1e-9)
    e = np.convolve(e, np.ones(3) / 3, "same")

    def snap(t, r=0.12):
        a, b = max(0, int((t - r) * 100)), min(n, int((t + r) * 100))
        return (a + int(e[a:b].argmin())) / 100

    F = int(0.012 * SR)
    ramp = np.linspace(0, 1, F)
    for k in solo:
        d = C[k]
        pts = [snap(d["r"][0])] + [snap(t) for c in d["c"] for t in c] + [snap(min(d["r"][1], n / 100 - 0.13))]
        seg = []
        for a, b in zip(pts[::2], pts[1::2]):
            s = x[int(a * SR): int(b * SR)].copy()
            s[:F] *= ramp
            s[-F:] *= ramp[::-1]
            seg.append(s)
        with tempfile.TemporaryDirectory() as t:
            sel, pre, lim, base = (f"{t}/{q}.wav" for q in ("sel", "pre", "lim", "base"))
            with wave.open(sel, "w") as f:
                f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR)
                f.writeframes((np.concatenate(seg) * 32767).astype(np.int16).tobytes())
            I = float(re.findall(r"I:\s+(-[\d.]+) LUFS", ff("-i", sel, "-af", "highpass=f=70,ebur128", "-f", "null", "-"))[-1])
            ff("-i", sel, "-af", f"highpass=f=70,volume={-17 - I}dB,alimiter=limit=0.8:level=0", "-ar", str(SR), "-ac", "1", pre)
            subprocess.run([sys.executable, f"{HERE}/../tighten.py", pre, lim, "1.0", "0.28", "0.18"], check=True,
                           env={**os.environ, "THRESH": "-38", "CLEANGAP": "1"}, stdout=subprocess.DEVNULL)
            subprocess.run([sys.executable, f"{HERE}/pausas.py", "fix", lim, base, "--keep", "0.17"], check=True, stdout=subprocess.DEVNULL)
            pal = len(re.search(rf"^{k}\. .*?\n\n(.*?)(?=\n\n\n|\Z)", txt, re.S | re.M)[1].split())
            dur = len(leer(base)) / SR
            v = round(min(MAX, max(MIN, OBJ / (pal / dur * 60))), 2)
            af = f"atempo={v},loudnorm=I=-16:TP=-1.5:LRA=11"
            r = ff("-i", base, "-af", af + ":print_format=json", "-f", "null", "-")
            j = json.loads(r[r.rindex("{"): r.rindex("}") + 1])
            af += (f":measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}"
                   f":measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true")
            ff("-i", base, "-af", af, "-ar", str(SR), "-ac", "1", f"{out}/{int(k):02d}.wav")
        print(f"{k}: {dur / v:.1f} s a {v}x")


if __name__ == "__main__":
    if len(sys.argv) < 5:
        print(__doc__); sys.exit(2)
    main()
