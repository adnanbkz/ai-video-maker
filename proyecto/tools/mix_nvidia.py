"""Mezcla la voz + efectos de sonido (generados con Python) en una sola pista sin distorsión.

Uso: python3 tools/mix_nvidia.py
Salida: public/mix/nvidia-steamos.wav (normalizada a -14 LUFS, pico real -1.5 dB, con ffmpeg loudnorm)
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


timing = json.load(open(os.path.join(ROOT, "src/nvidia-steamos.timing.json"), encoding="utf-8"))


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


voice = read_wav(os.path.join(ROOT, "public/voice/nvidia-steamos.wav"))
dur = len(voice) / SR + 2.0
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

# SFX bajos (0.05-0.12); whoosh en cada cambio de bloque
cue(0.0, "whoosh", 0.1)
for k in range(7):
    cue(0.15 + k * 0.22, "pop", 0.05)
cue(at("nvidia", 0), "ding", 0.06)
cue(at("sistema") - 0.05, "pop", 0.07)
cue(at("lleva", 0), "glitch", 0.09)
cue(at("lleva", 0) + 0.05, "impact", 0.08)
for w, n in [("por", 0), ("pero", 0), ("vale", 0), ("importante", 0), ("sigueme", 0)]:
    cue(at(w, n) - 0.25, "whoosh", 0.09)
cue(at("muchos") - 0.1, "pop", 0.07)
cue(at("linux", 0) - 0.1, "pop", 0.08)
cue(at("del", 0), "tap", 0.08)
cue(at("linux", 1), "pop", 0.07)
cue(at("medias") - 0.3, "riser", 0.04)
cue(at("drivers") - 0.1, "whoosh", 0.06)
cue(at("rinden"), "glitch", 0.05)
cue(at("oficiales") - 0.1, "whoosh", 0.07)
cue(at("cerrados") + 0.2, "impact", 0.1)
cue(at("cerrados") + 0.25, "stamp", 0.09)
cue(at("pero", 0) + 0.05, "impact", 0.1)
cue(at("confirmado"), "stamp", 0.11)
cue(at("confirmado") + 0.1, "success", 0.05)
cue(at("driver", 0), "riser", 0.04)
cue(at("dentro") + 0.3, "ding", 0.08)
cue(at("lo", 1) - 0.05, "pop", 0.07)
cue(at("arrancan") - 0.2, "engine", 0.05)
cue(at("imagen"), "success", 0.07)
cue(at("borrar") - 0.1, "pop", 0.07)
cue(at("calma"), "impact", 0.09)
cue(at("rinde") - 0.05, "pop", 0.07)
cue(at("propio") - 0.05, "pop", 0.07)
for k in range(8):
    cue(at("propio") + k * 0.14, "flip", 0.03)
cue(at("direccion") - 0.1, "ding", 0.06)
cue(at("basado") - 0.1, "whoosh", 0.07)
cue(at("mejora"), "riser", 0.04)
for k in range(3):
    cue(at("mejora") + 0.45 + k * 0.15, "pop", 0.06)
cue(at("windows", 1) - 0.1, "pop", 0.08)
cue(at("mandando") - 0.1, "ding", 0.07)
cue(at("rival") - 0.1, "impact", 0.11)
cue(at("te", 0) - 0.05, "pop", 0.07)
cue(at("steam", 3), "tap", 0.08)
cue(at("windows", 2), "tap", 0.08)
cue(at("sigueme") + 1.2, "tap", 0.1)
cue(at("sigueme") + 1.25, "success", 0.07)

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

out = os.path.join(ROOT, "public/mix/nvidia-steamos.wav")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11,volume=1.5dB",
                "-ar", str(SR), "-ac", "2", out], check=True)
os.remove(raw)
print("ok", out)
