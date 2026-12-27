"""Mezcla de sonido del reel guardia-3am: voz + música original + efectos + ambiente. Todo anclado a tiempos.json.

Uso (desde proyecto/):   .venv/bin/python tools/reels/guardia-3am/mezcla.py
  MUSICA=/ruta/cancion.mp3 .venv/bin/python ...   su canción de fondo en lugar de la música de aquí (tic-tac y efectos siguen)
  GUARDAR=1 ...                                   apunta en el banco los sonidos usados (solo en la versión final)
Entrada: src/reels/guardia-3am/tiempos.json y tecleo.json (si no existe, tecleo de reserva), public/voice/guardia-3am_*.wav
Salida:  public/mix/guardia-3am.wav  (44,1 kHz estéreo, -14 LUFS, pico real <= -1,5 dB, dura justo los fotogramas del reel)
         W/audios/pistas/{voz,musica,efectos,ambiente}.wav  (24 bits; sumadas dan la mezcla)  y  marcas.json (qué suena y cuándo)
Niveles: fija(x, L) deja un sonido con su momento más fuerte (400 ms, ponderación K) en L LUFS; la voz va a VOZ_LUFS.
"""
import json, os, re, subprocess, sys, time, wave
import numpy as np

T0 = time.time()
AQUI = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(AQUI, "../../.."))
W = os.path.abspath(os.path.join(ROOT, "../../2026-12-27_guardia-3am"))
SRC = os.path.join(ROOT, "src/reels/guardia-3am")
PISTAS = os.path.join(W, "audios/pistas")
sys.path.insert(0, os.path.join(ROOT, "tools"))
from sfx_banco import Banco

SR = 44100
MUSICA = os.environ.get("MUSICA", "")   # canción de Adnan: sustituye a la música hecha aquí
MUSICA_LUFS = -31                       # su nivel con voz encima
MUSICA_SOLA = -21                       # y donde no habla nadie (la pregunta de 10 s)
VOZ_LUFS = -16.0
MARGEN = 13.0                           # dB que la voz queda por encima de todo lo demás cuando habla
OBJETIVO, TECHO = -14.0, -1.8           # LUFS integrados y pico real (dBTP) de la mezcla

J = json.load(open(os.path.join(SRC, "tiempos.json"), encoding="utf-8"))
t, FPS = J["t"], J["fps"]
N = int(round(J["frames"] / FPS * SR))
F2 = 2 / FPS                            # dos fotogramas
banco = Banco("guardia-3am")
rng = np.random.default_rng(307)
MARCAS = []
# desfases que salen de las otras piezas (si allí cambian, cambiar aquí)
PITIDO = 0.5                            # pantallas/Movil.tsx y dormitorio.py: la alarma suena y alumbra cada medio segundo
JEFE = ((0.0, 0.46), (1.2, 0.44))       # dormitorio.py m_movil(): dos vibraciones (segundo, duración)
SUELO_LATA, BOTE_LATA = 0.09 + 1.23, 0.449   # jose.py volando(): de susto a que la lata toca el suelo, y entre botes
PIES = (0.54, 0.60)                     # jose.py canales "ti" y "td": cada pie llega al suelo
LATIDO = (0.6, 1 / 1.1)                 # pantallas/Jose.tsx: la calavera late desde 0,6 s, 1,1 veces por segundo
CIFRAS = 0.42 + 1 / FPS                 # Marcador.tsx GOLPE: las cifras cambian de golpe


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


DORMITORIO, CUARTO, NAVE = sala(0.32, 0.4, 0.004, 5000, 3), sala(0.5, 0.6, 0.008, 6500, 5), sala(2.6, 2.8, 0.018, 4500, 7)
PLACA = sala(1.1, 1.3, 0.012, 7000, 9)


# ───────────────────────── datos del reel ─────────────────────────
_ten = np.array(J.get("tension") or [[0, 0.1], [t["logs"], 0.4], [t["crono"], 0.68], [t["respuesta"] - 0.05, 1.0], [t["respuesta"], 0]], float)
def tension(s): return float(np.interp(s, _ten[:, 0], _ten[:, 1]))


def teclas():
    """[(segundo, es_enter, zona)] de tecleo.json (acepta varias formas de escribirlo); si no está, tecleo de reserva"""
    p = os.path.join(SRC, "tecleo.json"); out = []
    if os.path.exists(p):
        def recorre(o, zona):
            if isinstance(o, dict):
                s = next((o[k] for k in ("t", "s", "seg", "segundo") if isinstance(o.get(k), (int, float))), None)
                if s is None and isinstance(o.get("f"), (int, float)): s = o["f"] / FPS
                if s is not None and not any(isinstance(v, (list, dict)) for v in o.values()):
                    k = str(next((o[c] for c in ("tecla", "k", "key", "c", "char", "letra") if c in o), ""))
                    out.append((float(s), bool(o.get("enter")) or k.lower() in ("enter", "return", "\n", "\r", "intro", "⏎"), k)); return
                for k, v in o.items(): recorre(v, k)
            elif isinstance(o, list):
                if len(o) >= 2 and isinstance(o[0], (int, float)) and isinstance(o[1], str):
                    out.append((float(o[0]), o[1].lower() in ("enter", "\n", "\r", "return"), o[1])); return
                for v in o: recorre(v, zona)
        recorre(json.load(open(p, encoding="utf-8")), "")
        out = sorted({(round(a, 4), b): (a, b, c) for a, b, c in out}.values())
    if not out:
        for a, b, txt in (("ssh_tecleo", "ssh_enter", "ssh guardia@prod-01"), ("script_tecleo", "script_enter", "./guardia.sh"),
                          ("who_tecleo", "who_enter", "who"), ("regalo_tecleo", "regalo_enter", "cat petya.txt > /dev/pts/3")):
            d = t[b] - t[a] - 0.08; pasos = np.cumsum(rng.uniform(0.6, 1.4, len(txt))); pasos = (pasos - pasos[0]) / (pasos[-1] - pasos[0] + 1.0)
            out += [(t[a] + d * q, False, c) for q, c in zip(pasos, txt)] + [(t[b], True, "Enter")]
    return sorted(out)


# ───────────────────────── VOZ ─────────────────────────
def lee_voz(nombre):
    with wave.open(os.path.join(ROOT, f"public/voice/guardia-3am_{nombre}.wav")) as w:
        assert w.getframerate() == SR and w.getsampwidth() == 2
        x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float).reshape(-1, w.getnchannels()).mean(1) / 32768
    return np.concatenate([x, np.zeros(max(0, N - len(x)))])[:N]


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


def hace_voz():
    v = pista()
    for nombre, tomas in (("narrador", ("n1", "n2", "n3", "n4", "n5", "n6")), ("jose", ("j1",))):
        x = lee_voz(nombre)
        for k in tomas:
            a, b = max(0, seg(max(1e-5, t[f"{k}_s"] - 0.03))), min(N, seg(t[f"{k}_e"] + 0.06))
            y = bordes(x[a:b], 0.004, 0.03)
            if np.abs(y).max() < 1e-4: print("AVISO: toma vacía", k); continue
            fs = [bq("alto", 80, 0.54), bq("alto", 80, 1.31)]                    # paso alto a 80 Hz
            fs += [bq("gira", 180, 0.7), bq("gira", 420, 0.7)]                   # iguala picos de arriba y abajo: menos limitador
            if k in ("n1", "n2"): fs += [bq("graves", 190, 0.7, 2.5), bq("agudos", 7500, 0.7, -2.0)]   # más cerca, más íntima
            elif k == "j1": fs += [bq("campana", 350, 0.9, -1.5), bq("campana", 2600, 0.9, 1.5)]
            else: fs += [bq("campana", 3200, 0.8, 1.8)]
            y = filtra(cola(y, 0.05), *fs); y = y / np.sqrt(np.mean(y[np.abs(y) > 0.02] ** 2)) * dB(-18)
            y = comprime(y); y = doma(y); L = integrado(estereo(y)) if len(y) > SR * 0.6 else momento(y)
            y = estereo(y) * dB(VOZ_LUFS - L - (0.8 if k in ("n1", "n2") else 0))
            if k == "j1": y = con_sala(cola(y, 0.5), CUARTO, -15)
            elif k in ("n1", "n2"): y = con_sala(cola(y, 0.3), DORMITORIO, -25)
            pon(v, a / SR, y)
    return v


# ───────────────────────── EFECTOS ─────────────────────────
def alarma():
    """busca propio: ráfaga de 4 pitidos de dos tonos cada PITIDO segundos, como la luz + el móvil vibrando contra la mesita"""
    d = t["silencia"]; p = pista(d + 0.02); vib = pista(d + 0.02); P = PITIDO; k = 0
    while k * P < d - 0.03:
        for i in range(4):
            f = (2349, 1760)[i % 2]; s = eje(0.07); ph = 2 * np.pi * (f * s - 14 * np.exp(-s / 0.008) * 0.008)
            y = sum(np.sin(ph * h) * g for h, g in ((1, 1), (2, 0.12), (3, 0.42), (5, 0.20), (7, 0.08)))
            pon(p, k * P + i * 0.082, bordes(np.tanh(y * 1.2), 0.0012, 0.010), pan=0.12)
        marca(k * P, "pitido de la alarma (4 bips en 0,32 s) + vibración")
        pon(vib, k * P, motor(0.36), pan=0.12)
        k += 1
    p = filtra(p, bq("alto", 550), bq("campana", 2800, 1.2, 5), bq("bajo", 9500))       # altavoz pequeño
    y = fija(con_sala(p, DORMITORIO, -15), -18) + fija(con_sala(vib, DORMITORIO, -17), -23)
    return bordes(y[: seg(d)], 0.0008, 0.003)


def pegada(d, cae, f=700, metal=0.0):
    """la parte de un golpe que se oye en el altavoz de un móvil: 300-2500 Hz, sucia y corta"""
    s = eje(d); y = ruido(d, bq("banda", f, 0.45), bq("bajo", f * 5)); y = y / np.abs(y).max() * np.exp(-s / cae)
    y += 0.8 * np.exp(-s / (cae * 0.8)) * sum(np.sin(2 * np.pi * h * (150 * s - 6 * np.exp(-s / 0.03))) / h ** 0.6 for h in range(2, 9)) / 3
    if metal: y += metal * modos(d, [(412, 1, cae * 2.2), (689, 0.8, cae * 1.8), (1103, 0.6, cae * 1.4), (1710, 0.4, cae)])
    return bordes(np.tanh(y * 1.8), 0.0004, 0.02)


def metales(ms, d, fc0=2600, fc1=320, tau=0.16):
    """metales de tráiler: sierras apiladas que se cierran"""
    y = np.zeros((seg(d + 0.012), 2))
    for i, m in enumerate(ms):
        for j, q in enumerate((-0.13, 0.11)): y += estereo(nota(m, d, fc0, fc1, tau, Q=1.0, a=0.003, desaf=q), (-0.6, 0.6)[(i + j) % 2])
    s = np.arange(len(y)) / SR; return np.tanh(y / len(ms)) * np.exp(-s / (d * 0.45))[:, None]


def impacto_wannacry():
    s = eje(2.2); f = 45 + 10 * np.exp(-s / 0.25)                                         # sub que cae de 55 a 45 Hz
    sub = np.tanh(np.sin(2 * np.pi * np.cumsum(f + 130 * np.exp(-s / 0.018)) / SR) * np.exp(-s / 0.42) * 2.2)
    y = np.zeros(len(s)) + sub * 0.9
    def suma(x, g, r=1.0):
        x = tono(x, r); x = x[ataque(x):]; x = x[: len(y)]; y[: len(x)] += g * x / np.abs(x).max()
    suma(banco.get("boom/boom_010"), 0.55, 0.85); suma(banco.get("boom/boom_003"), 0.30, 0.6)
    suma(banco.get("stamp/stamp_024"), 0.45, 0.7); suma(banco.get("impact/impact_119"), 0.5, 0.75); suma(banco.get("impact/impact_005"), 0.22, 0.55)
    c = ruido(0.05, bq("banda", 1700, 0.5)) * np.exp(-eje(0.05) / 0.012); y[: len(c)] += c / np.abs(c).max() * 0.35
    x = pegada(0.5, 0.11, 750, 0.5); y[: len(x)] += x * 1.0
    y = estereo(np.tanh(y * 1.1)); b = metales((38, 39, 45, 50, 51), 1.1); y[: len(b)] += b[: len(y)] * 1.1
    return bordes(con_sala(cola(bordes(y, 0.0004, 0.3), 0.8), NAVE, -10), 0.0004, 0.5)


def datos(a, b):
    """chasquidos de datos: cada vez más deprisa y más agudos"""
    p = pista(b - a); s = 0.0; d = b - a; esc = [mt(m) for m in (86, 89, 91, 93, 96, 98, 101, 103, 105, 108)]
    while s < d - 0.01:
        u = s / d; r = rng.random(); f = esc[min(9, int(rng.integers(0, 6) + 4 * u))] * rng.choice([1, 1, 1.5])
        if r < 0.62:
            q = eje(rng.uniform(0.006, 0.02)); y = np.sign(np.sin(2 * np.pi * f * q)) * 0.4 + np.sin(2 * np.pi * f * q); y = y * np.exp(-q / 0.004) * 0.5
        elif r < 0.94: y = ruido(0.006, bq("alto", 3500)) * np.exp(-eje(0.006) / 0.0012) * 1.6
        else: y = tono(banco.get("click/kvm-switch"), rng.uniform(1.2, 1.7))[: seg(0.05)] * 1.2
        pon(p, s, bordes(y, 0.0004, 0.002), pan=rng.uniform(-0.75, 0.75), g=rng.uniform(0.3, 1) * (0.55 + 0.45 * u))
        s += rng.exponential(1 / (16 + 52 * u ** 1.3)) + 0.004
    return filtra(p, bq("alto", 900), bq("bajo", 8500))


def subida(a, b):
    """riser grave: se abre y se acelera hasta b, y corta"""
    d = b - a; s = eje(d); u = s / d; y = np.zeros((len(s), 2))
    for j, (base, det) in enumerate(((26, -0.12), (26, 0.1), (33, 0.0), (38, 0.07))):
        f = mt(base + det + 12 * u ** 2.2); ph = 2 * np.pi * np.cumsum(f) / SR; fc = 130 * (2400 / 130) ** (u ** 1.5)
        y += estereo(sum(np.sin(ph * h + j) / h / (1 + (h * f / fc) ** 4) ** 0.6 for h in range(1, 22)), (-0.6, 0.6, 0.25, -0.25)[j])
    tr = 0.62 + 0.38 * np.sin(2 * np.pi * np.cumsum(4 + 13 * u ** 2) / SR)                # tiembla cada vez más deprisa
    aire = np.stack([barrido(d, lambda q: 220 * (4200 / 220) ** (q / d) ** 1.6, 0.7) for _ in range(2)], 1)
    y = np.tanh(y / 2.2) * tr[:, None] + aire * (0.05 + 0.35 * u ** 2)[:, None]
    return bordes(y * (0.05 + 0.95 * u ** 2.0)[:, None], 0.2, 0.003)


def tic(grave=False, d=0.09):
    """tic metálico de reloj"""
    r = 0.79 if grave else 1.0
    y = modos(d, [(2960 * r, 1, 0.013), (4430 * r, 0.8, 0.017), (6170 * r, 0.6, 0.011), (8350 * r, 0.4, 0.008), (1180 * r, 0.5, 0.007)])
    c = ruido(0.004, bq("alto", 2500)) * np.exp(-eje(0.004) / 0.0009); y[: len(c)] += c * 1.5
    return bordes(y, 0.0003, 0.01)


def servidor_cae(u):
    """un servidor menos: relé que salta y tono que se desinfla. u = 0..1 tensión"""
    d = 0.16; s = eje(d); f = (330 + 260 * u) * np.exp(-s / 0.085) + 82
    y = np.tanh(np.sin(2 * np.pi * np.cumsum(f) / SR) * 1.8) * np.exp(-s / 0.045)
    c = tono(banco.get("toggle/heated-blanket"), rng.uniform(0.7, 0.95)); c = c[ataque(c):][: len(y)]; y[: len(c)] += c * 0.55
    return bordes(y, 0.0006, 0.03)


def teclazo(fuerte=0.0):
    """una tecla de portátil: muestra real distinta cada vez, con tono y fuerza propios"""
    fam = rng.choice(["asus-kbd-soft", "asus-kbd-medium", "asus-kbd-hard"], p=[0.45, 0.45, 0.1] if fuerte < 0.5 else [0.0, 0.35, 0.65])
    x = tono(banco.get(f"click/{fam}"), rng.uniform(0.93, 1.09))
    x = x[max(0, ataque(x) - 20):]
    n = seg(0.075); r = x.copy(); r[n:] *= 0.45                                            # la subida de la tecla, más floja que la bajada
    return bordes(filtra(r, bq("alto", 90), bq("agudos", 5000, 0.7, -2 + 3 * fuerte)), 0.0004, 0.02)


def pc_pitido(d, f=985):
    s = eje(d); y = sum(np.sin(2 * np.pi * f * h * s) / h for h in range(1, 12, 2))
    return bordes(filtra(y, bq("alto", 500), bq("campana", 2900, 1.5, 6), bq("bajo", 7000)), 0.0008, 0.004)


def lata(r=1.0):
    y = modos(0.16, [(1240 * r, 0.7, 0.028), (1980 * r, 1, 0.034), (2890 * r, 0.9, 0.026), (4120 * r, 0.8, 0.02), (5630 * r, 0.5, 0.014), (7300 * r, 0.3, 0.01), (420 * r, 0.6, 0.012)])
    c = ruido(0.01, bq("banda", 3000, 0.6)) * np.exp(-eje(0.01) / 0.002); y[: len(c)] += c
    return bordes(y, 0.0004, 0.02)


def golpe_cierre():
    s = eje(3.2); f = 41 + 9 * np.exp(-s / 0.3)
    y = np.tanh(np.sin(2 * np.pi * np.cumsum(f + 95 * np.exp(-s / 0.022)) / SR) * np.exp(-s / 0.42) * 2.0)
    y += 0.55 * sum(np.exp(-s / q) * np.sin(2 * np.pi * mt(m) * k * (1 + 0.0004 * k * k) * s) / k ** 1.3 for m, q in ((26, 0.9), (33, 0.7), (38, 0.6)) for k in range(1, 9)) / 2
    for n_, g, r in (("boom/boom_013", 0.4, 0.8), ("impact/impact_142", 0.5, 0.9), ("stamp/stamp_026", 0.35, 0.6)):
        x = tono(banco.get(n_), r); x = x[ataque(x):][: len(y)]; y[: len(x)] += g * x / np.abs(x).max()
    x = pegada(0.7, 0.15, 480, 0.7); y[: len(x)] += x * 0.9
    y = estereo(np.tanh(y)); b = metales((26, 33, 38, 45), 1.5, 1500, 260, 0.3); y[: len(b)] += b[: len(y)] * 0.9
    return bordes(con_sala(cola(bordes(y, 0.0004, 0.4), 1.2), NAVE, -8), 0.0004, 1.2)


def hace_efectos():
    dorm, jose, seco, grave = pista(), pista(), pista(), pista()   # cada una con su sala; 'seco' ya trae la suya
    def parte(s, x, que):
        """golpe que cae encima de una palabra: por debajo de 110 Hz no tapa la voz, así que esa cola va aparte y no se agacha"""
        i = ataque(x); b = filtra(x, bq("bajo", 110, 0.54), bq("bajo", 110, 1.31)); pon(grave, s - i / SR, b); pon(seco, s - i / SR, x - b); marca(s, que)
    # 1 · alarma y toque de dedo
    pon(seco, t["alarma"], alarma())
    pon(dorm, t["mano_movil"], tela(t["silencia"] - t["mano_movil"] - 0.1, 1100, 16), -36, 0.2)
    x = tono(banco.get("toggle/low-thumps"), 1.15); x[: seg(0.03)] += tono(banco.get("tap/tap_001"), 0.8)[: seg(0.03)] * 0.5
    pon(dorm, t["silencia"], x[: seg(0.08)], -25, 0.15, True, que="dedo en la pantalla: la alarma calla")
    # 2 · te incorporas, coges el portátil y lo abres
    d = t["giro_fin"] - t["giro"]
    pon(dorm, t["giro"] - 0.1, tela(d + 0.35, 1000, 22), -27, -0.2, que=None)
    pon(dorm, t["giro"] + 0.05, tela(d * 0.6, 2300, 30), -31, 0.35)
    s = np.linspace(0, 1, seg(d)); y = np.stack([barrido(d, lambda q: 260 + 1500 * np.sin(np.pi * np.clip(q / d, 0, 1)) ** 2, 0.85) for _ in range(2)], 1)
    paneo = np.stack([np.cos(s * np.pi / 2), np.sin(s * np.pi / 2)], 1)                   # el soplido cruza de izquierda a derecha
    pon(seco, t["giro"], bordes(y * paneo * (np.sin(np.pi * s) ** 2.4)[:, None], 0.01, 0.03), -23, que="soplido del giro (máximo a mitad)")
    for q, pan in ((0.0, -0.35), (0.035, 0.35)):
        x = tono(banco.get("toggle/low-thumps"), rng.uniform(0.95, 1.05))[: seg(0.075)]; pon(dorm, t["agarra"] + q, x, -27, pan, True, que="mano sobre el plástico" if not q else None)
        pon(dorm, t["agarra"] + q + 0.03, tela(0.13, 3200, 60, lambda u: (1 - u) ** 1.5), -36, pan)
    d = t["abierto"] - t["abre"]
    y = np.zeros(seg(d)); c = 0.0                                                          # bisagra: crujido seco a saltos
    while c < d - 0.05:
        u = c / d; r = modos(0.045, [(760 + 260 * u, 1, 0.007), (1480 + 300 * u, 0.8, 0.005), (2650, 0.5, 0.003), (4100, 0.3, 0.002)])
        i = seg(c); y[i:i + len(r)] += r[: len(y) - i] * rng.uniform(0.25, 1) * (np.sin(np.pi * min(1, u * 1.05 + 0.03)) ** 0.5 if u < 0.95 else 0.2)
        c += rng.uniform(0.7, 1.4) / (22 + 34 * np.sin(np.pi * u))
    pon(dorm, t["abre"], y + 0.12 * chirrido(d, lambda u: 520 + 210 * np.sin(np.pi * u), 37), -28, que="empieza la bisagra")
    pon(dorm, t["abre"], tono(banco.get("click/uhk-soft"), 0.8)[: seg(0.1)], -31, golpe=True)
    pon(dorm, t["abierto"], tono(banco.get("toggle/low-thumps"), 0.85)[: seg(0.08)], -33, golpe=True, que="tope de la tapa")
    x = banco.get("toggle/led-blacklight"); pon(dorm, t["teclado_on"], x, -26, golpe=True, que="se enciende el teclado")
    q = eje(0.5); z = (np.sin(2 * np.pi * 100 * q) + 0.5 * np.sin(2 * np.pi * 300 * q) + 0.3 * np.sin(2 * np.pi * 1900 * q)) * np.exp(-q / 0.12); pon(dorm, t["teclado_on"], bordes(z, 0.004, 0.05), -38)
    # 3 · teclado, datos y riser
    for a, ent, _ in teclas():
        rabia = 1.0 if a >= t["regalo_tecleo"] - 0.02 else 0.0
        if abs(a - t["regalo_enter"]) < 0.03: continue                                    # ese Enter va aparte, como un golpe
        pan = float(np.clip(rng.normal(0, 0.22), -0.45, 0.45))
        if ent:
            x = teclazo(1.0); e = tono(banco.get("click/asus-kbd-space"), rng.uniform(0.82, 0.9)); e = e[max(0, ataque(e) - 20):]; m = max(len(x), len(e))
            pon(dorm, a, np.pad(x, (0, m - len(x))) + np.pad(e, (0, m - len(e))), -23.5, 0.25, True, que="Enter")
        else: pon(dorm, a, teclazo(rabia), rng.uniform(-31, -28) + 3.5 * rabia, pan, True, que="tecla")
    fin_r = t["wannacry"] - F2
    pon(seco, t["logs"], datos(t["logs"], fin_r), -25, que="empiezan los datos y el riser")
    pon(seco, t["logs"], subida(t["logs"], fin_r), -15.5); marca(fin_r, "corte en seco antes del impacto")
    # caídas de servidores: cada salto de la etiqueta
    for q, (a, n) in enumerate((o["t"], o["n"]) for o in J.get("servidores", [])):
        if a < 0.1 or n == 0: continue
        u = tension(a)
        if abs(a - t["wannacry"]) < 0.02:                                                  # caen 19 de golpe: cascada de relés
            for i in range(19): pon(dorm, a + 0.07 + 0.55 * (i / 19) ** 1.4, servidor_cae(0.9 - 0.04 * i), -33 - 0.25 * i, rng.uniform(-0.8, 0.8))
            continue
        pon(dorm, a, servidor_cae(u), -36 + 11.5 * u ** 1.5, 0.35 * (-1) ** q, True, que=f"cae un servidor ({n})")
    # 4 · WANNACRY
    parte(t["wannacry"], fija(impacto_wannacry(), -9.5, 0.95), "IMPACTO wannacry")
    s = eje(1.6); y = (np.sin(2 * np.pi * 3420 * s) + 0.5 * np.sin(2 * np.pi * 3431 * s) + 0.25 * np.sin(2 * np.pi * 5130 * s)) * np.minimum(1, s / 0.06) * np.clip(1 - s / 1.5, 0, 1) ** 1.8
    pon(seco, t["wannacry"] + 0.03, y, -29)                                                 # pitido sordo de oído
    # 5 · opciones, cuenta atrás y mensaje del jefe
    entra = [t["opciones"]] + [t["opciones"] + 0.12 + i * (t["crono"] - t["opciones"] - 0.35) / 4 for i in range(4)]   # mismo reparto que Opciones.tsx
    for i in range(5):
        g = bombo(70 + 6 * i, 90, 0.22, 0.06, 0.5); x = tono(banco.get("stamp/stamp_022"), 1.0 + 0.05 * i); x = x[ataque(x):]; m = min(len(g), len(x)); g[:m] += x[:m] * 0.5
        pon(dorm, entra[i], g, -23.5 + (1.5 if i == 0 else 0), (0, -0.25, 0.25, -0.25, 0.25)[i], True, que=("entra la pregunta", "opción A", "opción B", "opción C", "opción D")[i])
    n = int(round(t["respuesta"] - t["crono"])); paso = (t["respuesta"] - t["crono"]) / n; reloj = pista()
    for k in range(n):
        sub = 4 if k == n - 1 else 2 if k >= n - 3 else 1
        for i in range(sub):
            pon(reloj, t["crono"] + (k + i / sub) * paso, tic(bool((k * sub + i) % 2)), -24.5 + 4.5 * (k + i / sub) / n - (2 if i % 2 else 0), 0.18 * (-1) ** (k * sub + i), que="tic" if i == 0 else "tic doble")
    seco += con_sala(reloj, PLACA, -17)
    for q, d in JEFE: pon(dorm, t["jefe"] + q, filtra(motor(d, 160, 0.5, False), bq("bajo", 750)), -22, 0.45, que="vibra el móvil sobre el edredón")
    # 6 · respuesta: campanilla de terminal, seca
    s = eje(0.7); y = np.zeros(len(s))
    for f, r, g in ((1174.7, 0.0, 0.75), (1760.0, 0.085, 1.0)):
        i = seg(r) if r else 0; q = s[: len(s) - i]
        y[i:] += g * (np.sin(2 * np.pi * f * q) * np.exp(-q / 0.16) + 0.35 * np.sin(2 * np.pi * f * 2.76 * q) * np.exp(-q / 0.05) + 0.16 * np.sin(2 * np.pi * f * 5.4 * q) * np.exp(-q / 0.02))
    y[: seg(0.004)] += ruido(0.004, bq("alto", 2000)) * 0.15
    pon(seco, t["respuesta"], con_sala(bordes(y, 0.0006, 0.1), PLACA, -20), -18.5, que="acierto: campanilla")
    pon(seco, t["explica1"] - 0.4, bordes(barrido(0.34, lambda q: 500 + 2600 * q, 0.7) * np.sin(np.pi * np.linspace(0, 1, seg(0.34))) ** 1.6, 0.01, 0.02), -33)   # la D sube
    for e, L in (("explica1", -27), ("explica2", -27)):
        pon(dorm, t[e], bombo(88, 70, 0.18, 0.05, 0.4), L, golpe=True, que=e)
    # 7 · tmux, who y el regalo
    pon(dorm, t["panel"], tono(banco.get("toggle/ps5-dull"), 0.9), -28, golpe=True, que="se parte la pantalla")
    pon(seco, t["panel"], bordes(barrido(0.22, lambda q: 700 + 5200 * q, 0.6) * np.sin(np.pi * np.linspace(0, 1, seg(0.22))) ** 1.5, 0.004, 0.02), -34)
    for i in range(2): pon(seco, t["who_sale"] + i * 0.05, bordes(np.sin(2 * np.pi * (1480, 1975)[i] * eje(0.035)) * np.exp(-eje(0.035) / 0.012), 0.0006, 0.006), -33, que="salen los usuarios" if not i else None)
    y = np.zeros(seg(0.75))                                                               # becario: dos notas de trompeta con sordina, "ua-uaaa"
    for a, m, d in ((0.0, 58, 0.15), (0.19, 57, 0.44)):
        s = eje(d); f = mt(m + (0.28 * np.sin(2 * np.pi * 6.2 * s) - 0.9 * (s / d) ** 2) * (d > 0.3)); ph = 2 * np.pi * np.cumsum(f) / SR
        fc = 420 + 1500 * np.sin(np.pi * np.clip(s / d * 1.15, 0, 1)) ** 1.6
        v = sum(np.sin(ph * h) / h ** 0.7 * (0.12 + np.exp(-((h * f - fc) / 520) ** 2)) for h in range(1, 18)); i = seg(a) - 1 if not a else seg(a)
        y[i:i + len(s)] += bordes(v, 0.012, 0.05)
    pon(seco, t["becario_marca"], con_sala(np.tanh(y * 0.8), PLACA, -19), -20, 0.1, True, que="acento cómico del becario")
    e = tono(banco.get("click/asus-kbd-space"), 0.72); e = e[ataque(e):]; y = np.zeros(seg(0.5)); y[: len(e)] += e
    y += 0.7 * np.pad(bombo(56, 120, 0.4, 0.09, 0.6), (0, len(y) - seg(0.4))) + 0.9 * np.pad(pegada(0.22, 0.032, 950, 0.25), (0, len(y) - seg(0.22)))
    for n_, g, r in (("stamp/stamp_020", 0.6, 0.8), ("impact/impact_118", 0.35, 0.8)):
        x = tono(banco.get(n_), r); x = x[ataque(x):][: len(y)]; y[: len(x)] += g * x / np.abs(x).max()
    pon(dorm, t["regalo_enter"], bordes(np.tanh(y * 1.2), 0.0005, 0.08), -15, 0.1, True, que="Enter del regalo: golpe", tope=0.8)
    a, b = t["regalo_enter"] + 0.05, t["corte_jose"]; d = b - a + 0.16; pico = (b - a) / d  # soplido de envío: su máximo es el corte
    u = np.linspace(0, 1, seg(d)); y = np.stack([barrido(d, lambda q: 380 * 14 ** np.clip(q / (b - a), 0, 1.1), 0.75) for _ in range(2)], 1)
    e = np.where(u < pico, (u / pico) ** 2.6, np.exp(-(u - pico) * d / 0.035))
    pon(seco, a, bordes(y * e[:, None], 0.01, 0.02), -18.5, que=None); marca(b, "corte a José: máximo del soplido")
    pon(seco, b, bombo(60, 90, 0.2, 0.05, 0.3), -22, golpe=True)
    # 8 · José
    c = t["calavera"]
    s = eje(0.9); f = 48 + 8 * np.exp(-s / 0.2)
    y = np.tanh(np.sin(2 * np.pi * np.cumsum(f + 140 * np.exp(-s / 0.016)) / SR) * np.exp(-s / 0.24) * 2.2)
    for n_, g, r in (("impact/impact_120", 0.6, 0.8), ("stamp/stamp_028", 0.35, 0.8), ("boom/boom_011", 0.4, 1.0)):
        x = tono(banco.get(n_), r); x = x[ataque(x):][: len(y)]; y[: len(x)] += g * x / np.abs(x).max()
    x = pegada(0.5, 0.10, 850, 0.6); y[: len(x)] += x * 1.1
    y = estereo(np.tanh(y * 1.1)); b = metales((38, 44, 50, 56), 0.8, 3000, 500); y[: len(b)] += b[: len(y)]
    parte(c, fija(con_sala(cola(bordes(y, 0.0004, 0.2), 0.8), NAVE, -11), -10, 0.95), "golpe de la calavera")
    for q, d in ((0.0, 0.30), (10 / FPS, 0.11), (15 / FPS, 0.11)): pon(jose, c + q, pc_pitido(d), -18, 0.3, que="pitido de BIOS")   # uno largo y dos cortos = fallo de vídeo; van con los destellos
    d = t["congela"] - c; y = np.zeros(seg(d)); k = 0; a = 0.03                              # alarma grave: bocina en tritono, un toque por latido de la luz
    while a < d - 0.1:
        for m in (38, 44): y_ = nota(m, 0.30 if not k else 0.52, 700 + 120 * k, 480 + 90 * k, 0.15, Q=1.6, a=0.03, r=0.08); i = seg(a); y[i:i + len(y_)] += y_[: len(y) - i]
        a = LATIDO[0] - 0.16 + k * LATIDO[1]; k += 1
    jose_al = estereo(np.tanh(y * 0.9)); pon(jose, c + 0.02, jose_al * np.linspace(0.6, 1, len(jose_al))[:, None], -22, que="alarma grave")
    s0 = t["susto"]
    pon(jose, s0 + 0.05, chirrido(0.32, lambda u: 640 + 620 * np.sin(np.pi * u ** 0.7) + 90 * u, 44, lambda u: np.sin(np.pi * u ** 0.6) ** 0.8), -20, -0.15, que="chirría la silla")
    pon(jose, s0 + 0.43, chirrido(0.18, lambda u: 980 - 380 * u, 52), -25, -0.15); pon(jose, s0 + 0.43, tono(banco.get("toggle/low-thumps"), 0.7)[: seg(0.1)], -24, -0.15, True)
    for i, q in enumerate(PIES): pon(jose, s0 + q, tono(banco.get(("stamp/stamp_025", "stamp/stamp_022")[i]), 0.85 + 0.1 * i), -20 - 2 * i, -0.3 + 0.15 * i, True, que="un pie al suelo")
    pon(jose, s0 + 0.09, lata(1.12)[: seg(0.07)], -27, 0.2, True, que="se le escapa la lata")
    for i, q in enumerate((0, BOTE_LATA, BOTE_LATA * 1.62, BOTE_LATA * 1.95)):                 # la lata: cada bote más corto y más flojo
        x = lata(1 + 0.05 * i); z = tono(banco.get(("impact/impact_113", "impact/impact_122", "impact/impact_065", "impact/impact_113")[i]), 0.9 + 0.06 * i); z = z[ataque(z):][: len(x)]; x[: len(z)] += z * 0.5
        if s0 + SUELO_LATA + q < t["congela"] - 0.05: pon(jose, s0 + SUELO_LATA + q, x, -17.5 - 3.0 * i, 0.4 + 0.08 * i, True, que=f"bote {i + 1} de la lata")
    a, b = t["zoom_gafas"], t["congela"]; d = b - a; u = np.linspace(0, 1, seg(d))            # la cámara se lanza a las gafas
    y = np.stack([barrido(d, lambda q: 190 * 30 ** np.clip(q / d, 0, 1) ** 1.3, 0.8) for _ in range(2)], 1) * 0.6
    z = np.zeros((len(u), 2))
    for j, m in enumerate((38, 44, 50, 53)):
        ph = 2 * np.pi * np.cumsum(mt(m + 14 * u ** 2.4 + 0.1 * j)) / SR; z += estereo(sum(np.sin(ph * h) / h for h in range(1, 12)), (-0.6, 0.6, -0.2, 0.3)[j])
    pon(seco, a, bordes((y + 0.30 * z * (0.6 + 0.4 * np.sin(2 * np.pi * np.cumsum(6 + 16 * u ** 2) / SR))[:, None]) * (0.12 + 0.88 * u ** 2.2)[:, None], 0.06, 0.003), -15.5, que="soplido hacia las gafas")
    marca(b, "se congela: silencio total")
    pon(seco, t["marcador"], golpe_cierre(), -12, tope=0.85, golpe=True, que="golpe grave de cierre")
    x = tono(banco.get("stamp/stamp_018"), 0.8); y = np.zeros(seg(0.4)); x = x[ataque(x):][: len(y)]; y[: len(x)] += x / np.abs(x).max(); z = bombo(62, 90, 0.35, 0.09, 0.4); y[: len(z)] += z * 0.9
    pon(seco, t["marcador"] + CIFRAS, con_sala(cola(y, 0.4), PLACA, -15), -17, 0, True, que="saltan las cifras del marcador")
    calla(dorm, t["corte_jose"] + 0.06, N / SR, 0.03)
    return con_sala(dorm, DORMITORIO, -17) + con_sala(jose, CUARTO, -13) + seco, grave


# ───────────────────────── AMBIENTE ─────────────────────────
def hace_ambiente():
    p = pista(); cj = t["corte_jose"]
    # noche: ciudad muy lejos y aire del cuarto
    d = cj; lento = 0.7 + 0.3 * np.interp(eje(d), np.arange(0, d + 3, 1.7), rng.uniform(0, 1, len(np.arange(0, d + 3, 1.7))))
    y = np.stack([ruido(d, bq("bajo", 180), bq("bajo", 260), bq("alto", 45)) * 5 + ruido(d, bq("banda", 420, 0.4)) * 0.5 + ruido(d, bq("bajo", 3200), bq("alto", 900)) * 0.12 for _ in range(2)], 1) * lento[:, None]
    pon(p, 0, bordes(y, 0.004, 0.004), -43)
    # ventilador del portátil: arranca suave y sube cuando la máquina sufre
    a = t["teclado_on"]; d = cj - a; s = eje(d); arr = 1 - np.exp(-s / 0.7); vel = 0.55 + 0.45 * arr
    y = barrido(d, lambda q: 500 + 420 * (1 - np.exp(-q / 0.7)), 0.8); ph = 2 * np.pi * np.cumsum(205 * vel) / SR
    y = (y + 0.10 * np.sin(ph) + 0.05 * np.sin(ph * 2) + 0.05 * np.sin(ph * 7)) * arr
    carga = np.interp(s + a, [t["logs"], t["wannacry"], t["respuesta"], t["respuesta"] + 1.5], [0, 5, 6, 0])
    pon(p, a, bordes(y * dB(carga), 0.05, 0.004), -37)
    # cuarto de José: ventiladores, zumbido de luces y su música apagada
    a, b = cj, t["congela"]; d = b - a; s = eje(d)
    y = np.stack([ruido(d, bq("bajo", 1100), bq("alto", 90)) + ruido(d, bq("banda", 480, 1.2)) * 0.6 for _ in range(2)], 1)
    y += estereo(0.10 * np.sin(2 * np.pi * 118 * s) + 0.07 * np.sin(2 * np.pi * 236.6 * s) + 0.05 * np.sin(2 * np.pi * 354 * s))
    pon(p, a, bordes(y, 0.002, 0.004), -30.5)
    z = sum(np.sin(2 * np.pi * 50 * h * s + h) * g for h, g in ((2, 1), (4, 0.6), (6, 0.5), (10, 0.25), (14, 0.15), (22, 0.08)))
    pon(p, a, bordes(z, 0.002, 0.004), -40, -0.4)
    d = t["apagon"] - a; m = pista(d + 0.1); bt = 60 / 128
    for k in range(-1, int(d / bt) + 1):
        q = k * bt + 0.2
        if q >= 0: pon(m, q, bombo(50, 120, 0.3, 0.12), g=1.0)
        r = (33, 33, 36, 31)[(k // 4) % 4]
        for i in (1, 2, 3): pon(m, max(0, q + i * bt / 4), nota(r + 12, bt / 4 * 0.8, 1500, 400, 0.05), g=0.5)
        for i in range(4): pon(m, max(0, q + i * bt / 4), nota((69, 72, 76, 79, 76, 72, 81, 76)[(k * 4 + i) % 8], 0.09, 3500, 900, 0.04, "cuadrada"), g=0.22, pan=0.3)
        pon(m, max(0, q + bt / 2), charles(), g=0.4)
    m = filtra(m, bq("bajo", 420, 0.6), bq("bajo", 700)) + 0.16 * filtra(m, bq("banda", 1500, 0.7))   # sale de unos cascos / de la otra punta
    pon(p, a, bordes(con_sala(m, CUARTO, -8), 0.004, 0.004), -26, que=None)
    return p


# ───────────────────────── MÚSICA (original) ─────────────────────────
def musica_tensa():
    """re menor, 120 bpm anclado a la cuenta atrás. Todo (capas, filtro, volumen) sigue la curva de tensión del reel"""
    fin, cr = t["respuesta"], t["crono"]; tot = pista(fin); capas = {k: pista(fin) for k in ("bajo", "arp", "col", "perc", "agudo")}
    nb = int(round((fin - cr) / 0.5)); bt = (fin - cr) / nb; st = bt / 4; compases = nb / 4
    AC = {"Dm": (38, (62, 65, 69, 74, 77), 1), "Bb": (34, (62, 65, 70, 74, 77), 7), "Gm": (31, (62, 67, 70, 74, 79), 7), "A": (33, (61, 64, 67, 69, 73, 76), 1)}
    plan = ("Dm", "Dm", "Bb", "Gm", "A")
    def armonia(s):
        if s < cr - 1e-3: return "Dm"
        return plan[min(4, int((s - cr + 1e-3) / bt / 4 / compases * 5))]
    BAJO = ((0, 1), None, (0, .55), (0, .75), None, (0, .6), (12, .95), None, (0, .8), None, (0, .55), (0, .75), (12, 1), None, ("a", .85), (0, .6))
    ARP = (0, 2, 1, 3, 2, 4, 3, 2, 1, 3, 2, 4, 3, 1, 2, 0)
    wc = t["wannacry"]; bombos = []
    k0 = -int(np.floor((cr - t["giro_fin"]) / st))
    for k in range(k0, nb * 4):
        s = cr + k * st; T = tension(s); p16, p4 = k % 16, k % 4; raiz, ar, apro = AC[armonia(s)]
        if wc - F2 - 0.02 < s < t["opciones"] + 0.35: continue                            # del impacto a las opciones solo queda el colchón
        # latido -> bombo a negras
        if T < 0.66:
            if p16 in (0, 8) or (p16 in (1, 9) and T > 0.2): pon(capas["perc"], s + (0.07 if p16 % 8 else 0), bombo(52, 40, 0.26, 0.08, 0.05), g=(0.55 if p16 % 8 == 0 else 0.38) * (0.6 + T))
        elif p4 == 0 or (k >= nb * 4 - 8 and p4 == 2):
            pon(capas["perc"], s, bombo(49, 115, 0.3, 0.11, 0.35), g=0.95); bombos.append(s)
        # bajo: primero corcheas oscuras, luego semicorcheas
        n = BAJO[p16]
        if n and T > 0.2 and (T > 0.38 or p16 % 2 == 0) and s < fin - 0.01:
            m = raiz + (apro if n[0] == "a" else n[0]); m += 12 if m < 33 else 0
            fc = 150 + 620 * T ** 1.6
            dn = st * (0.86 if n[1] < 0.9 else 1.05)
            y = nota(m, dn, fc * (1.6 + 2.2 * n[1] * T), fc, 0.055, Q=1.0 + 1.3 * T) + 0.8 * nota(m, dn, fc * 2.2, fc, 0.05, "cuadrada", Q=1.0, desaf=0.09)
            pon(capas["bajo"], s, np.tanh(y * (0.6 + 0.7 * T)), g=n[1] * (0.45 + 0.55 * T))
        # arpegio oscuro
        if T > 0.40 and (s >= cr or s < wc):
            m = ar[ARP[p16] % len(ar)] + (12 if T > 0.9 and p16 % 8 == 6 else 0); fc = 500 + 3400 * T ** 3
            pon(capas["arp"], s, nota(m, st * 0.75, fc * 2.4, fc * 0.8, 0.05, "cuadrada", Q=1.8, a=0.0015, r=0.02, polos=2), g=(0.5, 0.32, 0.42, 0.34)[p4] * (0.25 + T), pan=0.35 * (-1) ** k)
        # platos y palmada, solo en la cuenta atrás
        if s >= cr:
            if T > 0.72 and p4 == 2: pon(capas["perc"], s, charles(0.12, 0.035, 6500), g=0.42 + 0.5 * (T - 0.7), pan=0.2)
            if T > 0.80 and p4 != 2: pon(capas["perc"], s, charles(), g=(0.16, 0.28, 0, 0.28)[p4] * (1 + T), pan=-0.25)
            if T > 0.76 and k % 8 == 4: pon(capas["perc"], s, con_sala(cola(palmada(), 0.5), PLACA, -13), g=0.8)
    # redoble que aprieta en el último segundo
    q = max(cr, fin - 2 * bt); i = 0
    while q < fin - 0.02:
        u = 1 - (fin - q) / (2 * bt); y = bordes(ruido(0.09, bq("banda", 1900, 0.5)) * np.exp(-eje(0.09) / 0.03) + modos(0.09, [(196, 2.2, 0.03), (330, 1.2, 0.02)]), 0.0006, 0.02)
        pon(capas["perc"], q, y, g=0.08 + 0.45 * u ** 1.5, pan=0.1 * (-1) ** i); q += st if u < 0.5 else st / 2; i += 1
    # colchón: re grave desde el principio, acordes en la cuenta atrás
    def filtro(a, b): return lambda u: 170 + 1500 * np.interp(a + u * (b - a), _ten[:, 0], _ten[:, 1]) ** 2.4
    a = 0.0; pon(capas["col"], a, acorde((26, 38, 45), wc - F2 - a, filtro(a, wc), 1.2, 0.004, 9) * 1.1)
    pon(capas["col"], wc, acorde((26, 38, 39), cr - wc + 0.15, lambda u: 210 + 170 * np.sin(2 * np.pi * 2.0 * u * (cr - wc)) ** 2 + 260 * u ** 2, 0.12, 0.2, 9) * 1.2)   # rojo que late: re contra mi bemol
    for i, c in enumerate(plan):
        a, b = cr + (fin - cr) * i / 5, cr + (fin - cr) * (i + 1) / 5; raiz, ar, _ = AC[c]
        pon(capas["col"], a, acorde((raiz + 12,) + ar[:3], b - a + (0.08 if i < 4 else 0), filtro(a, b), 0.05, 0.08 if i < 4 else 0.003, 14) * (0.75 + 0.35 * i / 4))
    # cuerda aguda disonante que aparece con la tensión muy alta
    a = cr + (fin - cr) * 0.46; d = fin - a; u = np.linspace(0, 1, seg(d)); y = acorde((81, 82, 88), d, lambda q: 1500 + 4500 * q, 1.2, 0.003, 5)
    pon(capas["agudo"], a, 1.7 * y * ((0.7 + 0.3 * np.sin(2 * np.pi * (6 + 5 * u) * u * d)) * (0.1 + 0.9 * u ** 1.6))[:, None], g=0.55)
    a = fin - 4 * bt; d = fin - a; y = np.stack([barrido(d, lambda q: 500 * 14 ** (q / d), 0.7) for _ in range(2)], 1); pon(capas["agudo"], a, bordes(y * (np.linspace(0, 1, len(y)) ** 2.2)[:, None], 0.05, 0.003), g=0.16)
    # el bombo aparta al resto
    s = np.arange(len(tot)) / SR; hueco = np.ones(len(tot))
    for b in bombos: i = int(b * SR); q = s[i:i + seg(0.4)] - s[i]; hueco[i:i + len(q)] = np.minimum(hueco[i:i + len(q)], 1 - 0.62 * np.exp(-q / 0.085))
    capas["arp"] = eco(capas["arp"], bt * 0.75, 4, 0.46)
    bajo = filtra(capas["bajo"], bq("alto", 34), bq("campana", 900, 0.8, 3))
    tot = bajo * hueco[:, None] * 0.95 + con_sala(capas["arp"], PLACA, -11) * hueco[:, None] ** 0.6 * 0.85 + capas["col"] * hueco[:, None] * 0.55 + capas["perc"] * 0.95 + con_sala(capas["agudo"], PLACA, -9) * 0.5
    # nivel: lo manda la tensión, no la suma de capas (por tramos de 1 s, suave)
    L = lufs(media(potencia_k(tot), 1.2)); quiero = np.interp(s, *zip(*[(0, -40), (t["silencia"], -37), (t["abierto"], -31), (t["logs"], -28), (wc - F2, -24), (wc, -26), (t["opciones"], -24), (cr, -21.5), (t["jefe"], -19.5), (fin - 1.5, -17.5), (fin, -16.5)]))
    corr = np.clip(quiero - L, -30, 14); k = 441; c = corr[::k]; v = np.hanning(61); v /= v.sum(); c = np.convolve(np.pad(c, 30, "edge"), v, "valid")
    tot *= dB(np.interp(np.arange(len(tot)), np.arange(len(c)) * k, c))[:, None]
    y = pista(); y[: len(tot)] = bordes(tot, 0.01, 0.003)
    marca(fin, "la música tensa corta")
    return y


def musica_chula():
    """re blues con swing, 90-100 bpm: contrabajo, chasquidos, escobilla, piano eléctrico y una guitarrita. Acaba justo en el Enter"""
    a, b = t["explica1"], t["regalo_enter"]; dur = b - a
    op = [n for n in range(4, 41) if 90 <= 60 * n / dur <= 100]; nb = min(op or [max(4, round(dur * 96 / 60))], key=lambda n: (n % 4, abs(60 * n / dur - 96)))
    bt = dur / nb; ini = t["respuesta"]; p = {k: pista(b - ini) for k in ("bajo", "bat", "tec", "gui")}
    X = lambda k: a - ini + k * bt                                                        # pulso -> segundo dentro del tramo (.64 = corchea con swing)
    def B(k, m, v, d=0.8, des=0.0):
        if X(k) >= 0 and k < nb: pon(p["bajo"], X(k), pulsada(m, max(0.12, d * bt), 1.0, 1.0, des), g=v)
    B(-1, 45, .7, .5); B(-.36, 48, .6, .34)                                               # entrada
    L1 = ((0, 38, 1, .9), (1, 45, .5, .45), (1.64, 41, .6, .34), (2, 43, .85, .6), (2.64, 44, .6, .34), (3, 45, .9, .6), (3.64, 48, .6, .34))
    L2 = ((0, 50, .95, 1.4), (1.64, 48, .6, .34), (2, 45, .85, .6), (2.64, 43, .6, .34), (3, 41, .8, .6), (3.64, 36, .65, .34))
    L3 = ((0, 38, 1, .6), (.64, 38, .45, .3), (1.64, 45, .6, .34), (2, 44, .85, .6), (2.64, 43, .6, .34), (3, 41, .85, .6), (3.64, 40, .6, .34))
    LF = ((0, 41, .9, .8), (1, 43, .95, .8), (2, 44, 1, .5), (2.5, 44, .8, .4), (3, 45, 1, .45), (3.5, 48, 1, .4))          # sube hasta el Enter
    off = nb % 4
    for q in range(-(1 if off else 0), nb // 4):
        base = off + q * 4; linea = LF if q == nb // 4 - 1 else (L1, L2, L3)[q % 3]
        for k, m, v, d in linea: B(base + k, m, v, d, -1.0 if k == 0 and linea is not LF else 0.0) if base + k >= 0 else None
    quieto = lambda s: t["who_sale"] - 0.08 < s + ini < t["becario_marca"] + 0.75           # aquí se lee la pantalla
    for k in range(-1, nb):
        s = X(k); fuerte = (k - off) % 4
        if s < 0: continue
        if fuerte in (1, 3) and not (quieto(s) and fuerte == 1):
            x = con_sala(cola(chasquido(), 0.35), PLACA, -15); pon(p["bat"], s, x, g=1.7, pan=-0.12); pon(p["bat"], s + 0.007, chasquido(), g=0.7, pan=0.4)
        if quieto(s): continue
        if fuerte in (0, 2) and k >= 0: pon(p["bat"], s, bombo(54, 60, 0.24, 0.08, 0.1), g=0.5)
        for q, v in (((0, .50),) if fuerte in (0, 2) else ((0, .62), (.64, .46))):
            pon(p["bat"], X(k + q), charles(0.13, 0.04, 6000), g=v, pan=0.3)
        if k >= nb - 4:                                                                    # la rabia: caja con escobilla cada vez más llena
            for q in (0, .32, .64) if k < nb - 1 else (0, .25, .5, .75): pon(p["bat"], X(k + q), ruido(0.07, bq("banda", 2600, 0.5)) * np.exp(-eje(0.07) / 0.022), g=0.12 + 0.12 * (k + 4 - nb), pan=-0.15)
    def acorde_tec(ms, d):
        s = eje(d); y = sum(np.sin(2 * np.pi * mt(m) * s + 1.1 * np.exp(-s / 0.09) * np.sin(2 * np.pi * mt(m) * s)) * np.exp(-s / 0.35) + 0.12 * np.sin(2 * np.pi * mt(m) * 7 * s) * np.exp(-s / 0.03) for m in ms)
        return bordes(y, 0.002, 0.05)
    for q in range(nb // 4 - 1):
        for k, ms in (((0, (65, 69, 72, 76)), (1.64, (65, 69, 72, 76))) if q % 2 == 0 else ((.64, (65, 71, 76)), (2.64, (65, 69, 72, 76)))):
            s = X(off + q * 4 + k)
            if not quieto(s): pon(p["tec"], s, acorde_tec(ms, 0.24), g=0.34, pan=-0.35)
    for k, m, d in ((.64, 65, .3), (1, 67, .5), (1.64, 68, .3), (2, 69, .5), (2.64, 72, .3), (3, 74, .9), (4.64, 74, .3), (5, 72, .5), (5.64, 69, .3), (6, 68, .3), (6.64, 67, .3), (7, 65, .9)):   # la frasecita chula
        s = X(off + k)
        if s + ini < min(t["who_sale"] - 0.1, t["n5_s"]) and off + k < nb:
            y = pulsada(m, max(0.25, d * bt), 1.25, 0.55, -0.8 if m == 74 else 0); y = y * (1 + 0.22 * np.sin(2 * np.pi * 5.6 * eje(len(y) / SR)[: len(y)])); pon(p["gui"], s, y, g=0.42, pan=0.3)
    tot = filtra(p["bajo"], bq("campana", 700, 0.9, 3), bq("alto", 38)) * 0.9 + p["bat"] * 0.8 + con_sala(filtra(p["tec"], bq("bajo", 3500)), PLACA, -14) + con_sala(eco(p["gui"], bt * 0.64, 2, 0.3), PLACA, -12)
    y = pista(); tot = fija(tot, -18.0, 0.7); i = int(round(ini * SR)); y[i:i + len(tot)] = bordes(tot, 0.002, 0.004)[: N - i]
    marca(a, f"entra el ritmo chulesco ({60 / bt:.1f} bpm, {nb} pulsos hasta el Enter)")
    return y


def musica_cola():
    """colchón suave bajo la despedida"""
    a = t["marcador"] + 0.25; d = N / SR - a; y = acorde((38, 45, 53, 57, 64), d, lambda u: 620 - 260 * u, 1.4, 1.4, 10)
    p = pista(); pon(p, a, con_sala(y, PLACA, -10), -27, que="cola suave"); return p


def musica_adnan():
    """su canción de fondo, de principio a fin: baja con la voz y se abre en la cuenta atrás"""
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", MUSICA, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(r, np.float32).astype(float).reshape(-1, 2)
    if len(x) < N: x = np.tile(x, (int(np.ceil(N / len(x))), 1))
    x = x[:N] * dB(MUSICA_LUFS - integrado(x[:N])); s = MUSICA_SOLA - MUSICA_LUFS
    return bordes(x * curva([(0, 0), (t["wannacry"], 2), (t["opciones"], s * 0.5), (t["crono"], s * 0.7), (t["respuesta"] - 0.1, s), (t["respuesta"], s * 0.6), (t["who_sale"], 2), (t["corte_jose"], 0), (N / SR, 0)]), 0.3, 1.2)


# ───────────────────────── MEZCLA ─────────────────────────
def suaviza(c, k):
    v = np.hanning(2 * k + 3)[1:-1]; v /= v.sum(); return np.convolve(np.pad(c, k, "edge"), v, "valid")


def maximo(c, k):
    return np.lib.stride_tricks.sliding_window_view(np.pad(c, k, "edge"), 2 * k + 1).max(1)


def guarda_voz(voz, otras, grave):
    """baja música, efectos y ambiente cuando hay voz, lo justo para que quede MARGEN dB por encima (control cada 5 ms)"""
    k = 220; v = potencia_k(voz); n = N // k
    V, Vc = lufs(media(v, 0.3))[::k][:n], lufs(media(v, 0.03))[::k][:n]
    habla = maximo((Vc > VOZ_LUFS - 19).astype(float), 14); marg = np.full(n, MARGEN); seg_c = np.arange(n) * k / SR
    def baja_de(x, d):
        """los dos golpes (wannacry y calavera) tapan un instante a propósito y se retiran en curva durante d segundos"""
        m = marg.copy(); R = lufs(media(potencia_k(x), 0.1))[::k][:n]
        for e in ("wannacry", "calavera"):
            q = (seg_c >= t[e] - 0.04) & (seg_c < t[e] + d); m[q] = np.interp(seg_c[q] - t[e], [0, 0.12, d], [-9, -6, MARGEN + (3 if x is grave else 0)])
        return suaviza(maximo(np.where(habla > 0, np.maximum(0, m - (V - R)), 0), 9), 9)
    base = suaviza(maximo(habla, 12), 24)
    baja = baja_de(sum(otras.values()), 0.32)
    def despacio(c, tau):
        """vuelve poco a poco cuando calla la voz, para que no bombee"""
        y, g, q = c.copy(), 0.0, np.exp(-k / SR / tau)
        for i, v in enumerate(c): g = max(v, g * q); y[i] = g
        return y
    dura = lambda c: dB(-np.interp(np.arange(N), np.arange(n) * k + k / 2, c))[:, None]
    for nombre, extra in (("musica", 4.0), ("efectos", 0.0), ("ambiente", 2.0)):
        otras[nombre] *= dura(suaviza(despacio(baja + base * extra, 0.30), 6) if nombre != "efectos" else baja)
    otras["efectos"] += grave * dura(baja_de(grave, 0.6))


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


def main():
    voz = hace_voz()
    efectos, grave = hace_efectos()
    otras = dict(musica=musica_adnan() if MUSICA else musica_tensa() + musica_chula() + musica_cola(), efectos=efectos, ambiente=hace_ambiente())
    guarda_voz(voz, otras, grave)
    for a, b in ((t["wannacry"] - F2, t["wannacry"]), (t["apagon"], t["calavera"]), (t["congela"], t["marcador"])):   # los tres silencios
        for k, p in otras.items(): calla(p, a, b, sube=0 if k == "efectos" else 0.004)
    P = dict(voz=voz, **otras); fin = seg(0.35)
    for p in P.values(): p[-fin:] *= (np.cos(np.linspace(0, np.pi / 2, fin)) ** 2)[:, None]
    x = sum(P.values()); env = pico_real(x); g = dB(OBJETIVO - integrado(x))
    for _ in range(4):
        lim, red = limita(env, g); L = integrado(x * lim[:, None] * g); g *= dB(OBJETIVO - L)
        if abs(OBJETIVO - L) < 0.03: break
    lim, red = limita(env, g); G = (lim * g)[:, None]; y = x * G; tp = 20 * np.log10(pico_real(y).max())
    escribe(os.path.join(ROOT, "public/mix/guardia-3am.wav"), y)
    for k, p in P.items(): escribe(os.path.join(PISTAS, f"{k}.wav"), p * G, 24)
    MARCAS.sort(key=lambda m: m["t"]); json.dump(MARCAS, open(os.path.join(PISTAS, "marcas.json"), "w"), ensure_ascii=False, indent=0)
    print(f"mezcla {N / SR:.2f} s · {integrado(y):.2f} LUFS · pico real {tp:.2f} dBTP · {len(MARCAS)} marcas · {time.time() - T0:.1f} s")
    paso = int(0.5 * SR / 32); r = red[: len(red) // paso * paso].reshape(-1, paso).max(1)
    print("el limitador quita: " + ", ".join(f"{r[i]:.1f} dB en {i / 2:.1f} s" for i in np.argsort(-r)[:6]) + f" · más de 1 dB el {100 * np.mean(red > 1):.0f} % del tiempo")
    if os.environ.get("GUARDAR") == "1": banco.guardar()


if __name__ == "__main__":
    main()
