"""Mezcla la voz + efectos de sonido (generados con Python) en una sola pista sin distorsión.

Uso: python3 tools/mix_iphoneduo.py
Salida: public/mix/iphoneduo.wav (normalizada a -14 LUFS, pico real -1.5 dB, con ffmpeg loudnorm)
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


timing = json.load(open(os.path.join(ROOT, "src/iphoneduo.timing.json"), encoding="utf-8"))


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


voice = read_wav(os.path.join(ROOT, "public/voice/iphoneduo.wav"))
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
cuts = [at("asi"), at("dentro"), at("cada"), at("las"), at("lado"), at("si", 1), at("toda"), at("ahora"), at("por"),
        at("deja"), at("al", 1), at("es"), at("sobrevive"), at("tu"), at("sigueme")]
for c in cuts:
    cue(c - 0.35, "whoosh", 0.08)
cue(at("romper") - 0.05, "glitch", 0.07)
cue(at("cerrarlo") - 0.05, "impact", 0.1)
cue(at("pegamento") - 0.05, "pop", 0.09)
cue(at("pegamento", 1) - 0.05, "pop", 0.09)
cue(at("10") - 0.1, "riser", 0.06)
cue(at("cristal") - 0.05, "ding", 0.1)
cue(at("dobla") - 0.1, "flip", 0.1)
cue(at("problema") - 0.05, "stamp", 0.09)
cue(at("estira") - 0.05, "whoosh", 0.07)
cue(at("aplasta") - 0.05, "impact", 0.09)
cue(at("pegas") - 0.05, "stamp", 0.1)
cue(at("tirar") - 0.05, "glitch", 0.06)
cue(at("tension") - 0.1, "riser", 0.06)
cue(at("grietas") - 0.05, "impact", 0.11)
cue(at("despega") - 0.05, "glitch", 0.06)
for k in range(8):
    cue(at("doblar") + k * 0.22, "tap", 0.05)
cue(at("10.000") - 0.05, "boom", 0.08)
cue(at("adhesivo") - 0.05, "ding", 0.1)
cue(at("deslicen") - 0.1, "whoosh", 0.07)
cue(at("tension", 1) - 0.05, "success", 0.08)
cue(at("folios") - 0.05, "flip", 0.1)
cue(at("deslizandose") - 0.05, "whoosh", 0.08)
cue(at("fiarias") - 0.05, "pop", 0.09)
cue(at("comentarios") - 0.05, "tap", 0.1)
cue(at("noticiasde.ia") + 0.05, "tap", 0.14)
cue(at("noticiasde.ia") + 0.1, "success", 0.1)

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

out = os.path.join(ROOT, "public/mix/iphoneduo.wav")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11,volume=1.5dB",
                "-ar", str(SR), "-ac", "2", out], check=True)
os.remove(raw)
print("ok", out)
