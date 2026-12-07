"""Mezcla la voz + efectos de sonido (generados con Python) en una sola pista sin distorsión.

Uso: python3 tools/mix_mcp-vs-api.py
Salida: public/mix/mcp-vs-api.wav (normalizada a -14 LUFS, pico real -1.5 dB, con ffmpeg loudnorm)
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


timing = json.load(open(os.path.join(ROOT, "src/mcp-vs-api.timing.json"), encoding="utf-8"))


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


voice = read_wav(os.path.join(ROOT, "public/voice/mcp-vs-api.wav"))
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

# SFX al nivel por defecto (0.08-0.2): un efecto en cada cosa que entra
cue(0.05, "whoosh", 0.08)
cue(0.1, "pop", 0.08)
cue(at("mcp", 0) - 0.25, "pop", 0.09)
cue(at("mcp", 0), "glitch", 0.07)
cue(at("vamos") - 0.15, "whoosh", 0.08)
cue(at("api", 0), "pop", 0.08)
cue(at("slack", 0) - 0.1, "pop", 0.09)
cue(at("url") - 0.1, "tap", 0.08)
cue(at("llama", 0), "whoosh", 0.07)
cue(at("devuelve"), "flip", 0.08)
cue(at("facil"), "ding", 0.09)
cue(at("problema") - 0.15, "whoosh", 0.08)
for w in ["slack|3", "gmail", "jira", "notion", "datos"]:
    a, n = (w.split("|") + ["0"])[:2]
    cue(at(a, int(n)) - 0.05, "pop", 0.08)
for k in range(5):
    cue(at("10|diez", 0) + 0.05 + k * 0.09, "tap", 0.06)
for w in ["acceso", "llamadas", "errores"]:
    cue(at(w), "tap", 0.09)
cue(at("errores") + 0.1, "glitch", 0.05)
cue(at("ahora") - 0.15, "whoosh", 0.08)
cue(at("ia", 0), "impact", 0.1)
cue(at("truco"), "boom", 0.12)
cue(at("no", 1), "whoosh", 0.07)
cue(at("ninguna"), "stamp", 0.11)
cue(at("dice"), "pop", 0.08)
cue(at("hace"), "whoosh", 0.07)
cue(at("hace") + 0.7, "success", 0.07)
cue(at("mano"), "stamp", 0.11)
cue(at("otra", 0), "whoosh", 0.08)
cue(at("20|veinte", 0), "impact", 0.12)
cue(at("nadie", 1) - 0.6, "riser", 0.06)
cue(at("mcp", 1) - 0.1, "boom", 0.11)
cue(at("cliente", 0), "pop", 0.09)
cue(at("cliente", 0) + 0.15, "pop", 0.07)
for k in range(10):
    cue(at("servidor", 0) + k * 0.06, "tap", 0.045)
cue(at("hablan", 1), "whoosh", 0.08)
cue(at("idioma"), "success", 0.08)
cue(at("doce|12"), "ding", 0.1)
cue(at("tercera") - 0.1, "whoosh", 0.07)
cue(at("anade|añade"), "pop", 0.09)
cue(at("pregunta"), "typing", 0.05)
cue(at("sabe"), "flip", 0.07)
cue(at("lista") - 0.1, "whoosh", 0.08)
for k in range(5):
    cue(at("lista") + k * 0.12, "tap", 0.06)
cue(at("caja") - 0.1, "impact", 0.09)
cue(at("elige"), "ding", 0.09)
cue(at("entonces") - 0.1, "whoosh", 0.08)
cue(at("no", 2), "stamp", 0.13)
cue(at("servidor", 2) - 0.1, "whoosh", 0.07)
cue(at("traductor"), "pop", 0.09)
cue(at("entienda"), "success", 0.07)
cue(at("conectarias|conectarías") - 0.1, "whoosh", 0.08)
cue(at("sigueme|sígueme"), "whoosh", 0.08)
cue(at("sigueme|sígueme") + 0.8, "pop", 0.1)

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

out = os.path.join(ROOT, "public/mix/mcp-vs-api.wav")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11,volume=1.5dB",
                "-ar", str(SR), "-ac", "2", out], check=True)
os.remove(raw)
print("ok", out)
