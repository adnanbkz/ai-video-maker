"""Mezcla la voz + efectos de sonido (generados con Python) en una sola pista sin distorsión.

Uso: python3 tools/mix_pulso.py
Salida: public/mix/pulso.wav (normalizada a -14 LUFS, pico real -1.5 dB, con ffmpeg loudnorm)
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


timing = json.load(open(os.path.join(ROOT, "src/pulso.timing.json"), encoding="utf-8"))


def norm(s):
    s = unicodedata.normalize("NFD", s.lower())
    s = "".join(ch for ch in s if unicodedata.category(ch) != "Mn")
    s = re.sub(r"[^a-z0-9.]", "", s)
    return re.sub(r"\.$", "", s)


def at(word, n=0):
    # mismo criterio que makeA() en src/kit/motion.tsx: n-ésima vez que se dice (admite "a|b")
    alts = [norm(a) for a in word.split("|")]
    hits = [w["start"] for w in timing["words"] if norm(w["w"]) in alts]
    return hits[n]


voice = read_wav(os.path.join(ROOT, "public/voice/pulso.wav"))
dur = len(voice) / SR + 1.6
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

# SFX al nivel por defecto (0.08-0.2): un efecto en cada cosa que entra en pantalla
cuts = [at("intel") - 0.25, at("cada", 1) - 0.25, at("vale") - 0.25, at("video|vídeo") - 0.3, at("asi|así", 1) - 0.25,
        at("pones") - 0.25, at("pero", 2) - 0.25, at("en", 2) - 0.25, at("intel", 1) - 0.25, at("quieres") - 0.45, at("y", -1) - 0.25]
for c in cuts:
    cue(c - 0.2, "whoosh", 0.09)
# latidos en el gancho y donde sale el corazón grande
for k in range(int(8.5 / (1 / 1.2))):
    cue(k / 1.2 + 0.0, "latido", 0.13)
for k in range(4):
    cue(at("cada", 1) + k / 1.2, "latido", 0.1)
cue(0.1, "pop", 0.08)
cue(at("ojos") - 0.1, "pop", 0.08)
cue(at("camara|cámara") - 0.1, "tap", 0.12)
cue(at("deepfake") - 0.1, "glitch", 0.09)
cue(at("intel"), "pop", 0.09)
cue(at("intel") + 0.3, "typing", 0.05)
cue(at("funciona") - 0.05, "stamp", 0.12)
cue(at("sangre") - 0.2, "riser", 0.04)
cue(at("luz") - 0.3, "ding", 0.07)
cue(at("encuentra") - 0.1, "tap", 0.12)
cue(at("frente") - 0.1, "pop", 0.09)
cue(at("mejillas") - 0.1, "pop", 0.09)
cue(at("mejillas") + 0.1, "pop", 0.07)
cue(at("30") - 0.1, "pop", 0.09)
cue(at("pixel|píxel") - 0.2, "whoosh", 0.07)
cue(at("rojo") - 0.1, "pop", 0.09)
cue(at("verde") - 0.1, "pop", 0.09)
cue(at("azul") - 0.1, "pop", 0.09)
for k in range(5):
    cue(at("verde", 1) - 0.4 + k * 0.25, "tap", 0.09)
cue(at("canal") - 0.2, "whoosh", 0.06)
cue(at("pulso") - 0.1, "ding", 0.08)
cue(at("onda") - 0.2, "glitch", 0.06)
cue(at("desastre") - 0.1, "impact", 0.1)
cue(at("ruido") - 0.1, "stamp", 0.12)
cue(at("luz", 1) - 0.15, "pop", 0.08)
cue(at("mueves") - 0.15, "pop", 0.08)
cue(at("parpadeas") - 0.15, "pop", 0.08)
cue(at("interesante") - 0.3, "riser", 0.06)
cue(at("interesante") - 0.05, "impact", 0.13)
cue(at("cuarenta") - 0.1, "tap", 0.12)
cue(at("doscientas") - 0.1, "tap", 0.12)
cue(at("tira") - 0.1, "glitch", 0.08)
cue(at("pulso", 1) - 0.1, "success", 0.1)
for k in range(3):
    cue(at("pulso", 1) + 0.3 + k / 1.2, "latido", 0.09)
cue(at("real") - 0.1, "pop", 0.09)
cue(at("deepfake", 1) - 0.2, "whoosh", 0.07)
cue(at("deepfake", 1), "glitch", 0.08)
cue(at("cuadran") - 0.1, "stamp", 0.11)
cue(at("96|noventa") - 0.4, "riser", 0.05)
cue(at("96|noventa") + 0.4, "ding", 0.09)
cue(at("bbc") - 0.25, "whoosh", 0.07)
cue(at("falsos") - 0.05, "stamp", 0.12)
cue(at("curriculum|currículum") - 0.1, "pop", 0.08)
cue(at("comenta") + 0.1, "typing", 0.07)
cue(at("comenta") + 0.9, "success", 0.09)
cue(at("y", -1) - 0.1, "whoosh", 0.07)
cue(at("sigueme|sígueme") + 0.9, "tap", 0.14)
cue(at("sigueme|sígueme") + 0.95, "success", 0.1)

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

out = os.path.join(ROOT, "public/mix/pulso.wav")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11,volume=1.5dB",
                "-ar", str(SR), "-ac", "2", out], check=True)
os.remove(raw)
print("ok", out)
