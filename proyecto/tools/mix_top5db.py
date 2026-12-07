"""PLANTILLA de mezcla: voz + efectos VARIADOS del banco (tools/sfx_banco.py) en una sola pista sin distorsión.

Copiar a tools/mix_<tema>.py, cambiar TEMA y escribir los cue() del reel.
Uso: python3 tools/mix_<tema>.py
Salida: public/mix/<tema>.wav (normalizada a -14 LUFS, pico real -1.5 dB, con ffmpeg loudnorm)
"""
import json, os, re, subprocess, sys, unicodedata, wave

import numpy as np

ROOT = os.path.join(os.path.dirname(__file__), "..")
SR = 44100
TEMA = "top5db"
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
cue(0.0, "whoosh", 0.1)
cue(at("cinco") + 0.05, "pop", 0.08)
cue(at("cinco") + 0.3, "pop", 0.07)
cue(at("diferente") + 0.1, "impact", 0.1)
cue(at("quedate") - 0.2, "swipe", 0.07)
cue(at("cada") - 0.3, "whoosh", 0.09)
cue(at("dbengines", 1), "typing", 0.06)
cue(at("442") - 0.15, "riser", 0.06)
cue(at("442") + 0.8, "ding", 0.08)
cue(at("google") - 0.1, "swipe", 0.08)
cue(at("google") + 0.1, "typing", 0.05)
cue(at("ofertas") - 0.05, "pop", 0.08)
cue(at("stack") - 0.1, "pop", 0.08)
cue(at("y", 2) - 0.3, "whoosh", 0.1)
cue(at("oracle") - 0.05, "impact", 0.1)
cue(at("bancos") - 0.1, "camera", 0.07)
cue(at("aerolineas") - 0.1, "tap", 0.08)
cue(at("hospitales") - 0.1, "camera", 0.07)
cue(at("segunda") - 0.3, "whoosh", 0.1)
cue(at("mysql") - 0.05, "pop", 0.09)
cue(at("wordpress") - 0.1, "swipe", 0.08)
cue(at("internet"), "ding", 0.07)
cue(at("tercera") - 0.3, "whoosh", 0.1)
cue(at("sql") - 0.1, "pop", 0.09)
cue(at("microsoft") - 0.1, "tap", 0.08)
cue(at("ojo") - 0.3, "whoosh", 0.1)
cue(at("postgresql") - 0.1, "pop", 0.09)
cue(at("sube") - 0.5, "riser", 0.06)
cue(at("sube"), "success", 0.08)
cue(at("estas") - 0.3, "whoosh", 0.1)
for k in range(4): cue(at("estas") + k * 0.1, "tap", 0.05)
cue(at("tablas") - 0.1, "swipe", 0.08)
cue(at("filas"), "tap", 0.06)
cue(at("columnas"), "tap", 0.06)
cue(at("pedidos") - 0.1, "swipe", 0.08)
cue(at("numero") - 0.1, "laser", 0.05)
cue(at("y", 8) - 0.3, "whoosh", 0.1)
cue(at("y", 8), "riser", 0.07)
cue(at("mongodb") - 0.05, "boom", 0.11)
cue(at("tablas", 1) + 0.1, "stamp", 0.08)
cue(at("documento") - 0.2, "glitch", 0.05)
cue(at("documento"), "typing", 0.05)
cue(at("ficha") - 0.1, "pop", 0.08)
cue(at("relacional") - 0.3, "whoosh", 0.1)
cue(at("encaja"), "ding", 0.07)
cue(at("documental") - 0.15, "swipe", 0.09)
cue(at("tu"), "pop", 0.07)
cue(at("sigueme") - 0.2, "whoosh", 0.1)
cue(at("sigueme") + 1.3, "tap", 0.1)
cue(at("sigueme") + 1.4, "success", 0.08)
# cue(at("palabra") - 0.25, "whoosh", 0.09)
# cue(at("otra"), "pop", 0.07)
# cue(at("dato"), "impact", 0.1)
# cue(at("sigueme") + 1.2, "tap", 0.1)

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
