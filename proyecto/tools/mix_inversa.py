"""PLANTILLA de mezcla: voz + efectos VARIADOS del banco (tools/sfx_banco.py) en una sola pista sin distorsión.

Copiar a tools/mix_<tema>.py, cambiar TEMA y escribir los cue() del reel.
Uso: python3 tools/mix_<tema>.py
Salida: public/mix/<tema>.wav (normalizada a -14 LUFS, pico real -1.5 dB, con ffmpeg loudnorm)
"""
import json, os, re, subprocess, sys, unicodedata, wave

import numpy as np

ROOT = os.path.join(os.path.dirname(__file__), "..")
SR = 44100
TEMA = "inversa"
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sfx_banco import Banco

banco = Banco(TEMA)  # cada reel elige variantes distintas (las menos usadas antes)


def read_wav(path):
    with wave.open(path) as w:
        assert w.getframerate() == SR, path
        x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32768
        if w.getnchannels() == 2:
            x = x.reshape(-1, 2).mean(axis=1)
    return x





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


voice = read_wav(os.path.join(ROOT, "voz/inversa.wav"))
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
W = json.load(open(os.path.join(ROOT, "src/words_inv.json"), encoding="utf-8"))
S = lambda i: W[i]["s"]
cue(0.0, "impact", 0.15); cue(0.05, "glitch", 0.1)
cue(S(4), "error", 0.09); cue(S(4) + 0.2, "stamp", 0.12)
cue(S(12), "pop", 0.09); cue(S(15), "boom", 0.11)
cue(S(16) - 0.15, "whoosh", 0.1); cue(S(19) + 0.3, "tap", 0.08); cue(S(25), "error", 0.08); cue(S(27), "swipe", 0.08)
cue(S(30) - 0.15, "whoosh", 0.1); cue(S(35) - 0.25, "pop", 0.09); cue(S(33), "stamp", 0.12)
for k in range(3): cue(S(40) + k * 0.15, "ding", 0.06)
cue(S(41) - 0.15, "whoosh", 0.1); cue(S(45), "pop", 0.09); cue(S(51), "tap", 0.08); cue(S(53), "pop", 0.09)
cue(S(55) - 0.15, "swipe", 0.09); cue(S(59), "typing", 0.06); cue(S(62), "typing", 0.06); cue(S(65), "success", 0.08)
cue(S(66) - 0.15, "impact", 0.15); cue(S(72), "riser", 0.07); cue(S(75), "whoosh", 0.09)
cue(S(79) - 0.1, "whoosh", 0.1); cue(S(79), "pop", 0.08); cue(S(83), "pop", 0.08); cue(S(86), "laser", 0.07); cue(S(91), "error", 0.07); cue(S(99), "glitch", 0.07)
cue(S(100) - 0.15, "whoosh", 0.1); cue(S(105), "swipe", 0.08); cue(S(110), "error", 0.07)
cue(S(111) - 0.1, "whoosh", 0.1); cue(S(118), "alarm", 0.06)
cue(S(121) - 0.1, "whoosh", 0.09); cue(S(124), "typing", 0.06); cue(S(126), "success", 0.09)
cue(S(129) - 0.15, "impact", 0.16); cue(S(133), "boom", 0.1); cue(S(142), "stamp", 0.12)
cue(S(143) - 0.15, "whoosh", 0.1); cue(S(147), "pop", 0.08); cue(S(149), "pop", 0.08)
cue(S(150) - 0.1, "swipe", 0.09); cue(S(153), "tap", 0.07); cue(S(154), "tap", 0.07); cue(S(156), "tap", 0.07)
cue(S(159) - 0.1, "whoosh", 0.1); cue(S(161), "laser", 0.06)
cue(S(165), "whoosh", 0.1); cue(S(170), "pop", 0.08); cue(S(176) + 0.2, "impact", 0.12); cue(S(176) + 0.2, "stamp", 0.12)
cue(S(178) - 0.1, "whoosh", 0.1)
for k in range(8): cue(S(178) + k * 0.05, "pop", 0.05)
cue(S(187), "tap", 0.1); cue(S(187) + 1.4, "ding", 0.08)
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
