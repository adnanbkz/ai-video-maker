"""Mezcla del reel Filee en estilo kodekloud (2026-12-27): misma voz que filee-conversor-local, "I Can Do Anything" bajita. Basado en la PLANTILLA de mezcla: voz + efectos VARIADOS del banco (tools/sfx_banco.py) en una sola pista sin distorsión.

Copiar a tools/reels/mix_<tema>.py, cambiar TEMA y escribir los cue() del reel.
Uso: python3 tools/reels/mix_<tema>.py
Salida: public/mix/<tema>.wav (normalizada a -14 LUFS, pico real -1.5 dB, con ffmpeg loudnorm)
"""
import json, os, re, subprocess, sys, unicodedata, wave

import numpy as np

ROOT = os.path.join(os.path.dirname(__file__), "../..")
SR = 44100
TEMA = "filee-pizarra"
VOZ = "filee-conversor-local"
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


timing = json.load(open(os.path.join(ROOT, "src/reels/filee/timing.json"), encoding="utf-8"))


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
                       os.path.join(ROOT, f"public/voice/{VOZ}.wav")])
if _chk.returncode != 0:
    sys.exit("ABORTADO: la voz tiene pausas largas. Nada de mezclar ni renderizar hasta arreglarlo.")
voice = read_wav(os.path.join(ROOT, f"public/voice/{VOZ}.wav"))
dur = len(voice) / SR + 2.0
mixbuf = np.zeros(int(dur * SR) + SR)

# voz: filtro paso alto suave (quita retumbe) y normalización a pico 0.7
v = voice - np.convolve(voice, np.ones(200) / 200, mode="same")
v = v / np.max(np.abs(v)) * 0.7
mixbuf[: len(v)] += v

# ---------- música: "I Can Do Anything", ~26 dB por debajo de la voz ----------
MUSICA = os.environ.get("MUSICA", os.path.join(ROOT, "public/music/i-can-do-anything-finale.wav"))
BAJO_VOZ = 26


def lufs(x):
    tmp = os.path.join(ROOT, "public/mix/_lufs.wav")
    os.makedirs(os.path.dirname(tmp), exist_ok=True)
    with wave.open(tmp, "w") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())
    r = subprocess.run(["ffmpeg", "-hide_banner", "-i", tmp, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True)
    os.remove(tmp)
    return float(re.findall(r"I:\s+(-?[0-9.]+) LUFS", r.stderr)[-1])


mixbuf[: len(v)] -= v
v = v * 10 ** ((-14 - lufs(v)) / 20)
mixbuf[: len(v)] += v
if os.path.exists(MUSICA):
    raw_m = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", MUSICA, "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"], capture_output=True, check=True).stdout
    m = np.frombuffer(raw_m, dtype=np.int16).astype(np.float64) / 32768
    m = m * 10 ** ((-14 - BAJO_VOZ - lufs(m)) / 20)
    end_i = int((timing["words"][-1]["end"] + 1.0) * SR)
    m = m[-end_i:]  # el trozo de la canción acaba con el vídeo; si es más corto, entra más tarde con un fundido
    fi, fo = int(1.0 * SR), int(1.0 * SR)
    m[:fi] *= np.linspace(0, 1, fi)
    m[-fo:] *= np.linspace(1, 0, fo)
    print(f"voz {lufs(v):.1f} LUFS, música {lufs(m):.1f} LUFS, entra en {(end_i - len(m)) / SR:.1f} s")
    mixbuf[end_i - len(m) : end_i] += m
else:
    print("AVISO: sin música (falta", MUSICA, ")")


def cue(t, name, gain):
    x = banco.get(name) * gain  # cada llamada = otra variante
    i = int(max(0, t) * SR)
    n = min(len(x), len(mixbuf) - i)
    mixbuf[i : i + n] += x[:n]


# ---------- efectos: secos y de escritorio, uno por movimiento ----------
T, W, K = 0.09, 0.05, 0.12  # tap, whoosh, clic
cue(at("viajar") - 0.15, "whoosh", W)
cue(at("servidor") + 0.2, "tap", T)
cue(at("conoces"), "error", 0.07)
cue(at("solo") + 0.1, "tap", T)
cue(at("pdf"), "tap", T)
cue(at("fbi") - 0.25, "swipe", W)
cue(at("fbi"), "stamp", 0.08)
for k in range(3):
    cue(at("algunas") - 0.1 + k * 0.14, "tap", T)
cue(at("falsas"), "error", 0.09)
cue(at("meten"), "whoosh", W)
cue(at("programa") + 0.3, "stamp", 0.08)
cue(at("contrasenas"), "tap", T)
cue(at("banco") - 0.15, "tap", T)
cue(at("asi"), "swipe", W)
cue(at("filee"), "success", 0.07)
for w, d in (("codigo", 0), ("codigo", 0.5), ("convierte", 0), ("sin", 0)):
    cue(at(w) + d, "tap", T)
cue(at("mantienes") - 0.1, "swipe", W)
cue(at("control"), "click", K)
cue(at("arrastras"), "whoosh", W)
for k in range(6):
    cue(at("rueda") - 0.45 + k * 0.09, "tap", 0.05)
cue(at("word"), "click", K)
cue(at("listo"), "success", 0.09)
cue(at("pero"), "swipe", W)
cue(at("limpiar") + 0.25, "click", K)
for w in ("correos", "telefonos", "tarjetas"):
    cue(at(w), "swipe", 0.07)
cue(at("nada") - 0.15, "swipe", W)
cue(at("nada") + 0.35, "stamp", 0.08)
cue(at("ordenador", 1), "success", 0.07)
cue(at("mandaselo"), "tap", T)
cue(at("web"), "error", 0.05)
cue(at("noticiasde.ia"), "tap", T)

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
