"""PLANTILLA de mezcla: voz + efectos VARIADOS del banco (tools/sfx_banco.py) en una sola pista sin distorsión.

Copiar a tools/mix_<tema>.py, cambiar TEMA y escribir los cue() del reel.
Uso: python3 tools/mix_<tema>.py
Salida: public/mix/<tema>.wav (normalizada a -14 LUFS, pico real -1.5 dB, con ffmpeg loudnorm)
"""
import json, os, re, subprocess, sys, unicodedata, wave

import numpy as np

ROOT = os.path.join(os.path.dirname(__file__), "..")
SR = 44100
TEMA = "switch"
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
# ---- ambientes por plano (sintéticos): fuego que crepita en mazmorra/trato, viento+lluvia en el epílogo ----
rng = np.random.default_rng(8)
def amb_fire(t0, t1, gain):
    n = int((t1 - t0) * SR); i0 = int(t0 * SR)
    base = np.convolve(rng.standard_normal(n), np.ones(60) / 60, mode="same") * 0.6
    crack = np.zeros(n)
    for k in rng.integers(0, n - 800, int((t1 - t0) * 28)):
        crack[k : k + 400] += rng.standard_normal(400) * np.exp(-np.arange(400) / 60) * rng.uniform(0.3, 1)
    x = base + crack
    env = np.minimum(1, np.minimum(np.arange(n), n - np.arange(n)) / (0.3 * SR))
    mixbuf[i0 : i0 + n] += x / np.max(np.abs(x)) * env * gain
def amb_storm(t0, t1, gain):
    n = int((t1 - t0) * SR); i0 = int(t0 * SR)
    w = rng.standard_normal(n)
    rain = w - np.convolve(w, np.ones(8) / 8, mode="same")
    wind = np.convolve(w, np.ones(400) / 400, mode="same") * (1 + 0.5 * np.sin(np.arange(n) / SR * 1.3))
    x = rain * 0.4 + wind / np.max(np.abs(wind)) * 0.8
    env = np.minimum(1, np.minimum(np.arange(n), n - np.arange(n)) / (0.3 * SR))
    mixbuf[i0 : i0 + n] += x / np.max(np.abs(x)) * env * gain

S = dict(emu=at("y", 0) - 0.12, jaula=at("llevas") - 0.15, lista=at("lista") - 0.25, huida=at("hasta") - 0.12,
         juegos=at("y", 1) - 0.1, como=at("pero") - 0.12, trato=at("primero") - 0.12, secreto=at("truco") - 0.15,
         directo=at("asi") - 0.12, result=at("resultado") - 0.12, precio=at("eso", 1) - 0.12, outro=at("sigueme") - 0.15)
amb_fire(S["jaula"], S["huida"], 0.035)
amb_fire(S["trato"], S["secreto"], 0.045)
amb_fire(S["result"], S["precio"], 0.03)
amb_storm(S["precio"], S["outro"] + 0.3, 0.04)

# ---- gancho ----
cue(0.0, "riser", 0.07)
cue(0.3, "pop", 0.08)                      # "TÚ"
cue(at("escaparte") - 0.15, "swipe", 0.1)  # salto
cue(at("iphone", 0), "impact", 0.11)
cue(at("iphone", 0) + 0.05, "ding", 0.07)
# ---- transiciones de plano (cada una con su variante) ----
for k, kind in [("emu", "whoosh"), ("lista", "whoosh"), ("juegos", "whoosh"), ("directo", "whoosh"), ("como", "swipe"), ("result", "swipe"), ("outro", "swipe")]:
    cue(S[k] - 0.12, kind, 0.09)
# capítulos: golpe grave de tráiler
for k in ["jaula", "huida", "trato", "secreto", "precio"]:
    cue(S[k], "boom", 0.11)
cue(S["jaula"] + 0.05, "impact", 0.07)
# ---- emulador NO ----
cue(at("emulador", 0), "stamp", 0.12)
cue(at("emulador", 0) + 0.02, "error", 0.05)
cue(at("ahora") + 0.1, "pop", 0.07)
# ---- jaula ----
cue(at("consola") - 0.1, "impact", 0.08)   # barrotes caen
cue(at("30", 0) - 0.15, "tap", 0.08)
cue(at("ni") + 0.05, "error", 0.06)
cue(at("ni") + 0.3, "impact", 0.06)
# ---- lista ----
for w in ["salir", "llegar", "correr"]:
    cue(at(w) - 0.05, "pop", 0.07)
cue(at("imposible"), "stamp", 0.12)
cue(at("guardate") + 0.45, "tap", 0.09)    # chincheta
# ---- huida / NXNative ----
cue(at("hasta") - 0.9, "riser", 0.08)
cue(at("nxnative"), "impact", 0.12)
cue(at("nxnative") + 0.2, "success", 0.06)
cue(at("gratis"), "stamp", 0.1)
cue(at("codigo", 0), "ding", 0.06)
cue(at("github") - 0.05, "pop", 0.07)
# ---- juegos ----
for i in range(6):
    cue(S["juegos"] + 0.05 + i * 0.12, "tap", 0.05)
cue(S["juegos"] + 1.1, "ding", 0.07)
cue(at("mario") - 0.05, "pop", 0.07)
cue(at("metroid") - 0.05, "pop", 0.07)
# ---- cómo entra ----
cue(S["como"] + 0.1, "whoosh", 0.07)
cue(at("entra") + 0.2, "glitch", 0.05)
cue(at("emulador", 1), "pop", 0.06)
# ---- el trato ----
cue(at("pones") - 0.25, "typing", 0.06)
cue(at("propia") - 0.35, "typing", 0.05)
cue(at("propia") - 0.2, "camera", 0.08)
cue(at("15") - 0.15, "camera", 0.08)
cue(at("ipad") - 0.1, "camera", 0.08)
cue(at("m1") - 0.05, "ding", 0.06)
# ---- el secreto ----
cue(at("arm") - 0.05, "pop", 0.08)
cue(at("arm") + 0.1, "pop", 0.08)
cue(at("arm") + 0.25, "impact", 0.1)
cue(at("arm") + 0.3, "laser", 0.04)
# ---- directo / Metal ----
cue(at("codigo", 1) - 0.2, "riser", 0.06)
cue(at("codigo", 1) + 1.2, "impact", 0.09)
cue(at("traducen") - 0.15, "whoosh", 0.07)
cue(at("metal") - 0.05, "ding", 0.07)
cue(at("motor") - 0.05, "pop", 0.06)
# ---- resultado: tachado con fuego + 60 fps ----
for b in [at("resultado") + 0.15, at("resultado") + 0.8, at("60", 1) - 0.05]:
    cue(b, "laser", 0.045)
    cue(b + 0.4, "tap", 0.06)
cue(at("30", 1) - 0.1, "riser", 0.06)
cue(at("60", 1) + 0.3, "success", 0.09)
cue(at("60", 1) + 0.3, "impact", 0.08)
# ---- precio ----
cue(S["precio"] + 0.3, "boom", 0.08)       # trueno
cue(at("nintendo", 2) + 0.3, "swipe", 0.07)
cue(at("millones"), "cash", 0.08)
cue(at("yuzu") - 0.1, "stamp", 0.12)
cue(at("cuanto") - 0.1, "tap", 0.06)
# ---- cierre ----
cue(at("sigueme") + 1.2, "tap", 0.1)
cue(at("sigueme") + 1.25, "success", 0.07)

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
