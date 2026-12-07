"""PLANTILLA de mezcla: voz + efectos VARIADOS del banco (tools/sfx_banco.py) en una sola pista sin distorsión.

Copiar a tools/mix_<tema>.py, cambiar TEMA y escribir los cue() del reel.
Uso: python3 tools/mix_<tema>.py
Salida: public/mix/<tema>.wav (normalizada a -14 LUFS, pico real -1.5 dB, con ffmpeg loudnorm)
"""
import json, os, re, subprocess, sys, unicodedata, wave

import numpy as np

ROOT = os.path.join(os.path.dirname(__file__), "..")
SR = 44100
TEMA = "fuerza-aerea"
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
cue(0.0, "glitch", 0.12)
cue(0.15, "alarm", 0.06)
cue(at("hackear"), "impact", 0.1)
cue(at("nube") - 0.25, "whoosh", 0.08)
cue(at("y") - 0.25, "whoosh", 0.08)
cue(at("confirma"), "pop", 0.07)
cue(at("desmiente"), "pop", 0.07)
cue(at("llama") - 0.2, "swipe", 0.09)
cue(at("es", 1) - 0.2, "whoosh", 0.07)
for k in ["microsoft", "amazon", "oracle", "google."]:
    cue(at(k) - 0.05, "pop", 0.07)
cue(at("ahí") - 0.2, "whoosh", 0.07)
for k in ["nóminas", "logística", "mantenimiento."]:
    cue(at(k) - 0.05, "tap", 0.08)
cue(at("y", 3) - 0.2, "whoosh", 0.07)
cue(at("mando"), "laser", 0.05)
cue(at("según") - 0.2, "swipe", 0.09)
cue(at("usaron") - 0.2, "typing", 0.07)
cue(at("fallo"), "error", 0.07)
cue(at("plano"), "impact", 0.1)
cue(at("el", 1) - 0.2, "whoosh", 0.07)
cue(at("toda"), "glitch", 0.08)
cue(at("y", 5) - 0.1, "boom", 0.11)
cue(at("bombas"), "stamp", 0.07)
cue(at("más") - 0.2, "riser", 0.06)
cue(at("200"), "impact", 0.11)
cue(at("y", 7) - 0.2, "whoosh", 0.08)
cue(at("nadie"), "stamp", 0.07)
cue(at("el", 3) - 0.2, "swipe", 0.08)
cue(at("evaluando"), "typing", 0.06)
cue(at("congelado"), "error", 0.07)
cue(at("bloqueado"), "error", 0.07)
cue(at("permisos") + 0.2, "error", 0.07)
cue(at("y", 9) - 0.2, "whoosh", 0.08)
cue(at("seguros."), "ding", 0.06)
cue(at("niega"), "stamp", 0.1)
cue(at("y", 10) - 0.2, "whoosh", 0.08)
cue(at("al", 1), "alarm", 0.06)
cue(at("seis"), "impact", 0.09)
cue(at("fbi."), "impact", 0.09)
cue(at("así") - 0.2, "swipe", 0.08)
cue(at("confirmado."), "stamp", 0.11)
cue(at("no", 3) - 0.2, "whoosh", 0.07)
cue(at("pasado."), "glitch", 0.1)
cue(at("¿crees") - 0.2, "whoosh", 0.08)
cue(at("sígueme") - 0.2, "whoosh", 0.08)
cue(at("ia.") + 0.35, "tap", 0.12)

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
