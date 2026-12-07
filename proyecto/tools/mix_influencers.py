"""Mezcla la voz + efectos de sonido (generados con Python) en una sola pista sin distorsión.

Uso: python3 tools/mix_influencers.py
Salida: public/mix/influencers.wav (normalizada a -14 LUFS, pico real -1.5 dB, con ffmpeg loudnorm)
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


timing = json.load(open(os.path.join(ROOT, "src/influencers.timing.json"), encoding="utf-8"))


def norm(s):
    s = unicodedata.normalize("NFD", s.lower())
    s = "".join(ch for ch in s if unicodedata.category(ch) != "Mn")
    s = re.sub(r"[^a-z0-9.]", "", s)
    return re.sub(r"\.$", "", s)


def at(word, after=0.0):
    # mismo criterio que A() en src/influencers/scenes.ts: primera vez que se dice a partir de `after`
    for w in timing["words"]:
        if norm(w["w"]) == norm(word) and w["start"] >= after - 0.01:
            return w["start"]
    raise KeyError(word)


voice = read_wav(os.path.join(ROOT, "public/voice/influencers.wav"))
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

# SFX: segunda bajada (Adnan, 2026-10-24): ~0.65x las ganancias de mix_chatgpt.py, rango 0.08-0.2
scene_cuts = [at("y", 9.5) - 0.35, at("os") - 0.25, at("se", 19) - 0.3, at("son", 24.5) - 0.25, at("funcionan") - 0.3,
              at("pues") - 0.3, at("como", 35) - 0.3, at("escribes") - 0.35, at("y", 47.5) - 0.3, at("y", 58.3) - 0.25,
              at("y", 68) - 0.3, at("meta") - 0.35, at("y", 87) - 0.3, at("bueno") - 0.35, at("el", 101) - 0.3,
              at("asi") - 0.3, at("y", 114.5) - 0.3, at("sigueme") - 0.3]
for c in scene_cuts:
    cue(c - 0.2, "whoosh", 0.14)

# 1. gancho
cue(0.9, "pop", 0.13)
cue(at("chicos") - 0.1, "pop", 0.14)
cue(at("puede") - 0.4, "riser", 0.12)
cue(at("exista") - 0.05, "glitch", 0.16)
cue(at("exista") - 0.05, "impact", 0.17)
# 2. no son filtros / no existe
cue(at("no", 11) - 0.1, "pop", 0.13)
cue(at("filtros"), "stamp", 0.16)
cue(at("no", 12.9) - 0.05, "impact", 0.16)
for w, a in (("ella", 14), ("cuarto", 14), ("voz", 15)):
    cue(at(w, a) - 0.05, "glitch", 0.11)
# 3. me quedé loco
cue(at("investigar") - 0.1, "whoosh", 0.1)
cue(at("quede") - 0.1, "boom", 0.18)
for k in range(3):
    cue(at("quede") + k * 0.12, "pop", 0.11)
# 4. UGC
for k in range(3):
    cue(at("ugc") - 0.1 + k * 0.12, "pop", 0.13)
cue(at("ia", 20.8) - 0.1, "ding", 0.13)
cue(at("ugc", 21.5) - 0.1, "flip", 0.13)
for k in range(4):
    cue(at("descripcion") - 0.2 + k * 0.15, "tap", 0.12)
# 5. vídeos caseros
for k in range(3):
    cue(at("videos") - 0.15 + k * 0.2, "pop", 0.13)
cue(at("gente") - 0.1, "tap", 0.13)
# 6. contra la tele
cue(at("mejor") - 0.1, "ding", 0.13)
cue(at("tele") + 0.2, "stamp", 0.13)
cue(at("parecen") - 0.1, "stamp", 0.17)
cue(at("parecen") + 0.1, "success", 0.12)
# 7. fábrica
t = at("fabrican") - 0.1
while t < at("como", 35) - 0.6:
    cue(t, "tap", 0.09)
    t += 0.8
cue(at("inteligencia") + 0.5, "impact", 0.14)
# 8. ¿cómo?
cue(at("como", 35) - 0.1, "pop", 0.14)
cue(at("arcads") - 0.1, "pop", 0.14)
cue(at("heygen") - 0.1, "pop", 0.14)
# 9. pasos
cue(at("escribes") - 0.05, "typing", 0.11)
cue(at("eliges") - 0.1, "flip", 0.12)
cue(at("actor") + 0.1, "ding", 0.13)
cue(at("minutos") - 0.2, "whoosh", 0.11)
cue(at("minutos") + 0.1, "pop", 0.13)
for w in ("gestos", "pausas"):
    cue(at(w) - 0.1, "tap", 0.12)
cue(at("todo") - 0.1, "success", 0.13)
# 10. precio
cue(at("precio") - 0.2, "pop", 0.13)
cue(at("creador", 48.5) - 0.1, "pop", 0.12)
cue(at("cuantos") - 0.1, "stamp", 0.14)
cue(at("ia", 54.3) - 0.1, "pop", 0.12)
cue(at("once") - 0.1, "ding", 0.14)
cue(at("once", 57) - 0.1, "impact", 0.17)
cue(at("once", 57) - 0.1, "boom", 0.13)
# 11. 50 versiones
for k in range(12):
    cue(at("cincuenta") - 0.1 + k * 0.13, "tap", 0.08)
cue(at("tarde") - 0.05, "ding", 0.12)
cue(at("chica", 62) - 0.15, "pop", 0.13)
cue(at("coche") - 0.1, "pop", 0.13)
cue(at("quedas") - 0.2, "pop", 0.13)
cue(at("vende") - 0.1, "stamp", 0.16)
cue(at("vende") + 0.1, "success", 0.12)
# 12. Aitana
cue(at("espana") - 0.1, "pop", 0.13)
cue(at("aitana") - 0.1, "whoosh", 0.12)
cue(at("aitana") + 0.1, "pop", 0.13)
cue(at("existe", 73) - 0.1, "stamp", 0.17)
for k in range(5):
    cue(at("miles") - 0.1 + k * 0.18, "ding", 0.07)
cue(at("podemos") - 0.1, "whoosh", 0.11)
cue(at("cuatrocientos") - 0.4, "riser", 0.11)
cue(at("cuatrocientos") + 0.6, "success", 0.13)
# 13. Meta
cue(at("meta") - 0.15, "impact", 0.14)
cue(at("objetivo") - 0.15, "pop", 0.13)
cue(at("presupuesto") - 0.15, "pop", 0.13)
cue(at("ia", 83.3) - 0.35, "whoosh", 0.12)
cue(at("ia", 83.3) - 0.15, "impact", 0.15)
cue(at("anuncio", 84) - 0.15, "pop", 0.14)
cue(at("entero") - 0.1, "success", 0.13)
# 14. ¿legal?
cue(at("esto", 88) - 0.1, "pop", 0.12)
cue(at("legal") + 0.2, "stamp", 0.18)
# 15. leyes
for w in ("estados", "tiktok", "europa"):
    cue(at(w) - 0.25, "whoosh", 0.11)
    cue(at(w) - 0.05, "tap", 0.13)
cue(at("prohibiendo") - 0.1, "stamp", 0.16)
cue(at("deepfakes") - 0.1, "glitch", 0.1)
# 16. etiqueta
cue(at("etiqueta", 102) - 0.2, "riser", 0.1)
cue(at("etiqueta", 102) + 0.3, "whoosh", 0.1)
cue(at("ves") - 0.1, "impact", 0.14)
# 17. fíjate
cue(at("uso") - 0.2, "pop", 0.13)
cue(at("fijate") - 0.05, "ding", 0.13)
for w, a in (("imagen", 0), ("manos", 0), ("dientes", 0), ("voz", 111)):
    cue(at(w, a) - 0.05, "tap", 0.14)
cue(at("perfecta") - 0.1, "glitch", 0.1)
# 18. pregunta
cue(at("dime") - 0.2, "pop", 0.12)
cue(at("importa") + 0.1, "pop", 0.13)
cue(at("exista", 118) - 0.1, "impact", 0.13)
# 19. CTA
cue(at("sigueme") - 0.1, "pop", 0.15)
cue(at("perderte") - 0.1, "tap", 0.2)
cue(at("perderte") + 0.05, "success", 0.13)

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

out = os.path.join(ROOT, "public/mix/influencers.wav")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11,volume=1.5dB",
                "-ar", str(SR), "-ac", "2", out], check=True)
os.remove(raw)
print("ok", out)
