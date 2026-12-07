"""Mezcla la voz + efectos de sonido (generados con Python) en una sola pista sin distorsión.

Uso: python3 tools/mix_mac.py  (vídeo del trackpad del Mac, 2026-10-27)
Salida: public/mix/mac.wav (normalizada a -14 LUFS, pico real -1.5 dB, con ffmpeg loudnorm)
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


timing = json.load(open(os.path.join(ROOT, "src/mac.timing.json"), encoding="utf-8"))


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


voice = read_wav(os.path.join(ROOT, "public/voice/mac.wav"))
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

# SFX al nivel por defecto (Adnan, 2026-10-24): rango 0.08-0.2, pad 0.03
cuts = [at("ese"), at("haz"), at("nada"), at("debajo"), at("cuando"), at("entonces"), at("bobina", 1), at("dedo"),
        at("apple"), at("por"), at("antiguos"), at("como", 1), at("si"), at("sabias"), at("sigueme")]
for c in cuts:
    cue(c - 0.4, "whoosh", 0.08)
cue(at("trackpad", 0) - 0.1, "pop", 0.1)
cue(at("macbook") + 0.3, "tap", 0.12)
cue(at("boton", 0), "stamp", 0.13)
cue(at("clic", 0) - 0.05, "tap", 0.12)
cue(at("mentira") - 0.05, "impact", 0.13)
cue(at("prueba") - 0.1, "pop", 0.09)
cue(at("apaga"), "flip", 0.1)
cue(at("apaga") + 0.4, "glitch", 0.06)
cue(at("clic", 1) - 0.05, "pop", 0.08)
cue(at("cristal") - 0.1, "ding", 0.09)
cue(at("esquina") - 0.1, "pop", 0.1)
cue(at("sensor") - 0.1, "ding", 0.1)
cue(at("miden"), "typing", 0.06)
cue(at("cuando"), "riser", 0.06)
cue(at("clic", 2) - 0.03, "tap", 0.16)
cue(at("clic", 2), "success", 0.09)
cue(at("pulso") - 0.1, "riser", 0.06)
cue(at("bobina", 0) - 0.05, "glitch", 0.07)
cue(at("iman") - 0.1, "impact", 0.13)
cue(at("empuja"), "tap", 0.16)
cue(at("vuelve") - 0.1, "tap", 0.14)
cue(at("golpe") - 0.02, "tap", 0.16)
cue(at("boton", 1) - 0.05, "pop", 0.1)
cue(at("taptic") - 0.1, "ding", 0.13)
for k in range(6):
    cue(at("cualquier") - 0.2 + k * 0.22, "tap", 0.08)
cue(at("arriba", 0) - 0.05, "success", 0.09)
cue(at("bisagra") + 0.1, "tap", 0.12)
cue(at("arriba", 1) + 0.4, "stamp", 0.11)
cue(at("software") - 0.1, "pop", 0.09)
for w in ("suave", "medio", "firme"):
    cue(at(w) - 0.05, "flip", 0.1)
cue(at("segundo", 1) - 0.03, "tap", 0.15)
cue(at("definicion") - 0.1, "pop", 0.11)
cue(at("sabias") - 0.2, "pop", 0.09)
cue(at("mismo") - 0.1, "ding", 0.1)
cue(at("7|siete") + 0.1, "tap", 0.14)
cue(at("8|ocho") + 0.1, "tap", 0.14)
cue(at("sigueme") - 0.3, "whoosh", 0.08)
cue(at("noticiasde.ia") + 0.05, "tap", 0.16)
cue(at("noticiasde.ia") + 0.1, "success", 0.11)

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

out = os.path.join(ROOT, "public/mix/mac.wav")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11,volume=1.5dB",
                "-ar", str(SR), "-ac", "2", out], check=True)
os.remove(raw)
print("ok", out)
