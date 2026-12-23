"""PLANTILLA de mezcla: voz + efectos VARIADOS del banco (tools/sfx_banco.py) en una sola pista sin distorsión.

Copiar a tools/reels/mix_<tema>.py, cambiar TEMA y escribir los cue() del reel.
Uso: python3 tools/reels/mix_<tema>.py
Salida: public/mix/<tema>.wav (normalizada a -14 LUFS, pico real -1.5 dB, con ffmpeg loudnorm)
"""
import json, os, re, subprocess, sys, unicodedata, wave

import numpy as np

ROOT = os.path.join(os.path.dirname(__file__), "../..")
SR = 44100
TEMA = "hackeo-sap"
sys.path.insert(0, os.path.join(ROOT, "tools"))
from sfx_banco import Banco

banco = Banco(TEMA)  # cada reel elige variantes distintas (las menos usadas antes)


def read_wav(path):
    with wave.open(path) as w:
        assert w.getframerate() == SR, path
        x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32768
        if w.getnchannels() == 2:
            x = x.reshape(-1, 2).mean(axis=1)
    return x


timing = json.load(open(os.path.join(ROOT, f"src/reels/{TEMA}/timing.json"), encoding="utf-8"))


def norm(s):
    s = unicodedata.normalize("NFD", s.lower())
    s = "".join(ch for ch in s if unicodedata.category(ch) != "Mn")
    s = re.sub(r"[^a-z0-9.]", "", s)
    return s.rstrip(".")


def at(word, n=0):
    # mismo criterio que makeA() en src/kit/motion.tsx: n-ésima vez que se dice (admite "a|b")
    alts = [norm(a) for a in word.split("|")]
    hits = [w["start"] for w in timing["words"] if norm(w["w"]) in alts]
    return hits[n]


# TOPE DURO DE PAUSAS (2026-11-22): si la voz tiene algún silencio > 0,30 s (0,22 s en el gancho) no se mezcla,
# así no existe public/mix/<tema>.wav y el render no puede salir. Arreglar con tools/voz/pausas.py fix.
_chk = subprocess.run([sys.executable, "-I", os.path.join(ROOT, "tools/voz/pausas.py"), "check",
                       os.path.join(ROOT, f"public/voice/{TEMA}.wav")])
if _chk.returncode != 0:
    sys.exit("ABORTADO: la voz tiene pausas largas. Nada de mezclar ni renderizar hasta arreglarlo.")
voice = read_wav(os.path.join(ROOT, f"public/voice/{TEMA}.wav"))
dur = len(voice) / SR + 2.0
mixbuf = np.zeros(int(dur * SR) + SR)

# voz: filtro paso alto suave (quita retumbe) y normalización a pico 0.7
v = voice - np.convolve(voice, np.ones(200) / 200, mode="same")
v = v / np.max(np.abs(v)) * 0.7
mixbuf[: len(v)] += v

def cue(t, name, gain):
    x = banco.get(name) * gain  # cada llamada = otra variante
    i = int(max(0, t) * SR)
    n = min(len(x), len(mixbuf) - i)
    mixbuf[i : i + n] += x[:n]


# colchón ambiental en bucle con fundidos
pad = banco.get("pad")
pos = 0
while pos < len(mixbuf):
    n = min(len(pad), len(mixbuf) - pos)
    mixbuf[pos : pos + n] += pad[:n] * 0.03
    pos += len(pad) - int(1.5 * SR)

# SFX bajos (0.05-0.12 con voz). Categorías: whoosh pop tap ding impact boom stamp riser glitch typing success
# error swipe camera cash laser alarm (+ pad/engine/latido/siren antiguos). Ejemplos:
S = [0.0, 0.12, 0.48, 0.6, 0.76, 0.96, 1.38, 1.5, 1.68, 1.88, 1.98, 2.22, 2.34, 2.62, 2.78, 2.9, 3.14, 3.36, 3.44, 3.52, 3.86, 4.04, 4.18, 4.3, 4.54, 4.82, 5.02, 5.24, 5.76, 6.22, 6.72, 7.24, 7.8, 7.96, 8.18, 8.52, 8.68, 8.94, 9.06, 9.72, 9.82, 9.94, 10.38, 10.56, 10.8, 11.4, 11.66, 11.88, 11.94, 12.14, 12.26, 12.36, 12.88, 13.0, 13.5, 13.56, 13.72, 13.86, 14.64, 14.96, 15.12, 15.3, 15.46, 15.64, 15.82, 16.22, 16.4, 16.84, 16.98, 17.18, 17.38, 17.54, 17.7, 17.86, 18.38, 18.48, 18.62, 18.92, 19.36, 19.62, 20.36, 20.4, 20.54, 20.7, 20.98, 21.38, 21.54, 22.02, 22.16, 22.22, 22.6, 22.72, 23.1, 23.16, 23.26, 23.42, 23.76, 23.86, 23.94, 24.18, 24.68, 24.84, 25.02, 25.08, 25.2, 25.48, 25.8, 25.94, 26.2, 26.38, 26.52, 26.68, 27.06, 27.64, 27.74, 27.98, 28.08, 28.12, 28.84, 28.94, 29.04, 29.14, 29.22, 29.42, 29.74, 29.86, 29.96, 30.08, 30.3, 30.52, 30.8, 31.5, 31.6, 32.04, 32.22, 32.48, 32.58, 33.08, 33.1, 33.44, 33.54, 33.72, 34.12, 34.12, 34.28, 34.34, 34.66, 35.12, 35.62, 35.76, 36.46, 36.48, 36.6, 37.1, 37.34, 37.62, 38.12, 38.24, 38.64, 38.7, 38.78, 39.1, 39.22, 39.28, 39.42, 39.7, 39.9, 40.08, 40.68, 40.76, 40.88, 41.24, 41.36, 41.48, 41.66, 42.36, 42.56, 42.9, 42.96, 43.14, 43.76, 43.88, 44.02, 44.24, 44.58, 44.84, 45.14, 45.34, 45.52, 45.7, 45.9, 46.42, 46.8, 46.9, 46.98, 47.22, 47.36, 47.52, 47.62, 48.04, 48.28, 48.42, 48.52, 48.88, 49.36, 49.6, 49.74, 49.92, 50.2, 50.28, 50.38, 50.94, 51.02, 51.18, 51.22, 51.88, 52.26, 52.66, 52.8, 52.94]
cue(0.0, "glitch", 0.12)
cue(S[1] + 0.1, "stamp", 0.1)
cue(0.2, "alarm", 0.05)
cue(S[11] - 0.2, "whoosh", 0.08)
cue(S[15], "pop", 0.07)
cue(S[20] - 0.2, "whoosh", 0.07)
cue(S[23], "impact", 0.08)
for k in [28, 29, 30, 31]:
    cue(S[k] - 0.1, "tap", 0.08)
cue(S[32] - 0.2, "whoosh", 0.07)
cue(S[34], "error", 0.08)
cue(S[39] - 0.2, "swipe", 0.09)
cue(S[45] - 0.2, "whoosh", 0.08)
cue(S[48], "glitch", 0.09)
cue(S[52] - 0.2, "swipe", 0.08)
cue(S[54], "error", 0.07)
cue(S[58] - 0.2, "impact", 0.09)
cue(S[60], "cash", 0.05)
cue(S[67] - 0.2, "whoosh", 0.08)
cue(S[76], "success", 0.06)
cue(S[80] - 0.2, "typing", 0.07)
cue(S[86], "stamp", 0.1)
cue(S[92] - 0.1, "boom", 0.11)
cue(S[106] - 0.2, "typing", 0.07)
cue(S[108], "laser", 0.05)
cue(S[113] - 0.2, "whoosh", 0.07)
cue(S[117], "stamp", 0.09)
cue(S[118] - 0.2, "swipe", 0.09)
cue(S[129], "impact", 0.08)
cue(S[131] - 0.2, "whoosh", 0.07)
cue(S[135], "ding", 0.06)
cue(S[137] - 0.2, "whoosh", 0.07)
cue(S[142], "error", 0.07)
cue(S[147], "error", 0.07)
cue(S[150] - 0.2, "swipe", 0.08)
cue(S[158] - 0.2, "whoosh", 0.07)
cue(S[164], "success", 0.06)
cue(S[168] - 0.2, "whoosh", 0.07)
cue(S[180] - 0.2, "impact", 0.09)
cue(S[183], "stamp", 0.08)
cue(S[191] - 0.2, "whoosh", 0.07)
cue(S[199] - 0.2, "glitch", 0.08)
cue(S[215] - 0.2, "whoosh", 0.08)
cue(S[216] + 0.35, "tap", 0.12)

# limitador suave: compresión de picos por encima de 0.9 (sin recorte duro)
peak = np.max(np.abs(mixbuf))
x = mixbuf / max(peak, 1e-9) * 0.95
thr = 0.6
over = np.abs(x) > thr
x[over] = np.sign(x[over]) * (thr + (1 - thr) * np.tanh((np.abs(x[over]) - thr) / (1 - thr)))
fade = int(0.4 * SR)
x[-fade:] *= np.linspace(1, 0, fade)

os.makedirs(os.path.join(ROOT, "public/mix"), exist_ok=True)
raw = os.path.join(ROOT, "public/mix/_raw.wav")
with wave.open(raw, "w") as w:
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((x * 32767 * 0.9).astype(np.int16).tobytes())

out = os.path.join(ROOT, f"public/mix/{TEMA}.wav")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11,volume=1.5dB",
                "-ar", str(SR), "-ac", "2", out], check=True)
os.remove(raw)
banco.guardar()
print("ok", out)
