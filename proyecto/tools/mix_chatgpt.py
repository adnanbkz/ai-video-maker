"""Mezcla la voz + efectos de sonido (generados con Python) en una sola pista sin distorsión.

Uso: python3 tools/mix_chatgpt.py
Salida: public/mix/chatgpt.wav (normalizada a -14 LUFS, pico real -1.5 dB, con ffmpeg loudnorm)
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


timing = json.load(open(os.path.join(ROOT, "src/chatgpt.timing.json"), encoding="utf-8"))


def norm(s):
    s = unicodedata.normalize("NFD", s.lower())
    s = "".join(ch for ch in s if unicodedata.category(ch) != "Mn")
    s = re.sub(r"[^a-z0-9.]", "", s)
    return re.sub(r"\.$", "", s)


def at(word, after=0.0):
    # mismo criterio que A() en src/chatgpt/scenes.ts: primera vez que se dice a partir de `after`
    for w in timing["words"]:
        if norm(w["w"]) == norm(word) and w["start"] >= after - 0.01:
            return w["start"]
    raise KeyError(word)


voice = read_wav(os.path.join(ROOT, "public/voice/chatgpt.wav"))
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
    mixbuf[pos : pos + n] += pad[:n] * 0.045
    pos += len(pad) - int(1.5 * SR)

# SFX ~3 dB más bajos que en PHP2Shell (feedback de Adnan): ganancias 0.15–0.3
scene_cuts = [at("pero") - 0.15, at("2015") - 0.4, at("2017") - 0.4, at("esto") - 1.0, at("antano") - 0.2,
              at("transformer", 24.5) - 0.25, at("frase", 32) - 0.45, at("como", 38.5) - 0.3, at("la", 43) - 0.2,
              at("2018") - 0.4, at("2019") - 0.4, at("2020") - 0.35, at("cual") - 0.25, at("30") - 0.4,
              at("cinco") - 0.25, at("chatgpt", 75) - 0.3, at("sigueme") - 0.3]
for c in scene_cuts:
    cue(c - 0.2, "whoosh", 0.22)

# 1. gancho: ChatGPT aparece de la nada
cue(at("chatgpt") - 0.6, "riser", 0.18)
cue(at("chatgpt") + 0.05, "boom", 0.3)
cue(at("chatgpt") + 0.05, "glitch", 0.15)
cue(at("chatgpt") + 0.25, "pop", 0.2)
cue(at("chatgpt") + 0.65, "pop", 0.2)
cue(at("nada") - 0.1, "impact", 0.22)
# 2. cocina
cue(at("si") - 0.1, "pop", 0.2)
cue(at("siete") - 0.1, "stamp", 0.26)
# 3. 2015
cue(at("2015") + 0.2, "stamp", 0.26)
for w in ("sam", "elon", "otros"):
    cue(at(w) - 0.05, "pop", 0.2)
cue(at("openai") - 0.1, "ding", 0.2)
cue(at("sin") - 0.1, "tap", 0.25)
# 4. 2017 / Transformer
cue(at("2017") - 0.1, "whoosh", 0.18)
cue(at("transformer") - 0.1, "ding", 0.2)
cue(at("pieza") + 0.4, "riser", 0.15)
cue(at("pieza") + 0.95, "impact", 0.28)
cue(at("pieza") + 1.0, "success", 0.18)
# 5. ¿qué es?
for k in range(3):
    cue(at("y", 17) + k * 0.25 - 0.3, "pop", 0.18)
# 6. palabra por palabra
t0 = at("palabra") - 0.1
for k in range(9):
    cue(t0 + k * 0.36, "tap", 0.18)
cue(at("olvidado") - 0.1, "glitch", 0.18)
# 7. atención
cue(at("golpe") - 0.2, "impact", 0.3)
cue(at("mira") - 0.1, "riser", 0.14)
cue(at("importan") - 0.1, "ding", 0.22)
# 8. ejemplo
cue(at("cansado", 36) + 0.1, "whoosh", 0.18)
cue(at("perro", 37) - 0.1, "ding", 0.22)
cue(at("calle", 37.8) - 0.1, "stamp", 0.22)
# 9. entrenamiento
for k in range(10):
    cue(at("procesa") + k * 0.3, "flip", 0.15)
cue(at("cantidades") - 0.1, "riser", 0.15)
# 10. GPT
cue(at("t") - 0.1, "impact", 0.24)
cue(at("transformer", 44.5) - 0.1, "ding", 0.2)
# 11. 2018-2020
cue(at("gpt1") - 0.1, "pop", 0.22)
cue(at("apenas") - 0.1, "typing", 0.15)
cue(at("gpt2") - 0.1, "pop", 0.22)
cue(at("escribia") - 0.1, "typing", 0.15)
cue(at("no", 54) - 0.1, "stamp", 0.28)
cue(at("miedo") - 0.1, "alarm", 0.08)
cue(at("gpt3") - 0.1, "pop", 0.22)
cue(at("cien", 58) - 0.4, "riser", 0.16)
cue(at("cien", 58) + 0.2, "boom", 0.26)
cue(at("pero", 60) - 0.1, "typing", 0.15)
# 12. truco final
cue(at("cual") - 0.1, "ding", 0.18)
for k in range(4):
    cue(at("ensenarle") - 0.1 + k * 0.3, "pop", 0.16)
for k in range(4):
    cue(at("personas") + 0.3 + k * 0.25, "tap", 0.2)
# 13. lanzamiento
cue(at("30") + 0.1, "stamp", 0.28)
cue(at("abren") - 0.1, "whoosh", 0.18)
cue(at("abren") + 0.3, "pop", 0.2)
cue(at("gratis") - 0.1, "success", 0.2)
# 14. usuarios
cue(at("millon") - 0.4, "riser", 0.14)
cue(at("millon") + 0.4, "ding", 0.22)
cue(at("dos", 72) - 0.1, "riser", 0.2)
cue(at("cien", 73) - 0.08, "boom", 0.32)
cue(at("cien", 73) - 0.08, "impact", 0.22)
cue(at("cien", 73) + 0.2, "success", 0.2)
# 15. el rey
cue(at("rey") - 0.1, "ding", 0.22)
for k in range(4):
    cue(at("competencia") - 0.2 + k * 0.18, "pop", 0.18)
cue(at("sector") - 0.2, "tap", 0.2)
cue(at("primero") - 0.2, "glitch", 0.16)
cue(at("primero") + 0.1, "whoosh", 0.18)
cue(at("primero") + 0.45, "impact", 0.24)
# 16. CTA
cue(at("sigueme") - 0.1, "pop", 0.24)
cue(at("aprender") - 0.1, "tap", 0.3)
cue(at("aprender") + 0.05, "success", 0.2)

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

out = os.path.join(ROOT, "public/mix/chatgpt.wav")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11,volume=1.5dB",
                "-ar", str(SR), "-ac", "2", out], check=True)
os.remove(raw)
print("ok", out)
