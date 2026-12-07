"""Mezcla la voz + efectos de sonido (generados con Python) en una sola pista sin distorsión.

Uso: python3 tools/mix_opencode.py
Salida: public/mix/opencode.wav (normalizada a -14 LUFS, pico real -1.5 dB, con ffmpeg loudnorm)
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


timing = json.load(open(os.path.join(ROOT, "src/opencode.timing.json"), encoding="utf-8"))


def norm(s):
    s = unicodedata.normalize("NFD", s.lower())
    s = "".join(ch for ch in s if unicodedata.category(ch) != "Mn")
    s = re.sub(r"[^a-z0-9.]", "", s)
    return re.sub(r"\.$", "", s)


def at(word, after=0.0):
    # mismo criterio que A() en src/opencode/scenes.ts: primera vez que se dice a partir de `after`
    for w in timing["words"]:
        if norm(w["w"]) == norm(word) and w["start"] >= after - 0.01:
            return w["start"]
    raise KeyError(word)


voice = read_wav(os.path.join(ROOT, "public/voice/opencode.wav"))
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
cuts = [at("pues"), at("es", 5), at("y", 9.5), at("lo", 11.8), at("uno"), at("y", 17.5), at("lo", 22), at("sigueme")]
for c in cuts:
    cue(c - 0.4, "whoosh", 0.1)
# 1. gancho
for w in ("programas", "con", "ia"):
    cue(at(w) - 0.04, "pop", 0.1)
# 2. opencode 2.0
cue(at("opencode") - 0.05, "typing", 0.08)
cue(at("version") - 0.1, "pop", 0.1)
cue(at("2.0") - 0.35, "riser", 0.08)
cue(at("2.0") - 0.02, "impact", 0.16)
cue(at("viene"), "glitch", 0.06)
# 3. agente + tres interfaces
cue(at("agente") - 0.1, "pop", 0.1)
cue(at("abierto") - 0.1, "pop", 0.1)
cue(at("programa"), "typing", 0.07)
for w in ("terminal", "escritorio", "navegador"):
    cue(at(w) - 0.08, "tap", 0.12)
# 4. sesión compartida
cue(at("tres") - 0.2, "pop", 0.09)
cue(at("comparten"), "whoosh", 0.07)
cue(at("sesion") - 0.05, "ding", 0.12)
# 5. subagentes
cue(at("bestia") - 0.1, "pop", 0.1)
for k in range(3):
    cue(at("subagentes") + k * 0.1, "pop", 0.08)
cue(at("segundo") - 0.05, "stamp", 0.12)
# 6. tests en paralelo
cue(at("mientras") - 0.1, "pop", 0.09)
for k in range(5):
    cue(at("tests") + 0.15 + k * 0.28, "tap", 0.09)
cue(at("tests") + 0.15 + 4 * 0.28 + 0.1, "success", 0.1)
cue(at("otro", 16) - 0.5, "typing", 0.07)
# 7. /connect y proveedores
cue(at("conectas") - 0.1, "typing", 0.08)
cue(at("chatgpt") - 0.05, "tap", 0.12)
cue(at("copilot") - 0.05, "tap", 0.12)
for k in range(5):
    cue(at("modelo", 20) + k * 0.15, "flip", 0.08)
# 8. comenta OPENCODE
cue(at("instalar") - 0.05, "pop", 0.1)
cue(at("comentame") - 0.15, "pop", 0.1)
cue(at("opencode", 23), "typing", 0.09)
cue(at("y", 24.5) + 0.05, "tap", 0.14)
cue(at("mando") - 0.1, "ding", 0.13)
cue(at("privado"), "pop", 0.08)
# 9. sígueme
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

out = os.path.join(ROOT, "public/mix/opencode.wav")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11,volume=1.5dB",
                "-ar", str(SR), "-ac", "2", out], check=True)
os.remove(raw)
print("ok", out)
