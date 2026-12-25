"""Tope DURO de pausas en la pista de voz (Adnan, 2026-11-22: "pausas extrañas de como 1 segundo que hacen que el
espectador pierda el hilo").

Mide los silencios REALES del audio (energía cada 10 ms, no los huecos de Whisper), contando como silencio también
las respiraciones y colas flojas (todo lo que está > REL dB por debajo del nivel de la voz).

check  -> FALLA (exit 1) si algún silencio interno supera el tope. mix_plantilla.py lo llama antes de mezclar, así
          que sin pasar el check no hay public/mix/<tema>.wav y Remotion no puede renderizar.
          python3 -I tools/voz/pausas.py check public/voice/<tema>.wav [--max 0.30] [--hook 4 --hook-max 0.22]
          --contador <s>: hay una cuenta atrás a propósito que empieza en ese segundo; esa pausa no cuenta
fix    -> deja cada silencio interno más largo que --keep en --keep s, cortando SOLO por el centro del silencio
          (nunca dentro de una palabra), con fundidos de 10 ms. No acelera. No toca la cola final.
          python3 -I tools/voz/pausas.py fix raw.wav public/voice/<tema>.wav [--keep 0.16] [--words in.json out.json]
"""
import json, subprocess, sys
import numpy as np

SR = 44100
FR = 0.010  # 10 ms


def arg(name, default, cast=float):
    a = sys.argv
    return cast(a[a.index(name) + 1]) if name in a else default


def load(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).copy()


def silencios(y, rel=24.0, floor=-50.0, minlen=0.08):
    hop = int(FR * SR)
    n = len(y) // hop
    fr = y[: n * hop].reshape(n, hop)
    db = 20 * np.log10(np.sqrt((fr ** 2).mean(axis=1)) + 1e-9)
    voz = np.percentile(db[db > floor], 90) if (db > floor).any() else 0
    thr = max(floor, voz - rel)
    sil = db < thr
    runs, i = [], 0
    while i < n:
        if sil[i]:
            j = i
            while j < n and sil[j]:
                j += 1
            if (j - i) * FR >= minlen:
                runs.append([i * FR, j * FR])
            i = j
        else:
            i += 1
    dur = len(y) / SR
    # internos = ni el silencio inicial ni el final
    internos = [r for r in runs if r[0] > 0.02 and r[1] < dur - 0.02]
    return runs, internos, dur, voz, thr


def cmd_check(path):
    mx, hook, hmx, rel = arg("--max", 0.30), arg("--hook", 4.0), arg("--hook-max", 0.22), arg("--rel", 24.0)
    y = load(path)
    _, internos, dur, voz, thr = silencios(y, rel)
    cont = arg("--contador", -1.0)
    internos = [(a, b) for a, b in internos if not a <= cont <= b]
    malos = []
    for a, b in internos:
        cap = hmx if a < hook else mx
        if b - a > cap + 1e-6:
            malos.append((a, b, cap))
    largos = sorted(((b - a) for a, b in internos), reverse=True)[:5]
    print(f"{path}: {dur:.2f}s, voz {voz:.1f} dBFS, silencio < {thr:.1f} dBFS, {len(internos)} pausas, "
          f"las 5 más largas: {[round(x, 2) for x in largos]}")
    for a, b, cap in malos:
        print(f"  PAUSA LARGA {a:6.2f}s-{b:6.2f}s = {b-a:.2f}s (tope {cap:.2f}s{' en el gancho' if cap == hmx else ''})")
    if malos:
        print(f"FALLA: {len(malos)} pausas por encima del tope. Arreglar con: python3 -I tools/voz/pausas.py fix <raw> <out>")
        sys.exit(1)
    print("OK: ninguna pausa supera el tope")


def cmd_fix(src, out):
    keep, rel = arg("--keep", 0.16), arg("--rel", 24.0)
    y = load(src)
    runs, internos, dur, _, _ = silencios(y, rel)
    f = int(0.010 * SR)
    ramp = np.linspace(0, 1, f, dtype=np.float32)
    cortes = []  # (t_ini_quitado, t_fin_quitado)
    if runs and runs[0][0] <= 0.02 and runs[0][1] > 0.06:
        cortes.append((0.0, runs[0][1] - 0.05))  # deja 50 ms antes de la primera palabra
    for a, b in internos:
        if b - a > keep:
            m = (a + b) / 2
            cortes.append((m - (b - a - keep) / 2, m + (b - a - keep) / 2))
    if runs and runs[-1][1] >= dur - 0.02 and runs[-1][1] - runs[-1][0] > 0.45:
        cortes.append((runs[-1][0] + 0.40, dur))  # cola: se deja 0,4 s, la última palabra nunca se toca
    parts, cur = [], 0
    for a, b in cortes:
        ia, ib = int(a * SR), int(b * SR)
        s = y[cur:ia].copy()
        if len(s) > 2 * f and cur > 0:
            s[:f] *= ramp
        if len(s) > 2 * f:
            s[-f:] *= ramp[::-1]
        parts.append(s)
        cur = ib
    s = y[cur:].copy()
    if len(s) > 2 * f and cur > 0:
        s[:f] *= ramp
    parts.append(s)
    z = np.concatenate(parts)
    pcm = (np.clip(z, -1, 1) * 32767).astype(np.int16).tobytes()
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", "-", out],
                   input=pcm, check=True)
    print(f"{dur:.2f}s -> {len(z)/SR:.2f}s ({len(cortes)} recortes, pausas internas a {keep}s)")
    if "--words" in sys.argv:
        wi, wo = sys.argv[sys.argv.index("--words") + 1: sys.argv.index("--words") + 3]

        def remap(t):
            q = 0.0
            for a, b in cortes:
                if t >= b:
                    q += b - a
                elif t > a:
                    q += t - a
            return round(t - q, 3)

        d = json.load(open(wi, encoding="utf-8"))
        ws = d["words"] if isinstance(d, dict) else d
        for w in ws:
            w["start"], w["end"] = remap(w["start"]), remap(w["end"])
        json.dump(d, open(wo, "w", encoding="utf-8"), ensure_ascii=False)


if __name__ == "__main__":
    if len(sys.argv) < 3 or sys.argv[1] not in ("check", "fix"):
        print(__doc__); sys.exit(2)
    cmd_check(sys.argv[2]) if sys.argv[1] == "check" else cmd_fix(sys.argv[2], sys.argv[3])
