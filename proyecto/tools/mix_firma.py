"""Mezcla la voz + efectos de sonido (generados con Python) en una sola pista sin distorsión.

Uso: python3 tools/mix_firma.py
Salida: public/mix/firma.wav (normalizada a -14 LUFS, pico real -1.5 dB, con ffmpeg loudnorm)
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


timing = json.load(open(os.path.join(ROOT, "src/firma.timing.json"), encoding="utf-8"))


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


voice = read_wav(os.path.join(ROOT, "public/voice/firma.wav"))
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
cuts = [at("sin") - 0.2, at("exige") - 0.3, at("pero") - 0.2, at("vale") - 0.2, at("ahi", 1) - 0.2,
        at("ultimo|eso") - 0.2, at("parece") - 0.35, at("sigueme") - 0.25]
for c in cuts:
    cue(c - 0.2, "whoosh", 0.08)
cue(0.05, "pop", 0.09)                           # entra el chat
cue(at("europa"), "pop", 0.08)                   # bandera UE
cue(at("firma") - 0.4, "whoosh", 0.06)           # lupa
cue(at("invisible"), "ding", 0.09)               # brilla la firma
cue(at("simbolos") - 0.1, "pop", 0.08)
cue(at("simbolos") + 0.15, "stamp", 0.09)        # tachón
cue(at("letras") - 0.1, "pop", 0.08)
cue(at("letras") + 0.15, "stamp", 0.09)
cue(at("copias"), "tap", 0.12)
cue(at("pegas"), "flip", 0.1)
cue(at("sigue"), "ding", 0.08)
cue(at("donde"), "pop", 0.1)
cue(at("exige"), "flip", 0.09)                   # foto Parlamento
cue(at("europea") - 0.1, "pop", 0.08)
cue(at("saltarsela") - 0.1, "whoosh", 0.07)
cue(at("15|quince"), "stamp", 0.12)              # 15 M€
cue(at("pero") - 0.1, "riser", 0.06)
cue(at("raro") - 0.05, "boom", 0.16)             # re-gancho
cue(at("2024|dos") - 0.1, "pop", 0.08)
cue(at("cajon") - 0.05, "impact", 0.12)          # cajón cerrado
cue(at("perderte"), "whoosh", 0.07)
cue(at("claude"), "pop", 0.09)
cue(at("mundo"), "ding", 0.08)
cue(at("firmas"), "typing", 0.05)
cue(at("tocar"), "pop", 0.08)
for k in range(6):
    cue(at("palabra") + k * 0.16, "tap", 0.07)
for w in ["rapido", "veloz", "agil"]:
    cue(at(w) - 0.1, "pop", 0.09)
cue(at("clave") - 0.1, "riser", 0.05)
cue(at("elige"), "success", 0.1)                 # la clave elige
cue(at("sola"), "pop", 0.07)
cue(at("300|trescientas") - 0.2, "flip", 0.08)
cue(at("patron"), "typing", 0.05)
cue(at("salta"), "riser", 0.05)
cue(at("95|noventa"), "stamp", 0.12)
cue(at("cambias"), "glitch", 0.06)
for k in range(5):
    cue(at("cambias") + 0.2 + k * 0.18, "flip", 0.06)
cue(at("borra"), "impact", 0.1)
cue(at("firme") - 0.1, "pop", 0.08)
cue(at("firme") + 0.05, "pop", 0.08)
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

out = os.path.join(ROOT, "public/mix/firma.wav")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11,volume=1.5dB",
                "-ar", str(SR), "-ac", "2", out], check=True)
os.remove(raw)
print("ok", out)
