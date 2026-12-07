"""PLANTILLA de mezcla: voz + efectos VARIADOS del banco (tools/sfx_banco.py) en una sola pista sin distorsión.

Copiar a tools/mix_<tema>.py, cambiar TEMA y escribir los cue() del reel.
Uso: python3 tools/mix_<tema>.py
Salida: public/mix/<tema>.wav (normalizada a -14 LUFS, pico real -1.5 dB, con ffmpeg loudnorm)
"""
import json, os, re, subprocess, sys, unicodedata, wave

import numpy as np

ROOT = os.path.join(os.path.dirname(__file__), "..")
SR = 44100
TEMA = "bancos"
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
cue(1.3, "boom", 0.12)            # la bóveda se cierra
cue(1.5, "whoosh", 0.1)           # el robot sale volando
cue(1.55, "stamp", 0.14)          # ACCESO DENEGADO
cue(at("hablo") - 0.2, "swipe", 0.1)   # monitor baja
cue(at("hablo") + 0.3, "pop", 0.07)
cue(at("muse"), "tap", 0.08)
cue(at("meta"), "pop", 0.07)
cue(at("entran") - 0.2, "whoosh", 0.08)
cue(at("entran") + 0.2, "ding", 0.06)
cue(at("usuario") - 0.2, "typing", 0.06)
cue(at("contrasena"), "typing", 0.06)
cue(at("miran") - 0.2, "swipe", 0.08)
cue(at("saldo"), "cash", 0.08)
cue(at("mover"), "tap", 0.08)
cue(at("mover") + 0.5, "error", 0.1)
cue(at("charles") - 0.2, "whoosh", 0.08)
cue(at("bloquea"), "pop", 0.06)
cue(at("decenas"), "impact", 0.09)
cue(at("y", 2) - 0.2, "riser", 0.06)
cue(at("pero", 0) - 0.15, "whoosh", 0.1)
cue(at("pero", 0), "impact", 0.11)
cue(at("24"), "pop", 0.08)
cue(at("wells") - 0.2, "swipe", 0.08)
cue(at("wells"), "ding", 0.06)
cue(at("si") - 0.2, "whoosh", 0.08)
cue(at("culpa"), "stamp", 0.13)
cue(at("culpa") + 0.05, "boom", 0.06)
cue(at("jpmorgan") - 0.2, "swipe", 0.08)
cue(at("jpmorgan"), "ding", 0.07)
cue(at("bank"), "ding", 0.07)
cue(at("y", 4) - 0.2, "whoosh", 0.1)
cue(at("habia") - 0.2, "swipe", 0.08)
cue(at("api"), "pop", 0.07)
cue(at("juez") - 0.2, "whoosh", 0.08)
cue(at("frenado") + 0.05, "impact", 0.13)
cue(at("frenado") + 0.1, "stamp", 0.08)
cue(at("asi") - 0.2, "swipe", 0.07)
cue(at("camino"), "glitch", 0.06)
cue(at("los", 3) - 0.2, "whoosh", 0.1)
cue(at("dar"), "swipe", 0.06)
cue(at("riesgo"), "alarm", 0.04)
cue(at("pero", 1) - 0.2, "whoosh", 0.08)
cue(at("un", -1) - 0.2, "swipe", 0.08)
cue(at("sacar"), "cash", 0.08)
cue(at("intereses"), "success", 0.08)
cue(at("protegen") - 0.3, "whoosh", 0.09)
cue(at("ti"), "tap", 0.07)
cue(at("negocio"), "impact", 0.1)
cue(at("leo") - 0.2, "swipe", 0.08)
cue(at("leo") + 0.1, "pop", 0.05)
cue(at("leo") + 0.35, "pop", 0.05)
cue(at("sigueme") - 0.15, "whoosh", 0.09)
cue(at("sigueme") + 1.2, "tap", 0.1)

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
