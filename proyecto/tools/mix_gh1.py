"""Mezcla la voz + efectos de sonido (generados con Python) en una sola pista sin distorsión.

Uso: python3 tools/mix_gh1.py
Salida: public/mix/gh1.wav (normalizada a -14 LUFS, pico real -1.5 dB, con ffmpeg loudnorm)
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


timing = json.load(open(os.path.join(ROOT, "src/gh1.timing.json"), encoding="utf-8"))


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


voice = read_wav(os.path.join(ROOT, "public/voice/gh1.wav"))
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

# SFX al nivel por defecto (0.08-0.2): un efecto en cada cosa que entra en pantalla
cuts = [at("y", 1) - 0.2, at("en") - 0.25, at("hasta") - 0.25, at("imaginate") - 0.25, at("o") - 0.25, at("tiene") - 0.4,
        at("pero") - 0.25, at("imagina") - 0.25, at("ciclo") - 0.85, at("cambia") - 0.4, at("espera") - 0.4, at("confiarias") - 0.25]
for c in cuts:
    cue(c - 0.2, "whoosh", 0.09)
cue(0.1, "pop", 0.09)
cue(at("errores") - 0.1, "glitch", 0.09)
cue(at("errores") + 0.5, "stamp", 0.12)
cue(at("actions"), "impact", 0.09)
cue(at("universe") - 0.25, "pop", 0.09)
cue(at("copilot") - 0.1, "ding", 0.08)
cue(at("reglas") - 0.2, "pop", 0.08)
cue(at("pasa") - 0.1, "tap", 0.12)
cue(at("aquello") - 0.3, "tap", 0.12)
cue(at("ahora", 1) - 0.1, "glitch", 0.07)
cue(at("inteligencia") - 0.1, "pop", 0.09)
cue(at("instrucciones") - 0.1, "pop", 0.09)
cue(at("eventos") - 0.1, "pop", 0.09)
cue(at("complejas") - 0.1, "success", 0.08)
cue(at("imaginate") + 0.1, "whoosh", 0.07)
cue(at("agente") - 0.2, "riser", 0.05)
cue(at("investiga"), "typing", 0.05)
cue(at("reproducir"), "impact", 0.1)
cue(at("pull") - 0.3, "whoosh", 0.07)
cue(at("comentarios") - 0.1, "pop", 0.09)
cue(at("comentarios") + 0.5, "pop", 0.08)
cue(at("tiene") - 0.1, "pop", 0.08)
cue(at("sentry") - 0.4, "pop", 0.08)
cue(at("sentry") - 0.2, "alarm", 0.04)
cue(at("sentry") + 0.2, "whoosh", 0.07)
cue(at("herramientas") - 0.2, "pop", 0.08)
cue(at("pero") - 0.1, "riser", 0.05)
cue(at("pero"), "impact", 0.1)
cue(at("resultados"), "success", 0.08)
for k in range(3):
    cue(at("imagina") + 0.3 + k * 0.25, "pop", 0.06)
for k, d in enumerate([at("ignoran") - 0.2, at("ignoran") + 0.4, at("otra", 1) - 0.1]):
    cue(d, "flip", 0.1)
cue(at("mirar") - 0.2, "whoosh", 0.06)
cue(at("proponerte"), "ding", 0.09)
for k in range(3):
    cue(at("ciclo") + k * 0.35, "pop", 0.08)
cue(at("eso") - 0.1, "pop", 0.09)
cue(at("aprobacion") + 0.2, "tap", 0.14)
cue(at("aprobacion") + 0.25, "success", 0.09)
cue(at("repetitivas") - 0.3, "pop", 0.08)
cue(at("delegar", 1) - 0.2, "riser", 0.05)
cue(at("delegar", 1) + 0.2, "ding", 0.08)
cue(at("espera") - 0.1, "stamp", 0.1)
for k in range(5):
    cue(at("coordinar") - 0.2 + k * 0.16, "pop", 0.05)
cue(at("confiarias") - 0.1, "whoosh", 0.07)
cue(at("sigueme") + 0.7, "tap", 0.14)
cue(at("sigueme") + 0.75, "success", 0.1)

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

out = os.path.join(ROOT, "public/mix/gh1.wav")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11,volume=1.5dB",
                "-ar", str(SR), "-ac", "2", out], check=True)
os.remove(raw)
print("ok", out)
