"""Mezcla la voz + efectos de sonido (generados con Python) en una sola pista sin distorsión.

Uso: python3 tools/mix_apisdk.py
Salida: public/mix/apisdk.wav (normalizada a -14 LUFS, pico real -1.5 dB, con ffmpeg loudnorm)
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


timing = json.load(open(os.path.join(ROOT, "src/apisdk.timing.json"), encoding="utf-8"))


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


voice = read_wav(os.path.join(ROOT, "public/voice/api-sdk.wav"))
dur = len(voice) / SR + 1.5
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
    x = S(name) * gain
    i = int(max(0, t) * SR)
    n = min(len(x), len(mixbuf) - i)
    mixbuf[i : i + n] += x[:n]


# colchón ambiental en bucle con fundidos
pad = S("pad")
pos = 0
while pos < len(mixbuf):
    n = min(len(pad), len(mixbuf) - pos)
    mixbuf[pos : pos + n] += pad[:n] * 0.03
    pos += len(pad) - int(1.5 * SR)

# SFX bajos (0.06-0.12): whoosh en cada barrido, zumbido/pop en cada neón que se enciende
cue(0.02, "whoosh", 0.08)
cue(at("api", 0), "glitch", 0.05)
cue(at("sdk", 0) - 0.05, "glitch", 0.05)
cue(at("mismo") - 0.05, "stamp", 0.09)
cue(at("confunde") - 0.1, "flip", 0.07)
for w, n in [("imagina",0),("vale",0),("es",0),("tu",2),("pero",2),("entonces",0),("con",2),("asi",0),("puedes",1),("tu",-1)]:
    cue(at(w, n) - 0.3, "whoosh", 0.09)
cue(at("sdk", 4) - 0.55, "whoosh", 0.08)
cue(at("app", 0) - 0.1, "pop", 0.08)
cue(at("chat") - 0.1, "pop", 0.07)
cue(at("chat") + 0.35, "pop", 0.06)
cue(at("inteligencia") , "ding", 0.06)
for k in range(6):
    cue(at("crear", 0) + k * 0.23, "tap", 0.05)
cue(at("millones"), "riser", 0.04)
cue(at("millones") + 0.25, "impact", 0.1)
cue(at("openai", 0) - 0.05, "success", 0.07)
cue(at("como", 0), "pop", 0.07)
cue(at("api", 1) - 0.05, "impact", 0.08)
for w in ["interfaz", "programacion", "aplicaciones"]:
    cue(at(w) - 0.05, "tap", 0.08)
cue(at("autoservicio") - 0.25, "pop", 0.08)
cue(at("hamburgueseria"), "ding", 0.06)
cue(at("pides") - 0.3, "glitch", 0.05)
cue(at("altavoz") - 0.1, "pop", 0.07)
cue(at("cartel") - 0.05, "ding", 0.07)
cue(at("bolsa") - 0.1, "whoosh", 0.06)
cue(at("cocina") - 0.1, "pop", 0.07)
cue(at("nunca") - 0.05, "stamp", 0.08)
cue(at("manda"), "whoosh", 0.06)
cue(at("direccion") - 0.1, "typing", 0.05)
cue(at("resumeme") - 0.1, "pop", 0.07)
cue(at("servidores") - 0.1, "pop", 0.07)
cue(at("procesan"), "glitch", 0.04)
cue(at("devuelven", 0) - 0.1, "whoosh", 0.05)
cue(at("json") - 0.05, "ding", 0.08)
cue(at("problema"), "impact", 0.11)
cue(at("mano"), "typing", 0.05)
for w in ["peticion", "clave", "datos", "errores", "reintentas", "red"]:
    cue(at(w) - 0.1, "pop", 0.07)
cue(at("errores"), "alarm", 0.03)
cue(at("decenas") - 0.1, "riser", 0.05)
cue(at("hola") - 0.1, "pop", 0.08)
cue(at("sdk", 1) - 0.1, "glitch", 0.05)
cue(at("kit") - 0.1, "whoosh", 0.07)
cue(at("kit") + 0.2, "impact", 0.09)
cue(at("caja", 0) + 0.2, "flip", 0.07)
for w in ["librerias", "documentacion", "ejemplos"]:
    cue(at(w) - 0.05, "pop", 0.08)
cue(at("librerias") + 0.2, "pop", 0.06)
cue(at("lineas", 1) - 0.2, "riser", 0.05)
cue(at("sola") - 0.1, "success", 0.08)
cue(at("monta") - 0.3, "pop", 0.07)
cue(at("llama") - 0.2, "pop", 0.07)
cue(at("api", 2) - 0.2, "whoosh", 0.05)
cue(at("alla") - 0.2, "impact", 0.07)
cue(at("apple") - 0.1, "ding", 0.07)
for w in ["crear", "probar", "arreglar"]:
    cue(at(w, 1 if w == "crear" else 0) - 0.15, "pop", 0.08)
cue(at("apps") - 0.2, "riser", 0.04)
cue(at("api", 3) - 0.2, "pop", 0.07)
cue(at("contrato", 0), "stamp", 0.08)
cue(at("pedir") - 0.1, "whoosh", 0.05)
cue(at("devuelven", 1) - 0.1, "whoosh", 0.05)
cue(at("sdk", 5) - 0.2, "pop", 0.08)
cue(at("rapido") - 0.1, "whoosh", 0.07)
cue(at("puedes", 1) - 0.1, "pop", 0.06)
cue(at("sin") + 0.1, "ding", 0.07)
cue(at("sdk", 7) - 0.15, "whoosh", 0.06)
cue(at("sdk", 7) + 0.15, "impact", 0.09)
cue(at("trabajando") - 0.1, "riser", 0.04)
cue(at("debajo"), "success", 0.07)
cue(at("tu", -1), "pop", 0.07)
cue(at("tu", -1) + 0.25, "pop", 0.07)
cue(at("sigueme") - 0.2, "whoosh", 0.08)
cue(at("sigueme") + 0.8, "tap", 0.1)
cue(at("sigueme") + 0.85, "success", 0.07)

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

out = os.path.join(ROOT, "public/mix/apisdk.wav")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11,volume=1.5dB",
                "-ar", str(SR), "-ac", "2", out], check=True)
os.remove(raw)
print("ok", out)
