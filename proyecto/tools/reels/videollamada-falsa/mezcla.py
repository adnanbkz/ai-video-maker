"""Mezcla de sonido de videollamada-falsa: voz + música + efectos + ambiente. Todo anclado a tiempos.json. Los instrumentos, el limitador y la guarda de la voz son
los de viernes-1758 (a través de videollamada-falsa); el altavoz, la cafetera y la caja registradora, de wannacry-2017; la vibración del móvil, de viernes-1758.

Uso (desde proyecto/):   .venv/bin/python tools/reels/videollamada-falsa/mezcla.py        (unos 20 s)
  REVISA=1 ...                   no mezcla: mide la que hay (sonoridad por tramos, voz sobre el fondo en cada frase, cada golpe en su fotograma)
  REVISA=2 ...                   lo mismo y además la transcribe con Whisper
  GUARDAR=1 ...                  apunta en el banco los sonidos usados (solo con el render final)
Entrada: src/reels/videollamada-falsa/tiempos.json, public/voice/videollamada-falsa_{narrador,jefe}.wav, W/audios/j1.mp3
Salida:  public/mix/videollamada-falsa.wav (44,1 kHz estéreo, -14 LUFS, pico real <= -1,5 dB) y W/audios/pistas/{voz,musica,efectos,ambiente}.wav + marcas.json

La idea: la música de la temporada 1, la de las tres notas de madera, mi-si-la. Baja y tensa mientras la cara cuelga; en cuanto encaja, dos compases tontos, como
su sonrisa; con «Y no es tu jefe» se pone seria, aprieta en la cuenta atrás y se corta en seco en la respuesta. Una nota grave para lo de Hong Kong, de puntillas
con la regla y nada en el remate: lo que suena detrás de ti es el politono de tu jefe. Todos los sonidos son propios o del banco libre (CC0).
"""
import json, os, subprocess, sys, time, wave
import numpy as np

T0 = time.time()
AQUI = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(AQUI, "../../.."))
W = os.path.abspath(os.path.join(ROOT, "../../2026-12-29_videollamada-falsa"))
SRC = os.path.join(ROOT, "src/reels/videollamada-falsa")
PISTAS = os.path.join(W, "audios/pistas")
SALIDA = os.path.join(ROOT, "public/mix/videollamada-falsa.wav")
sys.path.insert(0, os.path.join(ROOT, "tools"))
from sfx_banco import Banco, USOS

SR = 44100
VOZ_LUFS = -16.0
MARGEN = 13.0                           # dB que la voz queda por encima de todo lo demás cuando habla
OBJETIVO, TECHO = -14.0, -1.8           # LUFS integrados y pico real (dBTP) de la mezcla

J = json.load(open(os.path.join(SRC, "tiempos.json"), encoding="utf-8"))
t, FPS = {**J["t"], **J["frases"]}, J["fps"]
N = int(round(J["frames"] / FPS * SR))
banco = Banco("videollamada-falsa")           # siempre con nombre de archivo: así no cambia de sonidos al volver a mezclar
rng = np.random.default_rng(46)
MARCAS = []
CLAC = t["vuelve"] + .07                                                          # Llamada.tsx: la cara llega a su sitio
CAEN = [t["copia"] + .13 * i for i in range(5)]                                   # Llamada.tsx alSuelo: cuándo se despega cada cara; toca fondo 0,30 s después
SELLOS = [t["policia"] + .17 * i for i in range(5)]                               # Movil.tsx Policia
toma = lambda p: p["toma"].rstrip("ab")


def palabra(toma, w, lado="s", n=0):
    """segundo de una palabra de la voz (n = cuál, si se repite)"""
    q = [p for p in J["palabras"] if p["toma"].rstrip("ab") == toma and p["w"].strip("¿?….,:«»¡!").lower() == w]
    return q[n][lado]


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

def tono(x, r):
    """cambia el tono (y la duración) por remuestreo"""
    return np.interp(np.arange(0, len(x) - 1, r), np.arange(len(x)), x)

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

def tela(d, f=1300, grano=26, forma=lambda u: np.sin(np.pi * u) ** 0.7):
    """roce de tela: ruido con granos irregulares"""
    n = seg(d); k = max(4, int(d * grano)); e = np.interp(np.linspace(0, k, n), np.arange(k + 1), rng.uniform(0.12, 1, k + 1) ** 1.6)
    y = ruido(d, bq("banda", f, 0.45), bq("bajo", f * 3.2)) * e
    fino = np.interp(np.linspace(0, k * 7, n), np.arange(k * 7 + 1), rng.uniform(0, 1, k * 7 + 1) ** 3)
    return bordes((y + ruido(d, bq("banda", f * 2.6, 0.6)) * fino * 0.5) * forma(np.linspace(0, 1, n)), 0.01, 0.03)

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

OFI, VACIA, CUARTO, FUERA = sala(0.50, 0.6, 0.009, 5200, 3), sala(1.0, 1.2, 0.016, 4600, 5), sala(0.26, 0.32, 0.004, 6500, 11), sala(2.4, 2.6, 0.03, 2600, 7)

MADERA = sala(1.2, 1.4, 0.012, 6500, 9)      # la de la música


# ───────────────────────── VOZ ─────────────────────────
def lee_voz(nombre):
    with wave.open(os.path.join(ROOT, f"public/voice/videollamada-falsa_{nombre}.wav")) as w:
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


FRASES = ["j1", "n1", "n2", "n3", "n4", "n5", "n6", "j2", "n7", "n8"]


def altavoz(x, sucio=1.0, lo=350, hi=3400):
    """altavoz de techo: sin graves ni agudos, un cono barato que resuena y se satura cuando le gritan"""
    f = (bq("alto", lo, 0.54), bq("alto", lo, 1.31), bq("bajo", hi, 0.54), bq("bajo", hi, 1.31))
    y = filtra(x, *f, bq("campana", 1250, 1.6, 3), bq("campana", 2500, 1.4, 4)); r = np.sqrt(np.mean(y[np.abs(y) > np.abs(y).max() * 0.05] ** 2)) + 1e-9
    return filtra(np.tanh(y / r * 0.55 * sucio) / (0.55 * sucio) * r, *f)



def hace_voz():
    """todas las frases al mismo volumen (las tomas vienen con varios dB de diferencia) y, dentro de cada una, el susurro y la voz también"""
    v = pista(); pistas_ = dict(n=lee_voz("narrador"), j=lee_voz("jefe"))
    for k in FRASES:
        x = pistas_[k[0]]; a, b = max(0, seg(max(1e-5, t[f"{k}_s"] - 0.03))), min(N, seg(t[f"{k}_e"] + 0.06))
        y = bordes(x[a:b], 0.004, 0.03); assert np.abs(y).max() > 1e-3, f"toma vacía: {k}"
        fs = [bq("alto", 82, 0.54), bq("alto", 82, 1.31), bq("gira", 180, 0.7), bq("gira", 420, 0.7)]      # paso alto, e iguala picos de arriba y abajo
        if k[0] == "j": fs += [bq("campana", 350, 0.9, -1.5), bq("campana", 2600, 0.9, 1.5)]
        else: fs += [bq("campana", 2600, 0.7, 2.0)]
        y = filtra(cola(y, 0.05), *fs); y = y / np.sqrt(np.mean(y[np.abs(y) > 0.02 * np.abs(y).max()] ** 2)) * dB(-18)
        y = iguala(y, 0.6 if k[0] == "n" else 0.35, 9.0 if k[0] == "n" else 5.0)
        if k[0] == "n": y = quita_eses(y)
        y = comprime(y); y = doma(y); y = estereo(y) * dB(VOZ_LUFS - integrado(estereo(y)))
        if k == "j1": y = estereo(altavoz(y[:, 0], 1.2, 270, 5200)); y = con_sala(cola(y * dB(VOZ_LUFS + 0.5 - integrado(y)), 0.3), CUARTO, -20)      # el falso, por el altavoz de tu móvil
        if k == "j2":                                                                      # el de verdad: en la sala, a dos metros, y un pelo más tarde por el altavoz del móvil
            z = estereo(altavoz(y[:, 0], 1.3)); z = z * dB(VOZ_LUFS - 11 - integrado(z)); q = seg(0.085); y = con_sala(cola(y, 0.5), OFI, -15); y[q:q + len(z)] += z[: len(y) - q]
        pon(v, a / SR, y)
    return v


# ───────────────────────── INSTRUMENTOS (los de la temporada 1) ─────────────────────────
_hecho = {}
def guarda(f):
    """las notas se repiten cientos de veces: cada una se hace una sola vez"""
    def g(*a, **k):
        c = (f.__name__, a, tuple(sorted(k.items())))
        if c not in _hecho: _hecho[c] = f(*a, **k)
        return _hecho[c]
    return g

@guarda
def marimba(m, duro=0.5, d=0.0):
    """lámina de madera: la nota, su cuarta armónica afinada, un brillo que muere enseguida y el golpe de la maza"""
    f = mt(m); q = 0.44 * (220 / f) ** 0.5; s = eje(d or min(1.6, 5 * q))
    y = np.sin(2 * np.pi * f * s) * np.exp(-s / q) + (0.14 + 0.22 * duro) * np.sin(2 * np.pi * f * 3.98 * s + 0.4) * np.exp(-s / (q * 0.22)) + (0.03 + 0.13 * duro) * np.sin(2 * np.pi * f * 9.7 * s + 1.1) * np.exp(-s / (q * 0.07))
    c = ruido(0.02, bq("banda", 800 + 1700 * duro, 0.7)) * np.exp(-eje(0.02) / 0.0045); y[: len(c)] += c * (0.3 + 0.6 * duro)
    return bordes(y, 0.0010, 0.05)

@guarda
def pizz(m, d=0.42, brillo=1.0):
    """cuerdas pellizcadas: tres músicos casi a la vez, cada uno un pelo desafinado"""
    s = eje(d); y = np.zeros((seg(d + 0.03), 2))
    for i, (det, pan) in enumerate(((0, 0.05), (0.05, -0.45), (-0.06, 0.4))):
        f = mt(m + det); v = np.zeros(len(s))
        for h in range(1, 13):
            if h * f > 9000: break
            v += np.sin(2 * np.pi * f * h * np.sqrt(1 + 0.0004 * h * h) * s) * h ** (-1.0 / brillo) * np.sin(np.pi * h * 0.19) * np.exp(-s * (4.5 + max(0, m - 45) * 0.13 + 2.7 * h))
        c = ruido(0.012, bq("banda", 1500, 0.8)) * np.exp(-eje(0.012) / 0.003); v[: len(c)] += c * 0.35
        k = seg(0.0005 + 0.007 * i); y[k:k + len(v)] += estereo(bordes(v, 0.0008, 0.05), pan)
    return filtra(y, bq("campana", 300, 1.2, 4), bq("campana", 1100, 1.0, 2.5), bq("alto", 90))

@guarda
def arco(m, d=0.12, fuerza=0.5):
    """cuerdas en golpe de arco corto (spiccato): sierra con cuerpo de violonchelo y el roce del arco"""
    y = sum(estereo(nota(m, d, 900 + 2800 * fuerza, 600 + 900 * fuerza, 0.05, "sierra", Q=0.9, a=0.007, r=0.06, polos=2, desaf=q), p) for q, p in ((-0.07, -0.55), (0.0, 0.1), (0.08, 0.55)))
    s = np.arange(len(y)) / SR; y = y + np.stack([ruido(len(y) / SR, bq("banda", 2700, 0.7))[: len(y)] for _ in range(2)], 1) * np.exp(-s / 0.035)[:, None] * (0.25 + 0.5 * fuerza)
    return filtra(y * np.exp(-s / (d * 1.1))[:, None], bq("campana", 290, 1.4, 4), bq("campana", 480, 1.6, 2), bq("campana", 1250, 1.2, 3), bq("bajo", 6500))

@guarda
def timbal(m, duro=0.5, d=1.1):
    """timbal de orquesta: parches que no son armónicos y la maza de fieltro"""
    f = mt(m); s = eje(d); z = s + 0.0014 * (1 - np.exp(-s / 0.04))
    y = sum(a * np.exp(-s / q) * np.sin(2 * np.pi * f * r * z + r) for r, a, q in ((1, 1, 0.32), (1.504, 0.7, 0.24), (1.99, 0.45, 0.17), (2.44, 0.3, 0.12), (2.9, 0.2, 0.09), (4.3, 0.12, 0.04)))
    c = ruido(0.05, bq("banda", 420 + 700 * duro, 0.5)) * np.exp(-eje(0.05) / (0.016 - 0.007 * duro)); y[: len(c)] += c * (0.7 + 1.3 * duro)
    return bordes(np.tanh(y * 0.8), 0.0010, 0.2)

@guarda
def palo(f=1000.0):
    """caja china: el tic-tac de madera"""
    y = modos(0.09, [(f, 1, 0.013), (f * 1.52, 0.5, 0.008), (f * 2.71, 0.35, 0.004)]); c = ruido(0.004, bq("alto", 1800)) * np.exp(-eje(0.004) / 0.0009); y[: len(c)] += c * 0.9
    return bordes(y, 0.0004, 0.02)

def tremolo(ms, d, sube=0.0, pot=2.0, fc=3200):
    """cuerdas temblando: cada músico repite la nota a su aire; 'sube' = semitonos que trepan, primero despacio"""
    s = eje(d); u = s / d; y = np.zeros((len(s), 2))
    for i, m in enumerate(ms):
        for j, (det, pan) in enumerate(((-0.09, -0.75), (0.08, 0.75))):
            f = mt(m + det + sube * u ** pot + 0.05 * np.sin(2 * np.pi * (5.1 + 0.3 * i) * s + i + 2 * j)); ph = 2 * np.pi * np.cumsum(f) / SR
            v = sum(np.sin(ph * h + h * j) / h / (1 + (h * f / fc) ** 4) ** 0.5 for h in range(1, 11))
            y += estereo(v * (0.30 + 0.70 * np.abs(np.sin(np.pi * np.cumsum(12.5 + rng.uniform(-1.5, 1.5) + 3 * u) / SR + rng.uniform(0, 3)))), pan)
    return filtra(y / len(ms), bq("campana", 1250, 1.2, 3), bq("alto", 180))


# ───────────────────────── EFECTOS: fábrica ─────────────────────────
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


def aviso(ms, d=0.7, seco=1.0):
    """aviso de mensaje propio: láminas de kalimba, cortitas"""
    y = np.zeros(seg(d))
    for i, m in enumerate(ms):
        s = eje(d - 0.075 * i); f = mt(m); v = np.sin(2 * np.pi * f * s) * np.exp(-s / (0.17 / seco)) + 0.35 * np.sin(2 * np.pi * f * 2 * s) * np.exp(-s / (0.09 / seco)) + 0.22 * np.sin(2 * np.pi * f * 5.35 * s) * np.exp(-s / 0.018)
        c = ruido(0.005, bq("alto", 2500)) * np.exp(-eje(0.005) / 0.001); v[: len(c)] += c * 0.3; k = seg(0.075 * i) if i else 0; y[k:k + len(v)] += v[: len(y) - k]
    return bordes(y, 0.0008, 0.08)


def papel(d, f=3000):
    """papel que se mueve: roce con muchos crujidos sueltos"""
    n = seg(d); y = ruido(d, bq("banda", f, 0.5)) * np.interp(np.linspace(0, d * 60, n), np.arange(int(d * 60) + 2), rng.uniform(0, 1, int(d * 60) + 2) ** 3)
    for _ in range(int(d * 55)):
        k = int(rng.uniform(0, max(1, n - 300))); c = ruido(0.005, bq("alto", 1800)) * np.exp(-eje(0.005) / 0.0011); y[k:k + len(c)] += c[: n - k] * rng.uniform(0.1, 1) ** 2 * 1.8
    return bordes(y * np.sin(np.pi * np.linspace(0, 1, n)) ** 0.5, 0.01, 0.03)


def nota_limpia():
    """el acierto: una sola nota de vibráfono, mi, sin nada alrededor"""
    s = eje(1.5); f = mt(88)
    y = np.sin(2 * np.pi * f * s) * np.exp(-s / 0.42) + 0.55 * np.sin(np.pi * f * s) * np.exp(-s / 0.55) + 0.14 * np.sin(2 * np.pi * f * 4 * s) * np.exp(-s / 0.05)
    return bordes(y, 0.0015, 0.4)


def gentio(d, n=26, sala_=None, humedo=-3):
    """voces sin palabras: vocales sueltas de muchas gargantas, lejos"""
    y = np.zeros((seg(d), 2)); F = ((700, 1220), (480, 1900), (330, 2300), (500, 900), (350, 780))
    for _ in range(n):
        dd = rng.uniform(0.12, 0.34); a = rng.uniform(0, max(0.01, d - dd)); s = eje(dd); f0 = rng.choice([115, 130, 145, 190, 215, 235]) * rng.uniform(0.94, 1.1)
        f = f0 * (1 + 0.16 * np.sin(np.pi * s / dd) - 0.08 * s / dd); ph = 2 * np.pi * np.cumsum(f) / SR; f1, f2 = F[rng.integers(0, 5)]
        v = sum(np.sin(ph * h) / h ** 0.5 * (np.exp(-((h * f0 - f1) / 140) ** 2) + 0.55 * np.exp(-((h * f0 - f2) / 200) ** 2)) for h in range(1, int(3000 / f0)))
        i = seg(a); v = estereo(bordes(v, 0.03, 0.06), rng.uniform(-0.9, 0.9)) * rng.uniform(0.3, 1); y[i:i + len(v)] += v[: len(y) - i]
    return con_sala(filtra(y, bq("bajo", 2600), bq("alto", 160)), OFI if sala_ is None else sala_, humedo)


def aire(d, f=1.0):
    """climatización: soplo ancho y un motor lejano"""
    s = eje(d); y = np.stack([ruido(d, bq("bajo", 330 * f), bq("alto", 60)) * 3 + ruido(d, bq("banda", 900 * f, 0.5)) * 0.35 for _ in range(2)], 1)
    return y + estereo(sum(g * np.sin(2 * np.pi * q * s + q) for q, g in ((97.6, 0.05), (146.4, 0.03), (195.2, 0.02))))


def teclado(ritmo, marca_, a, b, g, siempre=()):
    """las teclas de una persona entre a y b: rachas de palabras, pausas para pensar y la barra. siempre = tramos en los que no para. Devuelve [(segundo, sonido, fuerza)]"""
    s, q = a, []
    while s < b:
        for i in range(int(g.integers(4, 13))):
            if s >= b: break
            q.append((s, f"click/{marca_}", g.uniform(0.55, 1.0) * (1.1 if i == 0 else 1))); s += max(0.055, g.normal(1 / ritmo, 0.22 / ritmo))
        if not any(x <= s < y for x, y in siempre): s += float(g.choice([0.10, 0.18, 0.32, 0.55], p=[0.35, 0.35, 0.2, 0.1]))
    return q


def sello():
    """sello de caucho sobre papel, con el muelle que vuelve"""
    y = junta(0.45, (grave_(74, 150, 0.06, 0.4, 1.6), 0.9, 1), ("stamp/stamp_021", 0.9, 0.78), ("impact/impact_133", 0.7, 0.85), ("toggle/ps5-double_04", 0.6, 0.75), (pegada(0.25, 0.04, 720), 1.1, 1)); q = junta(0.14, ("toggle/sd-squelchy_03", 1, 0.8)); k = seg(0.13); y[k:k + len(q)] += 0.28 * q
    return con_sala(cola(np.tanh(y * 1.1), 0.4), OFI, -14)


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


def borboteo(d, muere=False):
    """cafetera de filtro: burbujas y vapor; si muere, cada vez menos y más graves"""
    p = np.zeros(seg(d)); s = 0.0
    while s < d - 0.06:
        u = s / d; q = eje(0.06); f0 = rng.uniform(260, 620) * (1 - 0.5 * u * muere); v = np.sin(2 * np.pi * np.cumsum(f0 * (1 + 0.9 * q / 0.06)) / SR) * np.exp(-q / 0.013) * np.clip(q / 0.003, 0, 1); i = seg(s + 1e-5); p[i:i + len(v)] += v * rng.uniform(0.3, 1) * ((1 - u) ** 0.7 if muere else 1)
        s += rng.exponential((0.028 + 0.10 * u) if muere else 0.028) + 0.006
    s = eje(d); vapor = ruido(d, bq("banda", 2300, 0.5)) * 0.10 * (np.exp(-s / 0.12) if muere else 1)
    y = p + vapor
    if muere: y += 0.35 * np.sin(2 * np.pi * np.cumsum(200 * np.exp(-s / 0.22) + 40) / SR) * np.exp(-s / 0.20)
    return bordes(y, 0.03, 0.05)


def taza(r=1.0):
    y = modos(0.32, [(1840 * r, 1, 0.07), (4120 * r, 0.55, 0.035), (6630 * r, 0.3, 0.018), (930 * r, 0.25, 0.03)]); c = ruido(0.003, bq("alto", 3000)) * np.exp(-eje(0.003) / 0.0007); y[: len(c)] += c * 0.6; return bordes(y, 0.0005, 0.08)


def caja(r=1.0, d=0.9):
    """caja registradora vieja (wannacry-2017): el cajón que salta y una campana gorda. r = tono"""
    s = eje(d); c = sum(a * np.exp(-s / q) * np.sin(2 * np.pi * f * r * s) for f, a, q in ((587, 1, 0.24), (1174 * 1.004, 0.6, 0.17), (1763, 0.35, 0.10), (2960, 0.2, 0.05)))
    y = np.zeros(seg(d + 0.06)); x = junta(0.25, ("impact/impact_117", 0.8, 0.7), (modos(0.15, [(170, 1, 0.03), (390, 0.7, 0.02)]), 0.9, 1)); y[: len(x)] += 0.8 * x
    k = seg(0.03); c = bordes(c, 0.001, d * 0.3); y[k:k + len(c)] += 0.6 * c[: len(y) - k]; x = junta(0.2, ("cash/cash_010", 1, 0.7 * r)); k = seg(0.012); y[k:k + len(x)] += 0.35 * x; return y


def cinta(d, f=1.0):
    """cinta adhesiva que se despega: tirones muy seguidos que van a más, con su soplo"""
    n = seg(d); u = np.linspace(0, 1, n); tr = np.zeros(n); q = np.flatnonzero(np.diff(np.floor(np.cumsum((70 + 190 * u ** 1.3) * f * (1 + 0.5 * np.interp(u * d * 40, np.arange(int(d * 40) + 2), rng.standard_normal(int(d * 40) + 2)).clip(-0.8, 1.5))) / SR)) > 0); tr[q] = rng.uniform(0.2, 1, len(q))
    c = ruido(0.006, bq("banda", 2900 * f, 0.6)) * np.exp(-eje(0.006) / 0.0012); m = nfft(n + len(c)); y = np.fft.irfft(np.fft.rfft(tr, m) * np.fft.rfft(c, m), m)[:n]; y = y / np.abs(y).max() + 0.12 * barrido(d, lambda z: 1500 + 2600 * z / d, 0.7)
    return bordes(y * np.sin(np.pi * u ** 0.8) ** 0.4, 0.006, 0.02)


def manotazo(fuerza=1.0):
    """los dedos contra el canto de un móvil: carne, plástico y lo de dentro que tiembla"""
    return junta(0.30, (pegada(0.16, 0.022, 900), 1.0, 1), (modos(0.16, [(260, 1, 0.022), (590, 0.8, 0.014), (1240, 0.5, 0.008), (2650, 0.3, 0.004)]), 0.9 * fuerza, 1), ("impact/impact_131", 0.5, 0.8))


def iman():
    """¡clac!: la cara, otra vez en su sitio"""
    y = modos(0.14, [(1420, 1, 0.012), (2380, 0.8, 0.008), (3900, 0.5, 0.005), (520, 0.8, 0.018)]); x = ruido(0.004, bq("alto", 2000)) * np.exp(-eje(0.004) / 0.0008); y[: len(x)] += x
    return junta(0.22, (y, 1, 1), ("toggle/ps5-double_04", 0.6, 0.9), (grave_(110, 190, 0.03, 0.2, 1.4), 0.6, 1))


def blando(r=1.0):
    """una cara de goma que cae sobre una mesa"""
    y = modos(0.14, [(150 * r, 1, 0.026), (310 * r, 0.7, 0.016), (640 * r, 0.35, 0.008)]); x = tela(0.09, 900 * r, 30); y[: len(x)] += 0.7 * x / np.abs(x).max(); return bordes(y, 0.001, 0.04)


def clonc():
    """colgar: seco, de plástico gordo, y nada detrás"""
    return junta(0.32, (modos(0.26, [(196, 1, 0.045), (392, 0.8, 0.03), (780, 0.6, 0.016), (1530, 0.4, 0.008)]), 1, 1), ("impact/impact_133", 0.8, 0.8), (pegada(0.2, 0.03, 620), 1.0, 1), (grave_(66, 130, 0.07, 0.3, 1.6), 0.7, 1))


def politono(d):
    """cuatro notas chillonas de móvil de 2004, nuestras: mi-si-la-mi, las tres de la serie y la octava, a toda prisa y otra vez"""
    y = np.zeros(seg(d + 0.02)); a, i = 0.0, 0
    while a < d - 0.03:
        q = min(0.105, d - a); s = eje(q); f = mt((88, 95, 93, 100)[i % 4]); ph = 2 * np.pi * f * s
        v = np.tanh(2.4 * np.sin(ph)) + 0.35 * np.sin(2 * ph + 0.5) + 0.3 * np.tanh(2 * np.sin(ph / 2)); k = seg(a) if a else 0; v = bordes(v * np.interp(s / q, [0, 0.1, 0.8, 1], [0.8, 1, 0.9, 0.5]), 0.002, 0.008); y[k:k + len(v)] += v[: len(y) - k]
        i += 1; a += 0.112 if i % 4 else 0.215
    return filtra(y, bq("alto", 900), bq("bajo", 7500), bq("campana", 3100, 1.0, 4))


# ───────────────────────── EFECTOS: todos en su sitio ─────────────────────────
def hace_efectos():
    movil, seco, limpio, jefe, grave = (pista() for _ in range(5))                         # movil: la videollamada, que se calla al colgar · jefe: la sala, detrás de ti
    R, C, H, U = t["respuesta"], t["crono"], t["hongkong"], t["suena"]
    def soplo(p, a, b, L, f0=350, f1=2600, pico=0.5, gira=0.0, que=None):
        """aire que se mueve con la cámara o con el móvil; gira = de qué lado a qué lado"""
        d = b - a; u = np.linspace(0, 1, seg(d)); y = np.stack([barrido(d, lambda q: f0 + (f1 - f0) * np.sin(np.pi * np.clip(q / d, 0, 1)) ** 2, 0.85) for _ in range(2)], 1)
        e = np.where(u < pico, (u / pico) ** 2.2, ((1 - u) / (1 - pico)) ** 1.8); q = np.clip(0.5 + gira * (u - 0.5), 0, 1) * np.pi / 2
        pon(p, a, bordes(y * e[:, None] * np.stack([np.cos(q), np.sin(q)], 1), 0.01, 0.03), L, que=que)

    # 1 · la cara cuelga y no para de hablar. Dos manotazos, y en su sitio
    pon(movil, 0.0, cinta(0.26, 0.8), -38, 0.1, que="la tira de celo aguanta")                 # muy bajita: a -29 tapaba el «Paga» del primer grito
    paga = altavoz(lee(os.path.join(W, "audios/j1.mp3")).mean(1)[: seg(0.90)], 1.6, 420, 3200)
    for i, a in enumerate(J["murmura"]): pon(movil, a, bordes(paga, 0.01, 0.02), -29 if a > t["cae"] else -31, 0.08, que="«paga ya», por lo bajo, y otra vez" if i == 0 else None)
    a, d, n = J["atasco"]
    for i in range(n): pon(movil, a + d * i, junta(0.05, ("glitch/glitch_004", 1, 1)), -35, (-0.3, 0.3)[i % 2], True, que="la llamada se atasca" if i == 0 else None)
    pon(seco, t["golpecito"] - 0.42, tela(0.34, 1200, 24), -31, -0.6)
    pon(seco, t["golpecito"], manotazo(0.8), -18, -0.25, True, que="palmada", tope=0.7); pon(movil, t["golpecito"] + 0.02, junta(0.16, ("glitch/glitch_007", 1, 1)), -30, 0, True)
    pon(seco, t["vuelve"], manotazo(1.0), -16.5, -0.25, True, que="y otra", tope=0.8)
    pon(movil, CLAC, iman(), -18.5, 0.05, True, que="¡clac!: la cara, en su sitio", tope=0.7)
    pon(movil, CLAC + 0.10, aviso((88, 95), 0.5, 1.3), -26, 0.05)
    soplo(seco, t["acerca"] - 0.06, t["acerca"] + 0.40, -26, 260, 2000, 0.45, 0.0, "acercas el móvil")
    pon(movil, t["cae"], cinta(0.80), -20, 0.08, que="se vuelve a despegar"); pon(movil, t["cae"] + 0.84, blando(1.2), -25, 0.1, True)
    pon(movil, t["cae"] + 0.27, junta(0.22, (papel(0.20, 1900), 1, 1), (blando(1.6), 0.7, 1)), -25, 0.05, True, que="la cara tira la banda amarilla")
    # las cabezadas: madera, las cuatro a la vez. En «A la vez» se acaban
    for k, a in enumerate(J["cabezadas"]):
        if a < t["j1_e"]: continue                                                         # encima del grito, no
        if abs(a - t["opciones"]) < 0.15: continue                                         # caía dos fotogramas antes que las opciones y sonaba a golpe doble
        if a > C - 0.3: continue                                                           # en la cuenta atrás, la cabezada es el tic del reloj
        for i in range(4): pon(movil, a, palo(620 + 55 * i), -31, (-0.4, 0.3, -0.2, 0.45)[i], True, que="cabezada" if i == 0 else None)
    # 2 · opciones y cuenta atrás (los sonidos de la serie)
    for i, q in enumerate((0.0, 0.12, 0.22, 0.32, 0.42)):
        x = junta(0.25, ("swipe/swipe_013", 0.35, 1.1), ("stamp/stamp_014", 0.45, 0.62 + 0.04 * i), ("impact/impact_131", 1.0, 0.95 + 0.05 * i)); pon(seco, t["opciones"] + q, x, -21 if i == 0 else -22.5, (0, -0.25, 0.2, -0.2, 0.25)[i], True, que=("entra la pregunta", "opción A", "opción B", "opción C", "opción D")[i])
    for k in range(5):                                                                     # un segundo, un golpe de madera; los dos últimos, dobles y triples
        v = 1 if k < 3 else k - 1
        for i in range(v): pon(seco, C + k + i / v, palo(1180 if i == 0 else 890), -21 + 0.9 * k - (3 if i else 0), 0.3, True, que=f"0:0{5 - k}" if i == 0 else None)
        if C + k < t["a_la_vez"]:
            for i in range(4): pon(movil, C + k + 0.03, palo(620 + 55 * i), -29, (-0.4, 0.3, -0.2, 0.45)[i], True)
    for i in range(9):
        a, u = C + 5 * (i / 9) ** 0.92, i / 8; x = np.tanh(bombo(47, 55, 0.3, 0.10, 0.05) * 1.6); y = np.zeros(seg(0.5)); y[: len(x)] += x; k = seg(0.135); y[k:k + len(x)] += 0.6 * x[: len(y) - k]; pon(seco, a, y, -24 + 4 * u, 0, True, que="latido", tope=0.6)
    for i, (a, o) in enumerate(J["duda"]):
        if i: pon(seco, a, junta(0.06, ("tap/tap_028", 1, 1.5)), -32, {"A": -0.3, "B": -0.1, "C": 0.1, "D": 0.3}[o], True, que=f"el cursor pasa por {o}")
        if o == "C": pon(movil, a + 0.02, junta(0.22, ("glitch/glitch_005", 1, 0.9)), -27, 0.4, True, que="tu casilla se queda cargando")
    pon(seco, t["a_la_vez"], con_sala(junta(0.6, (grave_(52, 120, 0.16, 0.6, 1.8), 1, 1), (pegada(0.3, 0.06, 480), 0.8, 1)), OFI, -14), -17.5, 0, True, que="los cinco se paran y te miran", tope=0.7)
    # 3 · respuesta: se corta todo; una nota limpia. Sello en la B
    calla(movil, R, R + 0.12, 0.004); calla(seco, R, R + 0.12, 0.004)
    pon(limpio, R, con_sala(cola(nota_limpia(), 0.4), MADERA, -22), -17.5, que="acierto: una nota limpia")
    pon(seco, R + 0.13, sello(), -19, 0.2, True, que="sello: llama el ladrón", tope=0.7)
    for i in range(3): pon(seco, R + 0.18 + 0.07 * i, tela(0.13, 3000, 60), -33, (-0.2, 0, 0.2)[i], que=f"se tacha la {'BCD'[i]}")
    soplo(seco, t["fuera"] - 0.30, t["fuera"] + 0.22, -27, 260, 1900, 0.5, 0.0, "sube el móvil")
    pon(seco, t["colgar"], clonc(), -15.5, 0.15, True, que="CLONC: cuelgas", tope=0.9)
    calla(movil, t["colgar"] + 0.02, t["copia"] - 0.30, 0.02, 0.01); marca(t["colgar"], "desaparece el ruido de la llamada")
    # 4 · las cinco caras, al suelo
    pan = (0.0, -0.4, 0.4, -0.4, 0.4)
    for i, a in enumerate(CAEN):
        pon(movil, a - 0.10, cinta(0.24, 1.0 + 0.12 * i), -25, pan[i], que=f"se despega la cara {i + 1}"); pon(movil, a + 0.30, blando((0.8, 1.15, 1.05, 1.3, 0.95)[i]), -20.5, pan[i], True, que="y cae")
        pon(movil, a + 0.48, blando((0.8, 1.15, 1.05, 1.3, 0.95)[i] * 1.2), -30, pan[i], True)
    pon(movil, t["copia"] + 0.18 + 0.5, palo(480), -26, 0, True, que="las cabezas lisas dicen que sí")
    # 5 · Hong Kong: quince golpes de caja y el total. Los sellos de la policía
    pon(seco, H, junta(0.4, ("stamp/stamp_021", 0.9, 0.7), (grave_(70, 140, 0.08, 0.4, 1.7), 1, 1), (pegada(0.25, 0.05, 640), 1, 1)), -18, 0, True, que="PASÓ DE VERDAD", tope=0.7)
    pon(seco, H + 0.13, junta(0.1, ("tap/tap_012", 1, 0.9)), -27, 0, True)
    for i, a in enumerate(J["golpes"]): pon(seco, a, con_sala(cola(caja(0.92 + 0.028 * i, 0.30), 0.2), OFI, -16), -22 + 0.10 * i, (-0.5, -0.25, 0, 0.25, 0.5)[i % 5], True, que=f"pago {i + 1}")
    a = t["veinticinco"]; pon(seco, a, con_sala(junta(1.0, (caja(0.84), 1, 1), (grave_(48, 110, 0.20, 0.8, 1.9), 1, 1)), OFI, -13), -15.5, 0, True, que="25", tope=0.8)
    pon(seco, a + 0.42, junta(0.4, ("stamp/stamp_014", 0.8, 0.7), (grave_(58, 120, 0.10, 0.4, 1.6), 0.8, 1)), -20, 0, True, que="MILLONES"); pon(seco, a + 0.95, junta(0.1, ("tap/tap_012", 1, 0.9)), -27, 0, True)
    pon(seco, t["segun"], tela(0.2, 1500, 30), -28)
    for i, a in enumerate(SELLOS): pon(seco, a, junta(0.35, ("stamp/stamp_021", 1, 0.82 + 0.05 * i), (pegada(0.2, 0.03, 760), 0.8, 1)), -19.5, (-0.4, 0, 0.4, -0.4, 0)[i], True, que=f"FALSO {i + 1}")
    for i, a in enumerate(J["busca"]): pon(seco, a, junta(0.08, ("tap/tap_028", 1, 1.25)), -30, (-0.4, 0, 0.4, -0.4, 0)[i], True, que="el marco va mirando a los falsos" if i == 0 else None)
    pon(limpio, t["el"], con_sala(cola(marimba(83, 0.3), 0.4), MADERA, -14), -20, 0.4, que="«él»: el único real")
    # 6 · la regla, y llamas tú
    a = t["regla"]; pon(seco, a, junta(0.3, ("swipe/swipe_013", 0.4, 0.9), ("impact/impact_131", 1, 0.8), (grave_(74, 130, 0.06, 0.3, 1.4), 0.7, 1)), -20, 0, True, que="la regla")
    pon(seco, t["contesta"], tela(0.18, 1900, 40), -29, que="se va la regla")
    pon(seco, t["llama"], junta(0.14, ("tap/tap_028", 0.7, 0.8), (modos(0.1, [(310, 1, 0.016), (820, 0.7, 0.008)]), 1, 1)), -19, 0.2, True, que="aprietas LLAMAR")
    s = eje(U + 0.55 - t["llama"] - 0.12); pon(seco, t["llama"] + 0.12, bordes(altavoz(np.sin(2 * np.pi * 425 * s) + 0.2 * np.sin(2 * np.pi * 850 * s)), 0.02, 0.05), -31, 0.1, que="el tono de llamada, en tu móvil")
    # 7 · y suena detrás de ti
    d = t["conecta"] - U; x = estereo(politono(d)); u = np.clip(np.arange(len(x)) / SR / 0.55, 0, 1); q = (0.12 + 0.38 * u) * np.pi / 2; x = x * np.stack([np.cos(q), np.sin(q)], 1) * (0.55 + 0.45 * u)[:, None]
    pon(jefe, U, con_sala(cola(x, 0.5), OFI, -7), -15.5, que="el politono de tu jefe, a dos metros", tope=0.6); calla(jefe, t["conecta"] + 0.30, t["conecta"] + 0.31, 0.25)
    m = motor(d, 176, 1.0); z = np.zeros(len(m)); k = 0.05
    while k < d - 0.05: v = taza(1.1) * rng.uniform(0.3, 1); i = seg(k); z[i:i + len(v)] += v[: len(z) - i]; k += rng.uniform(0.045, 0.09)
    pon(jefe, U, con_sala(cola(m / np.abs(m).max() + 0.6 * z / np.abs(z).max(), 0.3), OFI, -10), -24, -0.1, que="zumba contra la taza")
    soplo(seco, U - 0.02, U + 0.58, -23, 260, 2300, 0.45, -0.8, "giras la cabeza")
    pon(jefe, U + 0.10, con_sala(cola(tela(0.55, 900, 18), 0.3), OFI, -12), -27, -0.2, que="él también se gira"); pon(jefe, U + 0.60, con_sala(cola(taza(0.9), 0.3), OFI, -12), -29, 0.2, True)
    pon(jefe, t["coge"], con_sala(cola(tela(0.38, 1100, 22), 0.3), OFI, -12), -27, -0.2, que="se lo pone en la oreja, del revés")
    pon(jefe, t["conecta"], con_sala(cola(junta(0.12, ("toggle/ps5-double_04", 1, 1.1)), 0.3), OFI, -12), -23, -0.2, True, que="descuelga"); pon(seco, t["conecta"] + 0.06, altavoz(aviso((81, 88), 0.4, 1.4)), -26, 0.1, que="y en tu móvil, 00:00")
    pon(jefe, t["yo"] - 0.22, con_sala(cola(tela(0.26, 1000, 24), 0.3), OFI, -12), -30, 0.2, que="se señala"); pon(jefe, t["busca"], con_sala(cola(tela(0.40, 1000, 22), 0.3), OFI, -12), -28, -0.2, que="se lo quita de la oreja")
    for i in range(4): pon(jefe, t["busca"] + 0.45 + 0.20 * i, con_sala(cola(junta(0.05, ("tap/tap_028", 1, 1.1 + 0.1 * (i % 2))), 0.3), OFI, -12), -31, -0.2, True, que="toca por detrás, buscando la cámara" if i == 0 else None)
    s = eje(0.5); z = (np.sin(2 * np.pi * 5200 * s) + 0.6 * np.sin(2 * np.pi * 7830 * s)) * np.exp(-s / 0.10)
    pon(jefe, t["linterna"], con_sala(cola(junta(0.5, ("toggle/heated-blanket_03", 1.0, 1.2), (z, 0.35, 1), (pegada(0.12, 0.02, 1500), 0.5, 1)), 0.3), OFI, -13), -18.5, -0.15, True, que="¡clic!: la linterna, en el ojo", tope=0.7)
    pon(jefe, t["linterna"] + 0.06, con_sala(cola(tela(0.3, 1000, 24), 0.3), OFI, -12), -28); pon(jefe, t["n7_si"], con_sala(cola(taza(1.0), 0.4), OFI, -10), -25, 0.3, True, que="te brinda con el café")
    return movil + seco + limpio + jefe, grave


# ───────────────────────── AMBIENTE ─────────────────────────
def hace_ambiente():
    p = pista(); R, U, Z = t["respuesta"], t["suena"], N / SR; g = np.random.default_rng(9)
    # la oficina, por la mañana, muy baja: aire, teclados lejos y voces sin palabras. En la respuesta, nada; cuando te giras hacia él, un poco más
    y = aire(Z); s = np.arange(len(y)) / SR; sorda = np.interp(s, [0, t["opciones"], t["crono"], R - 0.01, R, R + 0.5, R + 1.2, t["hongkong"], t["regla"], U, U + 0.5, t["congela"], t["congela"] + 0.3], [0, 0, -3, -5, -40, -40, -4, -7, -5, -3, 1, 0, -8])
    pon(p, 0, bordes(y * dB(sorda)[:, None], 0.004, 0.2), -42)
    v = pista(Z)
    for i, (pan, marca_, r) in enumerate(((-0.8, "halo-soft", 1.0), (-0.45, "uhk-soft", 0.92), (0.6, "asus-kbd-soft", 1.08))):
        x = np.zeros(len(v))
        for a, n, f in teclado(g.uniform(5.0, 7.5), marca_, 0.02 + 0.03 * i, Z - 0.2, g): q = tono(banco.get(n), r); j = seg(a + 1e-4); q = q[: max(0, len(x) - j)]; x[j:j + len(q)] += f * q
        v += con_sala(estereo(filtra(x, bq("bajo", 3600)), pan), OFI, -5)
    v = v / np.sqrt(np.mean(v ** 2)); h = gentio(Z, int(4 * Z), OFI, -1); v += 0.5 * h[: len(v)] / np.sqrt(np.mean(h ** 2)); pon(p, 0, bordes(v * dB(sorda)[:, None], 0.004, 0.2), -37); marca(0, "oficina de día, muy baja")
    # la cafetera, desde el primer fotograma: está a tu izquierda y nadie la mira hasta el final
    b = estereo(borboteo(Z), -0.45); cerca = np.interp(s, [0, t["opciones"], R - 0.01, R, R + 0.5, R + 1.2, U, U + 0.5, t["congela"], t["congela"] + 0.4], [0, -5, -7, -40, -40, -6, -4, 5, 4, -4]); pon(p, 0, bordes(con_sala(b, OFI, -8)[: len(s)] * dB(cerca)[: len(b), None], 0.05, 0.3), -36, que="la cafetera borbotea")
    # el ruido de la llamada: soplo de altavoz pequeño, hasta que cuelgas
    d = t["colgar"] + 0.01; z = eje(d); y = altavoz(ruido(d, bq("banda", 1300, 0.4)) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.7 * z)) + 0.05 * np.sin(2 * np.pi * 400 * z)); y = y * np.interp(z, [0, R - 0.005, R, R + 0.12, R + 0.4], [1, 1, 0, 0, 1]); pon(p, 0, bordes(estereo(y), 0.01, 0.006), -39, que="el ruido de la llamada")
    return p


# ───────────────────────── MÚSICA (original, la de la temporada 1) ─────────────────────────
_ten = np.array(J["tension"], float)
def tension(s): return float(np.interp(s, _ten[:, 0], _ten[:, 1]))


def musica_tensa():
    """seis por ocho, un compás por segundo de la cuenta atrás. Las tres notas (mi-si-la) no paran y debajo se mueve el suelo. En mayor y con pizzicato
    tonto solo mientras la cara está en su sitio; el resto, en menor, con los arcos, el timbal y la caja china. Sigue la curva de tensión y se corta en seco en la respuesta"""
    fin, cr = t["respuesta"], t["crono"]; capas = {k: pista(fin) for k in ("mar", "arc", "baj", "tim", "tic", "tre", "col", "piz")}
    n = round(fin - cr); e = (fin - cr) / n / 6                                            # corchea
    SUELO = (40, 36, 33, 42, 35); CUERDA = ((52, 59), (52, 60), (52, 57), (54, 60), (54, 57))      # mi m · do · la m · fa# dism · si 7
    k0 = -int(np.floor(cr / e))
    for k in range(k0, n * 6):
        s = cr + k * e; T = tension(s); q = k % 6; comp = k // 6; cuenta = s > cr - 1e-3
        if t["golpecito"] < s < CLAC: continue                                             # con los manotazos se queda en el aire
        if CLAC <= s < t["cae"] - 0.05:                                                    # la cara encaja: tonta y alegre, como su sonrisa
            raiz = (40, 45, 40, 47)[comp % 4]; 
            if q in (0, 3): pon(capas["baj"], s, pulsada(raiz + (0 if q == 0 else 7), 0.4, 1.2, 1.8), g=0.9)
            elif q in (2, 5): [pon(capas["piz"], s, pizz(m, 0.26), g=0.8) for m in ((64, 68) if raiz == 40 else (64, 69) if raiz == 45 else (66, 71))]
            m = {0: 76, 2: 71, 4: 69, 5: 68}.get(q) if comp % 2 == 0 else {0: 71, 2: 73, 3: 71, 5: 76}.get(q)
            if m: pon(capas["mar"], s, marimba(m, 0.5), g=0.8, pan=0.25 * (-1) ** k)
            continue
        raiz = SUELO[min(4, comp)] if cuenta else (40, 41)[comp % 2]; motivo = (76, 71, 69) if not cuenta or comp < 4 else (75, 71, 69)
        # marimba: primero una nota de cada dos; con más tensión, todas; al final, doblada arriba
        if T < 0.60: m = motivo[q // 2] if q % 2 == 0 else None
        else: m = motivo[q % 3]
        if m:
            g = (1.0 if q == 0 else 0.8 if q == 3 else 0.62) * (0.45 + 0.55 * T); pon(capas["mar"], s, marimba(m - 12, round(0.25 + 0.5 * T, 1)), g=g, pan=0.25 * (-1) ** k); pon(capas["mar"], s, marimba(m - 24, 0.2), g=g * 0.55)
            if T > 0.60: pon(capas["mar"], s, marimba(m, 0.8), g=g * 0.75 * min(1, (T - 0.55) * 5), pan=-0.45)
            if T > 0.90: pon(capas["mar"], s + e / 2, marimba(m, 0.4), g=g * 0.35, pan=0.5)
        # arcos cortos
        toca = q in (0, 3) if T < 0.56 else q in (0, 2, 3, 5) if T < 0.74 else True
        if T > 0.41 and toca:
            a_, b_ = CUERDA[min(4, comp)] if cuenta else (raiz + 12, raiz + 19); g = (1.0 if q in (0, 3) else 0.6) * (0.35 + 0.65 * T); F = round(0.15 + 0.8 * T ** 2, 1)
            pon(capas["arc"], s, arco(a_, 0.12, F), g=g); pon(capas["arc"], s, arco(b_, 0.10, F), g=g * 0.7)
            if T > 0.85: pon(capas["arc"], s, arco(a_ + 12, 0.09, F), g=g * 0.5)
        # contrabajo y timbal
        if q == 0 or (q == 3 and T > 0.60) or (q == 5 and T > 0.88): pon(capas["baj"], s, pulsada(raiz if raiz > 34 else raiz + 12, 0.7, 1.2, 1.1), g=(1.0 if q == 0 else 0.65) * (0.5 + 0.5 * T))
        if T > 0.55 and (q == 0 or (cuenta and q == 3)): pon(capas["tim"], s, timbal(raiz if raiz > 38 else raiz + 12, 0.6 if q == 0 else 0.35), g=(1.0 if q == 0 else 0.6) * T)
        # caja china: tic, tac
        if q in (0, 3) or (T > 0.94 and q in (1, 4)): pon(capas["tic"], s, palo(1040 if q == 0 else 800), g=(0.8 if q in (0, 3) else 0.4) * (0.3 + 0.5 * T), pan=-0.3)
    q, i, red = fin - 1.4, 0, 1.4                                                          # redoble de timbal en el último segundo y medio
    while q < fin - 0.02: u = max(0.0, 1 - (fin - q) / red); pon(capas["tim"], q, timbal(47, 0.4, 0.5), g=0.10 + 0.75 * u ** 1.8); q += 0.083 - 0.022 * u; i += 1
    # cuerdas en trémolo: un hilo desde «Y no es tu jefe» y, en la cuenta atrás, trepan una octava
    a = t["cae"]; d = cr + 0.3 - a; y = tremolo((64, 65), d, 0, 1, 1500); pon(capas["tre"], a, bordes(y * (0.15 + 0.35 * np.linspace(0, 1, len(y)))[:, None], 0.8, 0.3))
    a = cr; d = fin - a; y = tremolo((64, 71, 77), d, 12, 3.0, 4200); pon(capas["tre"], a, bordes(y * (0.30 + 1.1 * np.linspace(0, 1, len(y)) ** 2)[:, None], 0.3, 0.003))
    a = t["cae"]; pon(capas["col"], a, acorde((28, 40, 47), fin - a, lambda u: 170 + 900 * np.interp(a + u * (fin - a), _ten[:, 0], _ten[:, 1]) ** 2.2, 0.5, 0.003, 10))
    capas["mar"], capas["arc"] = con_sala(capas["mar"], MADERA, -13), con_sala(capas["arc"], MADERA, -11)
    tot = capas["mar"] * 1.15 + capas["arc"] * 0.85 + filtra(capas["baj"], bq("campana", 700, 0.9, 5), bq("alto", 36)) * 0.42 + con_sala(capas["tim"], MADERA, -13) * 0.55 + con_sala(capas["tic"], MADERA, -15) * 1.0 + con_sala(capas["tre"], MADERA, -10) * 0.60 + capas["col"] * 0.28 + con_sala(capas["piz"], MADERA, -13) * 0.8
    tot = filtra(tot, bq("campana", 1800, 0.6, 4.5), bq("graves", 130, 0.7, -2.5))        # casi todos lo van a oír en el altavoz de un móvil: lo que cuenta va por encima de 300 Hz
    # nivel: lo manda la tensión, no la suma de capas (por tramos de 1,2 s, suave)
    s = np.arange(len(tot)) / SR; L = lufs(media(potencia_k(tot), 1.2))
    quiero = np.interp(s, *zip(*[(0, -25), (CLAC, -26), (t["cae"], -24.5), (t["opciones"], -22.5), (cr, -20.5), (cr + 2, -18.8), (fin - 1.5, -17.2), (fin, -15.8)]))
    corr = np.clip(quiero - L, -30, 14); k = 441; c = corr[::k]; v = np.hanning(61); v /= v.sum(); c = np.convolve(np.pad(c, 30, "edge"), v, "valid")
    tot *= dB(np.interp(np.arange(len(tot)), np.arange(len(c)) * k, c))[:, None]
    y = pista(); y[: len(tot)] = bordes(tot, 0.01, 0.003); marca(0, "las tres notas, bajas y tensas"); marca(CLAC, "dos compases tontos"); marca(t["cae"], "la música se pone seria"); marca(fin, "la música corta en seco")
    return y


def musica_grave():
    """Hong Kong y la policía: una nota grave que se queda, y otra más abajo. Nada más"""
    p = pista()
    for a, z, m, que in ((t["hongkong"], t["segun"], 40, "nota grave"), (t["segun"], t["regla"], 36, "nota grave, más abajo")):
        d = z - a + 0.15; pon(p, a, pulsada(m, 1.6, 0.8, 0.8), g=1.0, que=que); pon(p, a, timbal(m, 0.3), g=0.5); y = acorde((m, m + 7, m + 12), d, lambda u: 260 + 240 * np.sin(np.pi * u), 0.25, 0.25, 12); pon(p, a, y, g=0.55)
    return fija(con_sala(p, MADERA, -12), -24, 0.5)


def musica_pizz():
    """de puntillas, muy bajito, con la regla: contrabajo y cuerdas pellizcadas con las mismas tres notas, hasta que aprietas LLAMAR. El chiste va en seco"""
    p = pista()
    def c(s, m, g=1.0, d=0.42): pon(p, s, pizz(m, d), g=g)
    def b(s, m, g=1.0, d=0.5): pon(p, s, pulsada(m, d, 1.1, 1.7), g=0.7 * g)
    a, z = t["regla"] + 0.10, t["llama"]; n = round((z - a) / 0.42); h = (z - a) / n
    for i in range(n): b(a + i * h, (40, 47, 45, 47)[i % 4], 0.9); c(a + (i + 0.5) * h, (68, 71, 69, 66)[i % 4], 0.6, 0.25); (i % 2 == 0) and c(a + i * h, (76, 71, 69, 71)[(i // 2) % 4], 0.7)
    p = fija(con_sala(p, MADERA, -13), -21.0, 0.6); marca(a, "pizzicato, muy bajito"); calla(p, t["llama"], N / SR, 0.03, 0); marca(t["llama"], "la música calla: el chiste va en seco")
    q = pista()                                                                            # «Este sí es tu jefe»: dos notas de contrabajo, y ya
    for s, m in ((t["n7_e"] + 0.03, 47), (t["congela"] + 0.05, 40)): pon(q, s, pulsada(m, 0.9, 1.2, 1.0))
    marca(t["n7_e"] + 0.03, "dos notas de contrabajo"); return p + fija(con_sala(q, MADERA, -13), -19, 0.6)


def musica_final():
    """congelada y con la pregunta dorada: acorde cálido, y las tres notas bajan por fin a su sitio, mi mayor"""
    a = t["congela"]; d = N / SR - a; p = pista()
    y = acorde((40, 47, 52, 59, 64), d, lambda u: 900 + 500 * np.sin(np.pi * np.clip(u * 1.6, 0, 1)), 0.25, 0.9, 12) + 0.8 * acorde((56, 66, 71, 76), d, lambda u: 1200 + 700 * np.sin(np.pi * np.clip(u * 1.6, 0, 1)), 0.5, 1.0, 9)
    pon(p, a, y * np.interp(np.arange(len(y)) / SR, [0, t["n8_e"] - a, d], [1, 0.9, 0.6])[:, None])
    for s, m, g in ((a + 0.05, 76, 1), (a + 0.27, 71, 0.9), (a + 0.49, 69, 1), (t["n8_e"] + 0.10, 68, 1.2), (t["n8_e"] + 0.10, 76, 0.6)):
        pon(p, s, marimba(m, 0.35, 1.5), g=0.55 * g, pan=0.15 * (-1) ** m); pon(p, s, marimba(m - 12, 0.2, 1.5), g=0.35 * g)
    marca(a, "acorde cálido"); marca(t["n8_e"] + 0.10, "las tres notas resuelven"); return fija(con_sala(filtra(p, bq("graves", 160, 0.7, -3)), MADERA, -9), -20, 0.6)


# ───────────────────────── MEZCLA ─────────────────────────
def suaviza(c, k):
    v = np.hanning(2 * k + 3)[1:-1]; v /= v.sum(); return np.convolve(np.pad(c, k, "edge"), v, "valid")


def maximo(c, k):
    return np.lib.stride_tricks.sliding_window_view(np.pad(c, k, "edge"), 2 * k + 1).max(1)


def guarda_voz(voz, otras, grave):
    """baja música, efectos y ambiente cuando hay voz, lo justo para que quede MARGEN dB por encima (control cada 5 ms)"""
    k = 220; v = potencia_k(voz); n = N // k
    V, Vc = lufs(media(v, 0.3))[::k][:n], lufs(media(v, 0.03))[::k][:n]
    habla = maximo((Vc > VOZ_LUFS - 19).astype(float), 14)
    def baja_de(x):
        R = lufs(media(potencia_k(x), 0.1))[::k][:n]; return suaviza(maximo(np.where(habla > 0, np.maximum(0, MARGEN - (V - R)), 0), 9), 9)
    base = suaviza(maximo(habla, 12), 24)
    baja = baja_de(sum(otras.values()))
    def despacio(c, tau):
        """vuelve poco a poco cuando calla la voz, para que no bombee"""
        y, g, q = c.copy(), 0.0, np.exp(-k / SR / tau)
        for i, v in enumerate(c): g = max(v, g * q); y[i] = g
        return y
    dura = lambda c: dB(-np.interp(np.arange(N), np.arange(n) * k + k / 2, c))[:, None]
    for nombre, extra in (("musica", 2.0), ("efectos", 0.0), ("ambiente", 2.0)):
        otras[nombre] *= dura(suaviza(despacio(baja + base * extra, 0.30), 6) if nombre != "efectos" else baja)
    otras["efectos"] += grave * dura(baja_de(grave))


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


def apunta():
    """añade este reel a sfx/lib/usados.json sin tocar nada más: se vuelve a leer justo antes de escribir, por si otro reel ha apuntado los suyos"""
    usos = json.load(open(USOS, encoding="utf-8")); antes = {k: list(v) for k, v in usos.items()}
    for rel in banco.usados:
        l = usos.setdefault(rel, [])
        if banco.reel not in l: l.append(banco.reel)
    assert all([x for x in usos[k] if x != banco.reel] == [x for x in v if x != banco.reel] for k, v in antes.items())
    tmp = USOS + ".videollamada-falsa"; json.dump(usos, open(tmp, "w", encoding="utf-8"), ensure_ascii=False, indent=0, sort_keys=True); os.replace(tmp, USOS)
    print(f"banco: {len(banco.usados)} sonidos apuntados")


def lee(ruta):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", ruta, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(r, np.float32).astype(float).reshape(-1, 2)


def revisa():
    """no se puede oír desde aquí: se mide. Lee la mezcla ya hecha y sus pistas"""
    y = lee(SALIDA); P = {k: lee(os.path.join(PISTAS, f"{k}.wav")) for k in ("voz", "musica", "efectos", "ambiente")}; fondo = P["musica"] + P["efectos"] + P["ambiente"]; mal = []
    tp = 20 * np.log10(pico_real(y).max()); L = integrado(y); print(f"{len(y) / SR:.2f} s · {L:.2f} LUFS · pico real {tp:.2f} dBTP · suma de pistas = mezcla: {np.abs(sum(P.values()) - y).max():.5f}")
    if abs(L + 14) > 0.3 or tp > -1 or abs(len(y) - N) > 1: mal.append("sonoridad, pico o duración")
    pv, pf = potencia_k(P["voz"]), potencia_k(fondo); print("\nvoz sobre el fondo (dB, ponderación K, solo donde suena la voz) · peor palabra")
    for k in FRASES:
        a, b = seg(t[f"{k}_s"]), seg(t[f"{k}_e"]); v, f = pv[a:b], pf[a:b]; hay = media(v, 0.05) > np.mean(v) * 0.02; dif = 10 * np.log10(v[hay].mean() / max(f[hay].mean(), 1e-12))
        peor = min((10 * np.log10(pv[seg(q["s"] + 1e-4):seg(q["e"])].mean() / max(pf[seg(q["s"] + 1e-4):seg(q["e"])].mean(), 1e-12)), q["w"]) for q in J["palabras"] if toma(q) == k)
        print(f"  {k:4s} {lufs(v[hay].mean()):6.1f} LUFS  +{dif:4.1f} dB   «{peor[1]}» +{peor[0]:.1f}{'   <-- POCO' if dif < 9 else ''}")
        if dif < 9: mal.append(f"voz {k}")
    print("\ntramos (LUFS): total | voz | música | efectos | ambiente"); po = {k: potencia_k(x) for k, x in dict(total=y, **P).items()}
    cortes = ["grito", "golpecito", "vuelve", "cae", "opciones", "crono", "a_la_vez", "respuesta", "cuelgas", "colgar", "copia", "hongkong", "veinticinco", "segun", "el", "regla", "contesta", "suena", "conecta", "yo", "busca", "linterna", "n7_s", "congela", "fin"]
    for a, b in zip(cortes, cortes[1:]):
        i, j = int(t[a] * SR), min(int(t[b] * SR), len(y)); print(f"  {t[a]:6.2f}-{t[b]:6.2f} {a:13s}" + " ".join(f"{float(lufs(po[k][i:j].mean())):7.1f}" for k in po))
    print("\ngolpes: fotograma en que suben de verdad, frente al suyo")                       # cuándo salta la energía de los efectos cerca de su momento
    env = np.abs(P["efectos"]).max(1); k = 44; e = 20 * np.log10(np.sqrt(np.maximum((env[: len(env) // k * k].reshape(-1, k) ** 2).mean(1), 1e-10)))
    for q in ("golpecito", "vuelve", "opciones", "respuesta", "colgar", "hongkong", "veinticinco", "regla", "llama", "suena", "linterna"):
        i = int(t[q] * 1000 * SR / (k * 1000)); v = e[max(0, i - 80):i + 80]; s5 = np.array([v[j:j + 6].mean() - v[max(0, j - 12):max(1, j - 1)].mean() for j in range(12, len(v) - 6)]); j = int(np.argmax(s5)) + 12 + max(0, i - 80); f = (j * k / SR - t[q]) * FPS
        print(f"  {q:13s} fotograma {t[q] * FPS:6.0f}   desfase {f:+.2f}   salto {s5.max():4.1f} dB{'   <-- MIRAR' if abs(f) > 1 else ''}")
    m = lambda a, b: float(lufs(potencia_k(y)[int(a * SR):int(b * SR)].mean()))
    q = lambda x, a, b: 20 * np.log10(np.abs(x[seg(a):seg(b)]).max() + 1e-9)
    print(f"\nsilencio tras la respuesta: música {q(P['musica'], t['respuesta'] + 0.003, t['hongkong'] - 0.02):.0f} dB · salto {m(t['respuesta'] - 1, t['respuesta']):.1f} → {m(t['respuesta'] + 0.02, t['respuesta'] + 0.12):.1f} LUFS")
    print(f"música durante el chiste: {q(P['musica'], t['llama'] + 0.01, t['n7_e']):.0f} dB · última centésima: {20 * np.log10(np.abs(y[-seg(0.01):]).max() + 1e-9):.0f} dB")
    if os.environ["REVISA"] != "2": print("\nMEDIDAS BIEN" if not mal else "\nMIRAR: " + ", ".join(mal)); return
    import difflib, unicodedata
    from faster_whisper import WhisperModel
    M = WhisperModel("medium", device="cpu", compute_type="int8", cpu_threads=3)
    lim = lambda x: "".join(c for c in unicodedata.normalize("NFD", x.lower()) if c.isalnum()); x = y.mean(1)
    q = np.interp(np.arange(0, len(x), SR / 16000), np.arange(len(x)), x).astype(np.float32); oye = " ".join(s.text.strip() for s in M.transcribe(q, language="es", beam_size=5)[0])
    print(f"\nlo que entiende Whisper en la mezcla de un tirón ({difflib.SequenceMatcher(None, lim(' '.join(p['w'] for p in J['palabras'])), lim(oye), autojunk=False).ratio():.0%}):\n  {oye}\n\ny frase a frase")
    for k in FRASES:
        q = x[max(0, int((t[f"{k}_s"] - 0.25) * SR)):int((t[f"{k}_e"] + 0.25) * SR)]; q = np.interp(np.arange(0, len(q), SR / 16000), np.arange(len(q)), q).astype(np.float32); oye = " ".join(s.text.strip() for s in M.transcribe(q, language="es", beam_size=5)[0])
        dice = " ".join(p["w"] for p in J["palabras"] if toma(p) == k); r = difflib.SequenceMatcher(None, lim(dice), lim(oye)).ratio(); print(f"  {k:4s} {r:4.0%}  {oye}")
        if r < 0.85: mal.append(f"no se entiende {k}")
    print("\nTODO BIEN" if not mal else "\nMIRAR: " + ", ".join(mal))


def main():
    if os.environ.get("REVISA"): return revisa()
    voz = hace_voz()
    efectos, grave = hace_efectos()
    otras = dict(musica=musica_tensa() + musica_grave() + musica_pizz() + musica_final(), efectos=efectos, ambiente=hace_ambiente())
    guarda_voz(voz, otras, grave)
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
    if os.environ.get("GUARDAR") == "1": apunta()


if __name__ == "__main__":
    main()
