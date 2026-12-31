"""La terraza del bar, en primera persona: una sola toma continua, de 0 a corte_jose.

Render:  blender-turno.sh -b --factory-startup -P escena_terraza.py -- [frames]      (ver comun.py: ANCHO, MUESTRAS, SALIDA, SALTA, GUARDA, PNG)
Extra:   MIDE=1    dónde caen el móvil, el vaso y la punta del dedo en píxeles 1080×1920, sin renderizar
         REVISA=1  manos que atraviesan el móvil, la mesa o el vaso, sin renderizar
El mundo: la mesa a 74 cm; +Y se aleja de ti, +X a tu derecha. El móvil, tumbado, con su centro en (0, 0).
La cámara (PASOS) y el dedo (CAMINO) son listas de momentos de tiempos.json unidas con una curva que pasa por todos sin pararse a cada uno.
Los gestos del dedo (pasar pantalla, tocar) vienen de tiempos.json y son los mismos que mueven las páginas en pantallas/Movil.tsx.
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comun import *
from comun import _J
from piezas import *
import piezas
from objetos import *

F0, F1 = 0, FR("corte_jose")
piezas.TT[:] = [f / FPS for f in range(F0, F1 + 1)]           # esta escena solo anima su tramo
VIBRA = _J["vibra"]
S = nueva()

FOV = float(os.environ.get("FOV", 28))                        # objetivo cerrado: el móvil sale enorme sin pegarle la cámara (y las manos no se deforman)
FOCAL = 960 / math.tan(G(FOV) / 2)                            # píxeles en 1080×1920
MOV_C = V3((0, 0, MESA_Z + MOV_G / 2 + .0004))                # centro del móvil
VASO_P = V3((.081, .146, MESA_Z + VASO_H / 2 - .0005))


def vibra(t):
    """0..1: el móvil vibra en la mesa"""
    return max((1.0 if a <= t < b else 0.0) * (1 - ss(b - .06, b, t)) * (ss(a, a + .03, t) if a > 0 else 1.0) for a, b in VIBRA)


# ---------------------------------------------------------------- cámara: tus ojos, inclinados sobre la mesa
def encuadra(ojo, p, px, py, giro=0.0):
    """Cuaternión de cámara, puesta en ojo, con el punto p en el píxel (px, py) de 1080×1920."""
    ojo, p = V3(ojo), V3(p)
    L = (p - ojo).normalized()
    for _ in range(9):
        q = mira(ojo, ojo + L, giro)
        v = q.inverted() @ (p - ojo)
        x, y = 540 + FOCAL * v.x / -v.z, 960 - FOCAL * v.y / -v.z
        L = (q @ V3(((x - px) / FOCAL, -(y - py) / FOCAL, -1))).normalized()
    return mira(ojo, ojo + L, giro)


# (segundo, ancho del móvil en píxeles, x e y de su centro en pantalla, inclinación de tu mirada en grados: 90 = desde arriba, paso a la derecha en metros)
# con el primer mensaje te inclinas a leerlo (si no, sin sonido, no se leía) y vuelves justo cuando entran las opciones
PASOS = [(0.0, 668, 540, 1398, 66.0, 0), (T["gancho_fin"] - .05, 690, 540, 1398, 66.0, 0), (T["msj1"] + .50, 930, 540, 1330, 66.0, 0), (T["msj2"] - .02, 950, 540, 1330, 66.0, 0), (T["opciones"] + .08, 690, 540, 1412, 66.0, 0), (T["respuesta"], 716, 540, 1424, 66.0, 0), (T["lees"] - .15, 716, 540, 1424, 66.0, 0),
         (T["lees"] + .95, 1085, 540, 1352, 70.0, 0), (T["pagas"], 1105, 540, 1356, 70.0, 0), (T["rechaza1"] + .45, 1125, 540, 1360, 70.0, 0), (T["entrado"] + .25, 700, 540, 1412, 66.0, 0), (T["robado"], 716, 540, 1416, 66.0, 0),
         (T["ding"] + .50, 726, 540, 1420, 66.0, 0), (T["ding"] + 1.35, 456, 290, 1330, 48.0, .05), (T["corte_jose"], 470, 290, 1332, 48.0, .05)]      # primero se lee «1,20 €» de cerca y, en «José», te echas hacia atrás


def curva_por(claves):
    """fn(t) → tupla que pasa por todas las claves (segundo, valores…) sin frenar en cada una ni pasarse de largo (Fritsch-Carlson)"""
    ts = [c[0] for c in claves]; n = len(ts); dim = len(claves[0]) - 1
    assert all(a < b for a, b in zip(ts, ts[1:])), ts
    ms = []
    for j in range(1, dim + 1):
        v = [c[j] for c in claves]; h = [b - a for a, b in zip(ts, ts[1:])]; d = [(v[i + 1] - v[i]) / h[i] for i in range(n - 1)]; m = [0.0] * n
        for i in range(1, n - 1):
            if d[i - 1] * d[i] > 0:
                p, q = 2 * h[i] + h[i - 1], h[i] + 2 * h[i - 1]; m[i] = (p + q) / (p / d[i - 1] + q / d[i])
        ms.append((v, m))

    def fn(t):
        if t <= ts[0]: return tuple(claves[0][1:])
        if t >= ts[-1]: return tuple(claves[-1][1:])
        i = max(k for k in range(n - 1) if ts[k] <= t); h = ts[i + 1] - ts[i]; u = (t - ts[i]) / h
        a, b, c, d = 2 * u ** 3 - 3 * u * u + 1, u ** 3 - 2 * u * u + u, -2 * u ** 3 + 3 * u * u, u ** 3 - u * u
        return tuple(a * v[i] + b * h * m[i] + c * v[i + 1] + d * h * m[i + 1] for v, m in ms)
    return fn


PASO = curva_por(PASOS)


def m_camara(t):
    ancho, px, py, inc, lado = PASO(t)
    d = FOCAL * MOV_W / ancho
    ojo = MOV_C + V3((0, -math.cos(G(inc)), math.sin(G(inc)))) * d + V3((lado, 0, 0))
    ojo += V3((ruido(t, 1, .35), ruido(t, 2, .30), ruido(t, 3, .4))) * .0035                      # respiras
    q = encuadra(ojo, MOV_C, px + 5 * ruido(t, 4, .5), py + 6 * ruido(t, 5, .45), G(-.8 + .5 * ruido(t, 6, .3)))
    return Matrix.Translation(ojo) @ q.to_matrix().to_4x4()


# ---------------------------------------------------------------- el móvil, tumbado en la mesa
def m_movil(t):
    e = vibra(t)
    s = math.sin(t * 2 * math.pi * 13.7)
    av = .0011 * sum(ss(a, b, t) for a, b in VIBRA)                                               # cada vibración lo corre un pelo hacia ti
    return (Matrix.Translation(MOV_C + V3((.0007 * s * e, -av * .3, .0004 * abs(s) * e))) @ Matrix.Rotation(G(-1.2 + .8 * s * e), 4, "Z"))


# ---------------------------------------------------------------- manos
# dónde está cada cosa en la pantalla, en metros desde el centro del móvil (la pantalla mide .0735 × .1470 y se dibuja a 900 × 1800)
en_pant = lambda x, y: V3(((x / 900 - .5) * .0735, (.5 - y / 1800) * .1470, MOV_G / 2))
ACEPTAR, EQUIS = en_pant(566, 994), en_pant(176, 994)
KA, KB = .20, -.40                                             # al tocar, los otros dedos se recogen más: si no, el corazón se hundía en el cristal
YEMA = .0090                                                   # del centro de la punta del dedo a su piel, tocando
Q_DEDO = ejes((-.20, .92, -.34), (-.12, .34, 1.0))              # el brazo entra por abajo a la derecha y el dedo apunta al botón
C_DEDO = [(-.06, -.16, .02), (-.74, -1.72, .0), (-.84, -1.72, .0), (-.94, -1.72, .0)]
G_DEDO = (-.30, .10, -.35, .25)


def sobre(x, y, alto, t):
    """El punto que, desde tus ojos, tapa el píxel (x, y) de la pantalla del móvil, pero flotando a esa altura. Así se decide qué tapa el dedo."""
    p = MOV_C + en_pant(x, y)
    ojo = m_camara(t).translation
    return p + (ojo - p) * (alto / (ojo.z - p.z)) - MOV_C


def camino():
    """Por dónde va la yema: [(segundo, x, y en la pantalla de 900 × 1800, altura sobre el cristal)]. Se frena a un dedo de ACEPTAR, duda, pasa páginas y toca. Nunca tapa «Solicitud»."""
    fr_, op_, cr, re = T["frena"], T["opciones"], T["crono"], T["respuesta"]
    LEJOS = (850, 1470, .050)                                                    # apartado, abajo a la derecha: deja ver la tarjeta entera
    m1, m2 = T["msj1"], T["msj2"]
    # va derecho a ACEPTAR, casi lo toca, y en «Ya» se frena en el aire y se echa atrás; con cada mensaje, un respingo y otra vez hacia el botón
    k = [(0.0, 880, 1500, .075), (.80, 780, 1300, .040), (1.70, 700, 1170, .020), (fr_ - .06, 628, 1062, .0055), (fr_ + .06, 624, 1056, .0055), (fr_ + .34, 700, 1190, .026), (m1 + .10, 702, 1192, .026), (m1 + .28, 735, 1240, .032),
         (m2 - .15, 664, 1110, .013), (m2 + .16, 716, 1210, .027), (op_ + .5, 760, 1270, .030), (cr + .4, 740, 1240, .028), (re - .3, 710, 1200, .022), (re + .22, *LEJOS)]
    gs = _J["gestos"]
    for i, g in enumerate(gs):
        a, b, x0, x1, y = g["a"], g["b"], g["x0"], g["x1"], g["y"]
        if g["tipo"] == "pasa":
            v = 1 if x1 > x0 else -1
            k += [(a - .10, x0 - 55 * v, y + 16, .009), (a, x0, y, 0.0), (b, x1, y - 14, 0.0), (b + .10, x1 + 70 * v, y + 4, .012)]
        else:
            k += [(a - .17, x0 + 18, y + 34, .020), (a, x0, y, 0.0), (b, x1, y + 2, 0.0), (b + .15, x1 + 26, y + 46, .020)]
        # y descansa hasta el siguiente gesto, si da tiempo
        sig = gs[i + 1]["a"] if i + 1 < len(gs) else T["corte_jose"] + 1
        if abs(b - (T["tampoco"] - 1)) < 1.2:                                    # en «Tampoco» va hacia el mensaje… y se para
            k += [(b + .50, *LEJOS), (T["tampoco"] + .10, *LEJOS), (T["tampoco"] + .62, 846, 800, .024), (T["tampoco"] + .95, 850, 812, .026), (en_no(), 850, 812, .026), (en_no() + .45, *LEJOS), (sig - .52, 846, 1480, .048)]
        elif sig - b > 1.3:
            esp = (1190, 1800, .050) if i + 2 == len(gs) else (846, 1480, .048)   # con José, desde más atrás, la mano espera casi fuera de cuadro: así no tapa la mesa con el dorso
            k += [(b + .50, *LEJOS)] + ([(T["ding"] + .40, *LEJOS), (T["ding"] + 1.25, *esp)] if i + 2 == len(gs) else []) + [(sig - .42 if i + 2 == len(gs) else sig - .52, *esp)]
        elif sig - b > .75:
            k += [((b + sig) / 2, 800, 1440, .036)]
    return k


def en_no():
    """cuándo se arrepiente de contestar al mensaje: en «puede»"""
    return next(p["s"] for p in PALABRAS if p["toma"] == "n5" and p["w"] == "puede") - .15


CAMINO = curva_por(camino())
POR = next(p["s"] for p in PALABRAS if p["toma"] == "n7" and p["w"] == "Por")


def p_dedo(t):
    fr_, cr = T["frena"], T["crono"]
    x, y, alto = CAMINO(t)
    # en la cuenta atrás se acerca al botón y se arrepiente, cada vez más cerca
    duda = sum(golpe(t, a, .30, .28) * p for a, p in ((cr + .6, .5), (cr + 2.0, .7), (cr + 3.4, .9)))
    x, y, alto = x - 40 * duda, y - 70 * duda, alto - .012 * duda
    cerca = 1 - ss(0, .016, alto)                                                # 1 = tocando el cristal
    obj = sobre(x, y, YEMA + max(alto, 0), t)
    tem = ss(fr_, fr_ + .3, t) * (1 - ss(T["respuesta"], T["respuesta"] + .4, t))  # tiembla mientras duda; con la respuesta, pulso firme
    obj += (V3((ruido(t, 51, 1.2), ruido(t, 52, 1.2), 0)) * .0018 + tiembla(t, 60, .0011 * tem)) * (1 - cerca)
    # la muñeca acompaña: gira hacia donde va el dedo y, al tocar, dobla el nudillo en lugar de bajar la mano entera
    gira = max(-1.0, min(1.0, (640 - x) / 450))
    r2 = ss(T["rechaza2"] - .45, T["rechaza2"] - .08, t) * (1 - ss(T["rechaza2"] + .15, T["rechaza2"] + .65, t))
    q = Quaternion((0, 0, 1), G(mezcla(11 * max(0.0, gira), 30, r2))) @ Q_DEDO    # al rechazar a José se ve de lado: la mano entra por la derecha y con el pulgar recogido, y así se ven la ✕ y la tarjeta
    g = tuple(mezcla(a_, b_, r2) for a_, b_ in zip(G_DEDO, (-.10, -.80, -.30, .35)))
    c = [(C_DEDO[0][0] - .13 * cerca, C_DEDO[0][1] - .10 * cerca, 0.0)] + [(a_ + KA * cerca, b_ + KB * cerca, s_) for a_, b_, s_ in C_DEDO[1:]]
    pose = coloca(1, q, c, 0, obj, g, -.10).en(Matrix.Translation(MOV_C))
    k = ss(T["rechaza2"] + .50, POR - .06, t)
    return pose.mezcla(p_no(t), k, (0, 0, .015)) if k > 0 else pose


C_NO = [(.02, -.08, .03), (-1.03, -1.70, .0), (-1.10, -1.70, -.02), (-1.18, -1.70, -.04)]      # el índice, en el borde, el pulgar abierto y los otros recogidos: que nadie vea otro gesto
G_NO = (-.25, -.05, -.30, .15)


def p_no(t):
    """«Por seguridad»: la mano sube y el índice, tieso, dice que no dos veces"""
    M = m_camara(t); ojo, R = M.translation, M.to_3x3()
    der, arr, hacia_ti = R @ V3((1, 0, 0)), R @ V3((0, 1, 0)), R @ V3((0, 0, 1))
    en = lambda x, y, d: ojo + (der * ((x - 540) / FOCAL) - arr * ((y - 960) / FOCAL) - hacia_ti) * d
    vaiven = math.sin(2 * math.pi * 2.5 * (t - POR)) * ss(POR - .02, POR + .08, t)
    q0 = ejes(arr - hacia_ti * .10, der * .35 + hacia_ti * .90)
    q = Quaternion(hacia_ti, G(-11 * vaiven)) @ q0                                 # gira por la muñeca, en el plano que ves
    punta_ = en(748, 1050, .500)                        # la yema, con la mano quieta: a la derecha del móvil y por debajo del vaso
    return Pose(punta_ - q0 @ (punta(1, 0, C_NO[0]) * ESC_MANO), q, C_NO, G_NO, -.05)


def p_apoyada(t):
    """La izquierda, apoyada en la mesa: sujeta el móvil con el pulgar en el canto"""
    q = ejes((.17, 1.0, -.10), (-.10, .14, 1.0))
    # con la cuenta atrás, los dedos tamborilean en la mesa, cada vez más deprisa
    u = (t - T["crono"]) / (T["respuesta"] - T["crono"]); n = ss(0, .06, u) * (1 - ss(1.0, 1.05, u)) if 0 < u < 1.06 else 0.0
    toc = lambda i: .17 * n * max(0.0, math.sin(2 * math.pi * (1.5 * (t - T["crono"]) + .13 * (t - T["crono"]) ** 2 - i * .17))) ** 1.6
    cs = lado_c([(-.05 + toc(3), -.16, .02), (-.05 + toc(2), -.16, .0), (-.08 + toc(1), -.18, -.03), (-.12 + toc(0), -.22, -.08)], -1)
    p = V3((-.0985, -.1480, MESA_Z + .0370)) + V3((ruido(t, 81, .5), ruido(t, 82, .5), 0)) * .0008
    k = ss(T["ding"] + .55, T["ding"] + 1.30, t)                                  # te echas hacia atrás: la mano suelta el móvil y se queda en la mesa, y le deja sitio a la otra
    p += V3((-.050, -.012, .0)) * k + V3((0, 0, .010)) * math.sin(math.pi * k)
    return Pose(p, q, cs, (-.18, -.10, -.20, .10), -.05)


# ---------------------------------------------------------------- luz: mañana de sol con pérgola
def rayas(name, desde, h, energia, medio_ancho, medio_alto, raya, giro=0.0, hueco=.52, col="#ffcd8c", blando=.010):
    """Sol por la pérgola (copiado de factura-aws): un foco con marco y lamas delante. Pinta en h un rectángulo de rayas y nada fuera."""
    largo = (V3(h) - V3(desde)).length
    q = (V3(h) - V3(desde)).to_track_quat("-Z", "Y") @ Quaternion((0, 0, 1), giro)
    k = .60
    dist = k * largo
    a, b, paso = medio_ancho * k, medio_alto * k, raya * k
    ang = 2 * math.atan(math.hypot(medio_ancho, medio_alto) * 1.25 / largo)
    o = luz(name, "SPOT", desde, energia, col, rot=q.to_euler(), spot_size=max(ang, G(2)), spot_blend=.15, shadow_soft_size=blando)
    o.data.use_shadow_jitter = True
    o.data.use_absolute_resolution, o.data.shadow_maximum_resolution = True, .0002                    # sin esto, los bordes de la sombra salen con dientes de sierra
    n = int(2 * b / paso) + 1
    g = cajas(name + "_lamas", [((2 * a + .1, paso * (1 - hueco), .002), (0, -b + (i + .5) * paso, -dist)) for i in range(n)]
              + [((.5, 1.2, .002), (s * (a + .25), 0, -dist)) for s in (-1, 1)] + [((1.2, .5, .002), (0, s * (b + .25), -dist)) for s in (-1, 1)], mat("lama_" + name, "#151515", 1.0), o)
    solo_sombra(g)
    MASCARAS[o] = g
    return o


MASCARAS = {}


def aisla_mascaras():
    """cada máscara de lamas solo corta su propio foco"""
    for o in [x for x in S.objects if x.type == "LIGHT" and x.data.use_shadow]:
        c = bpy.data.collections.new("bloquea_" + o.name)
        for q, g in MASCARAS.items():
            if q is not o: c.objects.link(g)
        for x in c.collection_objects: x.light_linking.link_state = "EXCLUDE"
        o.light_linking.blocker_collection = c


def luces():
    w = bpy.data.worlds.new("terraza"); S.world = w
    bg = next(n for n in w.node_tree.nodes if n.type == "BACKGROUND")
    bg.inputs[0].default_value, bg.inputs[1].default_value = (*srgb("#b9c6d8"), 1), .42
    desde = V3((-1.25, 1.75, 3.1))
    # 1 · la mesa: rayas anchas en la mitad de abajo (móvil y manos); la zona del título se queda en sombra
    rayas("L_sol", desde, (.03, -.115, MESA_Z), 980, .30, .115, .060, giro=.42, hueco=.50)
    # 2 · el rincón del café, arriba a la derecha
    rayas("L_sol_cafe", desde + V3((.12, 0, 0)), VASO_P + V3((.02, .0, .04)), 700, .060, .075, .20, giro=.42, hueco=.9)
    # 3 · la acera y la silla de enfrente
    rayas("L_sol_acera", (-1.6, 3.2, 3.4), (0, 1.0, 0), 1500, 1.0, .9, .22, giro=.30, hueco=.55)
    luz("L_cielo", "AREA", (.5, .6, 2.0), 9, "#d6dcea", tuple(mira((.5, .6, 2.0), (0, 0, MESA_Z)).to_euler()), size=1.6)
    luz("L_relleno", "AREA", (-.2, -.7, 1.7), 3.2, "#ffe9d4", tuple(mira((-.2, -.7, 1.7), (0, -.05, MESA_Z)).to_euler()), size=.9, sombra=False).data.specular_factor = 0.0
    r = bpy.data.objects["MOVIL"]
    a = luz("L_mov", "AREA", (0, 0, MOV_G / 2 + .012), .10, "#dfe8ff", rot=(math.pi, 0, 0), padre=r, shape="RECTANGLE", size=.066, size_y=.12)      # la pantalla ilumina el dedo por debajo
    a.data.specular_factor = 0.0
    # cuando la mano sube a decir que no, sale del sol: una luz solo para ella, o parecía de otra persona
    M = m_camara(POR); p = M @ V3((-.16, .16, -.12)); h = M @ V3((.035, -.06, -.50))
    n = luz("L_no", "AREA", p, 1.6, "#ffe2c4", tuple(mira(p, h).to_euler()), size=.12, sombra=False)
    n.data.specular_factor = 0.0
    anima_luz(n, [(0.0, 0.0, None), (T["rechaza2"] + .50, 0.0, None), (POR - .10, 1.6, None)])
    c = bpy.data.collections.new("solo_mano")
    for o in S.objects:
        if o.name.startswith("MD_") and o.type == "MESH": c.objects.link(o)
    n.light_linking.receiver_collection = c
    aisla_mascaras()
    try: S.eevee.shadow_pool_size = "1024"                                   # si no caben las sombras, les baja la resolución: la del plato salía con dientes de sierra
    except (AttributeError, TypeError): pass


def cosas():
    suelo_terraza()
    mesa_terraza()
    silla_terraza((.05, .92, 0), G(4))
    desayuno((-.062, .186, MESA_Z), G(-28))
    MV = mats_vaso()
    v = vaso(MV)
    # JOSÉ no se lee hasta el final: el vaso está vuelto hacia un lado y se gira cuando la cámara está metida en la tarjeta y él, fuera de cuadro
    clava(v, lambda t: Matrix.Translation(VASO_P + V3((.0005 * math.sin(t * 71) * vibra(t), 0, 0))) @ Matrix.Rotation(G(38 if t < T["pagas"] else 3), 4, "Z") @ Matrix.Rotation(G(.5 * math.sin(t * 57) * vibra(t)), 4, "X"))
    vapor("vapor", VASO_P + V3((-.022, -.004, VASO_H / 2 + .034)), m_camara(1.0).translation, tam=(.095, .170), fuerza_=1.7, denso=2.3, fin=T["msj4"])
    r = movil(pantalla_o_fotos("mov_pant", "movil", F0, F1, fuerza=2.1, brillo=.35))
    clava(r, m_movil)


def monta_camara():
    c = camara(fov_v=FOV, foco=.45, f=5.6)
    clava(c, m_camara)
    curva(c.data, "dof.focus_distance", [(m_camara(t).translation - MOV_C).length - .004 for t in TT])
    c.data.clip_end = 60
    return c


def pix(cam, p):
    from bpy_extras.object_utils import world_to_camera_view as w2c
    v = w2c(S, cam, p)
    return round(v.x * 1080), round((1 - v.y) * 1920)


def mide(cam, frames):
    ob = bpy.data.objects
    for f in frames:
        S.frame_set(f)
        for n, os_ in (("móvil", [ob["mov_cuerpo"]]), ("vaso", list(ob["vaso"].children)), ("plato", [ob["de_plato"]]), ("índice", [ob["MD_d0a"], ob["MD_d0b"]]), ("mano dcha", [ob["MD_palma"]]), ("mano izda", [ob["MI_palma"], ob["MI_ta"], ob["MI_d0a"]]), ("puño", [ob["MD_puno"]])):
            ps = [pix(cam, o.matrix_world @ V3(c)) for o in os_ for c in o.bound_box]
            print(f"MIDE f{f} {n}: x{min(p[0] for p in ps)}-{max(p[0] for p in ps)} y{min(p[1] for p in ps)}-{max(p[1] for p in ps)}", flush=True)


def revisa(frames):
    """manos dentro del móvil, de la mesa o del vaso; dedos que se cruzan entre las dos manos"""
    from mathutils.bvhtree import BVHTree
    ob = S.objects
    man = {k: [o for o in ob if o.type == "MESH" and o.name.startswith(k)] for k in ("MD_", "MI_")}
    otros = dict(movil=[ob["mov_cuerpo"]], vaso=list(ob["vaso"].children), mesa=[o for o in ob if o.name.startswith("tab")], plato=[ob["de_plato"]])

    def arbol(os_):
        vs, ps = [], []
        for o in os_:
            n = len(vs); vs += [o.matrix_world @ v.co for v in o.data.vertices]; ps += [[i + n for i in p.vertices] for p in o.data.polygons]
        return BVHTree.FromPolygons(vs, ps)
    mal = {}
    for f in frames:
        S.frame_set(f); bpy.context.view_layer.update()
        a = {k: arbol(v) for k, v in man.items()}
        b = {k: arbol(v) for k, v in otros.items()}
        for m, x in a.items():
            for o, y in [*b.items(), ("la otra mano", a["MI_" if m == "MD_" else "MD_"])]:
                n = len(x.overlap(y))
                if n: mal.setdefault((m, o), []).append(f)
                if n and o == "movil":                                           # qué pieza y cuánto se hunde
                    inv = ob["mov_cuerpo"].matrix_world.inverted()
                    for q in man[m]:
                        vs = [inv @ q.matrix_world @ v.co for v in q.data.vertices]
                        h = min([v.z - MOV_G / 2 for v in vs if abs(v.x) < MOV_W / 2 and abs(v.y) < MOV_H / 2] or [1])
                        if h < 0: print(f"  f{f} {q.name} se hunde {-1000 * h:.1f} mm en el móvil", flush=True)
        baja = min((o.matrix_world @ v.co).z for o in man["MI_"] + man["MD_"] for v in o.data.vertices)
        if baja < MESA_Z - .001: mal.setdefault(("manos", f"bajo la mesa {1000 * (baja - MESA_Z):.0f} mm"), []).append(f)
    print("REVISA", len(frames), "fotogramas:", {f"{a}×{b}": (len(l), l[0], l[-1]) for (a, b), l in mal.items()} or "nada se cruza", flush=True)


def main():
    cosas()
    piel, manga = mat("piel", "#CC8C62", .72), mat("manga", "#6E86B8", .9)
    monta_mano("MD", 1, piel, manga, p_dedo)
    monta_mano("MI", -1, piel, manga, p_apoyada)
    luces()
    cam = monta_camara()
    prepara_render(exposicion=float(os.environ.get("EXPO", 0.0)), bloom=.25, umbral=2.4, dispersion=.004)
    todos = range(F0, F1)
    if os.environ.get("MIDE"): mide(cam, lista_frames(todos))
    elif os.environ.get("REVISA"): revisa(lista_frames(todos))
    else: renderiza("terraza", todos)


main()
