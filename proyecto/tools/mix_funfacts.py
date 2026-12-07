"""Mezcla la voz + efectos de sonido (generados con Python) en una sola pista sin distorsión.

Uso: python3 tools/mix_funfacts.py
Salida: public/mix/waymo.wav (normalizada a -14 LUFS, pico real -1.5 dB, con ffmpeg loudnorm)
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


timing = json.load(open(os.path.join(ROOT, "src/funfacts.timing.json"), encoding="utf-8"))


def norm(s):
    s = unicodedata.normalize("NFD", s.lower())
    s = "".join(ch for ch in s if unicodedata.category(ch) != "Mn")
    s = re.sub(r"[^a-z0-9.]", "", s)
    return re.sub(r"\.$", "", s)


def at(word, after=0.0):
    # mismo criterio que A() en src/funfacts/scenes.ts: primera vez que se dice a partir de `after`
    for w in timing["words"]:
        if norm(w["w"]) == norm(word) and w["start"] >= after - 0.01:
            return w["start"]
    raise KeyError(word)


voice = read_wav(os.path.join(ROOT, "public/voice/funfacts.wav"))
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

# SFX: nivel por defecto (Adnan, 2026-10-24): rango 0.08-0.2, colchón 0.03
# transiciones (mismos cortes que CUTS en src/funfacts/scenes.ts)
for c in [at("en") - 0.3, at("aun") - 0.3, at("en", at("solas")) - 0.3, at("pero", at("1997")) - 0.3,
          at("en", at("descolocar")) - 0.3, at("decirle") - 0.3, at("y", at("gastados")) - 0.3,
          at("perdio", at("tienda")) - 0.3, at("cual") - 0.3, at("sigueme") - 0.3]:
    cue(c - 0.2, "whoosh", 0.12)
# gancho
cue(at("cinco") - 0.05, "impact", 0.16)
for k in range(4):
    cue(at("cinco") + 0.3 + k * 0.12, "pop", 0.08)
cue(at("mentira") - 0.1, "stamp", 0.13)
cue(at("ultimo") - 0.1, "pop", 0.11)
# 1 ELIZA
cue(at("en") - 0.1, "pop", 0.12)
cue(at("1966") - 0.1, "ding", 0.11)
cue(at("repetia") - 0.5, "typing", 0.1)
cue(at("saliera") - 0.1, "flip", 0.12)
cue(at("solas") - 0.1, "pop", 0.11)
# 2 Deep Blue
cue(at("1997") - 0.1, "ding", 0.11)
cue(at("derroto") - 0.1, "impact", 0.14)
cue(at("fallo") - 0.1, "glitch", 0.12)
cue(at("azar") - 0.2, "whoosh", 0.1)
cue(at("descolocar") - 0.2, "pop", 0.1)
# 3 Atari
cue(at("2025") - 0.1, "pop", 0.12)
cue(at("atari") - 0.1, "ding", 0.1)
cue(at("perdio") - 0.1, "impact", 0.17)
cue(at("perdio"), "stamp", 0.13)
cue(at("confundia") - 0.2, "pop", 0.11)
# 4 por favor
cue(at("por") - 0.1, "pop", 0.11)
cue(at("gracias") - 0.1, "pop", 0.11)
for k in range(8):
    cue(at("cuesta") + 0.2 + k * 0.28, "tap", 0.06)
cue(at("decenas") - 0.1, "success", 0.11)
cue(at("bien") - 0.1, "stamp", 0.12)
# 5 tienda
cue(at("raro", at("gastados")) - 0.2, "riser", 0.09)
cue(at("tienda", at("gastados")) - 0.2, "ding", 0.11)
cue(at("perdio", at("tienda")) - 0.1, "glitch", 0.09)
cue(at("invento") - 0.1, "pop", 0.11)
cue(at("prometio") - 0.2, "pop", 0.12)
cue(at("americana") - 0.1, "pop", 0.1)
cue(at("corbata") - 0.1, "pop", 0.1)
# pregunta y cierre
for k in range(5):
    cue(at("cual") + k * 0.12, "tap", 0.08)
cue(at("guardalo") - 0.1, "pop", 0.13)
cue(at("sigueme") - 0.1, "pop", 0.13)
cue(at("noticiasde.ia") + 0.4, "tap", 0.16)
cue(at("noticiasde.ia") + 0.45, "success", 0.11)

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

out = os.path.join(ROOT, "public/mix/funfacts.wav")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11,volume=1.5dB",
                "-ar", str(SR), "-ac", "2", out], check=True)
os.remove(raw)
print("ok", out)
