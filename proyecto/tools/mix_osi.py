"""PLANTILLA de mezcla: voz + efectos VARIADOS del banco (tools/sfx_banco.py) en una sola pista sin distorsión.

Copiar a tools/mix_<tema>.py, cambiar TEMA y escribir los cue() del reel.
Uso: python3 tools/mix_<tema>.py
Salida: public/mix/<tema>.wav (normalizada a -14 LUFS, pico real -1.5 dB, con ffmpeg loudnorm)
"""
import json, os, re, subprocess, sys, unicodedata, wave

import numpy as np

ROOT = os.path.join(os.path.dirname(__file__), "..")
SR = 44100
TEMA = "osi"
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
cue(at("foto") - 0.1, "pop", 0.08)
cue(at("pulsa") + 0.3, "tap", 0.12)
cue(at("segundo", 0) + 0.1, "whoosh", 0.1)
cue(at("segundo", 0) + 1.3, "ding", 0.08)
cue(at("pero", 0), "riser", 0.06)
cue(at("siete", 0) - 0.3, "whoosh", 0.11)
for i in range(7):
    cue(at("siete", 0) - 0.2 + i * 0.06, "tap", 0.05)
cue(at("osi", 0) - 0.1, "impact", 0.1)
for w, n in [("capa", 0), ("capa", 2), ("capa", 3), ("capa", 4), ("capa", 5), ("capa", 6), ("capa", 7)]:
    cue(at(w, n) - 0.25, "whoosh", 0.1)
    cue(at(w, n) + 0.05, "stamp", 0.07)
cue(at("dice") - 0.1, "pop", 0.08)
cue(at("protocolos"), "pop", 0.06)
cue(at("http"), "ding", 0.06)
cue(at("dns"), "ding", 0.06)
cue(at("comprime"), "swipe", 0.08)
cue(at("cifra"), "glitch", 0.08)
cue(at("candado"), "stamp", 0.09)
cue(at("servidor") - 0.2, "riser", 0.06)
cue(at("tokio", 0), "pop", 0.07)
cue(at("conversacion"), "laser", 0.05)
cue(at("llamada"), "ding", 0.06)
cue(at("corta"), "impact", 0.09)
cue(at("numero") - 0.2, "typing", 0.05)
cue(at("tcp", 0), "pop", 0.07)
cue(at("pierde", 0), "error", 0.07)
cue(at("pedir"), "success", 0.06)
cue(at("udp"), "pop", 0.07)
cue(at("perdidos"), "error", 0.06)
cue(at("etiqueta", 0), "swipe", 0.07)
cue(at("ip", 0), "stamp", 0.09)
cue(at("router", 0) - 0.2, "pop", 0.08)
cue(at("mac"), "stamp", 0.09)
cue(at("llevalo"), "whoosh", 0.07)
cue(at("deja"), "glitch", 0.08)
cue(at("ondas") - 0.2, "whoosh", 0.1)
cue(at("cables") - 0.1, "laser", 0.05)
cue(at("fibra") - 0.3, "whoosh", 0.09)
cue(at("unos") - 0.2, "whoosh", 0.1)
for i in range(6):
    cue(at("unos") + 0.3 + i * (at("tokio", 1) - at("unos")) / 6, "tap", 0.05)
cue(at("tokio", 1), "ding", 0.08)
cue(at("fijate") - 0.15, "whoosh", 0.1)
for n in (1, 2, 3):
    cue(at("paquete", n) - 0.1, "pop", 0.08)
cue(at("encapsulacion"), "impact", 0.09)
cue(at("tokio", 2) - 0.15, "whoosh", 0.1)
cue(at("senales", 1), "pop", 0.06)
cue(at("etiquetas"), "swipe", 0.08)
cue(at("ordenan"), "typing", 0.05)
cue(at("abre"), "success", 0.07)
cue(at("ensena") - 0.25, "whoosh", 0.1)
cue(at("mono", 0), "impact", 0.1)
cue(at("llega", 0) - 0.75, "whoosh", 0.1)
for w in ["senal", "router", "pierde", "faltan", "error"]:
    n = 1 if w in ("router", "pierde") else 0
    cue(at(w, n), "error" if w != "error" else "alarm", 0.06)
cue(at("siendo") - 0.1, "whoosh", 0.09)
cue(at("tcp", 1), "pop", 0.07)
cue(at("siete", 1) - 0.15, "whoosh", 0.1)
for i in range(7):
    cue(at("siete", 1) + i * 0.08, "tap", 0.05)
cue(at("segundo", 2) + 0.5, "success", 0.08)
cue(at("vea", 1) - 0.2, "whoosh", 0.09)
cue(at("sigueme") - 0.1, "whoosh", 0.1)
cue(at("sigueme") + 1.2, "tap", 0.12)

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
