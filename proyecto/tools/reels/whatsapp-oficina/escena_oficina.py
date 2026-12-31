"""La oficina de noche, a las 23:41, del reel whatsapp-oficina: planos 1 (0 → corte_cama, por encima del hombro) y 3 (corte_jose → corte_cama2, de lado).

Render:  <serie-pov-it>/nuevos/blender-turno.sh -b --factory-startup -P escena_oficina.py -- [frames]     (ver comun.py: ANCHO, MUESTRAS, SALIDA, PNG)
Extra:   MIDE=1  escribe dónde caen el monitor, la capucha y las manos en píxeles de 1080×1920, sin renderizar.
Sale de delete-sin-where: oficina_actual.py (sala, muebles y luz; aquí con el estado nuevo «noche»), jose.py y personajes.py (cuerpo y cara).
Lo nuevo: tu mesa recogida, con un solo monitor grande y centrado, las llaves de la oficina, José escribiendo con la capucha puesta y sin cascos.

HECHO: la escena entera y el plano 1.  FALTA para animar: camara_3 y j_brazos (el plano 3, con José de tres cuartos), que ya tienen su hueco abajo.
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
sys.dont_write_bytecode = True
import comun
comun.nueva()
import oficina_actual as O
from oficina_actual import *
from personajes import *
import jose as JO

S = bpy.context.scene
D_ = bpy.data.objects
C1, C3, C4 = T["corte_cama"], T["corte_jose"], T["corte_cama2"]
en_3 = lambda t: C3 - 1e-4 <= t < C4 - 1e-4
EN = lambda t: t < C1 - 1e-4 or en_3(t)                       # segundos en los que esta escena se ve
hora = lambda t: 23 * 3600 + 41 * 60 + t

# ---------------------------------------------------------------- tu mesa, de noche
MN_W, MN_H, MN_C, MN_INCL, MN_GIRO = .720, .405, V3((.06, .86, 1.275)), 13.0, 9.0      # monitor de 32 pulgadas, en alto, echado hacia atrás y girado hacia la cámara
SILLA = (-.175, -.12, -.14)                                   # x, y, giro: José, a la izquierda del todo, para no tapar los mensajes
TECL = (.02, .50)                                            # el teclado
# Plano 3: para que quepan a la vez la pantalla y su cara, el monitor se gira hacia la cámara y la silla se corre. Entre medias hay un corte: no se nota.
P1_ = dict(mon=(*MN_C, MN_GIRO, MN_INCL), sil=SILLA, tec=(*TECL, 0.0), llav=(.47, .42, -.35), taza=(.56, .66, .4), rat=(TECL[0] + .32, TECL[1] - .01, 0.0))
P3_ = dict(mon=(.20, .82, 1.25, 58.0, 5.0), sil=(-.42, .02, -.42), tec=(-.17, .46, -.42), llav=(.47, .545, 1.50), taza=(.375, .47, 2.2), rat=(.12, .38, -.42), ojo=(2.25, .42, 1.50), mira=(.0, .60, 1.035), fov=56)
EXPLORA = json.loads(os.environ.get("EXPLORA", "[]"))         # para buscar el encuadre: una colocación distinta en cada fotograma del plano 3
puesto = lambda t: P1_ if not (C3 - 1e-4 <= t < C4 - 1e-4) else {**P3_, **EXPLORA[(round(t * FPS) - FR("corte_jose")) % len(EXPLORA)]} if EXPLORA else P3_
m_mon_ = lambda c: Matrix.Translation(c[:3]) @ Matrix.Rotation(G(c[3]), 4, "Z") @ Matrix.Rotation(-G(c[4]), 4, "X")
m_plano = lambda c, z=0.0: Matrix.Translation((c[0], c[1], z)) @ Matrix.Rotation(c[2], 4, "Z")
MN_M = m_mon_(P1_["mon"])


def m_etiqueta(t):
    """la etiqueta, plana en la mesa; en el plano 3, apoyada en la taza y de cara a la cámara, para que se lea"""
    return Matrix.Translation((-.052, -.014, .0035)) @ Matrix.Rotation(.10, 4, "Z") @ Matrix.Rotation(G(52) if en_3(t) else 0, 4, "X")


def llavero(M, x, y, rot):
    """Las llaves de la oficina con su etiqueta: se ve que hoy cierra él."""
    r = vacio("llavero", (x, y, MESA), rot=(0, 0, rot))
    for i, a in enumerate((.35, -.15, -.7)):
        k = vacio(f"llave{i}", (0, 0, .004 + i * .003), r, (0, 0, a))
        cajas(f"llave_c{i}", [((.026, .024, .003), (.034, 0, 0)), ((.046, .008, .003), (.066, 0, 0)), ((.004, .007, .003), (.074, -.006, 0)), ((.004, .007, .003), (.083, -.006, 0))], M["inox"] if i != 1 else M["mostaza"], k, bisel=.0008)
    cilindro("llave_aro", .015, .003, (.010, 0, .006), M["inox2"], r, lados=16)
    e = vacio("llave_e", padre=r); clava(e, m_etiqueta)
    caja("llave_et", (.094, .040, .005), (0, .020, 0), M["mostaza"], e, bisel=.002)
    texto("llave_t", "OFICINA", .019, (0, .020, .0029), M["negro"], e, (0, 0, 0))
    curva(r, "scale", [(1.7,) * 3 if en_3(t) else (1,) * 3 for t in TT])
    return r


def tu_mesa(M, m_pant):
    R = {}
    pon("tu_mesa", junta("tu_mesa", O._mesa(M)))
    caja("tu_tapete", (.92, .36, .0024), (.06, .49, MESA + .0014), M["tapete"], bisel=.0008)
    r = R["monitor"] = vacio("tu_monitor"); r.matrix_local = MN_M
    monitor(M, r, MN_W, MN_H)
    pie = O._pie_monitor(M, 0, 0, MN_C.z, 0, "grafito")[0].parent; pie.name = "tu_pie"
    clava(r, lambda t: m_mon_(puesto(t)["mon"])); clava(pie, lambda t: m_plano((*puesto(t)["mon"][:2], G(puesto(t)["mon"][3]))))
    R["pant"] = pantalla_plana("tu_monitor_p", MN_W, MN_H, m_pant, Matrix(), r)
    te = O._teclado(M, 0, 0, w=.44, m1="negro2", m2="gris2")
    clava(pon("tu_teclado", junta("tu_teclado", te)), lambda t: m_plano(puesto(t)["tec"]))
    clava(pon("tu_raton", junta("tu_raton", O._raton(M, 0, 0))), lambda t: m_plano(puesto(t)["rat"]))
    R["taza"] = taza(M, .56, .66, m="petroleo", rot=.4, nombre="tu_taza"); clava(R["taza"], lambda t: m_plano(puesto(t)["taza"], MESA))
    p = pon("tu_planta", planta(M, 2), (.70, .98, MESA), (0, 0, .4)); p.scale = (1.45,) * 3
    R["llaves"] = llavero(M, .47, .42, -.35); clava(R["llaves"], lambda t: m_plano(puesto(t)["llav"], MESA))
    solo(D_["llave_t"], (C3, C4))                             # la palabra, solo en el plano 3: en la primera pantalla ya hay 14 palabras
    R["silla"] = pon("tu_silla", silla_malla(M))
    for o in (caja("tc_c", (.40, .50, .50), (1.150, .30, .30), M["cajon"], bisel=.008), caja("tc_co", (.40, .50, .040), (1.150, .30, .5705), M["fieltro1"], bisel=.014, seg=3)):
        solo(o, (-1, C1))                                     # la cajonera: en el plano 3 solo sería un bulto turquesa delante de la cámara
    return R


# ---------------------------------------------------------------- José
def _teclea(t, sem, ritmo=1.0):
    """escribiendo: los dedos van solos, y se paran entre rachas"""
    n = lambda s, f=1.0: ruido(t + sem, s, f)
    ac = max(.35, ss(-.28, .05, n(3, .45))) * ritmo
    cs = lambda lado: tuple((-.26 - .24 * ac * max(0, math.sin(t * 15 + i * 1.9 + lado)), -.46, (.05, .015, -.02, -.055)[i]) for i in range(4))
    return dict(lean=.13 + .012 * n(1, .4), tw=.05 * n(2, .3), cp=.10 + .03 * n(4, .5), cy=.09 * n(5, .35), ci=cs(-1), cd=cs(1))


C_INDICE = ((-.10, -.16, .02), (-1.30, -1.42, .0), (-1.34, -1.44, -.02), (-1.36, -1.42, -.04))       # señala con el índice; el resto, cerrados
_dirs = lambda q, y, z: (*d_base(q, y), *d_base(q, z), 1)


def j_teclea(t):
    """encorvado sobre tu teclado, mirando el monitor"""
    c, tres = puesto(t), en_3(t)
    para = ss(T["intro"] - .30, T["intro"] - .05, t) * (t < C1) if not tres else ss(T["piensa"] - .10, T["piensa"], t)
    q = base(*c["sil"], **_teclea(t, 3.0, 1 - para))
    q.update(h=.480, hy=.05, lean=q["lean"] + (.10 if tres else .24))
    q = mira_a(q, V3(c["mon"][:3]) + (V3((.42, -.10, -.02)) if tres else V3((.10, 0, -.05))), reparto=.25)
    # el Intro, con ganas: la derecha sube, cae de golpe en T.intro y se queda un momento; luego las dos, en el aire, pensando la siguiente
    sube = 0 if tres else .105 * ss(T["intro"] - .30, T["intro"] - .09, t) * (1 - ss(T["intro"] - .075, T["intro"], t))
    aire = 0 if tres else ss(T["intro"] + .16, T["intro"] + .42, t)
    m = m_plano(c["tec"]); g3 = m.to_3x3()
    for k, x in (("mi", -.105), ("md", .125)):
        d = 0 if k == "mi" else .075 * ss(T["intro"] - .30, T["intro"] - .12, t) * (1 - ss(T["intro"] + .16, T["intro"] + .42, t)) * (not tres)       # el Intro está a la derecha del todo
        z = .812 + (sube if k == "md" else 0) + (.075 + .010 * math.sin(t * 5 + x * 20)) * aire
        q[k] = a_base(q, m @ V3((x + d + (.03 if k == "md" else -.03) * aire, -.125 - (.0 if k == "mi" else .010) - .035 * aire, z)))
    inc = 0 if tres else -.55 * ss(T["intro"] - .30, T["intro"] - .09, t) * (1 - ss(T["intro"] - .075, T["intro"], t))
    q["oi"], q["od"] = _dirs(q, g3 @ V3((.16, 1, -.10 + .25 * aire)), g3 @ V3((0, .16, 1))), _dirs(q, g3 @ V3((-.16, 1, -.10 - inc + .25 * aire)), g3 @ V3((0, .16 + inc, 1)))
    q["poi"], q["pod"] = (-.75, -.45, -.25), (.75, -.45, -.25)
    if not tres:
        i = ss(T["intro"] - .30, T["intro"] - .12, t) * (1 - ss(T["intro"] + .16, T["intro"] + .40, t))
        q["cd"] = tuple(tuple(mezcla(a, b, i) for a, b in zip(u, v)) for u, v in zip(q["cd"], ((-.30, -.40, .02), (-.95, -1.0, 0), (-1.0, -1.1, -.02), (-1.0, -1.1, -.04))))
        q["cp"] -= .07 * aire
        q["lean"] += .05 * golpe(t, T["intro"], .03, .12)
    return q


def j_piensa(t):
    """el dedo en la barbilla, mirando al techo: ¿cómo se dice?"""
    c = puesto(t); u = t - T["piensa"]
    q = base(*c["sil"], lean=.02 + .01 * math.sin(t * 2.1), h=.485, hy=.03)
    q = mira_a(q, (1.55 + .25 * math.sin(u * 1.9), 1.15, 2.75), reparto=.30)
    q["cr"] = .10 + .05 * math.sin(u * 1.9)
    m = m_plano(c["tec"]); g3 = m.to_3x3()
    q["mi"], q["oi"] = a_base(q, m @ V3((-.105, -.140, .815))), _dirs(q, g3 @ V3((.16, 1, -.06)), g3 @ V3((0, .16, 1)))
    toc = .012 * max(0, math.sin(u * 2 * math.pi * 2.2))      # golpecitos en la barbilla
    H = m_cabeza(q); h3 = H.to_3x3()
    q["md"], q["od"] = a_base(q, H @ V3((.085, .205 + toc, -.125))), _dirs(q, h3 @ V3((-.36, -.20, 1)), h3 @ V3((.45, .85, .25)))
    q.update(cd=C_INDICE, gd=(-.2, .30, -.2, -.2), ci=C_FLOJA, poi=(-.75, -.45, -.25), pod=(.55, -.35, -.80))
    return q


def j_poe(t):
    """¡la tiene! Se echa encima del teclado y la escribe con un dedo. En `fuera` se queda con el dedo en el aire"""
    c = puesto(t)
    q = base(*c["sil"], lean=.24, h=.480, hy=.05)
    mudo = ss(T["fuera"], T["fuera"] + .12, t)
    q = mira_a(q, V3(c["mon"][:3]) + V3((.42, -.10, -.05)), reparto=.25)
    q["lean"] -= .10 * mudo; q["cp"] -= .06 * mudo
    m = m_plano(c["tec"]); g3 = m.to_3x3()
    q["mi"], q["oi"] = a_base(q, m @ V3((-.120, -.150, .822))), _dirs(q, g3 @ V3((.16, 1, -.06)), g3 @ V3((0, .16, 1)))
    ls = [x for x in TECLEO3 if x > T["poe"] - .02]
    pica = max([0] + [1 - abs(t - x) / .075 for x in ls if abs(t - x) < .075])
    j = sum(ss(x - .10, x - .02, t) for x in ls[1:])          # p · o · e: un poco más allá cada vez
    q["md"] = a_base(q, m @ V3((.115 - .045 * j + .02 * mudo, -.120 + .012 * j, .895 - .052 * pica + .030 * mudo)))
    q["od"] = _dirs(q, g3 @ V3((-.14, 1, -.62 + .30 * mudo)), g3 @ V3((0, .62 - .30 * mudo, 1)))
    q.update(cd=C_INDICE, gd=(-.2, .30, -.2, -.2), ci=C_FLOJA, poi=(-.75, -.45, -.25), pod=(.75, -.45, -.10))
    return q


VOZJ = [(c, h * 1.08, *(("a", 1.25) if c < T["j1_s"] + .5 else (k, f * 1.55))) for c, h, k, f in visemas("j1")]      # grita desde lejos: la boca se abre más de lo normal; el «¡Eh!», redonda, que con la «e» parecía que sonreía
P_J = {p["w"]: p["s"] for p in PALABRAS if p["toma"] == "j1"}
_en = lambda w: next(v for k, v in P_J.items() if w in k)


def j_brazos(t):
    """gira la silla hacia ti y abre los brazos: ¡que me faltaba el poema!"""
    c = puesto(t)
    q = base(c["sil"][0] - .06, c["sil"][1] - .05, -1.30, lean=-.02, h=.500, hy=.0)
    q = mira_a(q, V3(c["ojo"]) + V3((0, 0, -.06)), reparto=.25)
    k = lambda a: golpe(t, a, .09, .30)                       # los brazos, en cada golpe de voz
    e = 1.0 * k(T["j1_s"] + .08) + .75 * k(_en("Que")) + .55 * k(_en("faltaba")) + 1.0 * k(_en("poema"))
    q["cp"] -= .05 * e; q["cr"] = .07 * math.sin((t - T["j1_s"]) * 6.0); q["sub"] = .030 * min(1, e); q["lean"] += .06 * e
    # las manos, a los lados de la cabeza y con las palmas hacia ti: abiertas hacia fuera, una se salía del plano y la otra se perdía detrás del monitor
    q.update(mi=(-.315 - .025 * e, .200, 1.130 + .085 * e), md=(.315 + .025 * e, .200, 1.130 + .085 * e), oi=(-.30, .25, .92, .0, -.96, .26, 1), od=(.30, .25, .92, .0, -.96, .26, 1),
             ci=C_ABIERTA, cd=C_ABIERTA, gi=(.1, .1, 0, 0), gd=(.1, .1, 0, 0), poi=(-.55, -.6, -.6), pod=(.55, -.6, -.6))
    return q


TECLEO3 = comun._J["tecleo"][1]["letras"]
_GIRA = T["j1_s"] - .12


def pose_jose(t):
    if not en_3(t): return j_teclea(t)
    return cadena(t, j_teclea, (T["piensa"] - .02, T["piensa"] + .34, j_piensa, .05), (T["poe"] - .22, T["poe"] + .02, j_poe), (_GIRA, _GIRA + .46, j_brazos, .06))


def cara_jose(t):
    if not en_3(t): return cara(sonrisa=.8, parp=.10, ceja_i=.008)
    p = ss(T["piensa"], T["piensa"] + .15, t) * (1 - ss(T["poe"] - .20, T["poe"] - .08, t))
    f = ss(T["fuera"], T["fuera"] + .10, t); j = ss(_GIRA, _GIRA + .15, t)
    fe = .8 * ss(T["poe"] - .16, T["poe"], t) * (1 - f)
    return cara(sonrisa=(1 - .75 * p) * (1 - f) * .9, feliz=fe, mueca=.8 * f, parp=.12 * (1 - p) * (1 - f), parpi=.10 * (1 - f), ojo_z=1 + .10 * p + .22 * f * (1 - .6 * j), iris=1 - .18 * f * (1 - j),
                mir_z=.012 * p, mir_x=-.004 * p, ceja_d=.010 * p + .016 * f * (1 - j) - .006 * j, ceja_i=.014 * p + .016 * f * (1 - j) - .006 * j, ceja_rd=-14 * j, ceja_ri=-14 * j)


def monta_jose(M):
    J = JO.jose(JO.materiales())
    bsdf(JO_M("piel")).inputs["Base Color"].default_value = (*srgb("#B87A59"), 1)       # con el monitor tan cerca, la de día salía de guante blanco
    # sin cascos, sin lata y sin letrero en el pecho: en el plano 1 no se tiene que reconocer a nadie
    for r in [*(J["casco_piv"].values()), J["lata"]]:
        for o in [r, *r.children_recursive]: o.hide_render = True
    D_["t_logo"].hide_render = True
    # las dos costuras de la capucha, por los cantos de la malla (jose.py, capucha): de espaldas y lisa parecía una piedra
    c = J["cabeza"]
    canto = [(.082, -.119, .374), (.083, .045, .376), (.073, .135, .360), (.046, .205, .313), (.014, .235, .243), (.014, .235, .070)]
    for s_ in (-1, 1):
        o = cable(f"cap_cost{s_}", [(s_ * x, y, z) for x, y, z in canto], .0055, JO_M("forro"), c)
        for b in o.data.splines[0].bezier_points: b.handle_left_type = b.handle_right_type = "VECTOR"       # recta entre canto y canto: en curva se metía por dentro
    # y el cuello de la sudadera, que recoge la capucha sobre los hombros
    caja("cap_cuello", (.400, .330, .100), (0, .035, .505), JO_M("sudadera"), J["torso"], rot=(.10, 0, 0), bisel=.045, seg=3)
    C = Cuerpo(J, 3)
    for o in J["boca"]:
        for kb in o.data.shape_keys.key_blocks[1:]: kb.slider_max = 2.0
    C.anima(pose_jose, cara_jose, voz=VOZJ, silla=D_["tu_silla"], parpadeos=[1.2, C3 + .7, T["poe"] - .15, T["fuera"] + .22, T["j1_s"] + .60, T["j1_e"] + .1])
    return J, C


JO_M = lambda n: bpy.data.materials["jo_" + n]

# ---------------------------------------------------------------- cámaras
LENTE_1, LENTE_3 = 40.0, 40.0                                 # ángulo vertical: más tele que tus ojos (62). Con 62, la capucha tapaba el monitor entero
foc = lambda fov: 960 / math.tan(G(fov / 2))


def cam_a(p, ancho, w, el, az, cx, cy, fov, giro=0.0):
    """El objeto de w metros centrado en p, a `ancho` píxeles y en el píxel (cx, cy), visto desde una elevación y un acimut."""
    F_, e, a = foc(fov), G(el), G(az)
    d = F_ * w / ancho
    pos = V3(p) + V3((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e))) * d
    q = rz(a + math.atan((cx - 540) / F_)) @ rx(math.pi / 2 - e - math.atan((960 - cy) / F_)) @ rz(G(giro))
    return Matrix.Translation(pos) @ q.to_matrix().to_4x4()


def camara_1(t):
    """Por encima del hombro derecho, avanzando despacio hacia el monitor."""
    k = ss(-1.0, C1 + .4, t)
    return cam_a(MN_C, mezcla(738, 772, k), MN_W, 18.0, 14.0, 652 + 3 * ruido(t, 81, .4), 968 + 3 * ruido(t, 82, .4), LENTE_1, .25 * ruido(t, 83, .3))


P3_CERCA = dict(ojo=(1.60, .20, 1.40), mira=(-.48, -.035, 1.035), fov=61.0)
_cerca = lambda t: ss(_en("Que") - .12, _en("Que") + .50, t) if en_3(t) else 0.0


def camara_3(t):
    c = puesto(t)
    k, g = ss(C3 - .6, T["fuera"], t), ss(_GIRA, _GIRA + .6, t)      # se acerca mientras escribe; al girarse, la cámara se va un poco hacia él
    o, m = V3(c["ojo"]).lerp(V3(c["mira"]), .035 * k - .045 * g) + V3((0, -.06 * g, 0)), V3(c["mira"]) + V3((0, -.155 * g, .02 * g))
    z = _cerca(t); o, m = o.lerp(V3(P3_CERCA["ojo"]), z), m.lerp(V3(P3_CERCA["mira"]), z)      # el remate de la frase, de cerca: la cara manda
    q = .006 * golpe(t, T["fuera"], .03, .10)
    return cam_mundo(o + V3((.004 * ruido(t, 81, .5), .006 * ruido(t, 82, .5), .005 * ruido(t, 83, .5) - q)), m, .004 * ruido(t, 84, .4))


m_cam = lambda t: camara_3(t) if en_3(t) else camara_1(t)


def monta_camara():
    c = camara(fov_v=LENTE_1, foco=2.0, f=3.2)
    clava(c, m_cam)
    curva(c.data, "lens", [12 / math.tan(G(mezcla(puesto(t).get("fov", LENTE_1) + (9.0 * ss(_GIRA, _GIRA + .6, t) if en_3(t) else 0), P3_CERCA["fov"], _cerca(t))) / 2) for t in TT])      # al girarse se abre un poco: caben él y «SESIÓN CERRADA»
    cara_ = V3((-.36, .02, 1.27))                              # al girarse, el foco pasa del monitor a su cara
    curva(c.data, "dof.focus_distance", [-(m_cam(t).inverted() @ V3(puesto(t)["mon"][:3]).lerp(cara_, ss(_GIRA, _GIRA + .5, t) if en_3(t) else 0)).z for t in TT])
    return c


# ---------------------------------------------------------------- luz del monitor
def luz_monitor(R):
    """El monitor es la luz de la escena: baña las manos, la mesa y el borde de la capucha. Verde con el chat; al enviar, un golpe; en `fuera`, gris y floja."""
    e = lambda t: (3.2 + 3.0 * golpe(t, T["intro"], .05, .22)) * mezcla(1, .16, ss(T["fuera"], T["fuera"] + .10, t)) * (1.5 if en_3(t) else 1)
    o = luz("L_mon", "AREA", (0, -.03, 0), 1, "#DFFFEF", (G(-90), 0, 0), D_["tu_monitor"], shape="RECTANGLE", size=MN_W * .95, size_y=MN_H * .9)
    curva(o.data, "energy", [e(t) for t in TT])
    # contraluces: el borde de la capucha y los hombros se recortan del fondo negro
    hacia = lambda d, h: tuple((V3(h) - V3(d)).to_track_quat("-Z", "Y").to_euler())
    cab = V3((SILLA[0], .10, 1.20))
    # (1) = en el plano 1, (3) = en el plano 3: de lado, el borde azul viene de la ciudad, y la cara la pinta el monitor
    for n, d, e1, e3, col, h, tam, som in (("L_borde_v", (.95, 1.05, 1.75), 48.0, 0.0, "#A8FFD6", cab, .55, True), ("L_borde_a", (-1.9, .75, 2.1), 150.0, 0.0, "#86A4FF", cab, .9, True),
                                           ("L_espalda", (.8, -2.0, 2.4), 75.0, 0.0, "#8FA6F0", cab + V3((0, 0, -.2)), 1.6, False), ("L_3borde", (-1.7, -.9, 2.2), 0.0, 170.0, "#86A4FF", V3((-.42, .1, 1.15)), .7, True),
                                           ("L_3cara", (1.35, 1.25, 1.75), 0.0, 46.0, "#CFFFE8", V3((-.36, .15, 1.28)), .5, True), ("L_3luna", (1.5, -1.0, 2.1), 0.0, 42.0, "#B4C4FF", V3((-.4, .1, 1.1)), 1.0, True)):
        o = luz(n, "AREA", d, 1, col, hacia(d, h), size=tam, sombra=som)
        curva(o.data, "energy", [(e3 * (mezcla(1, .30, ss(T["fuera"], T["fuera"] + .10, t)) if n == "L_3cara" else 1 - .6 * _cerca(t) if n == "L_3borde" else 1)) if en_3(t) else e1 for t in TT])
    # y al girarse hacia ti, la pantalla gris le da en la cara y en las manos: a oscuras no se veía que se enfada
    d = (1.25, -.60, 2.10)
    o = luz("L_3grito", "AREA", d, 1, "#E9F0FF", hacia(d, (-.40, .0, 1.20)), size=.7, sombra=True)
    curva(o.data, "energy", [GRITO * ss(_GIRA + .05, _GIRA + .45, t) if en_3(t) else 0.0 for t in TT])


GRITO = float(os.environ.get("GRITO", 44))


# ---------------------------------------------------------------- montaje
t_ini = time.time()
M = materiales()
M["piel"] = mat("tu_piel", "#D09B7C", .72)
negro = mat("of_apagada", "#07090C", .18)
R = sala(M, m_muro=negro, hora=hora)
m_mon = pantalla("tu_mon", "monitor", 0, FFIN - 1, fuerza=1.6, brillo=.6)
bsdf(m_mon).inputs["Specular IOR Level"].default_value = .1        # que la luz de la calle no lave las letras
TU = tu_mesa(M, m_mon)
# el reloj de la oficina, en el plano 3 colgado del techo entre las mesas y la ventana: las 23:41
RELOJ_3 = V3((-1.75, .78, 2.02))
clava(D_["reloj"], lambda t: Matrix.Translation(RELOJ_3) @ Matrix.Rotation(G(84), 4, "Z") if en_3(t) else Matrix.Translation(RELOJ))
_b = cajas("re_barra", [((.030, .030, 1.0), (0, .012, .68))], M["negro"], D_["reloj"]); solo(_b, (C3, C4))
PU = puestos(M)
for k, p in PU.items():
    O.estado(p["pant"], [(0, 5)])                             # todas apagadas: no queda nadie
J, CJ = monta_jose(M)
luces(M, "noche", pareja=("noche", "noche"), brillo_pant=lambda t: 0.0, brillo_lamp=lambda t: 0.0)
luz_monitor(TU)
CAM = monta_camara()
prepara_render(exposicion=float(os.environ.get("EXPO", 0.30)), bloom=.30, umbral=1.0, dispersion=.004, motion_blur=not EXPLORA)
print(f"MONTADO en {time.time() - t_ini:.1f}s", flush=True)

if os.environ.get("MIDE"):
    from bpy_extras.object_utils import world_to_camera_view
    for f in lista_frames(range(FFIN)):
        S.frame_set(f)
        a = lambda o, p: (lambda q: f"({q.x * 1080:.0f},{(1 - q.y) * 1920:.0f})")(world_to_camera_view(S, CAM, o.matrix_world @ V3(p)))
        m, c = D_["tu_monitor_p"], J["cabeza"]
        print(f"MIDE f{f} t={f / FPS:.2f} monitor {a(m, (-MN_W / 2, 0, MN_H / 2))} {a(m, (MN_W / 2, 0, -MN_H / 2))} · capucha arriba {a(c, (0, .05, .39))} lados {a(c, (-.18, .05, .15))} {a(c, (.18, .05, .15))}"
              f" · manos {a(J['mano']['izq']['raiz'], (0, .1, 0))} {a(J['mano']['der']['raiz'], (0, .1, 0))}", flush=True)
else:
    renderiza("oficina", [f for f in range(FFIN) if EN(f / FPS)])
