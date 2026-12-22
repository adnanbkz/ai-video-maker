"""PLANTILLA de mezcla: voz + efectos VARIADOS del banco (tools/sfx_banco.py) en una sola pista sin distorsión.

Copiar a tools/mix_<tema>.py, cambiar TEMA y escribir los cue() del reel.
Uso: python3 tools/mix_<tema>.py
Salida: public/mix/<tema>.wav (normalizada a -14 LUFS, pico real -1.5 dB, con ffmpeg loudnorm)
"""
import json, os, re, subprocess, sys, unicodedata, wave

import numpy as np

ROOT = os.path.join(os.path.dirname(__file__), "..")
SR = 44100
TEMA = "protocolos"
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
# MÚSICA (2026-12-22): Adnan pidió música en este reel. Su canción "I Can Do Anything" no está en la nube, así que va
# el jazz que él eligió para los vídeos de Docker. Para cambiarla: MUSICA=public/music/<otra>.wav python3 tools/mix_protocolos.py
MUSICA = os.path.join(ROOT, os.environ.get("MUSICA", "public/music/fondo_jazz.wav"))
if os.path.exists(MUSICA):
    m = read_wav(MUSICA)
    m = np.tile(m, int(np.ceil(len(mixbuf) / len(m))))[: len(mixbuf)]
    vr = np.sqrt(np.mean(v[np.abs(v) > 0.02] ** 2))
    m = m / max(np.sqrt(np.mean(m ** 2)), 1e-9) * vr * 0.14  # ~17 dB bajo la voz: "flojo pero que se escuche"
    fi, fo = int(0.3 * SR), int(2.0 * SR)
    m[:fi] *= np.linspace(0, 1, fi)
    m[-fo:] *= np.linspace(1, 0, fo)
    mixbuf += m

def cue(t, name, gain):
    x = banco.get(name) * gain  # cada llamada = otra variante
    i = int(max(0, t) * SR)
    n = min(len(x), len(mixbuf) - i)
    mixbuf[i : i + n] += x[:n]


# SFX del reel de protocolos (2026-12-22): cada movimiento en pantalla lleva su sonido
cue(0.05, "riser", 0.05)                         # la videollamada entra pixelándose
cue(at("congelarse"), "error", 0.05)
cue(at("alguien") - 0.15, "whoosh", 0.09)        # fuera la llamada, entran los chips
for k in range(5):
    cue(at("alguien") + k * 0.12, "pop", 0.05)
for k in range(5):
    cue(at("elegiras") + k * 0.18, "tap", 0.04)   # el cursor recorre la fila
cue(at("primero") - 0.1, "whoosh", 0.08)          # cliente y servidor
cue(at("pides"), "swipe", 0.06)                   # GET
cue(at("responde") - 0.1, "swipe", 0.06)          # 200 OK
cue(at("quien") - 0.1, "pop", 0.07)               # ?
cue(at("cookies"), "pop", 0.06)
cue(at("tokens"), "pop", 0.06)
cue(at("tokens") + 0.4, "ding", 0.06)             # servidor en verde
for k in range(14):
    cue(at("pregunta") + k * 0.17, "tap", 0.03)   # polling sin parar
cue(at("ahoga"), "error", 0.08)
cue(at("websocket") - 0.1, "riser", 0.06)         # túnel
cue(at("abierta"), "success", 0.06)
for k, w in enumerate([at("mensaje") - 0.1, at("mensaje") + 0.45, at("solo")]):
    cue(w, "pop", 0.06)
cue(at("entre") - 0.1, "whoosh", 0.08)            # servicios
cue(at("grpc"), "laser", 0.05)
for k in range(6):
    cue(at("binarios") - 0.2 + k * 0.18, "tap", 0.03)
cue(at("pequenos") - 0.1, "whoosh", 0.07)         # JSON vs binario
cue(at("json") - 0.2, "swipe", 0.06)
cue(at("sensores") - 0.1, "whoosh", 0.08)
for k in range(3):
    cue(at("sensores") + k * 0.12, "pop", 0.05)
cue(at("bateria"), "error", 0.05)
cue(at("mqtt"), "ding", 0.05)
cue(at("dos") - 0.15, "impact", 0.08)             # 2 BYTES
cue(at("broker"), "pop", 0.07)
cue(at("reparte"), "success", 0.06)
cue(at("videollamada", 1) - 0.1, "whoosh", 0.08)  # vuelve la llamada
for k in range(8):
    cue(at("udp") + k * 0.21, "tap", 0.03)
cue(at("reenvia"), "stamp", 0.07)                 # X
cue(at("mejor") - 0.05, "whoosh", 0.08)           # comparación
cue(at("pixelado"), "success", 0.06)
cue(at("congelada"), "error", 0.06)
cue(at("mandaselo") + 0.1, "whoosh", 0.1)         # avión de papel
for k in range(5):
    cue(at("mandaselo") + k * 0.08, "pop", 0.04)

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
