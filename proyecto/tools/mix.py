"""Mezcla la voz + efectos de sonido (generados con Python) en una sola pista sin distorsión.

Uso: python3 tools/mix.py
Salida: public/mix/php2shell.wav (normalizada a -14 LUFS, pico real -1.5 dB, con ffmpeg loudnorm)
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


timing = json.load(open(os.path.join(ROOT, "src/php2shell.timing.json"), encoding="utf-8"))


def norm(s):
    s = unicodedata.normalize("NFD", s.lower())
    s = "".join(ch for ch in s if unicodedata.category(ch) != "Mn")
    s = re.sub(r"[^a-z0-9.]", "", s)
    return re.sub(r"\.$", "", s)


def at(word, nth=1):
    n = 0
    for w in timing["words"]:
        if norm(w["w"]) == norm(word):
            n += 1
            if n == nth:
                return w["start"]
    raise KeyError(word)


voice = read_wav(os.path.join(ROOT, "public/voice/php2shell.wav"))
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
    mixbuf[pos : pos + n] += pad[:n] * 0.06
    pos += len(pad) - int(1.5 * SR)

scene_cuts = [at("se") - 0.12, at("el", 2) - 0.15, at("lo", 2) - 0.15, at("21") - 0.25, at("pero") - 0.2,
              at("expertos") - 0.3, at("si", 1) - 0.15, at("esta", 2) - 0.2, at("sigueme") - 0.2]
for c in scene_cuts:
    cue(c - 0.2, "whoosh", 0.32)

# 1. gancho
cue(0.85, "boom", 0.45)
cue(0.95, "glitch", 0.18)
for k in range(5):
    cue(1.1 + k * 0.42, "tap", 0.12)
cue(1.9, "alarm", 0.10)
cue(at("y") - 0.05, "whoosh", 0.22)
cue(at("ia") - 0.1, "ding", 0.22)
# 2. noticiero
cue(5.3, "pop", 0.3)
cue(at("dos"), "glitch", 0.25)
cue(at("dos") + 0.05, "stamp", 0.25)
for k in range(7):
    cue(at("siete") - 0.1 + k * 0.09, "tap", 0.14)
for w in ("wordpress", "tiendas", "wikipedia"):
    cue(at(w) - 0.05, "ding", 0.16)
# 3. hacker
cue(at("el", 2) - 0.05, "pop", 0.3)
cue(at("un"), "typing", 0.22)
cue(at("un") + 1.4, "typing", 0.22)
cue(at("tomar") - 0.1, "pop", 0.28)
cue(at("sin") - 0.05, "impact", 0.38)
cue(at("sin") - 0.05, "glitch", 0.22)
cue(at("sin") + 0.3, "alarm", 0.08)
for k in range(6):
    cue(at("hasta") + 0.2 + k * 0.28, "tap", 0.16)
# 4. escondidos / IA
cue(at("lo", 2) - 0.1, "pop", 0.3)
t0 = at("estos") - 0.1
for k in range(12):
    cue(t0 + k / 6, "flip", 0.22)
cue(at("encontro") - 0.25, "whoosh", 0.22)
cue(at("encontro") + 0.65, "pop", 0.32)
for k in range(3):
    cue(at("junto") - 0.1 + k * 0.22, "pop", 0.24)
# 5. 21 de octubre
cue(at("21") + 0.35, "stamp", 0.42)
cue(at("parches") - 1.6, "riser", 0.18)
cue(at("parches") + 0.2, "impact", 0.45)
cue(at("parches") + 0.3, "success", 0.16)
# 6. filtración y ataques
cue(at("pero") - 0.1, "whoosh", 0.3)
for k in range(5):
    cue(at("pero") + 0.2 + k * 0.25, "flip", 0.18)
cue(at("intentos") - 0.15, "alarm", 0.12)
cue(at("intentos") + 0.3, "glitch", 0.2)
cue(at("gobiernos") - 0.1, "pop", 0.24)
cue(at("empresas") - 0.1, "pop", 0.24)
cue(at("gobiernos") + 1.55, "stamp", 0.28)
# 7. octubre negro
cue(at("octubre", 2) - 2.0, "riser", 0.3)
cue(at("octubre", 2) - 0.08, "boom", 0.65)
cue(at("octubre", 2) - 0.08, "impact", 0.35)
# 8. actualiza
cue(at("si", 1) - 0.05, "pop", 0.28)
cue(at("actualiza") - 0.1, "typing", 0.18)
cue(at("mismo") + 0.25, "success", 0.36)
# 9. carrera / al revés
cue(at("antes", 2) - 0.1, "ding", 0.22)
cue(at("si", 2) - 0.15, "whoosh", 0.38)
cue(at("si", 2) - 0.1, "glitch", 0.22)
cue(at("si", 2) + 0.1, "boom", 0.35)
# 10. CTA
cue(at("sigueme") - 0.1, "pop", 0.34)
cue(at("perderte") - 0.1, "tap", 0.45)
cue(at("perderte") + 0.05, "success", 0.28)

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

out = os.path.join(ROOT, "public/mix/php2shell.wav")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11,volume=1.5dB",
                "-ar", str(SR), "-ac", "2", out], check=True)
os.remove(raw)
print("ok", out)
