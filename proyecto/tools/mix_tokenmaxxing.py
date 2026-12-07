"""Mezcla la voz + efectos de sonido (generados con Python) en una sola pista sin distorsión.

Uso: python3 tools/mix_tokenmaxxing.py
Salida: public/mix/tokenmaxxing.wav (normalizada a -14 LUFS, pico real -1.5 dB, con ffmpeg loudnorm)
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


timing = json.load(open(os.path.join(ROOT, "src/tokenmaxxing.timing.json"), encoding="utf-8"))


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


voice = read_wav(os.path.join(ROOT, "public/voice/tokenmaxxing.wav"))
dur = len(voice) / SR + 1.4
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
cuts = [at("se") - 0.3, at("y", 1) - 0.25, at("ojo") - 0.25, at("vale") - 0.25, at("miden") - 0.6, at("como") - 0.3, at("por", -2) - 0.3, at("sigueme") - 0.4]
for c in cuts:
    cue(c - 0.2, "whoosh", 0.09)
cue(0.1, "riser", 0.05)                         # contador disparado
for k in range(6):
    cue(0.5 + k * 0.6, "tap", 0.04)             # monedas al fuego
cue(at("broma"), "stamp", 0.12)
cue(at("tokenmaxing") - 0.1, "pop", 0.09)
cue(at("token") - 0.1, "pop", 0.07)
for k in range(6):
    cue(at("trocito") - 0.1 + k * 0.06, "tap", 0.06)
cue(at("chatgpt") - 0.1, "pop", 0.09)
cue(at("gastas") - 0.05, "ding", 0.07)
cue(at("agente") - 0.1, "pop", 0.08)
cue(at("lee") - 0.1, "pop", 0.08)
cue(at("escribe") - 0.1, "pop", 0.08)
cue(at("prueba") - 0.1, "pop", 0.08)
cue(at("bucle"), "typing", 0.05)
cue(at("pero") - 0.05, "pop", 0.09)
cue(at("ojo") + 0.1, "flip", 0.1)               # foto Meta
cue(at("meta") - 0.05, "pop", 0.09)
cue(at("ranking") - 0.1, "whoosh", 0.07)
cue(at("85.000|85") - 0.1, "riser", 0.04)
cue(at("60|sesenta") - 0.1, "riser", 0.05)
cue(at("mes"), "impact", 0.12)                  # re-gancho
cue(at("primeros") + 0.1, "ding", 0.08)
cue(at("leyendas") - 0.05, "stamp", 0.11)
cue(at("ana") - 0.1, "pop", 0.08)
cue(at("bruno") - 0.1, "pop", 0.08)
for k in range(8):
    cue(at("50|cincuenta") - 0.1 + k * 0.08, "tap", 0.05)
cue(at("5|cinco") - 0.1, "tap", 0.06)
cue(at("entregan"), "pop", 0.08)
cue(at("entregan") + 0.15, "pop", 0.08)
cue(at("mismo") - 0.1, "ding", 0.07)
cue(at("gana") - 0.05, "success", 0.1)
cue(at("usas") - 0.3, "riser", 0.04)
cue(at("sacas"), "stamp", 0.09)
cue(at("cocinero") - 0.15, "pop", 0.08)
cue(at("gas") - 0.1, "pop", 0.07)
cue(at("fuegos") - 0.2, "boom", 0.06)
cue(at("chef") - 0.05, "stamp", 0.12)
cue(at("por", -2) - 0.05, "pop", 0.08)
cue(at("quito|quitó") - 0.05, "glitch", 0.09)
cue(at("quito|quitó") + 0.1, "stamp", 0.1)
cue(at("ti") - 0.1, "pop", 0.09)
cue(at("sigueme") + 0.8, "tap", 0.14)
cue(at("sigueme") + 0.85, "success", 0.1)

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

out = os.path.join(ROOT, "public/mix/tokenmaxxing.wav")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11,volume=1.5dB",
                "-ar", str(SR), "-ac", "2", out], check=True)
os.remove(raw)
print("ok", out)
