"""Mezcla la voz + efectos de sonido (generados con Python) en una sola pista sin distorsión.

Uso: python3 tools/mix_piedra.py
Salida: public/mix/piedra.wav (normalizada a -14 LUFS, pico real -1.5 dB, con ffmpeg loudnorm)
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


timing = json.load(open(os.path.join(ROOT, "src/piedra.timing.json"), encoding="utf-8"))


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


voice = read_wav(os.path.join(ROOT, "public/voice/piedra.wav"))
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
cuts = [at("como") - 0.2, at("horno") - 0.25, at("chip") - 0.25, at("pero") - 0.2, at("sale") - 0.25,
        at("con", 1) - 0.2, at("acido") - 0.25, at("otra") - 0.3, at("autopistas") - 0.25, at("y", -1) - 0.15, at("sigueme") - 0.25]
for c in cuts:
    cue(c - 0.2, "whoosh", 0.08)
cue(at("piedra") - 0.05, "impact", 0.13)        # cae la piedra
cue(at("cerebro") - 0.15, "riser", 0.05)
cue(at("cerebro"), "ding", 0.09)                # aparece el procesador
cue(at("movil") + 0.1, "pop", 0.08)
cue(at("martillazos") + 0.3, "impact", 0.16)    # martillazo
cue(at("martillazos") + 0.3, "glitch", 0.05)
cue(at("brilla") - 0.2, "ding", 0.08)
cue(at("cuarzo"), "pop", 0.08)
cue(at("silicio"), "pop", 0.08)
cue(at("oxigeno"), "pop", 0.08)
cue(at("horno"), "engine", 0.06)
cue(at("grados"), "stamp", 0.1)
cue(at("carbon", 1), "pop", 0.08)
cue(at("roba"), "whoosh", 0.08)
cue(at("silicio", 1) + 0.1, "stamp", 0.11)      # 99 %
cue(at("casi", 1), "glitch", 0.06)
cue(at("basura") - 0.1, "flip", 0.1)
cue(at("basura") + 0.4, "tap", 0.12)
cue(at("evaporas") - 0.1, "riser", 0.05)
cue(at("filtras"), "tap", 0.1)
cue(at("intruso"), "alarm", 0.04)
cue(at("mil"), "stamp", 0.1)
cue(at("pero") - 0.1, "riser", 0.06)
cue(at("bestia") - 0.05, "boom", 0.16)          # re-gancho
cue(at("derrites") - 0.1, "engine", 0.05)
cue(at("semilla"), "ding", 0.08)
cue(at("subes"), "riser", 0.05)
cue(at("cristal", 1), "pop", 0.08)
for k in range(5):
    cue(at("cortas") + k * 0.17, "flip", 0.08)
cue(at("discos") + 0.3, "ding", 0.08)
cue(at("caben") - 0.1, "typing", 0.05)
cue(at("interruptores") - 0.4, "stamp", 0.1)
cue(at("dibujas") - 0.3, "whoosh", 0.08)
cue(at("dibujas"), "tap", 0.1)
cue(at("luz") - 0.1, "ding", 0.08)
cue(at("barniz"), "pop", 0.08)
cue(at("plantilla"), "flip", 0.1)
cue(at("disparo"), "impact", 0.12)
cue(at("disparo"), "glitch", 0.05)
cue(at("acido"), "pop", 0.08)
cue(at("muerde"), "typing", 0.05)
cue(at("disparas"), "riser", 0.04)
cue(at("boro"), "pop", 0.08)
cue(at("fosforo"), "pop", 0.08)
cue(at("conduzca"), "ding", 0.08)
for k in range(8):
    cue(at("otra") - 0.2 + k * ((at("capas") + 0.4 - at("otra")) / 8), "tap", 0.08)
cue(at("capas"), "stamp", 0.1)
cue(at("autopistas"), "whoosh", 0.07)
cue(at("cientos") - 0.1, "pop", 0.08)
cue(at("chips"), "glitch", 0.05)
cue(at("hilos"), "pop", 0.08)
cue(at("tapa"), "impact", 0.12)
cue(at("piedra", 1) - 0.1, "whoosh", 0.07)
cue(at("piensa"), "success", 0.1)
cue(at("que", -1) - 0.1, "pop", 0.08)
cue(at("leo"), "ding", 0.07)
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

out = os.path.join(ROOT, "public/mix/piedra.wav")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11,volume=1.5dB",
                "-ar", str(SR), "-ac", "2", out], check=True)
os.remove(raw)
print("ok", out)
