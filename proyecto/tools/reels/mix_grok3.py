"""Mezcla de los 3 reels de Grok (codexiphone, gemini-robo, historialclaude): voz + efectos VARIADOS del banco (tools/sfx_banco.py) en una sola pista sin distorsión.

Uso: python3 tools/reels/mix_grok3.py <tema>   (gemini-robo: MATRYOSHKA=ruta al wav mono 44,1 kHz)
Salida: public/mix/<tema>.wav (normalizada a -14 LUFS, pico real -1.5 dB, con ffmpeg loudnorm)
"""
import json, os, re, subprocess, sys, unicodedata, wave

import numpy as np

ROOT = os.path.join(os.path.dirname(__file__), "../..")
SR = 44100
TEMA = sys.argv[1]
HACKER = TEMA in ("gemini-robo", "nsa-curvas")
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


timing = json.load(open(os.path.join(ROOT, f"src/reels/{TEMA}/timing.json"), encoding="utf-8"))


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

# música de fondo BAJITA en todos los vídeos (regla 2026-12-09): canción de public/music/, unos 20 dB por debajo de la voz
MUSICA = os.environ["MATRYOSHKA"] if HACKER else os.path.join(ROOT, "public/music/i-can-do-anything-finale.wav")
if True:
    m = read_wav(MUSICA)
    m = np.tile(m, int(np.ceil(len(mixbuf) / len(m))))[: len(mixbuf)]
    vr = np.sqrt(np.mean(v[np.abs(v) > 0.02] ** 2))
    m = m / max(np.sqrt(np.mean(m ** 2)), 1e-9) * vr * (0.1 if HACKER else 0.05)
    fi, fo = int(0.02 * SR), int(2.0 * SR)
    m[:fi] *= np.linspace(0, 1, fi)
    m[-fo:] *= np.linspace(1, 0, fo)
    mixbuf += m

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

L = [w["start"] for i, w in enumerate(timing["words"]) if i == 0 or re.search(r"[.?!]$", timing["words"][i - 1]["w"])]
A = at
CUES = {
    "codexiphone": lambda: [(0, "whoosh", .1), (A("mac"), "impact", .08), (L[1] - .2, "whoosh", .08), (A("cloud"), "pop", .07), (L[2] - .1, "typing", .06), (A("previa"), "ding", .06), (L[3], "tap", .1), (L[3] + .5, "tap", .09), (A("pides"), "typing", .06), (L[4] - .2, "whoosh", .08), (A("enlace"), "click", .09), (L[5], "glitch", .06), (A("nada"), "error", .07), (L[6] - .2, "whoosh", .08), (A("mac", 1), "impact", .08), (A("xcode"), "success", .06), (A("ipad"), "pop", .08), (L[8] - .2, "whoosh", .07), (A("watch"), "pop", .07), (A("fuera"), "error", .07), (A("plus"), "pop", .07), (A("pro"), "pop", .07), (A("business"), "pop", .07), (L[10] - .2, "whoosh", .08), (L[11], "ding", .05)],
    "gemini-robo": lambda: [(0, "impact", .12), (0.05, "siren", .035), (A("entrado"), "glitch", .08), (A("llevado"), "whoosh", .09), (A("código"), "typing", .07), (A("24"), "stamp", .09), (A("25"), "stamp", .09), (L[2] - .2, "whoosh", .08), (L[3] - .15, "whoosh", .07), (A("credencial"), "laser", .05), (L[4] - .3, "riser", .05), (A("entorno"), "boom", .08), (L[5] - .2, "typing", .05), (A("hydrogen"), "pop", .08), (A("carbon"), "pop", .08), (L[6] - .2, "whoosh", .07), (A("señales"), "success", .05), (L[8], "alarm", .04), (A("llevaron"), "impact", .09), (A("cerebro"), "latido", .1), (L[10] - .1, "boom", .1), (L[11] - .2, "whoosh", .07), (A("cuelan"), "glitch", .07), (A("imagina"), "alarm", .04), (L[12], "click", .09), (A("pasos"), "success", .06), (A("mándaselo"), "whoosh", .08), (A("misma"), "error", .06), (L[13] - .1, "whoosh", .07)],
    "historialclaude": lambda: [(0, "impact", .1), (.5, "swipe", .08), (1.3, "swipe", .08), (2.1, "swipe", .08), (2.9, "swipe", .08), (A("30"), "stamp", .09)] + [(t - .2, "whoosh", .065) for t in L[1:]] + [(A("365"), "success", .07), (A("cero"), "error", .08), (A("clave"), "alarm", .04)],
    "nadella-freno": lambda: [(0, "whoosh", .1), (A("freno"), "boom", .08), (A("ia"), "impact", .12), (A("ia") + .1, "error", .05), (L[1] - .2, "whoosh", .07), (A("nadella"), "pop", .07), (L[2] - .2, "whoosh", .07), (A("riesgo"), "alarm", .04), (L[3] - .2, "whoosh", .07), (A("acceso"), "typing", .05), (A("equivocar"), "error", .07), (A("hackear"), "glitch", .08)] + [(L[4] + .15 + i * .2, "pop", .08) for i in range(4)] + [(L[5] - .2, "whoosh", .07), (A("identidad"), "ding", .05), (L[6] - .2, "whoosh", .07), (L[6] + 1.4, "success", .06), (L[7] - .2, "swipe", .08), (A("registro"), "typing", .06), (L[8] - .2, "whoosh", .07), (A("tirar"), "impact", .12), (L[9] - .2, "whoosh", .07), (A("vende"), "stamp", .08), (L[10] - .2, "whoosh", .07), (A("duda"), "pop", .07), (L[11] - .1, "pop", .07), (L[11] + .22, "pop", .07), (L[11] + .44, "pop", .07), (L[11] + .66, "pop", .07), (A("mándaselo"), "success", .06), (L[13] + .5, "impact", .1)],
    "fabrica-agentes": lambda: [(0, "whoosh", .1), (A("67.223"), "riser", .05), (A("agentes"), "impact", .1), (L[1] - .2, "whoosh", .07), (A("lauren"), "pop", .06), (L[2] - .1, "alarm", .04), (A("no"), "success", .06), (L[3] - .2, "whoosh", .07), (A("4.654"), "typing", .06), (A("uno"), "error", .07), (L[4] - .1, "swipe", .08), (A("fían"), "glitch", .06), (L[6] - .2, "whoosh", .07), (A("dos"), "pop", .08), (A("modelos"), "pop", .08), (L[7] - .2, "whoosh", .07), (A("ciegas"), "impact", .07), (L[8] - .1, "swipe", .08), (L[9] - .2, "whoosh", .07), (A("linux"), "ding", .06), (A("macos"), "ding", .06), (A("windows"), "ding", .06), (A("falla"), "error", .08), (A("227"), "boom", .08), (L[12] - .2, "whoosh", .07), (A("cuánto"), "pop", .06), (L[13] - .2, "whoosh", .07), (A("escribe"), "typing", .06), (A("revisa"), "stamp", .08), (L[14] - .2, "whoosh", .07), (L[15], "ding", .05)],
    "apple-claude": lambda: [(0, "impact", .1), (A("echar"), "whoosh", .1), (A("claude"), "error", .07), (L[1] - .2, "whoosh", .07), (A("móvil"), "pop", .06), (L[2] - .2, "swipe", .08), (L[3] - .1, "alarm", .04), (A("23"), "stamp", .09), (A("siete"), "pop", .07), (L[4] - .1, "whoosh", .07), (A("claude", 1), "error", .07), (L[6] - .1, "swipe", .08), (A("hora"), "ding", .06)] + [(A("tardó") + i * .28, "stamp", .06) for i in range(5)] + [(A("dos"), "impact", .08), (A("nuevas"), "error", .06), (L[9] - .2, "whoosh", .07), (A("30"), "stamp", .09), (A("millón"), "pop", .07), (L[10] - .1, "riser", .05), (A("aprobado"), "success", .09), (L[11] - .1, "whoosh", .07), (A("no"), "swipe", .08), (L[13] - .2, "whoosh", .07), (A("marcas"), "typing", .06), (L[14] - .2, "whoosh", .07), (L[15], "ding", .05)],
    "nsa-curvas": lambda: [(0, "impact", .12), (.05, "siren", .03), (A("caducidad"), "stamp", .09), (L[1] - .2, "whoosh", .08), (A("30"), "stamp", .09), (A("nsa"), "boom", .08), (L[2] - .2, "whoosh", .07), (A("p-256"), "laser", .05), (A("ed25519"), "laser", .05), (L[3] - .1, "swipe", .07), (L[4] - .2, "whoosh", .07), (A("passkeys"), "success", .05), (L[5] - .2, "whoosh", .07), (A("servidores"), "click", .09), (L[6] - .1, "riser", .05), (L[7] + .2, "latido", .1), (A("riesgo"), "glitch", .08), (L[8] - .2, "whoosh", .07), (A("recomendarse"), "error", .06), (A("2028"), "impact", .1), (A("prohibidos"), "alarm", .04), (L[10] - .1, "whoosh", .07), (A("roto"), "ding", .05), (L[11] - .2, "riser", .05), (A("criptografía"), "boom", .08), (L[12] - .2, "whoosh", .07), (A("día"), "success", .06), (L[13] - .2, "whoosh", .08), (L[14] - .1, "boom", .06)],
}[TEMA]()
for c in CUES:
    cue(*c)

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
