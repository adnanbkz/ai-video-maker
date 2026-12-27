"""PLANTILLA de mezcla: voz + efectos VARIADOS del banco (tools/sfx_banco.py) en una sola pista sin distorsión.

Copiar a tools/reels/mix_<tema>.py, cambiar TEMA y escribir los cue() del reel.
Uso: python3 tools/reels/mix_<tema>.py
Salida: public/mix/<tema>.wav (normalizada a -14 LUFS, pico real -1.5 dB, con ffmpeg loudnorm)
"""
import json, os, re, subprocess, sys, unicodedata, wave

import numpy as np

ROOT = os.path.join(os.path.dirname(__file__), "../..")
SR = 44100
TEMA = "cheat-engine-2d"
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


timing = json.load(open(os.path.join(ROOT, "src/reels/cheat2d/timing.json"), encoding="utf-8"))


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


# Explicación 2D: papel y prensa. Hoja al pasar página, golpe seco al titular, tac por tarjeta, trazo en tachados.
def page(t): cue(t - 0.15, "swipe", 0.07)
def head(t): cue(t + 0.02, "impact", 0.06)
def card(t): cue(t, "tap", 0.08)
def term(t): cue(t, "typing", 0.05); cue(t + 0.12, "typing", 0.05)
def red(t): cue(t, "stamp", 0.09)

# gancho
cue(0.0, "whoosh", 0.06); red(at("estabas")); cue(at("juegos") - 0.3, "riser", 0.05); cue(at("hackear"), "boom", 0.08)
# (palabra, n desde 0, corte seco) de cada página; mismo orden que SCENES
for w, n, cut in [("abrias", 0, 0), ("te", 0, 0), ("lo", 0, 0), ("pero", 0, 1), ("es", 0, 0), ("manfred", 0, 0), ("llego", 0, 0),
                  ("en", 2, 0), ("y", 4, 0), ("porque", 0, 0), ("los", 1, 0), ("y", 6, 0), ("no", 0, 1), ("que", 4, 0), ("sigueme", 0, 0)]:
    if not cut:
        page(at(w, n))
    head(at(w, n))
cue(at("pero") - 0.02, "boom", 0.08)
# tarjetas, paneles y remates rojos
card(at("cheat") - 0.1); red(at("cien") - 0.1)
card(at("pegaban")); cue(at("ochenta") - 0.05, "click", 0.09); card(at("miles") - 0.15); cue(at("quedaba"), "swipe", 0.07); red(at("uno"))
card(at("cambiabas") + 0.1); cue(at("novecientos"), "riser", 0.05); card(at("noventa")); red(at("inmortal") - 0.1)
red(at("leer") - 0.1); term(at("memoria") + 0.1); cue(at("programa") - 0.1, "click", 0.08); card(at("mientras"))
red(at("analista") - 0.15); card(at("malware"))
cue(at("manfred"), "camera", 0.07); red(at("rompiendo") - 0.1)
cue(at("doce"), "boom", 0.09); card(at("billones") - 0.05); card(at("monedas") - 0.1)
cue(at("2017") + 0.1, "camera", 0.07); card(at("vegas") - 0.1)
card(at("hoy")); cue(at("investigador"), "swipe", 0.06); red(at("ciberseguridad") - 0.1); card(at("empresas") - 0.1)
card(at("saltarse")); card(at("protegerlo") - 0.05); red(at("mismo") - 0.1)
card(at("punteros")); card(at("punteros") + 0.35); cue(at("buscabas", 2), "click", 0.08); card(at("buscabas", 2) + 0.25); red(at("inversa") - 0.1)
card(at("anticheat")); card(at("peleabas") - 0.1); card(at("funciona", 1)); red(at("como") - 0.05)
cue(at("tramposo") + 0.15, "swipe", 0.08); cue(at("aprendiz") - 0.05, "boom", 0.1)
card(at("tu", 1)); term(at("cheat", 1)); red(at("leo") - 0.1)
for i in range(3):
    cue(at("noticiasde.ia") + 0.25 + i * 0.25, "tap", 0.06)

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
