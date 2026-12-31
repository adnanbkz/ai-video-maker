"""Escena de movil-robado (N02): tu dormitorio de noche, una sola toma continua, sin cortes. Blender 5.3.

Render:  serie-pov-it/nuevos/blender-turno.sh -b --factory-startup -P dormitorio.py -- [frames]     (ver comun.py: ANCHO, MUESTRAS, SALIDA, SALTA, GUARDA, PNG)
Extra:   MIDE=1    dónde caen la silueta, el portátil, el bulto, el móvil y la cara del gato en píxeles 1080×1920, sin renderizar
         REVISA=1  piezas de las manos que atraviesan algo, sin renderizar (REVISA=2, y además renderiza)

PLANOS dice qué mira la cámara y desde cuándo; secuencia(), qué hace cada mano. Todo cuelga de los momentos de tiempos.json. Entre plano y plano no hay cortes: se pasa de uno a otro
con una mezcla suave, y la siguiente puede empezar antes de que acabe la anterior.
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from objetos import *
from comun import _J
import thinkpad as tk
from bpy_extras.object_utils import world_to_camera_view

LATIDOS, DUDA = _J["latidos"], _J["duda"]
CLICS = [T["clic_bloquea"], T["clic_apple"]]

# ================================================================ el portátil
APERTURA = 116.0
M_PORT = Matrix.Translation(BISAGRA) @ rotar(INCL, "X")


def m_portatil(t):
    b = 0.30 * sum(golpe(t, c, 0.02, 0.07) for c in CLICS)
    return M_PORT @ mover(0, 0, -0.005 * b) @ rotar(-0.5 * b, "X")


def apertura(t):
    a, b = T["agarra"], T["nota"]
    k = 0.35 * sale(a, b, t) + 0.65 * ss(a, b, t)
    return APERTURA * k + 2.0 * math.sin(max(0, t - b) * 22) * math.exp(-max(0, t - b) * 9) * (t > b)


def m_tapa(t):
    return m_portatil(t) @ mover(0, 0, 0.0035) @ rotar(-apertura(t), "X")


# pantalla abierta (para encuadrar): centro, derecha, arriba y normal hacia ti
_tap = M_PORT @ mover(0, 0, 0.0035) @ rotar(-APERTURA, "X")
P_C = _tap @ V3((0, -tk.PANT_C, 0.0005))
P_U, P_N, P_R = (_tap.to_3x3() @ V3((0, -1, 0))).normalized(), (_tap.to_3x3() @ V3((0, 0, -1))).normalized(), V3((1, 0, 0))

# ================================================================ cámara: tus ojos


def _cam(ojo, p, px, py, giro=0.0):
    return cam_mundo(V3(ojo), encuadra(ojo, p, px, py, G(giro)))


# 1 · sentado en la cama, vuelto hacia la mesita: el cable, delante de los ojos
OJO_1 = V3((0.400, 0.060, 1.000))
CAM_1 = cam_mundo(OJO_1, mira(OJO_1, OJO_1 + V3((math.cos(G(13)), 0, -math.sin(G(13))))))
PINZA = en_pixel(CAM_1, 552, 858, 0.600)


def cam_cable(t):
    k = ss(-0.5, T["suelta"], t)                               # avanza despacio desde el fotograma 0
    cae = ss(T["suelta"] + 0.02, T["suelta"] + 0.30, t)        # los ojos se van detrás del cable
    ojo = OJO_1 + V3((0.030 * k + 0.003 * ruido(t, 1, 0.5), 0.004 * ruido(t, 2, 0.4), 0.003 * respira(t)))
    return _cam(ojo, PINZA, 552 + 8 * ruido(t, 3, 0.45), 858 - 6 * k + 7 * ruido(t, 4, 0.5) - 150 * cae, 0.8 * ruido(t, 5, 0.4))


# 2 · de paso, el bulto de la mantita con la cola fuera
def cam_paso(t):
    return _cam((0.262, -0.120, 1.175), CAMA_GATO + V3((0, -0.05, 0.05)), 745, 960, 2.5)


def cam_frente(t, w, cx, cy, vivo=1.0):
    """De frente a la pantalla del portátil: ancho de la pantalla en px y dónde cae su centro."""
    pxm = w / tk.PANT_W
    pos = P_C + P_N * (FOCAL / pxm) - P_R * ((cx - 540) / pxm) - P_U * ((960 - cy) / pxm) + V3((0.0025 * ruido(t, 61, 0.4), 0, 0.003 * respira(t))) * vivo
    r = Matrix((P_R, P_U, P_N)).transposed().to_quaternion()
    gy, gp = 0.40 * ruido(t, 62, 0.45) * vivo, 0.34 * ruido(t, 63, 0.5) * vivo + 0.10 * sum(golpe(t, c, 0.02, 0.08) for c in CLICS)
    q = Quaternion((0, 0, 1), -G(gy)) @ r @ Quaternion((1, 0, 0), G(gp)) @ Quaternion((0, 0, 1), G(0.5 * ruido(t, 64, 0.35) * vivo))
    return cam_mundo(pos, q)


# 3 · la nota, de frente y enorme
def cam_nota(t):
    k = ss(T["nota"] - 0.2, T["opciones"], t)
    return cam_frente(t, 850 + 60 * k + 16 * golpe(t, T["clave"], 0.05, 0.16), 540, 745, 0.8)


# 4 · recostado en el cabecero: el portátil en el regazo y, a la derecha, la mantita con el bulto
OJO_2 = V3((0.120, -0.285, 1.265))


def cam_opciones(t):
    k = ss(T["opciones"], T["respuesta"], t)
    ten = ss(T["opciones"], T["respuesta"], t) * (1 - ss(T["respuesta"], T["respuesta"] + 0.4, t))
    k2 = ss(T["respuesta"] + 0.2, T["android"], t)              # con la respuesta, sueltas el aire: te echas un poco atrás
    ojo = OJO_2 + V3((0.004 * ruido(t, 11, 0.4), 0.030 * k - 0.022 * k2, -0.010 * k + 0.010 * k2 + 0.003 * respira(t)))
    cab = 5 * ten * sum(golpe(t, q, 0.05, 0.10) for q in LATIDOS if q <= t < q + 1)
    return _cam(ojo, BISAGRA + V3((0.160, -0.10, 0)), 558 + 9 * ruido(t, 12, 0.45), 1085 + 8 * ruido(t, 13, 0.5) + cab, 0.9 * ruido(t, 14, 0.35))


# 5 · las webs: la pantalla casi a todo el ancho, corrida a la izquierda para que a la derecha se siga viendo la mantita
def cam_web(t):
    k = ss(T["android"], T["iphone"], t)
    p = ss(T["iphone"] - 0.1, T["iphone"] + 0.5, t)
    return cam_frente(t, mezcla(822 + 18 * k, 930, p), mezcla(462, 520, p), 700, 0.7)


# 6 · «actívalo»: un poco más cerca, y quieta
def cam_activa(t):
    k = ss(T["activa"], T["lista"], t)
    return cam_frente(t, 962 + 14 * k + 12 * golpe(t, T["activado"], 0.04, 0.14) + 14 * golpe(t, T["hoy"], 0.04, 0.14), 540, 700, 0.35)


# 7 · la regla: atrás otra vez, con el bulto de la mantita al lado
def cam_lista(t):
    k = ss(T["lista"], T["vibra"], t)
    ojo = OJO_2 + V3((0.010 + 0.003 * ruido(t, 71, 0.4), 0.030 + 0.030 * k, 0.010 + 0.003 * respira(t)))
    return _cam(ojo, BISAGRA + V3((0.185, -0.10, 0)), 545 - 14 * k + 6 * ruido(t, 72, 0.4), 1165 + 5 * ruido(t, 73, 0.45), 0.5 * ruido(t, 74, 0.35))


# 8 · de frente al bulto, cerca. ATRAS: un poco más lejos que al principio, para que la mano que coge el borde se vea entera
ATRAS = float(os.environ.get("ATRAS", 1.18))


def cam_bulto(t):
    k = ss(T["vibra"] + 0.2, T["destapa"], t)
    e = tramo_k(t, T["vibra"], T["vibra"] + 0.6, 0.04, 0.2)
    mira_ = CAMA_GATO + V3((0.02, -0.07, 0.03))
    ojo = V3((0.170, -0.045, 1.150)) + V3((0.018, 0.016, -0.012)) * k
    ojo = mira_ + (ojo - mira_) * ATRAS + V3((0.002 * ruido(t, 81, 0.6), 0, 0.002 * respira(t)))
    return _cam(ojo, mira_, mezcla(450, 378, k) + 5 * ruido(t, 82, 0.5) + 2.5 * e * ruido(t, 85, 9), 985 + 5 * ruido(t, 83, 0.5), 0.8 * ruido(t, 84, 0.4))


# 9 · asomado al gato y al móvil, muy cerca
OJO_3 = V3((0.202, 0.118, 1.034))
PX_3 = (446, 1034)                                             # ahí cae el centro del móvil


LEJOS = 1.30                                                   # con la pastilla de la B puesta, un poco más atrás y más abajo: la cara del gato queda libre


def cam_gato(t):
    k = ss(T["destapa"], T["congela"], t)
    c = ss(T["pastilla_fin"] - 0.15, T["ex_escribe"] + 0.35, t)      # te acercas a leer
    ojo = MOV_C + (OJO_3 - MOV_C) * mezcla(LEJOS - 0.06 * ss(T["destapa"], T["pastilla_fin"], t), 1.0, c) + V3((0.003 * ruido(t, 21, 0.4), 0.010 * k, -0.006 * k + 0.002 * respira(t)))
    s_ = -14 * golpe(t, T["ex_escribe"], 0.05, 0.16)
    return _cam(ojo, MOV_C, mezcla(470, PX_3[0], c) + 6 * ruido(t, 22, 0.4), mezcla(1130, PX_3[1], c) + 6 * ruido(t, 23, 0.45) + s_, -1.5 + 0.7 * ruido(t, 24, 0.35))


# cuándo empieza a ir a cada plano, cuál y cuánto tarda. Se pisan a propósito: así no se para en medio de un giro
PLANOS = [(0, cam_cable, 0), (T["suelta"] + 0.12, cam_paso, 0.42), (T["suelta"] + 0.58, cam_nota, 0.62), (T["opciones"] - 0.36, cam_opciones, 0.66), (T["android"] - 0.42, cam_web, 0.72),
          (T["activa"] - 0.24, cam_activa, 0.60), (T["lista"] - 0.34, cam_lista, 0.72), (T["vibra"] - 0.02, cam_bulto, 0.62), (T["destapa"] + 0.10, cam_gato, 0.85)]


def _encadena(pasos, t, junta_):
    """pasos = [(cuándo empieza, función, cuánto tarda, …)]: encadena mezclas suaves aunque una empiece antes de que acabe la otra."""
    i0 = max((i for i, q in enumerate(pasos) if t >= q[0] + q[2]), default=0)      # el último ya terminado: lo de antes no cuenta
    v = pasos[i0][1](t)
    for q in pasos[i0 + 1:]:
        if t > q[0]:
            v = junta_(v, q[1](t), ss(q[0], q[0] + q[2], t), q)
    return v


def m_camara(t):
    return _encadena(PLANOS, t, lambda a, b, k, q: funde(a, b, k, (0, 0, 0.015)))


# ================================================================ dónde está cada cosa
G_CAE = 4.9                                                    # media gravedad: la de verdad
Z_CAE = PINZA.z - MESA_Z - 0.013                              # de la mano a la mesita


def m_pendulo(t):
    """El enchufe acaba de soltarse del móvil y se balancea. En `suelta` se cae: medio metro hasta la mesita, donde queda tumbado tras un bote."""
    ts = T["suelta"]
    q = min(t, ts)
    a = 15.0 * math.exp(-0.42 * q) * math.cos(2 * math.pi * 0.86 * q + 0.35)
    m = rotar(a, "Y") @ rotar(5.0 * math.sin(2 * math.pi * 0.37 * q + 0.8), "Z")
    x = t - ts - 0.03
    if x <= 0:
        return m
    tc = math.sqrt(Z_CAE / G_CAE)
    z = G_CAE * x * x if x < tc else Z_CAE - 0.045 * abs(math.sin(math.pi * min(1, (x - tc) / 0.20)))
    return mover(0.02 * ss(0, tc, x), -0.03 * ss(0, tc, x), -z) @ rotar(84 * ss(0.02, tc + 0.05, x), "Y") @ m


FRENTE = Quaternion((0, 0, 1), G(-90 + 7))
# espacio del cable: +X a la derecha de la imagen, +Y hacia el fondo, +Z arriba
CABLE_ATRAS = [(0, 0, 0.002), (0.002, 0.006, 0.020), (0.024, 0.030, 0.030), (0.085, 0.100, 0.010), (0.140, 0.240, -0.090), (0.175, 0.370, -0.220), (0.200, 0.440, -0.360), (0.21, 0.52, -0.52)]      # cae por detrás de los libros: antes se metía dentro del de arriba


def m_movil(t):
    """El móvil está toda la película en el mismo sitio: apoyado en la pata del gato, mirando hacia ti. Vibra en `vibra` y con el mensaje."""
    n = MOV_N
    arr = (V3((0.10, 0.75, 1)) - n * n.dot(V3((0.10, 0.75, 1)))).normalized()
    m = Matrix((arr.cross(n), arr, n)).transposed().to_4x4()
    e = max(tramo_k(t, T["vibra"], T["vibra"] + 0.6, 0.04, 0.1), tramo_k(t, T["ex_escribe"], T["ex_escribe"] + 0.45, 0.04, 0.1))
    s = math.sin(t * 2 * math.pi * 13.7)
    toque = golpe(t, T["pata_toca"], 0.03, 0.09)               # la pata lo empuja un pelo
    return Matrix.Translation(MOV_C) @ m @ mover(0.0010 * s * e, 0, -0.0016 * toque) @ rotar(1.0 * s * e, "Z") @ rotar(-0.8 * toque, "X")


# ================================================================ manos
def p_fuera(lado):
    return lambda t: Pose(V3((lado * 0.26, -0.50, -0.12)), rz(lado * 0.2) @ rx(0.5), lado_c(ABIERTA, lado)).en(M_PORT)


def p_pinza(t):
    """La derecha sujeta el cable con el índice y el pulgar, en alto; los otros tres dedos, abiertos y relajados. El antebrazo sale por la derecha."""
    c = CAM_1.to_3x3()
    y, z = c @ V3((-0.95, 0.20, -0.18)), c @ V3((0.12, 0.86, 0.48))
    q = ejes(y, z)
    v = 0.0006
    pz = PINZA + V3((ruido(t, 31, 0.8), ruido(t, 32, 0.7), ruido(t, 33, 0.9))) * v
    cs = [(-0.74, -1.18, 0.04), (-0.50, -0.80, 0.02), (-0.34, -0.62, -0.03), (-0.20, -0.50, -0.09)]
    p = coloca(1, q, cs, 0, pz + c @ V3((-0.0115, 0.0010, -0.0060)))
    qi = q.inverted()
    p.b = V3((0.010, 0.020, -0.010))                          # la base del pulgar se opone, como en una pinza de verdad
    fin = qi @ (pz + c @ V3((0.0105, -0.0015, 0.0070)) - p.p)
    p.g = pulgar_ik(1, fin, V3((-0.6, 0.3, -1.0)), p.b)
    return p


def p_suelta(t):
    """Los dedos se abren de golpe y el cable se va; la mano se queda un instante en el aire."""
    ts = T["suelta"]
    p, k = p_pinza(ts), sale(ts, ts + 0.10, t)
    p.c = [tuple(mezcla(x, y, k) for x, y in zip(a, b)) for a, b in zip(p.c, [(-0.10, -0.30, 0.16), (-0.08, -0.30, 0.05), (-0.12, -0.36, -0.05), (-0.16, -0.40, -0.16)])]
    p.g = tuple(mezcla(x, y, k) for x, y in zip(p.g, (-0.25, 0.45, -0.10, 0.10)))
    p.p = p.p + CAM_1.to_3x3() @ V3((0.030, 0.026, 0.016)) * k
    return p


def p_tapa(lado, t):
    """Las yemas en el canto de la tapa: empujan desde dentro mientras sube (factura-aws)."""
    ang = apertura(t)
    k = ss(0, 30, ang)
    ancho = 0.112 if lado == -1 else 0.112 - 0.024 * (1 - ss(20, 70, ang))        # la derecha, un poco más adentro al principio: al lado está la cola del gato
    obj = V3((lado * ancho, -(tk.FONDO + 0.0085) + 0.0155 * k, 0.0010 - 0.0145 * k - 0.0070 * ss(60, 112, ang)))
    ka = ss(0, 112, ang)
    q = rz(lado * 0.20) @ rx(G(-4 + 50 * ka))
    cs = lado_c([(-0.10 + 0.38 * ka, -0.30 + 0.20 * ka, 0.05), (-0.06 + 0.36 * ka, -0.26 + 0.18 * ka, 0.0), (-0.09 + 0.38 * ka, -0.30 + 0.20 * ka, -0.05), (-0.20 + 0.46 * ka, -0.40 + 0.28 * ka, -0.10)], lado)
    ml = m_portatil(t).inverted() @ m_tapa(t)
    return coloca(lado, q, cs, 1, ml @ obj, (-0.25 + 0.25 * ka, lado * 0.20, -0.2 + 0.2 * ka, 0), -G(50) * ka).en(m_portatil(t))


def p_aire(lado, t):
    """Con la nota encendida se quedan en el aire, a los lados: un respingo en «contraseñas»."""
    b = ss(T["nota"] + 0.5, T["opciones"] - 0.1, t)
    res = golpe(t, T["nota"] + 0.03, 0.05, 0.22) + 1.3 * golpe(t, T["clave"], 0.05, 0.25)
    p = V3((lado * 0.092, -0.408, 0.040)).lerp(V3((lado * 0.086, -0.398, 0.028)), b) + V3((lado * 0.006, -0.006, 0.010)) * res + tiembla(t, 60 + lado * 7, 0.0007)
    q = rz(lado * mezcla(0.02, 0.10, b)) @ rx(mezcla(0.16, 0.13, b) + 0.10 * res) @ ry(lado * mezcla(-0.20, -0.10, b))
    cs = [(mezcla(0.02, -0.14, b) + 0.12 * res + 0.03 * ruido(t, 80 + i + lado * 5, 0.9), mezcla(-0.30, -0.44, b), lado * (0.10 - 0.065 * i) * (1 - 0.3 * b)) for i in range(4)]
    return Pose(p, q, cs, (-0.1 * b, -lado * (0.05 + 0.30 * b), 0, lado * 0.2)).en(m_portatil(t))


def p_duda(lado, t):
    """En la cuenta atrás: en el aire, sobre el teclado. Tiemblan cada vez más y el índice derecho va y vuelve."""
    ten = ss(T["opciones"], T["respuesta"], t) * (1 - ss(T["respuesta"], T["respuesta"] + 0.4, t))
    quieta = 1 - 0.8 * tramo_k(t, T["gusta"], T["gusta"] + 0.9, 0.1, 0.4)      # con el destello rosa se quedan quietas
    p = V3((0.088 if lado == 1 else -0.062, -0.372, 0.034)) + V3((0, 0.004, 0.006)) * ten + tiembla(t, 100 + lado * 7, (0.0008 + 0.0024 * ten) * quieta)
    q = rz(0.42 if lado == 1 else 0.02) @ rx(0.10) @ ry(lado * -0.10)      # tú estás un poco a la derecha del portátil: los brazos entran abiertos
    cs = [(-0.16 - 0.03 * i + 0.05 * ruido(t, 120 + i + lado * 5, 2.0), -0.44 - 0.03 * i, lado * (0.10 - 0.065 * i)) for i in range(4)]
    va = 0.0
    if lado == 1:
        for i, (a, _) in enumerate(DUDA):
            va = mezcla(va, 1.0 if i % 2 else 0.25, ss(a, a + 0.25, t))
        cs[0] = (cs[0][0] + 0.15 * va, cs[0][1] + 0.30 * va, cs[0][2])
        p += V3((0.007, 0.012 * va + 0.022 * ss(0.3, 1.0, va), 0.003)) * va      # va a pulsar y se arrepiente: con menos recorrido no se notaba
    return Pose(p, q, cs, (-0.08, -lado * 0.35, -0.05, lado * 0.18)).en(m_portatil(t))


def p_aparta(lado, t):
    """Salta la respuesta: se apartan del teclado de golpe, con los dedos abiertos, y luego bajan despacio a los lados."""
    tr = T["respuesta"]
    k = 1 - ss(tr + 0.45, tr + 1.7, t)
    p = V3((lado * 0.128, -0.395, 0.030)) + V3((lado * 0.012, -0.012, 0.040)) * k + V3((ruido(t, 150 + lado, 0.5), ruido(t, 152 + lado, 0.6), 0)) * 0.0014
    if lado == -1:
        p.x -= 0.055 * ss(T["android"] - 0.5, T["android"] + 0.1, t)      # en el primer plano de las webs asomaba solo un dedo
    q = rz(0.30 if lado == 1 else 0.06) @ rx(0.10 + 0.22 * k) @ ry(lado * (-0.06 - 0.14 * k))
    tam = [sum(golpe(t, T["linea"] + (0.15 if lado == -1 else 0.70) + v * 0.42 + 0.075 * (3 - i), 0.075, 0.035) for v in (0, 1)) for i in range(4)]      # tamborilean mientras lo piensas
    cs = [(-0.20 + 0.24 * k - 0.03 * i + 0.26 * tam[i] + 0.02 * ruido(t, 155 + i + lado * 5, 0.7), -0.46 + 0.24 * k + 0.10 * tam[i], lado * (0.07 - 0.05 * i) * (1 + 1.6 * k)) for i in range(4)]
    return Pose(p, q, cs, (-0.1, -lado * 0.35, -0.05, lado * 0.15)).en(m_portatil(t))


def p_raton(t):
    """El índice derecho en el ratón táctil: arrastra al cambiar de página y clic seco en cada web."""
    toca = max(ss(c - 0.045, c - 0.005, t) * (1 - ss(c + 0.05, c + 0.12, t)) for c in CLICS)
    alza = max(ss(c - 0.26, c - 0.10, t) * (1 - ss(c - 0.045, c - 0.005, t)) for c in CLICS)
    pasa = lambda m: ss(T[m] - 0.16, T[m] + 0.06, t) * (1 - ss(T[m] + 0.12, T[m] + 0.42, t))       # de derecha a izquierda, como la pantalla
    vuelve = lambda m: ss(T[m] - 0.40, T[m] - 0.18, t) * (1 - ss(T[m] - 0.16, T[m] + 0.06, t))
    mueve = ss(T["android"] + 0.35, T["clic_bloquea"] - 0.30, t)
    obj = V3((tk.TP_X + 0.014 + 0.014 * vuelve("iphone") - 0.020 * pasa("iphone") + 0.004 * ruido(t, 160, 0.7) + 0.010 * math.sin(3.0 * mueve * math.pi) * (1 - mueve),
              -0.176 - 0.004 * ruido(t, 161, 0.6) + 0.012 * math.sin(math.pi * mueve), 0.0009 + 0.0088 + 0.0012 * (1 - toca) + 0.0075 * alza - 0.0006 * toca))
    q = rz(0.24) @ rx(0.075) @ ry(0.06)
    cs = [(-0.16 - 0.03 * toca, -0.34, 0.03), (-0.13, -0.42, 0.0), (-0.11, -0.40, -0.03), (-0.10, -0.40, -0.07)]
    return coloca(1, q, cs, 0, obj, (-0.12, -0.45, -0.10, 0.15)).en(m_portatil(t))


def p_senala(t):
    """El índice señala los dos interruptores: un toquecito en el aire con cada uno, y otro en «hoy»."""
    toques = [T["activado"], T["activado"] + 0.30, T["hoy"]]
    e = sum(golpe(t, x - 0.05, 0.06, 0.12) for x in toques)
    va = ss(T["activado"] + 0.06, T["activado"] + 0.28, t) * (1 - ss(T["hoy"] - 0.5, T["hoy"] - 0.15, t))      # del de Android al de iPhone
    p = V3((mezcla(0.080, 0.106, va), -0.318 + 0.014 * e, 0.038 + 0.003 * e)) + V3((ruido(t, 200, 0.7), ruido(t, 201, 0.6), ruido(t, 202, 0.8))) * 0.0015
    q = rz(mezcla(0.20, 0.06, va)) @ rx(0.36 + 0.06 * e) @ ry(0.10)      # la yema se queda justo por debajo de la pantalla: P4 es una captura
    cs = [(0.06 + 0.04 * e, -0.10, 0.02), (-1.02, -1.30, 0.0), (-1.10, -1.35, 0.0), (-1.12, -1.30, -0.02)]
    p = Pose(p, q, cs, e=-0.30)
    p.g = pulgar_ik(1, V3((-0.004, 0.088, -0.040)), V3((-1.0, 0.2, -0.3)))
    return p.en(m_portatil(t))


def p_lados(lado, t):
    """Quietas, a los lados del portátil, mientras se lee la regla. Los dedos respiran."""
    p = V3((0.112 if lado == 1 else -0.100, -0.392, 0.026)) + V3((ruido(t, 210 + lado, 0.5), ruido(t, 212 + lado, 0.6), 0.6 * respira(t))) * 0.0014
    q = rz(0.34 if lado == 1 else 0.02) @ rx(0.09) @ ry(lado * -0.08)
    cs = [(-0.20 - 0.03 * i + 0.03 * ruido(t, 215 + i + lado * 5, 0.8), -0.46, lado * (0.08 - 0.055 * i)) for i in range(4)]
    return Pose(p, q, cs, (-0.1, -lado * 0.35, -0.05, lado * 0.15)).en(m_portatil(t))


tira = lambda t: ss(T["destapa"] - 0.03, T["destapa"] + 0.36, t)      # el tirón: 0 tapando … 1 levantada
AG = (0.78, 0.0)                                               # por dónde la coge la mano: borde de delante, un poco a la derecha


def p_manta(t):
    """La derecha llega a la mantita con la mano abierta, pinza el borde, tira y la mantiene en alto."""
    c = CAM_3.to_3x3()
    q1 = ejes(c @ V3((-0.16, 0.86, -0.48)), c @ V3((0.18, 0.46, 0.87)))      # arriba, sujetando
    q0 = ejes(V3((-0.42, 0.72, -0.56)), V3((0.10, 0.62, 0.78)))              # abajo, cogiendo el borde
    k = tira(t)
    q = q0.slerp(q1, ss(0.0, 0.9, k))
    cierra = ss(T["destapa"] - 0.24, T["destapa"] - 0.07, t)
    llega = 1 - ss(T["destapa"] - 0.42, T["destapa"] - 0.14, t)
    cs = [tuple(mezcla(x, y, cierra) for x, y in zip(a, b)) for a, b in zip([(-0.30, -0.45, 0.10), (-0.30, -0.45, 0.03), (-0.34, -0.48, -0.04), (-0.40, -0.52, -0.10)], [(-0.95, -1.25, 0.03), (-1.00, -1.25, 0.0), (-1.05, -1.25, 0.0), (-1.10, -1.20, -0.02)])]
    g = CAMINO(k) + V3((ruido(t, 41, 0.9), ruido(t, 42, 0.8), ruido(t, 43, 0.7))) * 0.0010 * k + V3((0.004, -0.035, 0.050)) * llega
    p = Pose(g - q @ V3((0.0, 0.103, -0.030)), q, cs)
    p.g = pulgar_ik(1, V3((-0.012, 0.088, -0.046)).lerp(V3((-0.030, 0.080, -0.030)), 1 - cierra), V3((-1.0, 0.2, -0.3)))
    return p


def secuencia(lado):
    ts, ag = T["suelta"], T["agarra"]
    if lado == 1:
        pasos = [(-1, p_pinza, 0), (ts, p_suelta, 0), (ts + 0.13, lambda t: p_tapa(1, t), ag - ts - 0.12, (-0.03, -0.20, 0.065))]
    else:
        pasos = [(-1, p_fuera(-1), 0), (ts + 0.10, lambda t: p_tapa(-1, t), ag - ts - 0.09, (0, -0.03, 0.03))]
    pasos += [(T["nota"] - 0.16, lambda t: p_aire(lado, t), 0.55, (-0.03 if lado == 1 else 0, -0.03, 0.03 if lado == 1 else 0.0)), (T["opciones"] - 0.25, lambda t: p_duda(lado, t), 0.65, None), (T["respuesta"], lambda t: p_aparta(lado, t), 0.24, (0, -0.01, 0.012))]
    if lado == 1:
        pasos += [(T["android"] - 0.55, p_raton, 0.62, (0, -0.005, 0.022)), (T["activa"] - 0.12, p_senala, 0.62, (0.01, -0.03, 0.012)), (T["lista"] - 0.30, lambda t: p_lados(1, t), 0.75, (0.01, -0.02, 0.0)),
                  (T["vibra"] + 0.10, p_manta, T["destapa"] - T["vibra"] - 0.28, (0.05, -0.19, 0.035))]
    else:
        pasos += [(T["lista"] - 0.30, lambda t: p_lados(-1, t), 0.75, None), (T["vibra"], p_fuera(-1), 0.55, None)]
    return lambda t: _encadena(pasos, t, lambda a, b, k, q: a.mezcla(b, k, q[3]))


# ================================================================ la mantita levantada
CAM_3 = _cam(OJO_3, MOV_C, *PX_3, -1.5)
AGARRE = en_pixel(CAM_3, 905, 265, 0.60)                       # de aquí la coge la mano


def levantada(u, v):
    """La tela cuando la levantas: el borde de delante (v = 0) cuelga de tu mano y el de atrás sigue en la cama, así que hace de toldo detrás del gato."""
    s = (u - 0.78) * MA_W                                       # la mano la coge un poco a la derecha del centro
    c = CAM_3.to_3x3()
    der, arr, atr = c @ V3((1, 0, 0)), V3((0, 0, 1)), (c @ V3((0, 0, -1)))
    atr = V3((atr.x, atr.y, 0)).normalized()
    # borde de delante: dos caídas desde la mano, con fruncido junto a ella
    a = abs(s)
    x = s * (0.80 + 0.35 * min(1, a / 0.2))
    cae = (0.02 if s < 0 else 0.35) * a + (0.45 if s < 0 else 1.2) * a * a
    fr = AGARRE + der * x - arr * cae + atr * (0.010 + 0.05 * a)
    # borde de atrás: en la cama, detrás del gato
    gi = Matrix.Rotation(G(MA_G), 2)
    b2 = MA_C.to_2d() + gi @ V3(((u - 0.5) * MA_W * 1.15, 0.5 * MA_H + 0.04)).to_2d()
    b = V3((b2.x, b2.y, alto_edredon(b2.x, b2.y) + 0.006))
    k = v ** 0.85
    p = fr.lerp(b, k)
    p += atr * 0.055 * math.sin(math.pi * k) + arr * 0.030 * math.sin(math.pi * k)
    # pliegues que salen de la mano
    ang = math.atan2(s, 0.10 + 0.5 * k)
    p += atr * 0.0085 * math.sin(ang * 26 + 1.2 * noise.noise(V3((u * 4, v * 3, 5)))) * (1 - k) ** 0.7 * min(1, 0.35 + a * 6)
    p.z = max(p.z, alto_edredon(p.x, p.y) + 0.006)
    return p


# ================================================================ luz
AZUL_LUNA = "#7fa8ff"


def luces(P, bombilla, l_movil, m_mov):
    w = bpy.data.worlds.new("noche")
    S.world = w
    bg = next(n for n in w.node_tree.nodes if n.type == "BACKGROUND")
    bg.inputs[0].default_value = (*srgb("#304a76"), 1)
    bg.inputs[1].default_value = 1.05
    hacia = lambda d, h: (V3(h) - V3(d)).to_track_quat("-Z", "Y").to_euler()

    def foco_persiana(name, desde, h, energia, ang, paso, tam, n=16, dist=0.9, giro=0.0):
        """Foco azul con una máscara de lamas delante: pinta las rayas de la persiana (guardia-3am)."""
        q = (V3(h) - V3(desde)).to_track_quat("-Z", "Y") @ Quaternion((0, 0, 1), giro)
        o = luz(name, "SPOT", desde, energia, AZUL_LUNA, rot=q.to_euler(), spot_size=G(ang), spot_blend=0.35, shadow_soft_size=0.006)
        g = cajas(name + "_lamas", [((tam, paso * 0.46, 0.002), (0, (i - n / 2) * paso, -dist)) for i in range(n + 1)], M_oscuro, o)
        solo_sombra(g)
        return o, g
    l1, g1 = foco_persiana("L_luna1", (-0.95, 3.12, 2.45), (0.02, 0.62, 0.86), 90, 50, 0.019, 1.0, 34, 0.55)
    l2, g2 = foco_persiana("L_luna2", (-0.70, 2.70, 2.30), (XD, 0.32, 1.12), 170, 40, 0.036, 1.0, 18, 0.60)
    luz("L_ventana", "AREA", (0.2, YF - 0.25, 1.9), 15.0, "#7a9ee8", rot=(G(62), 0, 0), shape="RECTANGLE", size=1.5, size_y=0.9)
    luz("L_relleno", "AREA", (-0.8, 0.3, 2.3), 15, "#7391cf", rot=(G(50), G(-10), 0), size=1.2, sombra=False)
    luz("L_estante", "AREA", (0.1, 1.5, 2.2), 18, "#6f8fd0", rot=hacia((0.1, 1.5, 2.2), (1.5, 2.3, 1.1)), size=0.8, sombra=False)
    # la lámpara de la mesita: bombilla de verdad y, para la mano y el cable, la misma luz desde un poco más cerca de ti
    luz("L_lampara", "POINT", bombilla + V3((0, 0, -0.045)), 5.5, CALIDA, shadow_soft_size=0.030)
    lm = luz("L_lamp_mano", "AREA", (0.52, 0.42, 1.28), 3.0, CALIDA, rot=hacia((0.52, 0.42, 1.28), PINZA + V3((0, -0.05, -0.02))), size=0.28)
    # el charco de luz que la pantalla echa sobre la pared y la mesita: sin él, el tercio de abajo era negro y la silueta se perdía
    d0 = bombilla + V3((0.02, -0.03, 0.02))
    luz("L_lamp_cono", "SPOT", d0, 9.0, CALIDA, rot=hacia(d0, PINZA + V3((0.10, 0.16, -0.27))), spot_size=G(118), spot_blend=1.0, shadow_soft_size=0.045, sombra=False)
    luz("L_lamp_mesa", "AREA", (0.80, -0.10, 1.30), 2.6, CALIDA, rot=hacia((0.80, -0.10, 1.30), PINZA + V3((0.04, 0.02, -0.30))), size=0.30, sombra=False)
    # la misma lámpara, de lado, sobre la mantita y el gato
    lg = luz("L_lamp_manta", "SPOT", (0.98, 0.10, 1.36), 21, CALIDA, rot=hacia((0.98, 0.10, 1.36), CAMA_GATO + V3((0, 0, 0.10))), spot_size=G(56), spot_blend=0.7, shadow_soft_size=0.05)
    # pantalla del portátil
    es = lambda t: nivel(t, [(0, (0.0, *srgb("#ffd34a")), 0), (T["nota"], (1.0, *srgb("#ffd34a")), 0.10), (T["opciones"], (0.62, *srgb("#ffc23a")), 0.8), (T["respuesta"], (0.35, *srgb("#fff0c8")), 0.3), (T["android"] - 0.1, (0.75, *srgb("#dfe9ff")), 0.25),
                          (T["clic_bloquea"], (1.0, *srgb("#6dff9a")), 0.07), (T["clic_bloquea"] + 0.14, (0.75, *srgb("#dfe9ff")), 0.45), (T["activa"], (0.62, *srgb("#a8f0c4")), 0.3), (T["activado"], (0.85, *srgb("#6dffa0")), 0.12),
                          (T["activado"] + 0.3, (0.62, *srgb("#a8f0c4")), 0.5), (T["lista"], (0.34, *srgb("#a8f0c4")), 0.6), (T["vibra"], (0.18, *srgb("#a8f0c4")), 0.5)])
    late = lambda t: 1 + 0.30 * sum(golpe(t, q, 0.05, 0.17) for q in LATIDOS if q <= t < q + 1.2)
    curva(P["luz_pant"].data, "energy", [2.2 * es(t)[0] * late(t) for t in TT]); curva(P["luz_pant"].data, "color", [es(t)[1:] for t in TT])
    re = luz("L_rebote", "AREA", (0.0, 0.15, 1.75), 0, "#ffc23a", rot=(G(82), 0, 0), size=1.1, sombra=False)
    re.data.specular_factor = 0.0
    curva(re.data, "energy", [2.4 * es(t)[0] * late(t) for t in TT])
    MM = P["mats"]
    enc = lambda t: ss(T["nota"], T["nota"] + 0.16, t)
    fuerza(MM["retro"], lambda t: 0.34 * enc(t)); fuerza(MM["letra"], lambda t: 0.95 * enc(t)); fuerza(MM["tp"], lambda t: 0.03 + 0.55 * enc(t)); fuerza(MM["rojo"], lambda t: 0.03 + 0.25 * enc(t))
    resp = lambda t: 0.72 + 0.28 * math.sin(t * 2 * math.pi / 2.2)
    fuerza(MM["led"], lambda t: 9.0 * resp(t)); curva(P["luz_led"].data, "energy", [0.010 * resp(t) for t in TT])
    # el móvil: apagado para ti hasta que levantas la mantita
    curva(l_movil.data, "energy", [0.30 * m_encendido(t) for t in TT])
    fuerza(m_mov, lambda t: 1.35 * m_encendido(t))
    # y lo que alumbra al gato, desde la pantalla hacia arriba
    lc = luz("L_cara", "SPOT", MOV_C + MOV_N * 0.11 + V3((0, -0.02, 0)), 0, "#ffd3e2", rot=hacia(MOV_C + MOV_N * 0.11 + V3((0, -0.02, 0)), CARA + V3((0, 0, 0.02))), spot_size=G(95), spot_blend=0.8, shadow_soft_size=0.05)
    curva(lc.data, "energy", [0.75 * m_encendido(t) for t in TT])
    # el resplandor que se escapa por el borde de la mantita
    f = MOV_C + V3((-0.045, -0.115, 0.030))
    es_ = luz("L_escapa", "POINT", f, 0, "#ff86b0", shadow_soft_size=0.04, sombra=False)
    curva(es_.data, "energy", [0.55 * rosa(t) for t in TT])
    # desde la pantalla de las webs la mantita queda fuera de cuadro: su brillo se ve en la cola y en el edredón de la derecha, y se apaga al bloquear
    lw = luz("L_rescoldo", "POINT", (0.185, 0.400, 0.985), 0, "#ff5f9a", shadow_soft_size=0.05, sombra=False)
    curva(lw.data, "energy", [0.42 * ss(T["android"] - 0.3, T["android"] + 0.2, t) * (1 - ss(T["clic_bloquea"] + 0.02, T["clic_bloquea"] + 0.22, t)) for t in TT])
    return dict(luna1=l1, luna2=l2, mano=lm, manta=lg)


def rosa(t):
    """El brillo del móvil a través de la mantita: destello en «gusta», rescoldo hasta que lo bloqueas, y vuelve en `vibra`."""
    d = max(0.0, 1 - abs(t - T["gusta"] - 0.22) / 0.34) if abs(t - T["gusta"] - 0.22) < 0.34 else 0.0
    return (max(ss(0, 0.6, d), 0.22 * tramo_k(t, T["gusta"], T["clic_bloquea"], 0.1, 0.25)) + 0.8 * tramo_k(t, T["vibra"], T["destapa"] + 0.1, 0.1, 0.1))


m_encendido = lambda t: ss(T["destapa"] - 0.1, T["destapa"] + 0.1, t) * (1 + 0.35 * golpe(t, T["ex_escribe"], 0.05, 0.25))


def monta_camara():
    c = camara(fov_v=62, foco=0.4, f=2.8)
    clava(c, m_camara)
    gato_ = CAMA_GATO + V3((-0.08, -0.06, 0.10))
    enf = {cam_cable: (lambda t: PINZA, 4.5), cam_paso: (lambda t: CAMA_GATO + V3((0, -0.05, 0.05)), 5.0), cam_nota: (lambda t: P_C, 4.5), cam_opciones: (lambda t: gato_, 4.0), cam_web: (lambda t: P_C, 5.0),
           cam_activa: (lambda t: P_C, 5.0), cam_lista: (lambda t: gato_, 1.9), cam_bulto: (lambda t: MOV_C + V3((0, -0.02, 0.05)), 5.0), cam_gato: (None, 7.0)}
    foco, dia = [], []
    for t in TT:
        cam = m_camara(t).inverted()
        z = lambda p: max(0.12, -(cam @ V3(p)).z)
        uno = lambda fn: (lambda t: (mezcla(z(MOV_C), z(CARA), 0.45) if enf[fn][0] is None else z(enf[fn][0](t)), enf[fn][1]))
        f, a = _encadena([(q[0], uno(q[1]), q[2]) for q in PLANOS], t, lambda x, y, k, q: tuple(mezcla(i, j, k) for i, j in zip(x, y)))
        foco.append(f); dia.append(a)
    o = luz("L_ojo", "POINT", (0.0, 0.05, 0.02), 0.10, "#ffc190", padre=c, sombra=False, shadow_soft_size=0.05)
    o.data.specular_factor = 0.0
    curva(o.data, "energy", [nivel(t, [(0, 0.12, 0), (T["suelta"], 0.20, 0.8), (T["android"] - 0.3, 0.12, 0.5), (T["lista"], 0.20, 0.6), (T["vibra"], 0.05, 0.6)]) for t in TT])
    curva(c.data, "dof.focus_distance", foco); curva(c.data, "dof.aperture_fstop", dia)
    return c


CARA = M_GATO @ V3((0.0, -0.09, 0.15))


# ================================================================ montaje
t_ini = time.time()
habitacion(); ciudad(); zocalo(); poster()
cortina("cortina_i", -1.15, -0.50, 0.0)
cortina("cortina_d", 0.96, 1.40, 2.0)
cama(); polvo()
prop("P_estanteria", (XD - 0.20, 2.42, 0), -math.pi / 2, 0.95)
prop("P_planta", (1.18, 2.95, 0.0), 0.6, 1.5)
prop("P_zapatillas", (1.05, 0.72, 0), 1.9, 1.0)
BOMBILLA = mesita()

C = cargador(PINZA, FRENTE, m_pendulo, CABLE_ATRAS)
kh = lambda t: (ss(T["banco"] - 0.02, T["banco"] + 0.16, t) + 0.10 * golpe(t, T["banco"] + 0.10, 0.04, 0.12)) * (1 - ss(T["suelta"] + 0.02, T["suelta"] + 0.24, t))
curva(C["hucha"], "scale", [(max(0.001, 1.18 * kh(t)),) * 3 for t in TT])      # se enciende con «banco»
curva(C["hucha"], "rotation_euler", [(0, 0, G(-16 + 6 * math.sin(t * 1.7) + 200 * ss(T["suelta"], T["suelta"] + 0.24, t))) for t in TT])
curva(C["moneda"], "location", [(0.001, 0, 0.0290 + 0.0025 * math.sin(t * 4.2)) for t in TT])

M_pant = pantalla_de("tp_pant", "portatil", 0.24, "#e8b400")
P = tk.thinkpad(M_pant)
clava(P["raiz"], m_portatil)
curva(P["tapa"], "rotation_euler", [(-G(apertura(t)), 0, 0) for t in TT])
fuerza(M_pant, lambda t: nivel(t, [(0, 0.0, 0), (T["nota"], 1.25, 0.08), (T["opciones"], 0.85, 0.8), (T["android"] - 0.35, 1.05, 0.4), (T["lista"], 0.15, 0.6), (T["vibra"], 0.12, 0.5)]))      # con la regla puesta, la pantalla se atenúa: su «ACTÍVALO HOY» llamaba más que la regla

_, M_mov, L_mov = movil(m_movil)
tic = lambda t, *ts: sum(golpe(t, x, 0.05, 0.10) for x in ts)
DE, EX = T["destapa"], T["ex_escribe"]
GA = gato(m_movil,
          # tapado casi no se mueve; al verse descubierto levanta un poco la cabeza y la ladea; en «gato» la endereza
          cuello=lambda t: (G(-2 + 3 * ruido(t, 50, 0.3)), G(-4 + 1.5 * ruido(t, 51, 0.3) + 5 * tramo_k(t, DE + 0.15, T["pastilla_fin"], 0.25, 0.5)), G(5 * ruido(t, 52, 0.25) + 9 * tramo_k(t, DE + 0.55, T["pastilla_fin"] - 0.1, 0.35, 0.35)), 0.004 * tramo_k(t, DE + 0.15, T["pastilla_fin"], 0.25, 0.5)),
          # te mira de par en par y parpadea una vez; con el mensaje, a media asta; y mientras hablas, un parpadeo lento
          ojos_k=lambda t: 1.0 - 0.95 * tramo_k(t, DE + 1.35, DE + 1.62, 0.09, 0.12) - 0.36 * ss(EX + 0.35, EX + 0.9, t) - 0.60 * tramo_k(t, T["n9_s"] + 0.55, T["n9_s"] + 1.35, 0.3, 0.3),
          cola_k=lambda t: min(1.0, tramo_k(t, T["gusta"] + 0.05, T["gusta"] + 0.7, 0.12, 0.4) + 0.5 * tramo_k(t, T["suelta"] + 0.25, T["suelta"] + 0.95, 0.15, 0.4) + 0.6 * tramo_k(t, T["linea"] + 0.8, T["linea"] + 1.5, 0.15, 0.4)
                                      + 0.6 * tramo_k(t, T["lista"] + 1.6, T["lista"] + 2.3, 0.15, 0.4) + 0.8 * tramo_k(t, DE + 0.7, DE + 1.4, 0.15, 0.4) + 0.8 * tramo_k(t, T["pata_toca"] + 0.5, T["pata_toca"] + 1.2, 0.15, 0.4)),
          cola_abre=lambda t: 0.25 + 0.75 * ss(DE, DE + 0.45, t),
          pata_k=lambda t: tramo_k(t, T["pata"], T["pata_toca"], 0.27, 0.13))
for i, o in enumerate(GA["orejas"]):                           # destapado, las orejas también dan sus tics
    curva(o, "rotation_euler", [(0, G((1 if i else -1) * (14 * tic(t, *([EX + 0.05, DE + 2.0] if i else [EX + 0.12, DE + 0.9])))), 0) for t in TT])
tapa = [o for o in S.objects if o.name.startswith(("g_", "mov_")) and not o.name.startswith(("g_cb", "g_bigotes")) or o.name in ("g_cb0", "g_cb1", "g_cb2", "g_cb3")]
S.frame_set(FF[0]); bpy.context.view_layer.update()
PUNTAS = [o.matrix_world @ V3((s * 0.007, 0, 0.040)) for s, o in zip((-1, 1), GA["orejas"])]
def pasa_alto(p, q):
    """la tela sube primero, por delante de la cara del gato, y luego se va hacia atrás: en línea recta le atravesaba las orejas"""
    d = (q - p).length
    r = p.lerp(q, 0.18)
    r.z = max(p.z, q.z) + 0.30 * d
    r.z = mezcla(r.z, max(r.z, MOV_C.z + 0.34), min(1, d / 0.28))
    return r


MANTA, CAMINO = mantita(tapa, tira, rosa, MOV_C + V3((0, 0, 0.02)), levantada,
                        paso_alto=pasa_alto,
                        respira_k=lambda t: math.sin(t * 2 * math.pi / 2.3),
                        tiembla_k=lambda t: math.sin(t * 2 * math.pi * 13.7) * tramo_k(t, T["vibra"], T["vibra"] + 0.6, 0.04, 0.1),
                        orejas=PUNTAS, oreja_k=[lambda t: tic(t, T["opciones"] + 0.75, T["respuesta"] + 1.1, T["lista"] + 2.3), lambda t: tic(t, T["crono"] + 0.55, T["linea"] + 1.0, T["lista"] + 1.0)], agarre=AG)

MD = monta_mano("MD", 1, M_piel, M_manga, secuencia(1), manga=0.62)      # larga: con el brazo en alto se le veía el final
MI = monta_mano("MI", -1, M_piel, M_manga, secuencia(-1))
LU = luces(P, BOMBILLA, L_mov, M_mov)
CAM = monta_camara()
prepara_render(exposicion=float(os.environ.get("EXPO", 0.0)), bloom=0.30, umbral=1.0, dispersion=0.005)
print(f"MONTADO en {time.time() - t_ini:.1f}s", flush=True)


def en_px(o):
    ps = [world_to_camera_view(S, CAM, o.matrix_world @ v.co) for v in o.data.vertices]
    return f"x {min(p.x for p in ps) * 1080:.0f}..{max(p.x for p in ps) * 1080:.0f} y {(1 - max(p.y for p in ps)) * 1920:.0f}..{(1 - min(p.y for p in ps)) * 1920:.0f}"


def revisa(frames):
    """Qué piezas de las manos se cruzan con qué. Un roce de la yema con lo que sujeta es lo normal."""
    arbol = lambda o: BVHTree.FromPolygons([o.matrix_world @ v.co for v in o.data.vertices], [p.vertices[:] for p in o.data.polygons])
    ob = [o for o in S.objects if o.type == "MESH" and not o.hide_render]
    manos = [o for o in ob if o.name.startswith(("MD_", "MI_"))]
    cosas = [o for o in ob if o.name.startswith(("ca_", "raya", "hu_", "g_", "mov_", "tp_base", "tp_tapa", "tecla", "libro", "lampara", "P_mesita"))]
    for f in frames:
        S.frame_set(f)
        tc = [(o, arbol(o)) for o in cosas if not o.hide_render]
        for m in manos:
            a = arbol(m)
            q = [o.name for o, b in tc if a.overlap(b)]
            if q:
                print(f"REVISA f{f} {m.name}: {q}", flush=True)
        g = [(o, b) for o, b in tc if o.name.startswith("g_")]
        for o, b in tc:
            if o.name.startswith("mov_cuerpo"):
                print(f"REVISA f{f} móvil/gato: {[x.name for x, y in g if y.overlap(b)]}", flush=True)


if os.environ.get("MIDE"):
    for f in lista_frames(range(0, FFIN + 1)):
        S.frame_set(f)
        for n in ("raya_vacio", "tp_pantalla", "tp_base", "mov_pantalla", "g_cab", "g_cb6", "mantita", "g_oreja", "MD_palma", "MI_palma", "lampara"):
            print(f"MIDE f{f} {n}: {en_px(bpy.data.objects[n])}", flush=True)
elif os.environ.get("REVISA") == "1":
    revisa(lista_frames(range(0, FFIN + 1)))
else:
    if os.environ.get("REVISA"):                               # REVISA=2: comprueba y además renderiza
        revisa(lista_frames(range(0, FFIN + 1)))
    renderiza("dormitorio", range(0, FFIN + 1))
