"""Reel jefe-chatgpt: la oficina en primera persona, toma continua (0 → mirilla). El rellano y la mirilla van en mirilla.py.

../../../serie-pov-it/nuevos/blender-turno.sh -b --factory-startup -P escena.py -- [frames]      (comun.py: ANCHO, MUESTRAS, SALIDA, SALTA, GUARDA, PNG)
MIDE=1  dónde cae cada cosa en 1080×1920, sin renderizar      SINGENTE=1  sin compañeros, para probar rápido
Con 300 fotogramas o menos solo se calculan esos (RAPIDO=0 lo quita).
Orden de la toma: caja → giro al portátil de la silla → vuelta, papel y boli → opciones → sueltas el boli, señalas y subrayas → carta y «No conforme» →
te agachas delante del portátil (el banco), suenan los teléfonos y el jefe corre por detrás → PERDÓN.
Todo cuelga de tiempos.json: si cambian las voces, se repite tiempos.py, pantallas.sh y esto.
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
sys.dont_write_bytecode = True
from functools import lru_cache
import comun
for _k in ("m_cmd", "m_cd", "m_bandeja", "m_limpia", "m_anda", "m_noche", "m_ultimo", "apaga"): comun.T.setdefault(_k, 1e6)
import piezas

_pide = comun.lista_frames([])
RAPIDO = 0 < len(_pide) <= 300 and os.environ.get("RAPIDO") != "0"
if RAPIDO:                                                  # solo los fotogramas pedidos y el siguiente (para el desenfoque)
    _FS = sorted({f + d for f in _pide for d in (0, 1)})
    piezas.TT = [f / comun.FPS for f in _FS]


def _curva(idb, path, valores, f0=0):
    """como la de piezas.py, con una sola clave si no se mueve y con los fotogramas sueltos de las pruebas"""
    n = len(valores)
    fs = _FS if RAPIDO and n == len(_FS) and f0 == 0 else list(range(f0, f0 + n))
    dim = len(valores[0]) if hasattr(valores[0], "__len__") else 0
    modo = [0 if any(a < k <= b for k in piezas.FC) else 1 for a, b in zip(fs, fs[1:] + [fs[-1] + 1])]
    for i in range(max(1, dim)):
        v = [x[i] for x in valores] if dim else list(valores)
        m = 1 if max(v) - min(v) < 1e-9 else n
        fc = piezas._fc(idb, path, i if dim else None)
        fc.keyframe_points.add(m)
        co = [0.0] * (2 * m)
        co[0::2], co[1::2] = fs[:m], [float(x) for x in v[:m]]
        fc.keyframe_points.foreach_set("co", co)
        fc.keyframe_points.foreach_set("interpolation", modo[:m] if m > 1 else [0])
        fc.update()


piezas.curva = _curva
import oficina_actual as O
from oficina_actual import *
from objetos import *
import actores as AC
from actores import base, cadena, cadena_c, cara, mira_a, a_base, d_base, m_base, visemas, C_FLOJA, C_ABIERTA, C_ASA, C_PULGAR, C_SENALA, C_PINZA, G_0, m_cabeza
from jefe import canal

S = nueva()
D_ = bpy.data.objects
lp = lambda a, b, k: tuple(mezcla(x, y, k) for x, y in zip(a, b))

# ---------------------------------------------------------------- el sitio
M = O.materiales()
M["piel"], M["camisa"] = mat("tu_piel", "#D3996F", .72), mat("tu_camisa", "#4B6690", .95)
R = sala(M, hora=lambda t: 9 * 3600 + 12 * 60 + t, dias=[(0, "29")])
TU = tu_sitio(M, mat_relleno("heroe", 3, 1.0), mat_relleno("tu_mon", 3, .9))
PU = puestos(M)
for o in [h for e in D_ if e.type == "EMPTY" and e.name.split(".")[0] == "logo" for h in e.children_recursive] + [D_["tp_t480"]]: o.hide_render = True      # sin marcas
for o in D_:
    if o.name.startswith("ciudad_fina"): o.hide_render = True             # era el atardecer
_ap = mat("lamp_apagada", "#3A3D40", .6)
for z in range(4):                                          # media sala con la luz apagada: detrás del título y de las opciones no puede haber tubos encendidos
    me = D_[f"lamp{z}"].data; me.materials.append(_ap)
    for p in me.polygons:
        if p.center.x < 1.0: p.material_index = 1
for o in [D_["tu_silla"], *D_["tu_silla"].children_recursive]: o.hide_render = True      # la tuya es ahora la del nuevo: silla_nuevo(), con cojín
for o in D_:                                                # el cartel amarillo de la columna asomaba cortado por la derecha: medio texto suelto en la primera pantalla
    if o.name.startswith("ct_p") or (o.type == "FONT" and abs(o.location.y - 3.5505) < .01 and 1.3 < o.location.z < 1.72): o.hide_render = True
for n in ("tu_taza", "tu_planta", "tu_libreta", "tu_cascos"):      # tu mesa, vacía: ya está todo en la caja
    for o in [D_[n], *D_[n].children_recursive]: o.hide_render = True

# ---------------------------------------------------------------- el nuevo: portátil con corbata, en tu silla
F_P = (FR("pulgar") - 8, FR("mirilla") - 1)
SI, COJ = silla_nuevo(M)
NU = portatil_corbata(M, comun.pantalla("nuevo_cara", "portatil", *F_P, fuerza=1.5) if os.path.exists(os.path.join(PANT, "portatil", f"f{F_P[0]:05d}.jpg")) else O._mat_imagen("nuevo_cara", bpy.data.images.load(os.path.join(PANT, "portatil_p1.png")), 1.5))
NU["raiz"].parent = SI
NU["raiz"].location, NU["raiz"].rotation_euler = (0, .135, COJ + .002), (0, 0, math.pi)      # la pantalla mira a donde mira la silla
SITIO_SI = V3((-.10, -1.10, 0))
YO_BANCO = V3((-.06, -1.510, .925))                          # agachado delante de él


@lru_cache(None)
def giro_silla(t):
    """de espaldas; se da la vuelta como el malo de una película y, cuando te agachas delante, te sigue con la mirada"""
    hacia = lambda p: math.atan2(-(p.x - SITIO_SI.x), p.y - SITIO_SI.y)
    a, b = hacia(V3((-.74, -1.72, 0))), hacia(YO_BANCO)
    s = T["silla"] + .12
    r = mezcla(a - 2.5, a, ss(s, s + .52, t)) + (.10 * math.sin((t - s - .52) * 13) * math.exp(-(t - s - .52) * 6) if t > s + .52 else 0)
    if b < a: b += 2 * math.pi if a - b > math.pi else 0
    return mezcla(r, b, ss(T["banco"] + .10, T["banco"] + .75, t)) + .015 * ruido(t, 61, .7)


def m_silla(t):
    b = .010 * golpe(t, T["gran_idea"], .05, .10) * math.cos((t - T["gran_idea"]) * 30)      # un botecito al hablar
    return Matrix.Translation(SITIO_SI + V3((0, 0, max(0, b)))) @ Matrix.Rotation(giro_silla(t), 4, "Z")


clava(SI, m_silla)
SC = lambda t: m_silla(t) @ V3((0, -.012, COJ + .133))      # el centro de su pantalla

# ---------------------------------------------------------------- tú: de pie, detrás de tu silla, mirando a tu mesa
Z = .86                                                     # lente: algo más abierta que la de siempre (sentado se ve de cerca; de pie, no)
FO = FOCAL * Z
px = lambda x, y, z: V3(((x - 540) / FO * z, (960 - y) / FO * z, -z))      # píxel del vídeo a la distancia z → ejes de la cámara (con la lente normal)
c0, r0, b0 = T["crono"], T["respuesta"], T["banco"]
YO = canal((0, V3((-.90, -1.72, 1.72))), (.42, V3((-.90, -1.80, 1.72)), "o"), (T["silla"] - .02, V3((-.90, -1.80, 1.72))), (T["silla"] + .50, V3((-.74, -1.72, 1.55))), (T["papel"] - .14, V3((-.70, -1.70, 1.52))),
           (T["papel"] + .28, V3((-.90, -1.80, 1.72))), (T["opciones"] + .3, V3((-.90, -1.80, 1.70))), (c0, V3((-.90, -1.80, 1.70))), (r0, V3((-.90, -1.765, 1.675))), (T["senala"] + .4, V3((-.90, -1.755, 1.700))), (T["regla"] - .1, V3((-.90, -1.745, 1.700))),
           (T["regla"] + .5, V3((-.90, -1.79, 1.690))), (b0 - .02, V3((-.90, -1.77, 1.680))), (b0 + .45, V3((-.48, -1.80, 1.44))), (b0 + .92, YO_BANCO, "o"), (T["perdon"], YO_BANCO + V3((-.02, .020, -.005))), (T["pidio"] + .15, YO_BANCO + V3((-.02, .030, -.005))), (T["mirilla"], YO_BANCO + V3((-.03, -.05, .03))))
MIRA = canal((0, (0, -4.6)), (.30, (0, -4.4), "o"), (.70, (0, -4.6)), (T["silla"], (0, -4.4)), (T["papel"], (0, -4.6)), (T["opciones"] + .35, (0, -6.0)), (r0, (0, -6.6)), (T["senala"] + .4, (0, -8.0)), (T["regla"] - .1, (0, -8.2)), (T["regla"] + .5, (0, -6.8)), (b0, (0, -7.2)))      # (giro, cabeceo) en grados
LENTE = canal((0, 1.0), (T["silla"] + .05, 1.0), (T["silla"] + .55, 1.52), (T["papel"] - .14, 1.72), (T["papel"] + .26, 1.0), (b0 + .10, 1.0), (b0 + .92, .86), (T["perdon"], .89), (T["mirilla"], .85))


def apunta(e, p, cx, cy, foc):
    """giro y cabeceo (grados) para que el punto p caiga en el píxel (cx, cy)"""
    d = V3(p) - e
    return math.degrees(math.atan2(-d.x, d.y) + math.atan((cx - 540) / foc)), math.degrees(math.atan2(d.z, math.hypot(d.x, d.y)) + math.atan((cy - 960) / foc))


@lru_cache(None)
def m_camara(t):
    e = V3(YO(t)); y, p = MIRA(t)
    k1 = ss(T["silla"] - .02, T["silla"] + .46, t) * (1 - ss(T["papel"] - .14, T["papel"] + .30, t)); k2 = ss(b0, b0 + .42, t)
    if k1 > 0 or k2 > 0:
        a, b = apunta(e, SC(t), 540, 880 if k1 > 0 else 1130, FO * LENTE(t)); k = max(k1, k2); y, p = mezcla(y, a, k), mezcla(p, b, k)
    m = 1.0 if t < b0 else .55
    e = e + V3((ruido(t, 1, .5), ruido(t, 2, .5), ruido(t, 3, .6))) * .006 * m
    g = .5 * m
    return Matrix.Translation(e) @ (rz(G(y + g * ruido(t, 4, .5))) @ rx(math.pi / 2 + G(p + g * ruido(t, 5, .5))) @ rz(G(1.2 * g * ruido(t, 6, .4) - 2.2 * math.sin(math.pi * k2) * (t > b0)))).to_matrix().to_4x4()


# ---------------------------------------------------------------- la caja
CUERPO = canal((0, V3((-.90, -1.72, 1.72))), (.42, V3((-.90, -1.80, 1.72)), "o"), (T["papel"], V3((-.90, -1.80, 1.72))), (T["opciones"] + .3, V3((-.90, -1.80, 1.70))), (c0, V3((-.90, -1.80, 1.70))), (r0, V3((-.90, -1.765, 1.675))), (b0, V3((-.90, -1.765, 1.675))))      # dónde está tu cuerpo: al mirar a otro lado, la caja no se va con la cabeza
CAJA = canal((0, (.0, .70, -.50, 4)), (.16, (.0, .575, -.325, -3), "o"), (.42, (.0, .600, -.370, 2)), (.62, (.0, .595, -.366, 0)), (T["silla"], (.0, .595, -.366, 0)),
             (T["papel"] - .05, (.0, .590, -.385, 0)), (T["papel"] + .60, (.0, .500, -.490, 0)))      # delante de ti: (derecha, distancia de su cara de delante, altura de la base respecto al ojo, vuelco en grados)
SUELO = Matrix.Translation((-.66, -1.36, .004)) @ Matrix.Rotation(.25, 4, "Z")      # donde la dejas al agacharte


@lru_cache(None)
def m_caja(t):
    x, y, z, v = CAJA(t)
    e = V3(CUERPO(t))
    b = .010 * golpe(t, .16, .05, .12) + .012 * golpe(t, T["papel"] + .52, .04, .10)
    p = V3((e.x + x, e.y + y + CJ_D / 2, e.z + z - b)) + V3((ruido(t, 11, .6), ruido(t, 12, .5), ruido(t, 13, .7))) * .004
    m = Matrix.Translation(p) @ (rx(G(v + .8 * ruido(t, 14, .5))) @ ry(G(1.0 * ruido(t, 15, .4)))).to_matrix().to_4x4()
    if t > b0 + .04:
        k = ss(b0 + .04, b0 + .62, t); l, q, _ = m.decompose(); l2, q2, _ = SUELO.decompose()
        m = Matrix.Translation(l.lerp(l2, k)) @ q.slerp(q2, k).to_matrix().to_4x4()
    return m


CJ = caja_carton(M, "caja", "caja-tuya.png")
clava(CJ, m_caja)
COSAS = tus_cosas(M, CJ)
# el papel, apoyado en lo que asoma: inclinado hacia ti. (x, y, z en la caja, inclinación, giro)
POSADO = (.0, -.030, CJ_H + .040, 17, 0)
PAPEL = canal((T["papel"] + .06, (-.47, .13, .345, 36, 14)), (T["papel"] + .52, POSADO, "o"))


def en_caja(v): return Matrix.Translation(v[:3]) @ Matrix.Rotation(G(v[4]), 4, "Z") @ Matrix.Rotation(G(v[3]), 4, "X")


@lru_cache(None)
def m_papel(t): return m_caja(t) @ en_caja(PAPEL(t))


@lru_cache(None)
def m_hoja(t): return m_caja(t) @ en_caja(POSADO)            # donde acaba la carpeta, aunque aún no haya llegado


PA = carpeta(M, "papel", "papel-baja.png")
D_["papel_h"].data.materials[0] = hoja_seq("papel_raya", "raya", FR("subraya") - 1, FR("subraya") + 18)      # la misma hoja, con el subrayado rojo que va saliendo
clava(PA, m_papel); solo(PA, (T["papel"], b0 + 1.0))
for n, o in COSAS.items():                                  # con el papel encima, lo que asoma se va: la carpeta lo aplasta hacia dentro
    p0, r_ = V3(o.location), T["papel"] + dict(planta=.16, pato=.26, taza=.30)[n]
    curva(o, "location", [tuple(p0 + V3((0, .045 * (n == "pato"), -.135)) * ss(r_, r_ + .16, t)) for t in TT])
    solo(o, (0, r_ + .17))

# la carta de despido, encima
CARTA = canal((T["regla"] - .10, (-.46, .16, .150, 24, 10)), (T["regla"] + .34, (.0, .0, .0024, 0, -1.2), "o"))


@lru_cache(None)
def m_carta(t): return m_papel(t) @ en_caja(CARTA(t))


CA = vacio("carta"); plano("carta_h", CP_W, CP_H, (0, 0, 0), hoja_seq("papel_carta", "escribe", FR("escribe") - 1, FR("escrito") + 1), CA)
clava(CA, m_carta); solo(CA, (T["regla"] - .10, b0 + 1.0))

# ---------------------------------------------------------------- tus manos
FUERA = lambda lado: (lambda t: Pose(V3((lado * .30, -.66, -.14)), ejes((0, 1, -.2), (0, .2, 1)), lado_c(RELAJADA, lado)).en(m_camara(t)))


def p_lado(lado, alto=.110, dentro=0.0):
    """agarrando la caja por el lado: la palma en el costado, los dedos hacia delante y el pulgar por el borde de tu lado"""
    q = ejes((lado * -.10, 1, .16), (lado * 1.0, -.42, .16))
    cs = [(-.26, -.50, .10), (-.30, -.52, .03), (-.34, -.52, -.04), (-.40, -.55, -.10)]
    def fn(t):
        b = golpe(t, .16, .05, .20)
        p = V3((lado * (CJ_W / 2 + .030), -CJ_D / 2 - .030, alto - .006 * b))
        return Pose(p, q, lado_c(cs, lado), (-.35, lado * -.15, -.35, 0), .10).en(m_caja(t))
    return fn


FIRMA = V3((.095, -CP_H / 2 + .022, 0))                     # dónde iría la firma, en la hoja
hx, hy = (lambda x: (x / 1480 - .5) * CP_W), (lambda y: (.5 - y / 1040) * CP_H)      # píxel del dibujo de la hoja → metros en la hoja
Q_PLUMA = ejes((.30, .95, .05), (.62, -.30, .72))           # cómo se inclina el boli al escribir
Q_TUMBA = ejes((0, 0, 1), (1, .10, 0))                      # tumbado en la hoja
TS = r0 + .05                                               # lo sueltas
empuja = lambda t: sum(ss(c - .02, c + .09, t) * (1 - ss(c + .20, c + .46, t)) for c in (T["codo"], T["codo2"]))      # te empuja la mano: dos veces
OFRECE = canal((T["papel"] + .10, (.20, .07, .03)), (T["boli"] - .16, (.150, .040, .080)), (T["boli"] + .04, (.146, .036, .078)), (T["opciones"] + .10, tuple(FIRMA + V3((0, 0, .022)))))
CAE_ = canal((TS, tuple(FIRMA + V3((0, 0, .022)))), (TS + .11, (.028, -.080, BO_R + .0005), "i"), (TS + .20, (.024, -.084, BO_R + .0005)), (TS + .42, (.020, -.116, BO_R + .0005), "i"))
ESC_X, ESC_W, ESC_Y = 90, 1010, 805                         # «No conforme» en la hoja: Papeles.tsx, ESCRITO


def pluma(t):
    """la punta mientras escribes, en la hoja (metros)"""
    a, b, c, d = T["escribe"], T["rubrica"] - .12, T["rubrica"], T["escrito"]
    if t < a: return V3((hx(ESC_X), hy(ESC_Y + 40), .004)).lerp(V3((.19, -.36, .10)), 1 - ss(a - .62, a - .03, t)) + V3((0, 0, .03 * math.sin(math.pi * ss(a - .62, a - .03, t))))
    if t < b:
        k = (t - a) / (b - a); s = math.sin(2 * math.pi * 14 * k)
        return V3((hx(ESC_X + ESC_W * k + 10 * math.cos(2 * math.pi * 14 * k)), hy(ESC_Y - (70 if k < .09 or .50 < k < .60 else 42) * s), .0008 + .0022 * max(0, -s) ** 2))
    if t < c: k = (t - b) / (c - b); return V3((hx(1100), hy(845), 0)).lerp(V3((hx(760), hy(960), 0)), ss(0, 1, k)) + V3((0, 0, .001 + .016 * math.sin(math.pi * k)))
    if t < d: k = (t - c) / (d - c); return V3((hx(760 + 570 * k), hy(958 - 100 * k - 46 * math.sin(2 * math.pi * 3.1 * k) * (1 - .6 * k)), .0010))
    return V3((hx(1330), hy(858), .001)).lerp(V3((.36, -.24, .050)), ss(d + .02, d + .50, t))


@lru_cache(None)
def m_boli(t):
    """de su mano a la tuya; a un dedo de la línea: tiembla, baja, se para y vuelve a subir; lo sueltas y rueda; y luego lo usas para «No conforme»"""
    if t >= T["regla"] + .2:
        return m_carta(max(t, T["regla"] + .4)) @ Matrix.Translation(pluma(t)) @ Q_PLUMA.to_matrix().to_4x4()
    if t <= T["opciones"] + .10: return m_hoja(t) @ Matrix.Translation(OFRECE(t)) @ Q_PLUMA.to_matrix().to_4x4()
    if t <= TS:
        d = .022 - .013 * ss(c0 + .6, c0 + 1.6, t) * (1 - ss(c0 + 2.5, c0 + 2.8, t)) + .004 * ruido(t, 31, 2.0)
        e = empuja(t); n = ss(T["opciones"] + .10, T["opciones"] + .4, t)
        p = FIRMA + V3((n * .004 * ruido(t, 32, 2.4) - .024 * e, n * .003 * ruido(t, 33, 2.2) - .003 * e, max(.0045, mezcla(d, .0045, min(1, 1.15 * e)))))
        p += V3((ruido(t, 34, 9), ruido(t, 35, 10), 0)) * .0022 * ss(c0 + 1, c0 + 4.6, t)      # cada vez más nervioso
        return m_papel(t) @ Matrix.Translation(p) @ Q_PLUMA.to_matrix().to_4x4()
    k = ss(TS, TS + .12, t); p = V3(CAE_(t)); gira = (.080 + p.y) / BO_R * (t > TS + .12)
    q = Q_PLUMA.slerp(Q_TUMBA, k) @ rz(gira)
    te = TS + .42
    if t <= te: return m_papel(t) @ Matrix.Translation(p) @ q.to_matrix().to_4x4()
    m = m_papel(te) @ Matrix.Translation(p) @ q.to_matrix().to_4x4(); d = t - te      # se cae por delante de la caja
    return Matrix.Translation(V3((.02 * d, -.42 * d, -.35 * d - 4.9 * d * d))) @ m @ Matrix.Rotation(-7 * d, 4, "Y") @ Matrix.Rotation(9 * d, 4, "Z")


BO = boli(M)
clava(BO, m_boli); solo(BO, (T["papel"] + .10, TS + 1.0), (T["regla"] + .45, T["escrito"] + .55))
Q_BO = ejes((-.58, .71, .39), (.30, -.28, .90))             # la mano derecha con el boli, en ejes de la hoja: el brazo entra por abajo a la derecha, que es de donde viene el tuyo
AGARRA = canal((T["boli"], .104), (T["boli"] + .34, .046))  # lo coges por arriba y la mano baja hasta su sitio


def p_boli(t):
    """pinza: el boli entre el pulgar y el índice, a cuatro dedos de la punta, y el corazón debajo"""
    m = m_hoja(t)
    b = m.inverted() @ m_boli(t if t < TS or t > T["regla"] else TS)
    h = AGARRA(t)
    eje = (b.to_3x3() @ V3((0, 0, 1))).normalized()
    arriba = (V3((0, .25, 1)) - eje * eje.dot(V3((0, .25, 1)))).normalized()      # el índice, por encima del boli
    tuyo = eje.cross(arriba).normalized()                   # el pulgar, por el lado que ves tú
    tuyo = tuyo if tuyo.y < 0 else -tuyo
    cs = [(-.62, -.78, .04), (-.86, -1.02, .02), (-1.06, -1.14, .0), (-1.16, -1.18, .0)]
    p = coloca(1, Q_BO, cs, 0, b @ V3((0, 0, h - .002)) + arriba * .0150, (0, 0, 0, 0), .05)
    p.b = V3((.004, .030, -.012))                           # la base del pulgar se adelanta: si no, no llega al boli
    p.g = pulgar_ik(1, p.q.inverted() @ (b @ V3((0, 0, h + .002)) + tuyo * .0150 - arriba * .004 - p.p), V3((-1.0, -.1, -.4)), p.b)
    return p.en(m)


def p_suelta(t):
    """la mano se abre de golpe y se aparta: ni hablar"""
    return Pose(FIRMA + V3((.090, -.075, .115 + .004 * ruido(t, 36, 1.5))), ejes((-.34, .72, .60), (.35, -.45, .82)), ABIERTA, (.1, .25, .0, .1), .05).en(m_hoja(t))


RAYA = canal((T["senala"] - .25, (hx(210), hy(700), .045)), (T["senala"], (hx(150), hy(668), .010)), (T["subraya"], (hx(150), hy(666), .0085)), (T["subraya"] + .55, (hx(1336), hy(655), .0085)), (T["subraya"] + .80, (hx(1420), hy(700), .050)))
C_INDICE = [(-.30, -.22, .0), (-1.18, -1.36, .0), (-1.24, -1.40, .0), (-1.26, -1.40, .0)]


def p_indice(t):
    """el índice señala el título y lo va subrayando"""
    p = coloca(1, ejes((-.20, .97, .10), (-.06, -.10, 1)), C_INDICE, 0, V3(RAYA(t)) + V3((0, 0, .006)), (-.55, .55, -.75, .2), .34)      # la muñeca por delante de la hoja y más baja: el brazo no tapa la palabra
    return p.en(m_hoja(t))


def sec(t, b, *pasos):
    """pasos = (desde, hasta, postura[, arco]): cada una releva a la anterior"""
    p = b(t)
    for a, z, fn, *ar in pasos:
        if t <= a: continue
        p = fn(t) if t >= z else p.mezcla(fn(t), ss(a, z, t), ar[0] if ar else None)
    return p


izquierda = lambda t: sec(t, p_lado(-1), (b0 + .50, b0 + .75, FUERA(-1)))
derecha = lambda t: sec(t, p_lado(1), (T["silla"] - .14, T["silla"] + .16, FUERA(1)), (T["boli"] - .46, T["boli"] - .02, p_boli), (TS - .01, TS + .20, p_suelta), (T["senala"] - .42, T["senala"] - .02, p_indice, (0, 0, .03)), (T["subraya"] + .62, T["subraya"] + 1.05, p_lado(1), (.03, -.04, .05)),
                        (T["regla"] - .20, T["regla"] + .18, FUERA(1)), (T["regla"] + .50, T["regla"] + .56, p_boli), (b0 - .02, b0 + .32, FUERA(1)))

# ---------------------------------------------------------------- el jefe
JF = AC.jefe(M)
CU = AC.Cuerpo(JF)
JX = V3((-.90, -.30, 0))                                    # de frente, a algo más de un metro
DE_CARA = math.pi                                           # tú estás en -Y
CALMA = c0 + .01
REF = m_camara(CALMA)                                       # para colocar cosas por píxel de la pantalla durante las opciones


def pon_mano(q, lado, w, dedos, dorso, cs, g=G_0, e=0.0, polo=None):
    """lado +1 = su derecha (a la izquierda de la imagen). w, dedos y dorso, en el mundo"""
    c = "d" if lado > 0 else "i"
    q["m" + c], q["o" + c], q["c" + c], q["g" + c] = a_base(q, w), (*d_base(q, V3(dedos)), *d_base(q, V3(dorso)), 1), cs, g
    q["esd" if lado > 0 else "est"] = e
    if polo: q["po" + c] = polo
    return q




def j_da(t):
    """te planta la caja: los brazos estirados hacia ti, las manos en el borde de atrás"""
    n = lambda s, f=1.0: ruido(t, s, f)
    e = golpe(t, .12, .10, .35)
    q = base(JX.x, JX.y, DE_CARA + .03 * n(201, .4), h=.918 + .004 * n(202, .5), hy=0.0, lean=.05 + .06 * e, cp=.03 + .02 * n(203, .6), cy=.03 * n(204, .5), cr=.07 + .02 * n(205, .5), sub=.012 * e,
             pi=(-.13, .02, .088), pd=(.13, -.03, .088), gp=.16, poi=(-.75, -.35, -.75), pod=(.75, -.35, -.75))
    m = m_caja(t)
    for s, c, o, d, g, e_ in ((-1, "md", "od", "cd", "gd", "esd"), (1, "mi", "oi", "ci", "gi", "est")):      # su derecha está a tu izquierda
        w = m @ V3((s * .150, CJ_D / 2 + .066, CJ_H + .004))
        q[c] = a_base(q, w)
        q[o] = (*d_base(q, V3((s * -.06, -1, -.06))), *d_base(q, V3((0, -.06, 1))), 1)
        q[d], q[g], q[e_] = ((-.55, -.95, .04), (-.57, -.97, .01), (-.59, -.97, -.01), (-.64, -.98, -.04)), (.25, -.45, .2, 0), .16
    return q


def j_pulgar(t):
    """con el pulgar, por encima del hombro: el nuevo está ahí"""
    q = j_da(t)
    s = t - T["pulgar"] - .22
    v = .030 * max(0, math.sin(s * 15)) * (s > 0)
    q.update(cr=.13, cy=.16, cp=-.02, tw=-.10)              # la cabeza se va hacia ese lado, sin dejar de mirarte
    return pon_mano(q, -1, V3((JX.x + .355 + v, JX.y - .16, 1.455 + .3 * v)), (.10, .06, 1), (0, -1, .10), C_PULGAR, (.0, .62, .0, -.34), .0, (-.7, -.4, -.7))


def j_mira(t):
    """inclinado sobre la caja, encantado, esperando la firma. Las manos, apoyadas detrás: que no tapen ni una letra del papel"""
    n = lambda s, f=1.0: ruido(t, s, f)
    b = .05 * abs(math.sin((t - T["opciones"]) * 7.5)) * ss(T["opciones"] + .3, T["opciones"] + .5, t) * (1 - ss(c0 + .9, c0 + 1.2, t))      # dice que sí con la cabeza: venga, venga
    q = base(JX.x, JX.y, DE_CARA + .03 * n(211, .4), h=.750, hy=-.34, lean=.44 + .012 * n(212, .5), cp=.02 + .03 * n(213, .6) + b, cy=.04 * n(214, .5), cr=.09 + .03 * n(215, .6),
             pi=(-.15, .06, .088), pd=(.15, -.10, .088), gp=.18, poi=(-.9, -.2, -.3), pod=(.9, -.2, -.3))
    m = m_caja(t)
    for s, c, o, d, g, e_ in ((-1, "md", "od", "cd", "gd", "esd"), (1, "mi", "oi", "ci", "gi", "est")):
        q[c] = a_base(q, m @ V3((s * .100, CJ_D / 2 + .060, CJ_H - .030)))
        q[o] = (*d_base(q, V3((s * -.10, -1, -.30))), *d_base(q, V3((0, -.30, 1))), 1)
        q[d], q[g], q[e_] = ((-.42, -.72, .06), (-.44, -.74, .02), (-.46, -.74, -.02), (-.52, -.76, -.06)), (-.3, .1, -.3, 0), .12
    return q


def coge_canto(q, m, e=.70):
    """su mano derecha sujeta la hoja o la carpeta por el canto izquierdo: los dedos por debajo y el pulgar por encima"""
    r = m.to_3x3()
    return pon_mano(q, 1, m @ V3((-CP_W / 2 - .118, .030, -.040)), r @ V3((1, -.05, .0)), r @ V3((0, 0, -1)), ((-.05, -.10, .06), (-.04, -.10, .02), (-.05, -.10, -.02), (-.08, -.12, -.06)), (-.75, -.35, -.35, .2), e, (.9, -.5, -.3))


C_DA = ((-.98, -1.12, .02), (-1.06, -1.20, .0), (-1.12, -1.22, -.01), (-1.18, -1.24, -.02))      # el puño a medio cerrar: el boli va entre el canto del índice y el pulgar
G_DA = (lambda g: (g[0], -g[1], g[2], g[3]))(pulgar_ik(-1, V3((.0630, .084, -.010)), V3((1, .1, .2))))


def j_entrega(t):
    """la carpeta con una mano y el boli con la otra"""
    q = j_mira(t)
    q.update(h=mezcla(.86, .77, ss(T["papel"], T["papel"] + .55, t)), hy=mezcla(-.10, -.30, ss(T["papel"], T["papel"] + .55, t)), lean=mezcla(.24, .40, ss(T["papel"], T["papel"] + .55, t)))
    coge_canto(q, m_papel(t))
    b = m_boli(min(t, T["boli"])); eje = (b.to_3x3() @ V3((0, 0, 1))).normalized()      # cerca de la punta: tú lo coges por arriba
    de = V3((-.45, -.88, .02)); de = (de - eje * de.dot(eje)).normalized()
    return pon_mano(q, -1, b @ V3((0, 0, .044)) - ejes(de, eje) @ (V3((.0478, .086, -.010)) * 1.16), de, eje, C_DA, G_DA, .68, (-.8, -.4, -.3))      # el brazo se estira de más (no se ve: viene hacia ti): con .16 no llegaba y el boli flotaba a un palmo de la mano


def j_reloj(t):
    """¿te falta mucho?: te enseña el reloj, al lado de la cara, y lo mira"""
    q = j_mira(t)
    u = t - T["reloj"]
    q.update(h=.745, lean=.36, hy=-.28)
    d = .016 * max(0, math.sin((u - .30) * 15)) * (u > .30)      # dos golpecitos hacia ti: tic, tac
    w = REF @ px(806 + 6 * math.sin(u * 9), 1046, 1.24 - d)
    pon_mano(q, -1, w, (-.16, .06, 1), (-.24, -1, .10), ((-1.10, -1.28, .02), (-1.14, -1.32, .0), (-1.18, -1.34, -.01), (-1.24, -1.36, -.02)), (-.55, -.30, -.75, .1), .06, (-.7, .1, -.9))
    a = mira_a(q, w + V3((-.02, .02, 0)), reparto=.12)
    return AC.mezcla_q(a, {**q, "cr": .15, "cp": .06}, .75 * ss(.50, .68, u))      # y luego a ti


def lomo(t): p = p_boli(t); return p.p + p.q @ V3((-.004, .078, .020))      # el dorso de tu mano


def j_codo(t):
    """con un dedo te empuja la mano hacia la firma"""
    q = j_mira(t)
    q.update(h=.772, lean=.46, hy=-.24, tw=.16, cr=.16, cy=-.10, cp=.10)
    m = m_papel(t).to_3x3(); e = empuja(t); a = ss(T["codo"] - .20, T["codo"] - .02, t)
    lejos = (1 - a) + .55 * (1 - e) * a
    de, do = V3((.10, -.86, -.50)), V3((.1, -.45, .88))
    tip = lomo(t) + V3((.016, .055, .052)) * lejos + V3((.0, .004, .010))
    rq = ejes(de, do)
    return pon_mano(q, -1, tip - rq @ (1.16 * punta(-1, 0, C_SENALA[0])), de, do, C_SENALA, (-.6, .3, -.6, 0), .66, (-.9, -.3, -.2))


def j_techo(t):
    """yo no he visto nada: mira al techo y silba, con las manos atrás"""
    n = lambda s, f=1.0: ruido(t, s, f)
    w_ = math.sin((t - T["silba"]) * 6.2)
    q = base(JX.x + .012 * w_, JX.y, DE_CARA, h=.728 + .006 * abs(w_), hy=-.30, lean=.26, rol=.03 * w_, cp=-.40 + .03 * n(222, .8), cy=.42 + .06 * w_, cr=.10 * w_, pi=(-.15, .06, .088), pd=(.15, -.06, .088), gp=.18,
             mi=(-.10, -.34, .90), md=(.10, -.34, .92), poi=(-.9, -.5, .1), pod=(.9, -.5, .1))
    return q


def j_adios(t):
    """adiós al paro: y encima te dice adiós con la manita"""
    q = j_techo(t)
    s = t - T["sin_paro"]
    v = math.sin(s * 15) * ss(-.15, .05, s)
    q.update(cp=.02, cy=-.02, cr=.16, rol=0.0, lean=.30)
    return pon_mano(q, -1, REF @ px(872 + 10 * v, 1080, 1.20), (.05 + .34 * v, -.05, 1), (.10, 1, .05), C_ABIERTA, (.0, .25, .0, .1), .06, (-.9, -.2, -.7))


def j_carta(t):
    """la carta, a regañadientes"""
    q = j_mira(t)
    q.update(h=.775, lean=.36, hy=-.26, cp=.12, cr=-.06)
    return coge_canto(q, m_carta(t), .14)


def j_suda(t):
    """¿y qué pongo yo en «Motivo»?: se rasca la cabeza y sus ojos buscan por el techo"""
    n = lambda s, f=1.0: ruido(t, s, f)
    q = j_mira(t)
    u = t - T["regla"]
    q.update(h=.770, hy=-.30, lean=.38, cp=.10 - .20 * ss(1.2, 1.6, u) * (1 - ss(2.6, 3.0, u)) + .03 * n(231, .9), cy=.22 * ss(1.2, 1.6, u) * (1 - ss(2.6, 3.0, u)) - .16 * ss(3.0, 3.4, u) * (1 - ss(4.3, 4.7, u)), cr=-.10 + .05 * n(233, .5))
    mc = m_cabeza(q, CU.P["cuello"])
    r = mc.to_3x3(); v = math.sin(t * 19) * ss(0, .4, u - .8)
    return pon_mano(q, 1, mc @ V3((.262, .010 + .010 * v, .150 + .012 * v)), r @ V3((-.42, .10, .90)), r @ V3((.90, .05, .42)), ((-.55 - .15 * v, -.85, .06), (-.60 + .15 * v, -.88, .02), (-.62 - .12 * v, -.88, -.02), (-.70, -.90, -.06)), (-.2, .3, -.2, 0), .10, (.95, -.1, -.25))


# --- el banco: suena todo y él corre con un auricular en cada oreja. Tres pasadas por detrás de tu mesa y, con «perdón», se queda tieso
Y_CO = 1.52
X_FIN = -.40
CARRERAS = [AC.Andar([(a, x0, Y_CO), (b, x1, Y_CO)], zancada=.74) for a, b, x0, x1 in ((T["telefonos"] + .05, T["telefonos"] + 1.05, 1.75, -1.65), (T["telefonos"] + 1.30, T["telefonos"] + 2.25, -1.65, 1.60), (T["pidio"] - .92, T["pidio"] + .02, 1.60, X_FIN))]


def al_oido(q, abajo=0.0):
    """un auricular en cada oreja; abajo = 0..1, los deja caer"""
    mc = m_cabeza(q, CU.P["cuello"]); r = mc.to_3x3()
    for s in (1, -1):
        a = mc @ V3((s * .218, .030, .045)); b = m_base(q) @ V3((s * .36, .26, 1.16))
        w = a.lerp(b, abajo)
        de, do = (r @ V3((s * -.06, .16, 1))).lerp(m_base(q).to_3x3() @ V3((0, .8, .6)), abajo), (r @ V3((s, .10, .06))).lerp(m_base(q).to_3x3() @ V3((s * .5, -.5, .7)), abajo)
        pon_mano(q, s, w, de, do, ((-.60, -.95, .03), (-.64, -.98, .01), (-.66, -1.0, -.01), (-.70, -1.0, -.03)), (-.7, -.2, -.5, .1), .06, (s * .9, .1, -.5))
    return q


def j_corre(t):
    A = next((c for c in CARRERAS if t < c.t1 + .18), CARRERAS[-1])
    p, d = A.pos(t), A.dirige(t)
    r = math.atan2(-d.x, d.y); an, f = A.anda(t), A.fase(t); s = math.sin(math.pi * f)
    q = base(p.x, p.y, r, h=.885 + .040 * abs(math.cos(math.pi * f)) * an, hy=0, lean=.24 * an, tw=.12 * s * an, rol=.05 * s * an, cp=-.02, cy=.62 * (1 if d.x < 0 else -1), cr=.08 * s)      # corre de lado y la cara te mira a medias
    b = m_base(q)
    for l, c, a, g in ((0, "pd", "ad", "gyd"), (1, "pi", "ai", "gyi")):
        w, cab, dd = A.pie(l, t, .18)
        q[c], q[a] = a_base(q, w), cab
        q[g] = O._giro(0, math.atan2(-dd.x, dd.y) - r)
    return al_oido(q)


def j_tieso(t):
    """silencio: ya no llama nadie"""
    n = lambda s, f=1.0: ruido(t, s, f)
    u = t - T["pidio"]
    q = base(X_FIN, Y_CO, DE_CARA - .05, h=.895 + .004 * n(241, .5), hy=0, lean=.03, cp=.02, cr=.05 * n(243, .5), pi=(-.12, .02, .088), pd=(.12, -.02, .088), sub=-.03 * ss(.3, .6, u))
    q["cy"] = .34 * math.sin(u * 7) * math.exp(-u * 3)
    return al_oido(q, .55 * ss(.24, .60, u))


SALTO = b0 + .40                                            # ya no se le ve y la cámara casi está quieta: espera a tu espalda y, con los teléfonos, sale corriendo por la derecha
piezas.FC.update((round(SALTO * FPS), round(T["telefonos"] * FPS)))


def j_pose(t):
    if SALTO - 1e-4 <= t < T["telefonos"] - 1e-4: return {**j_corre(t), "x": -1.5, "y": -9.0}
    if t >= SALTO - 1e-4: return cadena(t, j_corre, (T["pidio"] - .02, T["pidio"] + .24, j_tieso))
    return cadena(t, j_da, (T["pulgar"] - .06, T["pulgar"] + .22, j_pulgar), (T["silla"] + .70, T["silla"] + 1.1, j_entrega), (T["boli"] + .06, T["boli"] + .46, j_mira), (T["reloj"], T["reloj"] + .34, j_reloj), (T["codo"] - .52, T["codo"] - .10, j_codo),
                  (T["codo2"] + .34, T["codo2"] + .72, j_mira), (T["silba"] - .42, T["silba"] + .02, j_techo), (T["sin_paro"] - .30, T["sin_paro"] + .06, j_adios), (T["regla"] - .44, T["regla"] - .08, j_carta), (T["regla"] + .42, T["regla"] + .92, j_suda))


_feliz = cara(parp=.10, parpi=.18, boca=dict(orgullo=1.0), ceja_d=.014, ceja_i=.016, ceja_rd=7, ceja_ri=7, brillo=1.25)
_chulo = cara(parp=.20, parpi=.20, boca=dict(orgullo=.9), ceja_d=.004, ceja_i=.026, ceja_rd=-4, ceja_ri=10, brillo=1.25)
_espera = cara(parp=.14, parpi=.16, boca=dict(orgullo=1.05), ceja_d=.020, ceja_i=.010, ceja_rd=9, ceja_ri=5, mir_z=-.006, brillo=1.25)
_hora = cara(parp=.34, parpi=.10, boca=dict(puchero=.55), ceja_d=.002, ceja_i=.020, ceja_rd=-8, ceja_ri=6, brillo=1.1)
_empuja = cara(parp=.06, parpi=.22, boca=dict(orgullo=1.15), ceja_d=.026, ceja_i=.026, ceja_rd=10, ceja_ri=10, mir_z=-.010, mir_x=.006, brillo=1.3)
_silba = cara(parp=.06, parpi=.05, boca=dict(o=1.25), ceja_d=.024, ceja_i=.024, ceja_rd=4, ceja_ri=4, mir_z=.011, mir_x=.004, brillo=1.25)
_adios = cara(parp=.22, parpi=.26, boca=dict(orgullo=1.1), ceja_d=.016, ceja_i=.016, ceja_rd=10, ceja_ri=10, brillo=1.3)
_mal = cara(parp=.10, parpi=.04, boca=dict(puchero=.9), ceja_d=.008, ceja_i=.008, ceja_rd=20, ceja_ri=20, mir_z=-.010, brillo=1.35)
_piensa = cara(parp=.04, parpi=.02, boca=dict(rabia_e=.75), ceja_d=.018, ceja_i=.012, ceja_rd=20, ceja_ri=16, mir_z=.011, mir_x=.009, brillo=1.4)
_piensa2 = cara(parp=.06, parpi=.02, boca=dict(rabia_e=.55, puchero=.3), ceja_d=.010, ceja_i=.020, ceja_rd=16, ceja_ri=20, mir_z=.004, mir_x=-.011, brillo=1.4)
_agobio = cara(parp=-.0, parpi=.0, boca=dict(grito=.75), ceja_d=.028, ceja_i=.028, ceja_rd=22, ceja_ri=22, ojo_z=1.10, iris=.86, brillo=1.3)
_tieso = cara(parp=.0, parpi=.0, boca=dict(puchero=.8), ceja_d=.026, ceja_i=.026, ceja_rd=14, ceja_ri=14, ojo_z=1.12, iris=.84, brillo=1.3)
u_ = T["regla"]
j_cara = lambda t: cadena_c(t, _feliz, (T["pulgar"], T["pulgar"] + .25, _chulo), (T["papel"], T["papel"] + .4, _espera), (T["reloj"], T["reloj"] + .3, _hora), (T["codo"] - .45, T["codo"] - .15, _empuja), (T["codo2"] + .4, T["codo2"] + .7, _espera), (r0 + .10, r0 + .30, _tieso), (T["silba"] - .35, T["silba"] - .05, _silba),
                              (T["sin_paro"] - .25, T["sin_paro"], _adios), (u_ - .35, u_ - .05, _mal), (u_ + 1.1, u_ + 1.4, _piensa), (u_ + 3.0, u_ + 3.3, _piensa2), (u_ + 4.3, u_ + 4.6, _mal), (SALTO - .1, SALTO, _agobio), (T["pidio"], T["pidio"] + .15, _tieso))
CU.anima(j_pose, j_cara, voz=visemas("j1") + visemas("j2") + visemas("j3"), parpadeos=(1.35, 3.0, 5.0, 7.3, 9.1, 11.0, r0 + .5, 14.9, 16.2, 18.2, 19.0, 20.4, T["telefonos"] + .7, T["pidio"] + .42), desde=0, hasta=T["mirilla"])

# el sudor: cuatro gotas que nacen en la frente y resbalan
_go = mat("gota", "#BFE6FF", .08, emit="#8FD0FF", fuerza=.35)
for i, (x, y, z0, z1, a, per) in enumerate(((-.112, -.1225, .262, .070, .50, 1.05), (.114, -.1225, .270, .080, .95, 1.20), (-.020, -.1235, .262, .222, 1.35, 1.30), (.090, -.1225, .226, .060, 1.70, 1.10))):
    g = vacio(f"gota{i}", padre=JF["cabeza"]); caja(f"gota{i}a", (.017, .011, .024), (0, 0, 0), _go, g, bisel=.0052, seg=4); caja(f"gota{i}b", (.008, .007, .014), (0, 0, .015), _go, g, bisel=.003, seg=3)
    def lugar(t, a=T["regla"] + a, per=per, x=x, y=y, z0=z0, z1=z1):
        u = ((t - a) / per) % 1.0; k = ss(.0, .12, u)
        return (x, y, mezcla(z0, z1, u ** 1.7)), (max(.02, k * (1 - ss(.93, 1, u))),) * 3
    ps = [lugar(t) for t in TT]
    curva(g, "location", [p for p, _ in ps]); curva(g, "scale", [e for _, e in ps])
    solo(g, (T["regla"] + a, SALTO))
for lado in ("izq", "der"):                                 # los auriculares, en las manos
    a = auricular(M, "au_" + lado); a.parent = JF["mano"][lado]["raiz"]; a.location, a.scale = (0, .066, -.036), (.92,) * 3
    solo(a, (SALTO, T["mirilla"] + 9))

# ---------------------------------------------------------------- los teléfonos: empiezan a sonar uno detrás de otro y se callan de golpe
FIJOS = [fijo(M, "fijo0", (-.48, .60, MESA), G(10)), fijo(M, "fijo1", (.47, .50, MESA), G(-14)), fijo(M, "fijo2", (-.62, 3.02, MESA), G(6)), fijo(M, "fijo3", (.60, 3.02, MESA), G(-4))]
SUENAN = [T["telefonos"] + a for a in (0.0, .30, .62, .92)]


def suena(i, t):
    """0 o 1: timbrazos de medio segundo con su hueco; desde pidio, nada"""
    u = t - SUENAN[i]
    return 0.0 if u < 0 or t >= T["pidio"] else float((u % .78) < .56)


for i, f in enumerate(FIJOS):
    v = [suena(i, t) for t in TT]
    curva(f["tiembla"], "rotation_euler", [(0, s * .05 * math.sin(t * 95 + i), s * .035 * math.sin(t * 71 + i)) for s, t in zip(v, TT)])
    curva(f["auricular"], "location", [(0, 0, s * .014 * abs(math.sin(t * 44 + i))) for s, t in zip(v, TT)])
    curva(f["led"].node_tree, f'nodes["{bsdf(f["led"]).name}"].inputs["Emission Strength"].default_value', [6.0 * s * (math.sin(t * 38) > -.3) for s, t in zip(v, TT)])
    for k, r in enumerate(f["suena"]):
        curva(r, "scale", [(max(.001, s * (.75 + .45 * ((t * 7 + k * .3) % 1.0))),) * 3 for s, t in zip(v, TT)])
        solo(r, (SUENAN[i], T["pidio"]))

# ---------------------------------------------------------------- los compañeros: se han dado la vuelta y miran; con los teléfonos, manos a la cabeza
FICHAS = {(0, 1): dict(ropa="#7C3F4C", pelo="#7A3B22", peinado=1, gafas=False, g="verg", manos=0, piel="#E8C9B4"),
          (1, 1): dict(ropa="#C9962F", pelo="#241712", peinado=3, gafas=False, barba=True, g="verg2", manos=1, piel="#B08870"),
          (0, 2): dict(ropa="#4B7FA8", pelo="#15120F", peinado=0, gafas=True, barba=False, g="verg", manos=0, piel="#E0BBA3"),
          (1, 2): dict(ropa="#B7563D", pelo="#4E3220", peinado=2, gafas=False, g="verg", manos=2, piel="#E8C9B4")}


def gente():
    out = []
    te = T["telefonos"]
    for n, (k, f) in enumerate(FICHAS.items()):
        f = dict(f); g = f.pop("g")
        hace, ca = [(-1, "girado", V3((-.9, -1.8, 1.7)))], [(0, g)]
        if k in ((1, 1), (0, 2), (1, 2)): hace.append((te + (.25, .5, .75, .4)[n], "manos_cabeza", V3((-.1, -1.6, 1.2)))); ca.append((te + (.25, .5, .75, .4)[n], "susto"))
        else: hace.append((te + .2, "hablar", V3((-.5, 1.4, 1.5)))); ca += [(te + .2, "habla"), (T["pidio"], "susto")]
        out.append(dict(sitio=k, n=n + 1, hace=hace, cara=ca, **f))
    return companeros(M, PU, out, 0, FFIN / FPS, paso=2) if not RAPIDO else companeros(M, PU, out, min(piezas.TT), max(piezas.TT), paso=1)


GENTE = [] if os.environ.get("SINGENTE") else gente()


# ---------------------------------------------------------------- luz
def area(n, p, h, col, e, size=.6, sombra=False, spec=.25, **k):
    o = luz(n, "AREA", p, 1, col, tuple(mira(p, h).to_euler()), size=size, sombra=sombra, **k)
    o.data.specular_factor = spec
    curva(o.data, "energy", [max(0.0, e(t)) for t in TT])
    return o


def luces_escena():
    op = lambda t: ss(T["opciones"] - .3, T["opciones"] + .5, t) * (1 - .5 * ss(r0, r0 + .1, t)) * (1 - ss(b0, b0 + .6, t))      # la sala baja un poco con las opciones
    luces(M, "manana", brillo_lamp=lambda t: 1 - .55 * op(t))
    # el jefe y la caja, que son lo que hay que ver: cálida desde tu izquierda, y un filo frío del ventanal
    area("L_jefe", (-1.75, -1.75, 2.45), (-.90, -.55, 1.55), "#FFE9CF", lambda t: 27, .8, sombra=True)
    area("L_caja", (-.35, -2.05, 2.35), (-.90, -1.15, 1.45), "#FFF1E2", lambda t: 9, .7, sombra=True)
    area("L_jefe_r", (-2.2, .75, 2.5), (-.90, -.45, 1.65), "#CFE0FF", lambda t: 22, .8)
    area("L_jefe_r2", (.55, .60, 2.3), (-.90, -.45, 1.60), "#FFD9A0", lambda t: 14, .7)
    # el nuevo, en su cojín
    nu = lambda t: ss(T["silla"] - .1, T["silla"] + .3, t) * (1 - ss(T["papel"] - .1, T["papel"] + .3, t)) + ss(b0, b0 + .4, t)
    area("L_nuevo", (-1.15, -1.55, 2.05), (-.10, -1.10, .70), "#FFE6C8", lambda t: 13 * nu(t), .5, sombra=True)
    area("L_nuevo_r", (.75, -.55, 1.75), (-.10, -1.10, .75), "#BFD6FF", lambda t: 11 * nu(t), .5)
    # el pasillo por el que corre
    area("L_pasillo", (-.35, .35, 2.75), (-.25, 1.55, 1.45), "#FFE9CF", lambda t: 24 * ss(b0 + .3, b0 + .9, t), .9)


def monta_camara():
    c = camara(fov_v=62, foco=.9, f=4.0)
    clava(c, m_camara)
    lente = c.data.lens * Z
    curva(c.data, "lens", [lente * LENTE(t) for t in TT])
    foc = canal((0, 1.0), (T["silla"], 1.0), (T["silla"] + .45, 1.10), (T["papel"], 1.0), (T["opciones"], .80), (b0, .80), (b0 + .9, .62))
    curva(c.data, "dof.focus_distance", [foc(t) for t in TT])
    fs = canal((0, 4.0), (b0, 4.0), (b0 + .9, 7.0))
    curva(c.data, "dof.aperture_fstop", [fs(t) for t in TT])
    o = luz("L_ojo", "POINT", (0, .08, .02), .42, "#FFE0C8", padre=c, sombra=False, shadow_soft_size=.05)      # un poco de luz tuya, para que las manos no se queden negras
    o.data.specular_factor = 0.0
    return c


luces_escena()
CAM = monta_camara()
MD = monta_mano("MD", 1, M["piel"], M["camisa"], derecha)
MI = monta_mano("MI", -1, M["piel"], M["camisa"], izquierda)
for n in ("MD_manga", "MI_manga"):                          # antebrazo más largo: que nunca se vea dónde acaba
    me = D_[n].data
    y0 = min(v.co.y for v in me.vertices)
    for v in me.vertices:
        if v.co.y < y0 + .05: v.co.y -= .16
prepara_render(exposicion=.32, bloom=.35, umbral=1.0, dispersion=.004)
S.frame_end = FFIN
TODOS = list(range(0, FR("mirilla")))


def mide(frames):
    """dónde cae cada cosa, en píxeles del vídeo"""
    from bpy_extras.object_utils import world_to_camera_view as wv
    def caja_px(obs):
        ps = [wv(S, CAM, o.matrix_world @ V3(c)) for o in obs if o.type == "MESH" and not o.hide_render for c in o.bound_box]
        ps = [p for p in ps if p.z > .05]
        return f"x {min(p.x for p in ps) * 1080:.0f}..{max(p.x for p in ps) * 1080:.0f}  y {(1 - max(p.y for p in ps)) * 1920:.0f}..{(1 - min(p.y for p in ps)) * 1920:.0f}" if ps else "-"
    for f in frames:
        S.frame_set(f)
        for n, obs in (("cabeza", JF["cabeza"].children_recursive), ("rótulo", [D_["caja_r"]]), ("hoja", [D_["papel_h"]]), ("carta", [D_["carta_h"]]), ("boli", BO.children_recursive), ("pantalla", [NU["tp"]["pantalla"]]), ("corbata", NU["corbata"].children_recursive),
                       ("mano D", MD["raiz"].children_recursive), ("mano I", MI["raiz"].children_recursive)):
            print(f"MIDE f{f} {n}: {caja_px([o for o in obs if not o.name.endswith(('_manga', '_puno'))])}", flush=True)


if os.environ.get("MIDE"): mide(lista_frames(TODOS))
else: renderiza("oficina", TODOS)
