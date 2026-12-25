"""Mezcla del reel Jensen vs Dario (2026-12-25). Basado en la PLANTILLA de mezcla: voz + efectos VARIADOS del banco (tools/sfx_banco.py) en una sola pista sin distorsión.

Copiar a tools/reels/mix_<tema>.py, cambiar TEMA y escribir los cue() del reel.
Uso: python3 tools/reels/mix_<tema>.py
Salida: public/mix/<tema>.wav (normalizada a -14 LUFS, pico real -1.5 dB, con ffmpeg loudnorm)
"""
import json, os, re, subprocess, sys, unicodedata, wave

import numpy as np

ROOT = os.path.join(os.path.dirname(__file__), "../..")
SR = 44100
TEMA = "jensen-dario"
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


timing = json.load(open(os.path.join(ROOT, "src/reels/jensen/timing.json"), encoding="utf-8"))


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

# ---------- música con CORTES de tensión (como el reel de referencia) ----------
# Adnan 2026-12-25: "música de fondo que se corta en ciertos momentos de tensión, como lo hace el del vídeo".
# En el original la música cae a silencio justo antes de cada revelación (medido: 7,2 s, 24,1 s, 39,3 s y 44,9 s)
# y vuelve de golpe con la frase siguiente.
MUSICA = os.environ.get("MUSICA", os.path.join(ROOT, "public/music/jensen-tension.wav"))
MUSIC_REL = float(os.environ.get("MUSIC_REL", "0.11"))  # nivel respecto a la voz (~-19 dB)


def end(word, n=0):
    alts = [norm(a) for a in word.split("|")]
    hits = [w["end"] for w in timing["words"] if norm(w["w"]) in alts]
    return hits[n]


CUTS = [  # (empieza el silencio, vuelve la música). La voz no tiene pausas largas, así que el corte empieza
    # al principio de la frase de tensión y la música vuelve de golpe con la frase siguiente (como en el original).
    (at("quien") - 0.05, at("si")),                  # "¿quién es ese tú?" en seco
    (at("inventa") - 0.05, at("anthropic")),         # "...se inventa cosas?" en seco → "Anthropic"
    (at("quien", 2) - 0.05, at("ti")),               # "¿a quién protege?" en seco → "¿A ti"
    (at("dario", 2) - 0.05, at("interruptor") - 0.05),  # "...Dario." en seco
    (end("manda") - 0.05, at("sigueme") + 0.25),     # golpe final en "quién manda"
]
if os.path.exists(MUSICA):
    m = read_wav(MUSICA)
    m = np.tile(m, int(np.ceil(len(mixbuf) / len(m))))[: len(mixbuf)]
    vr = np.sqrt(np.mean(v[np.abs(v) > 0.02] ** 2))
    m = m / max(np.sqrt(np.mean(m ** 2)), 1e-9) * vr * MUSIC_REL
    env = np.ones(len(m))
    fd, fu = int(0.04 * SR), int(0.03 * SR)
    for a0, a1 in CUTS:
        i0, i1 = int(a0 * SR), int(a1 * SR)
        env[i0 : i0 + fd] = np.minimum(env[i0 : i0 + fd], np.linspace(1, 0, fd))
        env[i0 + fd : i1] = 0
        env[i1 : i1 + fu] = np.minimum(env[i1 : i1 + fu], np.linspace(0, 1, fu))
    # tras el golpe final vuelve más bajita para la despedida
    env[int(at("sigueme") * SR) :] *= 0.6
    fi, fo = int(0.05 * SR), int(1.5 * SR)
    env[:fi] *= np.linspace(0, 1, fi)
    end_i = int((timing["words"][-1]["end"] + 1.0) * SR)
    env[max(0, end_i - fo) : end_i] *= np.linspace(1, 0, min(fo, end_i))
    env[end_i:] = 0
    mixbuf += m * env
else:
    print("AVISO: sin música (falta", MUSICA, ")")


def cue(t, name, gain):
    x = banco.get(name) * gain  # cada llamada = otra variante
    i = int(max(0, t) * SR)
    n = min(len(x), len(mixbuf) - i)
    mixbuf[i : i + n] += x[:n]


# ---------- efectos (uno por movimiento) ----------
# gancho: Jensen contra Dario
cue(0.0, "impact", 0.10)
cue(at("defender"), "pop", 0.07)
cue(at("creo") - 0.1, "swipe", 0.07)
cue(at("peligroso"), "stamp", 0.10)
cue(at("tu") - 0.15, "whoosh", 0.08)
cue(at("tu") + 0.05, "camera", 0.07)
cue(at("quitarle"), "stamp", 0.10)
# interruptor y "¿quién es ese tú?"
cue(at("espera") - 0.08, "toggle", 0.12)
cue(at("quien"), "glitch", 0.08)
cue(CUTS[0][0], "boom", 0.10)
# servidor propio, alguien abusa, lo echo
cue(at("si") - 0.05, "pop", 0.08)
for k in range(3):
    cue(at("alguien") + k * 0.12, "tap", 0.07)
cue(at("abusa"), "error", 0.10)
cue(at("echarlo") - 0.05, "whoosh", 0.09)
cue(at("echarlo") + 0.15, "stamp", 0.11)
# tiene razón
cue(at("dario") - 0.05, "pop", 0.08)
cue(at("razon"), "impact", 0.09)
# copias sin fin
cue(at("cuando") - 0.1, "whoosh", 0.08)
for k in range(10):
    cue(at("sale") + k * 0.2, "tap", 0.05)
cue(at("copias"), "toggle", 0.11)
cue(at("copias") + 0.05, "error", 0.09)
# adivina
cue(at("dos") - 0.05, "pop", 0.08)
cue(at("dos") + 0.12, "pop", 0.08)
cue(CUTS[1][0], "riser", 0.05)
# Anthropic: golpe al volver la música
cue(at("anthropic"), "impact", 0.12)
cue(at("empresa") + 0.2, "whoosh", 0.07)
cue(at("empresa") + 0.9, "swipe", 0.06)
# el millón
cue(at("dono") - 0.05, "camera", 0.07)
cue(at("millon"), "cash", 0.10)
cue(at("pac"), "stamp", 0.09)
# lobby
cue(at("nueve") - 0.1, "whoosh", 0.08)
for k in range(3):
    cue(at("cinco") - 0.3 + k * 0.22, "tap", 0.07)
cue(at("cinco") + 0.9, "cash", 0.10)
# ¿a quién protege?
cue(at("congreso") - 0.05, "whoosh", 0.07)
cue(at("pequenos") + 0.1, "swipe", 0.07)
cue(CUTS[2][0], "boom", 0.08)
cue(at("ti"), "stamp", 0.10)
cue(at("empresa", 1), "stamp", 0.10)
# los datos
cue(at("asi") - 0.05, "swipe", 0.07)
cue(at("datos") + 0.1, "error", 0.08)
# quién manda
cue(at("interruptor") - 0.05, "toggle", 0.10)
cue(at("manda") - 0.05, "toggle", 0.13)
cue(end("manda") - 0.05, "boom", 0.12)
# cierre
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
