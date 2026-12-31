"""Los de la videollamada, de busto y con LA CARA SUELTA: cada uno es una cabeza lisa y una cara aparte (placa de piel con ojos, cejas, nariz y boca).

    G = gente(M)      dict quien → P, con quien en ORDEN. Todos miran a -Y, de pie en el origen, uno encima de otro: casillas.py enseña uno cada vez
    P["todo"]         todos los objetos de esa persona            P["suelta"]   los de la cara que se cae (la placa incluida)
    P["torso"], P["cabeza"], P["hC"] (altura del cuello)          gesto(P, …)   ojos, cejas y boca
Salen de jefe.py (el jefe), jose.py, carlos.py y de persona() de oficina_actual.py (Marta y Paco: el mismo pelo, con la cara grande de los otros).
"""
import comun
for _k in ("m_cmd", "m_cd", "m_bandeja", "m_limpia", "m_anda", "m_noche", "m_ultimo", "apaga"): comun.T.setdefault(_k, 1e6)
from piezas import *
import actores as AC
import jefe as JE
import jose as JO
import carlos as CA

ORDEN = ("jefe", "marta", "carlos", "jose", "paco")
Z_OJO, Y_CARA = .178, -.120


def _nuevos(fn, *a, **k):
    """lo que devuelve fn y los objetos que ha creado"""
    antes = set(bpy.data.objects)
    r = fn(*a, **k)
    bpy.context.view_layer.update()
    return r, [o for o in bpy.data.objects if o not in antes]


def _placa(P, m, w=.236, z0=.004, z1=.286):
    """la cara es una pegatina gorda: canto claro, esquinas redondas"""
    h, g = z1 - z0, .011
    n, r, vs = 7, .030, []
    for cx, cz, a0 in ((w / 2 - r, z1 - r, 0), (-w / 2 + r, z1 - r, 90), (-w / 2 + r, z0 + r, 180), (w / 2 - r, z0 + r, 270)):
        for i in range(n):
            a = G(a0 + 90 * i / (n - 1)); vs.append((cx + r * math.cos(a), cz + r * math.sin(a)))
    k = len(vs)
    borde = mat("placa_canto", "#F6E3D2", .7)
    V = [(x, -.1186, z) for x, z in vs] + [(x, -.1186 + g, z) for x, z in vs]
    o = malla("placa", V, [tuple(range(k))[::-1], tuple(range(k, 2 * k))] + [(i, (i + 1) % k, (i + 1) % k + k, i + k) for i in range(k)], [m, borde], P["cabeza"])
    for p in o.data.polygons: p.material_index = 0 if p.index == 0 else 1
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free()
    P["placa"] = o
    return o


def _suelta(P, nombres):
    """marca lo que se va con la cara: los ojos, la boca y lo que se llame así debajo de la cabeza"""
    s = [P["placa"], P["boca_e"]]
    for k in ("ojos", "iris", "parp", "parpi", "cejas"): s += P.get(k, [])
    s += [o for o in P["cabeza"].children_recursive if o.name.split(".")[0].startswith(nombres)]
    P["suelta"] = list({x for e in s for x in (e, *e.children_recursive) if x.type in ("MESH", "CURVE", "FONT")})


def _brazos(P, hom, L, abre=.05):
    """los brazos caídos, solo para que haya hombros: las manos quedan fuera de cuadro"""
    for k, s in (("izq", 1), ("der", -1)):
        a = V3((s * hom[0], 0, hom[1])); c = a + V3((s * abre, .02, -L[0])); m = c + V3((-s * .03, -L[1] * .8, -L[1] * .5))
        P["brazo"][k].parent = P["ante"][k].parent = P["mano"][k]["raiz"].parent = P["torso"]
        for e, i, f in ((P["brazo"][k], a, c), (P["ante"][k], c, m), (P["mano"][k]["raiz"], m, m + (m - c))):
            e.rotation_mode, e.location, e.rotation_quaternion = "QUATERNION", i, JE.orienta(i, f, (s, 0, .1))
    for n in ("muslo", "espin", "pie"):
        for e in P.get(n, {}).values():
            for o in e.children_recursive: o.hide_render = True


# ---------------------------------------------------------------- pelo de persona() (oficina_actual.py), en una cabeza de este tamaño
def _pelo(M, n, h, h2, peinado, padre):
    rnd = random.Random(100 + n)
    e = vacio("pe_pelo", (0, 0, .004), padre, (0, 0, math.pi)); e.scale = (1.095, 1.075, 1.09)
    mm = lambda q: h2 if q else h
    c = lambda t, l, m, rot=(0, 0, 0), bisel=.01, seg=2: caja("pe_p", t, l, m, e, rot, bisel, seg)

    def nuca(z1, larg, y=-.088, k_=4, an=.248):
        c((an - .004, .074, larg * .94), (0, y + .002, z1 - larg * .47), h, bisel=.022, seg=3)
        for i in range(k_):
            L = (larg - .02) * rnd.uniform(.86, 1.04); c((an / k_ * 1.10, .030, L), (-an / 2 + an / k_ * (i + .5), y - .026 + .004 * (i % 2), z1 - .02 - L / 2), mm(i % 2), (0, rnd.uniform(-.025, .025), 0), .012, 3)

    def copete(z, k_=5, an=.240, y=.0, alto=.075, fondo=.225):
        for i in range(k_): c((an / k_ + .012, fondo * rnd.uniform(.92, 1.02), alto + rnd.uniform(-.006, .016)), (-an / 2 + an / k_ * (i + .5), y, z), mm(i % 3 == 0), (rnd.uniform(-.04, .06), rnd.uniform(-.06, .06), 0), .020, 3)
    if peinado == "mono":
        copete(.272, alto=.062, fondo=.236); nuca(.275, .165, y=-.082)
        c((.120, .105, .110), (0, -.060, .345), h, (.1, .3, 0), .038, 3); c((.075, .070, .030), (0, -.060, .300), h2, bisel=.012); c((.030, .030, .060), (.056, -.08, .380), h2, (.4, .7, 0), .010)
        for s in (-1, 1): c((.022, .12, .12), (s * .119, -.030, .205), h, bisel=.007)
    else:                                                    # rapado por los lados, alto por arriba
        copete(.288, k_=6, an=.246, y=.004, alto=.090, fondo=.236); c((.242, .050, .170), (0, -.092, .205), h, bisel=.018)
        for s in (-1, 1): c((.020, .165, .115), (s * .1185, -.026, .226), h, bisel=.007)
    return e


def busto(M, n, ropa, piel, pelo, peinado, cuello, bigote=False, pendientes=False):
    """alguien de la oficina con la cara grande de los personajes con papel"""
    P, m = {}, {}
    osc = lambda c, k: tuple(x * k for x in srgb(c))
    for k, c, r in (("ropa", ropa, .92), ("ropa2", osc(ropa, .70), .92), ("cuello", cuello, .85), ("piel", piel, .72), ("parpado", osc(piel, .82), .78), ("nariz", tuple(x * y for x, y in zip(srgb(piel), (.86, .72, .66))), .72), ("pelo", pelo, .8),
                    ("pelo2", tuple(min(1, x * 1.35 + .004) for x in srgb(pelo)), .8), ("ojo", "#F7F5F1", .35), ("iris", "#1A120E", .3), ("boca", "#3A0D10", .8), ("labio", tuple(x * y for x, y in zip(srgb(piel), (.55, .30, .28))), .8), ("diente", "#FBFAF5", .35), ("lengua", "#C04A50", .6), ("oro", "#E8B93C", .3)):
        m[k] = mat(f"bu{n}_{k}", c, r)
    m["brillo_ojo"] = mat(f"bu{n}_brillo", "#FFFFFF", .5, emit="#FFFFFF", fuerza=1.4)
    t = P["torso"] = vacio("bu_torso")
    caja("bt_t", (.40, .255, .46), (0, 0, .28), m["ropa"], t, bisel=.05, seg=3); caja("bt_h", (.45, .235, .13), (0, .008, .475), m["ropa"], t, bisel=.05, seg=4)
    caja("bt_c", (.20, .19, .055), (0, 0, .535), m["cuello"], t, bisel=.018, seg=3); caja("bt_n", (.125, .125, .14), (0, 0, .575), m["piel"], t, bisel=.02)
    h = P["cabeza"] = vacio("bu_cabeza", (0, -.005, .600), t)
    caja("bh_c", (.252, .235, .300), (0, 0, .165), m["piel"], h, bisel=.016, seg=3)
    j = P["mandibula"] = vacio("bu_mand", (0, 0, .040), h); caja("bh_m", (.2505, .234, .072), (0, 0, 0), m["piel"], j, bisel=.016, seg=3)
    caja("bh_nariz", (.038, .036, .052), (0, -.132, .118), m["nariz"], h, (.18, 0, 0), bisel=.010, seg=3)
    for s in (-1, 1):
        caja(f"bh_o{s}", (.026, .050, .068), (s * .134, .004, .160), m["piel"], h, bisel=.009)
        if pendientes: caja(f"bh_a{s}", (.018, .018, .030), (s * .142, -.010, .112), m["oro"], h, bisel=.006)
    _pelo(M, n, m["pelo"], m["pelo2"], peinado, h)
    AC._ojos(P, h, m, "bu_", .060, .027, .234, m["pelo"], (.066, .015, .016), .056, .050)
    b = P["boca_e"] = vacio("bu_boca", (0, Y_CARA - .0005, .062), h)
    P["boca"] = AC._boca(m, b, JE.BOCAS, JE.BASE_BOCA, "bub_")
    if bigote:
        for s in (-1, 1): caja(f"bh_bigote{s}", (.050, .018, .020), (s * .024, -.128, .086), m["pelo"], h, (0, G(s * 14), 0), bisel=.007, seg=3)
    P["brazo"], P["ante"], P["mano"] = {}, {}, {}
    for lado, k in ((-1, "izq"), (1, "der")):
        P["brazo"][k] = AC.hueso("bu_br_" + k, .29, .122, .122, m["ropa"], .03); P["ante"][k] = AC.hueso("bu_an_" + k, .28, .112, .112, m["ropa"], .03)
        P["mano"][k] = mano("bu_ma_" + k, lado, m["piel"], m["ropa"], largo_manga=.05)
    P.update(m=m, L=(.29, .28), hom=(.218, .475), piel=m["piel"], ncuello=.600)
    return P


# ---------------------------------------------------------------- todos
def gente(M):
    out = {}
    def mete(quien, fn, suelta, ancho=.236, z1=.286):
        P, ob = _nuevos(fn)
        P["cabeza"].parent = P["torso"]
        P["cabeza"].location = (0, -.005, P["ncuello"])
        P["mandibula"].parent = P["cabeza"]
        _brazos(P, P["hom"], P["L"])
        antes = set(bpy.data.objects)
        _placa(P, P["piel"], ancho, .004, z1)
        P["todo"] = [o for o in [*ob, *(set(bpy.data.objects) - antes)] if o.name in bpy.data.objects and o.type in ("MESH", "CURVE", "FONT")]
        _suelta(P, suelta)
        P["oculto"] = {o: o.hide_render for o in P["todo"]}
        P["ox"], P["Y"], P["zc"] = abs(P["cejas"][1].location.x), P["cejas"][1].location.y, P["cejas"][1].location.z
        out[quien] = P

    def _jefe():
        P = AC.jefe(M); P.update(piel=P["m"]["jpiel"], ncuello=.640); return P

    def _jose():
        m = JO.materiales(); P = JO.jose(m); P.update(m=m, piel=m["piel"], ncuello=.575, hom=(.215, .455))
        for o in (P["lata"], *P["lata"].children_recursive): o.hide_render = True
        return P

    def _carlos():
        m = CA.materiales(); P = CA.carlos(m); P.update(m=m, piel=m["piel"], ncuello=.575, hom=(.215, .455), L=(.25, .27))
        for o in (P["taza"], *P["taza"].children_recursive, *P["gotas"]): o.hide_render = True
        return P
    mete("jefe", _jefe, ("jh_nariz", "jh_marca"))
    mete("marta", lambda: busto(M, 1, "#E4543F", "#E8B48E", "#3A2118", "mono", "#F4EDE0", pendientes=True), ("bh_nariz",))
    mete("carlos", _carlos, ("c_nariz", "peca", "big", "pelo_b"), z1=.262)
    mete("jose", _jose, ("c_nariz", "grano", "mech", "g_"), ancho=.232, z1=.292)
    mete("paco", lambda: busto(M, 4, "#2E9A56", "#8A5638", "#1C1512", "alto", "#F4EDE0", bigote=True), ("bh_nariz", "bh_bigote"))
    return out


def gesto(P, boca={}, ceja=0.0, ceja_r=0.0, parp=.06, parpi=.0, mira=(0.0, 0.0), iris=1.0, abre=0.0):
    """la misma cara para todos: ceja = sube (m), ceja_r = grados (positivo, enfadado), parp = cuánto baja el párpado (0..1), abre = mandíbula"""
    for i, s in enumerate((-1, 1)):
        P["iris"][i].location = (s * P["ox"] + mira[0], -.1290, Z_OJO + mira[1]); P["iris"][i].scale = (iris, 1, iris)
        P["cejas"][i].location.z = P["zc"] + ceja; P["cejas"][i].rotation_euler.y = G(s * -ceja_r)
        for k, v in (("parp", parp), ("parpi", parpi)):
            if P.get(k): P[k][i].scale.z = max(.01, v)
    for o in P["boca"]:
        for kb in o.data.shape_keys.key_blocks[1:]: kb.value = boca.get(kb.name, 0.0)
    P["mandibula"].location.z = .040 - .024 * abre
