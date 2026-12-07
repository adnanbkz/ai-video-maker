"""Mezcla la voz + efectos de sonido (generados con Python) en una sola pista sin distorsión.

Uso: python3 tools/mix_tonto.py
Salida: public/mix/tonto.wav (normalizada a -14 LUFS, pico real -1.5 dB, con ffmpeg loudnorm)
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


timing = json.load(open(os.path.join(ROOT, "src/tonto.timing.json"), encoding="utf-8"))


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


voice = read_wav(os.path.join(ROOT, "public/voice/tonto.wav"))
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
def at2(word, n=0, fb=None):
    try:
        return at(word, n)
    except IndexError:
        return fb
cuts = [at("seguro") - 0.3, at("gente") - 0.35, at("microsoft") - 0.3, at2("conversacion", 1, at("39%|39|treinta") - 1.6) - 0.25,
        at("preguntaras|preguntarás|vale") - 0.25, at2("ademas", 0, at("largo") - 0.6) - 0.2, at2("entonces", 0, at("pierde") - 0.8) - 0.25, at("truco") - 0.3, at("mandaselo") - 1.0]
for c in cuts:
    cue(c - 0.2, "whoosh", 0.09)
cue(0.05, "pop", 0.09)                         # logo ChatGPT
cue(0.4, "pop", 0.07)                          # medidor
cue(1.0, "riser", 0.04)                        # se vacía
cue(at("tonto"), "glitch", 0.1)
cue(at("medido"), "stamp", 0.12)
cue(at("seguro"), "pop", 0.08)
cue(at("genial") - 0.1, "pop", 0.07)
cue(at("20|veinte") - 0.05, "ding", 0.08)
cue(at("repite") - 0.05, "glitch", 0.07)
cue(at("repite") + 0.25, "glitch", 0.07)
cue(at("olvida"), "pop", 0.08)
cue(at("gente") - 0.15, "pop", 0.08)
cue(at("cansa"), "pop", 0.07)
cue(at("pero") - 0.05, "whoosh", 0.07)
cue(at("cansa", 1) - 0.1, "stamp", 0.12)       # NO SE CANSA
cue(at("microsoft") - 0.1, "pop", 0.09)
cue(at("salesforce") - 0.1, "pop", 0.09)
cue(at("mejores") - 0.3, "flip", 0.1)          # captura arXiv
cue(at("primero") - 0.1, "pop", 0.08)
cue(at("luego") - 0.1, "pop", 0.08)
for k in range(6):
    cue(at("luego") + k * 0.12, "tap", 0.05)
cue(at("39%|39|treinta") - 0.4, "riser", 0.05)
cue(at("39%|39|treinta") + 0.4, "impact", 0.13)  # re-gancho
cue(at("peor") - 0.3, "boom", 0.06)
cue(at("preguntaras|preguntarás|vale") - 0.1, "pop", 0.08)
cue(at("equivocada") - 0.15, "stamp", 0.1)
for k in range(4):
    cue(at("construye") + k * 0.17, "tap", 0.09)
cue(at("encima"), "whoosh", 0.06)
cue(at2("ademas", 0, at("largo") - 0.6) - 0.1, "flip", 0.1)           # gráfica Chroma
cue(at("dentro") - 0.1, "pop", 0.08)
cue(at("medio") - 0.15, "glitch", 0.06)
cue(at("pierde") - 0.3, "pop", 0.08)
cue(at("pierde") + 0.2, "stamp", 0.1)
cue(at("truco") - 0.1, "riser", 0.05)
cue(at("truco"), "ding", 0.08)
cue(at("discutas") - 0.15, "pop", 0.08)
cue(at("discutas") + 0.25, "glitch", 0.07)
cue(at("resumen") - 0.1, "pop", 0.09)
cue(at("nuevo") - 0.1, "pop", 0.09)
cue(at("pegaselo|pégaselo|pegalo|pégalo") - 0.1, "pop", 0.09)
cue(at("pegaselo|pégaselo|pegalo|pégalo") + 0.3, "success", 0.08)
cue(at("sigueme") + 0.7, "tap", 0.14)
cue(at("sigueme") + 0.75, "success", 0.1)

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

out = os.path.join(ROOT, "public/mix/tonto.wav")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11,volume=1.5dB",
                "-ar", str(SR), "-ac", "2", out], check=True)
os.remove(raw)
print("ok", out)
