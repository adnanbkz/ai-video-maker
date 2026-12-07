"""PLANTILLA de mezcla: voz + efectos VARIADOS del banco (tools/sfx_banco.py) en una sola pista sin distorsión.

Copiar a tools/mix_<tema>.py, cambiar TEMA y escribir los cue() del reel.
Uso: python3 tools/mix_<tema>.py
Salida: public/mix/<tema>.wav (normalizada a -14 LUFS, pico real -1.5 dB, con ffmpeg loudnorm)
"""
import json, os, re, subprocess, sys, unicodedata, wave

import numpy as np

ROOT = os.path.join(os.path.dirname(__file__), "..")
SR = 44100
TEMA = "chmod"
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


timing = json.load(open(os.path.join(ROOT, f"src/{TEMA}.timing.json"), encoding="utf-8"))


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


voice = read_wav(os.path.join(ROOT, f"public/voice/{TEMA}.wav"))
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

# SFX bajos (0.05-0.12 con voz). Categorías: whoosh pop tap ding impact boom stamp riser glitch typing success
# error swipe camera cash laser alarm (+ pad/engine/latido/siren antiguos). Ejemplos:
S = timing["segs"]
TLmsg = S[1]["from"]
cue(0.6, "pop", 0.1)                       # cartel "!" encima de Marc
cue(0.25, "typing", 0.05)                  # Marc teclea
cue(TLmsg - 0.2, "swipe", 0.1)             # terminal en pantalla
cue(TLmsg + 0.3, "error", 0.07)            # Permission denied
cue(at("ya") , "typing", 0.08)             # teclea el chmod
w0 = S[1]["from"] + 1.5                    # pasos de Sofía
for k in range(6):
    cue(w0 + k * 0.42, "tap", 0.06)
cue(S[1]["from"] - 0.1, "pop", 0.09)       # burbujas del chat
for i in (2, 3):
    cue(S[i]["from"] - 0.1, "pop", 0.09)
cue(S[2]["from"] - 0.05, "impact", 0.07)   # "¡Marc!"
cue(S[4]["from"] - 0.15, "whoosh", 0.12)   # pregunta
for k in range(4):
    cue(S[4]["from"] + 0.25 + k * 0.15, "tap", 0.08)
cd0 = S[4]["from"] + 1.0
for k in range(5):                         # cuenta atrás 5..1
    cue(cd0 + k * (S[5]["from"] - cd0) / 5, "tap", 0.2 if k < 3 else 0.26)
cue(S[5]["from"] - 0.5, "riser", 0.08)
cue(S[5]["from"], "success", 0.18)         # revelación + confeti
cue(S[5]["from"] + 0.05, "ding", 0.12)
cue(S[5]["from"] + 1.6, "whoosh", 0.08)    # entra la mascota
cue(S[6]["from"] - 0.5, "swipe", 0.1)      # tarjeta de piezas
for wd in ("7", "menos", "barra"):
    cue(at(wd) - 0.05, "pop", 0.07)
cue(S[7]["from"] - 0.2, "glitch", 0.08)    # lo peor: sudo roto
cue(S[7]["from"] + 0.8, "error", 0.06)
cue(at("quita") - 0.05, "stamp", 0.09)
cue(S[8]["from"] - 0.2, "whoosh", 0.1)     # puntuación (a cero)
cue(S[8]["from"] + 0.5, "error", 0.06)
cue(S[9]["from"] - 0.05, "pop", 0.07)      # "¿y si pruebo con 888?"
cue(S[10]["from"], "whoosh", 0.1)          # Sígueme
cue(at("sigueme") + 0.4, "tap", 0.12)
cue(at("sigueme") + 0.45, "ding", 0.08)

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
