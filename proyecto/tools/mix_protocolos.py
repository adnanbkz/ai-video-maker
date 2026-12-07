"""Mezcla la voz + efectos de sonido (generados con Python) en una sola pista sin distorsión.

Uso: python3 tools/mix_protocolos.py largo|corto
Salida: public/mix/protocolos_<v>.wav (normalizada a -14 LUFS, pico real -1.5 dB, con ffmpeg loudnorm)
"""
import json, os, re, subprocess, sys, unicodedata, wave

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


V = sys.argv[1]
timing = json.load(open(os.path.join(ROOT, f"src/protocolos_{V}.timing.json"), encoding="utf-8"))


def norm(s):
    s = unicodedata.normalize("NFD", s.lower())
    s = "".join(ch for ch in s if unicodedata.category(ch) != "Mn")
    s = re.sub(r"[^a-z0-9.]", "", s)
    return re.sub(r"\.$", "", s)


def at(word, n=0):
    alts = [norm(a) for a in word.split("|")]
    hits = [w["start"] for w in timing["words"] if norm(w["w"]) in alts]
    return hits[n]


def after(word, t0):
    return next(w["start"] for w in timing["words"] if w["start"] > t0 and w["w"].lower().startswith(word))


voice = read_wav(os.path.join(ROOT, f"public/voice/protocolos_{V}.wav"))
dur = len(voice) / SR + 1.2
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


# SFX al nivel por defecto (0.08-0.2): un efecto en cada cosa que entra en pantalla
def title(t):  # título pixel que se teclea + pestaña que se enciende
    cue(t, "typing", 0.04)
    cue(t, "pop", 0.1)


if V == "largo":
    cuts = [at("imagina") - 0.2, at("porque") - 0.2, at("existe") - 0.3, at("ya") - 0.2, at("routers") - 0.4,
            at("pierde") - 1.0, at("antes") - 0.2, at("claro") - 0.2, at("cuarto") - 0.5, at("quinto") - 0.5,
            at("mira") - 0.4, at("otro") - 0.3, at("detalle") - 0.7, at("dns", -1) - 0.4, at("cinco") - 0.2, at("leo") - 0.3]
    for c in cuts:
        cue(c - 0.15, "whoosh", 0.09)
    cue(0.05, "impact", 0.11)
    for k in range(5):
        cue(at("desconocidos") - 0.2 + k * 0.08, "pop", 0.06)
    for k in range(4):
        cue(at("desconocidos") + 0.45 + k * 0.55, "flip", 0.07)
    cue(at("escribes") + 0.15, "typing", 0.06)
    cue(at("dónde"), "pop", 0.11)
    cue(at("números") - 0.6, "whoosh", 0.06)
    cue(at("ip"), "pop", 0.09)
    cue(at("paquete") - 0.2, "whoosh", 0.07)
    cue(at("aprender") - 0.1, "glitch", 0.06)
    cue(at("aprender") + 0.4, "stamp", 0.1)
    title(at("existe"))
    cue(at("agenda") - 0.1, "flip", 0.09)
    cue(at("nombre"), "ding", 0.08)
    cue(at("devuelve"), "success", 0.08)
    title(at("ip", 1))
    cue(at("ip", 1) - 0.5, "tap", 0.1)       # ethernet que se enchufa
    cue(at("trocean"), "glitch", 0.07)
    for k in range(6):
        cue(at("trocean") + 0.1 + k * 0.08, "pop", 0.05)
    for k in range(6):
        cue(at("routers") - 0.5 + k * 0.06, "tap", 0.05)
    t0, t1 = at("routers"), at("mundo") + 0.8
    for k in range(5):
        cue(t0 + (t1 - t0) * k / 5, "tap", 0.07)
    cue(at("mundo") - 0.1, "riser", 0.05)
    cue(at("pierde") + 0.1, "glitch", 0.08)
    cue(at("desordenados"), "glitch", 0.06)
    title(at("tcp"))
    cue(at("orden"), "whoosh", 0.07)
    cue(at("orden") + 0.6, "success", 0.08)
    cue(at("mano") - 0.3, "whoosh", 0.06)
    for w in ["syn", "synack", "ack"]:
        cue(at(w) - 0.1, "whoosh", 0.07)
        cue(at(w) + 0.25, "pop", 0.08)
    cue(at("pasos"), "impact", 0.09)
    cue(at("falta"), "glitch", 0.07)
    cue(at("pedir") - 0.2, "whoosh", 0.07)
    cue(at("pedir") + 0.3, "ding", 0.08)
    cue(at("cifra") - 0.6, "flip", 0.07)
    cue(at("cifra") + 0.2, "alarm", 0.05)
    cue(at("fiable"), "ding", 0.08)
    cue(at("privada"), "stamp", 0.09)
    cue(at("cualquiera"), "glitch", 0.07)
    cue(at("wifi"), "pop", 0.07)
    title(at("tls"))
    cue(at("certificado") - 0.2, "flip", 0.08)
    cue(at("wikipedia"), "stamp", 0.1)
    cue(at("clave") - 0.3, "whoosh", 0.07)
    cue(at("clave") + 0.5, "ding", 0.09)
    cue(at("ruido") - 0.5, "glitch", 0.08)
    title(at("http"))
    cue(at("pide", 1), "whoosh", 0.07)
    cue(at("pide", 1), "pop", 0.08)
    cue(at("entrega"), "whoosh", 0.07)
    cue(at("entrega") + 0.8, "success", 0.08)
    for w, n in [("http", 1), ("tls", 1), ("tcp", 3), ("ip", 2)]:
        cue(at(w, n) - 0.1, "pop", 0.09)
    cue(at("ip", 2) + 0.4, "stamp", 0.09)     # las piezas encajan
    cue(after("servidor", at("ip", 2)) - 0.3, "whoosh", 0.08)
    cue(at("lado"), "whoosh", 0.07)
    for w in ["recompone", "descifra", "lee"]:
        cue(at(w) - 0.1, "pop", 0.08)
    cue(at("página", 1) - 0.4, "whoosh", 0.07)
    cue(at("página", 1) + 0.4, "success", 0.08)
    cue(at("milisegundos"), "ding", 0.09)
    cue(at("http3"), "whoosh", 0.07)
    cue(at("quic") - 0.2, "impact", 0.08)
    cue(at("udp") - 0.2, "pop", 0.08)
    cue(at("cifrado"), "ding", 0.08)
    for w in ["dns", "ip", "tcp", "tls", "http"]:
        cue(at(w, -1) - 0.15, "pop", 0.09)
    for k in range(5):
        cue(at("cinco") - 0.6 + k * 0.08, "pop", 0.06)
    cue(at("cual"), "pop", 0.1)
    cue(at("sígueme") + 0.9, "tap", 0.14)
    cue(at("sígueme") + 0.95, "success", 0.1)
else:
    cuts = [at("porque") - 0.2, at("primero") - 0.2, at("luego") - 0.2, at("cada") - 0.2, at("pero") - 0.1,
            at("primero", 1) - 0.2, at("aquí") - 0.2, at("último") - 0.4, at("cinco") - 0.2, at("te", -1) - 0.2]
    for c in cuts:
        cue(c - 0.15, "whoosh", 0.09)
    cue(at("dónde"), "pop", 0.11)
    cue(at("escribes") + 0.15, "typing", 0.06)
    cue(at("números") - 0.6, "whoosh", 0.06)
    cue(at("ip"), "pop", 0.09)
    cue(at("paquete") - 0.2, "whoosh", 0.07)
    title(at("dns"))
    cue(at("agenda") - 0.1, "flip", 0.09)
    cue(at("nombre"), "ding", 0.08)
    cue(at("devuelve"), "success", 0.08)
    title(at("ip", 1))
    cue(at("ip", 1) - 0.5, "tap", 0.1)
    cue(at("trocean"), "glitch", 0.07)
    for k in range(6):
        cue(at("trocean") + 0.1 + k * 0.08, "pop", 0.05)
    for k in range(6):
        cue(at("router") - 0.5 + k * 0.06, "tap", 0.05)
    for k in range(4):
        cue(at("router") + k * 0.5, "tap", 0.07)
    cue(at("pierde") + 0.1, "glitch", 0.08)
    title(at("tcp"))
    cue(at("tcp") + 0.3, "whoosh", 0.07)
    cue(at("tcp") + 0.9, "success", 0.08)
    cue(at("mano") - 0.3, "whoosh", 0.06)
    for w in ["syn", "synack", "ack"]:
        cue(at(w) - 0.1, "whoosh", 0.07)
        cue(at(w) + 0.25, "pop", 0.08)
    cue(at("pasos"), "impact", 0.09)
    cue(at("falta"), "glitch", 0.07)
    cue(at("pedir") - 0.2, "whoosh", 0.07)
    cue(at("pedir") + 0.3, "ding", 0.08)
    cue(at("cifra") - 0.6, "flip", 0.07)
    cue(at("cifra") + 0.2, "alarm", 0.05)
    cue(at("cualquiera"), "glitch", 0.07)
    cue(at("wifi"), "pop", 0.07)
    cue(at("leerlo") + 0.3, "impact", 0.09)   # candado TLS
    cue(at("leerlo") + 0.6, "glitch", 0.06)
    title(at("http"))
    cue(at("pide"), "whoosh", 0.07)
    cue(at("pide"), "pop", 0.08)
    cue(at("manda"), "whoosh", 0.07)
    cue(at("manda") + 0.8, "success", 0.08)
    for k in range(5):
        cue(at("cinco") - 0.6 + k * 0.08, "pop", 0.06)
    cue(at("milisegundos"), "ding", 0.09)
    cue(at("cuál"), "pop", 0.1)
    cue(at("sígueme") + 0.9, "tap", 0.14)
    cue(at("sígueme") + 0.95, "success", 0.1)

# limitador suave: compresión de picos por encima de 0.9 (sin recorte duro)
peak = np.max(np.abs(mixbuf))
x = mixbuf / max(peak, 1e-9) * 0.95
thr = 0.6
over = np.abs(x) > thr
x[over] = np.sign(x[over]) * (thr + (1 - thr) * np.tanh((np.abs(x[over]) - thr) / (1 - thr)))
fade = int(0.4 * SR)
x[-fade:] *= np.linspace(1, 0, fade)

os.makedirs(os.path.join(ROOT, "public/mix"), exist_ok=True)
raw = os.path.join(ROOT, f"public/mix/_raw_{V}.wav")
with wave.open(raw, "w") as w:
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((x * 32767 * 0.9).astype(np.int16).tobytes())

out = os.path.join(ROOT, f"public/mix/protocolos_{V}.wav")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11,volume=1.5dB",
                "-ar", str(SR), "-ac", "2", out], check=True)
os.remove(raw)
print("ok", out)
