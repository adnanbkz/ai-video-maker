"""Mezcla la voz + efectos de sonido (generados con Python) en una sola pista sin distorsión.

Uso: python3 tools/mix_youtube.py
Salida: public/mix/youtube.wav (normalizada a -14 LUFS, pico real -1.5 dB, con ffmpeg loudnorm)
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


timing = json.load(open(os.path.join(ROOT, "src/youtube.timing.json"), encoding="utf-8"))


def norm(s):
    s = unicodedata.normalize("NFD", s.lower())
    s = "".join(ch for ch in s if unicodedata.category(ch) != "Mn")
    s = re.sub(r"[^a-z0-9.]", "", s)
    return re.sub(r"\.$", "", s)


def at(word, after=0.0):
    # mismo criterio que A() en src/youtube/scenes.ts: primera vez que se dice a partir de `after`
    for w in timing["words"]:
        if norm(w["w"]) == norm(word) and w["start"] >= after - 0.01:
            return w["start"]
    raise KeyError(word)


voice = read_wav(os.path.join(ROOT, "public/voice/youtube.wav"))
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
scene_cuts = [at("esto") - 0.3, at("lo", 8) - 0.3, at("guion") - 0.4, at("otra", 15.4) - 0.3, at("otra", 18.2) - 0.3,
              at("otra", 21.5) - 0.3, at("y", 24.2) - 0.25, at("pero") - 0.25, at("busca") - 0.25, at("abres") - 0.3,
              at("ojo") - 0.25, at("como", 41) - 0.3, at("comenta") - 0.25, at("y", 45.9) - 0.2]
for c in scene_cuts:
    cue(c - 0.2, "whoosh", 0.12)

# 0. gancho: tajo al logo y "casi"
cue(0.05, "pop", 0.13)
cue(at("cargarse"), "whoosh", 0.13)
cue(at("youtube"), "impact", 0.18)
cue(at("youtube"), "glitch", 0.1)
cue(at("casi") - 0.05, "pop", 0.14)
# 1. repo + checks
cue(at("esto") - 0.05, "pop", 0.12)
for w in ("gratis", "codigo", "registro", "claves"):
    cue(at(w) - 0.05, "ding", 0.09)
# 2. son once
cue(at("lo", 8) + 0.1, "pop", 0.13)
cue(at("once") - 0.3, "riser", 0.1)
cue(at("once") - 0.05, "impact", 0.16)
for k in range(10):
    cue(at("once") + k * 0.035, "pop", 0.05)
# 3. guion
cue(at("veintiun") - 0.05, "flip", 0.12)
for k in range(5):
    cue(at("nota") + k * 0.08, "tap", 0.08)
cue(at("grabes") - 0.1, "stamp", 0.16)
# 4. título + miniatura
cue(at("otra", 15.4), "pop", 0.12)
cue(at("como", 16.9) - 0.1, "whoosh", 0.1)
cue(at("pareja") - 0.05, "ding", 0.13)
# 5. cortes
for k in range(4):
    cue(at("marca") + k * 0.3, "glitch", 0.07)
cue(at("segundo") - 0.1, "stamp", 0.14)
# 6. comentarios
for k in range(6):
    cue(at("ordena") + k * 0.18 + 0.25, "tap", 0.1)
cue(at("contesta"), "typing", 0.1)
# 7. semana
for k in range(5):
    cue(at("y", 24.2) + 0.25 + k * 0.15, "pop", 0.09)
# 8. motor viral
cue(at("pero") - 0.05, "riser", 0.1)
cue(at("motor") - 0.1, "impact", 0.16)
cue(at("motor"), "success", 0.11)
# 9. ranking
for k in range(4):
    cue(at("busca") + k * 0.12, "pop", 0.09)
cue(at("superen"), "riser", 0.08)
for k in range(4):
    cue(at("gancho", 31) + k * 0.15, "tap", 0.11)
# 10. cómo se usa
cue(at("abres") - 0.05, "pop", 0.12)
cue(at("pegas"), "tap", 0.15)
cue(at("pegas") + 0.45, "ding", 0.11)
cue(at("escribes") + 0.3, "typing", 0.1)
# 11. no publica nada
cue(at("ojo") - 0.05, "alarm", 0.06)
cue(at("publica") - 0.05, "stamp", 0.15)
cue(at("claude", 39), "typing", 0.08)
cue(at("tu", 40) + 0.3, "tap", 0.15)
cue(at("tu", 40) + 0.35, "success", 0.12)
# 12. pregunta
cue(at("como", 41) + 0.05, "pop", 0.13)
cue(at("usarias") - 0.1, "pop", 0.11)
# 13. comenta
cue(at("comenta") - 0.05, "pop", 0.13)
cue(at("youtube", 44), "typing", 0.08)
for k in range(9):
    cue(at("youtube", 44) + 0.2 + k * 0.12, "pop", 0.05)
# 14. CTA
cue(at("sigueme") - 0.2, "pop", 0.15)
cue(at("noticiasde.ia") + 0.3, "tap", 0.18)
cue(at("noticiasde.ia") + 0.35, "success", 0.12)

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

out = os.path.join(ROOT, "public/mix/youtube.wav")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11,volume=1.5dB",
                "-ar", str(SR), "-ac", "2", out], check=True)
os.remove(raw)
print("ok", out)
