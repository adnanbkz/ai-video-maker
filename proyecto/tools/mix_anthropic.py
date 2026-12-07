"""Mezcla la voz + efectos de sonido (generados con Python) en una sola pista sin distorsión.

Uso: python3 tools/mix_anthropic.py
Salida: public/mix/anthropic.wav (normalizada a -14 LUFS, pico real -1.5 dB, con ffmpeg loudnorm)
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


timing = json.load(open(os.path.join(ROOT, "src/anthropic.timing.json"), encoding="utf-8"))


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


voice = read_wav(os.path.join(ROOT, "public/voice/anthropic.wav"))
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
cuts = [at("y", 0), at("detras"), at("primero"), at("asi"), at("segun"), at("ahora"), at("detecto"), at("leccion"),
        at("seguirias"), at("sigueme")]
for c in cuts:
    cue(c - 0.4, "whoosh", 0.09)
# 1. hackeada + 12 h
cue(at("hackeado") - 0.05, "glitch", 0.08)
cue(at("hackeado"), "impact", 0.14)
cue(at("anthropic", 0) - 0.1, "pop", 0.1)
cue(at("doce") - 0.3, "riser", 0.07)
cue(at("doce") + 0.7, "stamp", 0.11)
# 2. persona tachada, agentes
cue(at("persona"), "stamp", 0.1)
cue(at("agentes") - 0.05, "typing", 0.08)
cue(at("ia", 0) - 0.05, "ding", 0.1)
# 3. Cathedral
cue(at("cathedral", 0) - 0.05, "impact", 0.12)
for k in range(4):
    cue(at("cuatro") + k * 0.1, "pop", 0.07)
cue(at("doge") - 0.05, "ding", 0.09)
# 4. ataques que rebotan + NADA
for k in range(6):
    cue(at("atacar") + k * 0.45 + 0.35, "tap", 0.08)
cue(at("nada"), "stamp", 0.13)
# 5. puertas de atrás
for w in ("ventas", "recursos", "informatica"):
    cue(at(w) - 0.05, "flip", 0.1)
cue(at("entraron") - 0.05, "glitch", 0.06)
# 6. datos filtrados
for w in ("sueldos", "ofertas", "transcripciones", "mensajes"):
    cue(at(w) - 0.1, "pop", 0.1)
cue(at("slack"), "alarm", 0.05)
# 7. no se tocaron
for w in ("chats", "codigo", "modelo"):
    cue(at(w) - 0.1, "pop", 0.09)
cue(at("tocaron"), "success", 0.1)
# 8. respuesta de Anthropic
cue(at("detecto") - 0.05, "ding", 0.1)
cue(at("corto") - 0.05, "flip", 0.1)
cue(at("salto") - 0.05, "stamp", 0.11)
# 9. puertas
cue(at("blindada") - 0.1, "stamp", 0.09)
cue(at("abierta") - 0.05, "flip", 0.1)
cue(at("abierta") + 0.3, "glitch", 0.06)
# 10. pregunta
cue(at("claude", 3) - 0.05, "pop", 0.1)
# 11. sígueme
cue(at("sigueme") - 0.3, "whoosh", 0.08)
cue(at("noticiasde.ia") + 0.25, "tap", 0.16)
cue(at("noticiasde.ia") + 0.3, "success", 0.11)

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

out = os.path.join(ROOT, "public/mix/anthropic.wav")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11,volume=1.5dB",
                "-ar", str(SR), "-ac", "2", out], check=True)
os.remove(raw)
print("ok", out)
