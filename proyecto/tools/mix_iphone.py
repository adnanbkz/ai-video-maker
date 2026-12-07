"""Mezcla la voz + efectos de sonido (generados con Python) en una sola pista sin distorsión.

Uso: python3 tools/mix_iphone.py
Salida: public/mix/iphone.wav (normalizada a -14 LUFS, pico real -1.5 dB, con ffmpeg loudnorm)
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


timing = json.load(open(os.path.join(ROOT, "src/iphone.timing.json"), encoding="utf-8"))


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


voice = read_wav(os.path.join(ROOT, "public/voice/iphone.wav"))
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
cuts = [at("y", 0), at("que", 0), at("en", 0), at("la", 1), at("justo"), at("y", 2), at("no", 1), at("pero"),
        at("solo"), at("y", 6), at("por"), at("eso", 1), at("mandaselo"), at("sigueme")]
for c in cuts:
    cue(c - 0.4, "whoosh", 0.09)
# 1. ladrón apaga el iPhone
cue(at("ladron") - 0.1, "pop", 0.1)
cue(at("apagarte"), "flip", 0.1)
cue(at("apagarte") + 0.6, "glitch", 0.07)
# 2. encontrar + 24 h
cue(at("encontrar") - 0.1, "pop", 0.11)
cue(at("veinticuatro|24") - 0.1, "riser", 0.08)
cue(at("veinticuatro|24") + 1.0, "impact", 0.14)
# 3. despiece
cue(at("dentro") - 0.1, "whoosh", 0.08)
cue(at("spoiler") - 0.1, "pop", 0.1)
cue(at("no", 0), "stamp", 0.11)
# 4-5. radio Bluetooth y AirPods
cue(at("11") - 0.15, "pop", 0.09)
cue(at("despierta") - 0.1, "glitch", 0.06)
cue(at("radio", 0) - 0.1, "ding", 0.12)
cue(at("misma") - 0.1, "pop", 0.09)
cue(at("airpods") - 0.15, "pop", 0.1)
# 6. pantalla a negro y lista de códigos
cue(at("negro") - 0.2, "glitch", 0.06)
cue(at("deja") - 0.1, "whoosh", 0.07)
cue(at("lista") - 0.1, "typing", 0.08)
cue(at("cifrados") - 0.1, "stamp", 0.1)
# 7. susurra y cambia cada 15 min
for k in range(3):
    cue(at("susurrar") + k * 0.9, "tap", 0.07)
cue(at("quince|15") - 0.1, "riser", 0.06)
cue(at("cambia"), "flip", 0.12)
# 8. sin GPS / internet / idea
for w in ("gps", "internet", "idea"):
    cue(at(w) - 0.1, "pop", 0.1)
    cue(at(w) + 0.25, "stamp", 0.08)
# 9. desconocido
cue(at("oye") - 0.02, "ding", 0.12)
cue(at("ubicacion") - 0.1, "pop", 0.1)
cue(at("cifra") - 0.1, "stamp", 0.1)
cue(at("apple", 0) - 0.4, "whoosh", 0.09)
cue(at("apple", 0) + 0.2, "success", 0.09)
# 10. solo tus dispositivos
cue(at("abrirlo") - 0.1, "tap", 0.12)
cue(at("apple", 1) - 0.1, "glitch", 0.07)
cue(at("desconocido", 1) - 0.1, "pop", 0.08)
# 11. batería y reserva
cue(at("bateria") - 0.3, "pop", 0.09)
cue(at("reserva") - 0.1, "ding", 0.12)
cue(at("cinco|5") - 0.05, "impact", 0.14)
# 12-13. aviso y ajustes
cue(at("debajo") - 0.1, "pop", 0.09)
cue(at("localizable") - 0.1, "ding", 0.11)
cue(at("activada") - 0.05, "tap", 0.14)
cue(at("activada"), "success", 0.09)
# 14. mándaselo
cue(at("amigo") + 0.2, "tap", 0.12)
cue(at("semana"), "whoosh", 0.08)
cue(at("semana") + 0.05, "pop", 0.1)
# 15. sígueme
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

out = os.path.join(ROOT, "public/mix/iphone.wav")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11,volume=1.5dB",
                "-ar", str(SR), "-ac", "2", out], check=True)
os.remove(raw)
print("ok", out)
