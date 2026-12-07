"""PLANTILLA de mezcla: voz + efectos VARIADOS del banco (tools/sfx_banco.py) en una sola pista sin distorsión.

Copiar a tools/mix_<tema>.py, cambiar TEMA y escribir los cue() del reel.
Uso: python3 tools/mix_<tema>.py
Salida: public/mix/<tema>.wav (normalizada a -14 LUFS, pico real -1.5 dB, con ffmpeg loudnorm)
"""
import json, os, re, subprocess, sys, unicodedata, wave

import numpy as np

ROOT = os.path.join(os.path.dirname(__file__), "..")
SR = 44100
TEMA = "tortugas"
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
dur = len(voice) / SR + 3.4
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
# música: dark jazz CC0 ("Moil", ruskerdax, opengameart) en bucle, ~-26 dB bajo la voz, sube un poco en el cierre
mus_raw = subprocess.run(["ffmpeg","-v","error","-stream_loop","2","-i",os.path.join(ROOT,"sfx/musica/dark-jazz_moil_ruskerdax_cc0.mp3"),"-ss","12","-ar",str(SR),"-ac","1","-f","f32le","-"],capture_output=True).stdout
mus = np.frombuffer(mus_raw, dtype=np.float32).astype(np.float64)
mus = mus / (np.sqrt(np.mean(mus**2)) + 1e-9) * 0.7 * 10 ** (-26 / 20) / 0.1
mus = mus[: len(mixbuf)]
env = np.ones(len(mus))
vend = len(voice) / SR
tt = np.arange(len(mus)) / SR
env *= np.clip(tt / 0.6, 0, 1)
env *= 1 + 0.6 * np.clip((tt - vend) / 0.6, 0, 1)
mixbuf[: len(mus)] += mus * env * 0.032

# SFX: pocos y elegidos (pop-ups en pantallas clave, scratch en el giro, golpe en sellos)
cue(0.0, "impact", 0.06)                      # rótulo última hora
cue(at("bueno") - 0.08, "glitch", 0.06)       # giro trampa
cue(at("cohete", 0) - 0.12, "stamp", 0.07)    # SU COHETE
cue(at("playa", 0) - 0.2, "whoosh", 0.05)
cue(at("bagdad") - 0.1, "pop", 0.06)
cue(at("trozo", 0) - 0.2, "swipe", 0.05)
cue(at("spacex", 0) - 0.1, "pop", 0.06)
cue(at("mordiscos") - 0.05, "camera", 0.06)
cue(at("solo") - 0.3, "pop", 0.05)
cue(at("martes") - 0.2, "glitch", 0.05)
cue(at("1500|mil") - 0.3, "riser", 0.04)
cue(at("fragmentos"), "impact", 0.06)
cue(at("spacex", 1) - 0.2, "swipe", 0.05)
cue(at("mentira") - 0.1, "stamp", 0.07)
cue(at("como") - 0.3, "whoosh", 0.05)
cue(at("13|trece") - 0.2, "pop", 0.05)
cue(at("vuelo") - 0.1, "ding", 0.04)
cue(at("propulsor") - 0.2, "boom", 0.05)
cue(at("kilometros") - 0.35, "whoosh", 0.04)
cue(at("cuatro") - 0.2, "swipe", 0.05)
cue(at("spacex", 2) - 0.2, "glitch", 0.04)
cue(at("toxicos") - 0.1, "ding", 0.04)
cue(at("pero", 1) - 0.2, "whoosh", 0.05)
cue(at("6|seis") - 0.1, "cash", 0.04)
cue(at("responsable") - 0.1, "stamp", 0.07)
cue(at("tocar") - 0.2, "alarm", 0.035)
cue(at("quien") - 0.2, "pop", 0.06)
cue(at("comentarios") - 0.15, "tap", 0.06)
cue(len(voice) / SR - 0.05, "whoosh", 0.05)  # entra el móvil
cue(len(voice) / SR + 1.25, "tap", 0.08)     # SEGUIR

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
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((x * 32767 * 0.9).astype(np.int16).tobytes())
out = os.path.join(ROOT, f"public/mix/{TEMA}.wav")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11,volume=1.5dB", "-ar", str(SR), "-ac", "2", out], check=True)
os.remove(raw)
banco.guardar()
print("ok", out)
