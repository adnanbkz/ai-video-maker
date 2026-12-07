"""PLANTILLA de mezcla: voz + efectos VARIADOS del banco (tools/sfx_banco.py) en una sola pista sin distorsión.

Copiar a tools/mix_<tema>.py, cambiar TEMA y escribir los cue() del reel.
Uso: python3 tools/mix_<tema>.py
Salida: public/mix/<tema>.wav (normalizada a -14 LUFS, pico real -1.5 dB, con ffmpeg loudnorm)
"""
import json, os, re, subprocess, sys, unicodedata, wave

import numpy as np

ROOT = os.path.join(os.path.dirname(__file__), "..")
SR = 44100
TEMA = "vlan-vs-subnetting"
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
cue(0.6, "pop", 0.08)                       # tarjeta Subred
cue(0.75, "impact", 0.08)                   # VS
cue(at("entrevistas") - 0.2, "pop", 0.07)
cue(at("parece") - 0.3, "swipe", 0.08)
cue(at("dividen"), "whoosh", 0.06)
cue(at("pero") - 0.1, "stamp", 0.09)        # VLAN ≠ SUBNETTING
cue(at("imagina") - 0.3, "whoosh", 0.09)
cue(at("switch") - 0.4, "camera", 0.07)     # foto real del switch
for w_ in ["ventas", "contabilidad", "wifi"]:
    cue(at(w_) - 0.15, "pop", 0.06)
cue(at("enchufados") - 0.2, "riser", 0.05)
cue(at("con", 1) - 0.25, "whoosh", 0.09)
cue(at("rango") - 0.3, "swipe", 0.07)       # calculadora
cue(at("ventas", 1) - 0.1, "tap", 0.07)
cue(at("contabilidad", 1) - 0.1, "tap", 0.07)
cue(at("ordenado") - 0.1, "success", 0.07)
cue(at("ojo") - 0.05, "impact", 0.11)       # re-gancho
cue(at("mismo", 2) - 0.2, "glitch", 0.06)
cue(at("cambia"), "typing", 0.07)
cue(at("cuela") - 0.1, "alarm", 0.06)
cue(at("entonces") - 0.2, "whoosh", 0.08)
cue(at("quien") - 0.1, "ding", 0.06)
cue(at("parte"), "laser", 0.06)             # el switch se parte
cue(at("virtuales") - 0.1, "pop", 0.06)
cue(at("aunque") + 0.15, "error", 0.07)     # bloqueado
cue(at("resumen") - 0.3, "whoosh", 0.09)
cue(at("k3") - 0.15, "ding", 0.07)
cue(at("k2") - 0.15, "ding", 0.07)
cue(at("normal") - 0.3, "swipe", 0.08)
cue(at("router") - 0.3, "pop", 0.08)
cue(at("hablen") - 0.2, "whoosh", 0.05)
cue(at("guardatelo") + 0.1, "tap", 0.08)
cue(at("sigueme") - 0.2, "whoosh", 0.08)
cue(at("noticias") + 0.55, "tap", 0.1)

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
