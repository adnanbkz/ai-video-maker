"""Mezcla la voz + efectos de sonido (generados con Python) en una sola pista sin distorsión.

Uso: python3 tools/mix_ps5.py  (vídeo de los emuladores de PS5, 2026-10-27)
Salida: public/mix/ps5.wav (normalizada a -14 LUFS, pico real -1.5 dB, con ffmpeg loudnorm)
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


timing = json.load(open(os.path.join(ROOT, "src/ps5.timing.json"), encoding="utf-8"))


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


voice = read_wav(os.path.join(ROOT, "public/voice/ps5.wav"))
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
cuts = [at("asi"), at("gta"), at("otro"), at("pero"), at("ps3"), at("usa"), at("casi"), at("falta"), at("pc", 3),
        at("kytyps5", 1), at("graficos"), at("kytyps5", 3), at("funciona", 1), at("silent", 1), at("todavia"), at("anyps5"),
        at("sin"), at("eso", 1), at("momento"), at("esto", 2), at("ya", 2), at("eso", 2), at("mandale"), at("comenta"), at("sigueme")]
for c in cuts:
    cue(c - 0.4, "whoosh", 0.07)
cue(at("juegos") + 0.1, "stamp", 0.12)
cue(at("comunidad"), "riser", 0.06)
cue(at("codigo") - 0.05, "ding", 0.1)
for w in ("gta", "spiderman", "silent"):
    cue(at(w) - 0.05, "pop", 0.09)
cue(at("kytyps5") - 0.05, "ding", 0.1)
cue(at("salta"), "whoosh", 0.08)
cue(at("directamente") + 0.1, "stamp", 0.11)
cue(at("posible") - 0.2, "pop", 0.1)
cue(at("distinto") - 0.1, "glitch", 0.06)
cue(at("linea"), "typing", 0.06)
cue(at("traducirla") + 0.2, "stamp", 0.1)
cue(at("misma") - 0.1, "ding", 0.1)
cue(at("idioma") - 0.15, "success", 0.09)
cue(at("funciona"), "success", 0.09)
for w in ("guarda", "sonido", "mando"):
    cue(at(w) - 0.25, "pop", 0.09)
cue(at("nadie") - 0.1, "glitch", 0.07)
cue(at("responde") - 0.1, "success", 0.09)
cue(at("copia") - 0.2, "typing", 0.06)
cue(at("programitas"), "typing", 0.06)
cue(at("entiende"), "impact", 0.11)
cue(at("vulkan") - 0.15, "whoosh", 0.07)
cue(at("habla") - 0.1, "success", 0.1)
cue(at("si", 1) - 0.05, "impact", 0.12)
cue(at("6") - 0.15, "ding", 0.1)
cue(at("fallos") - 0.15, "alarm", 0.05)
cue(at("cierres") + 0.1, "glitch", 0.07)
cue(at("terminarse"), "stamp", 0.09)
cue(at("convierte") - 0.1, "typing", 0.06)
cue(at("windows") - 0.1, "pop", 0.1)
cue(at("clic") - 0.1, "tap", 0.14)
cue(at("clic") + 0.1, "tap", 0.14)
cue(at("arranca") - 0.1, "success", 0.09)
cue(at("emulador", 3), "stamp", 0.12)
cue(at("porteo") - 0.2, "ding", 0.09)
cue(at("dreaming") - 0.1, "pop", 0.09)
cue(at("60") - 0.4, "riser", 0.05)
cue(at("60") + 0.2, "ding", 0.1)
cue(at("julio") - 0.1, "pop", 0.08)
cue(at("septiembre") - 0.1, "riser", 0.06)
cue(at("80") - 0.5, "typing", 0.05)
cue(at("80") + 0.5, "success", 0.09)
cue(at("copiados"), "riser", 0.05)
cue(at("legalmente") + 0.1, "stamp", 0.11)
cue(at("cabezon") - 0.1, "tap", 0.12)
cue(at("ps5", 5) - 0.1, "typing", 0.05)
cue(at("paginas") - 0.2, "pop", 0.1)
cue(at("sigueme") - 0.3, "whoosh", 0.07)
cue(at("noticiasde.ia") + 0.05, "tap", 0.15)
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

out = os.path.join(ROOT, "public/mix/ps5.wav")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11,volume=1.5dB",
                "-ar", str(SR), "-ac", "2", out], check=True)
os.remove(raw)
print("ok", out)
