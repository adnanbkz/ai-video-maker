"""Recorta las pausas de la voz y la acelera sin cambiar el tono (Adnan, 2026-10-24).
Cada silencio de más de MAXP s se deja en KEEP s (con fundidos cortos para que no se note el corte)
y luego se aplica atempo. Uso:
python3 tools/tighten.py voice_src/<tema>_raw.wav public/voice/<tema>.wav [tempo=1.12] [maxpausa=0.22] [deja=0.10] [words_in.json words_out.json]
Con words_in/words_out (voz de ElevenLabs transcrita ANTES de recortar, 2026-10-27) recoloca los tiempos de cada palabra
en el audio recortado, así no hace falta volver a transcribir.
Versión natural (OpenCode, 2026-10-26): tempo 1.0, maxpausa 0.38, deja 0.22.
Sin suspiros (PS5, 2026-10-27): THRESH=-32 (umbral de silencio en dB, por defecto -38) para que las respiraciones
cuenten como pausa y se recorten; CLEANGAP=1 deja cada hueco en silencio limpio (sin restos de respiración; no combinarlo con words_in/words_out).
OJO con las voces grabadas flojas (lote de 30, 2026-12-25): a -38 dB todavía suenan finales de palabra, y con CLEANGAP=1 se
los come (113 cortes raros en 30 vídeos). Primero mirar el fondo: si está a -75 dB, el umbral va cerca de -60 dB del bruto.
"""
import os, re, subprocess, sys, wave
import numpy as np

src, out = sys.argv[1:3]
tempo = float(sys.argv[3]) if len(sys.argv) > 3 else 1.12
MAXP = float(sys.argv[4]) if len(sys.argv) > 4 else 0.22
KEEP = float(sys.argv[5]) if len(sys.argv) > 5 else 0.10
FADE = 0.012

log = subprocess.run(["ffmpeg", "-i", src, "-af", f"silencedetect=noise={os.environ.get('THRESH', '-38')}dB:d=0.12", "-f", "null", "-"],
                     capture_output=True, text=True).stderr
st = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", log)]
en = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", log)]
with wave.open(src) as w:
    sr = w.getframerate()
    x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32768
dur = len(x) / sr
if len(en) < len(st):
    en.append(dur)
# juntar silencios pegados (silencedetect a veces los parte)
sil = []
for a, b in zip(st, en):
    if sil and a - sil[-1][1] < 0.03:
        sil[-1][1] = b
    else:
        sil.append([a, b])

CLEAN = os.environ.get("CLEANGAP") == "1"
segs, gaps, cur = [], [], 0.0
for a, b in sil:
    lead = a <= 0.01
    tail = b >= dur - 0.01
    keep = 0.04 if lead else 0.25 if tail else KEEP
    if b - a <= max(MAXP, keep):
        continue
    # se conserva la mitad del hueco a cada lado del corte
    if CLEAN and not lead and not tail:
        # hueco limpio: 60 ms de cola, silencio digital y 40 ms antes de la palabra (sin respiraciones)
        segs.append((cur, a + 0.06))
        gaps.append(max(0.0, keep - 0.10))
        cur = b - 0.04
        continue
    segs.append((cur, a + keep / 2))
    gaps.append(0.0)
    cur = b - keep / 2
segs.append((cur, dur))

f = int(FADE * sr)
ramp = np.linspace(0, 1, f)
parts = []
for k, (a, b) in enumerate(segs):
    s = x[int(a * sr):int(b * sr)].copy()
    if len(s) > 2 * f:
        s[:f] *= ramp
        s[-f:] *= ramp[::-1]
    parts.append(s)
    if k < len(gaps) and gaps[k] > 0:
        parts.append(np.zeros(int(gaps[k] * sr)))
y = np.concatenate(parts)
tmp = out + ".tmp.wav"
with wave.open(tmp, "w") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr)
    w.writeframes((np.clip(y, -1, 1) * 32767).astype(np.int16).tobytes())
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-af", f"atempo={tempo}", "-ar", "44100", out], check=True)
subprocess.run(["rm", tmp])
if len(sys.argv) > 7:
    # tiempo original -> tiempo en el audio recortado y acelerado
    offs, acc = [], 0.0
    for a, b in segs:
        offs.append((a, b, acc))
        acc += b - a

    def remap(t):
        for a, b, o in offs:
            if t < b:
                return (o + max(0.0, t - a)) / tempo
        return acc / tempo

    import json
    d = json.load(open(sys.argv[6], encoding="utf-8"))
    for w in d["words"]:
        w["start"], w["end"] = round(remap(w["start"]), 3), round(remap(w["end"]), 3)
    json.dump(d, open(sys.argv[7], "w", encoding="utf-8"), ensure_ascii=False)
print(f"{dur:.2f}s -> {len(y)/sr:.2f}s sin pausas -> {len(y)/sr/tempo:.2f}s a {tempo}x ({len(segs)-1} cortes)")
