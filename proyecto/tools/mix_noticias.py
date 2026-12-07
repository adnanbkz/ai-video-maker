"""Mezcla de los reels de noticias del 2026-11-28 (src/noticias): voz + pocos SFX bajos, sin música.
Uso: python3 -I tools/mix_noticias.py <slug> <SpecId>   (lee los anclajes de src/noticias/specs.ts)
"""
import json, os, re, subprocess, sys, unicodedata, wave
import numpy as np
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
sys.path.insert(0, os.path.join(ROOT, "tools"))
from sfx_banco import Banco
SR = 44100
TEMA, SPEC = sys.argv[1], sys.argv[2]
banco = Banco(TEMA)
words = json.load(open(os.path.join(ROOT, f"src/noticias/{TEMA}.words.json"), encoding="utf-8"))

def norm(s):
    s = unicodedata.normalize("NFD", s.lower())
    s = "".join(ch for ch in s if unicodedata.category(ch) != "Mn")
    return re.sub(r"[^a-z0-9.%]", "", s).rstrip(".")

def at(q):
    qq, _, nn = q.partition("#"); n = int(nn) if nn else 1
    alts = [norm(a) for a in qq.split("|")]; k = 0
    for w in words:
        if norm(w["w"]) in alts:
            k += 1
            if k == n: return w["s"]
    raise SystemExit(f"no encontrada {q}")

src = open(os.path.join(ROOT, "src/noticias/specs.ts"), encoding="utf-8").read()
blk = src[src.index(f'id: "{SPEC}"'):]
blk = blk[: blk.index("\n};")]
shots = re.findall(r'\{ at: "([^"]*)", k: "(\w+)"', blk[blk.index("shots:"): blk.index("stamps:")])
stamps = re.findall(r'\{ at: "([^"]*)", txt:', blk[blk.index("stamps:"):])
blocks = re.findall(r'"([^"]+)"', re.search(r"blocks: \[([^\]]*)\]", blk).group(1))

subprocess.run([sys.executable, "-I", os.path.join(ROOT, "tools/voz/pausas.py"), "check", os.path.join(ROOT, f"public/voice/{TEMA}.wav")], check=True)
with wave.open(os.path.join(ROOT, f"public/voice/{TEMA}.wav")) as w:
    voice = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32768
mixbuf = np.zeros(int((len(voice) / SR + 2.2) * SR) + SR)
v = voice - np.convolve(voice, np.ones(200) / 200, mode="same")
v = v / np.max(np.abs(v)) * 0.7
mixbuf[: len(v)] += v

def cue(t, name, gain):
    x = banco.get(name) * gain; i = int(max(0, t) * SR); n = min(len(x), len(mixbuf) - i)
    mixbuf[i: i + n] += x[:n]

cue(0.0, "impact", 0.10)
bt = [at(b) for b in blocks]
for b in bt: cue(b - 0.2, "whoosh", 0.09)            # cambio de bloque
for a, k in shots[1:]:
    t = at(a)
    if any(abs(t - b) < 0.4 for b in bt): continue
    if k == "big": cue(t - 0.05, "pop", 0.06)         # dato grande
for a in stamps: cue(at(a), "stamp", 0.10)            # sello
sig = at("sígueme|sigueme")
cue(sig + 1.0, "tap", 0.10)                           # clic en Seguir

peak = np.max(np.abs(mixbuf)); x = mixbuf / max(peak, 1e-9) * 0.95
thr = 0.6; over = np.abs(x) > thr
x[over] = np.sign(x[over]) * (thr + (1 - thr) * np.tanh((np.abs(x[over]) - thr) / (1 - thr)))
fade = int(0.4 * SR); x[-fade:] *= np.linspace(1, 0, fade)
os.makedirs(os.path.join(ROOT, "public/mix"), exist_ok=True)
raw = os.path.join(ROOT, f"public/mix/_raw_{TEMA}.wav")
with wave.open(raw, "w") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767 * 0.9).astype(np.int16).tobytes())
out = os.path.join(ROOT, f"public/mix/{TEMA}.wav")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11,volume=1.5dB", "-ar", str(SR), "-ac", "2", out], check=True)
os.remove(raw); banco.guardar(); print("ok", out, len(shots), "planos", len(stamps), "sellos")
