"""Mezcla de sonido de whatsapp-oficina (N03): voz + música original + efectos + ambiente. Todo anclado a tiempos.json.

Uso (desde proyecto/):   .venv/bin/python tools/reels/whatsapp-oficina/mezcla.py
  REVISA=1 ...    mide la mezcla ya hecha (voz sobre el fondo, frase a frase y palabra a palabra)      REVISA=2 ...  y además la escucha Whisper
  GUARDAR=1 ...   apunta en el banco los sonidos usados (solo en la versión final)
Salida:  public/mix/whatsapp-oficina.wav  (44,1 kHz estéreo, -14 LUFS, pico real <= -1,5 dB, dura justo los fotogramas del reel)
         W/audios/pistas/{voz,musica,efectos,ambiente}.wav  (24 bits; sumadas dan la mezcla)  y  marcas.json (qué suena y cuándo)
De dónde sale: las herramientas y la música de tensión (re menor, sube y se corta en la respuesta), de guardia-3am; la voz, el sello, el plop y las
sillas, de delete-sin-where. Lo propio: los mensajes, los toques en el móvil, la sesión que se cierra, la campanita del jefe y el contrabajo de José.
"""
import json, os, subprocess, sys, time, wave
from functools import lru_cache
import numpy as np

T0 = time.time()
AQUI = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(AQUI, "../../.."))
W = os.path.abspath(os.path.join(ROOT, "../../2026-12-29_whatsapp-oficina"))
PISTAS = os.path.join(W, "audios/pistas")
SALIDA = os.path.join(ROOT, "public/mix/whatsapp-oficina.wav")
sys.path.insert(0, os.path.join(ROOT, "tools"))
from sfx_banco import Banco

SR = 44100
VOZ_LUFS = -16.0
MARGEN = 13.0                           # dB que la voz queda por encima de todo lo demás cuando habla
OBJETIVO, TECHO = -14.0, -1.8           # LUFS integrados y pico real (dBTP) de la mezcla
J = json.load(open(os.path.join(ROOT, "src/reels/whatsapp-oficina/tiempos.json"), encoding="utf-8"))
t, FPS = J["t"], J["fps"]
N = int(round(J["frames"] / FPS * SR))
F2 = 2 / FPS
banco = Banco("whatsapp-oficina")
rng = np.random.default_rng(2341)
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


DORMITORIO, OFI, VACIA = sala(0.32, 0.4, 0.004, 5000, 3), sala(0.46, 0.55, 0.008, 5400, 3), sala(1.0, 1.2, 0.016, 4600, 5)      # tu cuarto; la oficina; y la oficina sin nadie
PLACA = sala(1.1, 1.3, 0.012, 7000, 9)

_ten = np.array(J["tension"], float)
def tension(s): return float(np.interp(s, _ten[:, 0], _ten[:, 1]))


# ───────────────────────── VOZ ─────────────────────────
def lee_voz(nombre):
    with wave.open(os.path.join(ROOT, f"public/voice/whatsapp-oficina_{nombre}.wav")) as w:
        assert w.getframerate() == SR and w.getsampwidth() == 2
        x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float) / 32768
    return np.concatenate([x, np.zeros(max(0, N - len(x)))])[:N]


def iguala(y, fuerza=0.65, tope=9.0):
    """la mano en el fader: acerca cada palabra al nivel de la frase (Ricky susurra «borrar un cliente» y dice «Uno»: 15 dB de diferencia)"""
    k = 441; p = potencia_k(y); L = lufs(media(p, 0.22))[::k]; suena = L > np.percentile(L, 90) - 24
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


FRASES = ["n1", "n2", "n3", "n4", "n5", "n6", "j1", "n7", "n8", "n9"]
SUSURRO = ("n1", "n2", "n3", "n6", "n8")


def hace_voz():
    """todas las frases al mismo volumen (las tomas vienen con 11 dB de diferencia) y, dentro de cada una, el susurro y la voz también"""
    v = pista(); pistas_ = dict(n=lee_voz("narrador"), j=lee_voz("jose"))
    for k in FRASES:
        x = pistas_[k[0]]; a, b = max(0, seg(max(1e-5, t[f"{k}_s"] - 0.03))), min(N, seg(t[f"{k}_e"] + 0.06))
        y = bordes(x[a:b], 0.004, 0.03)
        fs = [bq("alto", 82, 0.54), bq("alto", 82, 1.31), bq("gira", 180, 0.7), bq("gira", 420, 0.7)]      # paso alto, e iguala picos de arriba y abajo
        if k[0] == "j": fs += [bq("campana", 350, 0.9, -1.5), bq("campana", 2600, 0.9, 1.5)]
        elif k not in SUSURRO: fs += [bq("graves", 190, 0.7, 1.5), bq("campana", 3200, 0.8, 1.4)]
        else: fs += [bq("campana", 2600, 0.7, 2.0)]
        y = filtra(cola(y, 0.05), *fs); y = y / np.sqrt(np.mean(y[np.abs(y) > 0.02 * np.abs(y).max()] ** 2)) * dB(-18)
        y = iguala(y, 0.65 if k in SUSURRO else 0.4)
        if k in SUSURRO: y = quita_eses(y)
        y = comprime(y); y = doma(y); y = estereo(y) * dB(VOZ_LUFS - integrado(estereo(y)))
        if k == "j1": y = con_sala(cola(y, 0.9), VACIA, -11.5)                             # José sí está en la sala, y la sala está vacía
        pon(v, a / SR, y)
    return v


# ───────────────────────── EFECTOS: fábrica ─────────────────────────
_hecho = {}


def guarda(f):
    """las notas se repiten cientos de veces: cada una se hace una sola vez"""
    def g(*a, **k):
        c = (f.__name__, a, tuple(sorted(k.items())))
        if c not in _hecho: _hecho[c] = f(*a, **k)
        return _hecho[c]
    return g


def junta(d, *capas):
    """suma sonidos alineados por su ataque, cada uno con su pico a 1: (sonido o nombre del banco, ganancia, tono)"""
    y = np.zeros(seg(d))
    for x, g, r in capas:
        if isinstance(x, str): x = banco.get(x)
        if r != 1: x = tono(x, r)
        x = x[max(0, ataque(x) - 8):][: len(y)]; y[: len(x)] += g * x / np.abs(x).max()
    return bordes(y, 0.0004, min(0.05, d * 0.3))


def pegada(d, cae, f=700):
    """la parte de un golpe que se oye en el altavoz de un móvil: 300-2500 Hz, sucia y corta"""
    s = eje(d); y = ruido(d, bq("banda", f, 0.45), bq("bajo", f * 5)); y = y / np.abs(y).max() * np.exp(-s / cae)
    y += 0.8 * np.exp(-s / (cae * 0.8)) * sum(np.sin(2 * np.pi * h * (150 * s - 6 * np.exp(-s / 0.03))) / h ** 0.6 for h in range(2, 9)) / 3
    return bordes(np.tanh(y * 1.8), 0.0004, 0.02)


def grave_(f0, f1, cae, d=0.6, fuerza=2.0):
    """golpe grave: de f1 cae a f0 en un suspiro"""
    s = eje(d); return bordes(np.tanh(np.sin(2 * np.pi * np.cumsum(f0 + (f1 - f0) * np.exp(-s / 0.018)) / SR) * np.exp(-s / cae) * fuerza), 0.0006, d * 0.3)


def corta(x, r=1.0):
    """muestra del banco desde su ataque, a pico 1"""
    x = tono(x, r) if r != 1 else x; x = x[max(0, ataque(x) - 12):][: seg(0.15)]; return bordes(x, 0.0004, 0.03) / np.abs(x).max()


def cruje(d, r0, r1, f=1.0, chilla=0.3, forma=lambda u: np.sin(np.pi * u) ** 0.5):
    """la junta de una silla: se agarra y se suelta de r0 a r1 veces por segundo, y cada tirón hace sonar el armazón"""
    s = eje(d); u = s / d; k = int(d * 34) + 3; r = (r0 + (r1 - r0) * np.sin(np.pi * np.clip(u * 0.85, 0, 1)) ** 1.3) * (1 + 0.20 * np.interp(s * 34, np.arange(k), rng.standard_normal(k)))
    tr = np.zeros(len(s)); q = np.flatnonzero(np.diff(np.floor(np.cumsum(np.maximum(r, 8)) / SR)) > 0); tr[q] = rng.uniform(0.35, 1, len(q)) * forma(u)[q]
    c = modos(0.05, [(430 * f, 1, 0.007), (790 * f, 1.0, 0.007), (1310 * f, 0.9, 0.006), (2120 * f, 0.6, 0.004), (3350 * f, 0.3, 0.002)]); m = nfft(len(tr) + len(c)); y = np.fft.irfft(np.fft.rfft(tr, m) * np.fft.rfft(c, m), m)[: len(s)]
    ph = 2 * np.pi * np.cumsum(r * 6.0 * f) / SR; y += chilla * forma(u) * (np.sin(ph) + 0.5 * np.sin(2 * ph + 1) + 0.3 * np.sin(3 * ph + 2)) * np.abs(np.sin(np.pi * np.cumsum(r / 3) / SR)) * 0.6
    return bordes(y, 0.003, 0.03)


def silla(i, d=0.60, peso=1.0):
    """alguien gira la silla: suelta el pie, cruje, roza la ropa y llega al tope con un rebote. Cada silla (i) tiene su voz"""
    g = np.random.default_rng(100 + i); f = 0.80 + 0.045 * ((i * 5) % 14); y = np.zeros(seg(d + 0.30)); x = cruje(d * 0.86, g.uniform(38, 60), g.uniform(105, 175), f, g.uniform(0.15, 0.5))
    y[seg(0.03):seg(0.03) + len(x)] += 0.9 * x / np.abs(x).max()
    for a, v, k in ((0.0, 0.8 * peso, 0.62), (d - 0.04, 0.7 * peso, 0.55), (d + 0.09, 0.28 * peso, 0.7)):
        q = junta(0.16, (f"toggle/heated-blanket_0{1 + (i + int(a > 0)) % 7}", 0.6, k), (modos(0.14, [(148 * f, 1, 0.022), (312 * f, 0.8, 0.016), (690 * f, 0.4, 0.008)]), 1, 1)); j = seg(a) if a else 0; y[j:j + len(q)] += v * q
    r = tela(d, 1000 + 60 * i, 20); y[: len(r)] += 0.22 * r / np.abs(r).max()
    return bordes(y, 0.0008, 0.05)


def cristal(m, d=0.9, q=0.34):
    """nota suave, de cristal frotado"""
    s = eje(d); f = mt(m); return bordes((np.sin(2 * np.pi * f * s) + 0.25 * np.sin(2 * np.pi * 2.76 * f * s) * np.exp(-s / 0.05) + 0.18 * np.sin(4 * np.pi * f * s)) * np.exp(-s / q), 0.010, d * 0.35)


def sello():
    """sello de caucho sobre papel, con el muelle que vuelve"""
    y = junta(0.45, (grave_(74, 150, 0.06, 0.4, 1.6), 0.9, 1), ("stamp/stamp_021", 0.9, 0.78), ("impact/impact_133", 0.7, 0.85), ("toggle/ps5-double_04", 0.6, 0.75), (pegada(0.25, 0.04, 720), 1.1, 1)); q = junta(0.14, ("toggle/sd-squelchy_03", 1, 0.8)); k = seg(0.13); y[k:k + len(q)] += 0.28 * q
    return con_sala(cola(np.tanh(y * 1.1), 0.4), OFI, -14)


def corcho():
    """plop seco: el cliente de prueba, que también ha vuelto"""
    s = eje(0.12); y = np.sin(2 * np.pi * np.cumsum(300 + 720 * np.clip(s / 0.028, 0, 1) ** 1.5) / SR) * np.exp(-s / 0.020); return junta(0.16, (y, 1.0, 1), ("pop/pop_006", 0.6, 0.75), (modos(0.06, [(170, 1, 0.012)]), 0.5, 1))


@guarda
def rhodes(m, fuerza=0.4, d=1.6):
    """piano eléctrico: una varilla que casi es un seno y una campanita que se muere enseguida"""
    f = mt(m); s = eje(d); q = min(2.2, 1.3 * (330 / f) ** 0.5); i = (0.35 + 1.1 * fuerza) * np.exp(-s / 0.45)
    y = np.sin(2 * np.pi * f * s + i * np.sin(2 * np.pi * f * s)) * np.exp(-s / q) + (0.05 + 0.12 * fuerza) * np.sin(2 * np.pi * f * 6.27 * s) * np.exp(-s / 0.06) + 0.10 * np.sin(2 * np.pi * f * 2.003 * s) * np.exp(-s / (q * 0.5))
    return bordes(y, 0.004, min(0.12, d * 0.3))


def tic(grave=False, d=0.09):
    """tic metálico de reloj"""
    r = 0.79 if grave else 1.0
    y = modos(d, [(2960 * r, 1, 0.013), (4430 * r, 0.8, 0.017), (6170 * r, 0.6, 0.011), (8350 * r, 0.4, 0.008), (1180 * r, 0.5, 0.007)])
    c = ruido(0.004, bq("alto", 2500)) * np.exp(-eje(0.004) / 0.0009); y[: len(c)] += c * 1.5
    return bordes(y, 0.0003, 0.01)


def tecla(x=None, f=1.0):
    """el teclado mecánico de tu mesa: el mismo que usa José en la serie"""
    return corta(banco.get(x or "click/hi75-medium"), rng.uniform(0.95, 1.05) * f)


def intro():
    """el Intro con ganas"""
    y = junta(0.5, ("click/hi75-space", 1.0, 0.80), ("click/halo-hard_02", 0.7, 0.84), (modos(0.3, [(126, 1, 0.045), (243, 0.8, 0.03), (418, 0.5, 0.018), (905, 0.35, 0.010)]), 0.8, 1), (grave_(58, 160, 0.09, 0.4), 0.8, 1), (pegada(0.25, 0.035, 900), 0.7, 1))
    return con_sala(cola(np.tanh(y * 1.2), 0.6), VACIA, -12)


def plop(r=1.0):
    """el mensaje que sale: seco y simpático. Siempre el mismo, cada vez más cerca"""
    return tono(corcho(), r)


def zumba(d=0.16):
    """la vibración corta del móvil en la mano"""
    return filtra(motor(d, 172, 0.25, False), bq("bajo", 900))


def dedo(fuerte=0.0):
    """la yema en el cristal"""
    y = junta(0.16, ("tap/tap_001", 0.55, 0.8), ("toggle/low-thumps", 1.0, 1.15 - 0.25 * fuerte), (modos(0.10, [(210, 1, 0.014), (520, 0.5, 0.008), (1500, 0.25, 0.004)]), 0.7, 1))
    return y if not fuerte else np.tanh(1.6 * junta(0.26, (y, 1, 1), (grave_(70, 190, 0.05, 0.24), 0.7 * fuerte, 1), (pegada(0.2, 0.03, 800), 0.8 * fuerte, 1)))


def pasa(d=0.17, sube=True):
    """una pantalla que entra: aire corto"""
    f = (lambda q: 700 + 3200 * q / d) if sube else (lambda q: 3600 - 2700 * q / d)
    return bordes(barrido(d, f, 0.6) * np.sin(np.pi * np.linspace(0, 1, seg(d))) ** 1.4, 0.004, 0.02)


def suelta_aire():
    """SESIÓN CERRADA: un relé y el ordenador que suelta el aire"""
    d = 0.95; s = eje(d); f = 60 + 420 * np.exp(-s / 0.17)
    y = np.tanh(np.sin(2 * np.pi * np.cumsum(f) / SR) * 1.5) * np.exp(-s / 0.22) + 0.35 * np.sin(2 * np.pi * np.cumsum(f * 1.5) / SR) * np.exp(-s / 0.16)
    a = barrido(d, lambda q: 260 + 2300 * np.exp(-q / 0.20), 0.8) * np.exp(-s / 0.25) * np.clip(s / 0.02, 0, 1)
    y = y * 0.8 + a * 1.1; r = junta(0.2, ("toggle/heated-blanket_03", 1, 0.75), ("toggle/ps5-dull_03", 0.7, 0.7)); y[: len(r)] += 1.1 * r
    return con_sala(cola(bordes(y, 0.0006, 0.1), 0.7), VACIA, -13)


def campanita(alto=0):
    """el jefe contesta: dos notas que suben, dulces. Nada que ver con el plop"""
    y = np.zeros(seg(1.3))
    for a, m, g in ((0.0, 84 + alto, 0.9), (0.12, 89 + alto, 1.0)) + (((0.24, 96, 0.8),) if alto else ()):
        v = rhodes(m, 0.25, 0.9) + 0.5 * cristal(m + 12, 0.9, 0.24); k = seg(a) if a else 0; y[k:k + len(v)] += g * v[: len(y) - k]
    return con_sala(bordes(y, 0.002, 0.2), DORMITORIO, -16)


def nota_limpia():
    y = cristal(81, 1.8, 0.5) + 0.45 * cristal(88, 1.8, 0.34) + 0.35 * cristal(69, 1.8, 0.6); return bordes(y, 0.002, 0.5)


def acierto():
    """la campanilla de la respuesta buena, la de guardia-3am"""
    s = eje(0.7); y = np.zeros(len(s))
    for f, r, g in ((1174.7, 0.0, 0.75), (1760.0, 0.085, 1.0)):
        i = seg(r) if r else 0; q = s[: len(s) - i]
        y[i:] += g * (np.sin(2 * np.pi * f * q) * np.exp(-q / 0.16) + 0.35 * np.sin(2 * np.pi * f * 2.76 * q) * np.exp(-q / 0.05) + 0.16 * np.sin(2 * np.pi * f * 5.4 * q) * np.exp(-q / 0.02))
    y[: seg(0.004)] += ruido(0.004, bq("alto", 2000)) * 0.15
    return con_sala(bordes(y, 0.0006, 0.1), PLACA, -20)


# ───────────────────────── EFECTOS: todos en su sitio ─────────────────────────
def hace_efectos():
    ofi, dorm, seco = pista(), pista(), pista()                                            # cada una con su sala; «seco» ya trae la suya
    # 1 y 3 · el teclado: una pulsación por cada letra que se ve salir (tiempos.json)
    for q in J["tecleo"]:
        for a, c in zip(q["letras"], q["txt"][q["ya"]:]):
            fuerte = a >= t["poe"] - 0.02 and a > t["corte_jose"]
            pon(ofi, a - 0.012, tecla("click/hi75-space" if c == " " else None, 0.93 if fuerte else 1), (-19.5 if fuerte else -22.0) + rng.uniform(-1.5, 1.0), rng.uniform(-0.25, 0.25) + 0.05, True, que=f"tecla «{c}»")
    pon(seco, t["intro"], intro(), -15.5, 0.12, True, que="Intro, con ganas", tope=0.8)
    pon(ofi, t["intro"] + 0.06, plop(), -20, 0.1, True, que="plop: se envía")
    pon(ofi, t["intro"] + 0.30, cruje(0.26, 40, 90, 0.8, 0.2), -31, -0.2)                   # se echa atrás en la silla
    # 2 · tu cama: el corte y los respingos
    pon(dorm, t["corte_cama"], tela(0.34, 1100, 24), -29, -0.2, que="tu cama: roce del edredón")
    def llega(a, cerca, r=1.0):
        pon(dorm, a, plop(r), -21 + 4 * cerca, 0.05, True, que="plop en tu móvil"); pon(dorm, a + 0.01, zumba(0.17), -29 + 3 * cerca, 0.05); pon(dorm, a + 0.05, tela(0.20, 1400, 34), -33 + 2 * cerca, 0.2)
    llega(t["brazos"], 0.0)
    for i in range(3): llega(t["corazones"] + 0.09 * i, 0.35, 1 + 0.12 * i)
    llega(t["papa"], 0.8); llega(t["adoptas"], 1.0)
    # opciones: mismo reparto que Opciones.tsx
    entra = [t["opciones"]] + [t["opciones"] + 0.12 + i * 0.1 for i in range(4)]
    for i in range(5):
        g = bombo(70 + 6 * i, 90, 0.22, 0.06, 0.5); x = tono(banco.get("stamp/stamp_022"), 1.0 + 0.05 * i); x = x[ataque(x):]; m = min(len(g), len(x)); g[:m] += x[:m] * 0.5
        pon(dorm, entra[i], g, -23.5 + (1.5 if i == 0 else 0), (0, -0.25, 0.25, -0.25, 0.25)[i], True, que=("entra la pregunta", "opción A", "opción B", "opción C", "opción D")[i])
    n = int(round(t["respuesta"] - t["crono"])); reloj = pista()
    for k in range(n):
        sub = 4 if k == n - 1 else 2 if k >= n - 3 else 1
        for i in range(sub): pon(reloj, t["crono"] + k + i / sub, tic(bool((k * sub + i) % 2)), -24.5 + 4.5 * (k + i / sub) / n - (2 if i % 2 else 0), 0.18 * (-1) ** (k * sub + i), que="tic" if i == 0 else "tic doble")
    seco += con_sala(reloj, PLACA, -17)
    pon(seco, t["respuesta"], acierto(), -18.5, que="acierto: campanilla")
    pon(seco, t["sello"] + 0.1, sello(), -17, 0.1, True, que="sello «Él sigue dentro»", tope=0.7)
    # la regla y los toques: el dedo hace lo que se lee
    pon(seco, t["regla"], pasa(0.2), -31, que="la D sube y sale la regla"); pon(seco, t["regla"] + 0.12, con_sala(nota_limpia(), PLACA, -14), -29, que="nota limpia, muy baja")
    for k, L, f in (("menu", -26, 0), ("toca_vinculados", -23, 0), ("ordenador", -23, 0), ("cierra", -16, 1.0), ("menu2", -22, 0)):
        pon(dorm, t[k], dedo(f), L, 0.2, True, que=f"toque: {k}", tope=0.7 if f else 0.3)
        if k != "cierra": pon(dorm, t[k] + 0.07, pasa(0.17), -32, 0.1)
    for i in range(3): pon(dorm, t["cierra"] + 0.12 + 0.1 * i, bordes(np.sin(2 * np.pi * (1320 - 150 * i) * eje(0.04)) * np.exp(-eje(0.04) / 0.012), 0.0006, 0.006), -31)      # Cerrando…
    # 3 · José: busca la palabra, le cierran, se gira
    pon(ofi, t["piensa"], silla(5, 0.42, 0.5), -28, -0.3, que="se echa atrás, pensando")
    pon(seco, t["fuera"], suelta_aire(), -16.5, 0.25, que="SESIÓN CERRADA: el ordenador suelta el aire", tope=0.7)
    g = t["j1_s"] - 0.12
    pon(ofi, g, silla(3, 0.44, 1.0), -21, -0.25, que="gira la silla hacia ti"); pon(ofi, g + 0.18, tela(0.34, 1200, 26), -28, -0.2)
    # 4 · eliminar: lo aprieta, sale el botón, baja… y se para
    pon(dorm, t["corte_cama2"], tela(0.30, 1100, 24), -30, -0.2, que="otra vez tu cama")
    pon(dorm, t["elige"], dedo(), -24, 0.2, True, que="aprieta el mensaje"); pon(dorm, t["elige"] + 0.2, zumba(0.07), -29, 0.1)
    pon(dorm, t["eliminar"], pasa(0.18), -29, 0.1); pon(dorm, t["eliminar"] + 0.05, bombo(92, 60, 0.18, 0.05, 0.3), -26, 0, True, que="sale ELIMINAR PARA TODOS")
    pon(dorm, t["baja"], tela(0.5, 1000, 18), -34, 0.2)
    s = t["escribiendo"]                                                                    # a partir de aquí, silencio total hasta que contesta
    marca(s, "escribiendo…: nada de nada")
    pon(seco, t["hijo"], campanita(), -20, que="«Vale, hijo.»: dos notas"); pon(dorm, t["hijo"], zumba(0.15), -30, 0.05)
    pon(seco, t["sueldo"], campanita(5), -17.5, que="«Te subo el sueldo.»"); pon(dorm, t["sueldo"], zumba(0.17), -28, 0.05); pon(dorm, t["sueldo"] + 0.05, tela(0.26, 1300, 30), -31, 0.2)
    pon(dorm, t["vuelve"], pasa(0.2), -29); pon(dorm, t["vuelve"] + 0.5, tela(t["congela"] - t["vuelve"] - 0.55, 1500, 30, lambda u: 0.4 + 0.6 * u), -35, 0.25)      # le tiembla la mano
    pon(seco, t["congela"], con_sala(cola(junta(0.5, (bombo(54, 90, 0.4, 0.13, 0.3), 1, 1), ("stamp/stamp_018", 0.5, 0.8)), 0.5), PLACA, -13), -19.5, 0, True, que="se congela: golpe suave", tope=0.7)
    for p in (ofi, dorm): calla(p, t["congela"], N / SR, 0.02)
    y = con_sala(ofi, VACIA, -13) + con_sala(dorm, DORMITORIO, -17) + seco
    calla(y, s + 0.02, t["hijo"], 0.06)
    return y


# ───────────────────────── AMBIENTE ─────────────────────────
def aire(d, f=1.0):
    s = eje(d); y = np.stack([ruido(d, bq("bajo", 330 * f), bq("alto", 60)) * 3 + ruido(d, bq("banda", 900 * f, 0.5)) * 0.35 for _ in range(2)], 1)
    return y + estereo(sum(g * np.sin(2 * np.pi * q * s + q) for q, g in ((97.6, 0.05), (146.4, 0.03), (195.2, 0.02))))


def hace_ambiente():
    p = pista()
    def oficina(a, b, baja=None):
        """aire acondicionado y un fluorescente que zumba"""
        d = b - a; s = eje(d); z = sum(np.sin(2 * np.pi * 100 * h * s + h) * g for h, g in ((1, 1), (2, 0.8), (4, 0.5), (7, 0.25), (13, 0.12))) * 0.09
        z = z * (1 - 0.5 * (np.interp(s * 7, np.arange(int(d * 7) + 3), rng.uniform(0, 1, int(d * 7) + 3)) > 0.86)); y = aire(d, 1.1) + estereo(z, 0.4)
        if baja: y *= dB(np.interp(s + a, [baja, baja + 0.15], [0, -9]))[:, None]             # y con la pantalla, se queda todo más quieto
        pon(p, a, bordes(y, 0.003, 0.004), -36)
    def cuarto(a, b, coche):
        """silencio de madrugada: la calle muy lejos, un coche que pasa y el gato respirando a tus pies"""
        d = b - a; s = eje(d); y = np.stack([ruido(d, bq("bajo", 180), bq("bajo", 260), bq("alto", 45)) * 5 + ruido(d, bq("banda", 420, 0.4)) * 0.5 for _ in range(2)], 1)
        pon(p, a, bordes(y, 0.003, 0.004), -44)
        e = np.exp(-((s + a - coche) / 0.9) ** 2)[:, None]; q = np.stack([barrido(d, lambda z: np.full_like(z, 420.0), 1.1) for _ in range(2)], 1) * e; l = np.clip((s + a - coche) / 1.6, -1, 1); q *= np.stack([np.cos((l + 1) * np.pi / 4), np.sin((l + 1) * np.pi / 4)], 1)
        pon(p, a, bordes(q, 0.003, 0.004), -35); marca(coche, "un coche, lejos")
        c = (s + a) / 1.7 % 1; g = barrido(d, lambda z: np.full_like(z, 780.0), 0.8) * np.where(c < 0.42, np.sin(np.pi * np.minimum(c / 0.42, 1)) ** 1.5, 0.55 * np.sin(np.pi * np.clip((c - 0.5) / 0.4, 0, 1)) ** 1.5); pon(p, a, bordes(estereo(g, -0.45), 0.003, 0.004), -42)
    oficina(0, t["corte_cama"]); cuarto(t["corte_cama"], t["corte_jose"], 13.2); oficina(t["corte_jose"], t["corte_cama2"], t["fuera"]); cuarto(t["corte_cama2"], N / SR, 28.6)
    p *= np.interp(np.arange(N) / SR, [0, t["congela"], t["congela"] + 0.5], [1, 1, 0.35])[:, None]
    return p


# ───────────────────────── MÚSICA (original) ─────────────────────────
def musica_tensa():
    """la de guardia-3am: re menor, 120 pulsos anclados a la cuenta atrás. Todo (capas, filtro, volumen) sigue la curva de tensión, y corta en la respuesta"""
    fin, cr = t["respuesta"], t["crono"]; tot = pista(fin); capas = {k: pista(fin) for k in ("bajo", "arp", "col", "perc", "agudo")}
    nb = int(round((fin - cr) / 0.5)); bt = (fin - cr) / nb; st = bt / 4; compases = nb / 4
    AC = {"Dm": (38, (62, 65, 69, 74, 77), 1), "Bb": (34, (62, 65, 70, 74, 77), 7), "Gm": (31, (62, 67, 70, 74, 79), 7), "A": (33, (61, 64, 67, 69, 73, 76), 1)}
    plan = ("Dm", "Dm", "Bb", "Gm", "A")
    armonia = lambda s: "Dm" if s < cr - 1e-3 else plan[min(4, int((s - cr + 1e-3) / bt / 4 / compases * 5))]
    BAJO = ((0, 1), None, (0, .55), (0, .75), None, (0, .6), (12, .95), None, (0, .8), None, (0, .55), (0, .75), (12, 1), None, ("a", .85), (0, .6))
    ARP = (0, 2, 1, 3, 2, 4, 3, 2, 1, 3, 2, 4, 3, 1, 2, 0)
    bombos = []
    for k in range(-int(np.floor((cr - 0.25) / st)), nb * 4):
        s = cr + k * st; T = tension(s); p16, p4 = k % 16, k % 4; raiz, ar, apro = AC[armonia(s)]
        # latido -> bombo a negras
        if T < 0.66:
            if p16 in (0, 8) or (p16 in (1, 9) and T > 0.2): pon(capas["perc"], s + (0.07 if p16 % 8 else 0), bombo(52, 40, 0.26, 0.08, 0.05), g=(0.55 if p16 % 8 == 0 else 0.38) * (0.6 + T))
        elif p4 == 0 or (k >= nb * 4 - 8 and p4 == 2):
            pon(capas["perc"], s, bombo(49, 115, 0.3, 0.11, 0.35), g=0.95); bombos.append(s)
        # bajo: primero corcheas oscuras, luego semicorcheas
        n = BAJO[p16]
        if n and T > 0.2 and (T > 0.38 or p16 % 2 == 0) and s < fin - 0.01:
            m = raiz + (apro if n[0] == "a" else n[0]); m += 12 if m < 33 else 0
            fc = 150 + 620 * T ** 1.6; dn = st * (0.86 if n[1] < 0.9 else 1.05)
            y = nota(m, dn, fc * (1.6 + 2.2 * n[1] * T), fc, 0.055, Q=1.0 + 1.3 * T) + 0.8 * nota(m, dn, fc * 2.2, fc, 0.05, "cuadrada", Q=1.0, desaf=0.09)
            pon(capas["bajo"], s, np.tanh(y * (0.6 + 0.7 * T)), g=n[1] * (0.45 + 0.55 * T))
        # arpegio oscuro
        if T > 0.40:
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
        u = max(0.0, 1 - (fin - q) / (2 * bt)); y = bordes(ruido(0.09, bq("banda", 1900, 0.5)) * np.exp(-eje(0.09) / 0.03) + modos(0.09, [(196, 2.2, 0.03), (330, 1.2, 0.02)]), 0.0006, 0.02)
        pon(capas["perc"], q, y, g=0.08 + 0.45 * u ** 1.5, pan=0.1 * (-1) ** i); q += st if u < 0.5 else st / 2; i += 1
    # colchón: re grave desde el principio, acordes en la cuenta atrás
    def filtro(a, b): return lambda u: 170 + 1500 * np.interp(a + u * (b - a), _ten[:, 0], _ten[:, 1]) ** 2.4
    pon(capas["col"], 0, acorde((26, 38, 45), cr + 0.12, filtro(0, cr), 0.25, 0.12, 9) * 1.1)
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
    L = lufs(media(potencia_k(tot), 1.2)); quiero = np.interp(s, *zip(*[(0, -33), (t["intro"], -30), (t["corte_cama"], -28), (t["brazos"], -26), (t["opciones"], -23.5), (cr, -21.5), (t["papa"] - 0.4, -19), (fin - 0.8, -17), (fin, -16.5)]))
    corr = np.clip(quiero - L, -30, 14); k = 441; c = corr[::k]; v = np.hanning(61); v /= v.sum(); c = np.convolve(np.pad(c, 30, "edge"), v, "valid")
    tot *= dB(np.interp(np.arange(len(tot)), np.arange(len(c)) * k, c))[:, None]
    y = pista(); y[: len(tot)] = bordes(tot, 0.01, 0.003)
    marca(fin, "la música tensa corta")
    return y


def contrabajo(a, b, L, linea, bpm=100):
    """la parte gamberra de guardia-3am (re blues con swing), solo contrabajo, chasquidos y escobilla: suena cuando manda José, y se corta con él"""
    bt = 60 / bpm; p = pista(b - a + 0.05); X = lambda k: k * bt
    for k, m, v, d in linea:
        if X(k) < b - a - 0.05: pon(p, X(k), pulsada(m, max(0.12, d * bt), 1.0, 1.0, -1.0 if k == 0 else 0.0), g=v)
    for k in range(int((b - a) / bt) + 1):
        for q, v in (((0, .5),) if k % 2 == 0 else ((0, .6), (.64, .45))):
            if X(k + q) < b - a - 0.05: pon(p, X(k + q), charles(0.13, 0.04, 6000), g=v * 0.6, pan=0.3)
        if k % 2 and X(k) < b - a - 0.05: pon(p, X(k), con_sala(cola(chasquido(), 0.3), PLACA, -15), g=1.3, pan=-0.12)
    y = fija(filtra(p, bq("campana", 700, 0.9, 3), bq("alto", 38)), L, 0.6); return bordes(y[: seg(b - a)], 0.002, 0.004)


LINEA = ((0, 38, 1, .9), (1, 45, .5, .45), (1.64, 41, .6, .34), (2, 43, .85, .6), (2.64, 44, .6, .34), (3, 45, .9, .6), (3.64, 48, .6, .34), (4, 50, .95, .9), (5, 48, .6, .34), (5.64, 45, .7, .4), (6, 43, .8, .5))


def musica():
    y = musica_tensa()
    pon(y, t["corte_jose"], contrabajo(t["corte_jose"], t["fuera"], -21, LINEA), que="contrabajo de José"); marca(t["fuera"], "el contrabajo se corta con la sesión")
    a = t["vuelve"] - 0.02; pon(y, a, contrabajo(a, t["congela"], -20, LINEA), que="contrabajo: vuelves a buscar a José")
    a = t["congela"] + 0.12; d = N / SR - a; pon(y, a, con_sala(acorde((38, 45, 54, 57, 64), d, lambda u: 700 - 260 * u, 0.7, 1.2, 10), PLACA, -10), -25, que="cola suave")
    return y


# ───────────────────────── MEZCLA ─────────────────────────
def suaviza(c, k):
    v = np.hanning(2 * k + 3)[1:-1]; v /= v.sum(); return np.convolve(np.pad(c, k, "edge"), v, "valid")


def maximo(c, k):
    return np.lib.stride_tricks.sliding_window_view(np.pad(c, k, "edge"), 2 * k + 1).max(1)


# lo que cae encima de una palabra: cuántos dB se queda por debajo de la voz en ese instante y cuánto dura el permiso (la palabra entera nunca baja de 9,8: lo vigila guarda_voz)
ASOMAN = {"intro": (t["intro"], 3.0, 0.16), "sello": (t["sello"] + 0.1, 6, 0.16), "corazones": (t["corazones"], 7, 0.3), "adoptas": (t["adoptas"], 7, 0.12), "menu": (t["toca_vinculados"], 11, 0.1), "ordenador": (t["ordenador"], 11, 0.1), "elige": (t["elige"], 11, 0.1)}


def guarda_voz(voz, otras):
    """baja música, efectos y ambiente cuando hay voz, lo justo para que quede MARGEN dB por encima (control cada 5 ms)"""
    k = 220; v = potencia_k(voz); n = N // k
    V, Vc = np.maximum(lufs(media(v, 0.3))[::k][:n], VOZ_LUFS - 4), lufs(media(v, 0.03))[::k][:n]                 # el suelo evita que en las pausas entre palabras todo se hunda y vuelva
    habla = maximo((Vc > VOZ_LUFS - 19).astype(float), 14); seg_c = np.arange(n) * k / SR
    def baja_de(x, abre=True):
        m = np.full(n, MARGEN); R = lufs(media(potencia_k(x), 0.1))[::k][:n]
        for s, deja, d in ASOMAN.values() if abre else ():
            q = (seg_c >= s - 0.04) & (seg_c < s + d); m[q] = np.minimum(m[q], np.interp(seg_c[q] - s, [0, d * 0.7, d], [deja, deja + 1.5, MARGEN]))
        b = np.where(habla > 0, np.maximum(0, m - (V - R)), 0); return suaviza(maximo(b, 9), 9)
    def despacio(c, tau):
        """vuelve poco a poco cuando calla la voz, para que no bombee"""
        y, g, q = c.copy(), 0.0, np.exp(-k / SR / tau)
        for i, v in enumerate(c): g = max(v, g * q); y[i] = g
        return y
    base = suaviza(maximo(habla, 12), 24); tot = sum(otras.values()); lento, rapido = baja_de(tot, False), baja_de(tot)
    dura = lambda c: dB(-np.interp(np.arange(N), np.arange(n) * k + k / 2, c))[:, None]
    for nombre, extra in (("musica", 1.0), ("ambiente", 2.0)): otras[nombre] *= dura(suaviza(despacio(lento + base * extra, 0.24), 6))
    otras["efectos"] *= dura(rapido)
    # y un repaso palabra a palabra: las más flojas («Y», «se») también quedan casi 10 dB por encima
    pv, pf, c = potencia_k(voz), potencia_k(sum(otras.values())), np.zeros(n)
    for q in J["palabras"]:
        a, b = seg(q["s"] + 1e-4), seg(q["e"]); falta = 9.8 - 10 * np.log10(pv[a:b].mean() / max(pf[a:b].mean(), 1e-12))
        if falta > 0: c[max(0, a // k - 4):b // k + 4] = np.maximum(c[max(0, a // k - 4):b // k + 4], falta)
    for p in otras.values(): p *= dura(suaviza(maximo(c, 5), 5))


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


def lee(ruta):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", ruta, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(r, np.float32).astype(float).reshape(-1, 2)


def revisa():
    """no se puede oír desde aquí: se mide. Lee la mezcla ya hecha y sus pistas"""
    y = lee(SALIDA); P = {k: lee(os.path.join(PISTAS, f"{k}.wav")) for k in ("voz", "musica", "efectos", "ambiente")}; fondo = P["musica"] + P["efectos"] + P["ambiente"]; mal = []
    tp = 20 * np.log10(pico_real(y).max()); L = integrado(y); print(f"{len(y) / SR:.2f} s · {L:.2f} LUFS · pico real {tp:.2f} dBTP · suma de pistas = mezcla: {np.abs(sum(P.values()) - y).max():.5f}")
    if abs(L + 14) > 0.3 or tp > -1.5 or abs(len(y) - N) > 1: mal.append("sonoridad, pico o duración")
    pv, pf = potencia_k(P["voz"]), potencia_k(fondo); print("\nvoz sobre el fondo (dB, ponderación K, solo donde suena la voz) · peor palabra")
    for k in FRASES:
        a, b = seg(t[f"{k}_s"]), seg(t[f"{k}_e"]); v, f = pv[a:b], pf[a:b]; hay = media(v, 0.05) > np.mean(v) * 0.02; dif = 10 * np.log10(v[hay].mean() / max(f[hay].mean(), 1e-12))
        peor = min((10 * np.log10(pv[seg(q["s"] + 1e-4):seg(q["e"])].mean() / max(pf[seg(q["s"] + 1e-4):seg(q["e"])].mean(), 1e-12)), q["w"]) for q in J["palabras"] if q["toma"] == k)
        print(f"  {k:4s} {lufs(v[hay].mean()):6.1f} LUFS  +{dif:4.1f} dB   «{peor[1]}» {peor[0]:+.1f}{'   <-- POCO' if dif < 12 or peor[0] < 9 else ''}")
        if dif < 12 or peor[0] < 9: mal.append(f"voz {k}")
    print("\ntramos (LUFS): total | voz | música | efectos | ambiente"); po = {k: potencia_k(x) for k, x in dict(total=y, **P).items()}
    c = [k for k in sorted(t, key=t.get) if not k.endswith("_e")]
    for a, b in zip(["cero"] + c, c):
        i, j = int(t.get(a, 0) * SR), min(int(t[b] * SR), len(y))
        if j - i > 2000: print(f"  {i / SR:6.2f}-{t[b]:6.2f} {a:16s}" + " ".join(f"{float(lufs(po[k][i:j].mean())):7.1f}" for k in po))
    i, j = int((t["escribiendo"] + 0.1) * SR), int(t["hijo"] * SR) - 100; print(f"\nsilencio de «escribiendo…»: {20 * np.log10(np.abs(y[i:j]).max() + 1e-9):.0f} dB de pico durante {(j - i) / SR:.2f} s")
    if os.environ["REVISA"] == "2":
        import difflib, glob, unicodedata
        from faster_whisper import WhisperModel
        hub = os.path.expanduser("~/.cache/huggingface/hub/"); M = WhisperModel((glob.glob(hub + "models--mobiuslabsgmbh--faster-whisper-large-v3-turbo/snapshots/*") + glob.glob(hub + "models--Systran--faster-whisper-medium/snapshots/*") + glob.glob(hub + "models--Systran--faster-whisper-small/snapshots/*"))[0], device="cpu", compute_type="int8", cpu_threads=3)
        lim = lambda x: "".join(c for c in unicodedata.normalize("NFD", x.lower()) if c.isalnum()); x = y.mean(1); a16 = lambda q: np.interp(np.arange(0, len(q), SR / 16000), np.arange(len(q)), q).astype(np.float32)
        oye = " ".join(s.text.strip() for s in M.transcribe(a16(x), language="es", beam_size=5)[0])
        print(f"\nlo que entiende Whisper en la mezcla de un tirón ({difflib.SequenceMatcher(None, lim(' '.join(p['w'] for p in J['palabras'])), lim(oye), autojunk=False).ratio():.0%}):\n  {oye}\n\ny frase a frase")
        for k in FRASES:
            q = x[max(0, int((t[f"{k}_s"] - 0.25) * SR)):int((t[f"{k}_e"] + 0.25) * SR)]; ss = list(M.transcribe(a16(q), language="es", beam_size=5, word_timestamps=True)[0]); oye = " ".join(s.text.strip() for s in ss)
            dice = " ".join(p["w"] for p in J["palabras"] if p["toma"] == k); r = difflib.SequenceMatcher(None, lim(dice), lim(oye)).ratio(); pa = [w for s in ss for w in s.words]
            print(f"  {k:4s} {r:4.0%}  {oye}" + (f"   (primera palabra a {pa[0].start - 0.25:+.2f} s de su sitio, la última acaba a {pa[-1].end - 0.25 - (t[k + '_e'] - t[k + '_s']):+.2f})" if pa else ""))
            if r < 0.85: mal.append(f"no se entiende {k}")
    print("\nMEDIDAS BIEN" if not mal else "\nMIRAR: " + ", ".join(mal))


def main():
    if os.environ.get("REVISA"): return revisa()
    voz = hace_voz(); otras = dict(musica=musica(), efectos=hace_efectos(), ambiente=hace_ambiente())
    guarda_voz(voz, otras)
    for k, p in otras.items(): calla(p, t["escribiendo"] + 0.02, t["hijo"], 0.05, 0.0003 if k == "efectos" else 0.05)      # silencio total: da más miedo que nada
    P = dict(voz=voz, **otras); fin = seg(0.35)
    for p in P.values(): p[-fin:] *= (np.cos(np.linspace(0, np.pi / 2, fin)) ** 2)[:, None]; p[: seg(0.0015)] *= np.linspace(0, 1, seg(0.0015))[:, None]
    x = sum(P.values()); env = pico_real(x); g = dB(OBJETIVO - integrado(x))
    for _ in range(4):
        lim, red = limita(env, g); L = integrado(x * lim[:, None] * g); g *= dB(OBJETIVO - L)
        if abs(OBJETIVO - L) < 0.03: break
    lim, red = limita(env, g); G = (lim * g)[:, None]; y = x * G; tp = 20 * np.log10(pico_real(y).max())
    escribe(SALIDA, y)
    for k, p in P.items(): escribe(os.path.join(PISTAS, f"{k}.wav"), p * G, 24)
    MARCAS.sort(key=lambda m: m["t"]); json.dump(MARCAS, open(os.path.join(PISTAS, "marcas.json"), "w"), ensure_ascii=False, indent=0)
    print(f"mezcla {N / SR:.2f} s · {integrado(y):.2f} LUFS · pico real {tp:.2f} dBTP · {len(MARCAS)} marcas · {time.time() - T0:.1f} s")
    paso = int(0.5 * SR / 32); r = red[: len(red) // paso * paso].reshape(-1, paso).max(1)
    print("el limitador quita: " + ", ".join(f"{r[i]:.1f} dB en {i / 2:.1f} s" for i in np.argsort(-r)[:6]) + f" · más de 1 dB el {100 * np.mean(red > 1):.0f} % del tiempo")
    if os.environ.get("GUARDAR") == "1": banco.guardar()


if __name__ == "__main__":
    main()
