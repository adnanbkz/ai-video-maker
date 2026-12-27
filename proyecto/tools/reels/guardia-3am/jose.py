"""El cuarto de José (corte_jose → fin). Cámara de lado, no pov.

blender -b --factory-startup -P jose.py -- [frames]      (ver comun.py: ANCHO, MUESTRAS, SALIDA, SALTA)
Renderiza de corte_jose a congela y copia ese último fotograma hasta fin.   SOLOCOPIA=1: solo hace la copia.

Ejes del cuerpo de José: mira a -Y local, su izquierda es +X, arriba +Z. En el mundo mira a -X y su izquierda da a la cámara (-Y).
"""
import os, shutil, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comun import *
import bmesh

F0, F1, FFIN = FR("corte_jose"), FR("congela"), FR("fin")
# instantes clavados a fotograma entero: con 38.6667 s la clave caería en 1160.001 y el cambio llegaría un fotograma tarde
C, J, A, K, S, Z, G = (FR(k) / FPS for k in ("corte_jose", "j1_s", "apagon", "calavera", "susto", "zoom_gafas", "congela"))
MORADO, CIAN, ROJO = "#8B00FF", "#00FFFF", "#FF0A08"
rad = math.radians
V = Vector


# ---------- curvas ----------
def ease(m, x):
    x = min(1.0, max(0.0, x))
    if m == "l": return x
    if m == "o": return 1 - (1 - x) ** 3
    if m == "i": return x ** 3
    if m == "b":  # se pasa y vuelve
        return 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2
    if m == "q": return x * x * x * (x * (6 * x - 15) + 10)
    return x * x * (3 - 2 * x)


def canal(*claves):
    """claves: (t, valor[, curva de llegada]). Valor = número o tupla."""
    cl = [(c[0], c[1], c[2] if len(c) > 2 else "s") for c in claves]
    cl.sort(key=lambda c: c[0])

    def fn(t):
        if t <= cl[0][0]: return cl[0][1]
        for a, b in zip(cl, cl[1:]):
            if t < b[0]:
                k = ease(b[2], (t - a[0]) / (b[0] - a[0]))
                if isinstance(a[1], (tuple, list)):
                    return tuple(p + (q - p) * k for p, q in zip(a[1], b[1]))
                return a[1] + (b[1] - a[1]) * k
        return cl[-1][1]
    return fn


def rebote(t, t0, amp, frec, amort):
    """oscilación amortiguada que empieza en t0"""
    return 0.0 if t < t0 else amp * math.sin((t - t0) * frec * 2 * math.pi) * math.exp(-(t - t0) * amort)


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
    M["gota"] = mat("gota", "#5CFFA8", 0.2, emit="#38F08C", fuerza=0.5)
    M["carton"] = mat("carton", "#A9835A", 0.9)
    M["noche"] = mat("noche", "#04060F", 1.0, emit="#16285C", fuerza=0.55)
    M["edificio"] = mat("edificio", "#0A0F22", 1.0, emit="#0A1230", fuerza=0.5)
    M["ventanita"] = mat("ventanita", "#000000", 1.0, emit="#FFD28A", fuerza=1.6)
    M["luna"] = mat("luna", "#000000", 1.0, emit="#DDE6FF", fuerza=2.4)
    # luces de colores: guardamos el material para bajarlas cuando manda el rojo
    M["led_m"] = mat("led_m", "#000000", 0.5, emit=MORADO, fuerza=7)
    M["led_c"] = mat("led_c", "#000000", 0.5, emit=CIAN, fuerza=3.5)
    M["reloj"] = mat("reloj", "#000000", 0.5, emit="#FF3B30", fuerza=3.0)
    M["led_b"] = mat("led_b", "#000000", 0.5, emit="#FFFFFF", fuerza=2.2)
    return M


def mat_pantalla():
    """secuencia real si ya existe; si no, un relleno que cambia en los mismos momentos"""
    p0, p1 = (os.path.join(PANT, "jose", f"f{f:05d}.jpg") for f in (F0, F1))
    if os.path.exists(p0) and os.path.exists(p1):
        return pantalla("pantalla_jose", "jose", F0, FFIN, fuerza=1.5, brillo=0.2)
    print("AVISO: faltan pantallas/jose, uso relleno", flush=True)
    m = mat("pantalla_jose", "#020203", 0.2, emit="#0E3B30", fuerza=1.5)
    s = bsdf(m).inputs["Emission Color"]
    for t, c in [(C, "#0E3B30"), (A - 0.01, "#0E3B30"), (A, "#000000"), (K - 0.01, "#000000"), (K, "#C00000")]:
        s.default_value = (*srgb(c), 1)
        s.keyframe_insert("default_value", frame=round(t * FPS))
    interp(m.node_tree, "CONSTANT")
    return m


def mat_lente():
    """cristal: deja ver el ojo y suma el reflejo de la calavera. Devuelve (material, nodo reflejo, nodo transparencia)"""
    m = bpy.data.materials.new("lente")
    nt = m.node_tree
    nt.nodes.clear()
    N = nt.nodes.new
    out, suma = N("ShaderNodeOutputMaterial"), N("ShaderNodeAddShader")
    tr, em, tex = N("ShaderNodeBsdfTransparent"), N("ShaderNodeEmission"), N("ShaderNodeTexImage")
    p = os.path.join(PANT, "calavera.png")
    if os.path.exists(p):
        img = bpy.data.images.load(p)
    else:
        print("AVISO: falta calavera.png, uso relleno", flush=True)
        n = 64
        img = bpy.data.images.new("calavera_relleno", n, n)
        px = []
        for y in range(n):
            for x in range(n):
                u, v = (x + .5) / n * 2 - 1, (y + .5) / n * 2 - 1
                d = (u * u / .5 + (v - .15) ** 2 / .55 < 1) or (abs(u) < .38 and -.85 < v < 0)
                if (abs(u) - .33) ** 2 / .035 + (v - .1) ** 2 / .035 < 1 or (abs(u) < .08 and -.35 < v < -.15): d = False
                if v < -.55 and int((u + 1) * 12) % 2: d = False
                px += [1.0, .02, .02, 1.0] if d else [0, 0, 0, 1.0]
        img.pixels = px
    tex.image, tex.extension, tex.interpolation = img, "EXTEND", "Cubic"
    nt.links.new(tex.outputs["Color"], em.inputs["Color"])
    nt.links.new(tr.outputs[0], suma.inputs[0])
    nt.links.new(em.outputs[0], suma.inputs[1])
    nt.links.new(suma.outputs[0], out.inputs[0])
    m.surface_render_method = "BLENDED"
    return m, em, tr, img


# ---------- cuarto ----------
PARED_Y = 1.18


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


def cuarto(M, mp):
    R = {}
    # paredes, suelo, techo
    caja("suelo", (6, 6, 0.1), (0, 0, -0.05), M["suelo"])
    for i in range(14):
        caja(f"junta{i}", (6, 0.008, 0.002), (0, -2.6 + i * 0.28, 0.0005), M["negro"])
    caja("pared", (6, 0.1, 2.9), (0, PARED_Y + 0.05, 1.4), M["pared"])
    caja("pared_d", (0.1, 6, 2.9), (2.25, 0, 1.4), M["pared"])
    caja("techo", (6, 6, 0.1), (0, 0, 2.72), M["pared"])
    caja("zocalo", (6, 0.02, 0.10), (0, PARED_Y - 0.01, 0.05), M["zocalo"], bisel=0.004)
    caja("zocalo_d", (0.02, 6, 0.10), (2.19, 0, 0.05), M["zocalo"], bisel=0.004)
    caja("alfombra", (2.0, 1.7, 0.016), (0.25, -0.35, 0.008), M["alfombra"], bisel=0.006)
    caja("alfombra_b", (1.86, 1.56, 0.004), (0.25, -0.35, 0.017), M["silla_m"])
    caja("alfombra_c", (1.80, 1.50, 0.005), (0.25, -0.35, 0.018), M["alfombra"])

    # tira led en la moldura
    caja("moldura", (6, 0.05, 0.05), (0, PARED_Y - 0.03, 2.30), M["blanco"], bisel=0.008)
    caja("led_pared", (6, 0.014, 0.018), (0, PARED_Y - 0.03, 2.265), M["led_m"])

    # mesa en L: ala del fondo y ala donde apoya los pies
    caja("mesa_a", (2.3, 0.62, 0.035), (-0.55, 0.84, 0.735), M["mesa"], bisel=0.006)
    caja("mesa_b", (0.62, 1.05, 0.035), (-1.02, 0.06, 0.735), M["mesa"], bisel=0.006)
    caja("led_mesa", (2.28, 0.010, 0.012), (-0.55, 0.535, 0.712), M["led_c"])
    caja("cajonera", (0.56, 0.44, 0.68), (-1.02, -0.18, 0.375), M["mesa_osc"], bisel=0.008)
    for i in range(3):
        caja(f"cajon{i}", (0.50, 0.014, 0.195), (-1.02, -0.405, 0.15 + i * 0.215), M["gris"], bisel=0.005)
        caja(f"tirador{i}", (0.16, 0.014, 0.012), (-1.02, -0.418, 0.20 + i * 0.215), M["metal"], bisel=0.003)
    caja("pata_a", (0.04, 0.56, 0.72), (0.57, 0.84, 0.36), M["mesa_osc"])

    # monitor principal en brazo, girado para que lo lea la cámara
    mon = vacio("monitor", (-0.30, 0.50, 1.30), rot=(rad(-3), 0, rad(20)))
    ANm, ALm = 0.74, 0.74 * 9 / 16
    caja("mon_marco", (ANm + 0.026, 0.028, ALm + 0.030), (0, 0.018, -0.002), M["negro"], mon, bisel=0.006)
    caja("mon_tras", (0.36, 0.05, 0.24), (0, 0.05, 0), M["gris"], mon, bisel=0.012)
    plano("mon_pantalla", ANm, ALm, (0, 0.003, 0), mp, mon, (math.pi / 2, 0, 0))
    caja("mon_led", (0.02, 0.004, 0.004), (0, 0.002, -ALm / 2 - 0.010), M["led_c"], mon)
    caja("mon_brazo", (0.05, 0.05, 0.52), (-0.27, 0.70, 1.02), M["gris"], bisel=0.008)
    caja("mon_pie", (0.24, 0.20, 0.02), (-0.27, 0.70, 0.762), M["gris"], bisel=0.006)
    caja("mon_codo", (0.05, 0.16, 0.05), (-0.27, 0.62, 1.26), M["gris"], bisel=0.008)
    R["monitor"] = mon

    # teclado mecánico inclinado, teclas de colores
    tec = vacio("teclado", (-0.36, 0.60, 0.768), rot=(rad(13), 0, rad(6)))
    caja("tec_base", (0.40, 0.15, 0.022), (0, 0, 0), M["negro"], tec, bisel=0.005)
    cols = ["#8B00FF", "#C400FF", "#4060FF", "#00B4FF", "#00FFFF", "#40FFB0"]
    R["teclas"] = []
    for i, c in enumerate(cols):
        R["teclas"].append(mat(f"tecla{i}", "#D8D8E8", 0.5, emit=c, fuerza=1.6))
    for r in range(4):
        for k in range(15):
            caja(f"tk{r}_{k}", (0.021, 0.026, 0.014), (-0.184 + k * 0.0263, -0.050 + r * 0.033, 0.016), R["teclas"][min(5, k * 6 // 15)], tec, bisel=0.003, seg=1)

    # torre con ventiladores de luz, abajo a la izquierda
    tor = vacio("torre", (-0.42, 0.10, 0.02), rot=(0, 0, rad(12)))
    caja("tor_caja", (0.44, 0.21, 0.46), (0, 0, 0.25), M["negro"], tor, bisel=0.010)
    caja("tor_cristal", (0.38, 0.006, 0.38), (0.01, -0.106, 0.26), mat("cristal", "#0A0A14", 0.08, coat=1.0), tor, bisel=0.002)
    for i, (x, z, mk) in enumerate([(-0.115, 0.34, "led_c"), (-0.115, 0.19, "led_m"), (0.10, 0.34, "led_m")]):
        for s in range(12):
            a = s * math.pi / 6
            caja(f"fan{i}_{s}", (0.031, 0.005, 0.010), (x + 0.056 * math.cos(a), -0.111, z + 0.056 * math.sin(a)), M[mk], tor, (0, -a + math.pi / 2, 0))
        for s in range(3):
            caja(f"asp{i}_{s}", (0.092, 0.003, 0.014), (x, -0.110, z), M["gris"], tor, (0, s * math.pi / 3, 0))
    caja("gpu", (0.24, 0.005, 0.05), (0.05, -0.111, 0.17), M["gris"], tor, bisel=0.002)
    caja("gpu_led", (0.18, 0.004, 0.007), (0.05, -0.1145, 0.17), M["led_b"], tor)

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

    # empleado del mes
    cua = vacio("cuadro", (0.25, PARED_Y - 0.015, 1.97), rot=(0, rad(2.5), 0))
    caja("cu_marco", (0.27, 0.022, 0.35), (0, 0, 0), mat("dorado", "#C99A3A", 0.4, 0.5), cua, bisel=0.005)
    caja("cu_papel", (0.235, 0.004, 0.315), (0, -0.011, 0), M["blanco"], cua)
    caja("cu_fondo", (0.17, 0.003, 0.17), (0, -0.013, 0.045), mat("cu_f", "#7FA6D8", 0.8), cua)
    caja("cu_hombros", (0.13, 0.004, 0.045), (0, -0.015, -0.017), M["sudadera"], cua)
    caja("cu_cara", (0.065, 0.005, 0.075), (0, -0.016, 0.045), M["piel"], cua)
    caja("cu_pelo", (0.075, 0.006, 0.026), (0, -0.017, 0.085), M["pelo"], cua)
    caja("cu_g1", (0.030, 0.004, 0.022), (-0.018, -0.020, 0.052), M["pasta"], cua)
    caja("cu_g2", (0.030, 0.004, 0.022), (0.018, -0.020, 0.052), M["pasta"], cua)
    caja("cu_boca", (0.026, 0.004, 0.005), (0.004, -0.020, 0.024), M["boca"], cua, (0, -0.25, 0))
    texto("cu_t1", "BECARIO", 0.050, (0, -0.014, -0.078), M["negro"], cua, grosor=0.0005)
    texto("cu_t2", "DEL MES", 0.050, (0, -0.014, -0.121), M["negro"], cua, grosor=0.0005)

    # balda con reloj digital, libros y planta
    caja("balda", (0.62, 0.20, 0.025), (0.32, PARED_Y - 0.10, 1.62), M["blanco"], bisel=0.004)
    prop("P_libros", (0.13, PARED_Y - 0.10, 1.633), 0, 0.85)
    caja("rel_c", (0.24, 0.07, 0.10), (0.42, PARED_Y - 0.13, 1.684), M["negro"], bisel=0.010)
    seg = 3 * 3600 + 7 * 60 + 30 + int(C)          # la incidencia empieza a las 03:07:30
    texto("rel_t", f"{seg // 3600:02d}:{seg // 60 % 60:02d}", 0.085, (0.42, PARED_Y - 0.167, 1.682), M["reloj"], fuente="DIN Alternate Bold.ttf", grosor=0.001)

    # ventana con la ciudad de noche
    vx, vz, vw, vh = 1.22, 1.62, 0.86, 1.10
    caja("ven_cielo", (vw, 0.01, vh), (vx, PARED_Y - 0.004, vz), M["noche"])
    rnd = random.Random(7)
    x = vx - vw / 2
    while x < vx + vw / 2 - 0.03:
        w = min(rnd.uniform(0.07, 0.14), vx + vw / 2 - x)
        h = rnd.uniform(0.40, 0.78)
        caja(f"ed{x:.2f}", (w, 0.004, h), (x + w / 2, PARED_Y - 0.012, vz - vh / 2 + h / 2), M["edificio"])
        for a in range(int(w / 0.026)):
            for b in range(int(h / 0.040)):
                if rnd.random() < 0.20:
                    caja(f"ev{x:.2f}{a}{b}", (0.010, 0.003, 0.016), (x + 0.016 + a * 0.026, PARED_Y - 0.015, vz - vh / 2 + 0.03 + b * 0.040), M["ventanita"])
        x += w + rnd.uniform(0.0, 0.02)
    cilindro("luna", 0.055, 0.004, (vx + 0.13, PARED_Y - 0.012, vz + 0.36), M["luna"], rot=(math.pi / 2, 0, 0), n=10)
    for dx, dz, sx, sz in [(0, vh / 2, vw + .1, .05), (0, -vh / 2, vw + .16, .05), (-vw / 2, 0, .05, vh), (vw / 2, 0, .05, vh), (0, 0, .03, vh), (0, 0.10, vw, .03)]:
        caja(f"marco{dx}{dz}", (sx, 0.06, sz), (vx + dx, PARED_Y - 0.03, vz + dz), M["blanco"], bisel=0.006)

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


# ---------- silla ----------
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
    panico=forma_boca(.048, .016, .046, -.008, .000, 3.2),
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


def lente(name, w, h, m, img, padre, loc):
    """rejilla abombada; la imagen cabe entera y se curva un poco hacia los bordes"""
    n = 14
    asp = (img.size[0] / max(1, img.size[1])) if img.size[1] else 1
    vs, uvs, fs = [], [], []
    for j in range(n + 1):
        for i in range(n + 1):
            u, v = i / n * 2 - 1, j / n * 2 - 1
            r2 = u * u + v * v
            vs.append((u * w / 2, -0.004 * (1 - r2 / 2), v * h / 2))
            k = 1.06 * (0.90 + 0.13 * r2)
            uvs.append((.5 + u * k * .5 * (w / h) / asp, .5 + v * k * .5))
    for j in range(n):
        for i in range(n):
            a = j * (n + 1) + i
            fs.append((a, a + 1, a + n + 2, a + n + 1))
    o = malla(name, vs, fs, m, padre, loc, liso=True)
    uv = o.data.uv_layers.new(name="UVMap")
    for l in o.data.loops:
        uv.data[l.index].uv = uvs[l.vertex_index]
    o.visible_shadow = False
    return o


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
    P["mandibula"] = vacio("mandibula", (0, 0, 0.040), h)
    caja("c_mandibula", (0.2505, 0.234, 0.066), (0, 0, 0), M["piel"], P["mandibula"], bisel=0.012)
    caja("c_nariz", (0.034, 0.030, 0.052), (0, -0.130, 0.118), M["nariz"], h, (0.18, 0, 0), bisel=0.006)
    for x, z in [(-.088, .092), (-.074, .074), (.092, .100)]:
        caja(f"grano{x}", (.007, .003, .007), (x, Y_CARA - .0015, z), M["grano"], h, bisel=.001)
    # flequillo que asoma
    P["pelo"] = []
    for i, (x, z, w, l, a) in enumerate([(-.098, .310, .052, .070, .30), (-.058, .318, .056, .082, .16), (-.012, .322, .060, .096, -.06),
                                         (.036, .322, .056, .078, -.18), (.080, .316, .054, .088, -.30), (.108, .300, .036, .100, -.12)]):
        e = vacio(f"mechon{i}", (x, -0.112, z), h, (0, a, 0))
        q = .30
        malla(f"mech{i}", [(-w / 2, -.028, 0), (w / 2, -.028, 0), (w * q / 2, -.022, -l), (-w * q / 2, -.022, -l),
                           (-w / 2, .020, 0), (w / 2, .020, 0), (w * q / 2, -.006, -l), (-w * q / 2, -.006, -l)],
              [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], M["pelo"], e)
        P["pelo"].append((e, a))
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
    b = P["boca_e"] = vacio("boca", (0.004, Y_CARA - 0.0005, 0.060), h)
    P["boca"] = boca(M, b)
    # gafas de pasta
    g = P["gafas"] = vacio("gafas", (0, -0.151, Z_OJO), h)
    lw, lh, gr, cx = 0.100, 0.080, 0.012, 0.0665
    ml, em, tr, img = mat_lente()
    P["lente"] = (ml, em, tr)
    P["lentes"] = []
    for s in (-1, 1):
        for n_, sz, lo in [("s", (lw + 2 * gr, .016, gr * 1.25), (0, 0, lh / 2 + gr / 2)), ("i", (lw + 2 * gr, .014, gr), (0, 0, -lh / 2 - gr / 2)),
                           ("a", (gr, .014, lh + gr), (-lw / 2 - gr / 2, 0, 0)), ("b", (gr, .014, lh + gr), (lw / 2 + gr / 2, 0, 0))]:
            caja(f"g_{n_}{s}", sz, (s * cx + lo[0], 0, lo[2]), M["pasta"], g, bisel=0.0035)
        P["lentes"].append(lente(f"g_lente{s}", lw + .002, lh + .002, ml, img, g, (s * cx, 0.001, 0)))
        caja(f"g_patilla{s}", (0.010, 0.17, 0.014), (s * 0.127, 0.085, lh / 2 - .008), M["pasta"], g, bisel=0.003)
    caja("g_puente", (0.034, 0.016, 0.014), (0, -0.001, 0.016), M["pasta"], g, bisel=0.004)
    # brillo dibujado en diagonal, que da cristal también antes de la calavera
    mb = bpy.data.materials.new("brillo"); nt = mb.node_tree; nt.nodes.clear()
    o_, a_, t_, e_ = (nt.nodes.new(k) for k in ("ShaderNodeOutputMaterial", "ShaderNodeAddShader", "ShaderNodeBsdfTransparent", "ShaderNodeEmission"))
    nt.links.new(t_.outputs[0], a_.inputs[0]); nt.links.new(e_.outputs[0], a_.inputs[1]); nt.links.new(a_.outputs[0], o_.inputs[0])
    mb.surface_render_method = "BLENDED"
    P["brillo"] = e_
    for s in (-1, 1):
        for x0, w in ((-.034, .012), (-.014, .005)):
            q = malla(f"g_br{s}{w}", [(x0, 0, -.030), (x0 + w, 0, -.030), (x0 + w + .030, 0, .036), (x0 + .030, 0, .036)], [(0, 1, 2, 3)], mb, g, (s * cx, -.0055, 0))
            q.visible_shadow = False
    capucha(M, h)

    # --- brazos y piernas ---
    P["brazo"], P["mano"] = {}, {}
    for lado, k in ((-1, "izq"), (1, "der")):
        P["brazo"][k] = hueso("brazo_" + k, 0.25, 0.125, 0.125, M["sudadera"], 0.03)
        P["mano"][k] = mano("mano_" + k, lado, M["piel"], M["sudadera"], largo_manga=0.205)
        P["mano"][k]["raiz"].scale = (1.18,) * 3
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
    P["lata"] = lata("lata_mano", M, (0, 0, 0))
    for o in list(P["lata"].children):                 # algo más grande, que se lea en un móvil
        o.location, o.scale = o.location * 1.25, (1.25,) * 3
    P["gotas"] = [caja(f"gota{i}", (.016,) * 3, (0, 0, -1), M["gota"], bisel=.003) for i in range(16)]
    for o in [*P["lata"].children, *P["gotas"]]:
        o.visible_shadow = False                     # pasan por delante de la luz roja y harían parpadear a José
    return P


# ---------- actuación ----------
def vocales():
    """(centro, media anchura, forma, fuerza) por vocal de j1"""
    out = []
    forma = dict(a=("a", 1.0), á=("a", 1.0), e=("e", .85), é=("e", .85), i=("e", .55), í=("e", .75), o=("o", .95), ó=("o", .95), u=("o", .55), ú=("o", .6))
    for p in PALABRAS:
        if p["toma"] != "j1": continue
        vo = [c for c in p["w"].lower() if c in forma]
        if not vo: continue
        d = (p["e"] - p["s"]) / len(vo)
        for i, c in enumerate(vo):
            k, a = forma[c]
            out.append((p["s"] + d * (i + .5), max(d * .62, .05), k, a))
    return out


VOC = vocales()
X0 = 0.14          # silla en el suelo
ALT_AS = 0.565     # altura de la cadera
aF = 1 / FPS


def canales():
    q = {}
    q["silla_x"] = canal((S + .06, X0), (S + .16, X0 + .02), (S + .62, X0 + .30, "o"), (S + .95, X0 + .27))
    q["yaw"] = canal((C, 10), (S, 10), (S + .22, 18, "o"), (Z + .9, 14))
    # respaldo: reclinado → coge impulso → sale disparado y rebota
    q["resp"] = canal((C, 27), (S, 25), (S + .09, 31, "o"), (S + .30, 6, "o"), (S + .55, 15), (S + .80, 11))
    q["torso"] = canal((C, 28), (K + .03, 28), (S, 26), (S + .09, 31, "o"), (S + .24, 4, "o"), (S + .46, 17), (S + .72, 10), (G - .3, 11))
    q["salto"] = canal((S, 0), (S + .08, -.018), (S + .26, .20, "o"), (S + .43, .0, "i"), (S + .53, .045, "o"), (S + .63, 0, "i"))
    q["cab_yaw"] = canal((C, 27), (J - .15, 27), (J + .15, 31), (K, 28), (K + .12, 24, "o"), (S, 22), (S + .2, 24), (Z + .8, 16))
    q["cab_pit"] = canal((C, -6), (J - .25, -5), (J, -10), (J + .7, -7), (K, -8), (K + .10, -2, "o"), (S + .10, 6), (S + .28, -9, "o"), (S + .55, 4), (Z + .6, 1))
    q["cab_rol"] = canal((C, 5), (J, 2), (J + .55, 7), (K, 5), (K + .1, 0, "o"), (S + .2, -7, "o"), (S + .5, 4), (Z + .9, 2))
    # cara
    q["parp"] = canal((C, .42), (J, .40), (J + .8, .36), (K, .36), (K + .08, .0, "o"))
    q["parpi"] = canal((C, .16), (K, .16), (K + .06, .0, "o"))
    q["ojo_z"] = canal((K, 1.0), (K + .10, 1.28, "o"), (S, 1.22), (S + .12, 1.62, "b"))
    q["ojo_x"] = canal((K, 1.0), (S, 1.05), (S + .12, 1.16, "b"))
    q["ojo_y"] = canal((S + .02, 0), (S + .14, .013, "o"))
    q["iris"] = canal((K, 1.0), (K + .10, .72, "o"), (S, .70), (S + .12, .46, "o"))
    q["mir_x"] = canal((C, -.010), (C + .55, -.010), (C + .65, .004), (J + .2, .004), (J + .3, -.004), (A - .1, -.002), (K + .06, -.010, "o"), (S + .1, 0))
    q["mir_z"] = canal((C, -.002), (S, .0), (S + .2, .002))
    q["ceja_i"] = canal((C, -.004), (J - .1, -.004), (J + .1, .010), (J + .9, .004), (A, .004), (K + .10, .014, "o"), (S, .012), (S + .14, .020, "b"))
    q["ceja_d"] = canal((C, -.006), (A, -.007), (K + .10, .012, "o"), (S, .010), (S + .14, .017, "b"))
    q["ceja_ri"] = canal((C, -6), (J + .1, 9), (A, 6), (K + .1, 14, "o"), (S + .12, 24, "o"))      # + = punta interior arriba
    q["ceja_rd"] = canal((C, -9), (A, -10), (K + .1, 12, "o"), (S + .12, 22, "o"))
    q["chulo"] = canal((C, 1.0), (K, 1.0), (K + .08, 0.0, "o"))
    q["panico"] = canal((K, 0), (K + .10, .30, "o"), (S, .26), (S + .11, 1.12, "o"), (S + .5, .92), (Z + .8, 1.0))
    # gafas: saltan, se tuercen y resbalan hasta la nariz
    q["gaf_z"] = canal((S, 0), (S + .10, .004), (S + .20, .030, "o"), (S + .36, -.022, "i"), (S + .46, -.014, "o"), (S + .56, -.024, "i"), (Z + .55, -.026), (Z + .85, -.062, "o"))
    q["gaf_y"] = canal((S + .10, 0), (S + .20, -.024, "o"), (S + .36, -.004), (Z + .55, -.004), (Z + .85, -.012, "o"))
    q["gaf_r"] = canal((S + .10, 0), (S + .22, -15, "o"), (S + .40, 11), (S + .60, 8), (Z + .55, 8), (Z + .85, 5.5, "o"))
    q["gaf_p"] = canal((S + .10, 0), (S + .20, -16, "o"), (S + .38, 4), (Z + .55, 4), (Z + .85, 0))
    # muñecas en ejes del cuerpo (izquierda, adelante, altura sobre la cadera) y puntas de los dedos
    q["mi"] = canal((C, (.265, .235, .335)), (J, (.265, .235, .335)), (J + .35, (.265, .275, .42)), (J + 1.0, (.265, .245, .37)), (A, (.265, .275, .43)), (S, (.265, .25, .37)), (S + .08, (.265, .22, .32)),
                    (S + .29, (.46, -.02, .93), "o"), (S + .46, (.43, .05, .74)), (S + .64, (.44, .02, .84)), (Z + .8, (.40, .06, .74)))
    q["md"] = canal((S, (.150, -.40, .60)), (S + .06, (.155, -.41, .59)), (S + .30, (.42, .10, .98), "o"), (S + .47, (.40, .18, .76)), (S + .65, (.42, .14, .86)), (Z + .8, (.38, .16, .76)))
    q["abre"] = canal((S + .07, 0), (S + .17, 1, "o"))             # 0 puño con la lata, 1 dedos abiertos
    # tobillos: (adelante, altura) desde la vertical de la silla en su sitio inicial
    q["ti"] = canal((S, (.80, .845)), (S + .08, (.79, .84)), (S + .20, (.36, .98), "o"), (S + .34, (.62, .86)), (S + .54, (.36, .115), "i"), (S + .62, (.35, .15), "o"), (S + .70, (.34, .11), "i"))
    q["td"] = canal((S, (.755, .955)), (S + .08, (.745, .95)), (S + .24, (.50, 1.08), "o"), (S + .40, (.40, .78)), (S + .60, (.27, .115), "i"), (S + .68, (.27, .14), "o"), (S + .76, (.27, .11), "i"))
    q["pi"] = canal((S, 74), (S + .1, 84), (S + .24, 50), (S + .54, 0))
    q["pd"] = canal((S, 66), (S + .1, 80), (S + .28, 40), (S + .60, 0))
    q["temblor"] = canal((S + .45, 0), (S + .8, 1), (G - .25, .8), (G - .05, 0))
    return q


Q = canales()
PARPADEOS = [C + .95, J + .62]


def fk(t):
    """todas las matrices del cuerpo en el instante t"""
    v = {k: f(t) for k, f in Q.items()}
    vida = 1 - ss(K, K + .12, t)                     # se queda helado al ver la calavera
    w = 2 * math.pi * (t - C)
    mece = vida * 2.3 * math.sin(w * .42 + .4)
    tb = v["temblor"]
    tr = lambda s, a=.0035: tb * a * ruido(t, s, 11) * 2
    v["resp"] += mece
    v["torso"] += mece
    sx = v["silla_x"]
    r = {"v": v}
    B = Matrix.Rotation(rad(-90 + v["yaw"]), 4, "Z")
    r["base"] = Matrix.Translation((sx, 0, 0)) @ Matrix.Rotation(rad(-90 + v["yaw"] * .8 + rebote(t, S + .2, 5, 1.6, 4)), 4, "Z")
    r["asiento"] = Matrix.Rotation(rad(-mece * .5 - (v["resp"] - mece) * .12), 4, "X")
    r["respaldo"] = Matrix.Rotation(rad(-v["resp"] - rebote(t, S + .4, 3, 2.6, 5)), 4, "X")
    ex = B.to_3x3()
    izq, ade = ex @ V((1, 0, 0)), ex @ V((0, -1, 0))
    cad = V((sx, 0, ALT_AS + v["salto"] + tr(1, .002))) - ade * .10
    Mt = Matrix.Translation(cad) @ B @ Matrix.Rotation(rad(-v["torso"]), 4, "X")
    r["torso"] = Mt
    # cabeza: cuello siempre pegado al torso, giro propio
    cue = Mt @ V((0, -.005, .575))
    hab = sum(a * max(0, 1 - abs(t - c) / (h * 1.6)) for c, h, k, a in VOC)
    pit = v["cab_pit"] - (v["torso"] - mece) * .20 + vida * 1.5 * math.sin(w * .42 - .6) - hab * 2.0 * vida + tr(3, .4) * 1.0
    r["cabeza"] = (Matrix.Translation(cue) @ Matrix.Rotation(rad(-90 + v["cab_yaw"] + tr(4, .5)), 4, "Z") @ Matrix.Rotation(rad(pit), 4, "X")
                   @ Matrix.Rotation(rad(v["cab_rol"] + tr(5, .5)), 4, "Y"))
    # brazos
    pc = cad
    for k, s, l in (("izq", 1, v["mi"]), ("der", -1, v["md"])):
        hom = Mt @ V((s * .222, .0, .455))
        mu = pc + izq * (s * l[0]) + ade * l[1] + V((0, 0, l[2]))
        mu += V((tr(6 + s, .006), tr(9 + s, .006), tr(12 + s, .006)))
        ab = v["abre"]
        polo0 = V((0, 0, -1)) + izq * (s * .45) - ade * .5 if s == 1 else izq * (s * .75) + ade * .9 + V((0, 0, .25))
        polo1 = izq * (s * 1.0) - ade * .35 + V((0, 0, -.7))
        codo, mu = dos_huesos(hom, mu, .25, .285, polo0.normalized().lerp(polo1.normalized(), ab))
        dorso0 = izq if s == 1 else -ade * 1.0 + V((0, 0, .2))
        dorso = dorso0.lerp(-ade * .9 + izq * s * .3, ab)
        r["brazo_" + k] = Matrix.Translation(hom) @ orienta(hom, codo, izq * s).to_matrix().to_4x4()
        r["mano_" + k] = Matrix.Translation(mu) @ orienta(codo, mu, dorso).to_matrix().to_4x4()
    # piernas
    for k, s, l, pg in (("izq", 1, v["ti"], v["pi"]), ("der", -1, v["td"], v["pd"])):
        cadl = cad + izq * (s * .088)
        enmesa = 1 - ss(S + .05, S + .3, t)
        ade0 = V((-1, 0, 0))
        to = V((X0, 0, 0)) * enmesa + V((sx, 0, 0)) * (1 - enmesa) + ade * l[0] * (1 - enmesa) + ade0 * l[0] * enmesa + V((0, 0, l[1]))
        lat = (-.005 if s == 1 else .035)
        to += izq * (s * .125) * (1 - enmesa) + V((0, -.055 if s == 1 else -.075, 0)) * enmesa + V((0, 0, 0))
        rod, to = dos_huesos(cadl, to, .40, .38, V((0, 0, 1)) + ade * .5 + izq * s * .12)
        r["muslo_" + k] = Matrix.Translation(cadl) @ orienta(cadl, rod, V((0, 0, 1)) + ade * .3).to_matrix().to_4x4()
        r["espin_" + k] = Matrix.Translation(rod) @ orienta(rod, to, ade + V((0, 0, .3))).to_matrix().to_4x4()
        a = rad(pg)
        pun = ade * math.cos(a) + V((0, 0, math.sin(a))) + izq * s * (.12 + .10 * enmesa)
        emp = V((0, 0, math.cos(a))) - ade * math.sin(a)
        r["pie_" + k] = Matrix.Translation(to) @ orienta(V((0, 0, 0)), pun, emp).to_matrix().to_4x4()
    return r


ANTES = {}


def clave(o, f, Mx):
    """posición + cuaternión sin saltos de signo"""
    o.rotation_mode = "QUATERNION"
    q = Mx.to_quaternion()
    p = ANTES.get(o.name)
    if p and p.dot(q) < 0: q.negate()
    ANTES[o.name] = q.copy()
    o.location, o.rotation_quaternion = Mx.to_translation(), q
    o.keyframe_insert("location", frame=f)
    o.keyframe_insert("rotation_quaternion", frame=f)


def clavel(o, f, loc=None, rot=None, esc=None):
    if loc is not None: o.location = loc; o.keyframe_insert("location", frame=f)
    if rot is not None: o.rotation_euler = rot; o.keyframe_insert("rotation_euler", frame=f)
    if esc is not None: o.scale = esc; o.keyframe_insert("scale", frame=f)


def anima_jose(P, Si):
    agarre = Matrix.Translation((.036, .088, -.044)) @ Matrix.Rotation(rad(90), 4, "Y")
    SUELTA = S + .09
    m0 = fk(SUELTA)["mano_izq"] @ agarre
    m1 = fk(SUELTA + aF)["mano_izq"] @ agarre
    p0, q0 = m0.to_translation(), m0.to_quaternion()
    v0, g = V((-1.0, -.06, 2.75)), 5.6
    tsuelo = (v0.z + math.sqrt(v0.z ** 2 + 2 * g * (p0.z - .05))) / g
    # gira de punta a punta (eje de la lata en el plano que ve la cámara), que si no parece una bola
    ej = q0 @ V((0, 0, 1)); ej.y *= .15
    q0 = V((0, 0, 1)).rotation_difference(ej.normalized())
    eje = V((.12, 1, .10)).normalized()
    rnd = random.Random(3)
    gotas = [(SUELTA + rnd.uniform(.02, .24), V((rnd.uniform(-1.6, .1), rnd.uniform(-.7, .4), rnd.uniform(1.4, 3.2))), rnd.uniform(.6, 1.5)) for _ in P["gotas"]]

    def volando(t):
        d = t - SUELTA
        if d < tsuelo:
            return p0 + v0 * d + V((0, 0, -g * d * d / 2)), Quaternion(eje, 17 * d) @ q0
        e = d - tsuelo                                   # bota y rueda
        a = p0 + v0 * tsuelo + V((0, 0, -g * tsuelo ** 2 / 2))
        return a + V((-.28 * (1 - math.exp(-e * 2)), 0, .16 * abs(math.sin(e * 7)) * math.exp(-e * 5))), Quaternion(eje, 17 * tsuelo + 5 * (1 - math.exp(-e * 2))) @ q0

    for f in range(F0 - 1, F1 + 2):
        t = f / FPS
        r = fk(min(t, G))
        t = min(t, G)
        v = r["v"]
        clave(Si["base"], f, r["base"])
        clavel(Si["asiento"], f, rot=r["asiento"].to_euler())
        clavel(Si["respaldo"], f, rot=r["respaldo"].to_euler())
        clave(P["torso"], f, r["torso"]); clave(P["cabeza"], f, r["cabeza"])
        for k in ("izq", "der"):
            clave(P["brazo"][k], f, r["brazo_" + k])
            clave(P["mano"][k]["raiz"], f, r["mano_" + k])
            clave(P["muslo"][k], f, r["muslo_" + k]); clave(P["espin"][k], f, r["espin_" + k]); clave(P["pie"][k], f, r["pie_" + k])
        # dedos
        ab, tb = v["abre"], v["temblor"]
        for k, cer in (("izq", (-1.0, -1.15)), ("der", (-.35, -.3))):
            for i, (n, p) in enumerate(P["mano"][k]["dedos"]):
                s = -1 if k == "izq" else 1
                x = -s * (1.5 - i)
                j = tb * .10 * ruido(t, 20 + i + s, 9)
                clavel(n, f, rot=(mezcla(cer[0], .10, ab) + j, 0, ab * x * -.20))
                clavel(p, f, rot=(mezcla(cer[1], -.12 - .10 * i * .5, ab) + j, 0, 0))
        # cordones con retraso
        for i, c in enumerate(P["cordones"]):
            d = rebote(t, S + .12, 55, 2.0, 3.2)
            clavel(c, f, rot=(rad(-max(0, v["torso"] - 4) * .8 - 3 + min(d, 70) * (1 if i else .85)), 0, rad(rebote(t, S + .15, 18, 1.7, 3) * (1 if i else -1))))
        # pelo de punta
        eri = rebote(t, S + .08, 26, 1.7, 3.4)
        for i, (e, a) in enumerate(P["pelo"]):
            clavel(e, f, rot=(rad(-abs(eri) * (.8 + .1 * i) - (50 + 6 * math.sin(i * 2.1)) * ss(S + .08, S + .22, t)), a, 0))
        # cara
        par = max([0.0] + [1 - abs(t - c) / .075 for c in PARPADEOS if abs(t - c) < .075])
        pl = lambda k: min(1, max(.02, k * 10))          # párpado abierto del todo: se aplana y no se ve
        for i, s in enumerate((-1, 1)):
            # i=0 → lado derecho de José (lejos de la cámara), i=1 → izquierdo (cerca)
            zo = Z_OJO + v["ojo_y"]
            clavel(P["ojos"][i], f, loc=(s * .062, Y_CARA - .003, zo), esc=(v["ojo_x"], 1, v["ojo_z"]))
            clavel(P["iris"][i], f, loc=(s * .062 + v["mir_x"] + tb * .0025 * ruido(t, 31, 8), Y_CARA - .008, zo + v["mir_z"]), esc=(v["iris"], 1, v["iris"]))
            clavel(P["parp"][i], f, esc=(1, pl(mezcla(v["parp"], 1.0, par)), max(.01, mezcla(v["parp"], 1.0, par))), loc=(s * .062, Y_CARA - .006, zo + .026 * v["ojo_z"]))
            clavel(P["parpi"][i], f, esc=(1, pl(mezcla(v["parpi"], .3, par)), max(.01, mezcla(v["parpi"], .3, par))), loc=(s * .062, Y_CARA - .006, zo - .026 * v["ojo_z"]))
            cz, cr = (v["ceja_d"], v["ceja_rd"]) if i == 0 else (v["ceja_i"], v["ceja_ri"])
            clavel(P["cejas"][i], f, loc=(s * .062, Y_CARA - .007, .236 + cz + tb * .002 * ruido(t, 40 + i, 9)), rot=(0, rad(s * cr), 0))
        val = dict(a=0.0, e=0.0, o=0.0)
        for c, h, k, a in VOC:
            if abs(t - c) < h: val[k] = max(val[k], a * (.5 + .5 * math.cos(math.pi * (t - c) / h)))
        corta = 1 - ss(K + .10, K + .18, t)              # la frase se le corta
        val = {k: x * corta for k, x in val.items()}
        tot = min(1, sum(val.values()))
        val["chulo"], val["panico"] = v["chulo"] * (1 - tot), v["panico"] * (1 - .5 * tot) * (1 + tb * .07 * ruido(t, 50, 10))
        for o in P["boca"]:
            for k, x in val.items():
                kb = o.data.shape_keys.key_blocks[k]
                kb.slider_max = 2
                kb.value = x; kb.keyframe_insert("value", frame=f)
        ca = min(1.1, val["panico"])                     # se le cae la mandíbula y se le suben los ojos
        clavel(P["mandibula"], f, loc=(0, 0, .040 - .024 * ca))
        clavel(P["boca_e"], f, loc=(.004, Y_CARA - .0005, .060 - .014 * ca))
        clavel(P["gafas"], f, loc=(0, -.151 + v["gaf_y"], Z_OJO + v["gaf_z"]), rot=(rad(v["gaf_p"]), rad(v["gaf_r"] + tb * 1.2 * ruido(t, 60, 9)), 0))
        # latas y gotas
        if t < SUELTA: clave(P["lata"], f, r["mano_izq"] @ agarre)
        else:
            p, q = volando(t); clave(P["lata"], f, Matrix.Translation(p) @ q.to_matrix().to_4x4())
        for i, (t0, vg, es) in enumerate(gotas):
            o, d = P["gotas"][i], t - gotas[i][0]
            if d < 0: clavel(o, f, loc=(0, 0, -1), esc=(0, 0, 0))
            else:
                a, _ = volando(t0)
                p = a + vg * d + V((0, 0, -g * d * d / 2))
                clavel(o, f, loc=p, rot=(d * 9, d * 7, i), esc=(es if p.z > .02 else 0,) * 3)
    for o in bpy.data.objects:
        if o.animation_data: interp(o, "LINEAR")
        if o.type == "MESH" and o.data.shape_keys: interp(o.data.shape_keys, "LINEAR")


# ---------- luces ----------
def destellos():
    """fotogramas en los que la pantalla está en blanco durante el parpadeo (los lee de la secuencia para ir a la vez)"""
    k, out = FR("calavera"), set()
    for f in range(k, k + 40):
        p = os.path.join(PANT, "jose", f"f{f:05d}.jpg")
        if not os.path.exists(p):
            return {x for x in range(k, k + 18) if (x - k) // 3 % 2 == 0}
        im = bpy.data.images.load(p)
        im.scale(8, 5)
        px = list(im.pixels)
        if sum(px[1::4]) / (len(px) / 4) > .45: out.add(f)      # mucho verde = blanco
        bpy.data.images.remove(im)
    print("destellos blancos:", sorted(out), flush=True)
    return out


def luces(M, R, P):
    L = {}
    m3 = rad(90)
    # pantalla: una luz de frente a José y otra que sale del monitor que se ve
    L["frente"] = luz("L_frente", "AREA", (-1.05, -.22, 1.28), 17, "#B4FFF0", (0, -m3, 0), shape="RECTANGLE", size=.5, size_y=.8)
    L["mon"] = luz("L_mon", "AREA", (-.29, .45, 1.30), 5, "#8FFFE8", (m3, 0, rad(20)), shape="RECTANGLE", size=.7, size_y=.4)
    # relleno neutro desde cámara, para que se vean los blancos y la piel
    L["relleno"] = luz("L_relleno", "AREA", (-1.0, -2.6, 2.3), 34, "#FFE6D8", tuple(mira((-1.0, -2.6, 2.3), (.2, 0, 1.0)).to_euler()), size=1.6)
    # contraluz morado y barrido de pared
    L["contra"] = luz("L_contra", "AREA", (1.45, .55, 1.95), 48, "#B45CFF", tuple(mira((1.45, .55, 1.95), (.35, 0, 1.15)).to_euler()), size=.7)
    L["pared"] = luz("L_pared", "AREA", (.2, PARED_Y - .10, 2.24), 30, "#A21CFF", (rad(18), 0, 0), shape="RECTANGLE", size=3.4, size_y=.05)
    L["mesa"] = luz("L_mesa", "AREA", (-.4, .62, .70), 3.0, CIAN, (rad(35), 0, 0), shape="RECTANGLE", size=2.0, size_y=.05)
    L["torre"] = luz("L_torre", "AREA", (-.44, -.12, .30), 1.6, "#6AA0FF", (m3, 0, rad(10)), size=.3)
    L["luna"] = luz("L_luna", "AREA", (1.1, PARED_Y - .08, 1.75), 5, "#9FC0FF", (-m3, 0, 0), size=.8)
    # el rojo
    L["rojo"] = luz("L_rojo", "AREA", (-1.10, -.42, 1.35), 0, ROJO, (0, -m3, rad(8)), shape="RECTANGLE", size=.7, size_y=1.1)
    L["rojo2"] = luz("L_rojo2", "AREA", (-.29, .45, 1.30), 0, ROJO, (m3, 0, rad(20)), shape="RECTANGLE", size=.7, size_y=.4)
    L["rojo3"] = luz("L_rojo3", "POINT", (-.75, -.9, 1.9), 0, ROJO, shadow_soft_size=.5)

    # canto morado para el primer plano: separa la mejilla y la capucha del rojo
    L["canto"] = luz("L_canto", "AREA", (.95, -.80, 1.45), 0, "#8A2BFF", tuple(mira((.95, -.80, 1.45), (.42, .05, 1.28)).to_euler()), size=.45)
    anima_luz(L["canto"], [(Z, 0, None), (Z + .8, 3.2, None)])
    for k in ("canto", "frente", "mon", "relleno", "torre", "rojo", "rojo2", "rojo3"):
        L[k].data.specular_factor = 0.0              # sin su reflejo en el monitor ni en el cristal de la torre

    def corta(o, base, neg, rojo, col=None):
        """nivel normal → nivel en negro → nivel con la calavera"""
        anima_luz(o, [(C, base, col), (A - aF, base, col), (A, base * neg, col), (K - aF, base * neg, col), (K, base * rojo, col)], "CONSTANT")
    corta(L["frente"], 17, 0, 0); corta(L["mon"], 5, 0, 0)
    corta(L["relleno"], 34, .32, .10); corta(L["contra"], 48, .5, .24); corta(L["pared"], 30, .45, .16)
    corta(L["mesa"], 3, .5, .10); corta(L["torre"], 1.6, 1, .35); corta(L["luna"], 5, 1, 1)
    # vida de la pantalla mientras habla
    for k, b in (("frente", 17), ("mon", 5)):
        for f in range(F0, FR("apagon"), 2):
            L[k].data.energy = b * (1 + .16 * ruido(f / FPS, 70, 3))
            L[k].data.keyframe_insert("energy", frame=f)
    # parpadeo blanco/rojo: tres destellos en 0,6 s (más de tres por segundo puede dar crisis)
    blancos = destellos()
    for o, b in ((L["rojo"], 44), (L["rojo2"], 22), (L["rojo3"], 34)):
        cl = [(C, 0, ROJO), (K - aF, 0, ROJO)]
        cerca = canal((Z + .2, 1), (Z + 1.1, .58 if o is not L["rojo2"] else 1))   # de cerca, la cara más honda para que manden los cristales
        for f in range(FR("calavera"), F1 + 1):
            d = f - FR("calavera")
            if f in blancos or d < 18:
                bl = f in blancos
                cl.append((f / FPS, b * (.45 if bl else 1.10) * cerca(f / FPS), "#FFD8D0" if bl else ROJO))
            else:
                cl.append((f / FPS, b * (1 + .10 * math.sin(d * .55)) * cerca(f / FPS), ROJO))
        anima_luz(o, cl, "CONSTANT")
    for m, b, r in ((M["led_m"], 7, .10), (M["led_c"], 3.5, .10), *[(x, 1.6, .15) for x in R["teclas"]]):
        anima_emision(m, [(C, b), (K - aF, b), (K, b * r)], "CONSTANT")

    anima_emision(M["ojo"], [(C, .05), (K - aF, .05), (K, .30), (Z, .30), (Z + .9, .55)])

    # cristales: la calavera aparece y el cristal se oscurece como un espejo
    ml, em, tr = P["lente"]
    ref, cla = em.inputs["Strength"], tr.inputs["Color"]
    osc = canal((K, .55), (K + .06, .20), (Z, .16), (Z + .9, .05))
    fue = canal((K - aF, 0, "l"), (K, .5, "l"), (S + .3, .9), (Z, 1.0), (Z + .9, 1.9))
    for f in range(F0, F1 + 1):
        t = f / FPS
        ref.default_value = 0 if t < K - .001 else fue(t); ref.keyframe_insert("default_value", frame=f)
        c = osc(t); cla.default_value = (c, c, c, 1); cla.keyframe_insert("default_value", frame=f)
        bri = P["brillo"].inputs["Strength"]
        P["brillo"].inputs["Color"].default_value = (*srgb("#BFFFF2" if t < A else "#FFB0A8"), 1)
        P["brillo"].inputs["Color"].keyframe_insert("default_value", frame=f)
        bri.default_value = .22 if t < A else (.05 if t < K else .10); bri.keyframe_insert("default_value", frame=f)
    interp(ml.node_tree, "CONSTANT")
    w = bpy.data.worlds.new("mundo")
    bpy.context.scene.world = w
    bg = next(n for n in w.node_tree.nodes if n.type == "BACKGROUND")
    bg.inputs[0].default_value = (.020, .018, .045, 1)
    return L


# ---------- cámara ----------
def anima_camara(cam):
    """de lado → golpe del susto → se lanza a las gafas"""
    fin = fk(G)
    Mg = fin["cabeza"]
    v = fin["v"]
    ojo_f = Mg @ V((0, -.151 + v["gaf_y"], Z_OJO + v["gaf_z"]))
    dir_f = (Mg.to_3x3() @ V((.16, -1, -.05))).normalized()
    arr = Mg.to_3x3() @ V((0, 0, 1))
    der = Mg.to_3x3() @ V((1, 0, 0))
    ojo_f = ojo_f + der * .004
    P1 = ojo_f + dir_f * .625
    A1 = ojo_f - arr * .035                                      # las gafas quedan algo por encima del centro
    f0, f1 = 40.0, 44.0
    kz = lambda t: ease("q", (t - Z) / (G - .30 - Z))
    sigue = canal((Z + .9, .045), (G, 0))                        # tras frenar sigue entrando un pelo, para que no se muera
    vive = canal((S, 0), (S + .06, 1), (S + .8, .25), (Z + .5, 0))

    def pos(t):
        d = t - C
        k = kz(t)
        az = -1.33 + .05 * d
        P0 = V((az + .02 * math.sin(d * 1.1), -3.36 + .055 * d, .86 + .02 * math.sin(d * .9)))
        A0 = V((-.060 - .004 * d, 0, .725 + .012 * d))
        sig = ss(S + .05, S + .6, t)                              # sigue a la silla
        A0 += V((.24, 0, .12)) * sig; P0 += V((.24, .22, .02)) * sig
        sh = vive(t)
        P0 += V((ruido(t, 80, 9), 0, ruido(t, 81, 9))) * .05 * sh
        A0 += V((ruido(t, 82, 8), 0, ruido(t, 83, 8))) * .06 * sh
        retro = .10 * ss(Z - .10, Z + .12, t) * (1 - ss(Z + .12, Z + .5, t))   # coge carrerilla
        P0 += (P0 - A0).normalized() * retro
        # arco: primero cierra hacia la cara y luego entra recto
        p = P0.lerp(P1 + dir_f * sigue(t), k) + V((-.34, -.10, .05)) * math.sin(math.pi * k)
        a = A0.lerp(A1, ease("s", (t - Z) / (G - .30 - Z) * 1.35))
        giro = rad(-1.2 * sh * ruido(t, 84, 7) + 5 * math.sin(math.pi * k) * (1 if k < 1 else 0))
        return p, a, giro, k

    cam.rotation_mode = "QUATERNION"
    ant = None
    for f in range(F0 - 1, F1 + 2):
        t = min(f / FPS, G)
        p, a, g, k = pos(t)
        q = mira(p, a, g)
        if ant and ant.dot(q) < 0: q.negate()
        ant = q.copy()
        cam.location, cam.rotation_quaternion = p, q
        cam.keyframe_insert("location", frame=f); cam.keyframe_insert("rotation_quaternion", frame=f)
        cam.data.lens = 12 / math.tan(rad(f0 + (f1 - f0) * k) / 2)
        cam.data.keyframe_insert("lens", frame=f)
        r = fk(t)
        cara = r["cabeza"] @ V((0, -.14, .15))
        cam.data.dof.focus_distance = max(.1, (cara - p).length); cam.data.dof.keyframe_insert("focus_distance", frame=f)
        cam.data.dof.aperture_fstop = mezcla(2.0, 9.0, k); cam.data.dof.keyframe_insert("aperture_fstop", frame=f)
    interp(cam, "LINEAR"); interp(cam.data, "LINEAR")


def copia_final():
    sal = os.environ.get("SALIDA", os.path.join(W, "fotogramas", "jose"))
    ext = "png" if os.environ.get("PNG") else "jpg"
    o = os.path.join(sal, f"f{F1:05d}.{ext}")
    if not os.path.exists(o):
        print("COPIA: falta", o); return
    for f in range(F1 + 1, FFIN + 1):
        shutil.copyfile(o, os.path.join(sal, f"f{f:05d}.{ext}"))
    print(f"COPIA {F1} -> {F1 + 1}..{FFIN}")


def main():
    if os.environ.get("SOLOCOPIA"):
        return copia_final()
    nueva()
    M = materiales()
    R = cuarto(M, mat_pantalla())
    Si = silla(M)
    P = jose(M)
    anima_jose(P, Si)
    luces(M, R, P)
    cam = camara("cam", 40, 3.5, 2.0)
    anima_camara(cam)
    prepara_render(exposicion=0.35, bloom=0.30, umbral=1.2, dispersion=0.004)
    fr = lista_frames(range(F0, F1 + 1))
    renderiza("jose", range(F0, F1 + 1))
    if fr[-1] == F1 and len(fr) > 1 and fr[-1] - fr[0] == len(fr) - 1:      # tramo seguido que llega al final
        copia_final()


if __name__ == "__main__":
    main()
