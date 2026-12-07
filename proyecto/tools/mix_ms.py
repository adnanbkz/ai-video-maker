"""PLANTILLA de mezcla: voz + efectos VARIADOS del banco (tools/sfx_banco.py) en una sola pista sin distorsión.

Copiar a tools/mix_<tema>.py, cambiar TEMA y escribir los cue() del reel.
Uso: python3 tools/mix_<tema>.py
Salida: public/mix/<tema>.wav (normalizada a -14 LUFS, pico real -1.5 dB, con ffmpeg loudnorm)
"""
import json, os, re, subprocess, sys, unicodedata, wave

import numpy as np

ROOT = os.path.join(os.path.dirname(__file__), "..")
SR = 44100
TEMA = "ms"
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sfx_banco import Banco

banco = Banco(TEMA)  # cada reel elige variantes distintas (las menos usadas antes)


def read_wav(path):
    with wave.open(path) as w:
        assert w.getframerate() == SR, path
        x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32768
        if w.getnchannels() == 2:
            x = x.reshape(-1, 2).mean(axis=1)
    return x


timing = {"words": [{"w": x["w"], "start": x["s"]} for x in json.load(open(os.path.join(ROOT, "src/ms_words.json"), encoding="utf-8"))]}


def norm(s):
    s = unicodedata.normalize("NFD", s.lower())
    s = "".join(ch for ch in s if unicodedata.category(ch) != "Mn")
    s = re.sub(r"[^a-z0-9.]", "", s)
    return s.rstrip(".")


def at(word, n=0):
    # mismo criterio que makeA() en src/kit/motion.tsx: n-ésima vez que se dice (admite "a|b")
    alts = [norm(a) for a in word.split("|")]
    hits = [w["start"] for w in timing["words"] if norm(w["w"]) in alts]
    return hits[n]


voice = read_wav(os.path.join(ROOT, "public/voice/ms.wav"))
dur = len(voice) / SR + 2.0
mixbuf = np.zeros(int(dur * SR) + SR)

# voz: filtro paso alto suave (quita retumbe) y normalización a pico 0.7
v = voice - np.convolve(voice, np.ones(200) / 200, mode="same")
v = v / np.max(np.abs(v)) * 0.7
mixbuf[: len(v)] += v

def cue(t, name, gain):
    x = banco.get(name) * gain  # cada llamada = otra variante
    i = int(max(0, t) * SR)
    n = min(len(x), len(mixbuf) - i)
    mixbuf[i : i + n] += x[:n]


# colchón ambiental en bucle con fundidos
pad = banco.get("pad")
pos = 0
while pos < len(mixbuf):
    n = min(len(pad), len(mixbuf) - pos)
    mixbuf[pos : pos + n] += pad[:n] * 0.03
    pos += len(pad) - int(1.5 * SR)


cue(0.0, "impact", 0.16)
cue(0.05, "glitch", 0.12)
cue(at("ia") - 0.1, "typing", 0.06)
cue(at("porque") - 0.1, "error", 0.1)
cue(at("microsoft"), "boom", 0.13)
cue(at("outlook") - 0.2, "whoosh", 0.1)
cue(at("outlook"), "pop", 0.08)
cue(at("teams"), "pop", 0.08)
cue(at("copilot"), "pop", 0.08)
cue(at("dejaron"), "error", 0.09)
cue(at("dejaron") + 0.3, "glitch", 0.07)
cue(at("mundo") - 0.2, "swipe", 0.09)
cue(at("mundo") + 0.2, "alarm", 0.05)
cue(at("100.000") - 0.2, "riser", 0.07)
for i in range(5): cue(at("100.000") + i * 0.22, "tap", 0.06)
cue(at("hospitales") - 0.2, "whoosh", 0.09)
cue(at("papel"), "stamp", 0.12)
cue(at("empresa") - 0.2, "camera", 0.08)
cue(at("ia", 1) - 0.1, "pop", 0.08)
cue(at("30") - 0.1, "ding", 0.09)
cue(at("pero") - 0.15, "impact", 0.15)
cue(at("fallo") - 0.3, "typing", 0.06)
cue(at("codigo", 1), "success", 0.08)
cue(at("cambio") - 0.2, "swipe", 0.09)
cue(at("configuracion") + 0.1, "glitch", 0.09)
cue(at("configuracion") + 0.15, "stamp", 0.12)
cue(at("y", 2) - 0.1, "whoosh", 0.1)
cue(at("pequeno"), "laser", 0.06)
cue(at("tumba"), "boom", 0.13)
cue(at("porque", 1) - 0.1, "whoosh", 0.09)
cue(at("programa") + 0.2, "error", 0.08)
cue(at("sistema") - 0.15, "pop", 0.08)
cue(at("miles") - 0.1, "whoosh", 0.09)
cue(at("millones") - 0.2, "riser", 0.06)
cue(at("cambio", 2) - 0.1, "laser", 0.07)
cue(at("proceso") - 0.25, "impact", 0.12)
cue(at("conexiones"), "riser", 0.08)
cue(at("saturo"), "alarm", 0.07)
cue(at("saturo"), "stamp", 0.12)
cue(at("dejaron", 1), "boom", 0.11)
cue(at("responder"), "error", 0.09)
cue(at("microsoft", 1) - 0.2, "camera", 0.08)
cue(at("deshacerlo") - 0.15, "swipe", 0.09)
cue(at("deshacerlo") + 0.5, "success", 0.08)
cue(at("escribir") - 0.15, "whoosh", 0.1)
cue(at("resuelto", 1) - 0.1, "ding", 0.08)
cue(at("disenar") - 0.1, "pop", 0.08)
cue(at("todavia"), "impact", 0.13)
cue(at("todavia") + 0.05, "stamp", 0.11)
cue(at("tu") - 0.1, "whoosh", 0.1)
cue(at("resolvera"), "pop", 0.08)
cue(at("sigueme"), "tap", 0.1)
cue(at("sigueme") + 1.2, "ding", 0.08)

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

out = os.path.join(ROOT, f"public/mix/{TEMA}.wav")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11,volume=1.5dB",
                "-ar", str(SR), "-ac", "2", out], check=True)
os.remove(raw)
banco.guardar()
print("ok", out)
