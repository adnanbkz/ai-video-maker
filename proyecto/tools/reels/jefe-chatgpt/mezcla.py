"""Mezcla de sonido de jefe-chatgpt: voz + música + efectos + ambiente. Todo anclado a tiempos.json. Los instrumentos, el limitador y la guarda de la voz son
los de viernes-1758; las sillas, el rotulador y la voz igualada, de delete-sin-where; los teléfonos que se suman, de wannacry-2017.

Uso (desde proyecto/):   .venv/bin/python tools/reels/jefe-chatgpt/mezcla.py        (unos 20 s)
  REVISA=1 ...                   no mezcla: mide la que hay (sonoridad por tramos, voz sobre el fondo en cada frase, cada golpe en su fotograma)
  REVISA=2 ...                   lo mismo y además la transcribe con Whisper
  GUARDAR=1 ...                  apunta en el banco los sonidos usados (solo con el render final)
Entrada: src/reels/jefe-chatgpt/tiempos.json, public/voice/jefe-chatgpt_{narrador,jefe}.wav
Salida:  public/mix/jefe-chatgpt.wav (44,1 kHz estéreo, -14 LUFS, pico real <= -1,5 dB) y W/audios/pistas/{voz,musica,efectos,ambiente}.wav + marcas.json

La idea: la música de la temporada 1, la de las tres notas de madera, mi-si-la. Aquí empieza tonta y alegre, como la sonrisa del portátil; con el papel se pone
seria, aprieta en la cuenta atrás y se corta en seco en la respuesta. Vuelve de puntillas con la regla, se calla con el segundo timbrazo (el chiste va en seco)
y, con el ojo en la mirilla, las tres notas caen por fin en su sitio. Todos los sonidos son propios o del banco libre (CC0).
"""
import json, os, subprocess, sys, time, wave
import numpy as np

T0 = time.time()
AQUI = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(AQUI, "../../.."))
W = os.path.abspath(os.path.join(ROOT, "../../2026-12-29_jefe-chatgpt"))
SRC = os.path.join(ROOT, "src/reels/jefe-chatgpt")
PISTAS = os.path.join(W, "audios/pistas")
SALIDA = os.path.join(ROOT, "public/mix/jefe-chatgpt.wav")
sys.path.insert(0, os.path.join(ROOT, "tools"))
from sfx_banco import Banco, USOS

SR = 44100
VOZ_LUFS = -16.0
MARGEN = 13.0                           # dB que la voz queda por encima de todo lo demás cuando habla
OBJETIVO, TECHO = -14.0, -1.8           # LUFS integrados y pico real (dBTP) de la mezcla

J = json.load(open(os.path.join(SRC, "tiempos.json"), encoding="utf-8"))
t, FPS = {**J["t"], **J["frases"]}, J["fps"]
N = int(round(J["frames"] / FPS * SR))
banco = Banco("jefe-chatgpt")           # siempre con nombre de archivo: así no cambia de sonidos al volver a mezclar
rng = np.random.default_rng(45)
MARCAS = []
# desfases que salen de escena.py: si allí cambian, aquí también
SUENAN = [t["telefonos"] + a for a in (0.0, .30, .62, .92)]                       # escena.py SUENAN
CARRERAS = [(t["telefonos"] + .05, t["telefonos"] + 1.05, .8, -.8), (t["telefonos"] + 1.30, t["telefonos"] + 2.25, -.8, .8), (t["pidio"] - .92, t["pidio"] + .02, .8, -.2)]
SUELTO = t["respuesta"] + .05                                                     # escena.py TS: sueltas el boli


def palabra(toma, w, lado="s", n=0):
    """segundo de una palabra de la voz (n = cuál, si se repite)"""
    q = [p for p in J["palabras"] if p["toma"] == toma and p["w"].strip("¿?….,:«»¡!").lower() == w]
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
    with wave.open(os.path.join(ROOT, f"public/voice/jefe-chatgpt_{nombre}.wav")) as w:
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


FRASES = ["j1", "j2", "j3", "n1", "n2", "n3", "n4", "n5", "j4", "n6"]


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
        if k in ("j1", "j2", "j3"): y = con_sala(cola(y, 0.4), OFI, -19)                   # el jefe, en la sala; Ricky, en tu cabeza
        if k == "j4": y = con_sala(cola(filtra(y, bq("agudos", 5200, 0.7, -3.0)), 0.9), VACIA, -16)      # al otro lado de la puerta, en el rellano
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


def vaso(r=1.0):
    """una copa que se posa en la barra"""
    y = modos(0.35, [(2250 * r, 1, 0.09), (3710 * r, 0.6, 0.06), (5650 * r, 0.35, 0.035), (1190 * r, 0.3, 0.03)]) * 0.55
    return junta(0.35, (y, 0.6, 1), ("stamp/stamp_012", 1.0, 0.85))


def nudillos(f=1.0):
    """un golpe de nudillos en una puerta"""
    y = modos(0.18, [(112 * f, 1, 0.045), (225 * f, 0.9, 0.03), (405 * f, 0.6, 0.018), (760 * f, 0.4, 0.010), (1600 * f, 0.25, 0.004)]); c = ruido(0.006, bq("banda", 1400, 0.7)) * np.exp(-eje(0.006) / 0.0015); y[: len(c)] += c * 0.8
    return bordes(y, 0.0005, 0.04)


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


def rotulador(d):
    """una raya de rotulador gordo: chilla un poco"""
    s = eje(d); k = int(d * 170) + 2; y = ruido(d, bq("banda", 2100, 0.8)) + 0.25 * np.sin(2 * np.pi * np.cumsum(1250 + 260 * np.sin(2 * np.pi * 2.2 * s)) / SR)
    return bordes(y * (0.55 + 0.45 * np.abs(np.interp(s * 170, np.arange(k), rng.standard_normal(k)))) * np.interp(s / d, [0, 0.15, 0.8, 1], [0.5, 1, 0.9, 0.3]), 0.006, 0.02)


def teclado(ritmo, marca_, a, b, g, siempre=()):
    """las teclas de una persona entre a y b: rachas de palabras, pausas para pensar y la barra. siempre = tramos en los que no para. Devuelve [(segundo, sonido, fuerza)]"""
    s, q = a, []
    while s < b:
        for i in range(int(g.integers(4, 13))):
            if s >= b: break
            q.append((s, f"click/{marca_}", g.uniform(0.55, 1.0) * (1.1 if i == 0 else 1))); s += max(0.055, g.normal(1 / ritmo, 0.22 / ritmo))
        if not any(x <= s < y for x, y in siempre): s += float(g.choice([0.10, 0.18, 0.32, 0.55], p=[0.35, 0.35, 0.2, 0.1]))
    return q


def telefono(k, d, lejos=0.5):
    """teléfono de mesa de oficina, propio: dos tonos que tiemblan. Cada uno, un poco distinto"""
    f = (610, 700, 545, 815, 655)[k % 5]; v = (17.5, 21, 15, 24, 19)[k % 5]; s = eje(d); e = np.zeros(len(s)); c = 1.5 + 0.13 * k
    e[(s % c) < 0.78] = 1; e = np.convolve(e, np.ones(441) / 441, "same"); g = 0.5 + 0.5 * np.sign(np.sin(2 * np.pi * v * s)); ph = 2 * np.pi * np.cumsum(f * (1 + 0.26 * g)) / SR
    y = (np.sin(ph) + 0.45 * np.sin(2 * ph + 0.4) + 0.28 * np.sin(3 * ph) + 0.12 * np.sin(5 * ph)) * e; return filtra(np.tanh(y), bq("alto", 420), bq("bajo", 5200 - 3300 * lejos))


def sello():
    """sello de caucho sobre papel, con el muelle que vuelve"""
    y = junta(0.45, (grave_(74, 150, 0.06, 0.4, 1.6), 0.9, 1), ("stamp/stamp_021", 0.9, 0.78), ("impact/impact_133", 0.7, 0.85), ("toggle/ps5-double_04", 0.6, 0.75), (pegada(0.25, 0.04, 720), 1.1, 1)); q = junta(0.14, ("toggle/sd-squelchy_03", 1, 0.8)); k = seg(0.13); y[k:k + len(q)] += 0.28 * q
    return con_sala(cola(np.tanh(y * 1.1), 0.4), OFI, -14)


def lapiz(d, g0=0.7, g1=1.0):
    """una raya de boli sobre papel apoyado en una carpeta"""
    s = eje(d); y = ruido(d, bq("banda", 3600, 0.8)) + 0.5 * ruido(d, bq("banda", 1500, 1.2))
    return bordes(y * np.linspace(g0, g1, len(s)) * (0.55 + 0.45 * np.abs(np.interp(s * 210, np.arange(int(d * 210) + 2), rng.standard_normal(int(d * 210) + 2)))), 0.004, 0.012)


def carton(f=1.0, d=0.30):
    """caja de cartón con cosas dentro: panza hueca y un crujido"""
    y = junta(d, (modos(0.2, [(118 * f, 1, 0.045), (212 * f, 0.8, 0.03), (395 * f, 0.6, 0.016), (820 * f, 0.4, 0.008)]), 1, 1), ("impact/impact_107", 0.5, 0.7), (papel(0.12, 1500), 0.35, 1))
    return bordes(y, 0.0008, 0.05)


def clic_boli(baja=True):
    """el pulsador de un boli: un clic al apretar, otro al soltar"""
    y = modos(0.05, [(2450, 1, 0.004), (3900, 0.8, 0.003), (1180, 0.5, 0.006), (6100, 0.3, 0.002)]); c = ruido(0.003, bq("alto", 2500)) * np.exp(-eje(0.003) / 0.0007); y[: len(c)] += c
    return bordes(tono(y, 1.0 if baja else 1.16), 0.0003, 0.012)


def rueda(d, r0=26, r1=52):
    """un boli de seis caras que rueda por el papel: un golpecito por cara"""
    y = np.zeros(seg(d) + seg(0.05)); s = 0.0
    while s < d: u = s / d; x = modos(0.03, [(1500 * rng.uniform(.9, 1.1), 1, 0.004), (2700, 0.6, 0.003), (640, 0.5, 0.006)]); k = seg(s + 1e-5); y[k:k + len(x)] += x[: len(y) - k] * (0.45 + 0.55 * u) * rng.uniform(.7, 1); s += 1 / (r0 + (r1 - r0) * u)
    return y


def cuac():
    """el pato de goma, aplastado por la carpeta"""
    d = 0.15; s = eje(d); u = s / d; f = 780 + 520 * np.sin(np.pi * u ** 0.7); ph = 2 * np.pi * np.cumsum(f) / SR
    return bordes(sum(np.sin(ph * h) / h ** 0.7 for h in range(1, 7)) * np.sin(np.pi * u) ** 0.5 * (0.7 + 0.3 * np.sin(2 * np.pi * 60 * s)), 0.006, 0.03)


def silbido(notas):
    """silbar mirando al techo: [(segundo, nota, duración)], con su aire y su vibrato"""
    d = max(a + q for a, _, q in notas) + 0.1; y = np.zeros(seg(d))
    for a, m, q in notas:
        s = eje(q); f = mt(m) * (1 - 0.05 * np.exp(-s / 0.03)) * (1 + 0.010 * np.sin(2 * np.pi * 5.6 * s) * np.clip(s / 0.15, 0, 1)); v = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.05 * np.sin(4 * np.pi * np.cumsum(f) / SR)
        v = v + 0.10 * ruido(q, bq("banda", mt(m), 3.0)); k = seg(a) if a else 0; v = bordes(v * np.sin(np.pi * np.clip(s / q, 0, 1)) ** 0.35, 0.02, 0.05); y[k:k + len(v)] += v[: len(y) - k]
    return y


def dingdong(fuerza=1.0):
    """el timbre de casa: dos barras de metal, sol sostenido y mi, con su martillito"""
    y = np.zeros((seg(1.9), 2))
    for a, m, g in ((0.0, 76, 1.0), (0.36, 72, 0.95)):
        s = eje(1.5); f = mt(m); v = sum(q * np.exp(-s / c) * np.sin(2 * np.pi * f * r * s + r) for r, q, c in ((1, 1, 0.55), (2.76, 0.45, 0.22), (5.40, 0.22, 0.09), (8.93, 0.10, 0.04)))
        c = modos(0.02, [(2600, 1, 0.003), (900, 0.7, 0.005)]); v[: len(c)] += 0.6 * c; k = seg(a) if a else 0; y[k:k + len(v)] += estereo(bordes(v, 0.0006, 0.2), 0.12 if a else -0.12)[: len(y) - k] * g * fuerza
    return y


# ───────────────────────── EFECTOS: todos en su sitio ─────────────────────────
def hace_efectos():
    ofi, seco, limpio, casa, grave = (pista() for _ in range(5))                           # una por sitio: en cada corte seco se calla la del sitio anterior
    R, C, B, M = t["respuesta"], t["crono"], t["banco"], t["mirilla"]
    def soplo(p, a, b, L, f0=350, f1=2600, pico=0.5, gira=0.0, que=None):
        """aire que se mueve con la cámara; gira = de qué lado a qué lado"""
        d = b - a; u = np.linspace(0, 1, seg(d)); y = np.stack([barrido(d, lambda q: f0 + (f1 - f0) * np.sin(np.pi * np.clip(q / d, 0, 1)) ** 2, 0.85) for _ in range(2)], 1)
        e = np.where(u < pico, (u / pico) ** 2.2, ((1 - u) / (1 - pico)) ** 1.8); q = np.clip(0.5 + gira * (u - 0.5), 0, 1) * np.pi / 2
        pon(p, a, bordes(y * e[:, None] * np.stack([np.cos(q), np.sin(q)], 1), 0.01, 0.03), L, que=que)

    # 1 · la caja, contra tu pecho
    pon(ofi, 0.0, papel(0.16, 1700), -26, 0, que="la caja viene")
    pon(ofi, 0.16, con_sala(cola(carton(0.9), 0.3), OFI, -14), -17, 0, True, que="la caja, en tus brazos", tope=0.7)
    for a, x, L in ((0.22, vaso(0.8), -29), (0.30, papel(0.18, 3600), -32), (0.40, vaso(0.86), -33)): pon(ofi, a, x, L, 0.25, True)
    pon(ofi, t["pulgar"], tela(0.3, 1200, 24), -30, 0.4)
    # 2 · te giras: el nuevo, en tu silla
    soplo(seco, t["silla"] - 0.04, t["silla"] + 0.46, -23, 260, 2300, 0.45, 0.8, "giras la cabeza")
    pon(ofi, t["silla"] + 0.12, silla(3, 0.52, 1.1), -21, 0.3, que="la silla se da la vuelta")
    pon(ofi, t["silla"] + 0.66, con_sala(cola(aviso((88, 95)), 0.3), OFI, -14), -20.5, 0.1, que="campanita: hola")
    pon(ofi, t["gran_idea"], con_sala(junta(0.7, ("pop/pop_008", 0.8, 1.0), (aviso((83, 88, 92), 0.6), 1, 1)), OFI, -16), -19, 0.1, True, que="¡Gran idea, jefe!")
    # 3 · el papel y el boli
    soplo(seco, t["papel"] - 0.12, t["papel"] + 0.32, -24, 260, 2300, 0.5, -0.8, "vuelves")
    pon(ofi, t["papel"] + 0.08, papel(0.42, 2700), -25, -0.4); pon(ofi, t["papel"] + 0.26, cuac(), -24, 0.0, que="el pato, aplastado")
    pon(ofi, t["papel"] + 0.50, junta(0.3, (carton(1.25), 1, 1), ("stamp/stamp_012", 0.7, 0.8)), -19, 0, True, que="la carpeta cae en la caja", tope=0.6)
    pon(ofi, t["boli"] + 0.02, junta(0.12, (clic_boli(), 1, 1), ("tap/tap_012", 0.5, 0.9)), -22, 0.4, True, que="coges el boli")
    # 4 · opciones y cuenta atrás
    for i, q in enumerate((0.0, 0.12, 0.22, 0.32, 0.42)):
        x = junta(0.25, ("swipe/swipe_013", 0.35, 1.1), ("stamp/stamp_014", 0.45, 0.62 + 0.04 * i), ("impact/impact_131", 1.0, 0.95 + 0.05 * i)); pon(ofi, t["opciones"] + q, x, -21 if i == 0 else -22.5, (0, -0.25, 0.2, -0.2, 0.25)[i], True, que=("entra la pregunta", "opción A", "opción B", "opción C", "opción D")[i])
    for k in range(5):                                                                     # un segundo, un golpe de madera; los dos últimos, dobles y triples. Y tu boli, cada vez más nervioso
        v = 1 if k < 3 else k - 1
        for i in range(v): pon(ofi, C + k + i / v, palo(1180 if i == 0 else 890), -21 + 0.9 * k - (3 if i else 0), 0.3, True, que=f"0:0{5 - k}" if i == 0 else None)
        for i in range(2 * (1, 1, 2, 2, 3)[k]): pon(ofi, C + k + 0.42 + 0.085 * i, clic_boli(i % 2 == 0), -28 + 0.8 * k, 0.55, True, que="clic del boli" if i == 0 else None)
    for i in range(9):
        a, u = C + 5 * (i / 9) ** 0.92, i / 8; x = np.tanh(bombo(47, 55, 0.3, 0.10, 0.05) * 1.6); y = np.zeros(seg(0.5)); y[: len(x)] += x; k = seg(0.135); y[k:k + len(x)] += 0.6 * x[: len(y) - k]; pon(ofi, a, y, -24 + 4 * u, 0, True, que="latido", tope=0.6)
    for i, (a, o) in enumerate(J["duda"]):
        if i: pon(ofi, a, junta(0.06, ("tap/tap_028", 1, 1.5)), -32, {"A": -0.3, "B": -0.1, "C": 0.1, "D": 0.3}[o], True, que=f"el cursor pasa por {o}")
    pon(ofi, t["reloj"], tela(0.34, 1100, 22), -29, 0.3, que="mira el reloj")
    for i in range(4): pon(ofi, t["reloj"] + 0.36 + 0.2 * i, modos(0.03, [(4300, 1, 0.003), (6100, 0.6, 0.002)]), -34, 0.35, True)
    for q in ("codo", "codo2"): pon(ofi, t[q], junta(0.2, (tela(0.16, 900, 20), 0.8, 1), (modos(0.1, [(150, 1, 0.02), (330, 0.6, 0.012)]), 0.9, 1)), -22, 0.4, True, que="te empuja la mano" if q == "codo" else "y otra vez")
    # 5 · respuesta: se corta todo; una nota limpia. Sueltas el boli
    calla(ofi, R, R + 0.12, 0.004); calla(seco, R, R + 0.12, 0.004)
    pon(limpio, R, con_sala(cola(nota_limpia(), 0.4), MADERA, -22), -17.5, que="acierto: una nota limpia")
    for i in range(3): pon(ofi, R + 0.1 + 0.07 * i, lapiz(0.13), -34, (-0.2, 0, 0.2)[i], que=f"se tacha la {'ABC'[i]}")
    pon(ofi, SUELTO + 0.11, junta(0.12, (modos(0.06, [(1250, 1, 0.008), (2350, 0.7, 0.005), (430, 0.6, 0.012)]), 1, 1), ("tap/tap_028", 0.6, 1.0)), -21, 0.2, True, que="sueltas el boli")
    pon(ofi, SUELTO + 0.14, rueda(0.28), -24, 0.15, que="rueda por el papel")
    for a, L in ((0.42 + 0.44, -23), (0.42 + 0.60, -27), (0.42 + 0.68, -31), (0.42 + 0.72, -34)): pon(ofi, SUELTO + a, con_sala(cola(modos(0.09, [(2050, 1, 0.012), (3480, 0.7, 0.008), (860, 0.5, 0.012)]), 0.3), OFI, -12), L, 0.1, True, que="y al suelo" if L == -23 else None)
    pon(ofi, t["senala"], junta(0.14, (modos(0.08, [(210, 1, 0.014), (560, 0.7, 0.008), (1500, 0.3, 0.003)]), 1, 1), ("tap/tap_028", 0.5, 0.8)), -22, -0.3, True, que="tu dedo en «BAJA VOLUNTARIA»")
    pon(ofi, t["subraya"], rotulador(0.55), -24, 0.0, que="subrayado rojo")
    a = t["silba"]; pon(ofi, a, con_sala(cola(silbido([(0.0, 88, 0.17), (0.19, 85, 0.17), (0.38, 88, 0.17), (0.57, 93, 0.34), (0.95, 92, 0.16), (1.13, 88, 0.40)]), 0.4), OFI, -9), -25, 0.0, que="silba mirando al techo")
    soplo(seco, t["sin_paro"] - 0.15, t["sin_paro"] - 0.004, -26, 260, 1800, 0.9, 0.3)
    pon(seco, t["sin_paro"], sello(), -13, 0.2, True, que="¡PUM! SIN PARO", tope=0.9)
    # 6 · la regla: su carta, tu firma
    pon(ofi, t["regla"] - 0.06, papel(0.42, 2500), -22, -0.4, que="CARTA DE DESPIDO"); pon(ofi, t["regla"] + 0.34, junta(0.2, ("stamp/stamp_012", 1, 0.9)), -26, 0, True)
    for i in range(5): pon(ofi, t["regla"] + 0.95 + 0.33 * i, tela(0.18, 2600, 40), -34, -0.4)      # se rasca la cabeza
    a, b = t["escribe"], t["rubrica"] - 0.12; pon(ofi, a - 0.03, clic_boli(), -25, 0.2, True)
    for i in range(14): d = (b - a) / 14; pon(ofi, a + d * i, lapiz(d * 0.8, 0.6, 1), -26, -0.3 + 0.5 * i / 14, que="escribes «No conforme»" if i == 0 else None)
    d = (t["escrito"] - t["rubrica"]) / 5
    for i in range(5): pon(ofi, t["rubrica"] + d * i, lapiz(d * 0.95, 0.5, 1), -25, 0.1 + 0.06 * i, que="y firmas" if i == 0 else None)
    pon(ofi, t["escrito"] + 0.04, junta(0.08, (clic_boli(False), 1, 1)), -24, 0.3, True)
    # 7 · el banco: te agachas; 45 vueltas, los teléfonos, él corriendo. «Perdón», y silencio
    soplo(seco, B - 0.02, B + 0.62, -24, 220, 1900, 0.5, 0.7, "te agachas delante del nuevo"); pon(ofi, B + 0.60, con_sala(cola(carton(0.75, 0.34), 0.3), OFI, -13), -21, -0.6, True, que="la caja, al suelo")
    pon(ofi, B + 0.12, tela(0.5, 1000, 18), -29)
    n = 45
    for k in range(n):
        a = t["cambia"] + (t["cambia_fin"] - t["cambia"] - 0.15) * k / n + 0.08; pon(ofi, a, junta(0.05, (palo(900 + 26 * k), 1, 1)), -31 + 2 * k / n, -0.4 + 0.8 * (k % 9) / 8, True, que="45 puestos, uno a uno" if k == 0 else None)
        if k % 3: continue                                                                   # la vuelta es tres veces más rápida: un golpecito por cada tres
        a = t["perdon"] + 0.1 + (t["pidio"] - t["perdon"] - 0.35) * k / n + 0.08; pon(ofi, a, junta(0.05, (palo(2070 - 26 * k), 1, 1)), -31, 0.4 - 0.8 * (k % 9) / 8, True, que="y vuelven" if k == 0 else None)
    z = t["pidio"]
    for i, a in enumerate(SUENAN + [t["telefonos"] + 1.2, t["telefonos"] + 1.7]):
        x = telefono(i, z - a, (0.1, 0.1, 0.6, 0.6, 0.9, 0.9)[i]); x = con_sala(estereo(x, (-0.5, 0.5, -0.7, 0.7, -0.2, 0.3)[i]), OFI, (-14, -14, -7, -7, -3, -3)[i]); pon(ofi, a, x, (-23.5, -24, -27, -27, -29, -29)[i], que=f"teléfono {i + 1}")
    for i, (a, b, x0, x1) in enumerate(CARRERAS):
        k = 0
        while a + 0.155 * k < b: u = 0.155 * k / (b - a); pon(ofi, a + 0.155 * k, filtra(modos(0.12, [(92, 1, 0.03), (185, 0.8, 0.02), (560, 0.4, 0.008), (1200, 0.2, 0.004)]), bq("bajo", 2400)), -31, x0 + (x1 - x0) * u, True, que="el jefe corre" if k == 0 else None); k += 1
    pon(ofi, z - 0.02, chirrido(0.16, lambda u: 700 + 500 * u, 70), -27, -0.2, que="frena en seco")
    calla(ofi, z + 0.14, z + 0.20, 0.03, 0.02); marca(z, "«perdón»: los teléfonos se callan de golpe")
    for a, pan in ((0.34, -0.3), (0.46, 0.1)): pon(ofi, z + a, junta(0.1, ("tap/tap_012", 1, 0.8)), -40, pan, True)      # baja los auriculares
    # 8 · tu puerta: el timbre, él que se gira y vuelve a llamar
    calla(ofi, M, N / SR, 0.004, 0); calla(seco, M, N / SR, 0.004, 0)
    pon(casa, M, con_sala(cola(dingdong(), 0.8), CUARTO, -9), -16.5, 0, True, que="ding-dong", tope=0.7)
    soplo(casa, M + 0.02, M + 0.66, -28, 200, 1100, 0.4, 0.0, "te acercas a la mirilla")
    for i in range(4): pon(casa, M + 0.10 + 0.17 * i, filtra(modos(0.12, [(88, 1, 0.03), (170, 0.7, 0.02), (430, 0.3, 0.01)]), bq("bajo", 900)), -31, (-0.2, 0.2)[i % 2], True)
    a = t["se_gira"]
    for i in range(3): pon(casa, a + 0.16 * i, con_sala(cola(junta(0.12, (modos(0.1, [(240, 1, 0.012), (520, 0.8, 0.008), (1500, 0.3, 0.004)]), 1, 1)), 0.7), VACIA, -6), -29, (-0.2, 0.0, 0.2)[i], True, que="se gira" if i == 0 else None)
    pon(casa, a + 0.10, con_sala(cola(carton(1.1), 0.6), VACIA, -8), -29, 0, True)
    pon(casa, t["timbre2"], con_sala(cola(dingdong(), 0.8), CUARTO, -9), -16, 0, True, que="ding-dong, otra vez", tope=0.7)
    a = t["suspira"] + 0.35; pon(casa, a, con_sala(cola(tela(0.5, 700, 12), 0.5), VACIA, -8), -33)
    pon(casa, t["recoge"] + 0.10, con_sala(cola(carton(0.85), 0.6), VACIA, -8), -27, 0, True, que="se le caen los brazos")
    a = t["ojo"]; pon(casa, a + 0.06, con_sala(cola(tela(0.4, 1100, 24), 0.4), VACIA, -8), -29); pon(casa, a + 0.24, con_sala(cola(carton(0.7, 0.34), 0.6), VACIA, -6), -25, 0.1, True, que="la caja, al suelo")
    soplo(casa, a + 0.10, t["congela"], -24, 200, 1500, 0.92, 0.0)
    pon(casa, t["congela"] - 0.04, con_sala(junta(0.4, (nudillos(0.72), 1, 1), (grave_(62, 120, 0.09, 0.4, 1.6), 0.8, 1)), CUARTO, -12), -16.5, 0, True, que="el ojo, en la mirilla", tope=0.8)
    return ofi + seco + limpio + casa, grave


# ───────────────────────── AMBIENTE ─────────────────────────
def hace_ambiente():
    p = pista(); M, R = t["mirilla"], t["respuesta"]; g = np.random.default_rng(9)
    # la oficina, por la mañana: aire, teclados lejos y voces sin palabras. En la respuesta, nada; con los teléfonos, revuelo
    y = aire(M); s = np.arange(len(y)) / SR; sorda = np.interp(s, [0, t["opciones"], t["crono"], R - 0.01, R, R + 0.5, R + 1.2, t["pidio"], t["pidio"] + 0.1, M], [0, 0, -3, -5, -40, -40, 0, 0, -8, -4])
    pon(p, 0, bordes(y * dB(sorda)[:, None], 0.004, 0.002), -40)
    v = pista(M)
    for i, (pan, marca_, r) in enumerate(((-0.8, "halo-soft", 1.0), (-0.45, "uhk-soft", 0.92), (0.4, "asus-kbd-soft", 1.08), (0.75, "halo-soft", 0.88), (0.1, "uhk-medium", 0.97))):
        x = np.zeros(len(v))
        for a, n, f in teclado(g.uniform(5.0, 7.5), marca_, 0.02 + 0.03 * i, min(M, t["telefonos"] + 0.3 * i), g): q = tono(banco.get(n), r); j = seg(a + 1e-4); q = q[: max(0, len(x) - j)]; x[j:j + len(q)] += f * q
        v += con_sala(estereo(filtra(x, bq("bajo", 3600)), pan), OFI, -7)
    v = v / np.sqrt(np.mean(v ** 2)); h = gentio(M, int(4 * M), OFI, -1); v += 0.5 * h[: len(v)] / np.sqrt(np.mean(h ** 2)); pon(p, 0, bordes(v * dB(sorda)[:, None], 0.004, 0.002), -34); marca(0, "oficina de día: teclas y voces lejos")
    d = t["pidio"] - t["telefonos"]; h = gentio(d, int(16 * d), OFI, -3); pon(p, t["telefonos"], bordes(h * np.linspace(0.3, 1, len(h))[:, None], 0.2, 0.02), -31, que="revuelo")
    # el rellano: hueco, con eco, el zumbido del aplique y la tele de un vecino
    d = N / SR - M; s = eje(d); y = np.stack([ruido(d, bq("bajo", 240), bq("alto", 45)) * 3 for _ in range(2)], 1) + estereo(sum(np.sin(2 * np.pi * 100 * k * s + k) * w for k, w in ((1, 1), (2, 0.6), (3, 0.3)))) * 0.06
    pon(p, M, bordes(y, 0.01, 0.05), -41)
    h = filtra(gentio(d, int(7 * d), VACIA, 0), bq("bajo", 620), bq("alto", 170)); m = np.zeros((len(h), 2)); a = 0.3
    while a < d - 0.5: x = estereo(marimba(int(g.choice((64, 67, 69, 71))) - 12, 0.1), -0.5); k = seg(a); x = x[: max(0, len(m) - k)]; m[k:k + len(x)] += x; a += float(g.choice((0.3, 0.45, 0.6)))
    h = h / np.sqrt(np.mean(h ** 2)) + 0.35 * filtra(m, bq("bajo", 500)) / np.sqrt(np.mean(m ** 2)); pon(p, M, bordes(h * np.interp(np.arange(len(h)) / SR, [0, t["congela"] - M, t["congela"] - M + 0.2, d], [1, 1, 0.35, 0.25])[:, None], 0.15, 0.3), -39, -0.4, que="el rellano y la tele de un vecino")
    return p


# ───────────────────────── MÚSICA (original, la de la temporada 1) ─────────────────────────
_ten = np.array(J["tension"], float)
def tension(s): return float(np.interp(s, _ten[:, 0], _ten[:, 1]))


def musica_tensa():
    """seis por ocho, un compás por segundo de la cuenta atrás. Las tres notas (mi-si-la) no paran y debajo se mueve el suelo. Empieza en mayor, con pizzicato
    tonto; con el papel pasa a menor y entran los arcos, el timbal y la caja china. Sigue la curva de tensión y se corta en seco en la respuesta"""
    fin, cr = t["respuesta"], t["crono"]; capas = {k: pista(fin) for k in ("mar", "arc", "baj", "tim", "tic", "tre", "col", "piz")}
    n = round(fin - cr); e = (fin - cr) / n / 6                                            # corchea
    SUELO = (40, 36, 33, 42, 35); CUERDA = ((52, 59), (52, 60), (52, 57), (54, 60), (54, 57))      # mi m · do · la m · fa# dism · si 7
    k0 = -int(np.floor(cr / e))
    for k in range(k0, n * 6):
        s = cr + k * e; T = tension(s); q = k % 6; comp = k // 6; cuenta = s > cr - 1e-3
        if s < t["papel"] - 0.12:                                                          # tonta y alegre, como su sonrisa: bajo, y dos pellizcos
            if t["silla"] - 0.02 < s < t["silla"] + 0.60: continue                          # al girarte se queda en el aire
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
    # cuerdas en trémolo: un hilo desde el papel y, en la cuenta atrás, trepan una octava
    a = t["papel"]; d = cr + 0.3 - a; y = tremolo((64, 65), d, 0, 1, 1500); pon(capas["tre"], a, bordes(y * (0.15 + 0.35 * np.linspace(0, 1, len(y)))[:, None], 0.8, 0.3))
    a = cr; d = fin - a; y = tremolo((64, 71, 77), d, 12, 3.0, 4200); pon(capas["tre"], a, bordes(y * (0.30 + 1.1 * np.linspace(0, 1, len(y)) ** 2)[:, None], 0.3, 0.003))
    a = t["papel"]; pon(capas["col"], a, acorde((28, 40, 47), fin - a, lambda u: 170 + 900 * np.interp(a + u * (fin - a), _ten[:, 0], _ten[:, 1]) ** 2.2, 0.5, 0.003, 10))
    capas["mar"], capas["arc"] = con_sala(capas["mar"], MADERA, -13), con_sala(capas["arc"], MADERA, -11)
    tot = capas["mar"] * 1.15 + capas["arc"] * 0.85 + filtra(capas["baj"], bq("campana", 700, 0.9, 5), bq("alto", 36)) * 0.42 + con_sala(capas["tim"], MADERA, -13) * 0.55 + con_sala(capas["tic"], MADERA, -15) * 1.0 + con_sala(capas["tre"], MADERA, -10) * 0.60 + capas["col"] * 0.28 + con_sala(capas["piz"], MADERA, -13) * 0.8
    tot = filtra(tot, bq("campana", 1800, 0.6, 4.5), bq("graves", 130, 0.7, -2.5))        # casi todos lo van a oír en el altavoz de un móvil: lo que cuenta va por encima de 300 Hz
    # nivel: lo manda la tensión, no la suma de capas (por tramos de 1,2 s, suave)
    s = np.arange(len(tot)) / SR; L = lufs(media(potencia_k(tot), 1.2))
    quiero = np.interp(s, *zip(*[(0, -27), (t["silla"], -27), (t["papel"], -26), (t["opciones"], -22.5), (cr, -20.5), (cr + 2, -18.8), (fin - 1.5, -17.2), (fin, -15.8)]))
    corr = np.clip(quiero - L, -30, 14); k = 441; c = corr[::k]; v = np.hanning(61); v /= v.sum(); c = np.convolve(np.pad(c, 30, "edge"), v, "valid")
    tot *= dB(np.interp(np.arange(len(tot)), np.arange(len(c)) * k, c))[:, None]
    y = pista(); y[: len(tot)] = bordes(tot, 0.01, 0.003); marca(0, "pizzicato y marimba: las tres notas, en tonto"); marca(t["papel"], "la música se pone seria"); marca(fin, "la música corta en seco")
    return y


def musica_pizz():
    """de puntillas, muy bajito, desde la regla: contrabajo y cuerdas pellizcadas con las mismas tres notas. Con los teléfonos se atropella; en «perdón» se calla.
    Delante de tu puerta, dos notas que dudan, y el segundo timbrazo la corta: el chiste va en seco"""
    p = pista()
    def c(s, m, g=1.0, d=0.42): pon(p, s, pizz(m, d), g=g)
    def b(s, m, g=1.0, d=0.5): pon(p, s, pulsada(m, d, 1.1, 1.7), g=0.7 * g)
    a, z = t["regla"] + 0.10, t["banco"]; n = round((z - a) / 0.42); h = (z - a) / n
    for i in range(n): b(a + i * h, (40, 47, 45, 47)[i % 4], 0.9); c(a + (i + 0.5) * h, (68, 71, 69, 66)[i % 4], 0.6, 0.25); (i % 2 == 0) and c(a + i * h, (76, 71, 69, 71)[(i // 2) % 4], 0.7)
    a, z = t["banco"], t["telefonos"]; n = round((z - a) / 0.36); h = (z - a) / n
    for i in range(n): b(a + i * h, (40, 43)[i // 3 % 2], 0.9); c(a + (i + 0.5) * h, (67, 71, 76)[i % 3], 0.6, 0.22)
    s = t["telefonos"]
    while s < t["pidio"] - 0.10: u = (s - t["telefonos"]) / (t["pidio"] - t["telefonos"]); h = 0.30 - 0.14 * u; i = int((s - t["telefonos"]) / 0.3); b(s, 40 + i % 7, 0.8 + 0.3 * u); c(s + h / 2, 64 + i % 7 + int(5 * u), 0.6 + 0.3 * u, 0.2); s += h
    for i, (s, m) in enumerate(((t["mirilla"] + 0.75, 64), (t["mirilla"] + 1.20, 65), (t["mirilla"] + 1.65, 64), (t["mirilla"] + 2.05, 65))): b(s, m - 24, 0.9); c(s + 0.02, m, 0.7, 0.3)
    p = fija(con_sala(p, MADERA, -13), -21.0, 0.6); marca(t["regla"] + 0.10, "pizzicato, muy bajito")
    calla(p, 0, t["regla"], 0.01, 0.01); calla(p, t["pidio"], t["mirilla"] + 0.7, 0.03, 0.01); calla(p, t["timbre2"], N / SR, 0.03, 0); marca(t["timbre2"], "la música calla: el chiste va en seco"); return p


def musica_final():
    """con el ojo en la mirilla y «¿Le abres?»: acorde cálido, y las tres notas bajan por fin a su sitio, mi mayor"""
    a = t["congela"]; d = N / SR - a; p = pista()
    y = acorde((40, 47, 52, 59, 64), d, lambda u: 900 + 500 * np.sin(np.pi * np.clip(u * 1.6, 0, 1)), 0.25, 0.9, 12) + 0.8 * acorde((56, 66, 71, 76), d, lambda u: 1200 + 700 * np.sin(np.pi * np.clip(u * 1.6, 0, 1)), 0.5, 1.0, 9)
    pon(p, a, y * np.interp(np.arange(len(y)) / SR, [0, t["n6_e"] - a, d], [1, 0.9, 0.6])[:, None])
    for s, m, g in ((a + 0.05, 76, 1), (a + 0.27, 71, 0.9), (a + 0.49, 69, 1), (t["n6_e"] + 0.10, 68, 1.2), (t["n6_e"] + 0.10, 76, 0.6)):
        pon(p, s, marimba(m, 0.35, 1.5), g=0.55 * g, pan=0.15 * (-1) ** m); pon(p, s, marimba(m - 12, 0.2, 1.5), g=0.35 * g)
    marca(a, "acorde cálido"); marca(t["n6_e"] + 0.10, "las tres notas resuelven"); return fija(con_sala(filtra(p, bq("graves", 160, 0.7, -3)), MADERA, -9), -20, 0.6)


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
    tmp = USOS + ".jefe-chatgpt"; json.dump(usos, open(tmp, "w", encoding="utf-8"), ensure_ascii=False, indent=0, sort_keys=True); os.replace(tmp, USOS)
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
        peor = min((10 * np.log10(pv[seg(q["s"] + 1e-4):seg(q["e"])].mean() / max(pf[seg(q["s"] + 1e-4):seg(q["e"])].mean(), 1e-12)), q["w"]) for q in J["palabras"] if q["toma"] == k)
        print(f"  {k:4s} {lufs(v[hay].mean()):6.1f} LUFS  +{dif:4.1f} dB   «{peor[1]}» +{peor[0]:.1f}{'   <-- POCO' if dif < 9 else ''}")
        if dif < 9: mal.append(f"voz {k}")
    print("\ntramos (LUFS): total | voz | música | efectos | ambiente"); po = {k: potencia_k(x) for k, x in dict(total=y, **P).items()}
    cortes = ["caja", "silla", "gran_idea", "papel", "opciones", "crono", "respuesta", "n2_s", "sin_paro", "regla", "escribe", "banco", "telefonos", "pidio", "mirilla", "timbre2", "j4_s", "ojo", "congela", "fin"]
    for a, b in zip(cortes, cortes[1:]):
        i, j = int(t[a] * SR), min(int(t[b] * SR), len(y)); print(f"  {t[a]:6.2f}-{t[b]:6.2f} {a:13s}" + " ".join(f"{float(lufs(po[k][i:j].mean())):7.1f}" for k in po))
    print("\ngolpes: fotograma en que suben de verdad, frente al suyo")                       # cuándo salta la energía de los efectos cerca de su momento
    env = np.abs(P["efectos"]).max(1); k = 44; e = 20 * np.log10(np.sqrt(np.maximum((env[: len(env) // k * k].reshape(-1, k) ** 2).mean(1), 1e-10)))
    for q in ("gran_idea", "opciones", "respuesta", "sin_paro", "mirilla", "timbre2", "congela"):
        i = int(t[q] * 1000 * SR / (k * 1000)); v = e[max(0, i - 80):i + 80]; s5 = np.array([v[j:j + 6].mean() - v[max(0, j - 12):max(1, j - 1)].mean() for j in range(12, len(v) - 6)]); j = int(np.argmax(s5)) + 12 + max(0, i - 80); f = (j * k / SR - t[q]) * FPS
        print(f"  {q:13s} fotograma {t[q] * FPS:6.0f}   desfase {f:+.2f}   salto {s5.max():4.1f} dB{'   <-- MIRAR' if abs(f) > 1 else ''}")
    m = lambda a, b: float(lufs(potencia_k(y)[int(a * SR):int(b * SR)].mean()))
    q = lambda x, a, b: 20 * np.log10(np.abs(x[seg(a):seg(b)]).max() + 1e-9)
    print(f"\nsilencio tras la respuesta: música {q(P['musica'], t['respuesta'] + 0.003, t['regla'] - 0.02):.0f} dB · salto {m(t['respuesta'] - 1, t['respuesta']):.1f} → {m(t['respuesta'] + 0.02, t['respuesta'] + 0.12):.1f} LUFS")
    print(f"música durante el chiste: {q(P['musica'], t['timbre2'] + 0.01, t['congela'] - 0.01):.0f} dB · efectos tras «perdón»: {q(P['efectos'], t['pidio'] + 0.2, t['mirilla'] - 0.02):.0f} dB · última centésima: {20 * np.log10(np.abs(y[-seg(0.01):]).max() + 1e-9):.0f} dB")
    if os.environ["REVISA"] != "2": print("\nMEDIDAS BIEN" if not mal else "\nMIRAR: " + ", ".join(mal)); return
    import difflib, unicodedata
    from faster_whisper import WhisperModel
    M = WhisperModel("medium", device="cpu", compute_type="int8", cpu_threads=3)
    lim = lambda x: "".join(c for c in unicodedata.normalize("NFD", x.lower()) if c.isalnum()); x = y.mean(1)
    q = np.interp(np.arange(0, len(x), SR / 16000), np.arange(len(x)), x).astype(np.float32); oye = " ".join(s.text.strip() for s in M.transcribe(q, language="es", beam_size=5)[0])
    print(f"\nlo que entiende Whisper en la mezcla de un tirón ({difflib.SequenceMatcher(None, lim(' '.join(p['w'] for p in J['palabras'])), lim(oye), autojunk=False).ratio():.0%}):\n  {oye}\n\ny frase a frase")
    for k in FRASES:
        q = x[max(0, int((t[f"{k}_s"] - 0.25) * SR)):int((t[f"{k}_e"] + 0.25) * SR)]; q = np.interp(np.arange(0, len(q), SR / 16000), np.arange(len(q)), q).astype(np.float32); oye = " ".join(s.text.strip() for s in M.transcribe(q, language="es", beam_size=5)[0])
        dice = " ".join(p["w"] for p in J["palabras"] if p["toma"] == k); r = difflib.SequenceMatcher(None, lim(dice), lim(oye)).ratio(); print(f"  {k:4s} {r:4.0%}  {oye}")
        if r < 0.85: mal.append(f"no se entiende {k}")
    print("\nTODO BIEN" if not mal else "\nMIRAR: " + ", ".join(mal))


def main():
    if os.environ.get("REVISA"): return revisa()
    voz = hace_voz()
    efectos, grave = hace_efectos()
    otras = dict(musica=musica_tensa() + musica_pizz() + musica_final(), efectos=efectos, ambiente=hace_ambiente())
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
