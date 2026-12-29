"""Deja una canción en base suave: quita bombo, platillos y barridos. Necesita numpy y scipy.
Uso: python3 snacksde-ia/herramientas/musica_suave.py cancion.mp3 musica-suave.wav"""
import subprocess, sys
import numpy as np
from scipy.ndimage import median_filter, uniform_filter1d
from scipy.signal import butter, istft, sosfiltfilt, stft

ent, sal = sys.argv[1:3]
SR = 48000
a = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", ent, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2)
o = []
for c in range(2):  # separa lo armónico de lo percusivo y alisa la magnitud: colchón sin pulsos
    _, _, Z = stft(a[:, c], SR, nperseg=4096, noverlap=3072)
    M = uniform_filter1d(median_filter(np.abs(Z), (1, 61)), 25, axis=1)
    o.append(istft(M * np.exp(1j * np.angle(Z)), SR, nperseg=4096, noverlap=3072)[1])
y = sosfiltfilt(butter(3, [110, 2500], "band", fs=SR, output="sos"), np.stack(o, 1), axis=0)
y = y[int(0.7 * SR) : int(33 * SR)]  # sin el silencio inicial ni la cola
n = int(1.5 * SR); r = np.linspace(0, 1, n)[:, None]  # funde el final con el principio, para el bucle
y = np.concatenate([y[n:-n], y[-n:] * np.sqrt(1 - r) + y[:n] * np.sqrt(r)])
w = int(0.05 * SR); e = np.sqrt(np.convolve((y**2).mean(1), np.ones(w) / w, "same")) + 1e-6
W = int(1.5 * SR); E = np.convolve(e, np.ones(W) / W, "same")  # iguala el volumen que quede pulsando
y = y * np.clip(E / e, 0.4, 2.5)[:, None]
y = (y * 0.5 / np.abs(y).max()).astype("<f4")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", sal], input=y.tobytes(), check=True)
