"""José, su silla y su cuarto, copiados de factura-aws/escena_jose.py sin la historia de aquel vídeo (ni el agujero del techo, ni 2054, ni la lata que gotea).

  materiales() → M · cuarto(M, mp) → R · silla(M) → Si · jose(M) → P         mp = material de la pantalla del monitor
Aquí no hay tiempos: la actuación, las luces y la cámara están en escena_jose.py.
Ejes del cuerpo de José: mira a -Y local, su izquierda es +X, arriba +Z. En el mundo mira a -X y su izquierda da a la cámara (-Y).
"""
from comun import *
import bmesh

MORADO, CIAN, SOL = "#8B00FF", "#00FFFF", "#FFD9A0"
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


def normales(o):
    bm = bmesh.new(); bm.from_mesh(o.data)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free()
    return o


def cajas(name, lista, m, padre=None, bisel=0.0):
    """muchas cajas en una malla: [(tamaño, centro[, matriz])]"""
    bm = bmesh.new()
    for it in lista:
        r = it[2] if len(it) > 2 else Matrix()
        g = bmesh.ops.create_cube(bm, size=1, matrix=Matrix.Translation(it[1]) @ r.to_4x4() @ Matrix.Diagonal((*it[0], 1)))
        if bisel:
            bmesh.ops.bevel(bm, geom=list({e for v in g["verts"] for e in v.link_edges}), offset=min(bisel, min(it[0]) * 0.45), segments=1, affect="EDGES")
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me); bm.free()
    me.materials.append(m)
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    o.parent = padre
    return o


def aditivo(name, col, fuerza_):
    """transparente que suma luz: rayo de sol y brillo de los cristales. Devuelve (material, emisión)"""
    m = bpy.data.materials.new(name)
    nt = m.node_tree
    nt.nodes.clear()
    o, a, t, e = (nt.nodes.new(k) for k in ("ShaderNodeOutputMaterial", "ShaderNodeAddShader", "ShaderNodeBsdfTransparent", "ShaderNodeEmission"))
    nt.links.new(t.outputs[0], a.inputs[0]); nt.links.new(e.outputs[0], a.inputs[1]); nt.links.new(a.outputs[0], o.inputs[0])
    e.inputs["Color"].default_value, e.inputs["Strength"].default_value = (*srgb(col), 1), fuerza_
    m.surface_render_method = "BLENDED"
    return m, e


# ---------- materiales ----------
def materiales():
    M = {}
    M["pared"] = mat("pared", "#8A86A6", 0.95)
    M["zocalo"] = mat("zocalo", "#D8D8E4", 0.6)
    M["suelo"] = mat("suelo", "#4A3A3C", 0.55)
    M["alfombra"] = mat("alfombra", "#2B2A3C", 1.0)
    M["mesa"] = mat("mesa", "#34303F", 0.45)
    M["mesa_osc"] = mat("mesa_osc", "#22232C", 0.6)
    M["negro"] = mat("negro", "#121218", 0.45)
    M["gris"] = mat("gris", "#3B3D49", 0.5)
    M["blanco"] = mat("blanco", "#ECECF2", 0.5)
    M["metal"] = mat("metal", "#9A9CA8", 0.35, 0.8)
    M["sudadera"] = mat("sudadera", "#B9BDCB", 0.95)
    M["forro"] = mat("forro", "#5D6072", 1.0)
    M["vaquero"] = mat("vaquero", "#2A3352", 0.9)
    M["piel"] = mat("piel_jose", "#D9A17C", 0.75)
    M["parpado"] = mat("parpado", "#C48A66", 0.8)
    M["nariz"] = mat("nariz", "#CF946F", 0.75)
    M["grano"] = mat("grano", "#C2604F", 0.7)
    M["pelo"] = mat("pelo", "#2A1B16", 0.7)
    M["pelo_foto"] = mat("pelo_foto", "#2A1B16", 0.7)
    M["pasta"] = mat("pasta", "#0B0B10", 0.22, coat=0.6)
    M["ojo"] = mat("ojo", "#F4F2EE", 0.35, emit="#FFFFFF", fuerza=0.0)
    M["iris"] = mat("iris", "#1A120E", 0.3)
    M["boca"] = mat("boca", "#3A0D10", 0.8)
    M["labio"] = mat("labio", "#8E4A3A", 0.8)
    M["diente"] = mat("diente", "#F6F3EC", 0.4)
    M["lengua"] = mat("lengua", "#C04A50", 0.6)
    M["silla"] = mat("silla", "#17181F", 0.5, coat=0.15)
    M["silla_b"] = mat("silla_b", "#E9E9F0", 0.5)
    M["silla_m"] = mat("silla_m", "#8A2BE0", 0.5)
    M["zapa"] = mat("zapa", "#23242E", 0.7)
    M["suela"] = mat("suela", "#2C2A3A", 0.8)
    M["lata"] = mat("lata", "#E8ECF2", 0.3, 0.2)
    M["lata_c"] = mat("lata_c", "#19E07A", 0.35, 0.2, "#19E07A", 0.25)
    M["celo"] = mat("celo", "#E7E2C4", 0.35, coat=0.4)
    # luces de colores
    M["led_m"] = mat("led_m", "#1B1626", 0.5, emit=MORADO, fuerza=7)
    M["led_mx"] = mat("led_mx", "#1B1626", 0.5, emit=MORADO, fuerza=7)
    M["led_c"] = mat("led_c", "#12202A", 0.5, emit=CIAN, fuerza=3.5)
    M["led_cx"] = mat("led_cx", "#12202A", 0.5, emit=CIAN, fuerza=3.5)
    M["reloj"] = mat("reloj", "#000000", 0.5, emit="#FF3B30", fuerza=3.0)
    M["led_b"] = mat("led_b", "#000000", 0.5, emit="#FFFFFF", fuerza=2.2)
    # mañana
    M["dia"] = mat("dia", "#000000", 1.0, emit=SOL, fuerza=1.5)
    M["persiana"] = mat("persiana", "#6E6788", 0.8)
    return M


def mat_lente():
    """cristal: deja ver el ojo y suma, flojo, el azul del monitor"""
    m, em = aditivo("lente", "#1C3FA0", .3)
    return m, em, next(n for n in m.node_tree.nodes if n.type == "BSDF_TRANSPARENT")


# ---------- cuarto ----------
PARED_Y, TECHO_Z = 1.18, 2.67
GIRO_MON = 6
ANm, ALm = 0.74, 0.74 * 9 / 16


def lata(name, M, loc, rot=(0, 0, 0), color="lata_c", padre=None):
    e = vacio(name, loc, padre, rot)
    cilindro(name + "_a", 0.031, 0.118, (0, 0, 0), M["lata"], e)
    cilindro(name + "_b", 0.0318, 0.05, (0, 0, -0.008), M[color], e)
    cilindro(name + "_t", 0.031, 0.010, (0, 0, 0.064), M["metal"], e, r2=0.024)
    cilindro(name + "_u", 0.024, 0.010, (0, 0, -0.064), M["metal"], e, r2=0.031)
    for i in range(3):
        a = i * 2 * math.pi / 3
        caja(f"{name}_r{i}", (0.010, 0.004, 0.030), (0.0315 * math.cos(a), 0.0315 * math.sin(a), -0.008), M["blanco"], e, (0, 0.4, a + math.pi / 2))
    return e


def cuarto(M, mp):
    R = {}
    caja("suelo", (6, 6, 0.1), (0, 0, -0.05), M["suelo"])
    for i in range(14):
        caja(f"junta{i}", (6, 0.008, 0.002), (0, -2.6 + i * 0.28, 0.0005), M["negro"])
    caja("pared", (6, 0.1, 2.9), (0, PARED_Y + 0.05, 1.4), M["pared"])
    caja("pared_d", (0.1, 6, 2.9), (2.25, 0, 1.4), M["pared"])
    caja("techo", (6, 6, .08), (0, 0, TECHO_Z + .04), M["pared"])
    caja("zocalo", (6, 0.02, 0.10), (0, PARED_Y - 0.01, 0.05), M["zocalo"], bisel=0.004)
    caja("zocalo_d", (0.02, 6, 0.10), (2.19, 0, 0.05), M["zocalo"], bisel=0.004)
    caja("alfombra", (2.0, 1.7, 0.016), (0.25, -0.35, 0.008), M["alfombra"], bisel=0.006)
    caja("alfombra_b", (1.86, 1.56, 0.004), (0.25, -0.35, 0.017), M["silla_m"])
    caja("alfombra_c", (1.80, 1.50, 0.005), (0.25, -0.35, 0.018), M["alfombra"])

    # tira led en la moldura, a trozos
    caja("moldura", (6, 0.05, 0.05), (0, PARED_Y - 0.03, 2.30), M["blanco"], bisel=0.008)
    for k in range(12):
        caja(f"led_pared{k}", (.5, 0.014, 0.018), (-2.75 + k * .5, PARED_Y - 0.03, 2.265), M["led_mx" if k % 3 else "led_m"])

    # mesa en L: ala del fondo y ala donde apoya los pies
    caja("mesa_a", (2.3, 0.62, 0.035), (-0.55, 0.84, 0.735), M["mesa"], bisel=0.006)
    caja("mesa_b", (0.76, 1.05, 0.035), (-0.95, 0.06, 0.735), M["mesa"], bisel=0.006)       # 14 cm más larga que en guardia-3am: allí los pies no llegaban a apoyar
    for k in range(4, 8):                                # el resto queda debajo del ala
        caja(f"led_mesa{k}", (.285, 0.010, 0.012), (-1.69 + (k + .5) * .285, 0.535, 0.712), M["led_cx" if k in (0, 2, 3, 5, 7) else "led_c"])
    caja("cajonera", (0.56, 0.44, 0.68), (-1.02, -0.18, 0.375), M["mesa_osc"], bisel=0.008)
    for i in range(3):
        caja(f"cajon{i}", (0.50, 0.014, 0.195), (-1.02, -0.405, 0.15 + i * 0.215), M["gris"], bisel=0.005)
        caja(f"tirador{i}", (0.16, 0.014, 0.012), (-1.02, -0.418, 0.20 + i * 0.215), M["metal"], bisel=0.003)
    caja("pata_a", (0.04, 0.56, 0.72), (0.57, 0.84, 0.36), M["mesa_osc"])

    # monitor principal en su brazo. Mismo pie; solo gira de 20 a 6 grados para que se lea
    mon = vacio("monitor", (-0.30, 0.50, 1.30), rot=(rad(-3), 0, rad(GIRO_MON)))
    caja("mon_marco", (ANm + 0.026, 0.028, ALm + 0.030), (0, 0.018, -0.002), M["negro"], mon, bisel=0.006)
    caja("mon_tras", (0.36, 0.05, 0.24), (0, 0.05, 0), M["gris"], mon, bisel=0.012)
    plano("mon_pantalla", ANm, ALm, (0, 0.003, 0), mp, mon, (math.pi / 2, 0, 0))
    caja("mon_led", (0.02, 0.004, 0.004), (0, 0.002, -ALm / 2 - 0.010), M["led_c"], mon)
    caja("mon_brazo", (0.05, 0.05, 0.52), (-0.27, 0.70, 1.02), M["gris"], bisel=0.008)
    caja("mon_pie", (0.24, 0.20, 0.02), (-0.27, 0.70, 0.762), M["gris"], bisel=0.006)
    caja("mon_codo", (0.05, 0.16, 0.05), (-0.27, 0.62, 1.26), M["gris"], bisel=0.008)

    # teclado mecánico inclinado, teclas de colores
    tec = vacio("teclado", (-0.36, 0.60, 0.768), rot=(rad(13), 0, rad(6)))
    caja("tec_base", (0.40, 0.15, 0.022), (0, 0, 0), M["negro"], tec, bisel=0.005)
    cols = ["#8B00FF", "#C400FF", "#4060FF", "#00B4FF", "#00FFFF", "#40FFB0"]
    R["teclas"] = [mat(f"tecla{i}", "#D8D8E8", 0.5, emit=c, fuerza=1.6) for i, c in enumerate(cols)]
    for r in range(4):
        for k in range(15):
            caja(f"tk{r}_{k}", (0.021, 0.026, 0.014), (-0.184 + k * 0.0263, -0.050 + r * 0.033, 0.016), R["teclas"][min(5, k * 6 // 15)], tec, bisel=0.003, seg=1)

    # torre con ventiladores de luz, abajo a la izquierda. Las aspas giran
    tor = vacio("torre", (-0.42, 0.10, 0.02), rot=(0, 0, rad(12)))
    caja("tor_caja", (0.44, 0.21, 0.46), (0, 0, 0.25), M["negro"], tor, bisel=0.010)
    caja("tor_cristal", (0.38, 0.006, 0.38), (0.01, -0.106, 0.26), mat("cristal", "#0A0A14", 0.08, coat=1.0), tor, bisel=0.002)
    R["aspas"] = []
    for i, (x, z, mk) in enumerate([(-0.115, 0.34, "led_c"), (-0.115, 0.19, "led_mx"), (0.10, 0.34, "led_mx")]):
        for s in range(12):
            a = s * math.pi / 6
            caja(f"fan{i}_{s}", (0.031, 0.005, 0.010), (x + 0.056 * math.cos(a), -0.111, z + 0.056 * math.sin(a)), M[mk], tor, (0, -a + math.pi / 2, 0))
        asp = vacio(f"aspas{i}", (x, -0.110, z), tor)
        for s in range(3):
            caja(f"asp{i}_{s}", (0.092, 0.003, 0.014), (0, 0, 0), M["gris"], asp, (0, s * math.pi / 3, 0))
        R["aspas"].append(asp)
    caja("gpu", (0.24, 0.005, 0.05), (0.05, -0.111, 0.17), M["gris"], tor, bisel=0.002)
    caja("gpu_led", (0.18, 0.004, 0.007), (0.05, -0.1145, 0.17), M["led_b"], tor)
    R["torre"] = tor

    # póster: invasor de píxeles propio
    pos = vacio("poster", (-0.24, PARED_Y - 0.012, 1.93), rot=(0, rad(-1.5), 0))
    caja("pos_papel", (0.50, 0.008, 0.62), (0, 0, 0), mat("pos_papel", "#191430", 0.7), pos)
    caja("pos_banda", (0.50, 0.002, 0.135), (0, -0.005, -0.2425), mat("pos_banda", "#F2F0FA", 0.7), pos)
    dib = ["..#.....#..", "...#...#...", "..#######..", ".##.###.##.", "###########", "#.#######.#", "#.#.....#.#", "...##.##..."]
    mpx = mat("pos_px", "#5CF2E2", 0.7)
    for r, l in enumerate(dib):
        for c, ch in enumerate(l):
            if ch == "#":
                caja(f"px{r}_{c}", (0.034, 0.003, 0.034), ((c - 5) * 0.034, -0.006, 0.20 - r * 0.034), mpx, pos)
    texto("pos_t", "NO ES UN BUG", 0.115, (0, -0.0075, -0.250), mat("pos_txt", "#191430", 0.7), pos, grosor=0.0005)

    # empleado del mes: la foto de José pegada con celo encima de la de Carlos, que asoma por detrás
    cua = vacio("cuadro", (0.25, PARED_Y - 0.015, 1.97), rot=(0, rad(2.5), 0))
    papel, papel2 = mat("papel", "#ECECF2", 0.6), mat("papel2", "#F6F5F0", 0.6)
    caja("cu_marco", (0.27, 0.022, 0.35), (0, 0, 0), mat("dorado", "#C99A3A", 0.4, 0.5), cua, bisel=0.005)
    caja("cu_papel", (0.235, 0.004, 0.315), (0, -0.011, 0), papel, cua)
    caja("cu_fondo", (0.17, 0.003, 0.17), (0, -0.013, 0.045), mat("cu_f", "#7FD8C4", 0.8), cua)
    caja("cu_hombros", (0.13, 0.004, 0.045), (0, -0.015, -0.017), mat("cu_cam", "#A3362A", 0.8), cua)
    caja("cu_cara0", (0.070, 0.004, 0.078), (0, -0.0155, 0.043), M["piel"], cua)
    caja("cu_gorro", (0.088, 0.005, 0.040), (0, -0.016, 0.098), mat("cu_gorro", "#E0A526", 0.8), cua)
    foto = vacio("foto", (0.012, -0.0195, 0.048), cua, (0, rad(-9), 0))
    foto.scale = (.92,) * 3
    caja("fo_papel", (0.150, 0.0025, 0.165), (0, 0, 0), papel2, foto)
    ffo = mat("fo_f", "#7FA6D8", 0.8)
    caja("fo_fondo", (0.132, 0.002, 0.140), (0, -0.0015, 0.004), ffo, foto)
    caja("fo_hombros", (0.110, 0.003, 0.034), (0, -0.003, -0.049), M["sudadera"], foto)
    caja("fo_cara", (0.060, 0.004, 0.068), (0, -0.004, 0.002), M["piel"], foto)
    caja("fo_pelo", (0.070, 0.005, 0.024), (0, -0.005, 0.040), M["pelo_foto"], foto)
    for s in (-1, 1):
        caja(f"fo_g{s}", (0.027, 0.003, 0.020), (s * 0.0165, -0.0075, 0.010), M["pasta"], foto)
    caja("fo_boca", (0.030, 0.003, 0.007), (0.002, -0.0075, -0.017), M["diente"], foto, (0, -0.15, 0))
    for x, z, a in ((-.066, .078, .8), (.066, .078, -.8), (-.062, -.078, -.8), (.066, -.076, .8)):
        caja(f"celo{x}{z}", (0.052, 0.0012, 0.018), (x, -0.0032, z), M["celo"], foto, (0, a, 0))
    texto("cu_t1", "BECARIO", 0.050, (0, -0.014, -0.078), M["negro"], cua, grosor=0.0005)
    texto("cu_t2", "DEL MES", 0.050, (0, -0.014, -0.121), M["negro"], cua, grosor=0.0005)
    R["papeles"] = (papel, papel2, ffo)

    # balda con reloj digital, libros
    caja("balda", (0.62, 0.20, 0.025), (0.32, PARED_Y - 0.10, 1.62), M["blanco"], bisel=0.004)
    prop("P_libros", (0.13, PARED_Y - 0.10, 1.633), 0, 0.85)
    caja("rel_c", (0.24, 0.07, 0.10), (0.42, PARED_Y - 0.13, 1.684), M["negro"], bisel=0.010)
    texto("rel_t", "09:02", 0.085, (0.42, PARED_Y - 0.167, 1.682), M["reloj"], fuente="DIN Alternate Bold.ttf", grosor=0.001)

    # ventana con la persiana bajada: la mañana se cuela por las rendijas
    vx, vz, vw, vh = 1.22, 1.62, 0.86, 1.10
    caja("ven_dia", (vw, 0.01, vh), (vx, PARED_Y - 0.002, vz), M["dia"])
    nl = 21
    paso = vh / nl
    cajas("persiana", [((vw - .03, .010, paso - .0065), (vx, PARED_Y - .016, vz + vh / 2 - paso * (k + .5)), Matrix.Rotation(rad(-7), 3, "X")) for k in range(nl)], M["persiana"], bisel=.002)
    for dx, dz, sx, sz in [(0, vh / 2, vw + .1, .05), (0, -vh / 2, vw + .16, .05), (-vw / 2, 0, .05, vh), (vw / 2, 0, .05, vh)]:
        caja(f"marco{dx}{dz}", (sx, 0.06, sz), (vx + dx, PARED_Y - 0.03, vz + dz), M["blanco"], bisel=0.006)
    caja("cinta_per", (.022, .006, .95), (vx + vw / 2 - .055, PARED_Y - .030, vz - .02), M["zocalo"])

    # desorden
    lata("lata1", M, (0.02, 0.66, 0.822))
    lata("lata2", M, (0.12, 0.72, 0.822), color="silla_m")
    lata("lata3", M, (0.30, 0.64, 0.786), (math.pi / 2, 0, 0.5))
    lata("lata4", M, (0.12, -0.74, 0.050), (math.pi / 2, 0, 1.0))
    lata("lata5", M, (0.92, -0.62, 0.050), (math.pi / 2, 0, -0.4), color="silla_m")
    prop("P_cajapizza", (-0.36, -0.86, 0.022), 0.5, 1.0)
    prop("P_porcion", (-0.36, -0.86, 0.032), 0.9, 1.0)
    prop("P_planta", (1.72, 0.80, 0.0), 0.4, 1.2)
    return R


def silla(M):
    B = vacio("silla_base")            # sobre el suelo
    for i in range(5):
        a = i * 2 * math.pi / 5 + 0.3
        caja(f"si_p{i}", (0.30, 0.055, 0.035), (0.15 * math.cos(a), 0.15 * math.sin(a), 0.095), M["silla"], B, (0, 0.10, a), bisel=0.008)
        cilindro(f"si_r{i}", 0.032, 0.040, (0.29 * math.cos(a), 0.29 * math.sin(a), 0.036), M["negro"], B, (math.pi / 2, 0, a), n=10)
    cilindro("si_gas", 0.028, 0.26, (0, 0, 0.22), M["metal"], B)
    A_ = vacio("silla_asiento", (0, 0, 0.36), B)   # mira a -Y local, como el cuerpo
    caja("si_as", (0.44, 0.50, 0.095), (0, -0.02, 0.05), M["silla"], A_, bisel=0.022)
    caja("si_as2", (0.24, 0.47, 0.02), (0, -0.03, 0.098), M["silla_b"], A_, bisel=0.008)
    for s in (-1, 1):
        caja(f"si_al{s}", (0.075, 0.46, 0.085), (s * 0.215, -0.03, 0.095), M["silla_m"], A_, (0, s * -0.25, 0), bisel=0.02)
        caja(f"si_br{s}", (0.040, 0.050, 0.23), (s * 0.285, 0.04, 0.17), M["negro"], A_, bisel=0.008)
        caja(f"si_ap{s}", (0.080, 0.27, 0.032), (s * 0.290, -0.02, 0.292), M["silla"], A_, bisel=0.012)
    R = vacio("silla_respaldo", (0, 0.23, 0.08), A_)
    caja("si_re", (0.44, 0.085, 0.74), (0, 0.03, 0.38), M["silla"], R, bisel=0.025)
    caja("si_re2", (0.30, 0.085, 0.24), (0, 0.03, 0.83), M["silla"], R, bisel=0.030)
    caja("si_fr", (0.085, 0.02, 0.80), (0, -0.018, 0.44), M["silla_b"], R, bisel=0.006)
    caja("si_tr", (0.10, 0.02, 0.86), (0, 0.078, 0.45), M["silla_b"], R, bisel=0.006)
    for s in (-1, 1):
        caja(f"si_l{s}", (0.075, 0.115, 0.58), (s * 0.225, -0.012, 0.36), M["silla_b"], R, (0, 0, s * 0.35), bisel=0.02)
        caja(f"si_lm{s}", (0.020, 0.120, 0.50), (s * 0.262, -0.018, 0.36), M["silla_m"], R, (0, 0, s * 0.35), bisel=0.008)
        caja(f"si_o{s}", (0.075, 0.110, 0.21), (s * 0.165, -0.014, 0.83), M["silla_m"], R, (0, 0, s * 0.45), bisel=0.02)
    return dict(base=B, asiento=A_, respaldo=R)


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
    risa=forma_boca(.056, .001, .031, .021, .002, 2.4),          # la sonrisa enorme que se le queda puesta 28 años
    a=forma_boca(.046, .009, .034, .010, .002),
    e=forma_boca(.051, .006, .021, .014, .002, 2.6),
    o=forma_boca(.026, .015, .026, .002, .000),
)
BASE_BOCA = forma_boca(.050, .0, .0, .016, .0)


def boca(M, padre):
    """cuatro mallas (labio, hueco, lengua, dientes) con las mismas formas"""
    def tira(name, vsde, m, y):
        fs = [(i, i + 1, NB + i + 1, NB + i) for i in range(NB - 1)]
        o = malla(name, vsde(BASE_BOCA), fs, m, padre, (0, y, 0))
        o.shape_key_add(name="Basis")
        for k, f in BOCAS.items():
            sk = o.shape_key_add(name=k)
            for i, v in enumerate(vsde(f)):
                sk.data[i].co = v
        return o

    def hueco(f): return [(x, 0, zi) for x, zs, zi in f] + [(x, 0, zs) for x, zs, zi in f]
    def labio(f): return [(x * 1.13, 0, zi - .0045) for x, zs, zi in f] + [(x * 1.13, 0, zs + .0035) for x, zs, zi in f]
    def diente(f):
        r = []
        for x, zs, zi in f: r.append((x * .95, 0, zs - min(.0145, max(0, (zs - zi) - .003) * .62)))
        return r + [(x * .95, 0, zs - .0008) for x, zs, zi in f]
    def lengua(f):
        c = f[NB // 2]
        alto = max(0, (c[1] - c[2]) - .012) * .36
        r = [(x * .74, 0, max(zi, c[2]) + .001) for x, zs, zi in f]
        return r + [(x * .74, 0, b[2] + alto * math.sqrt(max(0, 1 - (2 * i / (NB - 1) - 1) ** 2))) for i, ((x, zs, zi), b) in enumerate(zip(f, r))]
    return [tira("b_labio", labio, M["labio"], -.0008), tira("b_hueco", hueco, M["boca"], -.0020),
            tira("b_lengua", lengua, M["lengua"], -.0028), tira("b_diente", diente, M["diente"], -.0034)]


Z_OJO, Y_CARA = 0.178, -0.120
ESC_MANO = 1.18


def jose(M):
    P = {}
    # --- torso (origen en la cadera, +Z por la espalda) ---
    t = P["torso"] = vacio("torso")
    caja("t_cadera", (0.33, 0.24, 0.17), (0, 0, 0.03), M["vaquero"], t, bisel=0.03)
    caja("t_bajo", (0.385, 0.265, 0.05), (0, 0, 0.105), M["forro"], t, bisel=0.015)
    caja("t_tripa", (0.40, 0.275, 0.24), (0, 0, 0.235), M["sudadera"], t, bisel=0.035)
    caja("t_pecho", (0.43, 0.265, 0.22), (0, 0.005, 0.415), M["sudadera"], t, bisel=0.045)
    caja("t_cuello", (0.30, 0.25, 0.075), (0, 0.01, 0.535), M["sudadera"], t, bisel=0.03)
    caja("t_cuello2", (0.12, 0.12, 0.12), (0, 0.0, 0.57), M["piel"], t, bisel=0.02)
    # bolsillo canguro en trapecio
    vs = [(-.13, -.146, .125), (.13, -.146, .125), (.13, -.146, .20), (.075, -.146, .275), (-.075, -.146, .275), (-.13, -.146, .20)]
    vs += [(x, -.128, z) for x, y, z in vs]
    malla("t_bolsillo", vs, [(0, 1, 2, 3, 4, 5)] + [(i, i + 6, (i + 1) % 6 + 6, (i + 1) % 6) for i in range(6)], M["sudadera"], t)
    for s in (-1, 1):
        caja(f"t_cost{s}", (0.006, 0.006, 0.098), (s * .1035, -.147, .2375), M["forro"], t, (0, s * -0.64, 0))
    texto("t_logo", ">_", 0.105, (0.0, -0.1295, 0.405), M["negro"], t, fuente=MONO, grosor=0.002)
    P["cordones"] = []
    for s in (-1, 1):
        c = vacio(f"cordon{s}", (s * 0.062, -0.128, 0.515), t)
        caja(f"cor{s}", (0.010, 0.010, 0.13), (0, -0.004, -0.065), M["blanco"], c, bisel=0.003)
        caja(f"corp{s}", (0.013, 0.013, 0.026), (0, -0.004, -0.140), M["negro"], c, bisel=0.003)
        P["cordones"].append(c)

    # --- cabeza (origen en la nuca-cuello) ---
    h = P["cabeza"] = vacio("cabeza")
    caja("c_craneo", (0.252, 0.235, 0.315), (0, 0, 0.165), M["piel"], h, bisel=0.012)
    caja("c_mandibula", (0.2505, 0.234, 0.066), (0, 0, 0.040), M["piel"], h, bisel=0.012)
    caja("c_nariz", (0.034, 0.030, 0.052), (0, -0.130, 0.118), M["nariz"], h, (0.18, 0, 0), bisel=0.006)
    P["granos"] = [caja(f"grano{x}", (.007, .003, .007), (x, Y_CARA - .0015, z), M["grano"], h, bisel=.001) for x, z in [(-.088, .092), (-.074, .074), (.092, .100)]]
    # flequillo que asoma
    for i, (x, z, w, l, a) in enumerate([(-.098, .310, .052, .070, .30), (-.058, .318, .056, .082, .16), (-.012, .322, .060, .096, -.06),
                                         (.036, .322, .056, .078, -.18), (.080, .316, .054, .088, -.30), (.108, .300, .036, .100, -.12)]):
        e = vacio(f"mechon{i}", (x, -0.112, z), h, (0, a, 0))
        q = .30
        malla(f"mech{i}", [(-w / 2, -.028, 0), (w / 2, -.028, 0), (w * q / 2, -.022, -l), (-w * q / 2, -.022, -l),
                           (-w / 2, .020, 0), (w / 2, .020, 0), (w * q / 2, -.006, -l), (-w * q / 2, -.006, -l)],
              [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], M["pelo"], e)
    caja("c_pelo", (0.190, 0.19, 0.05), (0, 0.0, 0.325), M["pelo"], h, bisel=0.015)
    # ojos: globo, iris, párpado y ceja
    P["ojos"], P["iris"], P["parp"], P["parpi"], P["cejas"] = [], [], [], [], []
    for s in (-1, 1):
        o = vacio(f"ojo{s}", (s * 0.062, Y_CARA - 0.003, Z_OJO), h)
        caja(f"ojo_b{s}", (0.056, 0.008, 0.046), (0, 0, 0), M["ojo"], o, bisel=0.004)
        ir = vacio(f"iris{s}", (0, -0.005, 0), h)
        caja(f"iris_c{s}", (0.024, 0.004, 0.028), (0, 0, 0), M["iris"], ir, bisel=0.002)
        caja(f"iris_b{s}", (0.007, 0.002, 0.008), (0.005, -0.0025, 0.007), M["led_b"], ir)
        # los párpados cuelgan de su borde y se estiran
        pa = vacio(f"parp{s}", (s * 0.062, Y_CARA - 0.006, Z_OJO + 0.026), h)
        caja(f"parp_c{s}", (0.062, 0.016, 0.052), (0, 0, -0.026), M["parpado"], pa)
        pi = vacio(f"parpi{s}", (s * 0.062, Y_CARA - 0.006, Z_OJO - 0.026), h)
        caja(f"parpi_c{s}", (0.062, 0.014, 0.052), (0, 0, 0.026), M["parpado"], pi)
        ce = vacio(f"ceja{s}", (s * 0.062, Y_CARA - 0.007, 0.236), h)
        caja(f"ceja_c{s}", (0.074, 0.014, 0.017), (0, 0, 0), M["pelo"], ce, bisel=0.004)
        P["ojos"].append(o); P["iris"].append(ir); P["parp"].append(pa); P["parpi"].append(pi); P["cejas"].append(ce)
    b = P["boca_e"] = vacio("boca", (0.004, Y_CARA - 0.0005, 0.062), h)
    P["boca"] = boca(M, b)
    # gafas de pasta
    g = P["gafas"] = vacio("gafas", (0, -0.151, Z_OJO), h)
    lw, lh, gr, cx = 0.100, 0.080, 0.012, 0.0665
    ml, em, tr = mat_lente()
    P["lente"] = (ml, em, tr)
    for s in (-1, 1):
        for n_, sz, lo in [("s", (lw + 2 * gr, .016, gr * 1.25), (0, 0, lh / 2 + gr / 2)), ("i", (lw + 2 * gr, .014, gr), (0, 0, -lh / 2 - gr / 2)),
                           ("a", (gr, .014, lh + gr), (-lw / 2 - gr / 2, 0, 0)), ("b", (gr, .014, lh + gr), (lw / 2 + gr / 2, 0, 0))]:
            caja(f"g_{n_}{s}", sz, (s * cx + lo[0], 0, lo[2]), M["pasta"], g, bisel=0.0035)
        l = plano(f"g_lente{s}", lw + .002, lh + .002, (s * cx, 0.001, 0), ml, g, (math.pi / 2, 0, 0))
        l.visible_shadow = False
        caja(f"g_patilla{s}", (0.010, 0.17, 0.014), (s * 0.127, 0.085, lh / 2 - .008), M["pasta"], g, bisel=0.003)
    caja("g_puente", (0.034, 0.016, 0.014), (0, -0.001, 0.016), M["pasta"], g, bisel=0.004)
    mb, P["brillo"] = aditivo("brillo", "#BFE8FF", .2)          # brillo dibujado en diagonal
    for s in (-1, 1):
        for x0, w in ((-.034, .012), (-.014, .005)):
            q = malla(f"g_br{s}{w}", [(x0, 0, -.030), (x0 + w, 0, -.030), (x0 + w + .030, 0, .036), (x0 + .030, 0, .036)], [(0, 1, 2, 3)], mb, g, (s * cx, -.0055, 0))
            q.visible_shadow = False
    capucha(M, h)

    # --- brazos y piernas ---
    P["brazo"], P["mano"] = {}, {}
    for lado, k in ((-1, "izq"), (1, "der")):
        P["brazo"][k] = hueso("brazo_" + k, 0.25, 0.125, 0.125, M["sudadera"], 0.03)
        m_ = P["mano"][k] = mano("mano_" + k, lado, M["piel"], M["sudadera"], largo_manga=0.205)
        m_["raiz"].scale = (ESC_MANO,) * 3
        # muñeca aparte: la mano se puede vencer sin que se mueva el antebrazo
        mu = m_["muneca"] = vacio("muneca_" + k, (0, 0, 0), m_["raiz"])
        for o in list(m_["raiz"].children):
            if o is not mu and not o.name.endswith(("_puno", "_manga")):
                o.parent = mu
    P["muslo"], P["espin"], P["pie"] = {}, {}, {}
    for k in ("izq", "der"):
        P["muslo"][k] = hueso("muslo_" + k, 0.40, 0.155, 0.155, M["vaquero"], 0.03)
        P["espin"][k] = hueso("espin_" + k, 0.38, 0.125, 0.125, M["vaquero"], 0.025)
        f = P["pie"][k] = vacio("pie_" + k)       # origen en el tobillo, +Y hacia la punta, +Z empeine
        caja("z_a" + k, (0.112, 0.27, 0.085), (0, 0.065, -0.030), M["zapa"], f, bisel=0.022)
        caja("z_t" + k, (0.108, 0.10, 0.10), (0, -0.020, 0.030), M["zapa"], f, bisel=0.02)
        caja("z_s" + k, (0.120, 0.285, 0.032), (0, 0.065, -0.082), M["suela"], f, bisel=0.008)
        caja("z_p" + k, (0.104, 0.05, 0.040), (0, 0.185, -0.045), M["blanco"], f, bisel=0.012)
        caja("z_l" + k, (0.122, 0.05, 0.014), (0, 0.06, -0.035), M["silla_m"], f, (0.5, 0, 0), bisel=0.003)
        for i in range(3):
            caja(f"z_c{i}{k}", (0.06, 0.010, 0.008), (0, 0.045 + i * 0.030, 0.015 - i * 0.003), M["blanco"], f, bisel=0.002)
    return P
