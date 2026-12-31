"""El remate: el cuarto de José, de lado. De corte_jose a congela (después la imagen se queda quieta y solo trabaja Remotion).

Render:  blender-turno.sh -b --factory-startup -P escena_jose.py -- [frames]      (ver comun.py: ANCHO, MUESTRAS, SALIDA, SALTA, GUARDA, PNG)
Extra:   MIDE=1    dónde caen la cara, el monitor, la pirámide y el vaso en píxeles 1080×1920, sin renderizar
         REVISA=1  si la pirámide, el vaso o las manos se meten dentro de algo, sin renderizar
José, la silla y el cuarto salen de jose.py; los vasos, de objetos.py (el mismo modelo que tienes tú en la mesa de la terraza).
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comun import *
import piezas, objetos
from piezas import curva as _curva, clava as _clava, pon, golpe
import jose as J
from jose import rad, V, Z_OJO, Y_CARA, GIRO_MON, SOL, CIAN, PARED_Y

C, MIRA, CAE, CONG = T["corte_jose"], T["te_mira"], T["cae_vaso"], T["congela"]
F0, F1 = FR("corte_jose"), FR("congela")
piezas.TT[:] = [f / FPS for f in range(F0, F1 + 1)]
curva = lambda idb, path, v: _curva(idb, path, v, F0)
clava = lambda o, fn: _clava(o, fn, None, F0)
S = nueva()

FOV = float(os.environ.get("FOV", 52))
OJO, HACIA = V(eval(os.environ.get("OJO", "(-.99,-2.83,.95)"))), V(eval(os.environ.get("HACIA", "(.0,.2,.382)")))                                 # el plano de lado de la serie, un palmo más bajo y más abierto para que quepa la pirámide entera


def canal(*cl):
    """claves (segundo, valor) con entrada y salida suaves; el valor puede ser una tupla"""
    def fn(t):
        if t <= cl[0][0]: return cl[0][1]
        for a, b in zip(cl, cl[1:]):
            if t < b[0]:
                k = ss(a[0], b[0], t)
                return tuple(mezcla(p, q, k) for p, q in zip(a[1], b[1])) if isinstance(a[1], tuple) else mezcla(a[1], b[1], k)
        return cl[-1][1]
    return fn


# ---------------------------------------------------------------- actuación
X0, ALT_AS = .14, .565                                      # silla en el suelo y altura de la cadera, como en la serie
ESC_VASO = 1.16                                             # el que tiene en la mano: su mano es 1,18 veces la nuestra
AGARRE = Matrix.Translation((.036, .088, -.044)) @ Matrix.Rotation(rad(90), 4, "Y") @ Matrix.Translation((0, 0, .012))
Q = dict(
    yaw=canal((C, 10), (MIRA, 10), (MIRA + .5, 12)),
    resp=canal((C, 27), (MIRA + .5, 28)), torso=canal((C, 27), (MIRA + .5, 28)),
    cab_yaw=canal((C, 16), (MIRA - .05, 16), (MIRA + .28, 43)),                          # del monitor a ti
    cab_pit=canal((C, -4), (MIRA - .05, -4), (MIRA + .28, -9)), cab_rol=canal((C, 2), (MIRA, 2), (MIRA + .35, 6)),
    parp=canal((C, .36), (MIRA, .36), (MIRA + .3, .26)), parpi=canal((C, .14), (MIRA + .3, .20)),
    mir_x=canal((C, -.010), (MIRA - .1, -.010), (MIRA + .08, .0085)), mir_z=canal((C, -.002), (MIRA + .08, .001)),
    ceja_i=canal((C, .004), (MIRA, .004), (MIRA + .3, .018)), ceja_d=canal((C, .000), (MIRA, .0), (MIRA + .3, .004)), ceja_r=canal((C, 3), (MIRA + .3, 5)),
    risa=canal((C, .95), (MIRA, .95), (MIRA + .3, 1.12)),
    mi=canal((C, (.262, .26, .43)), (MIRA + .05, (.262, .26, .43)), (MIRA + .45, (.262, .25, .50))),       # levanta el vaso: «salud»
    munec=canal((C, 5), (MIRA + .45, 2)),
)
MD = (.150, -.40, .60)                                       # la derecha, detrás de la nuca
TI, TD, PI_, PD = (.620, .856), (.590, .858), 73, 72         # pies encima de la mesa
PARPADEOS = [(C + .45, .075), (MIRA + .02, .075)]


def fk(t):
    """todas las matrices del cuerpo en el instante t (de factura-aws)"""
    v = {k: f(t) for k, f in Q.items()}
    w = 2 * math.pi * (t - C)
    mece = 1.5 * math.sin(w * .42 + .4)
    v["resp"] += mece; v["torso"] += mece
    r = {"v": v}
    B = Matrix.Rotation(rad(-90 + v["yaw"]), 4, "Z")
    r["base"] = Matrix.Translation((X0, 0, 0)) @ Matrix.Rotation(rad(-90 + v["yaw"] * .8), 4, "Z")
    r["asiento"] = Matrix.Rotation(rad(-mece * .5 - (v["resp"] - mece) * .12), 4, "X")
    r["respaldo"] = Matrix.Rotation(rad(-v["resp"]), 4, "X")
    ex = B.to_3x3()
    izq, ade, arr = ex @ V((1, 0, 0)), ex @ V((0, -1, 0)), V((0, 0, 1))
    cad = V((X0, 0, ALT_AS)) - ade * .10
    Mt = Matrix.Translation(cad) @ B @ Matrix.Rotation(rad(-v["torso"]), 4, "X")
    r["torso"] = Mt
    pit = v["cab_pit"] - (v["torso"] - mece) * .20 + 1.5 * math.sin(w * .42 - .6)
    r["cabeza"] = Matrix.Translation(Mt @ V((0, -.005, .575))) @ Matrix.Rotation(rad(-90 + v["cab_yaw"]), 4, "Z") @ Matrix.Rotation(rad(pit), 4, "X") @ Matrix.Rotation(rad(v["cab_rol"]), 4, "Y")
    for k, s, l in (("izq", 1, v["mi"]), ("der", -1, MD)):
        hom = Mt @ V((s * .222, .0, .455))
        mu = cad + izq * (s * l[0]) + ade * l[1] + arr * l[2]
        polo, dorso = (-arr + izq * .45 - ade * .5, izq) if s == 1 else ((izq * -.75 + ade * .9 + arr * .25).normalized(), (-ade + arr * .2).normalized())
        codo, mu = J.dos_huesos(hom, mu, .25, .285, polo)
        r["brazo_" + k] = Matrix.Translation(hom) @ J.orienta(hom, codo, izq * s).to_matrix().to_4x4()
        r["mano_" + k] = Matrix.Translation(mu) @ J.orienta(codo, mu, dorso).to_matrix().to_4x4()
    ade0 = V((-1, 0, 0))
    ritmo = 4.0 * max(0, math.sin(w * 1.3)) * (1 - ss(MIRA, MIRA + .3, t))
    for k, s, l, pg in (("izq", 1, TI, PI_ - ritmo), ("der", -1, TD, PD)):
        cadl = cad + izq * (s * .088)
        to = V((X0, 0, 0)) + ade0 * l[0] + V((0, -.060 if s == 1 else .085, l[1]))
        rod, to = J.dos_huesos(cadl, to, .40, .38, arr + ade * .5 + izq * s * .12)
        r["muslo_" + k] = Matrix.Translation(cadl) @ J.orienta(cadl, rod, arr + ade * .3).to_matrix().to_4x4()
        r["espin_" + k] = Matrix.Translation(rod) @ J.orienta(rod, to, ade + V((0, 0, .3))).to_matrix().to_4x4()
        a = rad(pg)
        r["pie_" + k] = Matrix.Translation(to) @ J.orienta(V((0, 0, 0)), ade * math.cos(a) + arr * math.sin(a) + izq * s * .22, arr * math.cos(a) - ade * math.sin(a)).to_matrix().to_4x4()
    return r


def anima_jose(P, Si, R):
    ts = list(piezas.TT)
    r = {t: fk(t) for t in ts}
    v = [r[t]["v"] for t in ts]
    clava(Si["base"], lambda t: r[t]["base"])
    for k in ("asiento", "respaldo"):
        l0 = Si[k].location.copy()
        clava(Si[k], lambda t, k=k, l0=l0: Matrix.Translation(l0) @ r[t][k])
    clava(P["torso"], lambda t: r[t]["torso"]); clava(P["cabeza"], lambda t: r[t]["cabeza"])
    for k in ("izq", "der"):
        for q, o in (("brazo", P["brazo"][k]), ("mano", P["mano"][k]["raiz"]), ("muslo", P["muslo"][k]), ("espin", P["espin"][k]), ("pie", P["pie"][k])):
            clava(o, lambda t, n=f"{q}_{k}": r[t][n])
    curva(P["mano"]["izq"]["muneca"], "rotation_euler", [(0, 0, rad(x["munec"])) for x in v])
    for (n, p), a, b in [(d, -.96, -1.10) for d in P["mano"]["izq"]["dedos"]] + [(d, -.35, -.30) for d in P["mano"]["der"]["dedos"]]:
        n.rotation_euler, p.rotation_euler = (a, 0, 0), (b, 0, 0)
    b, q = P["mano"]["der"]["pulgar"]
    b.rotation_euler, q.rotation_euler = (0, 0, .75), (0, 0, -.35)
    for c in P["cordones"]:
        curva(c, "rotation_euler", [(rad(-max(0, x["torso"] - 4) * .8 - 3), 0, 0) for x in v])
    # cara
    par = [max([0.0] + [1 - (abs(t - c) / h) ** 2 for c, h in PARPADEOS if abs(t - c) < h]) for t in ts]
    for i, s in enumerate((-1, 1)):
        curva(P["iris"][i], "location", [(s * .062 + x["mir_x"], Y_CARA - .008, Z_OJO + x["mir_z"]) for x in v])
        for o, k, cierra, lado in ((P["parp"][i], "parp", 1.0, 1), (P["parpi"][i], "parpi", .3, -1)):
            ab = [mezcla(x[k], cierra, y) for x, y in zip(v, par)]
            curva(o, "scale", [(1, min(1, max(.02, a * 10)), max(.01, a)) for a in ab])
            curva(o, "location", [(s * .062, Y_CARA - .006, Z_OJO + lado * .026)] * len(v))
        k = "ceja_d" if i == 0 else "ceja_i"
        curva(P["cejas"][i], "location", [(s * .062, Y_CARA - .007, .236 + x[k]) for x in v])
        curva(P["cejas"][i], "rotation_euler", [(0, rad(s * x["ceja_r"]), 0) for x in v])
    for o in P["boca"]:
        for kb in o.data.shape_keys.key_blocks[1:]: kb.value, kb.slider_max = 0.0, 2        # sin esto las otras formas nacen puestas y se le queda la boca de «o»
        curva(o.data.shape_keys, 'key_blocks["risa"].value', [x["risa"] for x in v])
    for i, a in enumerate(R["aspas"]):
        curva(a, "rotation_euler", [(0, i * .7 + (.62 + .13 * i) * n, 0) for n in range(len(ts))])


# ---------------------------------------------------------------- la pirámide: 9 + 8 + … + 1 = 45 vasos iguales que el tuyo
PASO, FILA = 2 * (objetos.VASO_R1 + .0050) + .0012, objetos.VASO_ALTO
PIR = V(eval(os.environ.get("PIR", "(-.335,-.42,.0205)")))                                 # centro de la base, en la alfombra
PIR_G = math.atan2(OJO.x - PIR.x, -(OJO.y - PIR.y))          # de cara a la cámara


def sitio(f, k):
    """centro del vaso k de la fila f (0 = la de abajo, con 9)"""
    x = (k - (8 - f) / 2) * PASO
    return PIR + Matrix.Rotation(PIR_G, 3, "Z") @ V((x, 0, 0)) + V((0, 0, f * FILA + objetos.VASO_H / 2 + .001))


def m_cae(t):
    """El de arriba: se vence hacia José sobre su canto, salta por encima de la escalera de vasos y cae. En «congela» está en el aire, de lado."""
    R3 = Matrix.Rotation(PIR_G, 3, "Z")
    der, ej, hacia = R3 @ V((1, 0, 0)), R3 @ V((0, 1, 0)), R3 @ V((0, -1, 0))
    p, h, x = sitio(8, 0), objetos.VASO_H, t - CAE
    gira = lambda a: Matrix.Rotation(rad(a), 3, ej)
    canto = p + der * (objetos.VASO_R0 + .001) + V((0, 0, -h / 2))              # se apoya aquí mientras se vence
    k = min(1.0, max(0.0, x / .26))
    a = 72 * k * k
    q = canto + gira(a) @ (p - canto)
    v = max(0.0, x - .26)
    q = q + der * (.50 * v) + hacia * (.16 * v) + V((0, 0, .42 * v - .5 * 4.6 * v * v))
    return Matrix.Translation(q) @ gira(a + 130 * v).to_4x4() @ Matrix.Rotation(PIR_G + .25, 4, "Z")


def piramide(MV):
    me = objetos.vaso_malla(MV)
    rnd = random.Random(45)
    n = 0
    for f in range(9):
        for k in range(9 - f):
            o = pon(f"pir_{f}_{k}", me, tuple(sitio(f, k) + V((rnd.uniform(-.0006, .0006), rnd.uniform(-.004, .004), 0))), (0, 0, PIR_G + rnd.choice((0, math.pi)) + rnd.uniform(-1.1, 1.1)))
            n += 1
    assert n == 45, n
    clava(bpy.data.objects["pir_8_0"], m_cae)
    # el de la mano
    v = objetos.vaso(MV, "vaso_mano")
    v.parent = bpy.data.objects["muneca_izq"]
    v.matrix_local = AGARRE @ Matrix.Rotation(rad(90), 4, "Z") @ Matrix.Scale(ESC_VASO, 4)
    return me


# ---------------------------------------------------------------- luces (las de factura-aws, por la mañana)
def luces(M):
    m3, gm = rad(90), rad(GIRO_MON)
    mir = lambda a, b: tuple(mira(a, b).to_euler())
    L = {}
    L["frente"] = luz("L_frente", "AREA", (-1.05, -.22, 1.28), 15, "#B4FFF0", (0, -m3, 0), shape="RECTANGLE", size=.5, size_y=.8)
    L["mon"] = luz("L_mon", "AREA", (-.29, .45, 1.30), 5, "#8FE8FF", (m3, 0, gm), shape="RECTANGLE", size=.7, size_y=.4)
    L["relleno"] = luz("L_relleno", "AREA", (-1.0, -2.6, 2.3), 30, "#FFE6D8", mir((-1.0, -2.6, 2.3), (.2, 0, 1.0)), size=1.6)
    L["contra"] = luz("L_contra", "AREA", (1.45, .55, 1.95), 48, "#B45CFF", mir((1.45, .55, 1.95), (.35, 0, 1.15)), size=.7)
    L["pared"] = luz("L_pared", "AREA", (.2, PARED_Y - .10, 2.24), 30, "#A21CFF", (rad(18), 0, 0), shape="RECTANGLE", size=3.4, size_y=.05)
    L["mesa"] = luz("L_mesa", "AREA", (-.4, .62, .70), 3.0, CIAN, (rad(35), 0, 0), shape="RECTANGLE", size=2.0, size_y=.05)
    L["torre"] = luz("L_torre", "AREA", (-.44, -.12, .30), 1.6, "#6AA0FF", (m3, 0, rad(10)), size=.3)
    L["dia"] = luz("L_dia", "AREA", (1.1, PARED_Y - .08, 1.75), 6, SOL, (-m3, 0, 0), size=.8)
    # la pirámide es medio chiste: una luz cálida y estrecha solo para ella
    d = (-1.55, -2.15, 1.75)
    L["pir"] = luz("L_pir", "SPOT", d, 95, "#FFE2C0", mir(d, PIR + V((0, 0, .42))), spot_size=rad(40), spot_blend=.7, shadow_soft_size=.12)
    for k in ("torre", "dia"): L[k].data.use_shadow = False
    for k in ("frente", "mon", "relleno", "torre"): L[k].data.specular_factor = 0.0
    w = bpy.data.worlds.new("mundo")
    S.world = w
    next(n for n in w.node_tree.nodes if n.type == "BACKGROUND").inputs[0].default_value = (.020, .018, .045, 1)
    return L


def quita_de_en_medio():
    """la pizza y las latas del suelo estorban a la pirámide"""
    fuera = set()
    for o in S.objects:
        if o.name.split(".")[0] in ("P_cajapizza", "P_porcion", "lata4"): fuera |= {o.name, *(x.name for x in o.children_recursive)}
    for n in fuera: bpy.data.objects.remove(bpy.data.objects[n])


def monta_camara():
    c = camara("cam", FOV, 2.75, 5.0)
    d = (HACIA - OJO).normalized()
    clava(c, lambda t: Matrix.Translation(OJO + d * .03 * ss(C, CONG, t)) @ mira(OJO, HACIA).to_matrix().to_4x4())
    c.data.clip_end = 200
    return c


def mide(cam, frames):
    from bpy_extras.object_utils import world_to_camera_view as w2c
    ob = bpy.data.objects
    gr = {"cara": [o for o in ob["cabeza"].children_recursive if o.type == "MESH"], "monitor": [ob["mon_pantalla"]], "pirámide": [o for o in ob if o.name.startswith("pir_") and o.name != "pir_8_0"],
          "vaso que cae": [ob["pir_8_0"]], "vaso en la mano": [o for o in ob["vaso_mano"].children], "mano": [o for o in ob["muneca_izq"].children_recursive if o.type == "MESH" and not o.name.startswith("va_")]}
    for f in frames:
        S.frame_set(f)
        for n, os_ in gr.items():
            ps = [w2c(S, cam, o.matrix_world @ V(c)) for o in os_ for c in o.bound_box]
            print(f"MIDE f{f} {n}: x{min(p.x for p in ps) * 1080:.0f}-{max(p.x for p in ps) * 1080:.0f} y{(1 - max(p.y for p in ps)) * 1920:.0f}-{(1 - min(p.y for p in ps)) * 1920:.0f}", flush=True)


def revisa(frames):
    from mathutils.bvhtree import BVHTree
    ob = S.objects

    def arbol(os_):
        vs, ps = [], []
        for o in os_:
            n = len(vs); vs += [o.matrix_world @ v.co for v in o.data.vertices]; ps += [[i + n for i in p.vertices] for p in o.data.polygons]
        return BVHTree.FromPolygons(vs, ps)
    mallas = [o for o in ob if o.type == "MESH" and not o.hide_render]
    pir = [o for o in mallas if o.name.startswith("pir_") and o.name != "pir_8_0"]
    vas = list(bpy.data.objects["vaso_mano"].children)
    fuera = ("suelo", "alfombra", "junta", "pared", "techo")
    otros = [o for o in mallas if o not in pir and o not in vas and o.name != "pir_8_0" and not o.name.startswith(fuera)]
    mal = {}
    for f in frames:
        S.frame_set(f); bpy.context.view_layer.update()
        a = {"pirámide": arbol(pir), "vaso que cae": arbol([ob["pir_8_0"]]), "vaso de la mano": arbol(vas)}
        for n, x in a.items():
            for o in otros:
                k = len(x.overlap(arbol([o])))
                if k: mal.setdefault((n, o.name), []).append((f, k))
        k = len(a["vaso que cae"].overlap(a["pirámide"]))
        if k: mal.setdefault(("vaso que cae", "pirámide"), []).append((f, k))
    print("REVISA", {f"{a}×{b}": l for (a, b), l in mal.items()} or "nada se cruza", flush=True)


def main():
    M = J.materiales()
    R = J.cuarto(M, pantalla_o_fotos("pantalla_jose", "jose", F0, F1, fuerza=1.35, brillo=.35))
    quita_de_en_medio()
    Si = J.silla(M)
    P = J.jose(M)
    anima_jose(P, Si, R)
    piramide(objetos.mats_vaso())
    luces(M)
    cam = monta_camara()
    prepara_render(exposicion=float(os.environ.get("EXPO", .35)), bloom=.30, umbral=1.2, dispersion=.004)
    S.eevee.shadow_pool_size = "1024"
    todos = range(F0, F1 + 1)
    if os.environ.get("MIDE"): mide(cam, lista_frames(todos))
    elif os.environ.get("REVISA"): revisa(lista_frames(todos))
    else: renderiza("jose", todos)


main()
