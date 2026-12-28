"""PLANTILLA de mezcla: voz + efectos VARIADOS del banco (tools/sfx_banco.py) en una sola pista sin distorsión.

Copiar a tools/reels/mix_<tema>.py, cambiar TEMA y escribir los cue() del reel.
Uso: python3 tools/reels/mix_<tema>.py
Salida: public/mix/<tema>.wav (normalizada a -14 LUFS, pico real -1.5 dB, con ffmpeg loudnorm)
"""
import json, os, re, subprocess, sys, unicodedata, wave

import numpy as np

ROOT = os.path.join(os.path.dirname(__file__), "../..")
SR = 44100
TEMA = "facestealer"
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

# estilo hacker: siempre "drenchrome - Matryoshka", a -20 dB y desde su segundo 0:00 (regla de Adnan, 2026-12-25)
m = read_wav(os.path.join(ROOT, "public/music/matryoshka.wav"))[: len(mixbuf)] * 10 ** (-20 / 20)
fo = int(1.2 * SR)
fin = min(len(m), int((len(voice) / SR + 1.2) * SR))
m = m[:fin]
m[-fo:] *= np.linspace(1, 0, fo)
mixbuf[: len(m)] += m


def cue(t, name, gain):
    x = banco.get(name) * gain  # cada llamada = otra variante
    i = int(max(0, t) * SR)
    n = min(len(x), len(mixbuf) - i)
    mixbuf[i : i + n] += x[:n]


cue(at("no", 0) - 0.06, "glitch", 0.09)      # se congela
cue(at("grabacion") - 0.05, "click", 0.08)
cue(at("puesto") - 0.35, "whoosh", 0.09)     # la cámara entra en la pantalla
cue(at("hacker"), "swipe", 0.07)             # baja la careta
cue(at("corea") - 0.1, "impact", 0.07)
cue(at("primero") - 0.1, "whoosh", 0.06)
cue(at("robaron"), "error", 0.05)
cue(at("robaron") + 0.75, "pop", 0.06)
cue(at("invitan") - 0.05, "pop", 0.06)
cue(at("entras") - 0.12, "click", 0.08)
cue(at("oye") - 0.4, "error", 0.04)
cue(at("mandan") - 0.1, "pop", 0.07)
cue(at("instalas") - 0.03, "click", 0.10)
cue(at("arreglo", 1) - 0.25, "whoosh", 0.07) # sale el caballo
cue(at("virus") - 0.03, "boom", 0.10)
cue(at("pero", 1), "whoosh", 0.06)
cue(at("camara", 0), "tap", 0.07)
cue(at("grabandote") - 0.3, "camera", 0.07)
cue(at("proxima") - 0.15, "whoosh", 0.07)
cue(at("cara"), "pop", 0.05)
cue(at("ser") - 0.1, "riser", 0.04)
cue(at("fbi") - 0.18, "swipe", 0.08)
cue(at("mas", 1) - 0.05, "whoosh", 0.09)     # se abre el muro
cue(at("900") + 0.4, "stamp", 0.06)
cue(at("calcula") - 0.1, "whoosh", 0.05)
for i in range(4):
    cue(at("robado") + i * 0.42, "tap", 0.05)
cue(at("400") + 0.1, "cash", 0.08)
cue(at("quien") - 0.15, "whoosh", 0.06)
for i in range(4):
    cue(at("misma") - 0.1 + i * 0.14, "pop", 0.05)
cue(at("segun") - 0.1, "whoosh", 0.06)
cue(at("gemini") - 0.2, "impact", 0.06)
cue(at("chatgpt") - 0.2, "impact", 0.06)
cue(at("claude") - 0.2, "tap", 0.07)
cue(at("grok") - 0.2, "tap", 0.07)
cue(at("veces"), "typing", 0.05)
cue(at("no", 2) - 0.04, "error", 0.08)
cue(at("asi", 1) - 0.05, "whoosh", 0.06)
cue(at("jefe") + 0.1, "stamp", 0.09)         # cae la placa
cue(at("como") - 0.08, "whoosh", 0.05)
cue(at("enciendas") + 0.25, "toggle", 0.09)  # se tapa la cámara
for p in ("veas", "oigas", "conteste"):
    cue(at(p) - 0.08, "ding", 0.05)
cue(at("mandaselo") - 0.05, "whoosh", 0.06)
cue(at("mandaselo") + 0.2, "pop", 0.06)
cue(at("sigueme") - 0.05, "whoosh", 0.05)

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
