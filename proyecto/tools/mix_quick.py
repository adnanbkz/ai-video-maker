"""Mezcla del reel "Quick Sort con capibaras" (sin voz): SFX del banco variado en cada evento de la traza.
Los tiempos salen de src/quick.events.json (generado desde src/quick/quickSort.ts, ver formatos/algoritmo-animales.md).
Uso: python3 tools/mix_quick.py  ->  public/mix/bubble.wav
"""
import json, os, subprocess, sys, wave
import numpy as np

ROOT = os.path.join(os.path.dirname(__file__), "..")
SR = 44100
TEMA = "quick"
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sfx_banco import Banco

banco = Banco(TEMA)
d = json.load(open(os.path.join(ROOT, "src/quick.events.json")))
dur = d["total"] + 0.6
mixbuf = np.zeros(int(dur * SR) + SR)


def cue(t, name, gain, rate=1.0):
    x = banco.get(name) * gain
    if rate != 1.0:  # cambio de tono simple (más agudo = salto más gracioso)
        idx = np.arange(0, len(x), rate)
        x = np.interp(idx, np.arange(len(x)), x)
    i = int(max(0, t) * SR)
    n = min(len(x), len(mixbuf) - i)
    mixbuf[i : i + n] += x[:n]


cue(0.0, "whoosh", 0.22)
cue(0.15, "pop", 0.2)
saltos = 0
for e in d["ev"]:
    t = e["t"]
    if e["fin"]:
        cue(t, "typing", 0.18)
        cue(t + 0.15, "success", 0.32)
        cue(t + 0.15, "boom", 0.18)
        for k in range(6):
            cue(t + 0.2 + k * 0.09, "pop", 0.16, 1.0 + k * 0.08)
        cue(t + 0.6, "ding", 0.22)
        continue
    if e.get("piv"):
        # aparece el pivote (gema dorada)
        cue(t, "ding", 0.16, 1.25)
        cue(t + 0.02, "pop", 0.14, 0.9)
    if e["swap"]:
        saltos += 1
        # despegue agudo + barrido + aterrizaje
        cue(t, "pop", 0.26, 1.15 + (saltos % 4) * 0.06)
        cue(t + 0.03, "swipe", 0.12)
        cue(t + e["dur"] * 0.9, "tap", 0.24)
    elif e["cmp"]:
        cue(t, "tap", 0.11, 1.2)
    if e["fijo"]:
        cue(t + 0.05, "ding", 0.2)

peak = np.max(np.abs(mixbuf))
x = mixbuf / max(peak, 1e-9) * 0.95
thr = 0.6
over = np.abs(x) > thr
x[over] = np.sign(x[over]) * (thr + (1 - thr) * np.tanh((np.abs(x[over]) - thr) / (1 - thr)))
fade = int(0.3 * SR)
x[-fade:] *= np.linspace(1, 0, fade)
os.makedirs(os.path.join(ROOT, "public/mix"), exist_ok=True)
raw = os.path.join(ROOT, "public/mix/_raw.wav")
with wave.open(raw, "w") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((x * 32767 * 0.9).astype(np.int16).tobytes())
out = os.path.join(ROOT, f"public/mix/{TEMA}.wav")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af", "loudnorm=I=-16:TP=-1.5:LRA=11",
                "-ar", str(SR), "-ac", "2", out], check=True)
os.remove(raw)
banco.guardar()
print("ok", out, saltos, "saltos")
