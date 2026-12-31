"""Cinco fotogramas de enlace para que la mano no salte al pasar de «SIN LEER» a «PUBLICADO POR:».

Uso (desde proyecto/):  .venv/bin/python tools/reels/factura-aws-b/mano.py
El gesto (soltar el ratón y subir al teclado) está hecho en f1186-f1194 del original, pero con «MÁQUINAS ENCENDIDAS 0» en el portátil. Aquí se deja
todo igual y se cambia solo lo de dentro de la pantalla por lo del f1198, recolocado: la cámara sube unos píxeles. Las dos pantallas son verde oscuro,
así que la luz sobre el teclado y las manos ya es la buena. No toca el original. Escribe W/fotogramas-enlace/mano/fNNNNN.jpg
"""
import os, subprocess
import numpy as np

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../.."))
ORIG = os.path.abspath(os.path.join(ROOT, "../../2026-12-28_factura-aws/fotogramas-1080/dormitorio"))
SALE = os.path.abspath(os.path.join(ROOT, "../../2026-12-29_factura-aws-b/fotogramas-enlace/mano"))
BORDES = {1186: (269, 871, 6.5), 1188: (264, 866, 5.5), 1190: (259, 863, 5), 1192: (255, 860, 4), 1194: (254, 860, 3.5)}      # interior de la pantalla: arriba, abajo e izquierda (medidos)
F0, A0, B0 = 1198, 253, 861
JPG = ["-pix_fmt", "yuvj420p", "-q:v", "1", "-qmin", "1"]


def lee(f): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f"{ORIG}/f{f:05d}.jpg", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True, check=True).stdout, np.uint8).reshape(1920, 1080, 3).astype(np.float32)


os.makedirs(SALE, exist_ok=True); buena = lee(F0)
for f, (a, b, izq) in BORDES.items():
    im = lee(f); z = (B0 - A0) / (b - a); yy, xx = np.mgrid[a - 4 : b + 5, 0:1080].astype(np.float32)
    sy, sx = np.clip(A0 + (yy - a) * z, 0, 1918), np.clip(540 + (xx - 540) * z, 0, 1078)
    iy, ix = sy.astype(int), sx.astype(int); fy, fx = (sy - iy)[..., None], (sx - ix)[..., None]
    n = (buena[iy, ix] * (1 - fx) + buena[iy, ix + 1] * fx) * (1 - fy) + (buena[iy + 1, ix] * (1 - fx) + buena[iy + 1, ix + 1] * fx) * fy
    m = (np.clip(np.minimum(yy - a, b - yy) / 3 + 1, 0, 1) * np.clip(np.minimum(xx - izq, 1080 - izq - xx) / 3 + 1, 0, 1))[..., None]
    im[a - 4 : b + 5] = im[a - 4 : b + 5] * (1 - m) + n * m
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", "1080x1920", "-i", "-", *JPG, f"{SALE}/f{f:05d}.jpg"], input=np.clip(im + 0.5, 0, 255).astype(np.uint8).tobytes(), check=True)
print("listo:", SALE)
