"""Mezcla la voz + efectos de sonido (generados con Python) en una sola pista sin distorsión.

Uso: python3 tools/mix_esalert.py
Salida: public/mix/es-alert.wav (normalizada a -14 LUFS, pico real -1.5 dB, con ffmpeg loudnorm)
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


timing = json.load(open(os.path.join(ROOT, "src/es-alert.timing.json"), encoding="utf-8"))


def norm(s):
    s = unicodedata.normalize("NFD", s.lower())
    s = "".join(ch for ch in s if unicodedata.category(ch) != "Mn")
    s = re.sub(r"[^a-z0-9.]", "", s)
    return re.sub(r"\.$", "", s)


def at(word, after=0.0):
    # mismo criterio que A() en src/esalert/scenes.ts: primera vez que se dice a partir de `after`
    for w in timing["words"]:
        if norm(w["w"]) == norm(word) and w["start"] >= after - 0.01:
            return w["start"]
    raise KeyError(word)


voice = read_wav(os.path.join(ROOT, "public/voice/es-alert.wav"))
dur = len(voice) / SR + 0.6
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

# SFX al nivel bajo acordado con Adnan (CLAUDE.md, segunda bajada): ganancias 0.08–0.2
scene_cuts = [at("te", 5) - 0.3, at("se", 7) - 0.3, at("europa") - 0.35, at("lo", 19) - 0.35, at("un", 22.3) - 0.2,
              at("esalert", 30) - 0.35, at("una", 34) - 0.2, at("entonces") - 0.3, at("y", 50.5) - 0.2, at("ademas") - 0.3,
              at("cada", 67.5) - 0.3, at("suena", 75.5) - 0.2, at("y", 80) - 0.25, at("solo", 87) - 0.25, at("y", 93.5) - 0.3,
              at("ni", 101) - 0.35, at("si", 107) - 0.3, at("pero", 112) - 0.15, at("en", 114.5) - 0.2, at("asi", 120) - 0.3,
              at("a", 126) - 0.3, at("sigueme") - 0.3]
for c in scene_cuts:
    cue(c - 0.2, "whoosh", 0.13)

# 1. gancho: el móvil pita
tb = at("harto") - 0.3
cue(tb, "esalert", 0.12)
cue(tb, "impact", 0.16)
cue(at("pitidos") - 0.05, "pop", 0.14)
cue(at("te", 5) - 0.1, "pop", 0.14)
for k in range(3):
    cue(at("saber") - 0.2 + k * 0.12, "pop", 0.1)
# 2. ES-Alert
cue(at("esalert") - 0.1, "ding", 0.16)
cue(at("esalert") - 0.1, "esalert", 0.07)
cue(at("proteccion") - 0.1, "stamp", 0.14)
# 3. Europa / España
cue(at("europa") - 0.1, "success", 0.13)
cue(at("2022") - 0.15, "stamp", 0.16)
cue(at("espana") - 0.3, "whoosh", 0.1)
cue(at("siempre") - 0.05, "pop", 0.13)
cue(at("2023") - 0.1, "stamp", 0.16)
# 4. no es un SMS
cue(at("sms") - 0.05, "glitch", 0.12)
cue(at("sms") + 0.15, "stamp", 0.18)
# 5. uno a uno -> atasco
t0 = at("uno") - 0.2
for k in range(6):
    cue(t0 + k * 0.5 + 0.4, "tap", 0.12)
cue(at("millones") - 0.15, "typing", 0.1)
cue(at("atascaria") - 0.1, "impact", 0.18)
cue(at("atascaria") - 0.05, "glitch", 0.12)
# 6. cell broadcast
cue(at("cell") - 0.6, "riser", 0.12)
cue(at("cell") - 0.1, "boom", 0.18)
cue(at("cell") + 0.2, "esalert", 0.06)
# 7. historia
cue(at("gsm") - 0.15, "pop", 0.14)
cue(at("90") - 0.15, "tap", 0.14)
cue(at("4g") - 0.55, "pop", 0.11)
cue(at("4g") - 0.4, "pop", 0.11)
cue(at("4g") - 0.15, "pop", 0.13)
cue(at("5g") - 0.1, "ding", 0.15)
# 8. mapa y operadoras
cue(at("centro") - 0.2, "pop", 0.13)
cue(at("dibuja") - 0.1, "typing", 0.08)
cue(at("operadoras") - 0.3, "pop", 0.12)
cue(at("operadoras") - 0.18, "pop", 0.12)
cue(at("operadoras") - 0.06, "pop", 0.12)
cue(at("antenas", 48) - 0.15, "ding", 0.14)
# 9. emite a todos
cue(at("emite") - 0.1, "riser", 0.1)
cue(at("vez", 52) - 0.05, "impact", 0.17)
cue(at("vez", 52) - 0.05, "esalert", 0.07)
cue(at("emisora") - 0.2, "pop", 0.13)
# 10. canal de control
cue(at("canales") - 0.15, "whoosh", 0.12)
cue(at("canales") + 0.15, "whoosh", 0.1)
cue(at("segundos") - 0.2, "ding", 0.15)
cue(at("saturada") - 0.1, "glitch", 0.11)
# 11. código 4370
cue(at("codigo") - 0.2, "typing", 0.1)
for i in range(4):
    cue(at("4370") + 0.05 + i * 0.15, "tap", 0.14)
cue(at("4370") + 0.6, "impact", 0.18)
cue(at("prioridad") - 0.2, "success", 0.13)
# 12. silencio
cue(at("pitido") - 0.15, "esalert", 0.1)
cue(at("silencio") + 0.15, "glitch", 0.12)
cue(at("desactivar") - 0.2, "stamp", 0.15)
# 13. permiso
cue(at("permiso") - 0.4, "pop", 0.13)
for w in ("numero", "nombre", "gps"):
    cue(at(w, 84) - 0.05, "stamp", 0.13)
cue(at("solo", 87) - 0.1, "ding", 0.12)
cue(at("sin", 90) + 0.2, "stamp", 0.13)
cue(at("sim", 91) + 0.1, "success", 0.13)
# 14. modo avión: mito
cue(at("avion", 94) - 0.2, "tap", 0.14)
cue(at("mito") - 0.1, "boom", 0.18)
cue(at("mito") - 0.05, "stamp", 0.18)
cue(at("llega", 97) - 0.15, "glitch", 0.1)
cue(at("apaga") - 0.15, "pop", 0.12)
# 15. wifi
cue(at("wifi") - 0.15, "pop", 0.12)
cue(at("internet") - 0.15, "ding", 0.12)
cue(at("antena", 105) - 0.15, "impact", 0.13)
# 16. si te sonó
cue(at("cobertura") - 0.2, "pop", 0.12)
cue(at("quito") - 0.2, "pop", 0.12)
cue(at("quito") + 0.4, "tap", 0.14)
cue(at("repitiendo") - 0.4, "esalert", 0.06)
# 17. límite y DANA
cue(at("limite") - 0.3, "impact", 0.13)
cue(at("depende") - 0.15, "pop", 0.12)
cue(at("dana") - 0.2, "riser", 0.1)
cue(at("ocho") - 0.15, "boom", 0.18)
cue(at("ocho") - 0.1, "esalert", 0.08)
cue(at("agua") - 0.2, "whoosh", 0.12)
# 18. consejos
cue(at("pongas") - 0.6, "success", 0.12)
cue(at("actualizado") - 0.4, "success", 0.12)
# 19. pregunta
tc = at("cuentamelo") - 0.2
for k in range(4):
    cue(tc - 0.4 + k * 0.4, "pop", 0.12)
# 20. CTA
cue(at("sigueme") - 0.1, "pop", 0.15)
cue(at("entender") - 0.1, "tap", 0.18)
cue(at("entender") + 0.05, "success", 0.13)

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

out = os.path.join(ROOT, "public/mix/es-alert.wav")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11,volume=1.5dB",
                "-ar", str(SR), "-ac", "2", out], check=True)
os.remove(raw)
print("ok", out)
