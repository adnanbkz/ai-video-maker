"""Mezcla la voz + efectos de sonido (generados con Python) en una sola pista sin distorsión.

Uso: python3 tools/mix_roadmap-sh.py
Salida: public/mix/roadmap-sh.wav (normalizada a -14 LUFS, pico real -1.5 dB, con ffmpeg loudnorm)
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


timing = json.load(open(os.path.join(ROOT, "src/roadmap-sh.timing.json"), encoding="utf-8"))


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


voice = read_wav(os.path.join(ROOT, "public/voice/roadmap-sh.wav"))
dur = len(voice) / SR + 0.6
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

# SFX al nivel por defecto (0.08-0.2): un efecto en cada cosa que entra
cue(0.02, "whoosh", 0.08)
for k in range(5):
    cue(0.1 + k * 0.1, "tap", 0.05)
cue(at("empezar") - 0.1, "pop", 0.09)
cue(at("quedate") - 0.1, "whoosh", 0.08)
cue(at("mejor"), "ding", 0.08)
cue(at("encima"), "pop", 0.07)
cue(at("porque") - 0.15, "whoosh", 0.08)
for k in range(8):
    cue(at("sobra") - 0.2 + k * 0.17, "tap", 0.05)
cue(at("youtube") - 0.1, "pop", 0.1)
cue(at("mil"), "stamp", 0.07)
cue(at("python") - 0.1, "pop", 0.08)
cue(at("javascript") - 0.1, "pop", 0.08)
cue(at("ia", 0) - 0.1, "pop", 0.08)
cue(at("acabas") - 0.2, "whoosh", 0.07)
for k in range(4):
    cue(at("saltando") + k * 0.42, "tap", 0.07)
cue(at("ninguno"), "glitch", 0.07)
cue(at("pero", 0), "riser", 0.06)
cue(at("bueno"), "impact", 0.12)
cue(at("web") - 0.1, "whoosh", 0.08)
cue(at("ordenado"), "flip", 0.08)
cue(at("tiene") - 0.1, "pop", 0.08)
cue(at("300.000|300000") - 0.1, "riser", 0.05)
cue(at("estrellas"), "ding", 0.08)
cue(at("esta") - 0.05, "success", 0.08)
cue(at("vale") - 0.1, "whoosh", 0.08)
for w in ["frontend", "backend", "ciberseguridad", "inteligencia", "videojuegos"]:
    cue(at(w) - 0.12, "pop", 0.08)
cue(at("100|cien") - 0.1, "stamp", 0.08)
cue(at("mapa", 0) - 0.4, "whoosh", 0.08)
for k in range(3):
    cue(at("orden") - 0.2 + k * 0.18, "tap", 0.07)
cue(at("opcional") - 0.1, "pop", 0.07)
cue(at("llama") - 0.1, "riser", 0.05)
cue(at("roadmap.sh|roadmapsh") - 0.1, "impact", 0.12)
cue(at("roadmap.sh|roadmapsh"), "ding", 0.07)
cue(at("tema"), "tap", 0.1)
cue(at("tema") + 0.15, "whoosh", 0.06)
cue(at("vas") - 0.2, "whoosh", 0.07)
for k in range(3):
    cue(at("marcando") + k * (at("progreso") - 0.1 - at("marcando")) / 3, "ding", 0.06)
cue(at("progreso") - 0.1, "success", 0.08)
cue(at("gratis") - 0.05, "stamp", 0.1)
cue(at("cual") - 0.1, "pop", 0.08)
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

out = os.path.join(ROOT, "public/mix/roadmap-sh.wav")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11,volume=1.5dB",
                "-ar", str(SR), "-ac", "2", out], check=True)
os.remove(raw)
print("ok", out)
