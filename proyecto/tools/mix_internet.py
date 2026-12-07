"""Mezcla la voz + efectos de sonido (generados con Python) en una sola pista sin distorsión.

Uso: python3 tools/mix_internet.py
Salida: public/mix/internet.wav (normalizada a -14 LUFS, pico real -1.5 dB, con ffmpeg loudnorm)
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


timing = json.load(open(os.path.join(ROOT, "src/internet.timing.json"), encoding="utf-8"))


def norm(s):
    s = unicodedata.normalize("NFD", s.lower())
    s = "".join(ch for ch in s if unicodedata.category(ch) != "Mn")
    s = re.sub(r"[^a-z0-9.]", "", s)
    return re.sub(r"\.$", "", s)


def at(word, n=0):
    # mismo criterio que makeA() en src/kit/motion.tsx: n-ésima vez que se dice (admite "a|b")
    alts = [norm(a) for a in word.split("|")]
    hits = [w["start"] for w in timing["words"] if norm(w["w"]) in alts]
    return hits[n]


voice = read_wav(os.path.join(ROOT, "public/voice/internet.wav"))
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

# SFX al nivel por defecto (Adnan, 2026-10-24): rango 0.08-0.2, pad 0.03; uno en cada cosa que entra
steps = [at("1"), at("2"), at("3"), at("4"), at("5", 1), at("6"), at("7"), at("8"), at("9"), at("10")]
for c in [at("imagina")] + steps + [at("asi"), at("parada")]:
    cue(c - 0.5, "whoosh", 0.08)
for c in steps:
    cue(c - 0.05, "ding", 0.06)
cue(0.35, "pop", 0.08)
cue(at("whatsapp") - 0.05, "pop", 0.1)
cue(at("nadie") - 0.3, "whoosh", 0.06)
cue(at("llego") - 0.1, "pop", 0.09)
cue(at("mensaje", 1), "whoosh", 0.07)
for w in ["saber", "guardarlo", "encontrar", "entregarselo"]:
    cue(at(w) - 0.05, "tap", 0.11)
cue(at("backend") - 0.05, "impact", 0.09)
cue(at("programa") - 0.05, "riser", 0.05)
for w in ["java", "go", "python", "javascript", "postgresql", "mysql", "mongodb", "rabbitmq", "kafka", "prometheus", "grafana"]:
    cue(at(w) - 0.05, "pop", 0.08)
cue(at("peticion") - 0.1, "typing", 0.05)
cue(at("comprueba") + 0.4, "success", 0.08)
cue(at("guardan") - 0.2, "whoosh", 0.06)
cue(at("millones") - 0.2, "riser", 0.06)
cue(at("ahoga") - 0.05, "alarm", 0.06)
cue(at("redis") - 0.1, "impact", 0.09)
cue(at("rapido") - 0.2, "glitch", 0.05)
cue(at("viejos") - 0.05, "stamp", 0.11)
cue(at("conexion"), "riser", 0.05)
cue(at("instante") - 0.1, "ding", 0.06)
cue(at("desconectado") - 0.05, "glitch", 0.06)
cue(at("notificacion") - 0.05, "ding", 0.09)
cue(at("esperando") + 0.05, "stamp", 0.1)
cue(at("proceso") - 0.05, "flip", 0.1)
cue(at("crece") + 0.5, "alarm", 0.05)
cue(at("crece") + 0.6, "stamp", 0.1)
cue(at("varios") - 0.1, "flip", 0.1)
cue(at("balanceador") - 0.1, "impact", 0.08)
cue(at("docker") - 0.1, "pop", 0.09)
cue(at("docker") + 0.6, "stamp", 0.08)
cue(at("kubernetes") - 0.1, "whoosh", 0.07)
cue(at("reparte", 1) + 0.1, "flip", 0.1)
cue(at("monolito") - 0.3, "impact", 0.07)
for w in ["login", "notificaciones", "pagos"]:
    cue(at(w) - 0.1, "pop", 0.07)
cue(at("mensajes", 5) - 0.1, "pop", 0.07)
cue(at("cuidado") - 0.05, "stamp", 0.11)
cue(at("complejidad") - 0.1, "glitch", 0.06)
cue(at("metricas") - 0.1, "typing", 0.05)
cue(at("logs") - 0.1, "typing", 0.05)
cue(at("trazas") - 0.1, "flip", 0.08)
for w, n in [("api", 1), ("base", 2), ("cache", 1), ("websockets", 1), ("colas", 0), ("balanceador", 1), ("docker", 1), ("monitorizacion", 0)]:
    cue(at(w, n) - 0.05, "tap", 0.1)
cue(at("abrir") - 0.1, "success", 0.09)
for w in ["seguros", "fiables", "rapidos"]:
    cue(at(w) - 0.05, "pop", 0.09)
for k in range(10):
    cue(at("parada") + k * 0.05, "pop", 0.04)
cue(at("noticiasde.ia") + 0.9, "tap", 0.14)
cue(at("noticiasde.ia") + 0.95, "success", 0.1)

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

out = os.path.join(ROOT, "public/mix/internet.wav")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11,volume=1.5dB",
                "-ar", str(SR), "-ac", "2", out], check=True)
os.remove(raw)
print("ok", out)
