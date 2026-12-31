"""Redondea el rellano como lo haría una mirilla y lo mete en la puerta.

.venv/bin/python tools/reels/jefe-chatgpt/mirilla_lente.py <carpeta rellano fNNNNN.png|jpg> <carpeta puerta pNN.png> <carpeta de salida> [ancho=1080] [ext=png]
Los primeros N fotogramas te acercas a la puerta (acerca); el resto usa el último dibujo de la puerta. Salta los que ya están hechos (SALTA=1).
Solo numpy y ffmpeg. FOV = el de mirilla.py; ANG = grados desde el centro hasta el borde del círculo.
"""
import glob, os, subprocess, sys
import numpy as np

FOV, ANG = 112, 50
CX, CY, R = 540, 788, 501                                   # el agujero de la puerta en su sitio, en 1080 × 1920
N = 19                                                      # fotogramas que tardas en llegar


def acerca(i):
    """(x, z de la cámara, distancia / la final) en el fotograma i, en unidades de la puerta (1 = 1000 px). Lo leen mirilla.py y esto"""
    k = min(1.0, i / (N - 1)); k = 1 - (1 - k) ** 2.6
    return .16 * (1 - k), -.20 * (1 - k), 1 + 1.15 * (1 - k)


def agujero(i):
    """centro y radio del agujero en ese fotograma (px de 1080)"""
    x, z, d = acerca(i); return 540 - (540 - CX + 1000 * x) / d, 960 - ((960 - CY) - 1000 * z) / d, R / d


def lee(p, canales="rgb24"):
    w, h = map(int, subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "stream=width,height", "-of", "csv=p=0", p]).decode().strip().split(",")[:2])
    d = subprocess.check_output(["ffmpeg", "-v", "error", "-i", p, "-f", "rawvideo", "-pix_fmt", canales, "-"])
    return np.frombuffer(d, np.uint8).reshape(h, w, -1).astype(np.float32) / 255


def escribe(p, a):
    h, w = a.shape[:2]
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{w}x{h}", "-i", "-", "-frames:v", "1", "-q:v", "2", p], input=(np.clip(a, 0, 1) * 255 + .5).astype(np.uint8).tobytes(), check=True)


def toma(a, x, y):
    """muestreo bilineal"""
    h, w = a.shape[:2]
    x, y = np.clip(x, 0, w - 1.001), np.clip(y, 0, h - 1.001)
    i, j = x.astype(int), y.astype(int); u, v = (x - i)[..., None], (y - j)[..., None]
    return (a[j, i] * (1 - u) + a[j, i + 1] * u) * (1 - v) + (a[j + 1, i] * (1 - u) + a[j + 1, i + 1] * u) * v


def lente(a, ancho, R=R):
    """disco de lado 2R: el centro, hinchado; los bordes, apretados, algo oscuros y con un filo de color"""
    e = ancho / 1080; r = int(np.ceil(R * e)); n = 2 * r; ss = 2          # el doble y se reduce: bordes limpios
    g = (np.arange(n * ss) + .5) / (r * ss) - 1
    X, Y = np.meshgrid(g, g); d = np.hypot(X, Y)
    lado = a.shape[0]; foc = lado / 2 / np.tan(np.radians(FOV / 2))
    out = np.zeros((n * ss, n * ss, 3), np.float32)
    for c, k in ((0, 1.0035), (1, 1.0), (2, .9965)):
        q = np.clip(d * k, 0, 1)
        th = np.arcsin(q * np.sin(np.radians(ANG)))                    # el centro manda: es lo que hace grande la cara
        m = foc * np.tan(th) / np.maximum(d, 1e-6)
        out[..., c] = toma(a[..., c:c + 1], lado / 2 + X * m, lado / 2 + Y * m)[..., 0]
    s = np.clip((d - .80) / .20, 0, 1); s = s * s * (3 - 2 * s)
    out *= (1 - .80 * s)[..., None]
    br = np.exp(-(((X + .52) / .20) ** 2 + ((Y + .66) / .07) ** 2)) * .10   # un reflejo del cristal
    out += br[..., None]
    out *= (d <= 1.0)[..., None]
    return out.reshape(n, ss, n, ss, 3).mean((1, 3))


def compone(disco, puerta, CX=CX, CY=CY):
    h, w = puerta.shape[:2]; e = w / 1080; n = disco.shape[0]
    f = np.zeros((h, w, 3), np.float32); x, y = int(round(CX * e)) - n // 2, int(round(CY * e)) - n // 2
    f[y:y + n, max(0, x):x + n] = disco[:, max(0, -x):max(0, -x) + w - max(0, x)]
    al = puerta[..., 3:4]
    return f * (1 - al) + puerta[..., :3] * al


if __name__ == "__main__":
    ent, pu, sal = sys.argv[1:4]; ancho = int(sys.argv[4]) if len(sys.argv) > 4 else 1080; ext = sys.argv[5] if len(sys.argv) > 5 else "png"
    import json
    from concurrent.futures import ThreadPoolExecutor
    from functools import lru_cache
    J = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../src/reels/jefe-chatgpt/tiempos.json"))); F0 = round(J["t"]["mirilla"] * J["fps"])
    os.makedirs(sal, exist_ok=True); puerta = lru_cache(None)(lambda i: lee(os.path.join(pu, f"p{i:02d}.png"), "rgba"))

    def hace(p):
        f = int(os.path.basename(p)[1:6]); q = os.path.join(sal, f"f{f:05d}.{ext}")
        if os.environ.get("SALTA") and os.path.exists(q) and os.path.getsize(q) > 0: return
        i = min(N - 1, f - F0); x, y, r = agujero(i)
        luz = min(1.0, .25 + .75 * (i / (N - 1)) ** 1.2)          # al acercarte se aclara
        escribe(q, compone(lente(lee(p), ancho, r) * luz, puerta(i), x, y)); print("FRAME", f, flush=True)
    with ThreadPoolExecutor(3) as ex: list(ex.map(hace, sorted(glob.glob(os.path.join(ent, "f?????.png")) + glob.glob(os.path.join(ent, "f?????.jpg")))))
