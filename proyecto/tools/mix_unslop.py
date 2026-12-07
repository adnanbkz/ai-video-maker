"""PLANTILLA de mezcla: voz + efectos VARIADOS del banco (tools/sfx_banco.py) en una sola pista sin distorsión.

Copiar a tools/mix_<tema>.py, cambiar TEMA y escribir los cue() del reel.
Uso: python3 tools/mix_<tema>.py
Salida: public/mix/<tema>.wav (normalizada a -14 LUFS, pico real -1.5 dB, con ffmpeg loudnorm)
"""
import json, os, re, subprocess, sys, unicodedata, wave

import numpy as np

ROOT = os.path.join(os.path.dirname(__file__), "..")
SR = 44100
TEMA = "unslop"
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
# error swipe camera cash laser alarm click toggle (+ pad/engine/latido/siren antiguos). Ejemplos:

def A(w, n=0): return at(w, n)
CUTS = [0, A("se")-0.08, A("es")-0.08, A("le",1)-0.08, A("hecho")-0.34, A("tener")-0.28, A("degradado")-0.3, A("emojis")-0.12,
        A("pero")-0.08, A("cuántas")-0.08, A("vale")-0.08, A("algo")-0.2, A("cambiado")-0.44, A("por")-0.08, A("probaron")-0.2,
        A("esa")-0.18, A("cómo")-0.08, A("abres")-0.08, A("unslop-anything",1)+0.6, A("tuya")-0.18, A("sígueme")-0.1]
for i, c in enumerate(CUTS):
    cue(max(0, c - 0.12), "whoosh" if i % 2 == 0 else "swipe", 0.09)
for w, n in [("gratis",0)]: cue(A(w,n), "stamp", 0.12)
for w in ["claude","codex","cursor","gemini"]: cue(A(w)-0.05, "pop", 0.07)
cue(A("revisa"), "tap", 0.07); cue(A("24"), "ding", 0.09)
cue(A("mismo"), "tap", 0.06); cue(A("13.000")-0.05, "pop", 0.08); cue(A("estrellas"), "stamp", 0.1)
cue(A("tener"), "pop", 0.08)
cue(A("degradado"), "tap", 0.07); cue(A("tarjetas"), "tap", 0.07); cue(A("emojis"), "tap", 0.07); cue(A("cifras"), "tap", 0.07)
cue(A("medido"), "stamp", 0.1)
cue(A("pero")-0.05, "impact", 0.12); cue(A("millones")-0.1, "cash", 0.06)
cue(A("una",2), "impact", 0.12); cue(A("una",2)+0.02, "stamp", 0.09)
cue(A("pedir"), "tap", 0.06); cue(A("volvieran"), "stamp", 0.09)
cue(A("queja"), "pop", 0.07); cue(A("algo"), "error", 0.06); cue(A("anuncios"), "error", 0.06)
cue(A("cambiado")+0.1, "whoosh", 0.07); cue(A("sabe"), "pop", 0.08)
cue(A("primero"), "stamp", 0.1); cue(A("bonito")+0.1, "stamp", 0.09)
cue(A("10")-0.05, "pop", 0.08); cue(A("18"), "success", 0.09)
cue(A("39")-0.05, "pop", 0.08); cue(A("cero")-0.05, "success", 0.1); cue(A("cero"), "impact", 0.08)
for i in range(3): cue(A("cómo")+0.02+i*0.15, "pop", 0.07)
cue(A("npx")-0.05, "typing", 0.07); cue(A("agente")-0.25, "typing", 0.07)
cue(A("escribes"), "tap", 0.06); cue(A("unslop-anything",1)+0.62, "tap", 0.06)
cue(A("pruébalo"), "stamp", 0.1)
cue(A("sígueme")+1.4, "click", 0.1); cue(A("sígueme")+1.45, "ding", 0.08)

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
