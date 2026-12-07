"""Mezcla la voz + efectos de sonido (generados con Python) en una sola pista sin distorsión.

Uso: python3 tools/mix_skillspector30.py
Salida: public/mix/skillspector30.wav (normalizada a -14 LUFS, pico real -1.5 dB, con ffmpeg loudnorm)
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


timing = json.load(open(os.path.join(ROOT, "src/skillspector30.timing.json"), encoding="utf-8"))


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


voice = read_wav(os.path.join(ROOT, "public/voice/skillspector30.wav"))
dur = len(voice) / SR + 2.6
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
cuts = [at("instalas") - 0.3, at("estudio") - 0.3, at("como|cómo") - 0.25, at("converti|convertí") - 0.3, at("comenta") - 0.3, at("sigueme|sígueme") - 0.05]
for c in cuts:
    cue(c - 0.15, "whoosh", 0.09)
cue(0.05, "pop", 0.09)                          # logo Claude Code
cue(at("skill") - 0.1, "pop", 0.09)            # SKILL.md
cue(at("hackearte") - 0.05, "impact", 0.13)    # se pone roja + temblor
cue(at("hackearte") + 0.25, "stamp", 0.12)     # HACKEADO
cue(at("instalas"), "pop", 0.08)               # Instagram
cue(at("repos") - 0.1, "pop", 0.08)            # GitHub
cue(at("skills"), "whoosh", 0.05)
cue(at("instagram"), "whoosh", 0.05)
cue(at("quien|quién"), "ding", 0.07)           # ?
cue(at("dentro") - 0.2, "pop", 0.07)           # lupa
cue(at("31.000") - 0.3, "riser", 0.05)         # contador (re-gancho)
for k in range(8):
    cue(at("31.000") - 0.2 + k * 0.1, "tap", 0.04)
for k in range(4):
    cue(at("31.000") + 0.25 + k * 0.12, "pop", 0.06)
cue(at("cuatro"), "glitch", 0.1)               # bicho
cue(at("fallos"), "impact", 0.12)
cue(at("codigo|código"), "pop", 0.08)
cue(at("skillspector") - 0.05, "flip", 0.1)    # captura del repo
cue(at("nvidia") - 0.05, "pop", 0.09)
cue(at("gratis"), "success", 0.08)
cue(at("converti|convertí") - 0.1, "pop", 0.09) # escudo
cue(at("guardian"), "ding", 0.07)
cue(at("antes") - 0.1, "whoosh", 0.07)         # skill entra
cue(at("escanea"), "riser", 0.05)              # escáner
cue(at("grave"), "glitch", 0.1)
cue(at("pregunta"), "pop", 0.1)                # ¿Instalar?
cue(at("comenta") + 0.05, "pop", 0.09)         # comentario
for k in range(4):
    cue(at("guardian", 1) - 0.1 + k * 0.12, "tap", 0.06)
cue(at("prompt") - 0.6, "pop", 0.09)
cue(at("prompt") + 0.1, "whoosh", 0.06)        # avión de papel
cue(at("sigueme|sígueme") + 1.0, "tap", 0.14)
cue(at("sigueme|sígueme") + 1.05, "success", 0.1)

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

out = os.path.join(ROOT, "public/mix/skillspector30.wav")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11,volume=1.5dB",
                "-ar", str(SR), "-ac", "2", out], check=True)
os.remove(raw)
print("ok", out)
