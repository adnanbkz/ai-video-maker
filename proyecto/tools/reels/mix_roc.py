# /// script
# dependencies = ["numpy"]
# ///
"""Mezcla del vídeo ROC (2026-12-14): voz + efectos + música bajita → out/roc/audio.wav (-14 LUFS).

  uv run tools/reels/mix_roc.py

Los efectos salen de out/roc/sfx.json (exportado de RocVideo.tsx con sus anclas), así la mezcla y la imagen
usan exactamente los mismos tiempos. El vídeo se renderiza mudo y se junta con este audio al final.
"""
import json
import subprocess
from pathlib import Path

import numpy as np

SR = 48000
P = Path(__file__).resolve().parents[2]
MUSICA = 0.05  # ≈ -26 dB respecto a la voz (regla 2026-12-09, "más bajita")


def leer(f: Path) -> np.ndarray:
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(f), "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()


d = json.loads((P / "out/roc/sfx.json").read_text())
n = int(d["duration"] * SR) + SR
mix = np.zeros((n, 2), np.float32)

voz = leer(P / "public/roc/voz.wav")
mix[: len(voz)] += voz[:n]

cache: dict[str, np.ndarray] = {}
for s in d["sfx"]:
    a = cache.setdefault(s["f"], leer(P / f"public/roc/sfx/{s['f']}.wav"))
    i = int(s["t"] * SR)
    j = min(n, i + len(a))
    if 0 <= i < n:
        mix[i:j] += a[: j - i] * s["v"]

mus = leer(P / "public/music/i-can-do-anything-finale.mp3")
reps = int(np.ceil(n / len(mus)))
mus = np.tile(mus, (reps, 1))[:n] * MUSICA
fade = int(3 * SR)
mus[-fade:] *= np.linspace(1, 0, fade)[:, None]
mix += mus

tmp = P / "out/roc/audio_raw.wav"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", str(tmp)],
               input=mix.astype(np.float32).tobytes(), check=True)
# ganancia fija hasta -14 LUFS + limitador (sin loudnorm dinámico, que bombea la música en las pausas)
st = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(tmp), "-af", "ebur128", "-f", "null", "-"],
                    capture_output=True, text=True).stderr
lufs = float(st.rsplit("I:", 1)[1].split("LUFS")[0])
g = -14 - lufs
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(tmp), "-af", f"volume={g:.2f}dB,alimiter=limit=0.89:level=false",
                "-ar", str(SR), str(P / "out/roc/audio.wav")], check=True)
print(f"integrado {lufs:.1f} LUFS → ganancia {g:+.1f} dB → out/roc/audio.wav")
