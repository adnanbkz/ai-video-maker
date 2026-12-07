"""Mezcla la voz + efectos de sonido (generados con Python) en una sola pista sin distorsión.

Uso: python3 tools/mix_waymo.py
Salida: public/mix/waymo.wav (normalizada a -14 LUFS, pico real -1.5 dB, con ffmpeg loudnorm)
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


timing = json.load(open(os.path.join(ROOT, "src/waymo.timing.json"), encoding="utf-8"))


def norm(s):
    s = unicodedata.normalize("NFD", s.lower())
    s = "".join(ch for ch in s if unicodedata.category(ch) != "Mn")
    s = re.sub(r"[^a-z0-9.]", "", s)
    return re.sub(r"\.$", "", s)


def at(word, after=0.0):
    # mismo criterio que A() en src/waymo/scenes.ts: primera vez que se dice a partir de `after`
    for w in timing["words"]:
        if norm(w["w"]) == norm(word) and w["start"] >= after - 0.01:
            return w["start"]
    raise KeyError(word)


voice = read_wav(os.path.join(ROOT, "public/voice/waymo.wav"))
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

# SFX: nivel por defecto desde el vídeo de influencers (Adnan, 2026-10-24): rango 0.08-0.2, colchón 0.03
for c in [at("y", 5) - 0.3, at("de", 12) - 0.3, at("y", 20.5) - 0.3, at("hasta") - 0.3, at("una", 34.5) - 0.3,
          at("para", 41) - 0.3, at("y", 47.5) - 0.3, at("pero", 57) - 0.3, at("y", 63.5) - 0.3, at("tu") - 0.3, at("sigueme") - 0.3]:
    cue(c - 0.2, "whoosh", 0.13)

# 1. gancho: llega el coche, no hay nadie
cue(0.5, "engine", 0.12)
cue(at("taxi") - 0.1, "pop", 0.12)
cue(at("nadie") - 0.05, "impact", 0.16)
cue(at("nadie") + 0.1, "pop", 0.13)
# 2. Waymo
cue(at("waymo") - 0.1, "pop", 0.14)
cue(at("waymo"), "ding", 0.11)
cue(at("google") - 0.1, "pop", 0.12)
cue(at("rodar") - 0.1, "engine", 0.1)
# 3. conductor de seguridad / 2027
cue(at("persona") - 0.15, "pop", 0.12)
cue(at("2027") - 0.2, "stamp", 0.15)
cue(at("pasajeros"), "pop", 0.11)
# 4. sensores
cue(at("laser") - 0.15, "riser", 0.09)
cue(at("laser"), "ding", 0.11)
cue(at("camaras") - 0.15, "flip", 0.13)
cue(at("radar") - 0.15, "pop", 0.13)
# 5. sirena
cue(at("microfonos") - 0.2, "pop", 0.12)
cue(at("sirena") - 0.5, "siren", 0.07)
# 6. IA decide
cue(at("inteligencia") - 0.2, "glitch", 0.09)
cue(at("junta") - 0.1, "whoosh", 0.1)
for w in ("frenar", "girar", "esperar"):
    cue(at(w) - 0.1, "tap", 0.15)
# 7. kilómetros
for k in range(10):
    cue(at("treinta") - 0.1 + k * 0.15, "tap", 0.07)
cue(at("kilometros"), "ding", 0.12)
cue(at("miles") - 0.2, "glitch", 0.1)
cue(at("simulacion") - 0.1, "pop", 0.12)
# 8. estadística
cue(at("cuatro") - 0.2, "pop", 0.11)
cue(at("dice") - 0.2, "riser", 0.09)
cue(at("68") - 0.1, "stamp", 0.17)
cue(at("68") + 0.1, "success", 0.11)
# 9. Uber y WeRide
cue(at("no", 57.5) - 0.1, "impact", 0.13)
cue(at("uber") - 0.1, "pop", 0.14)
cue(at("weride") - 0.05, "pop", 0.14)
cue(at("robotaxis") - 0.3, "engine", 0.09)
# 10. taxi
cue(at("sector") - 0.1, "pop", 0.11)
cue(at("molestando") - 0.1, "stamp", 0.13)
# 11. pregunta
cue(at("subirias") - 0.2, "pop", 0.12)
cue(at("comentarios") - 0.4, "pop", 0.1)
cue(at("comentarios"), "pop", 0.1)
# 12. CTA
cue(at("sigueme") - 0.1, "pop", 0.14)
cue(at("noticiasde.ia") + 0.4, "tap", 0.18)
cue(at("noticiasde.ia") + 0.45, "success", 0.12)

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

out = os.path.join(ROOT, "public/mix/waymo.wav")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11,volume=1.5dB",
                "-ar", str(SR), "-ac", "2", out], check=True)
os.remove(raw)
print("ok", out)
