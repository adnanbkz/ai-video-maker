"""Reel videollamada-falsa: la oficina en primera persona, sentado, con el móvil en la mano. Un solo sitio y una sola toma (0 → congela).

  blender-turno.sh -b --factory-startup -P escena.py -- 33,255,975      (ver comun.py: ANCHO, MUESTRAS, SALIDA, SALTA, PNG=1)
  MIDE=1   dónde cae cada cosa en 1080×1920, sin renderizar
Con 300 fotogramas o menos solo se calculan esos. Todos los segundos salen de tiempos.json (los pone tiempos.py).

Tu móvil va con la derecha todo el rato; la izquierda solo entra a dar dos palmadas (`golpecito`, `vuelve`). El jefe de verdad está haciéndose un café a dos
metros desde el fotograma 0, desenfocado; en `suena` se gira, y a partir de ahí todo lo hace él (j_pose para el cuerpo, MJ_PASOS para su móvil).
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
    """como la de piezas.py, con una sola clave si no se mueve y con los fotogramas sueltos de las pruebas (de wannacry-2017)"""
    n = len(valores)
    fs = _FS if RAPIDO and n == len(_FS) and f0 == 0 else list(range(f0, f0 + n))
    dim = len(valores[0]) if hasattr(valores[0], "__len__") else 0
    for i in range(max(1, dim)):
        v = [x[i] for x in valores] if dim else list(valores)
        m = 1 if max(v) - min(v) < 1e-9 else n
        fc = piezas._fc(idb, path, i if dim else None)
        fc.keyframe_points.clear(); fc.keyframe_points.add(m)      # la última que se pone, manda
        co = [0.0] * (2 * m)
        co[0::2], co[1::2] = fs[:m], [float(x) for x in v[:m]]
        fc.keyframe_points.foreach_set("co", co)
        fc.keyframe_points.foreach_set("interpolation", [1] * m if m > 1 else [0])
        fc.update()


piezas.curva = _curva
import oficina_actual as O
from oficina_actual import *
from objetos import *
from manos import *
import actores as AC
from actores import base, cadena, cadena_c, cara, mira_a, a_base, m_base, visemas, C_FLOJA, C_ABIERTA, C_ASA

CF = T["congela"]
S = nueva()
M = materiales()
M["piel"] = mat("tu_piel", "#D3996F", .72)
M["camisa"] = mat("tu_camisa", "#4B6690", .95)
D_ = bpy.data.objects
CAB = lambda ojo, yaw, pitch, giro=0.0: O._cabeza(V3(ojo), yaw, pitch, giro)


# ---------------------------------------------------------------- el sitio
CAFE = V3((3.24, .15, 0))                                    # el mueble del café: a tu derecha, delante de la pared lisa
JX = V3((2.10, .37, 0))                                      # donde está el jefe, a dos metros


def escenario():
    R = sala(M, hora=lambda t: 32400 + t)
    tu_sitio(M, mat("tp_apagado", "#05060A", .25, emit="#0E1B30", fuerza=.6))
    puestos(M)
    for o in list(D_):                                       # detrás del título, pared lisa: fuera los rótulos de la derecha y las marcas
        if o.type == "FONT" and o.location.x > XD - .1 and o.location.y < 1.2: o.hide_render = True
    D_["cp_c"].hide_render = True; D_["ciudad_fina"].hide_render = True
    for o in [h for e in D_ if e.type == "EMPTY" and e.name.split(".")[0] == "logo" for h in e.children_recursive] + [D_["tp_t480"]]: o.hide_render = True
    for o in [o for o in D_ if o.name.split(".")[0] == "planta" and (o.location - V3((XD - .35, .30, 0))).length < .1]: o.hide_render = True      # ahí va el café
    for o in D_:
        if o.name.startswith("as_ind"): o.hide_render = True    # el cartelito del ascensor asomaba entre los dedos del jefe
    z = mueble_cafe(M, CAFE)
    cafetera(M, (CAFE.x - .02, CAFE.y, z))["raiz"].scale = (1.18,) * 3
    return R


# ---------------------------------------------------------------- cámara
u_ = lambda a, b, t: ss(T[a], T[b], t)
OJO_S = V3((.02, -.04, 1.36))
YAW_J = math.degrees(math.atan2(JX.x - OJO_S.x, JX.y - OJO_S.y))      # hacia el jefe
GIRA = (T["suena"], T["suena"] + .55)


def P_LLAMADA(t):
    """girado hacia la cafetera, con el móvil delante. El jefe queda a la izquierda, muy desenfocado"""
    return CAB(OJO_S, YAW_J + 18.4 - .5 * u_("grito", "acerca", t), 1.0), 1.0, None, mezcla(2.4, 4.0, ss(T["acerca"], T["acerca"] + .4, t))


def P_JEFE(t):
    """suena detrás: giras la cabeza hacia él. Se va acercando muy despacio"""
    k = u_("yo", "sonrie", t)
    return CAB(OJO_S + V3((.10 * k, .01 * k, .04)), YAW_J - 2.6, 1.0), 1.36 + .10 * k + .06 * ss(CF, T["fin"], t), 2.15 - .10 * k, 26.0


# (desde, cuánto tarda, plano)
PLANOS = [(GIRA[0], GIRA[1] - GIRA[0], P_JEFE)]


def blend(m, n, k):
    la, qa, _ = m.decompose(); lb, qb, _ = n.decompose()
    if qa.dot(qb) < 0: qb.negate()
    return Matrix.Translation(la.lerp(lb, k)) @ qa.slerp(qb, k).to_matrix().to_4x4()


# --- tu móvil, en los ejes de la cámara: ancho de la pantalla en píxeles, y dónde queda el borde de arriba del móvil
def encaje(t):
    a = (652 + 10 * u_("grito", "golpecito", t), 790, 552)
    cerca = 14 * u_("crono", "respuesta", t) - 14 * ss(T["colgar"] + .18, T["copia"], t) + 22 * ss(T["veinticinco"] - .04, T["veinticinco"] + .22, t) * (1 - ss(T["regla"], T["regla"] + .4, t))
    sube = 300 * ss(T["cuelgas"] + .06, T["colgar"] - .14, t) * (1 - ss(T["colgar"] + .18, T["copia"] + .02, t))      # sube para que el botón y el pulgar queden a la vista
    b = (900 + cerca, 171 - sube, 540)
    c = (742, 1352, 540)
    k, j = ss(T["acerca"], T["acerca"] + .40, t), ss(T["suena"], T["suena"] + .50, t)
    r = tuple(mezcla(x, y, k) for x, y in zip(a, b))
    return tuple(mezcla(x, y, j) for x, y in zip(r, c))


def respingo(t):
    """lo que se sacude el móvil con cada palmada: hacia abajo y a la derecha, que es de donde no viene el golpe. La segunda, más fuerte"""
    r = 0.0
    for a, k in ((T["golpecito"], .75), (T["vuelve"], 1.0)):
        if t >= a: r += k * math.exp(-(t - a) * 9.5) * math.sin((t - a) * 30)
    return r


@lru_cache(None)
def m_en_camara(t, golpes=True):
    w, arriba, px = encaje(t)
    z = zoom(t)
    d = FOCAL * z * PAN_W / w
    y = arriba + MOV_H / 2 * FOCAL * z / d
    vi = 1.0 - .5 * ss(T["crono"], T["crono"] + .3, t)
    tem = tiembla(t, 20, .0011 * vi)
    ladea = -5.6 * (1 - ss(T["acerca"], T["acerca"] + .40, t))     # al principio, ladeado: así su primera imagen no es la misma que la de whatsapp-madre
    rot = Euler((G(-1.0 + .8 * ruido(t, 31, .6) * vi), G(.9 * ruido(t, 32, .5) * vi), G(-1.2 + ladea + .9 * ruido(t, 33, .45) * vi))).to_matrix().to_4x4()
    m = Matrix.Translation(V3(((px - 540) / (FOCAL * z) * d, (960 - y) / (FOCAL * z) * d, -d)) + tem) @ rot
    if golpes:
        r = respingo(t)
        m = m @ Matrix.Translation((.0030 * r, -.0065 * r, -.0015 * r)) @ Matrix.Rotation(G(-5.0) * r, 4, "Z") @ Matrix.Rotation(G(2.5) * r, 4, "X")
    return m


@lru_cache(None)
def plano_(t):
    r = P_LLAMADA(t)
    for a, d, fn in PLANOS:
        if t <= a: continue
        n, k = fn(t), ss(a, a + d, t)
        r = (blend(r[0], n[0], k), mezcla(r[1], n[1], k), None if n[2] is None else (n[2], k), mezcla(r[3], n[3], k))
    return r


def zoom(t): return plano_(t)[1]


@lru_cache(None)
def m_camara(t):
    v = 1 - .4 * u_("crono", "respuesta", t)
    m = plano_(t)[0] @ (rx(G(.28 * ruido(t, 12, .5) * v)) @ ry(G(.30 * ruido(t, 11, .45) * v)) @ rz(G(.4 * ruido(t, 13, .35) * v))).to_matrix().to_4x4()
    return m


def foco(t):
    cerca = -m_en_camara(t).translation.z
    f = plano_(t)[2]
    return cerca if f is None else 1 / mezcla(1 / cerca, 1 / f[0], f[1])


def m_movil(t): return m_camara(t) @ m_en_camara(t)


def yema(t):
    """dónde está la yema del pulgar derecho, en el espacio del móvil"""
    p = REPOSO.lerp(EN_EL_AIRE, ss(T["cae"], T["cae"] + .3, t))
    # en la cuenta atrás va y viene sobre el botón sin llegar a tocar, y se para con «A la vez»
    k = ss(T["crono"] - .2, T["crono"] + .4, t) * (1 - ss(T["a_la_vez"] - .12, T["a_la_vez"] + .02, t))
    p = p + V3((-.0050 * math.sin(t * 4.1) - .002, .0042 * math.sin(t * 2.9 + .6) + .001, .0030 * math.sin(t * 5.3))) * k
    p = aprieta(p, COLGAR_, T["cuelgas"] + .10, T["colgar"], t)
    return aprieta(p, LLAMAR_, T["contesta"] + .05, T["llama"], t)


def aprieta(p, sitio, sale, toca, t):
    """de p a encima del botón, aprieta en `toca` y vuelve a su reposo"""
    if t <= sale: return p
    q = p.lerp(sitio + ENCIMA, ss(sale, toca - .13, t)).lerp(sitio, ss(toca - .13, toca, t))
    v = ss(toca + .11, toca + .50, t)
    return q.lerp(REPOSO, v) + V3((0, 0, .010)) * math.sin(math.pi * v)


def derecha(t): return agarre(yema(t)).en(m_movil(t))


IZQ_VE = (T["golpecito"] - .46, T["vuelve"] + .72)          # solo existe en ese rato


def izquierda(t):
    """entra por la izquierda, palmada, se levanta, palmada (y la cara vuelve a su sitio) y se va por donde ha venido"""
    g, v = T["golpecito"], T["vuelve"]
    alza = lambda a, b, c, alto: ss(a, b, t) * (1 - min(1, max(0, (t - b) / (c - b))) ** 2) * alto      # sube despacio y cae acelerando
    if t < g: fuera, giro = .052 * (1 - min(1, max(0, (t - g + .15) / .15)) ** 2), .34 * (1 - min(1, max(0, (t - g + .15) / .15)) ** 2)
    elif t < v: k = alza(g + .04, v - .17, v, 1.0); fuera, giro = .066 * k, .42 * k
    else: k = ss(v + .16, v + .40, t); fuera, giro = .030 * k, .22 * k
    p = palmada(fuera, giro)
    q = p.mezcla(IZQ_LEJOS, 1 - ss(IZQ_VE[0], g - .12, t)) if t < g else p.mezcla(IZQ_LEJOS, ss(v + .22, IZQ_VE[1], t))
    return q.en(m_camara(t) @ m_en_camara(t, False))         # el móvil se va del golpe; la mano, no


# ---------------------------------------------------------------- el jefe de verdad
JF = AC.jefe(M)
CJ = AC.Cuerpo(JF)
C_CANTO = ((-.20, -.34, .05), (-.20, -.36, .01), (-.24, -.38, -.02), (-.30, -.42, -.06))      # los cuatro dedos por delante del móvil
E_MANO = 1.16


def pulgar_j(lado, fin, hacia):
    """pulgar_ik de manos.py con los signos de actores.py (la yema en `fin`, espacio de la mano)"""
    g = pulgar_ik(lado, V3(fin), V3(hacia))
    return (g[0], lado * g[1], g[2], -lado * g[3])


MIRA_TI = math.atan2(-(OJO_S - JX).x, (OJO_S - JX).y)
TAZA_PECHO = (-.302, .255, 1.325)


def j_cuerpo(rz_=MIRA_TI, x=JX.x, y=JX.y, taza=TAZA_PECHO, **k):
    """de pie, con el café en la izquierda. La derecha la pone su móvil (ver mano_del_movil)"""
    q = base(x, y, rz_, **{**dict(h=.902, hy=0, lean=.02, tw=-.02, pi=(-.120, .02, .088), pd=(.125, -.02, .088), gp=.20), **k})
    q["mi"], q["oi"], q["ci"], q["gi"], q["poi"] = taza, (.55, .83, .10, -.83, .55, .05, 1), C_ASA, pulgar_j(-1, (.050, .072, -.016), (.6, 0, .5)), (-.8, -.35, -.7)
    return q


vivo = lambda t, a=.003: a * math.sin(t * 2.4)


def j_cafe(t):
    """haciéndose un café, de perfil a ti: lo que se ve es una mancha azul con flores. Se mueve un poco, para que no sea un mueble"""
    k = .5 + .5 * math.sin(t * .9)
    return j_cuerpo(math.pi + .62 + .05 * math.sin(t * .7), JX.x + .02, JX.y, taza=(-.24, .30, 1.20 + .03 * k), h=.880 + vivo(t, .004), lean=.20 + .05 * k, cp=.30 + .06 * k, cy=.10 + .08 * math.sin(t * .8))


def j_mira(t):
    """se ha girado: el móvil le suena en la mano, y lo mira con la cabeza echada atrás"""
    v = math.sin((t - T["suena"]) * 60) * .0012              # vibra
    return j_cuerpo(h=.902 + vivo(t) + v, lean=.05, cp=.20, cy=-.16, cr=-.05, tw=-.06)


def j_oreja(t):
    """hablando, con el móvil del revés en la oreja"""
    return j_cuerpo(h=.902 + vivo(t), lean=.02 + .012 * math.sin(t * 3.1), cp=-.02 + .03 * math.sin(t * 2.7), cy=.02, cr=-.10, tw=.02)


def j_yo(t):
    """¿yo?: se señala con la taza, sube los hombros"""
    return j_cuerpo(taza=(-.175, .300, 1.365), h=.910 + vivo(t), lean=-.05, cp=-.08, cy=.03, cr=.10, tw=.03, sub=.018)


def j_busca(t):
    """¡si no sé…!: se ríe, dice que no y mira el móvil por detrás, cada vez más cerca"""
    a = t - T["busca"]
    rie = .010 * abs(math.sin(a * 11)) * math.exp(-a * .8)
    k = ss(T["busca"] + .35, T["linterna"] - .10, t)
    return j_cuerpo(h=.902 + rie, lean=.06 + .03 * k, cp=.03 - .02 * k, cy=-.24 + .10 * math.sin(a * 9) * math.exp(-a * 1.6), cr=-.03 - .10 * math.sin(a * 3.2), tw=-.08)


def j_linterna(t):
    """ha buscado la cámara por detrás y se le ha encendido la linterna en el ojo: la cabeza, un poco hacia el móvil y echada atrás por el fogonazo"""
    a = t - T["linterna"]
    susto = math.exp(-a * 7) * math.sin(min(a, .35) * 9) if a > 0 else 0.0
    b = ss(T["n7_si"] - .12, T["n7_si"] + .16, t) - .7 * ss(T["n7_si"] + .45, T["n7_si"] + .85, t)      # «este sí»: te brinda con el café
    q = j_cuerpo(taza=tuple(V3(TAZA_PECHO) + V3((.018, .035, .075)) * b), h=.902 + vivo(t) + .012 * susto, lean=-.03 - .10 * susto, cp=-.05 - .16 * susto + .03 * b, cy=-.17 + .05 * math.sin(max(0, a - .45) * 2.2) * ss(.45, 1.0, a), cr=-.07 - .05 * b)
    return q


def j_pose(t):
    s, c, y, b, l = T["suena"], T["coge"], T["yo"], T["busca"], T["linterna"]
    q = cadena(t, j_cafe, (s + .10, s + .72, j_mira, .05), (c - .05, c + .38, j_oreja), (y - .22, y + .06, j_yo, .10), (b - .30, b - .02, j_oreja), (b, b + .38, j_busca), (l - .06, l + .10, j_linterna))
    return mano_del_movil(q, t)


# su móvil, en los ejes de su postura: (desde, hasta, centro, hacia dónde mira la pantalla, por dónde se arquea). SIEMPRE del revés: el borde de arriba, abajo.
# La pantalla mira hacia ti y la linterna hacia él. El último es el de la imagen aprobada
MJ_0 = ((.27, .30, 1.14), (.10, .98, .12))
MJ_PASOS = [
    (T["suena"] + .08, T["suena"] + .66, (.185, .330, 1.475), (.16, .98, .10), (.05, .03, 0)),
    (T["coge"] - .02, T["coge"] + .40, (.190, .062, 1.655), (.80, .60, .02), (.10, .05, 0)),
    (T["busca"], T["busca"] + .42, (.225, .330, 1.600), (.22, .97, .10), (.05, .05, 0)),
    (T["linterna"] - .46, T["linterna"] - .06, (.272, .262, 1.690), (.50, .86, -.02), (0, .02, 0)),
]


def mj_ejes(t):
    c, n = V3(MJ_0[0]), V3(MJ_0[1]).normalized()
    for a, b, c1, n1, arco in MJ_PASOS:
        if t <= a: break
        k = ss(a, b, t)
        c, n = c.lerp(V3(c1), k) + V3(arco) * math.sin(math.pi * k), n.lerp(V3(n1).normalized(), k).normalized()
    a = t - T["busca"] - .30                                 # le da vueltas buscando dónde está la cámara
    if a > 0:
        k = ss(0, .2, a) * (1 - ss(T["linterna"] - .42, T["linterna"] - .10, t))
        n = Matrix.Rotation(.42 * k * math.sin(a * 8.5), 3, "Z") @ Matrix.Rotation(.20 * k * math.sin(a * 6.1 + 1), 3, "X") @ n; c = c + V3((.012 * math.sin(a * 8.5), 0, .012 * math.sin(a * 6.1))) * k
    if T["suena"] <= t < T["conecta"]: c = c + V3((.0016 * math.sin(t * 171), 0, .0012 * math.sin(t * 143)))      # vibra
    return c, n


def m_mj(q, t):
    c, n = mj_ejes(t)
    y = V3((.02, 0, -1)); y = (y - n * y.dot(n)).normalized()
    m = Matrix((y.cross(n), y, n)).transposed().to_4x4()
    return m_base(q) @ Matrix.Translation(c + tiembla(t, 47, .002)) @ m


def mano_del_movil(q, t):
    """la derecha va siempre agarrada a su móvil por el canto de fuera: dedos por delante de la pantalla, pulgar por detrás"""
    m = m_mj(q, t); R3 = m.to_3x3(); b3 = m_base(q).to_3x3().inverted()
    qm = (R3 @ ejes((-.84, -.50, -.10), (0, 0, 1)).to_matrix()).to_quaternion()
    toca = m @ V3((MJ_W / 2 - .070, -.062, MJ_G / 2 + .012))
    w = toca - qm @ (punta(1, 1, C_CANTO[1]) * E_MANO)
    q["md"] = a_base(q, w); q["od"] = (*(b3 @ (qm @ V3((0, 1, 0)))), *(b3 @ (qm @ V3((0, 0, 1)))), 1)
    if RAPIDO:
        d = (CJ.fk({**q, "pod": (.7, -.6, -1.3)})["mano_der"].translation - w).length
        if d > .002: print(f"AVISO: al jefe no le llega la mano al móvil en {t:.2f}: {d:.3f} m", flush=True)
    q["cd"], q["gd"], q["pod"] = C_CANTO, pulgar_j(1, punta(1, 1, C_CANTO[1]) + V3((-.012, -.028, -.036)), (-.5, 0, -.6)), (.7, -.6, -1.3)
    return q


SONRIE = dict(sonrisa=.55, a=.55)
C_CAFE = cara(parp=.25, boca=dict(sonrisa=.6))
C_MIRA = cara(parp=.10, ojo_z=1.04, mir_x=-.006, mir_z=-.008, ceja_d=-.004, ceja_i=.016, ceja_rd=6, ceja_ri=-4, boca=dict(sonrisa=.25))
C_HABLA = cara(parp=.02, ojo_z=1.06, iris=.95, ceja_d=.012, ceja_i=.012, ceja_rd=-6, ceja_ri=-6, boca=dict(sonrisa=.35))
C_YO = cara(parp=0, parpi=0, ojo_z=1.16, iris=.86, ceja_d=.026, ceja_i=.026, ceja_rd=-8, ceja_ri=-8, boca=dict(sonrisa=.25))
C_BUSCA = cara(parp=.22, parpi=.18, mir_x=-.012, mir_z=-.004, ceja_d=-.010, ceja_i=.010, ceja_rd=8, ceja_ri=2, boca=dict(sonrisa=.7))
# un ojo apretado (el de la linterna, i = 0: su derecho) lo pone guino(); el otro, como un plato
C_LUZ = cara(parp=.0, parpi=.0, ojo_z=1.10, iris=.92, brillo=1.3, ceja_d=-.016, ceja_i=.024, ceja_rd=.16, ceja_ri=.16, boca=SONRIE, mir_x=-.006)
C_BRINDA = cara(**{**C_LUZ, "mir_x": .004, "ceja_i": .030, "boca": dict(sonrisa=.85, a=.35)})


def j_cara(t):
    s, c, y, b, l, n = T["suena"], T["coge"], T["yo"], T["busca"], T["linterna"], T["n7_si"]
    return cadena_c(t, C_CAFE, (s + .10, s + .45, C_MIRA), (c + .10, c + .34, C_HABLA), (y - .15, y, C_YO), (b - .12, b + .12, C_HABLA), (b + .30, b + .50, C_BUSCA), (l, l + .08, C_LUZ), (n - .10, n + .10, C_BRINDA))


PARPADEOS = (T["suena"] + .62, T["coge"] + .30, T["yo"] - .20, T["busca"] + .10)


def guino(t): return ss(T["linterna"] + .05, T["linterna"] + .15, t) * (.86 + .06 * math.sin(t * 9))


def monta_jefe():
    PJ = movil_jefe(M, pantalla("mj_pant", "movil_jefe", *rango("movil_jefe"), fuerza=1.5, brillo=.25, saturacion=1.3))
    TZ = O.taza(M, 0, 0, 0, "coral", 0, nombre="jefe_taza"); TZ.scale = (1.25,) * 3
    H = haz(M)
    CJ.anima(lru_cache(None)(j_pose), j_cara, voz=visemas("j2a") + visemas("j2b"), parpadeos=PARPADEOS, extra=lambda q, r, t: [(PJ["raiz"], m_mj(q, t))])

    # el café, en la mano izquierda
    def m_taza(t):
        h = CJ.fk(j_pose(t))["mano_izq"]
        return Matrix.Translation(h @ (V3((.004, .100, -.045)) * E_MANO)) @ Matrix.Rotation(j_pose(t)["rz"] + 2.75, 4, "Z") @ Matrix.Translation((-.066 * 1.25, 0, -.046 * 1.25))
    TZ.matrix_local = Matrix.Identity(4); clava(TZ, m_taza); curva(TZ, "scale", [(1.25,) * 3 for t in TT])

    # el haz: de la linterna al ojo derecho
    prende = lambda t: ss(T["linterna"] - .02, T["linterna"] + .03, t)
    ojo = lambda t: CJ.fk(j_pose(t))["cabeza"] @ V3((-JF["ox"], -.126, .172))
    fo = lambda t: m_mj(j_pose(t), t) @ (LINTERNA + V3((0, 0, -.006)))

    def m_haz(t):
        a, b = fo(t), ojo(t)
        return Matrix.LocRotScale(a, (b - a).to_track_quat("Y", "Z"), None)
    clava(H["raiz"], m_haz)
    curva(H["raiz"], "scale", [(1, (ojo(t) - fo(t)).length * 1.02, 1) for t in TT])
    curva(H["mat"].node_tree, 'nodes["fuerza"].inputs[1].default_value', [3.8 * prende(t) for t in TT])
    fuerza(PJ["led"], lambda t: 60 * prende(t))
    L = luz("L_linterna", "SPOT", (0, 0, 0), 1, "#FFF3CF", (0, 0, 0), spot_size=G(52), spot_blend=.55, shadow_soft_size=.006)
    clava(L, lambda t: Matrix.Translation(fo(t)) @ (ojo(t) - fo(t)).to_track_quat("-Z", "Y").to_matrix().to_4x4())
    curva(L.data, "energy", [13.0 * prende(t) for t in TT])
    # el párpado apretado: solo el del lado de la linterna
    def parpado(t, k, tope, cierra):                       # hasta la linterna, el párpado de siempre (parpadea con los dos ojos); desde ahí, apretado
        v, g = j_cara(t), ss(T["linterna"], T["linterna"] + .08, t)
        par = max([0.0] + [1 - abs(t - c) / .075 for c in PARPADEOS if abs(t - c) < .075])
        z = v[k] + (max(cierra, v[k]) - v[k]) * par
        a, b = (v["ojo_x"], min(1, max(.02, z * 10)), max(.01, z * v["ojo_z"])), (1.04, 1.15, max(.02 if k == "parpi" else .04, tope * guino(t)))
        return tuple(x + (y - x) * g for x, y in zip(a, b))
    for k, tope, cierra in (("parp", 1.0, 1.0), ("parpi", .42, .3)):
        curva(JF[k][0], "scale", [parpado(t, k, tope, cierra) for t in TT])
    # al parpadear, la raya de las pestañas: sin ella, con los dos párpados echados, se queda un momento sin ojos
    cierra_ = lambda t: max([0.0] + [1 - abs(t - c) / .075 for c in PARPADEOS if abs(t - c) < .075])
    for sg in (-1, 1):
        o = caja("jefe_pest", (.060, .004, .0075), (sg * JF["ox"], -.1368, .178 - .4 * JF["mo"]), mat("jefe_arruga", "#120503", .9), JF["cabeza"], bisel=.002)
        piezas.escalones(o, "hide_render", [(t, 0.0 if cierra_(t) > .62 else 1.0) for t in TT])       # a escalones: en línea recta asomaba un fotograma antes
    # y la arruga de apretarlo, en «>»: sin ella parece que le falta el ojo
    ar = vacio("jefe_arruga", (-JF["ox"], -.1368, .176), JF["cabeza"])
    for sg in (1, -1): caja("jefe_arr", (.052, .005, .0115), (-.002, 0, sg * .0075), mat("jefe_arruga", "#120503", .9), ar, (0, sg * G(18), 0), bisel=.002)
    for o in ar.children_recursive: curva(o, "hide_render", [0.0 if guino(t) > .5 else 1.0 for t in TT])
    curva(H["raiz"], "hide_render", [0.0 if t >= T["linterna"] - .03 else 1.0 for t in TT])
    return PJ, TZ, H


# ---------------------------------------------------------------- luz
def area(n, p, h, col, e, size=.6, sombra=False, spec=.25, **k):
    o = luz(n, "AREA", p, 1, col, tuple(mira(p, h).to_euler()), size=size, sombra=sombra, **k)
    o.data.specular_factor = spec
    curva(o.data, "energy", [max(0.0, e(t)) for t in TT])
    return o


def luces_escena():
    luces(M, "manana", aire=0)
    area("L_cafe", (1.7, 1.25, 2.45), (3.35, .15, 1.15), "#FFEBD2", lambda t: 24, .9, sombra=True)
    area("L_jefe", (.75, -.75, 2.35), (JX.x, JX.y, 1.45), "#FFE9CF", lambda t: 30, .9, sombra=True)      # cálida de frente
    area("L_jefe_r", (3.15, 1.15, 2.45), (JX.x, JX.y, 1.55), "#FFE0B0", lambda t: 26, .6)                 # y un filo por detrás
    # un charco de luz en la pared verde, para que no sea un plano muerto
    area("L_pared", (3.3, -.6, 2.75), (4.9, -.5, 1.7), "#CFEFE6", lambda t: 30, 1.2)


def luces_movil(MV):
    """lo que echa la pantalla en los dedos, y un poco de luz tuya para que la mano no se quede negra"""
    a = luz("L_mov", "AREA", (0, .010, FR_MOV + .014), 0, "#DCEBFF", (math.pi, 0, 0), MV, shape="RECTANGLE", size=.066, size_y=.12)
    curva(a.data, "energy", [.10 * (1 - .6 * ss(T["hongkong"] - .24, T["hongkong"] - .1, t)) for t in TT])
    b = luz("L_mano", "AREA", (-.20, .22, .30), 0, "#FFE9D2", tuple(mira((-.20, .22, .30), (.03, -.06, 0)).to_euler()), MV, size=.16)
    b.data.specular_factor = .3
    curva(b.data, "energy", [.62 for t in TT])


# ---------------------------------------------------------------- montaje
def rango(carpeta):
    """de qué a qué fotograma hay pantallas en esa carpeta (las sueltas de las pruebas valen)"""
    l = sorted(int(n[1:6]) for n in os.listdir(os.path.join(PANT, carpeta)) if n.endswith(".jpg"))
    return l[0], l[-1]


def hay_pantallas():
    """las secuencias saltan huecos: en las pruebas solo están los fotogramas que se piden"""
    f = [x for x in _pide if not os.path.exists(os.path.join(PANT, "movil", f"f{x:05d}.jpg"))]
    if f: print("AVISO: faltan pantallas/movil de", f[:8], "(pantallas.sh)", flush=True)


def monta_camara():
    c = camara(fov_v=62, foco=.6, f=2.8)
    clava(c, m_camara)
    curva(c.data, "lens", [c.data.lens * zoom(t) for t in TT])
    curva(c.data, "dof.focus_distance", [foco(t) for t in TT])
    curva(c.data, "dof.aperture_fstop", [plano_(t)[3] for t in TT])
    return c


hay_pantallas()
R = escenario()
CAM = monta_camara()
MV = tu_movil(M, pantalla("mov_pant", "movil", *rango("movil"), fuerza=1.25, brillo=.30, saturacion=1.18))
clava(MV, m_movil)
MD = monta_mano("MD", 1, M["piel"], M["camisa"], derecha)
MI = monta_mano("MI", -1, M["piel"], M["camisa"], izquierda)
solo(MI["raiz"], IZQ_VE)
for n in ("MD_manga", "MI_manga"):                          # antebrazo más largo: que nunca se vea dónde acaba
    me = D_[n].data
    y0 = min(v.co.y for v in me.vertices)
    for v in me.vertices:
        if v.co.y < y0 + .05: v.co.y -= .16
PJ, TZ, HZ = monta_jefe()
luces_escena(); luces_movil(MV)
prepara_render(exposicion=.32, bloom=.35, umbral=1.0, dispersion=.003)
S.frame_end = FFIN


def _borroso(sc, *_):
    """mientras tu mano izquierda pasa por delante, el desenfoque fino (mueve la lente en cada muestra): con el normal salían puntitos en su borde. Tarda lo mismo"""
    sc.eevee.use_bokeh_jittered = IZQ_VE[0] - .05 <= sc.frame_current / FPS <= IZQ_VE[1] + .05


bpy.app.handlers.frame_change_pre.append(_borroso)
TODOS = list(range(0, FR("congela") + 1))


def mide(frames):
    """dónde cae cada cosa, en píxeles del vídeo"""
    from bpy_extras.object_utils import world_to_camera_view as wv
    for f in frames:
        S.frame_set(f)
        for n, obs in (("pantalla", [D_["mov_pantalla"]]), ("cabeza jefe", JF["cabeza"].children_recursive), ("móvil jefe", PJ["raiz"].children_recursive), ("café", TZ.children_recursive), ("cafetera", D_["cafetera"].children_recursive), ("pulgar", [D_["MD_ta"], D_["MD_tb"]])):
            ps = [wv(S, CAM, o.matrix_world @ V3(c)) for o in obs if o.type == "MESH" for c in o.bound_box]
            ps = [p for p in ps if p.z > .03]
            if ps: print(f"MIDE f{f} {n}: x {min(p.x for p in ps) * 1080:.0f}..{max(p.x for p in ps) * 1080:.0f}  y {(1 - max(p.y for p in ps)) * 1920:.0f}..{(1 - min(p.y for p in ps)) * 1920:.0f}", flush=True)


def quien(f, px, py):
    """QUIEN=975,185,570: qué objeto hay en ese píxel"""
    S.frame_set(f); m = CAM.matrix_world; d = V3((px - 540, 960 - py, -FOCAL * zoom(f / FPS)))
    ok, p, _, _, o, _ = S.ray_cast(bpy.context.evaluated_depsgraph_get(), m.translation, (m.to_3x3() @ d).normalized())
    print("QUIEN", f, px, py, o and o.name, p, flush=True)


if os.environ.get("QUIEN"): quien(*map(int, os.environ["QUIEN"].split(",")))
elif os.environ.get("MIDE"): mide(lista_frames(TODOS))
else: renderiza("oficina", TODOS)
