"""PLANTILLA de mezcla: voz + efectos VARIADOS del banco (tools/sfx_banco.py) en una sola pista sin distorsión.

Copiar a tools/mix_<tema>.py, cambiar TEMA y escribir los cue() del reel.
Uso: python3 tools/mix_<tema>.py
Salida: public/mix/<tema>.wav (normalizada a -14 LUFS, pico real -1.5 dB, con ffmpeg loudnorm)
"""
import json, os, re, subprocess, sys, unicodedata, wave

import numpy as np

ROOT = os.path.join(os.path.dirname(__file__), "..")
SR = 44100
TEMA = "signal"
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


timing = {"words": json.load(open(os.path.join(ROOT, "src/signal/signal_words.json"), encoding="utf-8"))}


def norm(s):
    s = unicodedata.normalize("NFD", s.lower())
    s = "".join(ch for ch in s if unicodedata.category(ch) != "Mn")
    s = re.sub(r"[^a-z0-9.]", "", s)
    return s.rstrip(".")


def at(word, n=0):
    # mismo criterio que makeA() en src/kit/motion.tsx: n-ésima vez que se dice (admite "a|b")
    alts = [norm(a) for a in word.split("|")]
    hits = [w["s"] for w in timing["words"] if norm(w["w"]) in alts]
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


# Sin música (no es explicativo). Pocos SFX, elegidos, bajos.
import subprocess as _sp
_sp.run(["python3", "-I", os.path.join(ROOT, "tools/voz/pausas.py"), "check", os.path.join(ROOT, "public/voice/signal.wav")], check=True)
cue(0.0, "glitch", 0.07)
cue(at("dentro") - 0.05, "alarm", 0.05)
cue(at("leido") - 0.15, "whoosh", 0.07)
cue(at("linea") , "typing", 0.05)
cue(at("hasta") - 0.15, "whoosh", 0.07)
cue(at("maquina"), "pop", 0.07)
cue(at("protege") - 0.15, "swipe", 0.07)
cue(at("miles"), "cash", 0.05)
cue(at("encontro") - 0.3, "riser", 0.06)
cue(at("pero") - 0.15, "impact", 0.1)
cue(at("hackeo"), "stamp", 0.09)
cue(at("bestia"), "boom", 0.07)
cue(at("expertos") - 0.4, "whoosh", 0.07)
cue(at("esta") - 0.05, "whoosh", 0.07)
cue(at("cuatro"), "ding", 0.07)
cue(at("6") - 0.4, "swipe", 0.07)
cue(at("y", 1) - 0.1, "pop", 0.07)
cue(at("alphaproof") - 0.3, "whoosh", 0.08)
cue(at("agentes", 0) - 0.1, "pop", 0.07)
cue(at("humanos") - 0.1, "swipe", 0.07)
cue(at("agentes", 1) - 0.1, "whoosh", 0.07)
cue(at("comprueba"), "success", 0.07)
cue(at("para") - 0.1, "glitch", 0.06)
cue(at("cazo") - 0.2, "laser", 0.06)
cue(at("dos", 1), "impact", 0.08)
cue(at("la", 1) - 0.1, "whoosh", 0.08)
cue(at("demostrado"), "stamp", 0.09)
cue(at("hackeen"), "error", 0.06)
cue(at("mensajes"), "success", 0.06)
cue(at("siguiente") - 0.15, "whoosh", 0.07)
cue(at("te", 1) - 0.1, "pop", 0.08)
cue(at("sigueme"), "ding", 0.07)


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
