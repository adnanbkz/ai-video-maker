"""Mezcla la voz + efectos de sonido (generados con Python) en una sola pista sin distorsión.

Uso: python3 tools/mix_operador.py
Salida: public/mix/operador.wav (normalizada a -14 LUFS, pico real -1.5 dB, con ffmpeg loudnorm)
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


timing = json.load(open(os.path.join(ROOT, "src/operador.timing.json"), encoding="utf-8"))


def norm(s):
    s = unicodedata.normalize("NFD", s.lower())
    s = "".join(ch for ch in s if unicodedata.category(ch) != "Mn")
    s = re.sub(r"[^a-z0-9.]", "", s)
    return s.rstrip(".")


def at(word, n=0):
    # mismo criterio que makeA() en src/kit/motion.tsx: n-ésima vez que se dice (admite "a|b")
    alts = [norm(a) for a in word.split("|")]
    hits = [w["start"] for w in timing["words"] if norm(w["w"]) in alts]
    return hits[n]


voice = read_wav(os.path.join(ROOT, "public/voice/operador.wav"))
dur = len(voice) / SR + 2.3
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

# SFX al nivel por defecto (0.08-0.2): un efecto en cada cosa que entra; whoosh en cada barrido lateral
cue(0.02, "whoosh", 0.08)
cue(0.3, "pop", 0.08)
cue(at("perder") - 0.05, "glitch", 0.07)
for k in range(6):
    cue(at("perder") + 0.2 + k * 0.17, "tap", 0.045)
cue(at("perder") + 0.6, "stamp", 0.1)
for w in ["pero", "ganas", "cambia", "ojo", "dices", "entra", "comenta"]:
    cue(at(w) - 0.4, "whoosh", 0.09)
cue(at("google", 1) - 0.35, "whoosh", 0.09)
cue(at("haces", 1) - 0.45, "whoosh", 0.09)
cue(at("google", 1), "ding", 0.07)
cue(at("desarrolladores") - 0.15, "pop", 0.08)
cue(at("estado") - 0.1, "pop", 0.08)
cue(at("operador", 0) + 0.2, "tap", 0.08)
cue(at("igual") - 0.1, "flip", 0.07)
cue(at("igual") + 0.1, "pop", 0.07)
cue(at("igual") + 0.3, "pop", 0.07)
cue(at("app") - 0.1, "pop", 0.08)
for k in range(10):
    cue(at("100|cien") + k * 0.05, "tap", 0.04)
cue(at("pero"), "impact", 0.11)
cue(at("narices") + 0.2, "pop", 0.08)
cue(at("dinero") - 0.1, "ding", 0.08)
for w in ["anuncios", "compras", "suscripciones"]:
    cue(at(w) - 0.12, "pop", 0.09)
cue(at("eres", 0) - 0.1, "success", 0.07)
cue(at("hobby") - 0.15, "pop", 0.08)
cue(at("nada", 0) - 0.1, "pop", 0.07)
cue(at("operador", 2) - 0.25, "stamp", 0.08)
cue(at("operador", 3) - 0.15, "pop", 0.08)
for k in range(3):
    cue(at("usuarios") - 0.1 + k * 0.08, "tap", 0.05)
cue(at("derechos") - 0.1, "success", 0.08)
cue(at("avisa") - 0.2, "pop", 0.08)
cue(at("contigo") - 0.1, "glitch", 0.06)
cue(at("ojo"), "impact", 0.11)
cue(at("personal") - 0.1, "pop", 0.07)
cue(at("telefono") - 0.1, "alarm", 0.04)
cue(at("telefono") - 0.1, "pop", 0.08)
cue(at("direccion") - 0.1, "pop", 0.08)
cue(at("dices") + 0.3, "tap", 0.08)
cue(at("esconderlos") - 0.1, "pop", 0.07)
cue(at("mientes"), "stamp", 0.11)
cue(at("cerrarte") - 0.2, "pop", 0.07)
cue(at("cerrarte") + 0.1, "impact", 0.11)
for k in range(8):
    cue(at("haces", 1) + 0.2 + k * 0.12, "flip", 0.035)
cue(at("1|uno") - 0.05, "impact", 0.1)
cue(at("2027") - 0.05, "pop", 0.09)
cue(at("bloquear") - 0.25, "whoosh", 0.07)
cue(at("actualizaciones"), "glitch", 0.07)
cue(at("quitar"), "riser", 0.05)
for k in range(9):
    cue(at("quitar") + k * 0.06, "pop", 0.035)
cue(at("mundo"), "stamp", 0.1)
cue(at("console") - 0.2, "ding", 0.07)
cue(at("informacion") - 0.1, "tap", 0.09)
cue(at("declaralo"), "tap", 0.09)
cue(at("declaralo") + 0.25, "success", 0.08)
cue(at("comenta") + 0.1, "typing", 0.06)
cue(at("mando"), "whoosh", 0.07)
for k in range(3):
    cue(at("paso") + k * 0.15, "pop", 0.07)
cue(at("sigueme") - 0.2, "whoosh", 0.08)
cue(at("sigueme") + 0.6, "pop", 0.08)
cue(at("sigueme") + 0.8, "tap", 0.1)
cue(at("sigueme") + 0.85, "success", 0.07)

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

out = os.path.join(ROOT, "public/mix/operador.wav")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11,volume=1.5dB",
                "-ar", str(SR), "-ac", "2", out], check=True)
os.remove(raw)
print("ok", out)
