"""PLANTILLA de mezcla: voz + efectos VARIADOS del banco (tools/sfx_banco.py) en una sola pista sin distorsión.

Copiar a tools/mix_<tema>.py, cambiar TEMA y escribir los cue() del reel.
Uso: python3 tools/mix_<tema>.py
Salida: public/mix/<tema>.wav (normalizada a -14 LUFS, pico real -1.5 dB, con ffmpeg loudnorm)
"""
import json, os, re, subprocess, sys, unicodedata, wave

import numpy as np

ROOT = os.path.join(os.path.dirname(__file__), "..")
SR = 44100
TEMA = "mac16"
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


timing = {"words": json.load(open(os.path.join(ROOT, "src/mac16/mac16_words.json"), encoding="utf-8"))}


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
_sp.run(["python3", "-I", os.path.join(ROOT, "tools/voz/pausas.py"), "check", os.path.join(ROOT, "public/voice/mac16.wav")], check=True)
cue(0.0, "whoosh", 0.07)
cue(at("pc") - 0.3, "pop", 0.07)
cue(at("humilla") + 0.2, "stamp", 0.09)
cue(at("como") - 0.1, "swipe", 0.07)
cue(at("mira") - 0.05, "whoosh", 0.06)
cue(at("imagina") - 0.15, "whoosh", 0.07)
cue(at("procesador"), "pop", 0.07)
cue(at("grafica"), "pop", 0.07)
cue(at("ram", 1) , "pop", 0.07)
cue(at("fotocopias"), "camera", 0.06)
cue(at("mensajeros"), "swipe", 0.05)
cue(at("lento"), "tap", 0.06)
cue(at("energia"), "error", 0.05)
cue(at("roto") - 0.05, "boom", 0.08)
cue(at("soc") - 0.15, "whoosh", 0.07)
cue(at("solo"), "ding", 0.06)
cue(at("ram", 2) - 0.15, "whoosh", 0.07)
cue(at("soldada"), "stamp", 0.07)
cue(at("ahora") - 0.15, "whoosh", 0.07)
cue(at("deja"), "tap", 0.06)
cue(at("cero"), "success", 0.06)
cue(at("cero", 1), "impact", 0.07)
cue(at("por", 1) - 0.15, "whoosh", 0.07)
cue(at("modelos") - 0.1, "pop", 0.06)
cue(at("trampa") - 0.1, "alarm", 0.05)
cue(at("soldada", 1), "stamp", 0.08)
cue(at("abrir") + 0.45, "error", 0.06)
cue(at("siempre"), "impact", 0.08)
cue(at("mac", 2) - 0.1, "whoosh", 0.07)
cue(at("sigueme") - 0.1, "swipe", 0.07)
cue(at("noticiasdeia|noticias") + 0.2, "tap", 0.08)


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
