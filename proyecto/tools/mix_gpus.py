"""PLANTILLA de mezcla: voz + efectos VARIADOS del banco (tools/sfx_banco.py) en una sola pista sin distorsión.

Copiar a tools/mix_<tema>.py, cambiar TEMA y escribir los cue() del reel.
Uso: python3 tools/mix_<tema>.py
Salida: public/mix/<tema>.wav (normalizada a -14 LUFS, pico real -1.5 dB, con ffmpeg loudnorm)
"""
import json, os, re, subprocess, sys, unicodedata, wave

import numpy as np

ROOT = os.path.join(os.path.dirname(__file__), "..")
SR = 44100
TEMA = "gpus"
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


L = {}
for w in timing["words"]:
    L.setdefault(w["line"], w["start"])
L = [L[k] for k in sorted(L)]
# cortes de escena: whoosh
for c in [L[1], L[2], L[3], L[4], L[5], L[8], L[9], L[10]]:
    cue(c - 0.18, "whoosh", 0.07)
cue(0.05, "whoosh", 0.08)                    # la pila baja
cue(at("gráfica") - 0.02, "error", 0.06)     # NO CABE
for k in range(7):
    cue(at("ocho") - 0.1 + k * 0.04, "tap", 0.05)   # entran las 8 gráficas
cue(at("parten"), "glitch", 0.05)            # corte mal hecho
cue(at("tortuga") - 0.1, "error", 0.05)      # LENTÍSIMA
cue(L[1] + 0.05, "pop", 0.06)                # etiqueta LLAMA 3.1
cue(at("810") - 0.1, "riser", 0.035)         # contador 810
cue(at("h100") - 0.1, "swipe", 0.06)         # entra la gráfica
cue(at("servidor") - 0.1, "impact", 0.07)    # entra el servidor
cue(at("640") + 0.25, "error", 0.06)         # NO CABE
for k in range(3):
    cue(L[2] + 0.5 + k * 0.3, "pop", 0.05)  # etiquetas de capas
cue(at("palabra") - 0.1, "laser", 0.04)      # la palabra sube
cue(at("dos") - 0.05, "pop", 0.07)           # 2 FORMAS
cue(at("troceando"), "stamp", 0.06)          # troceo
cue(at("dentro") - 0.05, "toggle", 0.06)     # cables directos
cue(at("entre") - 0.05, "toggle", 0.06)      # red
cue(at("18") - 0.05, "error", 0.06)          # 18x más lenta
cue(at("cada", 3), "typing", 0.04)           # contador de cruces
cue(at("segunda"), "pop", 0.07)
cue(at("partir") + 0.05, "stamp", 0.06)      # la pila se parte
cue(at("mitad") - 0.1, "swipe", 0.06)
cue(at("cruza") - 0.2, "laser", 0.04)
cue(at("sola"), "success", 0.06)             # 1 SOLA VEZ
cue(at("mezclar"), "success", 0.05)
cue(at("troceo"), "tap", 0.06)
cue(at("ocho", 1), "error", 0.06)            # no cabía en ocho
cue(at("16") - 0.1, "impact", 0.07)          # segundo servidor
cue(at("vuela") - 0.05, "whoosh", 0.1)
cue(at("vuela"), "success", 0.06)
cue(at("amigo"), "pop", 0.05)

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
