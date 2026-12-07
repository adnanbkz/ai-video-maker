"""Mezcla la voz + efectos de sonido (generados con Python) en una sola pista sin distorsión.

Uso: python3 tools/mix_bitcoin2009.py
Salida: public/mix/impeccable.wav (normalizada a -14 LUFS, pico real -1.5 dB, con ffmpeg loudnorm)
"""
import json, os, re, subprocess, unicodedata, wave

import numpy as np

ROOT = os.path.join(os.path.dirname(__file__), "..")
SR = 44100


def read_wav(path):
    with wave.open(path) as w:
        assert w.getframerate() == SR, path
        x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32768
        if w.getnchannels() == 2:
            x = x.reshape(-1, 2).mean(axis=1)
    return x


timing = json.load(open(os.path.join(ROOT, "src/bitcoin2009/timing.json"), encoding="utf-8"))
_ws = []
for _w in timing["words"]:
    if _w["w"].startswith("-") and _ws:
        _ws[-1] = dict(_ws[-1], w=_ws[-1]["w"] + _w["w"], end=_w["end"])
    else:
        _ws.append(_w)
timing["words"] = _ws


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


voice = read_wav(os.path.join(ROOT, "public/voice/bitcoin2009.wav"))
dur = len(voice) / SR + 2.0
mixbuf = np.zeros(int(dur * SR) + SR)

# voz: filtro paso alto suave (quita retumbe) y normalización a pico 0.7
v = voice - np.convolve(voice, np.ones(200) / 200, mode="same")
v = v / np.max(np.abs(v)) * 0.7
mixbuf[: len(v)] += v

sfx = {}


def S(name):
    if name not in sfx:
        sfx[name] = read_wav(os.path.join(ROOT, "public/sfx", name + ".wav"))
    return sfx[name]


def cue(t, name, gain):
    x = S(name) * gain if isinstance(name, str) else name * gain
    i = int(max(0, t) * SR)
    n = min(len(x), len(mixbuf) - i)
    mixbuf[i : i + n] += x[:n]


rng = np.random.default_rng(7)

def lp(x, k):
    return np.convolve(x, np.ones(k) / k, mode="same")

def rain(sec):
    n = int(sec * SR)
    w = rng.standard_normal(n)
    hiss = w - lp(w, 6)          # siseo
    body = lp(w, 30) * 2.5        # cuerpo
    drops = np.zeros(n)
    for i in rng.integers(0, n - 2000, int(sec * 60)):
        L = 600
        drops[i:i + L] += rng.standard_normal(L) * np.exp(-np.arange(L) / 90) * rng.uniform(0.2, 1)
    x = hiss * 0.25 + body * 0.25 + (drops - lp(drops, 8)) * 0.5
    f = int(0.4 * SR)
    x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f)
    return x / np.max(np.abs(x))

def clink(f0, dur=0.35):
    t = np.arange(int(dur * SR)) / SR
    x = sum(np.sin(2 * np.pi * f0 * r * t) * a for r, a in [(1, 1), (2.76, 0.6), (5.4, 0.4), (8.9, 0.2)])
    return x * np.exp(-t * 14) / 2.2

def coins(n, spread):
    x = np.zeros(int((spread + 0.5) * SR))
    for k in range(n):
        c = clink(rng.uniform(2400, 4200))
        i = int(rng.uniform(0, spread) * SR)
        x[i:i + len(c)] += c * rng.uniform(0.4, 1)
    return x / np.max(np.abs(x))

def rewind(sec):
    t = np.arange(int(sec * SR)) / SR
    f = 300 + 2600 * (t / sec) ** 2
    x = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.3 + rng.standard_normal(len(t)) * 0.2
    x = lp(x, 4) * np.sin(np.pi * t / sec)
    return x

# tiempos de escena (mismos anclajes que BitcoinReel.tsx)
T = dict(
    wake=at("october") - 0.12, clock=at("8") - 0.12, stairs=at("dressed") - 0.3, phone=at("scroll") - 0.1,
    dont=at("don't", 0) - 0.15, walk=at("on", 0) - 0.1, laugh=at("laugh") - 0.2, night=at("that", 0) - 0.05,
    wallet=at("check") - 0.15, send=at("send") - 0.55, pizza=at("months") - 0.12, sells=at("friend", 1) - 0.2,
    y2013=at("twenty") - 0.12, attic=at("but") - 0.1, worth=at("so") - 0.1, today=at("today", 1) - 0.1,
    trash=at("now") - 0.1, comments=at("would", 1) - 0.1,
)

# colchón
pad = S("pad"); pos = 0
while pos < len(mixbuf):
    n = min(len(pad), len(mixbuf) - pos)
    mixbuf[pos:pos + n] += pad[:n] * 0.03
    pos += len(pad) - int(1.5 * SR)

# lluvia (ambiente) en las escenas de mañana y en la del contenedor
cue(T["wake"], rain(T["walk"] - T["wake"]), 0.05)
cue(T["clock"], rain(T["stairs"] - T["clock"] + 0.3), 0.04)
cue(T["trash"], rain(T["comments"] - T["trash"] + 0.3), 0.06)

# gancho: moneda + rebobinado
cue(0.05, coins(5, 0.4), 0.10)
cue(at("let's") - 0.1, rewind(0.95), 0.10)
cue(T["wake"], "impact", 0.10)
# transiciones
for k in ["clock", "stairs", "phone", "dont", "laugh", "wallet", "sells", "attic", "worth", "comments"]:
    cue(T[k] - 0.05, "whoosh", 0.07)
for k in ["walk", "send", "y2013", "trash"]:
    cue(T[k] - 0.1, "whoosh", 0.10)
for k in ["night", "pizza", "today"]:
    cue(T[k] - 0.05, "impact", 0.09)

cue(at("october") + 0.05, "pop", 0.08)        # calendario
cue(at("8") - 0.05, "alarm", 0.05)             # despertador
cue(at("wallet", 0) - 0.05, "pop", 0.08)
for k in range(5):
    cue(at("scroll") + k * 0.18, "tap", 0.04)
cue(at("post", 0) - 0.05, "ding", 0.06)
cue(at("bitcoin", 1) - 0.05, coins(4, 0.3), 0.08)
cue(at("one", 0) - 0.1, "pop", 0.08)           # bocadillo $1 = 1,309
cue(at("laugh") - 0.05, "pop", 0.06)
cue(at("no") - 0.05, "stamp", 0.08)
cue(at("there") - 0.05, "ding", 0.06)
cue(at("same") - 0.05, "impact", 0.07)
cue(at("wallet", 1) - 0.05, "flip", 0.07)
cue(at("ten", 0) - 0.05, "flip", 0.08)
cue(at("week") - 0.15, "pop", 0.06)
cue(at("send") - 0.02, "tap", 0.1)
cue(at("thirteen", 0) - 0.1, coins(26, 1.6), 0.12)
cue(at("bucks", 0) - 0.2, "stamp", 0.09)
cue(at("pizzas") - 0.35, "impact", 0.06)
cue(at("ten", 2) - 0.05, "pop", 0.07)
cue(at("sells") - 0.05, coins(6, 0.5), 0.07)
cue(at("don't", 1) - 0.1, "pop", 0.07)
cue(at("twenty") + 0.2, "riser", 0.05)
cue(at("thousand", 3) - 0.1, "ding", 0.07)
cue(at("thirteen", 2) - 0.1, coins(16, 1.0), 0.10)
cue(at("thirteen", 2) - 0.05, "success", 0.06)
cue(at("so") - 0.05, "riser", 0.04)
cue(at("seventy-five") - 0.1, "ding", 0.07)
cue(at("your", 8), "riser", 0.06)
cue(at("billion") - 0.05, "boom", 0.10)
cue(at("billion") - 0.05, coins(34, 1.8), 0.12)
cue(at("laptop", 2) - 0.2, "impact", 0.08)
cue(at("would", 1) - 0.05, "pop", 0.08)
cue(at("tell") - 0.1, "tap", 0.07)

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

out = os.path.join(ROOT, "public/mix/bitcoin2009.wav")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11,volume=1.5dB",
                "-ar", str(SR), "-ac", "2", out], check=True)
os.remove(raw)
print("ok", out)
