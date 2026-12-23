"""PLANTILLA de mezcla: voz + efectos VARIADOS del banco (tools/sfx_banco.py) en una sola pista sin distorsión.

Copiar a tools/mix_<tema>.py, cambiar TEMA y escribir los cue() del reel.
Uso: python3 tools/mix_<tema>.py
Salida: public/mix/<tema>.wav (normalizada a -14 LUFS, pico real -1.5 dB, con ffmpeg loudnorm)
"""
import json, os, re, subprocess, sys, unicodedata, wave

import numpy as np

ROOT = os.path.join(os.path.dirname(__file__), "..")
SR = 44100
TEMA = "trace"
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sfx_banco import Banco

banco = Banco("tracek")  # cada reel elige variantes distintas (las menos usadas antes)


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


# SFX estilo kodekloud (2026-12-23): familia de escritorio, suave y seca
D = "10.000|diez"
cue(at("qwen") - 0.1, "toggle", 0.07)          # selección en Qwen
cue(at("descargar") - 0.05, "whoosh", 0.06)    # paquete baja
cue(at("descargar") + 0.55, "click", 0.07)     # llega
cue(at(D) - 0.05, "tap", 0.08)                 # aparece la cifra
cue(at("no") , "swipe", 0.05)                  # se aparta la flecha
cue(at("existe") - 0.1, "toggle", 0.06)
cue(at("es", 1) - 0.2, "swipe", 0.06)          # cambio de escena
cue(at("trace"), "tap", 0.07)
cue(at("proyecto"), "tap", 0.06)
cue(at("hugging") - 0.1, "tap", 0.08)          # tarjeta plataformas
for w in ("nombre", "email", "teléfono"):
    cue(at(w) - 0.05, "toggle", 0.07)          # tic por fila
cue(at("ias") - 0.05, "toggle", 0.07)
cue(at("guardar") - 0.05, "swipe", 0.05)       # se pliega
cue(at("guardar"), "whoosh", 0.06)             # paquete al registro
cue(at("guardar") + 0.7, "click", 0.07)
cue(at("bajaste") - 0.05, "toggle", 0.07)
cue(at("ip") - 0.05, "toggle", 0.07)
cue(at("dos") - 0.05, "typing", 0.05)          # barra que se llena
cue(at("multa", 1) - 0.2, "swipe", 0.05)
cue(at(D, 1) - 0.15, "tap", 0.08)
cue(at("mentir") + 0.1, "error", 0.06)         # golpe sordo
cue(at("descargar", 1) + 0.1, "success", 0.06) # dos notas
cue(at("españa") - 0.1, "toggle", 0.06)
cue(at("americanas") - 0.1, "toggle", 0.06)
cue(at("pero", 1) - 0.15, "swipe", 0.06)       # cambio de escena
cue(at("aprueba") - 0.1, "tap", 0.07)
cue(at("3|tres"), "whoosh", 0.05)              # el punto recorre la regla
cue(at("enero"), "tap", 0.06)
cue(at("cae"), "error", 0.05)
cue(at("hoy") - 0.1, "swipe", 0.06)
cue(at("qwen", 2) - 0.1, "tap", 0.07)
cue(at("baja"), "whoosh", 0.06)
cue(at("baja") + 0.6, "click", 0.07)
cue(at("sin") - 0.05, "toggle", 0.07)
cue(at("registrarte") + 0.2, "success", 0.05)
cue(at("parece") - 0.35, "swipe", 0.06)        # resumen
for i in range(3):
    cue(at("parece") - 0.2 + i * 0.13, "toggle", 0.05)
cue(at("datos", 1) + 0.3, "tap", 0.06)
cue(at("datos", 1) + 0.42, "tap", 0.06)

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

out = os.path.join(ROOT, "public/mix/tracek.wav")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11,volume=1.5dB",
                "-ar", str(SR), "-ac", "2", out], check=True)
os.remove(raw)
banco.guardar()
print("ok", out)
