"""Mezcla de sonido de movil-robado: voz + música + efectos + ambiente, todo anclado a tiempos.json. Herramientas y música de la temporada 1 (la de factura-aws),
copiadas de movil-robado; el gato, el sello, el ratón y la burbuja, de factura-aws-b; el ambiente de noche, de guardia-3am. Aquí son propios el enchufe contra la
madera, el «pop» con y sin mantita (el segundo explica el primero), el candado, los interruptores y el tirón de la manta.

Uso (desde proyecto/):   .venv/bin/python tools/reels/movil-robado/mezcla.py        (GUARDAR=1 en la versión final: apunta en el banco los sonidos usados)
Entrada: src/reels/movil-robado/tiempos.json, public/voice/movil-robado_narrador.wav
Salida:  public/mix/movil-robado.wav (44,1 kHz estéreo, -14 LUFS, pico real <= -1,5 dB) y W/audios/pistas/{voz,musica,efectos,ambiente}.wav + marcas.json
"""
import json, os, subprocess, sys, time, wave
import numpy as np

T0 = time.time()
AQUI = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(AQUI, "../../.."))
W = os.path.abspath(os.path.join(ROOT, "../../2026-12-29_movil-robado"))
SRC = os.path.join(ROOT, "src/reels/movil-robado")
PISTAS = os.path.join(W, "audios/pistas")
sys.path.insert(0, os.path.join(ROOT, "tools"))
import sfx_banco
from sfx_banco import Banco

SR = 44100
VOZ_LUFS = -16.0
MARGEN = 13.0                           # dB que la voz queda por encima de todo lo demás cuando habla
MINIMO = 9.0                            # y lo que no se perdona en ninguna frase
OBJETIVO, TECHO = -14.0, -1.8           # LUFS integrados y pico real (dBTP) de la mezcla
TOMAS = tuple(f"n{i}" for i in range(1, 11))

J = json.load(open(os.path.join(SRC, "tiempos.json"), encoding="utf-8"))
t, FPS = J["t"], J["fps"]
N = int(round(J["frames"] / FPS * SR))
F2 = 2 / FPS                            # dos fotogramas
banco = Banco("movil-robado", seed="movil-robado")
banco.usos = {k: [r for r in v if r != "movil-robado"] for k, v in banco.usos.items()}      # que repetir la mezcla no cambie de muestras por haberlas usado ella misma
rng = np.random.default_rng(1402)
MARCAS = []

# ───────────────────────── utilidades ─────────────────────────
def seg(d): return max(1, int(round(d * SR)))
def eje(d): return np.arange(seg(d)) / SR
def dB(x): return 10 ** (x / 20)
def mt(m): return 440.0 * 2 ** ((m - 69) / 12)      # nota MIDI -> Hz
def marca(s, que): MARCAS.append(dict(t=round(float(s), 4), f=round(float(s) * FPS, 2), que=que))


def nfft(n):
    p = 1 << int(np.ceil(np.log2(max(n, 64))))
    return next(p * k // 32 for k in (18, 20, 24, 27, 30, 32) if p * k // 32 >= n)


def bq(tipo, f0, q=0.7071, g=0.0):
    """biquad (RBJ): bajo, alto, banda, gira, campana, graves, agudos"""
    A, w0 = 10 ** (g / 40), 2 * np.pi * min(f0, SR * 0.49) / SR
    c, al = np.cos(w0), np.sin(w0) / (2 * q)
    if tipo == "bajo": b, a = [(1 - c) / 2, 1 - c, (1 - c) / 2], [1 + al, -2 * c, 1 - al]
    elif tipo == "alto": b, a = [(1 + c) / 2, -(1 + c), (1 + c) / 2], [1 + al, -2 * c, 1 - al]
    elif tipo == "banda": b, a = [al, 0, -al], [1 + al, -2 * c, 1 - al]
    elif tipo == "gira": b, a = [1 - al, -2 * c, 1 + al], [1 + al, -2 * c, 1 - al]      # solo cambia la fase
    elif tipo == "campana": b, a = [1 + al * A, -2 * c, 1 - al * A], [1 + al / A, -2 * c, 1 - al / A]
    else:
        s, r = (1 if tipo == "graves" else -1), 2 * np.sqrt(A) * al
        b = [A * ((A + 1) - s * (A - 1) * c + r), s * 2 * A * ((A - 1) - s * (A + 1) * c), A * ((A + 1) - s * (A - 1) * c - r)]
        a = [(A + 1) + s * (A - 1) * c + r, -s * 2 * ((A - 1) + s * (A + 1) * c), (A + 1) + s * (A - 1) * c - r]
    return b, a


_z, _H = {}, {}
def respuesta_f(m, filtros):
    k = (m, repr(filtros))
    if k in _H: return _H[k]
    if m not in _z: _z[m] = np.exp(-2j * np.pi * np.arange(m // 2 + 1) / m)
    z = _z[m]; num = den = 1.0
    for b, a in filtros: num, den = num * (b[0] + z * (b[1] + b[2] * z)), den * (a[0] + z * (a[1] + a[2] * z))
    if filtros == FK_: _H[k] = num / den                                                  # el de medir se usa cientos de veces
    return num / den


def filtra(x, *filtros):
    """filtro IIR causal, hecho por FFT (con hueco para que la cola no dé la vuelta)"""
    n = len(x)
    m = nfft(n + min(n, SR) + 4096)
    H = respuesta_f(m, filtros)
    return np.fft.irfft(np.fft.rfft(x.T, m) * H, m).T[:n]


def _filtros_k():
    K = np.tan(np.pi * 1681.974450955533 / SR); Q = 0.7071752369554196; Vh = 10 ** (3.999843853973347 / 20); Vb = Vh ** 0.4996667741545416
    d = 1 + K / Q + K * K
    e1 = ([(Vh + Vb * K / Q + K * K) / d, 2 * (K * K - Vh) / d, (Vh - Vb * K / Q + K * K) / d], [1, 2 * (K * K - 1) / d, (1 - K / Q + K * K) / d])
    K = np.tan(np.pi * 38.13547087602444 / SR); Q = 0.5003270373238773; d = 1 + K / Q + K * K
    return e1, ([1, -2, 1], [1, 2 * (K * K - 1) / d, (1 - K / Q + K * K) / d])


FK = _filtros_k(); FK_ = tuple(FK)


def potencia_k(x):
    """potencia instantánea ponderada K, sumada en los dos canales (mono = mismo sonido en ambos)"""
    y = filtra(x, *FK) ** 2
    return y * 2 if x.ndim == 1 else y.sum(1)


def media(p, d):
    """media móvil centrada de d segundos"""
    k = max(1, seg(d)); c = np.cumsum(np.concatenate([[0.0], p])); n = len(p); i = np.arange(n)
    return np.maximum(c[np.minimum(n, i + k - k // 2)] - c[np.maximum(0, i - k // 2)], 0) / k


def lufs(p): return -0.691 + 10 * np.log10(np.maximum(p, 1e-12))


def momento(x):
    p = potencia_k(np.concatenate([x, np.zeros((seg(0.4),) + x.shape[1:])]))
    k = seg(0.4); c = np.cumsum(np.concatenate([[0.0], p]))
    return float(lufs(np.max(c[k::441] - c[:-k:441][: len(c[k::441])]) / k))


def integrado(x):
    p = potencia_k(x); k, s = seg(0.4), seg(0.1); c = np.cumsum(np.concatenate([[0.0], p])); i = np.arange(0, len(p) - k, s)
    b = (c[i + k] - c[i]) / k
    b = b[lufs(b) > -70]
    return float(lufs(np.mean(b[lufs(b) > lufs(np.mean(b)) - 10])))


def fija(x, L, tope=0.42):
    """x con su momento más fuerte en L LUFS, sin que un clic muy corto pase de 'tope' de pico (los golpes piden más)"""
    x = x * dB(L - momento(x)); return x * min(1.0, tope / max(np.abs(x).max(), 1e-9))


def ataque(x):
    a = np.abs(x) if x.ndim == 1 else np.abs(x).max(1)
    return int(np.argmax(a > a.max() * 0.12))


def estereo(x, pan=0.0):
    if x.ndim == 2: return x
    a = (pan + 1) * np.pi / 4
    return np.stack([x * np.cos(a), x * np.sin(a)], 1) * np.sqrt(2)


def pon(p, s, x, L=None, pan=0.0, golpe=False, g=1.0, que=None, tope=0.42):
    """suma x en la pista p en el segundo s; golpe=True hace caer su ataque (no su silencio previo) en s"""
    if L is not None: x = fija(x, L, tope)
    i = int(round(s * SR)) - (ataque(x) if golpe else 0)
    x = bordes(estereo(x, pan), 0.0003, 0.003) * g                                        # nada empieza ni acaba de golpe: sin clics
    a = max(0, -i); n = min(len(x), len(p) - i)
    if n > a: p[i + a:i + n] += x[a:n]
    if que: marca(s, que)


def pista(d=None): return np.zeros((N if d is None else seg(d), 2))


def bordes(x, a=0.003, r=0.006):
    x = x.copy(); na, nr = min(seg(a), len(x)), min(seg(r), len(x))
    ra, rr = np.sin(np.linspace(0, np.pi / 2, na)) ** 2, np.cos(np.linspace(0, np.pi / 2, nr)) ** 2
    x[:na] *= ra if x.ndim == 1 else ra[:, None]; x[-nr:] *= rr if x.ndim == 1 else rr[:, None]
    return x


def calla(p, a, b, baja=0.003, sube=0.002):
    """silencio total en [a, b): baja justo ANTES de a y vuelve en b, sin clic"""
    i, j, nb, ns = int(round(a * SR)), min(N, int(round(b * SR))), seg(baja), seg(sube)
    if i > nb: p[i - nb:i] *= np.linspace(1, 0, nb)[:, None]
    p[max(0, i):j] = 0
    if sube and j + ns < N: p[j:j + ns] *= np.linspace(0, 1, ns)[:, None]


def curva(puntos):
    """automatización: [(segundo, dB), ...] -> ganancia por muestra de todo el reel"""
    s, v = zip(*puntos)
    return dB(np.interp(np.arange(N) / SR, s, v))[:, None]


def tono(x, r):
    """cambia el tono (y la duración) por remuestreo"""
    return np.interp(np.arange(0, len(x) - 1, r), np.arange(len(x)), x)


# ───────────────────────── fábrica de sonidos ─────────────────────────
def ruido(d, *filtros):
    x = rng.standard_normal(seg(d))
    return filtra(x, *filtros) if filtros else x


def barrido(d, fc, oct_=1.0):
    """ruido por el que pasa una banda de frecuencia fc(segundos) y ancho oct_ octavas"""
    n, L, H = seg(d), 1024, 256
    x = rng.standard_normal(n + 2 * L); k = 1 + (len(x) - L) // H
    w = np.hanning(L + 1)[:-1]; i0 = np.arange(k) * H
    F = np.fft.rfft(x[i0[:, None] + np.arange(L)] * w, axis=1)
    f = np.fft.rfftfreq(L, 1 / SR) + 20
    s = np.clip((i0 - L / 2) / SR, 0, d)
    M = np.exp(-0.5 * ((np.log2(f)[None] - np.log2(fc(s))[:, None]) / oct_) ** 2)
    M /= np.sqrt((M ** 2).mean(1, keepdims=True))
    Y = np.fft.irfft(F * M, axis=1) * w; y = np.zeros(len(x))
    for a, fila in zip(i0, Y): y[a:a + L] += fila
    return y[L:L + n] / 1.5


def modos(d, lista):
    """cuerpo que resuena: [(Hz, amplitud, segundos que dura)]"""
    s = eje(d)
    return sum(a * np.exp(-s / q) * np.sin(2 * np.pi * f * s + rng.uniform(0, 0.6)) for f, a, q in lista)


_nota = {}
def nota(m, d, fc0, fc1, tau, forma="sierra", Q=1.2, a=0.002, r=0.012, polos=4, desaf=0.0):
    """nota de sintetizador sustractivo hecha por armónicos: el filtro va de fc0 a fc1 con caída tau"""
    k = (m, round(d, 4), round(fc0 / 20), round(fc1 / 20), tau, forma, Q, a, r, polos, desaf)
    if k in _nota: return _nota[k]
    f = mt(m + desaf); s = eje(d + r).astype(np.float32)
    H = int(np.clip(min(11000, max(fc0, fc1) * 5) / f, 1, 44)); h = np.arange(1, H + 1, dtype=np.float32)
    if forma == "cuadrada": h = h[::2]
    fc = np.float32(fc1) + np.float32(fc0 - fc1) * np.exp(-s / np.float32(tau))[None]
    f = np.float32(f); x = (h * f)[:, None] / fc
    A = 1 / np.sqrt((1 - x * x) ** 2 + (x / Q) ** 2)
    if polos == 4: A = A / (1 + x * x)
    y = (A / h[:, None] * np.sin(np.float32(2 * np.pi) * f * h[:, None] * s)).sum(0)
    _nota[k] = bordes(y.astype(float), a, r)
    return _nota[k]


def acorde(ms, d, fc, a=0.3, r=0.3, arm=14, voces=(-0.09, 0.0, 0.08)):
    """colchón de sierras desafinadas, abierto en estéreo; fc = Hz del filtro (número o función de s en [0,1])"""
    s = eje(d); u = s / d; y = np.zeros((len(s), 2)); ix = np.arange(len(s)); F = fc(u) if callable(fc) else np.full(len(s), float(fc))
    for i, m in enumerate(ms):
        for j, c in enumerate(voces):
            f = mt(m + c); v = np.zeros(len(s)); giro = np.exp(2j * np.pi * f * s); z = np.ones(len(s), complex)
            for h in range(1, arm + 1):
                if h * f > 7000: break
                z *= giro; v += (z * np.exp(1j * rng.uniform(0, 6.28))).imag * np.interp(ix, ix[::256], (1 / h / (1 + (h * f / F[::256]) ** 4) ** 0.75))
            y += estereo(v, (j - 1) * 0.75)
    return bordes(y / len(ms), a, r)


def pulsada(m, d=0.9, brillo=1.0, sorda=1.0, desliza=0.0):
    """contrabajo pellizcado; desliza = semitonos desde los que llega resbalando"""
    s = eje(d); f = mt(m + desliza * np.exp(-s / 0.045)); fase = 2 * np.pi * np.cumsum(f) / SR; y = np.zeros(len(s))
    for h in range(1, 15):
        y += np.sin(fase * h * np.sqrt(1 + 0.00025 * h * h)) * h ** -(1.15 / brillo) * np.exp(-s * (1.7 + 1.5 * h) * sorda)
    dedo = ruido(0.02, bq("banda", 900, 1.0)) * np.exp(-eje(0.02) / 0.005)
    y[: len(dedo)] += dedo * 0.5
    return bordes(np.tanh(y * 0.9), 0.0015, 0.05)


def bombo(f0=48, golpe=110, d=0.32, cae=0.13, clic=0.25):
    s = eje(d); fase = 2 * np.pi * (f0 * s + golpe * 0.024 * (1 - np.exp(-s / 0.024)))
    y = np.tanh(np.sin(fase) * np.exp(-s / cae) * 1.7)
    c = ruido(0.008, bq("banda", 2200, 0.8)) * np.exp(-eje(0.008) / 0.002); y[: len(c)] += c * clic
    return bordes(y, 0.0008, 0.03)


def charles(d=0.05, cae=0.014, f=7500): return bordes(ruido(d, bq("alto", f, 0.8), bq("alto", f * 0.8)) * np.exp(-eje(d) / cae), 0.0008, 0.01)


def palmada(cae=0.09):
    y = np.zeros(seg(0.4)); c = ruido(0.4, bq("banda", 1500, 0.9), bq("alto", 500))
    for d, g in ((0, 0.6), (0.011, 0.7), (0.023, 1.0)):
        i = seg(d) - 1; s = eje(0.4)[: len(y) - i]; y[i:] += g * c[: len(y) - i] * np.exp(-s / (0.006 if d < 0.02 else cae))
    return bordes(y, 0.0008, 0.05)


def chasquido():
    """chasquido de dedos: chispazo seco con cuerpo de la palma"""
    s = eje(0.11); e = np.exp(-s / 0.0085)
    y = ruido(0.11, bq("banda", 2350, 2.2)) * e * 1.6 + ruido(0.11, bq("banda", 1250, 3.0)) * np.exp(-s / 0.013) * 0.8 + ruido(0.11, bq("alto", 4500)) * np.exp(-s / 0.003) * 0.22
    return bordes(y + 0.5 * modos(0.11, [(1130, 1, 0.011), (2280, 0.8, 0.008)]), 0.0006, 0.02)


def tela(d, f=1300, grano=26, forma=lambda u: np.sin(np.pi * u) ** 0.7):
    """roce de tela: ruido con granos irregulares"""
    n = seg(d); k = max(4, int(d * grano)); e = np.interp(np.linspace(0, k, n), np.arange(k + 1), rng.uniform(0.12, 1, k + 1) ** 1.6)
    y = ruido(d, bq("banda", f, 0.45), bq("bajo", f * 3.2)) * e
    fino = np.interp(np.linspace(0, k * 7, n), np.arange(k * 7 + 1), rng.uniform(0, 1, k * 7 + 1) ** 3)
    return bordes((y + ruido(d, bq("banda", f * 2.6, 0.6)) * fino * 0.5) * forma(np.linspace(0, 1, n)), 0.01, 0.03)


def motor(d, f=168, traqueteo=1.0, sobre_madera=True):
    """vibración de móvil: masa que gira y, sobre madera, golpecitos irregulares del canto"""
    s = eje(d); giro = np.minimum(1, s / 0.045) * np.minimum(1, (d - s) / 0.05).clip(0)
    ph = 2 * np.pi * np.cumsum(f * (0.86 + 0.14 * giro) * (1 + 0.006 * np.sin(2 * np.pi * 9 * s))) / SR
    y = sum(np.sin(ph * h + h) * g for h, g in ((1, 1.0), (2, 0.55), (3, 0.42), (4, 0.22), (5, 0.14))) * giro
    if traqueteo:
        tr = np.zeros(len(s)); cruces = np.where(np.diff(np.floor(ph / (2 * np.pi) * 0.5)) > 0)[0]
        for c in cruces:
            if c + 10 < len(tr): tr[min(len(tr) - 1, c + rng.integers(0, 60))] = rng.uniform(0.2, 1) ** 1.5 * giro[c]
        cuerpo = modos(0.05, [(310, 1, 0.012), (560, 0.8, 0.009), (930, 0.7, 0.006), (1750, 0.45, 0.004), (3100, 0.25, 0.002)] if sobre_madera else [(240, 1, 0.012), (420, 0.3, 0.006)])
        m = nfft(len(tr) + len(cuerpo)); y = y * 0.5 + 1.5 * traqueteo * np.fft.irfft(np.fft.rfft(tr, m) * np.fft.rfft(cuerpo, m), m)[: len(tr)]
    return bordes(y, 0.004, 0.012)


def chirrido(d, f, asp=48, forma=None):
    """roce que se agarra y suelta (bisagra, silla): f(u) en Hz con aspereza a saltos"""
    s = eje(d); u = s / d; ph = 2 * np.pi * np.cumsum(f(u) * (1 + 0.012 * np.interp(s * 90, np.arange(int(d * 90) + 2), rng.standard_normal(int(d * 90) + 2)))) / SR
    y = sum(np.sin(ph * h) / h ** 1.1 for h in range(1, 7))
    sal = (0.5 + 0.5 * np.sin(2 * np.pi * asp * s + 2.2 * np.sin(2 * np.pi * 7 * s))) ** 2.2
    return bordes(y * (0.2 + 0.8 * sal) * (forma(u) if forma else np.sin(np.pi * u) ** 0.6), 0.004, 0.02)


def sala(rt, d, pre=0.0, corte=6000, sem=1):
    """respuesta de una sala: cola de ruido estéreo que se apaga antes en agudos. Energía 1"""
    g = np.random.default_rng(sem); s = eje(d); y = np.zeros((len(s), 2))
    for c in range(2):
        r = g.standard_normal(len(s))
        y[:, c] = filtra(r, bq("bajo", 900)) * np.exp(-6.9 * s / rt) * 1.6 + filtra(r, bq("alto", 900), bq("bajo", corte)) * np.exp(-6.9 * s / (rt * 0.6))
    y = np.concatenate([np.zeros((seg(pre) if pre else 0, 2)), bordes(filtra(y, bq("alto", 140)), 0.002, d * 0.3)])
    return y / np.sqrt((y ** 2).sum(0, keepdims=True))


def con_sala(x, r, humedo):
    """x seco + reverberación (humedo en dB). Devuelve el mismo largo"""
    x = estereo(x).copy(); hay = np.flatnonzero(np.abs(x).max(1) > 1e-9)
    if not len(hay): return x
    a, b = hay[0], min(len(x), hay[-1] + 1 + len(r)); q = x[a:b]; m = nfft(len(q) + len(r))
    x[a:b] += dB(humedo) * np.fft.irfft(np.fft.rfft(q.T, m) * np.fft.rfft(r.T, m), m).T[: len(q)]
    return x


def cola(x, d): return np.concatenate([x, np.zeros((seg(d),) + x.shape[1:])])


def eco(x, d, veces=4, g=0.45):
    """eco que rebota de lado a lado"""
    y = x.copy()
    for k in range(1, veces + 1):
        i = seg(d * k)
        if i < len(x): y[i:] += estereo(x[: len(x) - i].mean(1), 0.8 * (-1) ** k) * g ** k
    return y


DORMITORIO, CUARTO, NAVE = sala(0.34, 0.42, 0.005, 5400, 21), sala(0.5, 0.6, 0.008, 6500, 25), sala(2.3, 2.5, 0.018, 4200, 27)
PLACA = sala(0.9, 1.1, 0.010, 7600, 29)

# ───────────────────────── datos del reel ─────────────────────────
_ten = np.array(J["tension"], float)
def tension(s): return float(np.interp(s, _ten[:, 0], _ten[:, 1]))
ENTRAN = [t["suelta"], t["nota"], t["clave"]]                                              # en la música entra una cuerda más con cada susto: se cae el cable, la nota, «contraseñas»
def palabra(toma, w): return next(p["s"] for p in J["palabras"] if p["toma"] == toma and p["w"].strip("¡!,.:…").lower() == w)
def palabra_fin(toma, w): return next(p["e"] for p in J["palabras"] if p["toma"] == toma and p["w"].strip("¡!,.:…").lower() == w)
def tono_de(s): return 0 if s < t["crono"] - 1e-3 else min(int((s - t["crono"] + 1e-3) / 1.0), 4)      # la música sube medio tono por segundo en la cuenta atrás


# ───────────────────────── VOZ ─────────────────────────
def lee_voz(nombre):
    with wave.open(os.path.join(ROOT, f"public/voice/movil-robado_{nombre}.wav")) as w:
        assert w.getframerate() == SR and w.getsampwidth() == 2
        x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float).reshape(-1, w.getnchannels()).mean(1) / 32768
    return np.concatenate([x, np.zeros(max(0, N - len(x)))])[:N]


def iguala(y, fuerza=0.6, tope=7.0):
    """la mano en el fader: acerca cada palabra al nivel de la frase (Ricky susurra unas palabras y dice otras: 10 dB de diferencia)"""
    k = 441; p = potencia_k(y); L = lufs(media(p, 0.22))[::k]; suena = L > np.percentile(L, 90) - 22
    if not suena.any(): return y
    meta = np.percentile(L[suena], 65); g = np.where(suena, np.clip((meta - L) * fuerza, -tope, tope), np.nan)
    i = np.arange(len(g)); g = np.interp(i, i[suena], g[suena]); v = np.hanning(17); v /= v.sum()
    g = np.convolve(np.pad(g, 8, "edge"), v, "valid")
    return y * dB(np.interp(np.arange(len(y)), i * k, g))


def quita_eses(y, umbral=-9.0, tope=7.0):
    """baja solo los agudos (>4,8 kHz) y solo cuando se comen a la voz: los susurros traen mucha ese"""
    bajo = filtra(y, bq("bajo", 4800, 0.54), bq("bajo", 4800, 1.31)); alto = y - bajo
    e = lambda x: 10 * np.log10(media(x ** 2, 0.012) + 1e-9)
    red = np.clip((e(alto) - e(bajo)) - umbral, 0, tope); v = np.hanning(221); v /= v.sum()
    return bajo + alto * dB(-np.convolve(np.pad(red, 110, "edge"), v, "valid"))


def comprime(x, umbral=-24.0, ratio=2.6, codo=8.0, ataque_=0.006, suelta=0.11):
    """compresor suave por bloques de 1 ms"""
    k = 44; n = len(x) // k + 1; e = np.zeros(n * k); e[: len(x)] = x ** 2
    niv = 10 * np.log10(np.convolve(e.reshape(n, k).mean(1), np.ones(10) / 10, "same") + 1e-10); sobra = niv - umbral
    red = np.where(sobra <= -codo / 2, 0, np.where(sobra >= codo / 2, sobra, (sobra + codo / 2) ** 2 / (2 * codo))) * (1 - 1 / ratio)
    ca, cs, g, y = np.exp(-0.001 / ataque_), np.exp(-0.001 / suelta), 0.0, np.zeros(n)
    for i, v in enumerate(red):
        c = ca if v > g else cs; g = c * g + (1 - c) * v; y[i] = g
    return x * dB(-np.interp(np.arange(len(x)), (np.arange(n) + 0.5) * k, y))


def doma(y, u=0.34):
    """redondea los picos de la voz (tanh a partir de u) para que el limitador final no tenga que morderla"""
    y = y * dB(-18) / np.sqrt(np.mean(y[np.abs(y) > 0.02] ** 2)); a = np.abs(y)
    return np.where(a > u, np.sign(y) * (u + 0.3 * np.tanh((a - u) / 0.3)), y)


SUSURRO = ("n1", "n2", "n3", "n8", "n9", "n10")


def hace_voz():
    v = pista(); x = lee_voz("narrador")
    for k in TOMAS:
        a, b = max(0, seg(max(1e-5, t[f"{k}_s"] - 0.10))), min(N, seg(t[f"{k}_e"] + 0.10))   # con sus respiraciones
        y = bordes(x[a:b], 0.01, 0.03)
        if np.abs(y).max() < 1e-4: print("AVISO: toma vacía", k); continue
        fs = [bq("alto", 85, 0.54), bq("alto", 85, 1.31)]                    # paso alto: fuera los soplidos en el micro
        fs += [bq("gira", 180, 0.7), bq("gira", 420, 0.7)]                   # iguala picos de arriba y abajo: menos limitador
        fs += [bq("campana", 3000, 0.8, 1.8)]
        y = filtra(cola(y, 0.05), *fs); y = y / np.sqrt(np.mean(y[np.abs(y) > 0.02] ** 2)) * dB(-18)
        y = iguala(y)
        if k in SUSURRO: y = quita_eses(y)
        y = comprime(y); y = doma(y); L = integrado(estereo(y)) if len(y) > SR * 0.6 else momento(y)
        pon(v, a / SR, estereo(y) * dB(VOZ_LUFS - L))
    return v


# ───────────────────────── EFECTOS ─────────────────────────
def corta(x, d=None):
    """muestra del banco desde su ataque, a pico 1"""
    x = x[max(0, ataque(x) - 12):]; x = x if d is None else x[: seg(d)]
    return bordes(x, 0.0004, min(0.03, len(x) / SR / 3)) / np.abs(x).max()


def junta(d, *capas):
    """suma capas mono (sonido, volumen, retraso) en d segundos"""
    y = np.zeros(seg(d))
    for x, g, *a in capas:
        i = seg(a[0]) if a and a[0] else 0; n = min(len(x), len(y) - i)
        if n > 0: y[i:i + n] += x[:n] * g
    return y


def pegada(d, cae, f=700, metal=0.0):
    """la parte de un golpe que se oye en el altavoz de un móvil: 300-2500 Hz, sucia y corta"""
    s = eje(d); y = ruido(d, bq("banda", f, 0.45), bq("bajo", f * 5)); y = y / np.abs(y).max() * np.exp(-s / cae)
    y += 0.8 * np.exp(-s / (cae * 0.8)) * sum(np.sin(2 * np.pi * h * (150 * s - 6 * np.exp(-s / 0.03))) / h ** 0.6 for h in range(2, 9)) / 3
    if metal: y += metal * modos(d, [(412, 1, cae * 2.2), (689, 0.8, cae * 1.8), (1103, 0.6, cae * 1.4), (1710, 0.4, cae)])
    return bordes(np.tanh(y * 1.8), 0.0004, 0.02)


def campanita(m, d=1.0, dura=0.42):
    """lámina de metal golpeada con baqueta blanda"""
    s = eje(d); f = mt(m); q = dura * (880 / f) ** 0.4
    y = np.sin(2 * np.pi * f * s) * np.exp(-s / q) + 0.30 * np.sin(2 * np.pi * f * 2.003 * s) * np.exp(-s / (q * 0.45)) + 0.22 * np.sin(2 * np.pi * f * 2.756 * s) * np.exp(-s / (q * 0.24)) + 0.10 * np.sin(2 * np.pi * f * 5.404 * s) * np.exp(-s / (q * 0.09))
    c = ruido(0.006, bq("banda", 3200, 0.7)) * np.exp(-eje(0.006) / 0.0012); y[: len(c)] += c * 0.30
    return bordes(y, 0.0006, 0.1)


def metronomo(alto=True):
    """tic de la cuenta atrás: cajita de madera"""
    r = 1.0 if alto else 0.8; y = modos(0.10, [(1420 * r, 1, 0.012), (2380 * r, 0.55, 0.008), (3900 * r, 0.3, 0.005), (640 * r, 0.6, 0.010)])
    return bordes(junta(0.10, (y, 1.0), (corta(tono(banco.get("stamp/stamp_013"), 1.5 * r), 0.05), 0.5)), 0.0003, 0.02)


def deslizar(d=0.23):
    """la yema del pulgar pasa pantalla: roce de cristal y el tope blando"""
    s = np.linspace(0, 1, seg(d)); y = barrido(d, lambda q: 900 + 2600 * np.clip(q / d, 0, 1) ** 0.8, 0.8) * np.sin(np.pi * s ** 0.8) ** 1.4
    return bordes(y, 0.01, 0.03)


LA, MI = 81, 88                                                            # la5 y mi6: la firma de la temporada; aquí, dos octavas de madera más abajo


def madera(m, d=0.55):
    """taco de madera afinado: el aviso de los mensajes. Seco, sin cola de campana"""
    f = mt(m); y = modos(d, [(f, 1, 0.085), (f * 2.76, 0.32, 0.030), (f * 5.40, 0.12, 0.012), (f * 0.5, 0.25, 0.060)])
    c = ruido(0.008, bq("banda", 1900, 0.8)) * np.exp(-eje(0.008) / 0.0016); y[: len(c)] += c * 0.45
    return bordes(y, 0.0006, 0.05)


def aire(d, f0, f1, pico=0.5, oct_=0.85):
    """algo que pasa: ruido que sube y baja de tono"""
    u = np.linspace(0, 1, seg(d)); y = np.stack([barrido(d, lambda q: f0 + (f1 - f0) * np.sin(np.pi * np.clip(q / d, 0, 1)) ** 2, oct_) for _ in range(2)], 1)
    return bordes(y * np.where(u < pico, (u / pico) ** 2.0, ((1 - u) / (1 - pico)) ** 1.8)[:, None], 0.008, 0.03)


def yema(f=1.0):
    """la yema del dedo en plástico o cristal"""
    return junta(0.14, (corta(tono(banco.get("tap/tap_012"), 0.85 * f), 0.10), 1.0), (corta(tono(banco.get("toggle/low-thumps"), 1.1 * f), 0.08), 0.8), (modos(0.05, [(260 * f, 1, 0.010), (540 * f, 0.4, 0.006)]), 0.6))


def burbuja(m):
    """entra un comentario"""
    s = eje(0.13); f = mt(m) * (0.72 + 0.28 * (1 - np.exp(-s / 0.012))); y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-s / 0.028) + 0.2 * np.sin(4 * np.pi * np.cumsum(f) / SR) * np.exp(-s / 0.012)
    return bordes(junta(0.13, (y, 1.0), (corta(banco.get("pop/pop_006"), 0.03), 0.3)), 0.001, 0.03)


def clic_raton():
    """botón del ratón táctil: baja y sube"""
    a, b = corta(tono(banco.get("click/raddy-low"), 0.92), 0.05), corta(tono(banco.get("click/raddy-low"), 1.12), 0.04)
    return bordes(junta(0.16, (a, 1.0), (modos(0.04, [(230, 1, 0.010), (480, 0.6, 0.007)]), 0.5), (b, 0.40, 0.085)), 0.0004, 0.02)


def sello():
    """sello de goma: la almohadilla, la mesa y el papel que se despega"""
    y = junta(0.32, (corta(tono(banco.get("stamp/stamp_016"), 1.05), 0.14), 1.0), (corta(tono(banco.get("stamp/stamp_014"), 0.8), 0.12), 0.6), (pegada(0.09, 0.016, 620), 0.35), (corta(banco.get("swipe/swipe_013"), 0.08), 0.10, 0.10))
    return bordes(y, 0.0005, 0.05)


def ronroneo(d):
    """gato que pasa: 26 golpecitos por segundo, coge aire y lo suelta, sin prisa ninguna"""
    s = eje(d); f = 25.5 + 1.2 * np.sin(2 * np.pi * 0.9 * s); ph = np.cumsum(f) / SR; aire = 0.5 + 0.5 * np.sin(2 * np.pi * 0.85 * s - 0.4)
    pulso = np.exp(-((ph % 1) / 0.20)) * (ph % 1 < 0.95)
    y = filtra(ruido(d), bq("banda", 260, 0.6), bq("bajo", 1500)) * 1.3 + 0.55 * filtra(ruido(d), bq("banda", 780, 0.7), bq("bajo", 2600)) * (0.4 + 0.6 * aire)
    y = y * (0.12 + pulso) * (0.55 + 0.45 * aire) + 0.25 * np.sin(2 * np.pi * 4 * ph * 1.0) * pulso
    return y


def enchufe(fuerte=1.0, r=1.0):
    """el conector del cargador contra la madera: seco, pequeño y hueco"""
    y = modos(0.22, [(480 * r, 1, 0.020), (905 * r, 0.8, 0.014), (1640 * r, 0.6, 0.008), (3150 * r, 0.35, 0.004), (210 * r, 0.7 * fuerte, 0.030)])
    c = ruido(0.010, bq("banda", 2100 * r, 0.6)) * np.exp(-eje(0.010) / 0.0018); y[: len(c)] += c * 0.9
    return bordes(junta(0.24, (np.tanh(y), 1.0), (corta(tono(banco.get("tap/tap_008"), 0.8 * r), 0.06), 0.5)), 0.0004, 0.04)


def me_gusta(tapado):
    """el «pop» del corazón: el mismo dos veces. Bajo la mantita no se le oyen más que los graves"""
    y = junta(0.42, (burbuja(83), 1.0), (burbuja(90), 0.8, 0.075), (madera(MI - 12, 0.3), 0.35, 0.075))
    return filtra(y, bq("bajo", 520, 0.7), bq("bajo", 900, 0.7), bq("campana", 260, 1.0, 5)) if tapado else filtra(y, bq("alto", 180), bq("campana", 2100, 0.9, 2))


def candado():
    """pestillo que entra y cierra"""
    return bordes(junta(0.34, (corta(tono(banco.get("toggle/lock-closed"), 0.92), 0.22), 1.0), (corta(tono(banco.get("toggle/camera-latch"), 0.75), 0.12), 0.7, 0.055), (modos(0.10, [(330, 1, 0.022), (1240, 0.6, 0.014), (2650, 0.35, 0.010)]), 0.6, 0.055)), 0.0004, 0.05)


def interruptor(r=1.0):
    """interruptor de los ajustes: clic gordo y una nota corta de madera"""
    return bordes(junta(0.36, (corta(tono(banco.get("toggle/low-thumps"), 1.25 * r), 0.09), 1.0), (corta(tono(banco.get("click/halo-soft"), 1.1 * r), 0.05), 0.8), (madera(LA - 12 + (7 if r > 1 else 0), 0.3), 0.55, 0.02)), 0.0004, 0.04)


def tiron():
    """la mantita de un golpe: aire, punto que roza y el latigazo del borde"""
    d = 0.46; u = np.linspace(0, 1, seg(d)); y = aire(d, 260, 2400, 0.55, 1.0) * 0.9 + estereo(tela(d, 1200, 44, lambda u: np.sin(np.pi * u ** 0.8) ** 0.8), 0.25) * 0.9
    z = estereo(junta(0.16, (pegada(0.12, 0.026, 520), 0.8), (tela(0.14, 2000, 60, lambda u: (1 - u) ** 2), 0.7)), 0.4) * 0.5; i = seg(0.30); y[i:i + len(z)] += z[: len(y) - i]
    return bordes(y, 0.006, 0.05)


def hace_efectos():
    """devuelve {pista: (sonido, dB que la voz le saca)}: lo que cuenta la historia (los dos «pop», la vibración) puede asomar algo más que el resto"""
    dorm, seco, historia, tics, grave, golpes = (pista() for _ in range(6))
    F = 1 / FPS
    # 1 · el enchufe contra la madera y el balanceo
    pon(golpes, 0.03, enchufe(1.0), -19.0, 0.15, True, que="el enchufe, toc", tope=0.8); pon(golpes, 0.17, enchufe(0.6, 1.07), -23.0, 0.2, True, que="toc", tope=0.8)
    for i in range(4):
        a = 0.40 + i * 0.58
        if a < t["suelta"] - 0.2: pon(dorm, a, aire(0.36, 300, 900, 0.5, 0.7), -39, (-0.25, 0.25)[i % 2], que="se balancea" if i == 0 else None)
    pon(dorm, t["banco"], junta(0.7, (campanita(88, 0.7, 0.30), 0.8), (campanita(95, 0.5, 0.18), 0.5, 0.06), (calderilla(0.10, 7), 0.8, 0.02)), -25.5, 0.05, True, que="la hucha: una moneda")
    # 2 · se cae el cable y giras
    s_ = t["suelta"]; cae = s_ + 0.03 + 0.29
    pon(dorm, s_ - 0.02, junta(0.16, (corta(tono(banco.get("click/halo-soft"), 0.8), 0.05), 1.0), (tela(0.12, 1800, 40), 0.6)), -28, 0.1, que="se te escapa")
    for i in range(7): pon(dorm, s_ + 0.02 + 0.035 * i, madera(88 + (0, 4, 7, 12, 9, 16, 19)[i], 0.16), -33 - 0.5 * i, (-0.4, 0.3, -0.1, 0.5, -0.5, 0.2, 0.4)[i], que="la silueta salta en trozos" if i == 0 else None)
    pon(golpes, cae, enchufe(1.2, 0.9), -20.5, 0.35, True, que="el enchufe cae en la mesita", tope=0.8); pon(golpes, cae + 0.20, enchufe(0.5, 1.1), -27, 0.4, True); pon(dorm, cae + 0.04, tela(0.28, 900, 30), -32, 0.4)
    pon(dorm, s_ + 0.10, aire(0.80, 240, 1500, 0.45, 0.9), -27, -0.1, que="giras la cabeza"); pon(dorm, s_ + 0.15, tela(0.6, 800, 16), -31, -0.2, que="el edredón")
    # 3 · la tapa del portátil
    a, b = t["agarra"], t["nota"]; d = b - a
    pon(dorm, a - 0.03, yema(0.9), -30, -0.2, True, que="las yemas en la tapa")
    y = junta(d + 0.05, (chirrido(d, lambda u: 130 + 60 * u, 30, lambda u: np.sin(np.pi * u) ** 0.8), 0.7), (ruido(d, bq("banda", 520, 0.6), bq("bajo", 1500)) * np.sin(np.linspace(0, np.pi, seg(d))) ** 0.7, 0.5))
    pon(dorm, a, y, -28, que="la tapa del ThinkPad"); pon(dorm, b, corta(tono(banco.get("toggle/low-thumps"), 0.85), 0.08), -29, 0, True, que="tope de la tapa")
    pon(seco, b - 0.02, con_sala(estereo(cola(campanita(LA - 12, 0.6, 0.22), 0.2)), PLACA, -12), -31, 0, True, que="se enciende la nota")
    # 4 · opciones y cuenta atrás
    entra = [t["opciones"]] + [t["opciones"] + 0.12 + i * 0.1 for i in range(4)]           # mismo reparto que Opciones.tsx
    for i in range(5):
        x = junta(0.22, (corta(tono(banco.get(("stamp/stamp_015", "stamp/stamp_011")[i % 2]), 0.95 + 0.06 * i), 0.18), 1.0), (bombo(74 + 6 * i, 80, 0.2, 0.05, 0.3), 0.7))
        pon(dorm, entra[i], x, -23.5 + (1.5 if i == 0 else 0), (0, -0.25, 0.25, -0.25, 0.25)[i], True, que=("entra la pregunta", "opción A", "opción B", "opción C", "opción D")[i])
    n = int(round(t["respuesta"] - t["crono"])); paso = (t["respuesta"] - t["crono"]) / n; reloj = pista()
    for k in range(n):                                                                       # tictac de cocina; el último segundo, a tres
        for i in range(3 if k == n - 1 else 2): pon(reloj, t["crono"] + (k + i / (3 if k == n - 1 else 2)) * paso, metronomo(i == 0), -22.0 + 3.5 * k / n - (4 if i else 0), 0.0, True, que=f"tic de la cuenta atrás ({n - k})" if i == 0 else None)
    tics += con_sala(reloj, PLACA, -19)
    for a, letra in J["duda"]:
        if a > t["crono"] + 0.01: pon(dorm, a, corta(tono(banco.get("click/halo-soft"), 1.15), 0.05), -31, {"A": -0.3, "B": -0.1, "C": 0.1, "D": 0.3}[letra], True, que=f"el cursor duda: {letra}")
    pon(historia, t["gusta"] + 0.10, me_gusta(True), -17.5, 0.55, True, que="POP ahogado, bajo la mantita", tope=0.9); pon(dorm, t["gusta"] + 0.30, tela(0.30, 700, 14), -31, 0.6, que="un coletazo")
    # 5 · la respuesta: la música se corta y queda una sola nota, limpia
    y = junta(1.3, (campanita(MI - 12, 1.3, 0.5), 0.8), (madera(MI - 12), 0.8), (campanita(MI - 5, 1.0, 0.3), 0.3, 0.004)); pon(seco, t["respuesta"], con_sala(estereo(cola(y, 0.3)), PLACA, -12), -19.5, que="respuesta: C en verde", tope=0.7)
    pon(dorm, t["respuesta"] + 0.02, tela(0.30, 1500, 24), -31, -0.1, que="las manos se apartan")
    pon(golpes, t["linea"], con_sala(cola(sello(), 0.2), DORMITORIO, -15), -19.5, -0.1, True, que="sello: «Eso, después»", tope=0.8)
    for lado, a0 in ((-1, 0.15), (1, 0.70)):                                                 # los mismos golpes que p_aparta en dormitorio.py
        for v in (0, 1):
            for i in range(4): pon(dorm, t["linea"] + a0 + v * 0.42 + 0.075 * (3 - i) + 0.12, yema(1.15 - 0.05 * i), -34 + i % 2, 0.35 * lado, True, que="tamborileas" if (v, i) == (0, 3) else None)
    # 6 · las dos webs
    for a, que in ((t["android"], "pasa página: Android"), (t["iphone"], "pasa página: iPhone"), (t["activa"], "pasa página: actívalo hoy")): pon(dorm, a - 5 * F, deslizar(0.30), -26.5, 0.1, que=que)
    num, c = palabra("n5", "número") - 14 * F, t["clic_bloquea"] - 6 * F
    for i in range(8): pon(dorm, num + (i + 1) / 9 * (c - num), corta(tono(banco.get("click/halo-soft"), 0.95 + 0.03 * i), 0.05), -30, -0.1 + 0.03 * i, True, que="las cifras del número" if i == 0 else None)
    pon(golpes, t["clic_bloquea"], clic_raton(), -21, 0.15, True, que="clic: BLOQUEAR", tope=0.8); pon(golpes, t["clic_bloquea"] + 3 * F, con_sala(cola(sello(), 0.2), DORMITORIO, -15), -21, 0, True, que="ENVIADO", tope=0.8)
    pon(historia, t["clic_bloquea"] + 0.20, con_sala(cola(candado(), 0.2), DORMITORIO, -14), -20.5, 0.25, True, que="candado", tope=0.8)
    pon(golpes, t["clic_apple"], clic_raton(), -21.5, 0.15, True, que="clic: marcar como perdido", tope=0.8); pon(historia, t["clic_apple"] + 0.09, con_sala(cola(candado(), 0.2), DORMITORIO, -14), -24, 0.15, True, que="candado", tope=0.8)
    for i, a in enumerate((t["activado"], t["activado"] + 9 * F)): pon(historia, a + F, con_sala(cola(interruptor((1.0, 1.12)[i]), 0.2), DORMITORIO, -15), -20.0, (-0.1, 0.1)[i], True, que=f"interruptor {i + 1}", tope=0.8)
    y = junta(0.9, (campanita(LA, 0.9, 0.32), 0.7), (campanita(MI, 0.9, 0.32), 0.7, 0.07)); pon(seco, t["hoy"], con_sala(estereo(cola(y, 0.3)), PLACA, -13), -25.5, 0, True, que="«hoy»")
    # 7 · la regla
    x = junta(0.26, (corta(tono(banco.get("stamp/stamp_015"), 0.80), 0.2), 1.0), (bombo(62, 80, 0.24, 0.07, 0.2), 0.8)); pon(dorm, t["lista"] + 0.14, x, -21.5, 0, True, que="entra la regla"); pon(dorm, t["lista"] + 0.06, deslizar(0.30), -32, 0.1)      # cuando se ve: Lista.tsx entra 0,12 s después
    pon(dorm, t["lista"] + 0.05, tela(0.55, 800, 14), -34, -0.1, que="te echas atrás")
    # 8 · la mantita vibra, y el tirón
    y = filtra(motor(0.60, 148, 0.35, False), bq("bajo", 420, 0.7), bq("campana", 190, 1.0, 5)); pon(historia, t["vibra"], y, -18.5, 0.5, que="vibra contra el colchón, sordo", tope=0.8)
    pon(dorm, t["vibra"] + 0.10, aire(0.55, 200, 900, 0.5, 0.9), -32, 0.2, que="te giras"); pon(dorm, t["vibra"] + 0.30, tela(0.42, 1300, 20), -31, 0.4, que="la mano se acerca")
    pon(golpes, t["destapa"] - 0.03, tiron(), -15.0, 0.1, que="TIRÓN DE LA MANTITA", tope=0.9)
    # 9 · el gato. Nada más que el ronroneo, y la B en dorado
    y = junta(0.5, (madera(LA - 12), 0.8), (madera(MI - 12), 1.0, 0.105)); pon(seco, t["pastilla"], con_sala(estereo(cola(y, 0.2)), PLACA, -14), -25, 0, True, que="B, en dorado"); pon(golpes, t["pastilla"] + 0.45, sello(), -26, 0.3, True, que="«También valía»")
    # 10 · tu ex: vibra, y el mismo pop, ya sin mantita
    pon(historia, t["ex_escribe"], motor(0.42, 152, 0.4, False), -21, -0.1, que="el móvil vibra"); pon(historia, t["ex_escribe"] + 0.03, con_sala(cola(me_gusta(False), 0.2), DORMITORIO, -15), -15.5, -0.05, True, que="POP: tu ex", tope=0.9)
    pon(dorm, t["pata"], tela(0.30, 1600, 20), -35, 0.1); pon(historia, t["pata_toca"], junta(0.16, (corta(tono(banco.get("toggle/low-thumps"), 0.8), 0.10), 1.0), (yema(0.75), 0.8)), -23, 0.1, True, que="la pata, encima otra vez")
    # 11 · la pregunta: las dos notas de siempre, en acorde mayor
    y = np.zeros((seg(1.2), 2))
    for i, (m, p) in enumerate(((33, 0), (45, -0.3), (52, 0.3), (61, -0.4), (64, 0.4), (69, 0))): z = estereo(pulsada(m, 0.7, 1.25, 1.5) if m < 50 else pizz(m, 0.5), p) * (0.9 if m < 50 else 0.75); q = seg(0.004 * i + 1e-5); y[q:q + len(z)] += z[: len(y) - q]
    for a, m, g in ((0.0, LA - 12, 0.6), (0.105, MI - 12, 0.8)): z = estereo(madera(m)) * g; i = seg(a) if a else 0; y[i:i + len(z)] += z[: len(y) - i]
    pon(seco, t["congela"], con_sala(y, PLACA, -16), -16.0, 0, True, que="la pregunta: acorde mayor", tope=0.85)
    for p in (dorm, seco, historia, tics, golpes, grave): calla(p, t["n10_s"] - 0.02, N / SR, 0.20)       # detrás de la despedida, nada
    return dict(normal=(con_sala(dorm, DORMITORIO, -17) + seco, MARGEN), historia=(historia, 11.0), tics=(tics, 13.0), golpes=(golpes, 12.0), grave=(grave, None))


# ───────────────────────── AMBIENTE ─────────────────────────
def moto(d, f0=92):
    """una moto que pasa a dos calles"""
    s = eje(d); u = s / d; f = f0 * (1.05 - 0.13 / (1 + np.exp(-(u - 0.5) * 14))) * (1 + 0.10 * np.interp(u, [0, 0.3, 0.32, 0.6, 1], [0, 1, 0.3, 1, 0.8])); ph = 2 * np.pi * np.cumsum(f) / SR
    y = np.tanh(sum(np.sin(ph * h + h * h) / h ** 0.6 for h in range(1, 10)) * 0.6) + 0.3 * ruido(d, bq("banda", 300, 0.7)); e = np.exp(-((u - 0.5) / 0.20) ** 2); lado = np.interp(u, [0, 1], [0.1, 0.8]) * np.pi / 2
    return bordes(filtra(y, bq("bajo", 520), bq("alto", 70))[:, None] * e[:, None] * np.stack([np.cos(lado), np.sin(lado)], 1), 0.05, 0.05)


def hace_ambiente():
    """noche de guardia-3am, una moto lejos, la cortina y el gato. El ronroneo está desde el segundo 3, a la derecha y casi sin oírse; al tirar de la mantita, solo queda él"""
    p, r = pista(), pista(); d = t["congela"] + 0.4; lento = 0.7 + 0.3 * np.interp(eje(d), np.arange(0, d + 3, 1.7), rng.uniform(0, 1, len(np.arange(0, d + 3, 1.7))))
    y = np.stack([ruido(d, bq("bajo", 180), bq("bajo", 260), bq("alto", 45)) * 5 + ruido(d, bq("banda", 420, 0.4)) * 0.5 + ruido(d, bq("bajo", 3200), bq("alto", 900)) * 0.12 for _ in range(2)], 1) * lento[:, None]
    pon(p, 0, bordes(y, 0.004, 0.25), -42, que="ambiente de noche (guardia-3am)")
    pon(p, t["suelta"] + 0.10, tela(0.95, 620, 9), -34, -0.6, que="la cortina se mueve"); pon(p, t["respuesta"] + 0.6, moto(5.0), -36, que="una moto lejos"); pon(p, t["lista"] - 0.4, moto(4.6, 84), -39)
    p *= curva([(0, 0), (t["destapa"] - 0.05, 0), (t["destapa"] + 0.30, -30), (t["congela"], -30)])
    a = 3.0; y = ronroneo(t["n10_s"] - a); g = np.interp(eje(len(y) / SR)[: len(y)] + a, [a, a + 0.8, t["vibra"], t["destapa"], t["destapa"] + 0.35, t["congela"], t["congela"] + 0.35], [0, 1, 1, 1.3, 9.0, 9.0, 0])
    lado = np.interp(np.arange(len(y)) / SR + a, [t["vibra"], t["destapa"] + 0.4], [0.65, 0.12]); ang = (lado + 1) * np.pi / 4; z = (y * g)[:, None] * np.stack([np.cos(ang), np.sin(ang)], 1) * np.sqrt(2)
    pon(r, a, z, -23.0, que="ronroneo bajísimo, a la derecha"); marca(t["destapa"] + 0.35, "el ronroneo, ahora alto"); return p + r


# ───────────────────────── MÚSICA (original de la temporada 1, la de factura-aws) ─────────────────────────
def pizz(m, d=0.42, fuerza=0.7):
    """viola pellizcada: cuerda corta y caja de madera"""
    s = eje(d); f = mt(m); y = np.zeros(len(s))
    for h in range(1, 13):
        if f * h > 9000: break
        y += np.sin(2 * np.pi * f * h * np.sqrt(1 + 0.0003 * h * h) * s + 0.3 * h) * abs(np.sin(np.pi * h * 0.21)) * h ** -(1.5 - 0.6 * fuerza) * np.exp(-s * (6 + 2.6 * h) * (f / 330) ** 0.35)
    c = ruido(0.014, bq("banda", 1500, 0.8)) * np.exp(-eje(0.014) / 0.003); y[: len(c)] += c * 0.35 * fuerza
    y = filtra(y, bq("campana", 290, 1.4, 3), bq("campana", 1150, 1.2, 3 + 3 * fuerza), bq("alto", 110))
    return bordes(y, 0.0008, 0.04)


def marimba(m, d=0.5, dura=1.0):
    """láminas de madera: la versión de concierto de las dos notas del banco"""
    f = mt(m); q = 0.24 * dura * (440 / f) ** 0.5
    y = modos(d, [(f, 1, q), (f * 3.93, 0.22, q * 0.28), (f * 9.6, 0.07, q * 0.10)]); c = ruido(0.010, bq("banda", 1300, 1.0)) * np.exp(-eje(0.010) / 0.002); y[: len(c)] += c * 0.25
    return bordes(y, 0.0008, 0.05)


_arco = {}
def arco(m, d, fc, acento=1.0):
    """golpe corto de arco, varios chelos a la vez"""
    k = (m, round(d, 3), round(fc / 40), round(acento, 1))
    if k not in _arco:
        y = np.zeros((seg(d + 0.03), 2))
        for j, q in enumerate((-0.11, -0.04, 0.05, 0.12)): z = nota(m, d, fc * (1.2 + 0.5 * acento), fc * 0.75, 0.06, Q=0.9, a=0.010, r=0.03, polos=2, desaf=q); y[: len(z)] += estereo(z, (-0.7, 0.3, -0.2, 0.7)[j])[: len(y)]
        roce = ruido(d + 0.03, bq("banda", 2300, 0.6)) * np.exp(-eje(d + 0.03) / 0.03); y += roce[:, None] * 0.10 * acento
        _arco[k] = bordes(filtra(y, bq("campana", 240, 1.2, 2.5), bq("campana", 480, 1.5, 2), bq("campana", 1700, 1.0, 2), bq("agudos", 4200, 0.7, -6)) / 2, 0.004, 0.02)
    return _arco[k]


def timbal(m, d=0.7, cae=0.22):
    f = mt(m); s = eje(d); g = 1 + 0.05 * np.exp(-s / 0.03); ph = 2 * np.pi * np.cumsum(f * g) / SR
    y = sum(np.sin(ph * r) * a * np.exp(-s / (cae * q)) for r, a, q in ((1, 1, 1), (1.505, 0.55, 0.8), (1.99, 0.4, 0.7), (2.44, 0.25, 0.5), (2.89, 0.18, 0.4)))
    c = ruido(0.03, bq("banda", 420, 0.6)) * np.exp(-eje(0.03) / 0.007); y[: len(c)] += c * 0.9
    return bordes(np.tanh(y * 0.9), 0.0008, 0.08)


def calderilla(d=0.07, g=5):
    """monedas en el bolsillo: hace de platillo"""
    y = np.zeros(seg(d + 0.05))
    for _ in range(g):
        f = rng.uniform(4300, 8800); z = modos(0.04, [(f, 1, 0.007), (f * 1.62, 0.5, 0.005)]); i = seg(rng.uniform(0.0002, d * 0.6)); y[i:i + len(z)] += z[: len(y) - i] * rng.uniform(0.3, 1)
    return bordes(y + ruido(d + 0.05, bq("alto", 6000)) * np.exp(-eje(d + 0.05) / 0.012) * 0.35, 0.0008, 0.02)


def musica_tension():
    """la menor, 12/8 anclado a la cuenta atrás (un compás por cada 2 s). Contrabajo que baja de puntillas, cuerda que se apila con cada susto
    y, en la cuenta atrás, las dos notas del aviso llamando cada vez más seguidas y medio tono más arriba cada segundo. Nivel y brillo: 'tension'"""
    fin, cr = t["respuesta"], t["crono"]; capas = {k: pista(fin) for k in ("graves", "pizz", "motivo", "arcos", "col", "perc", "agudo")}
    nb = int(round((fin - cr) / 0.5)); bt = (fin - cr) / nb; st = bt / 3; ns = nb * 3                                    # pulso de medio segundo, en tresillos
    X = lambda k: cr + k * st
    def paso_de(s): return int(np.ceil((s - cr) / st - 1e-6))
    # 1 · con el móvil en la mano: contrabajo de puntillas, un semitono abajo por segundo, y una cuerda más con cada susto
    b = t["opciones"]; corte = b - 0.02; k0 = paso_de(0.45); m = 45
    for k in range(k0, paso_de(corte)):
        q = (k - k0) % 6; s = X(k); T = tension(s)
        if q == 0: pon(capas["graves"], s, pulsada(m, 0.75, 0.9, 1.3), g=0.95); m -= 1
        if q == 3 and T > 0.2: pon(capas["pizz"], s, pizz(m + 1 + 24 + 3, 0.3, 0.4), g=0.55, pan=-0.3); pon(capas["pizz"], s, pizz(m + 1 + 24 + 7, 0.3, 0.4), g=0.45, pan=0.3)
        if q in (2, 5) and T > 0.24: pon(capas["perc"], s, calderilla(0.05, 3), g=0.30 + T * 0.4, pan=0.35)
        if s > t["suelta"]: pon(capas["perc"], s, timbal(33, 0.4, 0.10), g=0.10 + 0.35 * (s - t["suelta"]) / (corte - t["suelta"]))
    pon(capas["col"], 0.05, acorde((45, 52), t["suelta"] - 0.05, lambda u: 230 + 330 * u, 0.5, 0.05, 8) * 0.7)
    pon(capas["col"], t["suelta"], acorde((33, 45), corte - t["suelta"], lambda u: 260 + 420 * u, 0.3, 0.03, 10) * 0.9)
    for i, (a, n) in enumerate(zip(ENTRAN, (57, 64, 72, 75, 82))):                               # la, mi, do, re sostenido, la sostenido: se va torciendo
        d = corte - a; y = acorde((n,), d, lambda u, i=i: 900 + 900 * u + 200 * i, 0.03, 0.02, 12, (-0.12, -0.03, 0.05))
        s = eje(d)[: len(y)] + a - cr; arc = 0.45 + 0.55 * np.abs(np.sin(np.pi * s / (st / 2))) ** 0.7; pon(capas["arcos"], a, y * arc[:, None], g=0.40, que=f"entra otra cuerda ({i + 1})")
    # 4 · opciones y cuenta atrás. Tono: la menor y, desde el crono, medio tono arriba cada segundo
    A1, A2 = (0, 7, 12, 15, 12, 7), (12, 15, 19, 24, 19, 15)
    for k in range(paso_de(b + 0.02), ns):
        s = X(k); T = tension(s); q = k % 6; r = tono_de(s); u = (s - cr) / (fin - cr)                                      # u < 0: aún leyendo las opciones
        grupo = 3 if u < 0.4 else 2 if u < 0.8 else 1; ac = 1.0 if q % grupo == 0 else 0.0                                   # el acento se aprieta: 2, 3 y 6 por segundo
        if u < 0 and q % 3 != 0 and T < 0.66: pass
        else: pon(capas["pizz"], s, pizz(57 + r + A1[q], 0.32, 0.35 + 0.6 * T * (0.6 + 0.4 * ac)), g=0.55 + 0.35 * ac, pan=-0.35)
        if u > 0.36: pon(capas["pizz"], s + st / 2, pizz(57 + r + A2[(q * 2 + 1) % 6], 0.24, 0.8), g=0.30 + 0.3 * u, pan=0.35)
        if u > 0.2: pon(capas["pizz"], s, pizz(57 + r + A2[q], 0.28, 0.8), g=0.35 + 0.2 * ac, pan=0.35)
        if ac or T > 0.80: pon(capas["arcos"], s, arco(33 + r + (12 if q % 2 and u > 0.4 else 0), st * 0.72, 380 + 1500 * T ** 2.4, ac), g=(0.50 if ac else 0.25) * (0.5 + T))
        if ac: pon(capas["graves"], s, pulsada(33 + r, 0.4, 0.9, 1.8), g=0.75 * (0.5 + 0.5 * T))
        if ac or u > 0.6: pon(capas["perc"], s, timbal(33 + r, 0.45, 0.12), g=(0.75 if ac else 0.3) * (0.4 + 0.6 * T))
        if T > 0.68: pon(capas["perc"], s, calderilla(0.06, 4 + int(4 * T)), g=(0.30 + 0.30 * T) * (1.0 if q % 3 == 2 or u > 0.4 else 0.55), pan=0.45 * (-1) ** k)
        if u >= 0 and q == 3: pon(capas["perc"], s, junta(0.3, (corta(tono(banco.get("stamp/stamp_004"), 0.9), 0.15), 1.0), (corta(tono(banco.get("toggle/camera-latch"), 0.8), 0.14), 0.7)), g=0.30 + 0.45 * u, pan=0.1)     # cajón de la registradora: solo madera y pestillo
    # el aviso llama: cada segundo, cada medio y, al final, sin parar
    s = cr; i = 0
    while s < fin - 0.05:
        u = (s - cr) / (fin - cr); r = tono_de(s); cada = 1.0 if u < 0.38 else 0.5 if u < 0.78 else 1 / 3; sep = min(st, cada / 2)
        for q, (n, g) in enumerate(((LA - 12 + r, 0.65), (MI - 12 + r, 1.0))):
            if s + q * sep < fin - 0.02:
                pon(capas["motivo"], s + q * sep, marimba(n, 0.45), g=g * (0.75 + 0.4 * u), pan=(-0.2, 0.2)[q])
                if u > 0.38: pon(capas["motivo"], s + q * sep, campanita(n + 12, 0.35, 0.10), g=g * 0.28 * u, pan=(0.3, -0.3)[q])
        if i == 0 or cada < 1 and abs(u - 0.4) < 0.01 or abs(u - 0.8) < 0.01: marca(s, f"el aviso llama cada {cada:.2f} s")
        s += cada; i += 1
    pon(capas["col"], b, acorde((33, 45, 52), cr - b + 0.05, lambda u: 260 + 260 * u, 0.1, 0.06, 10) * 0.8)
    for r in range(5): a = cr + r * (fin - cr) / 5; pon(capas["col"], a, acorde((33 + r, 45 + r, 52 + r, 60 + r), (fin - cr) / 5 + (0.05 if r < 4 else 0), lambda u, r=r: 380 + 190 * (r + u), 0.03, 0.05 if r < 4 else 0.003, 12) * (0.75 + 0.1 * r))
    # redoble de timbal en el último segundo y un hilo de cuerda que sube y sube sin llegar
    q = fin - 1.0; i = 0
    while q < fin - 0.02: v = 1 - (fin - q); pon(capas["perc"], q, timbal(37, 0.25, 0.07), g=0.12 + 0.5 * v ** 1.4, pan=0.2 * (-1) ** i); q += st / 2; i += 1
    a = cr + (fin - cr) * 0.42; d = fin - a; s = eje(d); u = s / d
    for j, (m0, m1) in enumerate(((69, 85), (69.12, 85.2), (76, 91), (76.1, 91.3))):
        f = mt(m0 + (m1 - m0) * u ** 1.25 + 0.18 * np.sin(2 * np.pi * 6.1 * s + j)); ph = 2 * np.pi * np.cumsum(f) / SR; y = sum(np.sin(ph * h) / h * np.exp(-((h * f / 5200) ** 2)) for h in range(1, 9))
        pon(capas["agudo"], a, bordes(y * (0.55 + 0.45 * np.abs(np.sin(np.pi * s / (st / 2)))) * (0.04 + 0.96 * u ** 1.7), 0.1, 0.003), g=0.30, pan=(-0.7, 0.7, -0.4, 0.4)[j])
    tot = filtra(capas["graves"], bq("campana", 750, 0.9, 4), bq("alto", 36)) * 0.85 + con_sala(capas["pizz"], PLACA, -15) * 0.75 + con_sala(capas["motivo"], PLACA, -13) * 0.95
    tot += con_sala(capas["arcos"], PLACA, -16) * 0.8 + capas["col"] * 0.45 + con_sala(capas["perc"], PLACA, -18) * 0.8 + con_sala(capas["agudo"], PLACA, -10) * 0.55
    # nivel: lo manda la curva de tensión, no la suma de capas (por tramos de 1 s, suave)
    s = np.arange(len(tot)) / SR; T = np.interp(s, _ten[:-1, 0], _ten[:-1, 1]); L = lufs(media(potencia_k(tot), 1.1))
    quiero = np.interp(T, [0.15, 0.22, 0.35, 0.48, 0.58, 0.62, 0.72, 0.85, 0.94, 1.0], [-37, -31.5, -28, -25, -23, -22.3, -19.8, -17.5, -16, -14.8])
    corr = np.clip(quiero - L, -30, 12); k = 441; c = corr[::k]; v = np.hanning(61); v /= v.sum(); c = np.convolve(np.pad(c, 30, "edge"), v, "valid"); tot *= dB(np.interp(np.arange(len(tot)), np.arange(len(c)) * k, c))[:, None]
    y = pista(); y[: len(tot)] = bordes(tot, 0.01, 0.003); marca(fin, "la música corta en seco"); return y


def cama_regla():
    """debajo de la regla, una nota suave y sostenida, y un contrabajo cada dos segundos. Se corta cuando vibra la mantita"""
    a, b = t["lista"], t["vibra"]; d = b - a; p = pista(d + 0.3)
    pon(p, 0, acorde((45, 52, 57, 61), d, lambda u: 300 + 160 * np.sin(np.pi * u), 0.5, 0.25, 9) * 0.8)
    for i, m in enumerate((33, 40, 38)):
        if 0.12 + 1.95 * i < d - 0.4: pon(p, 0.12 + 1.95 * i, pulsada(m, 1.2, 0.8, 1.0), g=0.8)
    q = pista(); x = fija(con_sala(p, PLACA, -16), -29.0); i = int(round(a * SR)); q[i:i + len(x)] = x[: N - i]; marca(a, "cama floja bajo la regla"); return q


# ───────────────────────── MEZCLA ─────────────────────────
def suaviza(c, k):
    v = np.hanning(2 * k + 3)[1:-1]; v /= v.sum(); return np.convolve(np.pad(c, k, "edge"), v, "valid")


def maximo(c, k):
    return np.lib.stride_tricks.sliding_window_view(np.pad(c, k, "edge"), 2 * k + 1).max(1)


def guarda_voz(voz, otras, efectos):
    """baja música, efectos y ambiente cuando hay voz, lo justo para que quede su margen por encima (control cada 5 ms)"""
    k = 220; v = potencia_k(voz); n = N // k
    V, Vc = lufs(media(v, 0.3))[::k][:n], lufs(media(v, 0.03))[::k][:n]
    habla = maximo((Vc > VOZ_LUFS - 19).astype(float), 14)
    def baja_de(x, margen):
        R = lufs(media(potencia_k(x), 0.1))[::k][:n]; return suaviza(maximo(np.where(habla > 0, np.maximum(0, margen - (V - R)), 0), 9), 9)
    base = suaviza(maximo(habla, 12), 24)
    def despacio(c, tau):
        """vuelve poco a poco cuando calla la voz, para que no bombee"""
        y, g, q = c.copy(), 0.0, np.exp(-k / SR / tau)
        for i, v in enumerate(c): g = max(v, g * q); y[i] = g
        return y
    dura = lambda c: dB(-np.interp(np.arange(N), np.arange(n) * k + k / 2, c))[:, None]
    fondo = baja_de(otras["musica"] + otras["ambiente"], MARGEN)
    for nombre, extra in (("musica", 3.5), ("ambiente", 1.5)): otras[nombre] *= dura(suaviza(despacio(fondo + base * extra, 0.30), 6))
    # el grave (<110 Hz) no tapa la voz: se agacha como mucho 10 dB
    otras["efectos"] = sum(x * dura(baja_de(x, m) if m else np.minimum(baja_de(x, 11.0), 10)) for x, m in efectos.values())


def pico_real(x):
    """envolvente de pico real: máximo de 4 submuestras por muestra"""
    m = nfft(len(x) + 2048); y = np.zeros(len(x))
    for c in range(2):
        X = np.fft.rfft(x[:, c], m); Z = np.zeros(m * 2 + 1, complex); Z[: len(X)] = X; Z[len(X) - 1] *= 0.5
        z = np.abs(np.fft.irfft(Z, m * 4)[: len(x) * 4]) * 4; y = np.maximum(y, z.reshape(-1, 4).max(1))
    return y


def limita(env, g):
    """ganancia del limitador: mira 4 ms por delante, suelta en ~90 ms"""
    k = 32; n = int(np.ceil(N / k)); e = np.zeros(n * k); e[:N] = env * g
    red = np.maximum(0, 20 * np.log10(np.maximum(e.reshape(n, k).max(1), 1e-9)) - TECHO + 0.05)
    if red.max() <= 0: return np.ones(N), red
    red = maximo(red, 7); cs, v = np.exp(-k / SR / 0.09), 0.0
    for i in range(n): v = max(red[i], v * cs); red[i] = v
    return dB(-np.interp(np.arange(N), np.arange(n) * k + k / 2, suaviza(red, 5))), red


def escribe(ruta, x, bits=16):
    os.makedirs(os.path.dirname(ruta), exist_ok=True); y = np.clip(x, -1, 1 - 2 ** -23)
    b = (y * 32767).round().astype("<i2").tobytes() if bits == 16 else (y * 8388607).round().astype("<i4").reshape(-1, 1).view(np.uint8)[:, :3].tobytes()
    with wave.open(ruta, "wb") as w: w.setnchannels(2); w.setsampwidth(bits // 8); w.setframerate(SR); w.writeframes(b)


def revisa(P):
    """voz contra todo lo demás, frase a frase y palabra a palabra (solo mientras suena la voz)"""
    pv, po = potencia_k(P["voz"]), potencia_k(sum(p for k, p in P.items() if k != "voz")); fuera = []; print("voz por encima del resto (dB), frase a frase; entre paréntesis, la peor palabra:")
    for k in TOMAS:
        a, b = seg(t[f"{k}_s"]), seg(t[f"{k}_e"]); suena = media(pv[a:b], 0.05) > np.max(media(pv[a:b], 0.05)) * 10 ** -2.5; m = float(lufs(np.mean(pv[a:b][suena])) - lufs(np.mean(po[a:b][suena])))
        W_ = [(float(lufs(np.mean(pv[seg(p["s"]):seg(p["e"])])) - lufs(np.mean(po[seg(p["s"]):seg(p["e"])]))), p["w"]) for p in J["palabras"] if p["toma"] == k]; peor = min(W_)
        print(f"  {k}: {m:5.1f}  ({peor[1]} {peor[0]:.1f}) · voz {lufs(np.mean(pv[a:b][suena])):.1f} LUFS"); fuera += [k] if m < MINIMO else []
    if fuera: print("AVISO: la voz no llega al mínimo en", ", ".join(fuera))


def guarda_usos():
    """apunta SOLO este reel en usados.json: lo relee justo antes, por si otra mezcla ha escrito mientras tanto"""
    banco.usos = json.load(open(sfx_banco.USOS)); banco.guardar()


def main():
    voz = hace_voz()
    efectos = hace_efectos()
    otras = dict(musica=musica_tension() + cama_regla(), ambiente=hace_ambiente())
    guarda_voz(voz, otras, efectos)
    a, b = palabra("n3", "le"), palabra_fin("n3", "le")                                     # «le» casi no se oye: la música se aparta un instante
    otras["musica"] *= curva([(a - 0.12, 0), (a - 0.05, -5), (b + 0.03, -5), (b + 0.12, 0)])
    P = dict(voz=voz, **otras); fin = seg(0.35)
    for p in P.values(): p[-fin:] *= (np.cos(np.linspace(0, np.pi / 2, fin)) ** 2)[:, None]
    x = sum(P.values()); env = pico_real(x); g = dB(OBJETIVO - integrado(x))
    for _ in range(5):
        lim, red = limita(env, g); L = integrado(x * lim[:, None] * g); g *= dB(OBJETIVO - L)
        if abs(OBJETIVO - L) < 0.03: break
    lim, red = limita(env, g); G = (lim * g)[:, None]; y = x * G; tp = 20 * np.log10(pico_real(y).max())
    escribe(os.path.join(ROOT, "public/mix/movil-robado.wav"), y)
    for k, p in P.items(): escribe(os.path.join(PISTAS, f"{k}.wav"), p * G, 24)
    MARCAS.sort(key=lambda m: m["t"]); json.dump(MARCAS, open(os.path.join(PISTAS, "marcas.json"), "w"), ensure_ascii=False, indent=0)
    print(f"mezcla {N / SR:.2f} s · {integrado(y):.2f} LUFS · pico real {tp:.2f} dBTP · {len(MARCAS)} marcas · {time.time() - T0:.1f} s")
    paso = int(0.5 * SR / 32); r = red[: len(red) // paso * paso].reshape(-1, paso).max(1)
    print("el limitador quita: " + ", ".join(f"{r[i]:.1f} dB en {i / 2:.1f} s" for i in np.argsort(-r)[:6]) + f" · más de 1 dB el {100 * np.mean(red > 1):.0f} % del tiempo")
    revisa({k: p * G for k, p in P.items()})
    if os.environ.get("GUARDAR") == "1": guarda_usos()


if __name__ == "__main__":
    main()
