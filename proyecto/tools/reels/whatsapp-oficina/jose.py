"""José, el becario, de día en la oficina. Copia de guardia-3am/jose.py: el mismo cuerpo, sin su cuarto ni su historia.

    J = jose(materiales())      → dict con las piezas sueltas; las mueve personajes.py (Cuerpo)
Novedades del capítulo 06: sudadera gris oscura, piel clara de día, cascos grandes con pegatina de calavera por encima de la capucha (el izquierdo se
despega girando P["casco_piv"]), antebrazo separado de la mano, piernas algo más largas (llegan de tu silla a tu mesa) y gafas con reflejo verde.
Ejes de las piezas: la cara mira a -Y local, su izquierda es +X, arriba +Z.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comun import *
import bmesh

rad = math.radians
V = Vector


# ---------- ayudas de geometría ----------
FUENTE = "/System/Library/Fonts/Supplemental/"
MONO = os.path.expanduser("~/Library/Fonts/JetBrainsMonoNerdFont-ExtraBold.ttf")


def texto(name, s, alto, loc, m, padre=None, rot=(math.pi / 2, 0, 0), fuente="DIN Condensed Bold.ttf", grosor=0.002, centro=True):
    cu = bpy.data.curves.new(name, "FONT")
    p = fuente if fuente.startswith("/") else FUENTE + fuente
    if os.path.exists(p):
        cu.font = bpy.data.fonts.load(p, check_existing=True)
    cu.body, cu.size, cu.extrude = s, alto, grosor
    cu.align_x, cu.align_y = ("CENTER" if centro else "LEFT"), "CENTER"
    cu.materials.append(m)
    o = bpy.data.objects.new(name, cu)
    bpy.context.scene.collection.objects.link(o)
    o.parent, o.location, o.rotation_euler = padre, loc, rot
    return o


def malla(name, vs, fs, m=None, padre=None, loc=(0, 0, 0), liso=False):
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(v) for v in vs], [], fs)
    me.update()
    if liso:
        me.shade_smooth()
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    if m: me.materials.append(m)
    o.parent, o.location = padre, loc
    return o


def cilindro(name, r, h, loc, m, padre=None, rot=(0, 0, 0), n=12, r2=None):
    vs, fs = [], []
    r2 = r if r2 is None else r2
    for i in range(n):
        a = 2 * math.pi * i / n
        vs += [(r * math.cos(a), r * math.sin(a), -h / 2), (r2 * math.cos(a), r2 * math.sin(a), h / 2)]
    for i in range(n):
        j = (i + 1) % n
        fs.append((2 * i, 2 * j, 2 * j + 1, 2 * i + 1))
    fs += [tuple(2 * i for i in reversed(range(n))), tuple(2 * i + 1 for i in range(n))]
    o = malla(name, vs, fs, m, padre, loc)
    o.rotation_euler = rot
    return o


def hueso(name, largo, ancho, alto, m, bisel=0.02):
    """vacío en la articulación con una caja que sale hacia +Y"""
    e = vacio(name)
    caja(name + "_c", (ancho, largo + min(ancho, alto) * 0.5, alto), (0, largo / 2, 0), m, e, bisel=bisel)
    return e


def orienta(a, b, arriba):
    """cuaternión con +Y de a a b y +Z lo más cerca posible de 'arriba'"""
    y = (V(b) - V(a)).normalized()
    z = V(arriba) - y * V(arriba).dot(y)
    z = z.normalized() if z.length > 1e-5 else y.orthogonal().normalized()
    x = y.cross(z)
    return Matrix((x, y, z)).transposed().to_quaternion()


def dos_huesos(a, b, l1, l2, polo):
    """codo o rodilla entre a y b; devuelve (articulación, extremo alcanzable)"""
    a, b = V(a), V(b)
    d = b - a
    L = min(d.length, (l1 + l2) * 0.999)
    u = d.normalized()
    b = a + u * L
    x = (l1 * l1 - l2 * l2 + L * L) / (2 * L)
    h = math.sqrt(max(l1 * l1 - x * x, 0))
    p = V(polo) - u * V(polo).dot(u)
    return a + u * x + p.normalized() * h, b


# ---------- materiales ----------
MUSLO, ESPIN, BRAZO, ANTE = .43, .41, .25, .285


def materiales():
    M = {}
    for n, c, r in (("negro", "#121218", .45), ("blanco", "#ECECF2", .5), ("sudadera", "#3A3F47", .95), ("forro", "#23262C", 1.0), ("vaquero", "#34436B", .9),
                    ("piel", "#E3BEA6", .72), ("parpado", "#D3A88E", .78), ("nariz", "#D9AE95", .72), ("grano", "#CB7466", .7), ("pelo", "#2E1E18", .7),
                    ("iris", "#1A120E", .3), ("boca", "#3A0D10", .8), ("labio", "#A8604F", .8), ("diente", "#F6F3EC", .4), ("lengua", "#C9565C", .6),
                    ("zapa", "#C9402F", .7), ("suela", "#EFEBE0", .8), ("suela2", "#D8D2C4", .85), ("puntera", "#F4F1E8", .7), ("cordon", "#F2F2F4", .7), ("logo", "#46E08A", .6)):
        M[n] = mat("jo_" + n, c, r)
    M["pasta"] = mat("jo_pasta", "#0B0B10", .22, coat=.6)
    M["ojo"] = mat("jo_ojo", "#F7F5F1", .35, emit="#FFFFFF", fuerza=.06)
    M["brillo_ojo"] = mat("jo_brillo_ojo", "#FFFFFF", .5, emit="#FFFFFF", fuerza=1.6)
    M["lata"] = mat("jo_lata", "#E8ECF2", .3, .2)
    M["lata_c"] = mat("jo_lata_c", "#19E07A", .35, .2, "#19E07A", .20)
    M["metal"] = mat("jo_metal", "#9A9CA8", .35, .8)
    M["casco"] = mat("jo_casco", "#F1F0EC", .38, coat=.35)
    M["casco_g"] = mat("jo_casco_g", "#2A2C33", .8)
    M["casco_v"] = mat("jo_casco_v", "#1FB868", .5, emit="#19E07A", fuerza=.35)
    return M


def lata(name, M, loc, rot=(0, 0, 0), color="lata_c"):
    e = vacio(name, loc, rot=rot)
    cilindro(name + "_a", 0.031, 0.118, (0, 0, 0), M["lata"], e)
    cilindro(name + "_b", 0.0318, 0.05, (0, 0, -0.008), M[color], e)
    cilindro(name + "_t", 0.031, 0.010, (0, 0, 0.064), M["metal"], e, r2=0.024)
    cilindro(name + "_u", 0.024, 0.010, (0, 0, -0.064), M["metal"], e, r2=0.031)
    # rayo en la banda
    for i in range(3):
        a = i * 2 * math.pi / 3
        caja(f"{name}_r{i}", (0.010, 0.004, 0.030), (0.0315 * math.cos(a), 0.0315 * math.sin(a), -0.008), M["blanco"], e, (0, 0.4, a + math.pi / 2))
    return e


# ---------- José ----------
def capucha(M, padre):
    """anillos de arco: exterior cerrado por detrás e interior para que tenga grosor"""
    def arco(hw, zb, zt, y, caida=0.0):
        pts = [(-hw * .62, zb), (-hw * .97, zb + .055), (-hw, zb + (zt - zb) * .50), (-hw * .88, zt - .085), (-hw * .46, zt - .012), (0, zt + .006),
               (hw * .46, zt - .012), (hw * .88, zt - .085), (hw, zb + (zt - zb) * .50), (hw * .97, zb + .055), (hw * .62, zb)]
        return [(x, y + caida * (z - zb), z) for x, z in pts]
    n = 11
    anillos = [arco(.150, -.005, .352, .020, -.30),       # interior al fondo
               arco(.152, -.018, .358, -.098, -.10),      # interior en el borde
               arco(.166, -.030, .376, -.112, -.10),      # borde
               arco(.178, -.045, .386, -.085, -.08),
               arco(.180, -.055, .388, .045),
               arco(.158, -.050, .372, .135),
               arco(.100, -.030, .325, .205),
               arco(.030, .040, .255, .235)]
    vs = [p for a in anillos for p in a]
    fs = [(r * n + i, r * n + i + 1, (r + 1) * n + i + 1, (r + 1) * n + i) for r in range(len(anillos) - 1) for i in range(n - 1)]
    fs.append(tuple((len(anillos) - 1) * n + i for i in range(n)))
    o = malla("capucha", vs, fs, M["sudadera"], padre)
    bm = bmesh.new(); bm.from_mesh(o.data)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free()
    o.data.materials.append(M["forro"])
    for p in o.data.polygons:
        if p.index < (n - 1): p.material_index = 1
    return o


NB = 11   # columnas de la boca


def forma_boca(w, ot, ob, sonrisa=0.0, sesgo=0.0, cuad=2.0, g=0.0022):
    """lista de (x, z_sup, z_inf) relativa al centro de la boca"""
    out = []
    for i in range(NB):
        u = -1 + 2 * i / (NB - 1)
        c = sonrisa * (u * u - .4) + sesgo * u + max(0, sesgo) * .6 * max(0, u) ** 2
        k = (1 - abs(u) ** cuad) ** (1 / cuad)
        out.append((w * u, c + g + ot * k, c - g - ob * k))
    return out


BOCAS = dict(
    chulo=forma_boca(.045, .000, .007, .015, .012),
    a=forma_boca(.040, .010, .034, .004, .002),
    e=forma_boca(.046, .008, .020, .010, .002, 2.6),
    o=forma_boca(.024, .016, .026, .000, .000),
    sonrisa=forma_boca(.050, .001, .009, .020, .003),
    feliz=forma_boca(.054, .002, .027, .020, .002, 2.4),
    mueca=forma_boca(.040, .001, .004, -.006, .004, 3.0),
)
BASE_BOCA = forma_boca(.036, .0, .0, .004, .0)


def boca(M, padre):
    """tres mallas (labio, hueco, dientes) con las mismas formas"""
    def tira(name, vsde, m, y):
        fs = [(i, i + 1, NB + i + 1, NB + i) for i in range(NB - 1)]
        o = malla(name, vsde(BASE_BOCA), fs, m, padre, (0, y, 0))
        o.shape_key_add(name="Basis")
        for k, f in BOCAS.items():
            sk = o.shape_key_add(name=k)
            sk.slider_max = 2
            for i, v in enumerate(vsde(f)):
                sk.data[i].co = v
        return o

    def hueco(f): return [(x, 0, zi) for x, zs, zi in f] + [(x, 0, zs) for x, zs, zi in f]
    def labio(f): return [(x * 1.13, 0, zi - .0045) for x, zs, zi in f] + [(x * 1.13, 0, zs + .0035) for x, zs, zi in f]
    def diente(f):
        r = []
        for x, zs, zi in f: r.append((x * .93, 0, zs - min(.013, max(0, (zs - zi) - .004) * .55)))
        return r + [(x * .93, 0, zs - .0008) for x, zs, zi in f]
    def lengua(f):
        c = f[NB // 2]
        alto = max(0, (c[1] - c[2]) - .012) * .36
        r = [(x * .74, 0, max(zi, c[2]) + .001) for x, zs, zi in f]
        return r + [(x * .74, 0, b[2] + alto * math.sqrt(max(0, 1 - (2 * i / (NB - 1) - 1) ** 2))) for i, ((x, zs, zi), b) in enumerate(zip(f, r))]
    return [tira("b_labio", labio, M["labio"], -.0008), tira("b_hueco", hueco, M["boca"], -.0020),
            tira("b_lengua", lengua, M["lengua"], -.0028), tira("b_diente", diente, M["diente"], -.0034)]


Z_OJO, Y_CARA = 0.178, -0.120


def cristal():
    """cristal de las gafas: deja ver el ojo y suma, flojo, el verde de su pantalla"""
    m = bpy.data.materials.new("jo_lente")
    nt = m.node_tree
    nt.nodes.clear()
    o, a, t, e = (nt.nodes.new(k) for k in ("ShaderNodeOutputMaterial", "ShaderNodeAddShader", "ShaderNodeBsdfTransparent", "ShaderNodeEmission"))
    nt.links.new(t.outputs[0], a.inputs[0]); nt.links.new(e.outputs[0], a.inputs[1]); nt.links.new(a.outputs[0], o.inputs[0])
    t.inputs[0].default_value = (.93, .97, .96, 1)
    e.name = "reflejo"
    e.inputs["Color"].default_value, e.inputs["Strength"].default_value = (*srgb("#2BE07F"), 1), .0
    m.surface_render_method = "BLENDED"
    return m


def calavera(M, padre, loc, r, lado):
    """pegatina en la tapa del casco: calavera pequeña de cuadritos, en el plano YZ"""
    dib = [".#####.", "#######", "#..#..#", "#..#..#", "###.###", ".#####.", ".#.#.#."]
    n, p = 7, 2 * r / 7
    vs, fs = [], []
    for j, f in enumerate(dib):
        for i, c in enumerate(f):
            if c != "#": continue
            y, z = (i - n / 2) * p, (n / 2 - j - 1) * p
            k = len(vs)
            vs += [(0, y, z), (0, y + p, z), (0, y + p, z + p), (0, y, z + p)]
            fs.append((k, k + 1, k + 2, k + 3) if lado > 0 else (k + 3, k + 2, k + 1, k))
    return malla("calavera", vs, fs, M["negro"], padre, loc)


def cascos(M, h):
    """por encima de la capucha. Cada mitad cuelga de un pivote en la coronilla: girarlo separa ese casco de la oreja. Su izquierda es +X"""
    P = {}
    for s in (-1, 1):
        e = P[s] = vacio(f"casco_piv{s}", (0, .020, .418), h)
        n, vs, fs = 12, [], []
        R, H = .212, .250                                       # media elipse: de la coronilla a la oreja
        for i in range(n + 1):
            a = i / n * math.pi / 2 * .98
            x, z = R * math.sin(a), H * (math.cos(a) - 1)
            nx, nz = math.sin(a) / R, math.cos(a) / H
            l = math.hypot(nx, nz); nx, nz = nx / l, nz / l
            for y, d in ((-.026, -.004), (-.026, .012), (.026, .012), (.026, -.004)):
                vs.append((s * (x + nx * d), y, z + nz * d))
        for i in range(n):
            for j in range(4):
                q = (4 * i + j, 4 * i + (j + 1) % 4, 4 * i + 4 + (j + 1) % 4, 4 * i + 4 + j)
                fs.append(q if s > 0 else q[::-1])
        fs.append((3, 2, 1, 0) if s > 0 else (0, 1, 2, 3))
        malla(f"ca_banda{s}", vs, fs, M["casco"], e, liso=False)
        c = vacio(f"casco_c{s}", (s * .212, 0, -.262), e)
        cilindro(f"ca_alm{s}", .074, .034, (-s * .010, 0, 0), M["casco_g"], c, (0, math.pi / 2, 0), n=20)
        cilindro(f"ca_tapa{s}", .070, .036, (s * .024, 0, 0), M["casco"], c, (0, math.pi / 2, 0), n=20, **({"r2": .060} if s > 0 else {"r2": .070}))
        if s < 0:                                               # el cono del otro lado, al revés
            o = bpy.data.objects[f"ca_tapa{s}"]; o.rotation_euler = (0, -math.pi / 2, 0); o.data = bpy.data.objects.get("ca_tapa1").data if bpy.data.objects.get("ca_tapa1") else o.data
        cilindro(f"ca_aro{s}", .0755, .007, (s * .0085, 0, 0), M["casco_v"], c, (0, math.pi / 2, 0), n=20)
        caja(f"ca_brazo{s}", (.020, .032, .060), (s * .010, 0, .078), M["casco_g"], c, bisel=.005)
        calavera(M, c, (s * .0425, 0, .004), .038, s)
    return P


def jose(M):
    P = dict(L=(BRAZO, ANTE, MUSLO, ESPIN))
    # --- torso (origen en la cadera, +Z por la espalda) ---
    t = P["torso"] = vacio("jo_torso")
    caja("t_cadera", (.33, .24, .17), (0, 0, .03), M["vaquero"], t, bisel=.03)
    caja("t_bajo", (.385, .265, .05), (0, 0, .105), M["forro"], t, bisel=.015)
    caja("t_tripa", (.40, .275, .24), (0, 0, .235), M["sudadera"], t, bisel=.035)
    caja("t_pecho", (.43, .265, .22), (0, .005, .415), M["sudadera"], t, bisel=.045)
    caja("t_cuello", (.30, .25, .075), (0, .01, .535), M["sudadera"], t, bisel=.03)
    caja("t_cuello2", (.12, .12, .12), (0, .0, .57), M["piel"], t, bisel=.02)
    vs = [(-.13, -.146, .125), (.13, -.146, .125), (.13, -.146, .20), (.075, -.146, .275), (-.075, -.146, .275), (-.13, -.146, .20)]
    vs += [(x, -.128, z) for x, y, z in vs]
    malla("t_bolsillo", vs, [(0, 1, 2, 3, 4, 5)] + [(i, i + 6, (i + 1) % 6 + 6, (i + 1) % 6) for i in range(6)], M["sudadera"], t)
    for s in (-1, 1):
        caja(f"t_cost{s}", (.006, .006, .098), (s * .1035, -.147, .2375), M["forro"], t, (0, s * -.64, 0))
    texto("t_logo", ">_", .105, (0, -.1295, .405), M["logo"], t, fuente=MONO, grosor=.002)
    P["cordones"] = []
    for s in (-1, 1):
        c = vacio(f"cordon{s}", (s * .062, -.128, .515), t)
        caja(f"cor{s}", (.010, .010, .13), (0, -.004, -.065), M["blanco"], c, bisel=.003)
        caja(f"corp{s}", (.013, .013, .026), (0, -.004, -.140), M["logo"], c, bisel=.003)
        P["cordones"].append(c)
    # --- cabeza (origen en la nuca-cuello) ---
    h = P["cabeza"] = vacio("jo_cabeza")
    cr = caja("c_craneo", (.252, .235, .315), (0, 0, .165), M["piel"], h, bisel=.012)
    for v in cr.data.vertices:                                # la nuca, más estrecha: las esquinas asomaban por la capucha
        if v.co.y > .02: v.co.x *= .84; v.co.z = min(v.co.z, .120)
    P["mandibula"] = vacio("jo_mandibula", (0, 0, .040), h)
    caja("c_mandibula", (.2505, .234, .066), (0, 0, 0), M["piel"], P["mandibula"], bisel=.012)
    caja("c_nariz", (.034, .030, .052), (0, -.130, .118), M["nariz"], h, (.18, 0, 0), bisel=.006)
    for x, z in [(-.088, .092), (-.074, .074), (.092, .100)]:
        caja(f"grano{x}", (.007, .003, .007), (x, Y_CARA - .0015, z), M["grano"], h, bisel=.001)
    P["pelo"] = []
    for i, (x, z, w, l, a) in enumerate([(-.098, .310, .052, .070, .30), (-.058, .318, .056, .082, .16), (-.012, .322, .060, .096, -.06),
                                         (.036, .322, .056, .078, -.18), (.080, .316, .054, .088, -.30), (.108, .300, .036, .100, -.12)]):
        e = vacio(f"mechon{i}", (x, -.112, z), h, (0, a, 0))
        q = .30
        malla(f"mech{i}", [(-w / 2, -.028, 0), (w / 2, -.028, 0), (w * q / 2, -.022, -l), (-w * q / 2, -.022, -l),
                           (-w / 2, .020, 0), (w / 2, .020, 0), (w * q / 2, -.006, -l), (-w * q / 2, -.006, -l)],
              [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], M["pelo"], e)
        P["pelo"].append((e, a))
    caja("c_pelo", (.190, .19, .05), (0, 0, .325), M["pelo"], h, bisel=.015)
    P["ojos"], P["iris"], P["parp"], P["parpi"], P["cejas"] = [], [], [], [], []
    for s in (-1, 1):
        o = vacio(f"ojo{s}", (s * .062, Y_CARA - .003, Z_OJO), h)
        caja(f"ojo_b{s}", (.056, .008, .046), (0, 0, 0), M["ojo"], o, bisel=.004)
        ir = vacio(f"iris{s}", (0, -.005, 0), h)
        caja(f"iris_c{s}", (.024, .004, .028), (0, 0, 0), M["iris"], ir, bisel=.002)
        caja(f"iris_b{s}", (.007, .002, .008), (.005, -.0025, .007), M["brillo_ojo"], ir)
        pa = vacio(f"parp{s}", (s * .062, Y_CARA - .006, Z_OJO + .026), h)
        caja(f"parp_c{s}", (.062, .016, .052), (0, 0, -.026), M["parpado"], pa)
        pi = vacio(f"parpi{s}", (s * .062, Y_CARA - .006, Z_OJO - .026), h)
        caja(f"parpi_c{s}", (.062, .014, .052), (0, 0, .026), M["parpado"], pi)
        ce = vacio(f"ceja{s}", (s * .062, Y_CARA - .007, .236), h)
        caja(f"ceja_c{s}", (.074, .014, .017), (0, 0, 0), M["pelo"], ce, bisel=.004)
        P["ojos"].append(o); P["iris"].append(ir); P["parp"].append(pa); P["parpi"].append(pi); P["cejas"].append(ce)
    P["medida_ojo"], P["z_ceja"] = .026, .236
    b = P["boca_e"] = vacio("jo_boca", (.004, Y_CARA - .0005, .060), h)
    P["boca"] = boca(M, b)
    # gafas de pasta
    g = P["gafas"] = vacio("gafas", (0, -.151, Z_OJO), h)
    lw, lh, gr, cx = .100, .080, .012, .0665
    P["lente"] = cristal()
    for s in (-1, 1):
        for n_, sz, lo in [("s", (lw + 2 * gr, .016, gr * 1.25), (0, 0, lh / 2 + gr / 2)), ("i", (lw + 2 * gr, .014, gr), (0, 0, -lh / 2 - gr / 2)),
                           ("a", (gr, .014, lh + gr), (-lw / 2 - gr / 2, 0, 0)), ("b", (gr, .014, lh + gr), (lw / 2 + gr / 2, 0, 0))]:
            caja(f"g_{n_}{s}", sz, (s * cx + lo[0], 0, lo[2]), M["pasta"], g, bisel=.0035)
        o = malla(f"g_lente{s}", [(-lw / 2, 0, -lh / 2), (lw / 2, 0, -lh / 2), (lw / 2, 0, lh / 2), (-lw / 2, 0, lh / 2)], [(0, 1, 2, 3)], P["lente"], g, (s * cx, .001, 0))
        o.visible_shadow = False
        caja(f"g_patilla{s}", (.010, .17, .014), (s * .127, .085, lh / 2 - .008), M["pasta"], g, bisel=.003)
    caja("g_puente", (.034, .016, .014), (0, -.001, .016), M["pasta"], g, bisel=.004)
    # brillo dibujado en diagonal, que da cristal
    mb = bpy.data.materials.new("jo_brillo"); nt = mb.node_tree; nt.nodes.clear()
    o_, a_, t_, e_ = (nt.nodes.new(k) for k in ("ShaderNodeOutputMaterial", "ShaderNodeAddShader", "ShaderNodeBsdfTransparent", "ShaderNodeEmission"))
    nt.links.new(t_.outputs[0], a_.inputs[0]); nt.links.new(e_.outputs[0], a_.inputs[1]); nt.links.new(a_.outputs[0], o_.inputs[0])
    e_.inputs["Strength"].default_value = .22
    mb.surface_render_method = "BLENDED"
    for s in (-1, 1):
        for x0, w in ((-.034, .012), (-.014, .005)):
            q = malla(f"g_br{s}{w}", [(x0, 0, -.030), (x0 + w, 0, -.030), (x0 + w + .030, 0, .036), (x0 + .030, 0, .036)], [(0, 1, 2, 3)], mb, g, (s * cx, -.0055, 0))
            q.visible_shadow = False
    capucha(M, h)
    P["casco_piv"] = cascos(M, h)
    # --- brazos y piernas ---
    P["brazo"], P["ante"], P["mano"] = {}, {}, {}
    for lado, k in ((-1, "izq"), (1, "der")):
        P["brazo"][k] = hueso("jo_brazo_" + k, BRAZO, .125, .125, M["sudadera"], .03)
        a = P["ante"][k] = vacio("jo_ante_" + k)
        caja("jo_an" + k, (.116, ANTE + .02, .110), (0, ANTE / 2 - .035, 0), M["sudadera"], a, bisel=.026, seg=3)
        caja("jo_pu" + k, (.106, .050, .092), (0, ANTE - .030, 0), M["forro"], a, bisel=.012)
        q = P["mano"][k] = mano("jo_mano_" + k, lado, M["piel"], M["sudadera"], largo_manga=.05)
        for x in ("_puno", "_manga"): bpy.data.objects.remove(bpy.data.objects["jo_mano_" + k + x])
        q["raiz"].scale = (1.18,) * 3
    P["muslo"], P["espin"], P["pie"] = {}, {}, {}
    for k in ("izq", "der"):
        P["muslo"][k] = hueso("jo_muslo_" + k, MUSLO, .155, .155, M["vaquero"], .03)
        P["espin"][k] = hueso("jo_espin_" + k, ESPIN, .125, .125, M["vaquero"], .025)
        f = P["pie"][k] = vacio("jo_pie_" + k)                   # origen en el tobillo, +Y hacia la punta, +Z empeine
        caja("z_a" + k, (.112, .27, .085), (0, .065, -.030), M["zapa"], f, bisel=.022)
        caja("z_t" + k, (.108, .10, .10), (0, -.020, .030), M["zapa"], f, bisel=.02)
        caja("z_s" + k, (.120, .285, .032), (0, .065, -.082), M["suela"], f, bisel=.008)
        for i, (y, w) in enumerate(((-.050, .084), (-.018, .084), (.074, .088), (.107, .098), (.140, .098), (.173, .088))):      # tacos rojos, tacón y puntera con el puente vacío: de frente tiene que leerse "zapatilla"
            caja(f"z_d{i}{k}", (w, .025, .006), (0, y, -.0985), M["zapa"], f, bisel=.002)
        caja("z_p" + k, (.104, .05, .040), (0, .185, -.045), M["puntera"], f, bisel=.012)
        caja("z_l" + k, (.1135, .05, .014), (0, .06, -.035), M["puntera"], f, (.5, 0, 0), bisel=.003)
        for i in range(3):
            caja(f"z_c{i}{k}", (.06, .010, .008), (0, .045 + i * .030, .015 - i * .003), M["cordon"], f, bisel=.002)
    P["lata"] = lata("jo_lata", M, (0, 0, 0))
    for o in list(P["lata"].children):                           # algo más grande, que se lea en un móvil
        o.location, o.scale = o.location * 1.25, (1.25,) * 3
    return P
