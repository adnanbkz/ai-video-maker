"""PLANTILLA de mezcla: voz + efectos VARIADOS del banco (tools/sfx_banco.py) en una sola pista sin distorsión.

Copiar a tools/mix_<tema>.py, cambiar TEMA y escribir los cue() del reel.
Uso: python3 tools/mix_<tema>.py
Salida: public/mix/<tema>.wav (normalizada a -14 LUFS, pico real -1.5 dB, con ffmpeg loudnorm)
"""
import json, os, re, subprocess, sys, unicodedata, wave

import numpy as np

ROOT = os.path.join(os.path.dirname(__file__), "..")
SR = 44100
TEMA = "gemma"  # nvidia-steamos"  # <- cambiar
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


# TOPE DURO DE PAUSAS (2026-11-22): si la voz tiene algún silencio > 0,30 s (0,22 s en el gancho) no se mezcla,
# así no existe public/mix/<tema>.wav y el render no puede salir. Arreglar con tools/voz/pausas.py fix.
_chk = subprocess.run([sys.executable, "-I", os.path.join(ROOT, "tools/voz/pausas.py"), "check",
                       os.path.join(ROOT, f"public/voice/{TEMA}.wav")])
if _chk.returncode != 0:
    sys.exit("ABORTADO: la voz tiene pausas largas. Nada de mezclar ni renderizar hasta arreglarlo.")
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


# Sin música ni pad (regla 11): solo voz + SFX del banco.
# SFX bajos (0.05-0.12 con voz). Categorías: whoosh pop tap ding impact boom stamp riser glitch typing success
# error swipe camera cash laser alarm click toggle (+ pad/engine/latido/siren antiguos). Ejemplos:
cue(0.0, "whoosh", 0.09)
cue(at("ia") - 0.05, "pop", 0.08)
cue(at("modo") - 0.1, "tap", 0.09)
cue(at("avion") + 0.05, "stamp", 0.11)
cue(at("se") - 0.25, "whoosh", 0.08)
cue(at("no") - 0.25, "swipe", 0.07)
cue(at("web"), "error", 0.07)
cue(at("nube"), "error", 0.07)
cue(at("se", 1) - 0.25, "whoosh", 0.08)
cue(at("pesa") - 0.25, "swipe", 0.07)
cue(at("pesa") - 0.3, "ding", 0.05)
cue(at("medio"), "stamp", 0.1)
cue(at("lo") - 0.3, "whoosh", 0.07)
cue(at("sale") - 0.1, "pop", 0.07)
cue(at("como") - 0.15, "impact", 0.13)
cue(at("curiosidad"), "stamp", 0.1)
cue(at("cerebro") - 0.25, "glitch", 0.07)
cue(at("pendrive") - 0.6, "swipe", 0.07)
cue(at("nvidia"), "pop", 0.08)
cue(at("movil", 2) - 0.35, "whoosh", 0.08)
cue(at("ve"), "pop", 0.07)
cue(at("oye"), "pop", 0.07)
cue(at("haces") - 0.25, "swipe", 0.07)
cue(at("foto"), "tap", 0.09)
cue(at("hablas") - 0.25, "whoosh", 0.07)
cue(at("transcribe"), "typing", 0.05)
cue(at("traduce") - 0.3, "swipe", 0.07)
cue(at("sin"), "error", 0.07)
cue(at("movil", 3) - 0.3, "whoosh", 0.08)
cue(at("pues") - 0.25, "swipe", 0.07)
cue(at("8"), "ding", 0.06)
cue(at("como", 1) - 0.25, "whoosh", 0.08)
cue(at("como", 1) + 0.1, "stamp", 0.09)
cue(at("descargas") - 0.25, "swipe", 0.07)
cue(at("eliges") - 0.25, "whoosh", 0.07)
cue(at("das"), "tap", 0.09)
cue(at("activas") - 0.25, "swipe", 0.07)
cue(at("avion", 1) - 0.05, "tap", 0.09)
cue(at("preguntas", 1) - 0.3, "whoosh", 0.07)
cue(at("quieras"), "typing", 0.05)
cue(at("gratis"), "stamp", 0.1)
cue(at("sigueme") - 0.3, "whoosh", 0.08)
cue(at("sigueme") + 1.4, "success", 0.08)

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
