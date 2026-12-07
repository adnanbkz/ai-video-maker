"""PLANTILLA de mezcla: voz + efectos VARIADOS del banco (tools/sfx_banco.py) en una sola pista sin distorsión.

Copiar a tools/mix_<tema>.py, cambiar TEMA y escribir los cue() del reel.
Uso: python3 tools/mix_<tema>.py
Salida: public/mix/<tema>.wav (normalizada a -14 LUFS, pico real -1.5 dB, con ffmpeg loudnorm)
"""
import json, os, re, subprocess, sys, unicodedata, wave

import numpy as np

ROOT = os.path.join(os.path.dirname(__file__), "..")
SR = 44100
TEMA = "nemotron"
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


# Sin música ni pad (regla 11). Pocos SFX escogidos, bajos pero audibles, en los cortes y golpes.
cue(0.0, "whoosh", 0.09)
cue(at("ia") - 0.05, "pop", 0.08)
cue(at("pendrive") - 0.05, "swipe", 0.07)
cue(at("gratis"), "stamp", 0.12)
cue(at("se") - 0.25, "whoosh", 0.08)
cue(at("nemotron"), "tap", 0.07)
cue(at("pesa") - 0.25, "swipe", 0.07)
cue(at("cabe") - 0.05, "pop", 0.07)
cue(at("funciona") - 0.3, "whoosh", 0.08)
cue(at("sin"), "error", 0.07)
cue(at("pero") - 0.1, "impact", 0.13)
cue(at("bestia"), "stamp", 0.1)
cue(at("dentro") - 0.25, "glitch", 0.07)
cue(at("gemma") - 0.25, "whoosh", 0.08)
cue(at("google"), "pop", 0.07)
cue(at("reentrenado") - 0.25, "swipe", 0.07)
cue(at("reentrenado") + 0.2, "riser", 0.05)
cue(at("como") - 0.3, "whoosh", 0.08)
cue(at("8", 1), "ding", 0.06)
cue(at("pero", 1) - 0.15, "swipe", 0.07)
cue(at("4", 1), "pop", 0.07)
cue(at("con") - 0.25, "whoosh", 0.08)
cue(at("sobrada"), "stamp", 0.1)
cue(at("en", 3) - 0.25, "swipe", 0.07)
cue(at("escupe"), "typing", 0.06)
cue(at("270"), "impact", 0.1)
cue(at("como", 1) - 0.3, "whoosh", 0.08)
cue(at("descargas") + 0.1, "tap", 0.09)
cue(at("buscas") - 0.25, "swipe", 0.07)
cue(at("buscas") + 0.1, "typing", 0.05)
cue(at("apagas") - 0.25, "whoosh", 0.07)
cue(at("wifi"), "tap", 0.09)
cue(at("pides") - 0.3, "swipe", 0.07)
cue(at("entiende") - 0.3, "whoosh", 0.08)
cue(at("negocio"), "stamp", 0.1)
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
