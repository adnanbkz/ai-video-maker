"""Une las tomas TTS de un reel (una por bloque/frase) en UNA pista de voz sin huecos muertos (2026-11-22).

Sustituye a los scripts sueltos tipo tools/mal_audio.py / nsa_audio.py, que metían 0,3 s de hueco + 0,25 s de cola
entre bloques y solo acortaban pausas > 0,45 s medidas con Whisper: así salían las pausas de 0,6–1,2 s.

- Recorta el silencio de delante y detrás de cada toma por ENERGÍA (deja 30 ms delante, 60 ms detrás).
- Las une con un hueco fijo corto (--gap, 0,12 s por defecto).
- Pasa todo por pausas.py fix (cada silencio interno > --keep se queda en --keep, cortando por el centro).
- La última toma conserva su cola (0,4 s): el final nunca se corta.
- loudnorm -16 LUFS y termina con pausas.py check (falla si queda alguna pausa por encima del tope).

python3 -I tools/voz/unir_tomas.py public/voice/<tema>.wav voice_src/<tema>/b1.mp3 voice_src/<tema>/b2.mp3 ... [--gap 0.12] [--keep 0.16]
Después: transcribir public/voice/<tema>.wav con faster-whisper (regla 5) y pronunciar.py restaurar.
"""
import os, subprocess, sys
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import pausas  # noqa: E402

SR = pausas.SR
args = [a for a in sys.argv[1:]]
gap = keep = None
for name in ("--gap", "--keep"):
    if name in args:
        i = args.index(name); v = float(args[i + 1]); del args[i:i + 2]
        if name == "--gap": gap = v
        else: keep = v
gap = 0.12 if gap is None else gap
keep = 0.16 if keep is None else keep
out, tomas = args[0], args[1:]

partes = []
for k, t in enumerate(tomas):
    y = pausas.load(t)
    runs, _, dur, _, _ = pausas.silencios(y)
    a = runs[0][1] - 0.03 if runs and runs[0][0] <= 0.02 else 0.0
    ultima = k == len(tomas) - 1
    b = (runs[-1][0] + (0.40 if ultima else 0.06)) if runs and runs[-1][1] >= dur - 0.02 else dur
    clip = y[int(max(0, a) * SR):int(min(dur, b) * SR)].copy()
    f = int(0.008 * SR)
    clip[:f] *= np.linspace(0, 1, f); clip[-f:] *= np.linspace(1, 0, f)
    partes.append(clip)
    if not ultima:
        partes.append(np.zeros(int(gap * SR), np.float32))
y = np.concatenate(partes)
tmp = out + ".unido.wav"; tmp2 = out + ".fix.wav"
pcm = (np.clip(y, -1, 1) * 32767).astype(np.int16).tobytes()
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", "-", tmp], input=pcm, check=True)
subprocess.run([sys.executable, "-I", os.path.join(HERE, "pausas.py"), "fix", tmp, tmp2, "--keep", str(keep)], check=True)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp2, "-af", "loudnorm=I=-16:TP=-1.5", "-ar", str(SR), out], check=True)
os.remove(tmp); os.remove(tmp2)
r = subprocess.run([sys.executable, "-I", os.path.join(HERE, "pausas.py"), "check", out])
sys.exit(r.returncode)
