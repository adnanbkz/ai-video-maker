"""PLANTILLA de mezcla: voz + efectos VARIADOS del banco (tools/sfx_banco.py) en una sola pista sin distorsión.

Copiar a tools/reels/mix_<tema>.py, cambiar TEMA y escribir los cue() del reel.
Uso: python3 tools/reels/mix_<tema>.py
Salida: public/mix/<tema>.wav (normalizada a -14 LUFS, pico real -1.5 dB, con ffmpeg loudnorm)
"""
import json, os, re, subprocess, sys, unicodedata, wave

import numpy as np

ROOT = os.path.join(os.path.dirname(__file__), "../..")
SR = 44100
TEMA = "anythingllm"
sys.path.insert(0, os.path.join(ROOT, "tools"))
from sfx_banco import Banco

banco = Banco(TEMA)  # cada reel elige variantes distintas (las menos usadas antes)


def read_wav(path):
    with wave.open(path) as w:
        assert w.getframerate() == SR, path
        x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32768
        if w.getnchannels() == 2:
            x = x.reshape(-1, 2).mean(axis=1)
    return x


timing = json.load(open(os.path.join(ROOT, f"src/reels/{TEMA}/timing.json"), encoding="utf-8"))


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

# música de fondo BAJITA en todos los vídeos (regla 2026-12-09): canción de public/music/, unos 20 dB por debajo de la voz
MUSICA = os.path.join(ROOT, "public/music/i-can-do-anything-finale.wav")
if os.path.exists(MUSICA):
    m = read_wav(MUSICA)
    m = np.tile(m, int(np.ceil(len(mixbuf) / len(m))))[: len(mixbuf)]
    vr = np.sqrt(np.mean(v[np.abs(v) > 0.02] ** 2))
    m = m / max(np.sqrt(np.mean(m ** 2)), 1e-9) * vr * 0.05
    fi, fo = int(0.3 * SR), int(2.0 * SR)
    m[:fi] *= np.linspace(0, 1, fi)
    m[-fo:] *= np.linspace(1, 0, fo)
    mixbuf += m

def cue(t, name, gain):
    x = banco.get(name) * gain  # cada llamada = otra variante
    i = int(max(0, t) * SR)
    n = min(len(x), len(mixbuf) - i)
    mixbuf[i : i + n] += x[:n]


# sin colchón ambiental (pad.wav no está en la nube)

# SFX bajos (0.05-0.12 con voz). Categorías: whoosh pop tap ding impact boom stamp riser glitch typing success
# error swipe camera cash laser alarm click toggle (+ pad/engine/latido/siren antiguos). Ejemplos:
cue(0.18, "whoosh", 0.10)                  # baja el martillo
cue(0.48, "boom", 0.11)                    # revienta el router
cue(0.50, "impact", 0.13)
cue(0.56, "glitch", 0.05)
cue(at("sigue") - 0.4, "whoosh", 0.06)     # la cámara va a la pantalla
cue(at("sigue"), "pop", 0.07)              # "Sí. Aquí sigo."
cue(at("pregunto"), "typing", 0.04)
cue(at("lo", 0), "pop", 0.06)
cue(at("contrato") - 0.2, "swipe", 0.07)
cue(at("con", 1) - 0.1, "whoosh", 0.06)
cue(at("hablando") - 0.1, "error", 0.05)
cue(at("se", 0) - 0.1, "whoosh", 0.07)     # barre los restos
cue(at("anythingllm") - 0.1, "ding", 0.06)
cue(at("le", 1) + 0.05, "impact", 0.05)    # cae el archivador
cue(at("pdfs") - 0.2, "swipe", 0.06)
cue(at("apuntes") - 0.2, "tap", 0.07)
for i in range(6):
    cue(at("facturas") + i * 0.15, "swipe", 0.035)
cue(at("preguntas") - 0.15, "whoosh", 0.05)
cue(at("leido") - 0.1, "ding", 0.04)
cue(at("tambien") - 0.1, "whoosh", 0.06)
cue(at("transcribe"), "typing", 0.04)
for i in range(3):
    cue(at("tareas") - 0.2 + i * 0.16, "pop", 0.06)
cue(at("vale") + 0.2, "riser", 0.05)       # entra en el portátil
cue(at("acaba") + 0.1, "whoosh", 0.08)
cue(at("disco"), "stamp", 0.06)
cue(at("vive") - 0.35, "whoosh", 0.05)     # baja el cerebro
cue(at("vive") + 0.2, "success", 0.05)
cue(at("con", 2) - 0.1, "whoosh", 0.07)
cue(at("local") - 0.1, "laser", 0.04)      # cúpula
cue(at("salen"), "tap", 0.09)              # choca con el cristal
cue(at("eso", 1) - 0.1, "whoosh", 0.06)
cue(at("activadas"), "tap", 0.05)
cue(at("apagan") + 0.12, "click", 0.10)    # palanca
cue(at("te", 1) - 0.1, "whoosh", 0.05)
cue(at("recomienda"), "pop", 0.06)
cue(at("vez") + 0.1, "success", 0.05)
cue(at("puedes") - 0.1, "whoosh", 0.08)    # sube el martillo
cue(at("mandaselo") - 0.1, "swipe", 0.06)
cue(at("sube"), "whoosh", 0.05)
cue(at("chatgpt"), "error", 0.05)
cue(at("sigueme") - 0.1, "whoosh", 0.07)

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
