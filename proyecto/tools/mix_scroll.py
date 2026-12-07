"""Mezcla la voz + efectos de sonido (generados con Python) en una sola pista sin distorsión.

Uso: python3 tools/mix_scroll.py
Salida: public/mix/scroll-driven.wav (normalizada a -14 LUFS, pico real -1.5 dB, con ffmpeg loudnorm)
"""
import json, os, re, subprocess, unicodedata, wave

import numpy as np

ROOT = os.path.join(os.path.dirname(__file__), "..")
SR = 44100


def read_wav(path):
    with wave.open(path) as w:
        assert w.getframerate() == SR, path
        x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32768
        if w.getnchannels() == 2:
            x = x.reshape(-1, 2).mean(axis=1)
    return x


timing = json.load(open(os.path.join(ROOT, "src/scroll.timing.json"), encoding="utf-8"))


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


voice = read_wav(os.path.join(ROOT, "public/voice/scroll-driven.wav"))
dur = len(voice) / SR + 1.5
mixbuf = np.zeros(int(dur * SR) + SR)

# voz: filtro paso alto suave (quita retumbe) y normalización a pico 0.7
v = voice - np.convolve(voice, np.ones(200) / 200, mode="same")
v = v / np.max(np.abs(v)) * 0.7
mixbuf[: len(v)] += v

sfx = {}


def S(name):
    if name not in sfx:
        sfx[name] = read_wav(os.path.join(ROOT, "public/sfx", name + ".wav"))
    return sfx[name]


def cue(t, name, gain):
    x = S(name) * gain
    i = int(max(0, t) * SR)
    n = min(len(x), len(mixbuf) - i)
    mixbuf[i : i + n] += x[:n]


# colchón ambiental en bucle con fundidos
pad = S("pad")
pos = 0
while pos < len(mixbuf):
    n = min(len(pad), len(mixbuf) - pos)
    mixbuf[pos : pos + n] += pad[:n] * 0.03
    pos += len(pad) - int(1.5 * SR)

# SFX bajos (0.05-0.11): whoosh en cada barrido, pop/ding en cada cosa que entra
cue(0.02, "whoosh", 0.08)
for k in range(5):
    cue(0.3 + k * 0.6, "tap", 0.03)
cue(at("javascript") - 0.05, "pop", 0.08)
cue(at("javascript") + 0.25, "stamp", 0.09)

for w, n in [("como",0),("pero",0),("que",0),("porque",0),("llama",0),("scroll",2),("view",0),("guardalo",0)]:
    cue(at(w, n) - 0.35, "whoosh", 0.08)
cue(at("hasta") - 0.2, "pop", 0.07)
cue(at("librerias") + 0.25, "impact", 0.07)
cue(at("librerias") + 0.45, "impact", 0.06)
cue(at("pesadas") + 0.2, "boom", 0.08)
for k in range(10):
    cue(at("escuchando") + k * 0.12, "tap", 0.035)
cue(at("dedo") - 0.3, "alarm", 0.03)
cue(at("chrome") - 0.1, "pop", 0.08)
cue(at("chrome") + 0.2, "ding", 0.06)
cue(at("safari") - 0.1, "pop", 0.08)
cue(at("safari") + 0.2, "ding", 0.06)
cue(at("fin") - 0.1, "riser", 0.05)
cue(at("firefox") - 0.1, "impact", 0.1)
cue(at("firefox") + 0.2, "success", 0.08)
cue(at("detras") - 0.1, "flip", 0.08)
cue(at("animacion") - 0.1, "typing", 0.05)
cue(at("css") - 0.2, "pop", 0.07)
cue(at("sin") - 0.05, "stamp", 0.1)
cue(at("reloj", 1) + 0.15, "glitch", 0.05)
cue(at("scroll", 1), "whoosh", 0.06)
cue(at("animation") - 0.1, "typing", 0.05)
cue(at("timeline") + 0.2, "ding", 0.07)
cue(at("scroll", 2) - 0.05, "pop", 0.08)
cue(at("view") - 0.05, "pop", 0.08)
cue(at("entra") - 0.1, "ding", 0.05)
cue(at("guardalo") - 0.05, "success", 0.07)
cue(at("sigueme") - 0.2, "whoosh", 0.08)
cue(at("sigueme") + 0.8, "tap", 0.1)
cue(at("sigueme") + 0.85, "success", 0.07)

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

out = os.path.join(ROOT, "public/mix/scroll-driven.wav")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11,volume=1.5dB",
                "-ar", str(SR), "-ac", "2", out], check=True)
os.remove(raw)
print("ok", out)
