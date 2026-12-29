"""Recorta los silencios de la toma, recoloca los tiempos de cada palabra y mezcla con la música suave.
Uso, desde la raíz del repo:
  python3 snacksde-ia/herramientas/voz.py <tema> toma.mp3 palabras.json musica-suave.wav [--vel 1.05]
palabras.json: {"words": [{"text", "start", "end"}]}, lo que saca proyecto/tools/transcribe_local.py.
Escribe src/reels/<tema>/timing.json y public/<tema>/{voz,mezcla}.wav dentro de proyecto/.
Mezcla: música 18 dB por debajo de la voz, -14 LUFS, sin efectos de sonido."""
import argparse, json, re, subprocess, tempfile, wave
from pathlib import Path
import numpy as np

ap = argparse.ArgumentParser()
ap.add_argument("tema"); ap.add_argument("toma"); ap.add_argument("palabras"); ap.add_argument("musica")
ap.add_argument("--vel", type=float, default=1.0, help="acelera sin cambiar el tono (1.0 a 1.1)")
a = ap.parse_args()
if not 1.0 <= a.vel <= 1.1:
    ap.error("--vel va de 1.0 a 1.1: más rápido suena artificial")
P = Path(__file__).resolve().parents[2] / "proyecto"
SRC, PUB = P / "src/reels" / a.tema, P / "public" / a.tema
if not SRC.is_dir() or not PUB.is_dir():
    ap.error(f"no existe el reel {a.tema}: créalo antes con nuevo.sh")
SR = 48000


def leer(ruta, canales, filtro="anull", extra=()):
    r = subprocess.run(["ffmpeg", "-v", "error", *extra, "-i", str(ruta), "-af", filtro, "-ac", str(canales), "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.float32).reshape(-1, canales).copy()


# --- silencios: se queda como mucho 0,14 s en el gancho (4 primeros segundos) y 0,16 s después
ws = json.load(open(a.palabras, encoding="utf-8"))["words"]
x = leer(a.toma, 1, f"atempo={a.vel}" if a.vel > 1 else "anull")[:, 0]
h = SR // 100
n = len(x) // h
r = np.sqrt((x[: n * h].reshape(n, h) ** 2).mean(1) + 1e-12)
on = 20 * np.log10(r / r.max()) > -38
idx = np.where(on)[0]
keep = np.ones(n, bool)
ini, fin = max(0, idx[0] - 2), min(n, idx[-1] + 8)
keep[:ini] = False; keep[fin:] = False
i = ini
while i < fin:
    if on[i]:
        i += 1
        continue
    j = i
    while j < fin and not on[j]:
        j += 1
    largo, lim = j - i, 14 if i < 400 else 16
    if largo > lim + 2 and j < fin:
        c = i + int(lim * 0.6)
        keep[c : c + largo - lim] = False
    i = j
cum = np.concatenate([[0], np.cumsum(keep)])
nuevo = lambda s: round(float(np.interp(s / a.vel * 100, np.arange(n + 1), cum)) / 100, 3)
trozos, i, f = [], 0, SR * 4 // 1000
while i < n:
    if not keep[i]:
        i += 1
        continue
    j = i
    while j < n and keep[j]:
        j += 1
    s = x[i * h : j * h].copy()
    s[:f] *= np.linspace(0, 1, f); s[-f:] *= np.linspace(1, 0, f)
    trozos.append(s)
    i = j
y = np.concatenate(trozos)
y *= 0.9 / np.abs(y).max()
dur = round(len(y) / SR + 1.1, 2)  # ~1 s de aire después de la última palabra
words = [dict(w=w["text"], start=nuevo(w["start"]), end=nuevo(w["end"])) for w in ws if w.get("type", "word") == "word"]
(SRC / "timing.json").write_text(json.dumps(dict(duration=dur, words=words), ensure_ascii=False), encoding="utf-8")
with wave.open(str(PUB / "voz.wav"), "wb") as q:
    q.setnchannels(1); q.setsampwidth(2); q.setframerate(SR)
    q.writeframes((y * 32767).astype("<i2").tobytes())

# --- mezcla
vo = leer(PUB / "voz.wav", 2, "highpass=f=70,acompressor=threshold=-18dB:ratio=2.5:attack=5:release=80")
N = int(dur * SR)
mu = leer(a.musica, 2, extra=("-stream_loop", "-1", "-t", str(dur + 0.1)))[:N]
vr = np.sqrt((vo[np.abs(vo) > 0.01] ** 2).mean())
mu *= vr * 10 ** (-18 / 20) / np.sqrt((mu**2).mean())
e, s = int(0.4 * SR), int(1.2 * SR)
mu[:e] *= np.linspace(0, 1, e)[:, None]; mu[-s:] *= np.linspace(1, 0, s)[:, None]
m = min(len(mu), len(vo))
mu[:m] += vo[:m]


def ebu(ruta):
    log = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(ruta), "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    return float(re.findall(r"I:\s+(\S+) LUFS", log)[-1]), float(re.findall(r"Peak:\s+(\S+)", log)[-1])


with tempfile.TemporaryDirectory() as d:
    tmp = Path(d) / "m.wav"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "pcm_f32le", str(tmp)], input=mu.astype("<f4").tobytes(), check=True)
    g = -14 - ebu(tmp)[0]
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(tmp), "-af", f"volume={g}dB,alimiter=limit=0.76:attack=2:release=60:level=false", "-ar", str(SR), str(PUB / "mezcla.wav")], check=True)
lufs, pico = ebu(PUB / "mezcla.wav")
print(f"{dur} s · {lufs} LUFS · pico {pico} dB")
print(" ".join(f"{w['w']}|{w['start']}" for w in words))
