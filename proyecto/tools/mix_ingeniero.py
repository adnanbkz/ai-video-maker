"""Mezcla la voz + efectos de sonido (generados con Python) en una sola pista sin distorsión.

Uso: python3 tools/mix_ingeniero.py
Salida: public/mix/ingeniero.wav (normalizada a -14 LUFS, pico real -1.5 dB, con ffmpeg loudnorm)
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


timing = json.load(open(os.path.join(ROOT, "src/ingeniero.timing.json"), encoding="utf-8"))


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


voice = read_wav(os.path.join(ROOT, "public/voice/ingeniero.wav"))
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
cue(0.1, "whoosh", 0.08)
for k in range(5):
    cue(0.1 + k * 0.12 + 0.25, "tap", 0.07)             # pisos del gancho
cue(at("piso") , "glitch", 0.08)                        # el "?" del piso que falta
cue(at("van") - 0.2, "whoosh", 0.08)
for k in range(6):
    cue(at("van") + k * 0.22, "pop", 0.06)
cue(at("aprender"), "boom", 0.08)                       # se caen las herramientas
cue(at("construir") - 0.1, "riser", 0.05)
floors = [at("python"), at("segundo"), at("tercero"), at("cuarto"), at("quinto"), at("evaluar")]
for i, f in enumerate(floors):
    cue(f - 0.2, "whoosh", 0.08)
    cue(f + 0.12, "impact", 0.11 if i < 5 else 0.14)   # el piso aterriza
cue(at("python") + 0.3, "typing", 0.05)
cue(at("linea"), "stamp", 0.09)
cue(at("git"), "pop", 0.08)
cue(at("git") + 0.2, "pop", 0.08)
cue(at("datos"), "pop", 0.08)
cue(at("apis") + 0.75, "ding", 0.08)
cue(at("pero") - 0.05, "boom", 0.1)                     # re-gancho: sacudida
cue(at("pero") + 0.05, "stamp", 0.11)
cue(at("datos", 1), "pop", 0.07)
cue(at("predecir"), "whoosh", 0.06)
for w in ["numpy", "pandas", "scikit"]:
    cue(at(w) - 0.05, "pop", 0.09)
cue(at("redes") - 0.1, "glitch", 0.05)
cue(at("pytorch") - 0.05, "pop", 0.09)
for k in range(4):
    cue(at("tokens") + k * 0.12, "tap", 0.08)
cue(at("embeddings"), "flip", 0.09)
cue(at("llamadas"), "ding", 0.07)
cue(at("rag") - 0.1, "pop", 0.08)
for k in range(3):
    cue(at("documentos") + k * 0.25, "flip", 0.09)
cue(at("agentes"), "ding", 0.07)
cue(at("aqui") - 0.1, "glitch", 0.07)
cue(at("falta"), "riser", 0.05)
cue(at("evaluar") + 0.2, "success", 0.09)
for w in ["medir", "docker", "nube", "logs", "costes"]:
    cue(at(w) - 0.05, "pop", 0.08)
cue(at("demo") - 0.1, "pop", 0.08)
cue(at("producto") - 0.3, "stamp", 0.1)
for k in range(6):
    cue(at("proyecto") + k * 0.12, "ding", 0.05)
cue(at("estas|estás") - 0.2, "whoosh", 0.06)
cue(at("sigueme|sígueme") - 0.3, "whoosh", 0.08)
cue(at("sigueme|sígueme") + 0.8, "tap", 0.14)
cue(at("sigueme|sígueme") + 0.85, "success", 0.1)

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

out = os.path.join(ROOT, "public/mix/ingeniero.wav")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11,volume=1.5dB",
                "-ar", str(SR), "-ac", "2", out], check=True)
os.remove(raw)
print("ok", out)
