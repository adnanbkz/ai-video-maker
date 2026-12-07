"""Mezcla la voz + efectos de sonido (generados con Python) en una sola pista sin distorsión.

Uso: python3 tools/mix_tactil.py
Salida: public/mix/tactil.wav (normalizada a -14 LUFS, pico real -1.5 dB, con ffmpeg loudnorm)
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


timing = json.load(open(os.path.join(ROOT, "src/tactil.timing.json"), encoding="utf-8"))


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


voice = read_wav(os.path.join(ROOT, "public/voice/tactil.wav"))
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
cuts = [at("que", 0), at("imagina"), at("debajo"), at("donde"), at("revisa"), at("cuerpo", 1), at("cuando"), at("ve"),
        at("mide"), at("pero", 1), at("nadie"), at("pantalla"), at("agua", 1), at("guantes", 1), at("lleva", 1), at("decir"),
        at("solo"), at("mandaselo"), at("sigueme")]
for c in cuts:
    cue(c - 0.35, "whoosh", 0.08)
# 1. dedo y boli
cue(at("roce") - 0.05, "ding", 0.1)
cue(at("boli") - 0.1, "pop", 0.09)
cue(at("aprietes") + 0.25, "impact", 0.11)
# 2. presión no, electricidad sí
cue(at("presion") - 0.05, "stamp", 0.09)
cue(at("electricidad", 0) - 0.1, "glitch", 0.06)
# 3. invierno, llamada con guantes
cue(at("llamada") - 0.1, "ding", 0.1)
cue(at("guantes", 0), "tap", 0.12)
# 4. rejilla, filas y columnas
cue(at("rejilla") - 0.1, "riser", 0.06)
cue(at("filas") - 0.05, "whoosh", 0.07)
cue(at("columnas") - 0.05, "whoosh", 0.07)
# 5-6. carga en cada cruce y barrido
cue(at("cruza") - 0.05, "pop", 0.09)
cue(at("carga", 0) - 0.05, "ding", 0.11)
cue(at("revisa"), "typing", 0.07)
# 7-8. agua con sal y el dedo se lleva carga
cue(at("sal") - 0.05, "pop", 0.09)
cue(at("lleva", 0) - 0.1, "riser", 0.07)
cue(at("debajo", 1) - 0.05, "pop", 0.09)
# 9. toque
cue(at("bajada") - 0.05, "flip", 0.1)
cue(at("toque") - 0.05, "tap", 0.14)
cue(at("toque"), "success", 0.08)
# 10. dos dedos, zoom
cue(at("dos") - 0.05, "pop", 0.09)
cue(at("zoom") - 0.05, "whoosh", 0.07)
# 11-12. lana: nada
cue(at("lana") - 0.05, "pop", 0.08)
cue(at("apretando") + 0.15, "stamp", 0.09)
cue(at("nadie") - 0.05, "tap", 0.1)
cue(at("nadie") + 0.35, "tap", 0.1)
# 13-14. lluvia y gotas
for k in range(5):
    cue(at("lluvia") + k * 0.35, "tap", 0.06)
cue(at("gota") - 0.05, "ding", 0.1)
# 15-16. hilo conductor
cue(at("hilo") - 0.1, "riser", 0.06)
cue(at("cristal", 2) - 0.05, "success", 0.08)
# 17-18. menos de 1 pF
cue(at("sintio") - 0.05, "glitch", 0.06)
cue(at("llevo") - 0.05, "impact", 0.1)
# 19. mándaselo
cue(at("mojadas") + 0.1, "tap", 0.12)
cue(at("mojadas") + 0.15, "success", 0.08)
# 20. sígueme
cue(at("noticiasde.ia") + 0.05, "tap", 0.14)
cue(at("noticiasde.ia") + 0.1, "success", 0.1)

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

out = os.path.join(ROOT, "public/mix/tactil.wav")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11,volume=1.5dB",
                "-ar", str(SR), "-ac", "2", out], check=True)
os.remove(raw)
print("ok", out)
