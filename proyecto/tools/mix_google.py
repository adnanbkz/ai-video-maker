"""Mezcla la voz + efectos de sonido (generados con Python) en una sola pista sin distorsión.

Uso: python3 tools/mix_google.py
Salida: public/mix/google.wav (normalizada a -14 LUFS, pico real -1.5 dB, con ffmpeg loudnorm)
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


timing = json.load(open(os.path.join(ROOT, "src/google.timing.json"), encoding="utf-8"))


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


voice = read_wav(os.path.join(ROOT, "public/voice/google.wav"))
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
cuts = [at("29|veintinueve") - 0.3, at("como") - 0.25, at("raro") - 0.35, at("vale") - 0.25, at("ahora") - 0.25,
        at("encima") - 0.3, at("compitiendo") - 0.35, at("vosotros") - 0.25, at("sigueme") - 0.25]
for c in cuts:
    cue(c - 0.2, "whoosh", 0.08)
cue(0.05, "impact", 0.14)                       # -500.000 M$
cue(0.1, "glitch", 0.05)
cue(at("ia") - 0.05, "ding", 0.08)              # estrella de Gemini
cue(at("costado"), "riser", 0.05)               # billetes que vuelan
cue(at("29|veintinueve"), "flip", 0.1)          # calendario
cue(at("solo"), "pop", 0.08)
cue(at("peor") - 0.1, "riser", 0.05)
cue(at("bolsa"), "boom", 0.14)                  # -13 %
cue(at("bolsa") + 0.05, "alarm", 0.035)
cue(at("historia"), "stamp", 0.1)               # RÉCORD
cue(at("como"), "pop", 0.08)
cue(at("vende"), "pop", 0.07)
cue(at("pero"), "glitch", 0.05)
for k in range(6):
    cue(at("pero") + 0.1 + k * 0.12, "tap", 0.06)   # barras que suben
cue(at("127|ciento"), "success", 0.09)
cue(at("raro") - 0.05, "boom", 0.16)            # re-gancho
cue(at("confeso"), "whoosh", 0.07)
cue(at("modo"), "stamp", 0.1)
cue(at("culpa"), "alarm", 0.03)
cue(at("vale"), "pop", 0.07)
cue(at("escribias"), "typing", 0.05)
cue(at("enlaces"), "flip", 0.08)
cue(at("anuncios"), "ding", 0.08)
cue(at("anuncios") + 0.85, "tap", 0.12)         # clic en el anuncio
cue(at("anuncios") + 1.4, "success", 0.07)      # moneda para Google
cue(at("respuesta"), "typing", 0.05)
cue(at("clic"), "glitch", 0.05)
cue(at("cobra"), "stamp", 0.1)
for k in range(6):
    cue(at("cada") + 0.1 + k * 0.08, "pop", 0.05)
cue(at("menos"), "impact", 0.1)
cue(at("200|doscientos"), "stamp", 0.11)
cue(at("compitiendo"), "riser", 0.05)
cue(at("mismo") - 0.1, "boom", 0.12)
cue(at("vosotros"), "pop", 0.08)
cue(at("lees"), "pop", 0.08)
cue(at("lees") + 0.5, "ding", 0.07)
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

out = os.path.join(ROOT, "public/mix/google.wav")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11,volume=1.5dB",
                "-ar", str(SR), "-ac", "2", out], check=True)
os.remove(raw)
print("ok", out)
