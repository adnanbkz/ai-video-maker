"""PLANTILLA de mezcla: voz + efectos VARIADOS del banco (tools/sfx_banco.py) en una sola pista sin distorsión.

Copiar a tools/mix_<tema>.py, cambiar TEMA y escribir los cue() del reel.
Uso: python3 tools/mix_<tema>.py
Salida: public/mix/<tema>.wav (normalizada a -14 LUFS, pico real -1.5 dB, con ffmpeg loudnorm)
"""
import json, os, re, subprocess, sys, unicodedata, wave

import numpy as np

ROOT = os.path.join(os.path.dirname(__file__), "..")
SR = 44100
TEMA = "roblox"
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



# ---------------- música sintetizada (no hay banco de música) ----------------
def tone_t(n): return np.arange(n) / SR
def note_hz(m): return 440.0 * 2 ** ((m - 69) / 12)
def pluck(m, dur=0.35, amp=1.0):
    n = int(dur * SR); tt = tone_t(n); f = note_hz(m)
    x = np.sin(2*np.pi*f*tt) + 0.35*np.sin(4*np.pi*f*tt) + 0.12*np.sin(6*np.pi*f*tt)
    return x * np.exp(-tt * 9) * amp * np.minimum(1, tt / 0.004)
def lowpass(x, a=0.08):
    y = np.zeros_like(x); acc = 0.0
    # filtro de un polo vectorizado por bloques
    from itertools import accumulate
    return np.array(list(accumulate(x, lambda p, v: p + a * (v - p))))
def saw(f, n, det=0.0):
    tt = tone_t(n); return 2 * ((tt * f * (1 + det)) % 1) - 1
music = np.zeros_like(mixbuf)
def put(buf, t, x, g=1.0):
    i = int(max(0, t) * SR); n = min(len(x), len(buf) - i)
    if n > 0: buf[i:i+n] += x[:n] * g

T = {w: v for w, v in []}
segs = {s["id"]: s for s in timing["segs"]}
door = segs["d1"]["to"] + 0.2
tension = segs["n2"]["from"] - 0.15
reveal = segs["n4"]["from"]
cd0 = segs["n3"]["to"] + 0.95
cta = segs["n8"]["from"]
rain = at("super") - 0.15

# 1) intro juguetona (Do mayor, 120 bpm) hasta la patada
prog = [[60, 64, 67, 72], [57, 60, 64, 69], [53, 57, 60, 65], [55, 59, 62, 67]]
beat = 0.25
t = 0.0; k = 0
while t < door - 0.1:
    ch = prog[(k // 8) % 4]
    put(music, t, pluck(ch[[0, 2, 1, 3, 2, 1, 3, 2][k % 8]] + 12, 0.3), 0.16)
    if k % 2 == 0: put(music, t, pluck(ch[0] - 12, 0.45), 0.2)
    t += beat; k += 1
# rayada de disco
n = int(0.35 * SR); tt = tone_t(n)
scr = np.sin(2*np.pi*np.cumsum(np.linspace(900, 120, n))/SR) * np.exp(-tt*4) + np.random.RandomState(1).randn(n)*0.15*np.exp(-tt*6)
put(music, door - 0.18, scr, 0.18)

# 2) suspense grave hasta la tensión
n = int((tension - door) * SR); tt = tone_t(n)
dr = (np.sin(2*np.pi*55*tt) + 0.5*np.sin(2*np.pi*82.4*tt)) * (0.6 + 0.4*np.sin(2*np.pi*0.5*tt)) * np.minimum(1, tt/1.0)
put(music, door + 0.3, dr, 0.12)

# 3) música de tensión (150 bpm) mientras Lucía lo arregla, hasta la revelación
bpm = 150; e8 = 60 / bpm / 2
dur = reveal - tension
n = int(dur * SR); tt = tone_t(n)
ramp = 0.55 + 0.45 * (tt / dur)
bass = np.zeros(n)
for j in range(int(dur / e8)):
    m = [38, 38, 38, 41, 38, 38, 44, 43][j % 8]
    seg = saw(note_hz(m), int(e8 * SR * 0.9)) * np.exp(-tone_t(int(e8 * SR * 0.9)) * 6)
    i = int(j * e8 * SR); bass[i:i+len(seg)] += seg[:max(0, n - i)]
bass = lowpass(bass, 0.06)
pad = (saw(note_hz(57) * (1 + 0.06 * tt / dur), n, 0.003) + saw(note_hz(62) * (1 + 0.06 * tt / dur), n, -0.004)) * 0.5
pad = lowpass(pad, 0.03) * np.minimum(1, tt / 2.0)
hat = np.zeros(n); rs = np.random.RandomState(3)
for j in range(int(dur / e8)):
    m = int(0.03 * SR); i = int(j * e8 * SR)
    hat[i:i+m] += rs.randn(m)[:max(0, n - i)] * np.exp(-tone_t(m) * 120) * (1.0 if j % 2 else 0.5)
tens = (bass * 0.55 + pad * 0.3 + hat * 0.12) * ramp
tens[-int(0.05*SR):] *= np.linspace(1, 0, int(0.05*SR))
put(music, tension, tens, 0.42)
# tic-tac de la cuenta atrás
for s in range(5):
    m = int(0.06 * SR); tk = np.sin(2*np.pi*1800*tone_t(m)) * np.exp(-tone_t(m)*80)
    put(music, cd0 + s, tk, 0.35 + 0.08 * s)

# 4) música ligera de la respuesta hasta el final
t = reveal + 0.9; k = 0
prog2 = [[62, 66, 69, 74], [59, 62, 66, 71], [55, 59, 62, 67], [57, 61, 64, 69]]
while t < len(mixbuf) / SR - 1.0:
    ch = prog2[(k // 8) % 4]
    g = 0.07 if t < cta else 0.11
    put(music, t, pluck(ch[[0, 2, 1, 3, 2, 1, 3, 2][k % 8]] + 12, 0.25), g)
    if k % 2 == 0: put(music, t, pluck(ch[0] - 12, 0.4), g * 1.2)
    t += 0.26; k += 1

# la voz manda: la música baja (-7 dB) mientras alguien habla, con fundidos de 0.2 s
duck = np.ones_like(music)
for sg in timing["segs"]:
    a = int((sg["from"] - 0.15) * SR); b = int((sg["to"] + 0.15) * SR); duck[max(0, a):b] = 0.45
k = np.ones(int(0.2 * SR)) / int(0.2 * SR)
duck = np.convolve(duck, k, mode="same")
mixbuf += music * duck

# ---------------- efectos del banco ----------------
cue(0.3, "pop", 0.12)
cue(at("calzoncillos") - 0.1, "tap", 0.18)
cue(segs["d1"]["from"] - 0.1, "whoosh", 0.08)
cue(door - 0.15, "glitch", 0.1)
cue(door, "impact", 0.3)
cue(door + 0.05, "boom", 0.18)
for s in range(5): cue(door + 0.35 + s * 0.18, "tap", 0.05)
cue(segs["h1"]["to"] + 0.05, "alarm", 0.1)
cue(segs["h1"]["to"] + 0.05, "error", 0.1)
cue(segs["l1"]["from"] - 0.1, "whoosh", 0.07)
cue(tension, "riser", 0.08)
for s in range(6): cue(tension + 0.3 + s * 1.6, "typing", 0.06)
for s in range(10): cue(at("mandado") + s * 0.28, "swipe", 0.035)
cue(segs["h2"]["from"] - 0.2, "whoosh", 0.1)
cue(segs["n3"]["from"] - 0.1, "stamp", 0.12)
for s in range(4): cue(segs["n3"]["to"] - 0.6 + s * 0.16, "pop", 0.08)
cue(reveal, "success", 0.2)
cue(reveal + 0.02, "ding", 0.12)
cue(segs["n4"]["to"] + 0.15, "whoosh", 0.08)
for w in ["n5", "n6", "n7"]: cue(segs[w]["from"], "ding", 0.07)
cue(at("echar") - 0.05, "whoosh", 0.12)
cue(at("echar") + 0.3, "laser", 0.06)
cue(43.9, "impact", 0.16)
cue(segs["n7"]["from"] + 0.2, "tap", 0.08)
cue(segs["d3"]["from"] - 0.1, "whoosh", 0.05)
cue(rain - 0.05, "whoosh", 0.1)
for s in range(8): cue(rain + 0.45 + s * 0.09, "pop", 0.06)
cue(rain + 0.55, "impact", 0.14)
cue(cta, "pop", 0.1)
cue(at("sigueme") + 0.4, "tap", 0.12)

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
