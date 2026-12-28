"""Mezcla del reel del hackeo de pagos en China (2026-12-28, estilo hacker con Matryoshka). Basado en la PLANTILLA de mezcla: voz + efectos VARIADOS del banco (tools/sfx_banco.py) en una sola pista sin distorsión.

Copiar a tools/reels/mix_<tema>.py, cambiar TEMA y escribir los cue() del reel.
Uso: python3 tools/reels/mix_<tema>.py
Salida: public/mix/<tema>.wav (normalizada a -14 LUFS, pico real -1.5 dB, con ffmpeg loudnorm)
"""
import json, os, re, subprocess, sys, unicodedata, wave

import numpy as np

ROOT = os.path.join(os.path.dirname(__file__), "../..")
SR = 44100
TEMA = "hackeopagos"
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


timing = json.load(open(os.path.join(ROOT, "src/reels/hackeopagos/timing.json"), encoding="utf-8"))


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

# ---------- música del estilo hacker (Adnan 2026-12-25) ----------
# "Matryoshka (Extended)" de drenchrome, SIEMPRE en estilo hacker, desde 0:00 y a -20 dB sobre la pista original
# (como el volumen de TikTok que le gustó). La voz se pone a -14 LUFS y la canción, que viene a -9 LUFS, queda a -29.
MUSICA = os.environ.get("MUSICA", os.path.join(ROOT, "public/music/matryoshka.mp3"))
MUSIC_DB = float(os.environ.get("MUSIC_DB", "-20"))


def lufs(x):
    tmp = os.path.join(ROOT, "public/mix/_lufs.wav")
    os.makedirs(os.path.dirname(tmp), exist_ok=True)
    with wave.open(tmp, "w") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())
    r = subprocess.run(["ffmpeg", "-hide_banner", "-i", tmp, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True)
    os.remove(tmp)
    return float(re.findall(r"I:\s+(-?[0-9.]+) LUFS", r.stderr)[-1])


mixbuf[: len(v)] -= v
v = v * 10 ** ((-14 - lufs(v)) / 20)
mixbuf[: len(v)] += v
if os.path.exists(MUSICA):
    raw_m = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", MUSICA, "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"], capture_output=True, check=True).stdout
    m = np.frombuffer(raw_m, dtype=np.int16).astype(np.float64) / 32768  # desde 0:00, nivel original
    m = m[: len(mixbuf)]
    m = np.pad(m, (0, len(mixbuf) - len(m)))
    m = m * 10 ** (MUSIC_DB / 20)
    env = np.ones(len(m))
    fo = int(1.5 * SR)
    end_i = int((timing["words"][-1]["end"] + 1.0) * SR)
    env[max(0, end_i - fo) : end_i] *= np.linspace(1, 0, min(fo, end_i))
    env[end_i:] = 0
    print(f"voz {lufs(v):.1f} LUFS, música {lufs(m):.1f} LUFS")
    mixbuf += m * env
else:
    print("AVISO: sin música (falta", MUSICA, ")")


def cue(t, name, gain):
    x = banco.get(name) * gain  # cada llamada = otra variante
    i = int(max(0, t) * SR)
    n = min(len(x), len(mixbuf) - i)
    mixbuf[i : i + n] += x[:n]


# ---------- efectos (uno por movimiento) ----------
# 0 gancho: billetes saliendo de la pantalla
cue(0.0, "impact", 0.10)
cue(at("millones") - 0.1, "cash", 0.09)
cue(at("banco") - 0.1, "whoosh", 0.07)
# 1 la ciudad y las 50 empresas
cue(at("fue") - 0.1, "whoosh", 0.08)
cue(at("hackers") - 0.3, "riser", 0.05)
for k in range(7):
    cue(at("atacaron") + k * 0.24, "tap", 0.06)
cue(at("50"), "alarm", 0.05)
# 2 los bancos, intactos
cue(at("y") - 0.12, "impact", 0.09)
cue(at("intactos"), "success", 0.07)
cue(at("nadie") - 0.05, "stamp", 0.08)
# 3 el programa y el cable
cue(at("programa") - 0.4, "whoosh", 0.07)
cue(at("esta") - 0.05, "swipe", 0.07)
cue(at("conectado"), "click", 0.12)
cue(at("puede"), "pop", 0.07)
# 4 el codigo
cue(at("cambiaron") - 0.1, "glitch", 0.09)
cue(at("codigo") + 0.05, "click", 0.11)
cue(at("empezo"), "alarm", 0.05)
cue(at("transferencias"), "swipe", 0.08)
# 5 la orden pasa los controles
cue(at("normal"), "pop", 0.09)
cue(at("cliente"), "pop", 0.09)
cue(at("siempre"), "pop", 0.09)
cue(at("pago") - 0.2, "boom", 0.10)
cue(at("pago") + 0.25, "cash", 0.08)
# 6 los fajos
cue(at("perdio") + 0.05, "whoosh", 0.08)
cue(at("yuanes"), "cash", 0.09)
# 7 que hizo la IA
cue(at("ojo") - 0.08, "glitch", 0.08)
for k in range(8):
    cue(at("hizo") + 0.1 + k * 0.34, "tap", 0.07)
# 8 el aviso y las palancas
cue(at("kingdee") - 0.05, "pop", 0.08)
cue(at("apagar") - 0.15, "whoosh", 0.08)
cue(at("noche"), "click", 0.15)
cue(at("fin") + 0.1, "click", 0.15)
cue(at("festivos"), "click", 0.15)
# 9 el sello
cue(at("persona") - 0.3, "swipe", 0.07)
cue(at("cada") + 0.02, "stamp", 0.14)
# 10 la ciudad se apaga
cue(at("parche") + 0.1, "boom", 0.10)
cue(at("humano") - 0.3, "whoosh", 0.07)
# 11 tu empresa y cierre
cue(at("si") - 0.06, "impact", 0.08)
cue(at("mandaselo") - 0.05, "swipe", 0.07)
cue(at("sigueme") - 0.05, "whoosh", 0.07)
cue(at("sigueme") + 0.6, "cash", 0.05)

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
