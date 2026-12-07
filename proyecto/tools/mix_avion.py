"""Mezcla la voz + efectos de sonido (generados con Python) en una sola pista sin distorsión.

Uso: python3 tools/mix_avion.py
Salida: public/mix/avion.wav (normalizada a -14 LUFS, pico real -1.5 dB, con ffmpeg loudnorm)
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


timing = json.load(open(os.path.join(ROOT, "src/avion.timing.json"), encoding="utf-8"))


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


voice = read_wav(os.path.join(ROOT, "public/voice/avion.wav"))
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
cuts = [at("imagina") - 0.25, at("tierra") - 0.3, at("canales") - 0.3, at("curioso") - 0.2, at("estados") - 0.25,
        at("problema") - 0.3, at("avioncito") - 0.6, at("activas") - 0.3]
for c in cuts:
    cue(c - 0.2, "whoosh", 0.09)
cue(0.1, "engine", 0.06)
cue(0.3, "pop", 0.08)                       # rótulo AVIÓN
cue(at("sufre"), "impact", 0.09)
cue(at("prohibio"), "pop", 0.09)
cue(at("suelo") - 0.25, "stamp", 0.1)       # tachado
cue(at("suelo"), "pop", 0.1)                # SUELO
cue(at("imagina"), "whoosh", 0.07)          # sube el móvil
cue(at("olvida|olvide"), "alarm", 0.06)
cue(at("tierra") + 0.1, "riser", 0.05)
cue(at("antena") + 0.1, "pop", 0.09)
cue(at("celda") - 0.5, "whoosh", 0.07)
cue(at("celda"), "ding", 0.09)
cue(at("canales"), "typing", 0.05)
cue(at("repiten"), "ding", 0.08)
cue(at("repiten") + 0.2, "pop", 0.08)
cue(at("edificios"), "tap", 0.1)
cue(at("aire") - 0.1, "riser", 0.07)
for k in range(6):
    cue(at("pueblos") - 0.3 + k * 0.25, "tap", 0.06)
cue(at("otra") - 0.05, "glitch", 0.09)
cue(at("otra") + 0.15, "pop", 0.08)
cue(at("91|1991") - 0.35, "impact", 0.12)
cue(at("91|1991") - 0.2, "stamp", 0.08)
cue(at("vigente") - 0.05, "stamp", 0.12)
cue(at("rafagas"), "glitch", 0.06)
cue(at("rafagas") + 0.2, "pop", 0.07)
cue(at("pilotos") - 0.35, "whoosh", 0.07)
cue(at("zumbido") - 0.05, "glitch", 0.08)
cue(at("pilotos") + 0.3, "pop", 0.08)
cue(at("aterrizando") - 0.1, "riser", 0.05)
cue(at("avioncito") - 0.2, "whoosh", 0.07)
cue(at("favor") - 0.05, "success", 0.09)
cue(at("favor") + 0.1, "pop", 0.08)
cue(at("activas") - 0.1, "whoosh", 0.07)
cue(at("sigueme") + 0.9, "tap", 0.14)
cue(at("sigueme") + 0.95, "success", 0.1)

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

out = os.path.join(ROOT, "public/mix/avion.wav")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11,volume=1.5dB",
                "-ar", str(SR), "-ac", "2", out], check=True)
os.remove(raw)
print("ok", out)
