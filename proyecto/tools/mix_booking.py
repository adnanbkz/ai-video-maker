"""PLANTILLA de mezcla: voz + efectos VARIADOS del banco (tools/sfx_banco.py) en una sola pista sin distorsión.

Copiar a tools/mix_<tema>.py, cambiar TEMA y escribir los cue() del reel.
Uso: python3 tools/mix_<tema>.py
Salida: public/mix/<tema>.wav (normalizada a -14 LUFS, pico real -1.5 dB, con ffmpeg loudnorm)
"""
import json, os, re, subprocess, sys, unicodedata, wave

import numpy as np

ROOT = os.path.join(os.path.dirname(__file__), "..")
SR = 44100
TEMA = "booking"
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


# colchón ambiental en bucle con fundidos
pad = banco.get("pad")
pos = 0
while pos < len(mixbuf):
    n = min(len(pad), len(mixbuf) - pos)
    mixbuf[pos : pos + n] += pad[:n] * 0.03
    pos += len(pad) - int(1.5 * SR)

# SFX bajos (0.05-0.12 con voz). Categorías: whoosh pop tap ding impact boom stamp riser glitch typing success
# error swipe camera cash laser alarm click toggle (+ pad/engine/latido/siren antiguos). Ejemplos:
WD = json.load(open(os.path.join(ROOT, "src/booking/booking_words.json"), encoding="utf-8"))
S = lambda i: WD[i]["s"]
# gancho
cue(0.0, "alarm", 0.07); cue(0.05, "stamp", 0.12)
for k in range(3): cue(S(6) + k * 0.18, "swipe", 0.07)
# pasaporte y selfie al hacker
cue(S(8) - 0.1, "whoosh", 0.08); cue(S(13), "pop", 0.1); cue(S(15), "camera", 0.09)
# móvil / al final
cue(S(17) - 0.1, "whoosh", 0.07); cue(S(24), "ding", 0.07)
# edificios
cue(S(28) - 0.1, "whoosh", 0.08); cue(S(31), "success", 0.06); cue(S(33), "pop", 0.08); cue(S(37), "alarm", 0.06); cue(S(37), "glitch", 0.07)
# documentos expuestos
cue(S(41) - 0.1, "whoosh", 0.07); cue(S(43) + 0.1, "stamp", 0.1); cue(S(44), "pop", 0.08); cue(S(45), "pop", 0.08); cue(S(47), "camera", 0.08)
# cuenta verificada
cue(S(48) - 0.1, "whoosh", 0.07); cue(S(51), "toggle", 0.1); cue(S(51) + 0.05, "success", 0.06)
# contraseña
cue(S(54) - 0.1, "swipe", 0.07); cue(S(56), "typing", 0.07); cue(S(57), "success", 0.06)
# cara y fecha: no
cue(S(58) - 0.1, "whoosh", 0.07); cue(S(62), "pop", 0.08); cue(S(65), "error", 0.08)
# suplantación y cuentas
cue(S(66) - 0.1, "whoosh", 0.07); cue(S(73), "tap", 0.1); cue(S(74), "glitch", 0.07)
for k in range(3): cue(S(81) + k * 0.22, "pop", 0.08)
cue(S(84), "cash", 0.06)
# semanas después
cue(S(86) - 0.1, "whoosh", 0.07); cue(S(92), "swipe", 0.07); cue(S(95), "pop", 0.08)
# todas las webs
for k in range(5): cue(S(99) - 0.1 + k * 0.22, "pop", 0.07)
cue(S(103) + 0.6, "click", 0.1)
# caja fuerte que se rompe
cue(S(106) - 0.1, "whoosh", 0.07); cue(S(108), "swipe", 0.06); cue(S(113), "impact", 0.1); cue(S(113), "glitch", 0.07)
# nadie paga / lo sentimos
cue(S(116) - 0.1, "whoosh", 0.07); cue(S(119), "pop", 0.07); cue(S(120), "error", 0.07); cue(S(121) - 0.1, "ding", 0.07); cue(S(127), "swipe", 0.07)
# estafa
cue(S(129) - 0.1, "whoosh", 0.08)
for wi in (141, 143, 145, 148): cue(S(wi) - 0.1, "pop", 0.07); cue(S(wi) + 0.15, "error", 0.05)
cue(S(154), "stamp", 0.11); cue(S(154), "alarm", 0.05)
# entra en la app
cue(S(155) - 0.1, "whoosh", 0.07); cue(S(157), "tap", 0.1); cue(S(159), "success", 0.06)
# compártelo
cue(S(160) - 0.1, "whoosh", 0.08); cue(S(162), "swipe", 0.07); cue(S(166), "pop", 0.08)
# cue(at("palabra") - 0.25, "whoosh", 0.09)
# cue(at("otra"), "pop", 0.07)
# cue(at("dato"), "impact", 0.1)
# cue(at("sigueme") + 1.2, "tap", 0.1)
# cue(t_clic_cursor, "click", 0.08)   # clic real (ratón/teclado) justo en el fotograma en que el cursor pulsa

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
