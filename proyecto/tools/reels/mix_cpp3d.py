"""Mezcla del reel C++ 3D Styles (2026-12-12), copiada de tools/reels/mix_plantilla.py.

0–5 s: audio original del clip de X (prácticamente mudo, -65 LUFS) + su canción algo más presente.
Desde 5 s: su voz (public/voice/cpp3d.wav) con la canción bajita debajo (~26 dB), SFX del banco pocos y bajos.
Sin voz todavía (aún no la ha grabado) sale una mezcla PROVISIONAL solo para revisar el montaje.
Uso: python3 tools/reels/mix_cpp3d.py
"""
import json, os, re, subprocess, sys, unicodedata, wave

import numpy as np

ROOT = os.path.join(os.path.dirname(__file__), "../..")
SR = 44100
TEMA = "cpp3d"
V0 = 5.0  # = V0 de src/reels/cpp3d/Cpp3dReel.tsx
sys.path.insert(0, os.path.join(ROOT, "tools"))
from sfx_banco import Banco

banco = Banco(TEMA)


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
    alts = [norm(a) for a in word.split("|")]
    hits = [w["start"] for w in timing["words"] if norm(w["w"]) in alts]
    return V0 + hits[n]


# mismos tiempos que el TSX
voice_end = V0 + timing["words"][-1]["end"]
DURATION = voice_end + 1.0  # sin final de perfil (Adnan, 2026-12-12)
open_at = at("este")  # corte al vídeo abierto en "este tipo de vídeos"
type_at = at("videos", 1) - 0.08
tap_at = max(type_at + 6 / 13 + 0.2, at("paso") - 0.05)

voice_path = os.path.join(ROOT, f"public/voice/{TEMA}.wav")
provisional = not os.path.exists(voice_path) or timing.get("placeholder")
if not provisional:
    # TOPE DURO DE PAUSAS (2026-11-22)
    _chk = subprocess.run([sys.executable, "-I", os.path.join(ROOT, "tools/voz/pausas.py"), "check", voice_path])
    if _chk.returncode != 0:
        sys.exit("ABORTADO: la voz tiene pausas largas. Nada de mezclar ni renderizar hasta arreglarlo.")

mixbuf = np.zeros(int((DURATION + 0.5) * SR))

# 1) clip de X: sus primeros 5 s con su sonido original, tal cual
xa = os.path.join(ROOT, "public/cpp3d/_xclip_audio.wav")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-t", str(V0 + 0.1), "-i", os.path.join(ROOT, "public/cpp3d/xclip.mp4"),
                "-vn", "-ac", "1", "-ar", str(SR), xa], check=True)
x_clip = read_wav(xa)
os.remove(xa)
fo = int(0.1 * SR)
x_clip[-fo:] *= np.linspace(1, 0, fo)
mixbuf[: len(x_clip)] += x_clip

# 2) voz desde V0: paso alto, compresor y limitador ANTES de mezclar (así la canción se coloca respecto a la voz ya
#    procesada y la ganancia final puede ser fija), pico 0.7
if not provisional:
    vc = os.path.join(ROOT, "public/mix/_voz_comp.wav")
    os.makedirs(os.path.dirname(vc), exist_ok=True)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", voice_path, "-af",
                    "highpass=f=70,acompressor=threshold=-22dB:ratio=3:attack=5:release=90:knee=3,alimiter=limit=0.5:attack=3:release=50:level=false",
                    "-ac", "1", "-ar", str(SR), vc], check=True)
    voice = read_wav(vc)
    os.remove(vc)
    v = voice - np.convolve(voice, np.ones(200) / 200, mode="same")
    v = v / np.max(np.abs(v)) * 0.7
    i0 = int(V0 * SR)
    n = min(len(v), len(mixbuf) - i0)
    mixbuf[i0 : i0 + n] += v[:n]
    vr = np.sqrt(np.mean(v[np.abs(v) > 0.02] ** 2))
else:
    vr = 0.16  # nivel típico de su voz, solo para colocar la música en la mezcla provisional

# 3) su canción, bajita (regla 2026-12-09) y en este vídeo a la mitad (Adnan, 2026-12-12: "la música bájala a la mitad"):
#    algo más presente en los 5 s sin voz, ~32 dB bajo la voz después.
MUSICA = os.path.join(ROOT, "public/music/i-can-do-anything-finale.wav")
m = read_wav(MUSICA)
m = np.tile(m, int(np.ceil(len(mixbuf) / len(m))))[: len(mixbuf)]
m = m / max(np.sqrt(np.mean(m ** 2)), 1e-9) * vr
tt = np.arange(len(m)) / SR
# "a la mitad" (-6 dB):
#  · bajo la voz: la mitad del nivel de la regla (0.05 → 0.025 del nivel de la voz, ~32 dB por debajo)
#  · 5 s del clip (sin voz, el clip es mudo): la mitad de lo que sonaba en el borrador que oyó (-24 → -31 dBFS RMS);
#    con la mitad del valor de antes quedaba a -38 dBFS, casi silencio
GI, GV = 0.15, 0.025
g = np.interp(tt, [0, V0 - 0.45, V0 + 0.05, DURATION], [GI, GI, GV, GV])
m *= g
fi, fo = int(0.25 * SR), int(0.8 * SR)
m[:fi] *= np.linspace(0, 1, fi)
m[-fo:] *= np.linspace(1, 0, fo)
mixbuf += m


def cue(t, name, gain):
    x = banco.get(name) * gain
    i = int(max(0, t) * SR)
    n = min(len(x), len(mixbuf) - i)
    mixbuf[i : i + n] += x[:n]


# SFX: pocos y bajos
cue(0.05, "whoosh", 0.08)  # el clip vuela hacia la pared de vídeos
cue(V0 - 0.06, "swipe", 0.06)  # corte a la grabación vertical
cue(at("locura") + 0.05, "whoosh", 0.045)  # empieza el zoom
cue(open_at - 0.02, "pop", 0.05)  # se abre el vídeo
for k in range(6):  # teclea VIDEOS (teclado suave, mismo aparato)
    cue(type_at + k / 13, "click/hi75-soft", 0.045)
cue(tap_at, "tap", 0.08)  # pulsa Publicar

# limitador suave
peak = np.max(np.abs(mixbuf))
x = mixbuf / max(peak, 1e-9) * 0.95
thr = 0.6
over = np.abs(x) > thr
x[over] = np.sign(x[over]) * (thr + (1 - thr) * np.tanh((np.abs(x[over]) - thr) / (1 - thr)))
fade = int(0.35 * SR)
x[-fade:] *= np.linspace(1, 0, fade)

os.makedirs(os.path.join(ROOT, "public/mix"), exist_ok=True)
raw = os.path.join(ROOT, "public/mix/_raw.wav")
with wave.open(raw, "w") as w:
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((x * 32767 * 0.9).astype(np.int16).tobytes())

out = os.path.join(ROOT, f"public/mix/{TEMA}.wav")
if provisional:
    # sin voz: no se normaliza a -14 LUFS (subiría la música); se deja a un nivel parecido al que tendrá
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af", "volume=-6dB", "-ar", str(SR), "-ac", "2", out], check=True)
else:
    # ganancia FIJA hasta -14 LUFS + limitador de seguridad. El loudnorm de una pasada (el de la plantilla) es dinámico:
    # en los 5 s sin voz del clip de X subía la canción casi al nivel de la voz.
    def lufs(path):
        meas = subprocess.run(["ffmpeg", "-nostats", "-i", path, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
        return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", meas)[-1])

    gain = -14.0 - lufs(raw)
    for _ in range(4):
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af", f"volume={gain:.2f}dB,alimiter=limit=0.89:attack=2:release=60:level=false",
                        "-ar", str(SR), "-ac", "2", out], check=True)
        got = lufs(out)
        if abs(got + 14.0) < 0.25:
            break
        gain += -14.0 - got
    print(f"ganancia fija {gain:+.1f} dB → {got:.1f} LUFS")
    banco.guardar()
os.remove(raw)
print("ok", out, "PROVISIONAL (sin voz)" if provisional else "", f"duración {DURATION:.2f} s")
