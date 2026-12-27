"""Mezcla del reel TCP, TLS y HTTP en Explicación 2D (2026-12-27). Los tiempos salen de src/reels/tcp2d/tiempos.ts.

PLANTILLA de mezcla: voz + efectos VARIADOS del banco (tools/sfx_banco.py) en una sola pista sin distorsión.

Copiar a tools/reels/mix_<tema>.py, cambiar TEMA y escribir los cue() del reel.
Uso: python3 tools/reels/mix_<tema>.py
Salida: public/mix/<tema>.wav (normalizada a -14 LUFS, pico real -1.5 dB, con ffmpeg loudnorm)
"""
import json, os, re, subprocess, sys, unicodedata, wave

import numpy as np

ROOT = os.path.join(os.path.dirname(__file__), "../..")
SR = 44100
TEMA = "tcp-tls-http-2d"
VOZ = "tcp-tls-http"  # misma voz que la versión kodekloud
sys.path.insert(0, os.path.join(ROOT, "tools"))
from sfx_banco import Banco

banco = Banco(TEMA)  # cada reel elige variantes distintas (las menos usadas antes)


def read_wav(path):
    with wave.open(path) as w:
        assert w.getframerate() == SR, path
        x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32768
        if w.getnchannels() == 2:
            x = x.reshape(-1, 2).mean(axis=1)
    return x


timing = json.load(open(os.path.join(ROOT, "src/reels/tcp/timing.json"), encoding="utf-8"))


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
                       os.path.join(ROOT, f"public/voice/{VOZ}.wav")])
if _chk.returncode != 0:
    sys.exit("ABORTADO: la voz tiene pausas largas. Nada de mezclar ni renderizar hasta arreglarlo.")
voice = read_wav(os.path.join(ROOT, f"public/voice/{VOZ}.wav"))
dur = len(voice) / SR + 2.0
mixbuf = np.zeros(int(dur * SR) + SR)

# voz: filtro paso alto suave (quita retumbe) y normalización a pico 0.7
v = voice - np.convolve(voice, np.ones(200) / 200, mode="same")
v = v / np.max(np.abs(v)) * 0.7
mixbuf[: len(v)] += v

# música de fondo BAJITA en todos los vídeos (regla 2026-12-09): canción de public/music/, unos 20 dB por debajo de la voz
MUSICA = os.path.join(ROOT, "public/music/i-can-do-anything-finale.wav")
if os.path.exists(MUSICA):
    m = read_wav(MUSICA)
    m = np.tile(m, int(np.ceil(len(mixbuf) / len(m))))[: len(mixbuf)]
    vr = np.sqrt(np.mean(v[np.abs(v) > 0.02] ** 2))
    m = m / max(np.sqrt(np.mean(m ** 2)), 1e-9) * vr * 0.05
    fi, fo = int(0.3 * SR), int(2.0 * SR)
    m[:fi] *= np.linspace(0, 1, fi)
    m[-fo:] *= np.linspace(1, 0, fo)
    mixbuf += m

def cue(t, name, gain):
    x = banco.get(name) * gain  # cada llamada = otra variante
    i = int(max(0, t) * SR)
    n = min(len(x), len(mixbuf) - i)
    mixbuf[i : i + n] += x[:n]


# tiempos de las páginas y tarjetas, los mismos que usa el reel (esbuild empaqueta tiempos.ts para node)
_js = "/tmp/tcp2d_tiempos.cjs"
subprocess.run([os.path.join(ROOT, "node_modules/.bin/esbuild"), os.path.join(ROOT, "src/reels/tcp2d/tiempos.ts"), "--bundle",
                "--platform=node", "--format=cjs", f"--outfile={_js}", "--log-level=warning"], check=True)
TT = json.loads(subprocess.run(["node", "-e", f"const m=require('{_js}');console.log(JSON.stringify({{P:m.ORDEN,X:m.X}}))"],
                               check=True, capture_output=True, text=True).stdout)
P = {p["id"]: p for p in TT["P"]}
X = TT["X"]

# Explicación 2D: papel y prensa. Hoja al pasar página, golpe seco al titular, tac por tarjeta, trazo en tachados.
cue(0.0, "whoosh", 0.06)
for p in TT["P"]:
    if p["id"] == "gancho":
        for c in p["cards"]:
            cue(c - 0.1, "tap", 0.07)
        continue
    if p.get("cut"):
        cue(p["at"] - 0.02, "impact", 0.08)
    else:
        cue(p["at"] - 0.15, "swipe", 0.07)
        cue(p["at"] + 0.02, "impact", 0.05)
    for c in p["cards"]:
        cue(c, "tap", 0.075)

cue(X["tachaGancho"], "stamp", 0.08)
cue(X["urlTecleo"], "typing", 0.05)
cue(X["dnsRespuesta"], "ding", 0.05)
cue(P["fiable"]["cards"][0], "boom", 0.07)
cue(X["perdido"], "error", 0.05)
cue(X["reenviado"], "swipe", 0.05)
cue(P["solucion"]["cards"][2], "boom", 0.07)
cue(X["certOk1"], "click", 0.05)
cue(X["certOk2"], "ding", 0.05)
cue(X["sRoja"] - 0.1, "stamp", 0.08)
cue(P["get"]["cards"][1] + 0.1, "typing", 0.05)
cue(X["cifradoGarabato"], "glitch", 0.04)
for k in ("router1", "router2", "routerGoogle"):
    cue(X[k], "click", 0.05)
cue(X["reordena"] + 0.1, "swipe", 0.05)
cue(X["descifraTexto"] + 0.2, "glitch", 0.04)
for k in ("respTLS", "respTCP", "respIP"):
    cue(X[k], "click", 0.05)
cue(P["cta"]["cards"][1] - 0.05, "stamp", 0.07)
cue(P["cta"]["cards"][2], "pop", 0.05)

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
