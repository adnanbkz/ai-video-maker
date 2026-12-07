"""Mezcla la voz + efectos de sonido (generados con Python) en una sola pista sin distorsión.

Uso: python3 tools/mix_dependabot.py
Salida: public/mix/dependabot.wav (normalizada a -14 LUFS, pico real -1.5 dB, con ffmpeg loudnorm)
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


timing = json.load(open(os.path.join(ROOT, "src/dependabot.timing.json"), encoding="utf-8"))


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


voice = read_wav(os.path.join(ROOT, "public/voice/dependabot.wav"))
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

# SFX bajos (0.08-0.2): un efecto en cada cosa que entra
cuts = [at("quien|quién") - 0.3, at("todos") - 0.3, at("pero") - 0.25, at("vale") - 0.25, at("espera") - 0.3,
        at("desde") - 0.25, at("spam") - 0.35, at("ti") - 0.35, at("sigueme") - 0.25]
for c in cuts:
    cue(c - 0.2, "whoosh", 0.08)
cue(0.05, "pop", 0.1)                           # lista de PRs
for k in range(8):
    cue(0.3 + k * 0.12, "tap", 0.04)            # contador de PRs
cue(at("catorce|14"), "ding", 0.09)
cue(at("persona"), "stamp", 0.1)                # persona tachada
cue(at("tocando"), "typing", 0.05)
cue(at("hackeado") - 0.1, "glitch", 0.07)
cue(at("hackeado"), "alarm", 0.03)
cue(at("nuevo"), "ding", 0.07)
for k in range(4):
    cue(at("todos") + k * 0.12, "pop", 0.05)
cue(at("dependabot"), "impact", 0.12)
cue(at("lunes") - 0.1, "flip", 0.1)
cue(at("hora"), "ding", 0.06)
cue(at("raro") - 0.05, "boom", 0.16)            # re-gancho
cue(at("nuevo", 1) + 0.1, "stamp", 0.1)         # NUEVO tachado
cue(at("compro|compró"), "whoosh", 0.07)
cue(at("2019|diecinueve"), "impact", 0.11)
cue(at("invite|invité"), "flip", 0.09)          # el archivo real
cue(at("archivito"), "pop", 0.08)
cue(at("escondido"), "tap", 0.08)
cue(at("vale"), "pop", 0.07)
for k in range(4):
    cue(at("librerias|librerías") - 0.2 + k * 0.13, "tap", 0.06)
cue(at("nueva"), "success", 0.08)
cue(at("escribe"), "typing", 0.05)
cue(at("espera"), "riser", 0.04)
cue(at("por", 1), "pop", 0.08)
cue(at("hackean"), "glitch", 0.06)
cue(at("trampa") - 0.05, "boom", 0.12)
cue(at("pillarla") - 0.1, "stamp", 0.1)
cue(at("julio") - 0.2, "flip", 0.08)
cue(at("tres|3"), "impact", 0.1)
cue(at("seguridad") - 0.1, "success", 0.08)
cue(at("momento"), "ding", 0.08)
cue(at("spam") + 0.2, "stamp", 0.1)
cue(at("vacunandose|vacunándose"), "riser", 0.05)
cue(at("acepta"), "success", 0.08)
cue(at("agrupa"), "whoosh", 0.06)
cue(at("agrupa") + 0.6, "pop", 0.09)
cue(at("ti"), "pop", 0.08)
cue(at("ti") + 0.3, "ding", 0.07)
cue(at("sigueme") + 0.75, "tap", 0.14)
cue(at("sigueme") + 0.8, "success", 0.1)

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

out = os.path.join(ROOT, "public/mix/dependabot.wav")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11,volume=1.5dB",
                "-ar", str(SR), "-ac", "2", out], check=True)
os.remove(raw)
print("ok", out)
