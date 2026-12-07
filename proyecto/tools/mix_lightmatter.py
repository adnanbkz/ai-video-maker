"""Mezcla la voz + efectos de sonido (generados con Python) en una sola pista sin distorsión.

Uso: python3 tools/mix_lightmatter.py
Salida: public/mix/lightmatter.wav (normalizada a -14 LUFS, pico real -1.5 dB, con ffmpeg loudnorm)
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


timing = json.load(open(os.path.join(ROOT, "src/lightmatter.timing.json"), encoding="utf-8"))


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


voice = read_wav(os.path.join(ROOT, "public/voice/lightmatter.wav"))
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

# SFX bajos (0.05-0.12): un efecto en cada entrada; whoosh en cada barrido lateral de bloque
cue(0.02, "whoosh", 0.08)
cue(at("chips", 0) + 0.1, "ding", 0.06)
cue(at("cables", 0) - 0.08, "impact", 0.1)
cue(at("cables", 0) + 0.15, "stamp", 0.08)
for w, n in [("como", 0), ("pero", 0), ("y", 3), ("eso", 1), ("sigueme", 0)]:
    cue(at(w, n) - 0.2, "whoosh", 0.09)
cue(at("como") + 0.05, "pop", 0.08)
cue(at("entrenar") - 0.15, "whoosh", 0.06)
for k in range(7):
    cue(at("miles") - 0.1 + k * 0.07, "tap", 0.04)
cue(at("pasarse"), "typing", 0.04)
cue(at("electrones") - 0.25, "whoosh", 0.06)
cue(at("cobre", 0) - 0.1, "pop", 0.08)
cue(at("resiste") - 0.05, "glitch", 0.05)
cue(at("calienta") - 0.05, "stamp", 0.08)
cue(at("energia") - 0.05, "flip", 0.06)
cue(at("rapidos") - 0.1, "riser", 0.05)
cue(at("esperando") - 0.1, "ding", 0.05)
cue(at("supercomputadores") - 0.15, "whoosh", 0.06)
for k in range(5):
    cue(at("millones", 0) + k * 0.15, "tap", 0.04)
cue(at("atasco", 1) - 0.3, "whoosh", 0.06)
cue(at("atasco", 1) + 0.05, "impact", 0.1)
cue(at("atasco", 1) + 0.1, "stamp", 0.08)
cue(at("y", 3) + 0.05, "pop", 0.08)
cue(at("internet") - 0.2, "whoosh", 0.06)
cue(at("gordo") - 0.05, "stamp", 0.09)
cue(at("fibra", 0) - 0.2, "whoosh", 0.06)
cue(at("luz", 0) - 0.15, "riser", 0.05)
cue(at("luz", 0), "success", 0.06)
cue(at("por", 1) - 0.2, "whoosh", 0.06)
cue(at("cobre", 3), "pop", 0.08)
cue(at("lightmatter") - 0.05, "impact", 0.09)
cue(at("tesis") - 0.1, "flip", 0.07)
cue(at("mit") - 0.1, "pop", 0.08)
cue(at("suelo") - 0.2, "whoosh", 0.06)
for k in range(4):
    cue(at("suelo") + 0.6 + k * 0.12, "tap", 0.05)
cue(at("tubitos") - 0.1, "riser", 0.04)
cue(at("sola") - 0.2, "whoosh", 0.06)
cue(at("16") - 0.1, "success", 0.06)
cue(at("color") - 0.05, "ding", 0.05)
cue(at("vale") - 0.2, "whoosh", 0.06)
cue(at("4.400") - 0.05, "impact", 0.1)
cue(at("4.400") + 0.1, "ding", 0.06)
cue(at("google") - 0.1, "pop", 0.09)
cue(at("puede") - 0.15, "whoosh", 0.06)
cue(at("sino") - 0.6, "stamp", 0.06)
cue(at("sino") + 0.2, "riser", 0.05)
cue(at("velocidad"), "success", 0.07)
cue(at("veremos") - 0.2, "whoosh", 0.06)
cue(at("comentarios") - 0.3, "typing", 0.04)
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

out = os.path.join(ROOT, "public/mix/lightmatter.wav")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11,volume=1.5dB",
                "-ar", str(SR), "-ac", "2", out], check=True)
os.remove(raw)
print("ok", out)
