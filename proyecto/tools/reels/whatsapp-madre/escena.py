"""Dormitorio pov del reel whatsapp-madre, de noche: una sola toma, de 0 a congela. Recostado en la cama, el móvil enorme en la mano y, detrás, la torre de táperes.

Render:  blender-turno.sh -b --factory-startup -P escena.py -- [frames]      (ver comun.py: ANCHO, MUESTRAS, SALIDA, SALTA, GUARDA, PNG)
Extra:   MIDE=1    escribe dónde caen el móvil y la torre en píxeles 1080×1920 de cada fotograma pedido, sin renderizar.
         REVISA=1  busca manos que atraviesan el móvil o se acercan demasiado a la cámara, sin renderizar.
Todo sale de tiempos.json. El mundo: +Y hacia los pies de la cama y la ventana, +X hacia la mesita.
Cuarto, ciudad, cortinas y luz de luna: guardia-3am/dormitorio.py. Cama, móvil en la mano y pulgar: factura-aws/escena_dormitorio.py.
Nuevo aquí: torre() y su tapa, la mano izquierda (toca el nombre; luego, «vale, vale»), la lámpara de la mesita y el paso del móvil a la torre.
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from piezas import *
from comun import _J
from bpy_extras.object_utils import world_to_camera_view

VIBRA = _J["vibra"]
FCONG = FR("congela")                                          # de aquí al final, Remotion deja quieto este fotograma
S = nueva()
rotar = lambda a, eje: Matrix.Rotation(G(a), 4, eje)
mover = lambda *v: Matrix.Translation(v)


# ---------------------------------------------------------------- utilidades
def vibra(t):
    """0..1: el móvil vibra en la mano"""
    return max((1.0 if a <= t < b else 0.0) * (1 - ss(b - 0.06, b, t)) * (ss(a, a + 0.03, t) if a > 0 else 1.0) for a, b in VIBRA)


def tramo_k(t, a, b, sube=0.3, baja=0.3):
    """0→1→0: vale 1 entre a y b, con entrada y salida suaves"""
    return ss(a, a + sube, t) * (1 - ss(b - baja, b, t))


def nivel(t, claves):
    """claves = [(cuándo empieza, valor o tupla, cuánto tarda)]: va de un valor al siguiente"""
    v = claves[0][1]
    for a, w, d in claves[1:]:
        if t <= a:
            break
        k = ss(a, a + d, t)
        v = tuple(mezcla(p, q, k) for p, q in zip(v, w)) if hasattr(w, "__len__") else mezcla(v, w, k)
    return v


def encuadra(ojo, p, px, py, foc, giro=0.0):
    """Cuaternión de cámara, puesta en ojo, con el punto p en el píxel (px, py) de 1080×1920; foc = focal en píxeles."""
    ojo, p = V3(ojo), V3(p)
    L = (p - ojo).normalized()
    for _ in range(7):
        q = mira(ojo, ojo + L, giro)
        v = q.inverted() @ (p - ojo)
        x, y = 540 + foc * v.x / -v.z, 960 - foc * v.y / -v.z
        L = (q @ V3(((x - px) / foc, -(y - py) / foc, -1))).normalized()
    return mira(ojo, ojo + L, giro)


def cam_mundo(ojo, q):
    return Matrix.Translation(ojo) @ q.to_matrix().to_4x4()


respira = lambda t: math.sin(t * 2 * math.pi / 3.4)

# ---------------------------------------------------------------- materiales
M_pared = mat("pared", "#66779a", 0.92)
M_techo = mat("techo", "#5a6888", 0.95)
M_suelo = mat("suelo", "#5b4334", 0.6)
M_blanco = mat("blanco", "#b8c3d6", 0.7)
M_madera = mat("madera", "#6b4630", 0.62)
M_madera2 = mat("madera2", "#4c3124", 0.62)
M_edredon = mat("edredon", "#8390ab", 0.95)
M_sabana = mat("sabana", "#c4d0e6", 0.92)
M_cortina = mat("cortina", "#4b5f8c", 0.95)
M_oscuro = mat("oscuro", "#15181f", 0.6)
M_piel = mat("piel", "#D2A084", 0.72)
M_manga = mat("manga", "#93a3bf", 0.9)


def dibujo(m, col, paso=0.105, ancho=0.10):
    """Cuadros finos sobre la tela, con las coordenadas del objeto."""
    nt = m.node_tree
    N = lambda op, a, b: (lambda n: (setattr(n, "operation", op), [nt.links.new(v, n.inputs[i]) if hasattr(v, "links") else setattr(n.inputs[i], "default_value", v) for i, v in enumerate((a, b))], n.outputs[0])[2])(nt.nodes.new("ShaderNodeMath"))
    co = nt.nodes.new("ShaderNodeTexCoord"); se = nt.nodes.new("ShaderNodeSeparateXYZ")
    nt.links.new(co.outputs["Object"], se.inputs[0])
    raya = [N("LESS_THAN", N("FRACT", N("DIVIDE", N("ADD", se.outputs[e], 10.0 + d), paso), 0), ancho) for e, d in (("X", 0.03), ("Y", 0.0))]
    mx = nt.nodes.new("ShaderNodeMix"); mx.data_type = "RGBA"
    nt.links.new(N("MULTIPLY", N("MAXIMUM", raya[0], raya[1]), 0.75), mx.inputs[0])
    b = bsdf(m)
    c = [i for i in mx.inputs if i.type == "RGBA"]
    c[0].default_value = b.inputs["Base Color"].default_value
    c[1].default_value = (*srgb(col), 1)
    nt.links.new([o for o in mx.outputs if o.type == "RGBA"][0], b.inputs["Base Color"])


dibujo(M_edredon, "#c3cad8")

# ---------------------------------------------------------------- habitación
XD, YF, XI, YC, ALTO = 1.62, 3.30, -2.10, -0.46, 2.65          # pared derecha, del fondo, izquierda, del cabecero
VX0, VX1, VZ0, VZ1 = -0.62, 1.02, 1.30, 2.30                   # hueco de la ventana
COMODA_Z = 0.84


def habitacion():
    g = 0.12
    par = [
        ((g, YF - YC + 1, ALTO), (XD + g / 2, (YF + YC) / 2, ALTO / 2)),
        ((g, YF - YC + 1, ALTO), (XI - g / 2, (YF + YC) / 2, ALTO / 2)),
        ((XD - XI + 1, g, ALTO), ((XD + XI) / 2, YC - g / 2, ALTO / 2)),
        ((VX0 - XI, g, ALTO), ((VX0 + XI) / 2, YF + g / 2, ALTO / 2)),
        ((XD - VX1, g, ALTO), ((VX1 + XD) / 2, YF + g / 2, ALTO / 2)),
        ((VX1 - VX0, g, VZ0), ((VX0 + VX1) / 2, YF + g / 2, VZ0 / 2)),
        ((VX1 - VX0, g, ALTO - VZ1), ((VX0 + VX1) / 2, YF + g / 2, (ALTO + VZ1) / 2)),
    ]
    p = cajas("paredes", par, M_pared)
    p.visible_shadow = False
    te = caja("techo", (XD - XI + 1, YF - YC + 1, 0.1), ((XD + XI) / 2, (YF + YC) / 2, ALTO + 0.05), M_techo)
    te.visible_shadow = False
    cajas("suelo", [((0.16, YF - YC + 0.6, 0.02), (XI + 0.08 + i * 0.165, (YF + YC) / 2, -0.01)) for i in range(24)], M_suelo, bisel=0.002)
    cajas("rodapie", [((0.02, YF - YC, 0.10), (XD - 0.01, (YF + YC) / 2, 0.05)), ((XD - XI, 0.02, 0.10), ((XD + XI) / 2, YF - 0.01, 0.05))], M_blanco, bisel=0.004)
    # marco y repisa de la ventana
    cx, cz, w, h = (VX0 + VX1) / 2, (VZ0 + VZ1) / 2, VX1 - VX0, VZ1 - VZ0
    cajas("marco", [((w + 0.12, 0.05, 0.06), (cx, YF - 0.02, VZ1 + 0.03)), ((w + 0.02, 0.13, 0.045), (cx, YF - 0.03, VZ0 - 0.022)),
                    ((0.06, 0.05, h), (VX0 - 0.03, YF - 0.02, cz)), ((0.06, 0.05, h), (VX1 + 0.03, YF - 0.02, cz)),
                    ((0.035, 0.05, h), (cx, YF + 0.05, cz)), ((w, 0.05, 0.03), (cx, YF + 0.05, VZ0 + 0.015))], M_blanco, bisel=0.006)
    # persiana veneciana a medio bajar: solo se ve, las rayas las hacen las máscaras de luz
    r = Matrix.Rotation(math.radians(28), 4, "X")
    pe = cajas("persiana", [((w - 0.03, 0.042, 0.0025), (cx, YF + 0.005, VZ1 - 0.03 - i * 0.042), r) for i in range(10)]
               + [((w - 0.02, 0.035, 0.022), (cx, YF + 0.005, VZ1 - 0.03 - 10 * 0.042))], M_blanco)
    pe.visible_shadow = False
    # riel
    caja("riel", (w + 0.75, 0.022, 0.022), (cx, YF - 0.12, VZ1 + 0.14), M_oscuro, bisel=0.004)


def cortina(name, x0, x1, fase):
    nx, nz = 90, 16
    z0, z1 = 0.25, VZ1 + 0.13

    def pt(i, j, viento):
        u, v = i / nx, j / nz
        x = x0 + (x1 - x0) * u
        a = 0.032 * (0.55 + 0.45 * (1 - v))
        y = YF - 0.13 + a * math.sin(u * (x1 - x0) * 62 + fase) + 0.012 * math.sin(u * 9 + v * 3 + fase)
        k = (1 - v) ** 1.6
        return (x + viento * 0.05 * k * math.sin(u * 3 + 1), y - viento * 0.13 * k * (0.5 + 0.5 * math.sin(u * 5 + fase)), z0 + (z1 - z0) * v)

    vs = [pt(i, j, 0) for j in range(nz + 1) for i in range(nx + 1)]
    fs = [(j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i) for j in range(nz) for i in range(nx)]
    o = malla(name, vs, fs, M_cortina, suave=True)
    o.shape_key_add(name="Base")
    k = o.shape_key_add(name="viento")
    for n, c in enumerate(pt(i, j, 1) for j in range(nz + 1) for i in range(nx + 1)):
        k.data[n].co = c
    k.slider_min, k.slider_max = -1, 1
    curva(o.data.shape_keys, 'key_blocks["viento"].value', [0.35 + 0.65 * ruido(t, 5 + fase, 0.45) for t in TT])
    return o


def ciudad():
    rnd = random.Random(7)
    M_ed = mat("edificio", "#101a2e", 0.9, emit="#152644", fuerza=0.55)
    M_ed2 = mat("edificio2", "#0b1322", 0.9, emit="#0f1c34", fuerza=0.5)
    luces = [mat("v_calida", "#201408", 0.8, emit="#ffb45e", fuerza=2.6), mat("v_fria", "#101820", 0.8, emit="#cfe2ff", fuerza=1.7), mat("v_ambar", "#201005", 0.8, emit="#ff8a3a", fuerza=2.0)]
    ed, ed2, vs, fs, mi = [], [], [], [], []
    for capa, (y, n, a0, a1, h0, h1, p) in enumerate([(26, 13, 2.4, 4.0, 3.0, 9.5, 0.30), (44, 15, 3.4, 6.0, 9, 19, 0.24)]):
        x = -22 - capa * 14
        for _ in range(n):
            w, h = rnd.uniform(a0, a1), rnd.uniform(h0, h1)
            (ed if capa == 0 else ed2).append(((w, 3, h + 14), (x + w / 2, y + 1.5, h / 2 - 7)))
            pasox, pasoz = 0.62 + capa * 0.35, 0.80 + capa * 0.45
            for i in range(int(w / pasox)):
                for j in range(int((h + 6) / pasoz)):
                    if rnd.random() < p:
                        cx, cz = x + (i + 0.6) * pasox, h - 0.6 - j * pasoz
                        a, b = pasox * 0.27, pasoz * 0.28
                        k = len(vs)
                        vs += [(cx - a, y - 0.02, cz - b), (cx + a, y - 0.02, cz - b), (cx + a, y - 0.02, cz + b), (cx - a, y - 0.02, cz + b)]
                        fs.append((k, k + 1, k + 2, k + 3)); mi.append(rnd.choice([0, 0, 0, 1, 2]))
            x += w + rnd.uniform(0.1, 0.9)
    for o in (cajas("ciudad1", ed, M_ed), cajas("ciudad2", ed2, M_ed2)):
        o.visible_shadow = False
    v = malla("ventanitas", vs, fs, luces)
    v.data.polygons.foreach_set("material_index", mi)
    v.visible_shadow = False
    # cielo: degradado de noche
    m = bpy.data.materials.new("cielo")
    nt = m.node_tree
    b = bsdf(m)
    co = nt.nodes.new("ShaderNodeTexCoord"); se = nt.nodes.new("ShaderNodeSeparateXYZ"); ra = nt.nodes.new("ShaderNodeValToRGB")
    nt.links.new(co.outputs["Generated"], se.inputs[0]); nt.links.new(se.outputs["Y"], ra.inputs[0]); nt.links.new(ra.outputs[0], b.inputs["Emission Color"])
    e = ra.color_ramp.elements
    e[0].position, e[0].color = 0.36, (*srgb("#4a6fae"), 1)
    e[1].position, e[1].color = 0.75, (*srgb("#142c5c"), 1)
    b.inputs["Base Color"].default_value = (0, 0, 0, 1)
    b.inputs["Emission Strength"].default_value = 0.85
    c = plano("cielo", 160, 90, (0, 70, 6), m, rot=(math.pi / 2, 0, 0))
    c.visible_shadow = False
    # farola de la calle: punto cálido lejano, y su brillo en la cortina
    M_far = mat("farola", "#201008", 0.8, emit="#ffa040", fuerza=9)
    caja("farola", (0.34, 0.34, 0.16), (2.05, 11.0, 3.12), M_far, bisel=0.05)
    cajas("farola_poste", [((0.07, 0.07, 5), (2.45, 11.0, 0.7)), ((0.5, 0.07, 0.07), (2.25, 11.0, 3.22))], M_oscuro)


def zocalo():
    """Cómoda bajo la ventana. El router y los libros de siempre, apartados: el sitio bueno es de los táperes."""
    y = YF - 0.25
    caja("comoda", (1.5, 0.42, 0.84), (0.25, y, 0.42), M_madera2, bisel=0.012)
    cajas("cajones", [((0.70, 0.02, 0.22), (0.25 + s * 0.365, y - 0.215, 0.16 + i * 0.25)) for s in (-1, 1) for i in range(3)], M_madera, bisel=0.006)
    cajas("tiradores", [((0.10, 0.02, 0.014), (0.25 + s * 0.365, y - 0.235, 0.16 + i * 0.25)) for s in (-1, 1) for i in range(3)], M_oscuro, bisel=0.004)
    prop("P_libros", (0.84, y, 0.84), 0.2, 1.0)
    caja("router", (0.20, 0.13, 0.03), (-0.30, y - 0.03, 0.855), M_oscuro, bisel=0.006)
    cajas("router_ant", [((0.012, 0.008, 0.16), (-0.37, y + 0.03, 0.94)), ((0.012, 0.008, 0.16), (-0.23, y + 0.03, 0.94))], M_oscuro, bisel=0.003)
    for i in range(4):
        m = mat(f"router_led{i}", "#04140a", 0.5, emit="#38ff9a" if i else "#ffb020", fuerza=4)
        caja(f"router_l{i}", (0.008, 0.004, 0.005), (-0.345 + i * 0.022, y - 0.096, 0.857), m)
        fuerza(m, lambda t, i=i: 5.0 if (i == 0 or noise.noise(V3((t * 7, i * 9.1, 0))) > -0.1) else 0.4)


def poster():
    """Cuadro del pingüino en la pared derecha: se ve en el giro."""
    r = vacio("cuadro", (XD - 0.012, 1.52, 1.52), rot=(math.pi / 2, 0, -math.pi / 2))
    caja("cu_marco", (0.52, 0.68, 0.024), (0, 0, 0), M_oscuro, r, bisel=0.006)
    plano("cu_fondo", 0.46, 0.62, (0, 0, 0.0125), mat("cu_fondo", "#d99a4e", 0.9), r)
    N, B, NA = mat("cu_n", "#12151c", 0.9), mat("cu_b", "#e9edf5", 0.9), mat("cu_na", "#e8821e", 0.9)
    for sz, c, m in [((0.24, 0.30), (0, -0.06), N), ((0.17, 0.15), (0, 0.15), N), ((0.15, 0.22), (0, -0.09), B), ((0.045, 0.05), (-0.035, 0.17), B),
                     ((0.045, 0.05), (0.035, 0.17), B), ((0.07, 0.035), (0, 0.125), NA), ((0.09, 0.035), (-0.065, -0.22), NA), ((0.09, 0.035), (0.065, -0.22), NA),
                     ((0.045, 0.19), (-0.14, -0.05), N), ((0.045, 0.19), (0.14, -0.05), N)]:
        caja("cu_p", (*sz, 0.008), (*c, 0.016 + (0.004 if m is not N else 0)), m, r)
    for s in (-1, 1):
        caja("cu_ojo", (0.018, 0.022, 0.006), (s * 0.030, 0.168, 0.026), N, r)


# ---------------------------------------------------------------- la torre de táperes
TORRE = V3((0.42, YF - 0.255, COMODA_Z))
# de abajo arriba: ancho, fondo, alto, tapa, cuerpo, letrero de tu madre, corrido a la derecha, giro en grados
TAPERES = [
    (0.360, 0.270, 0.122, "#B3150B", "#DDE7EA", "COCIDO", 0.000, 2),
    (0.300, 0.230, 0.066, "#0B66AC", "#CFE4EE", None, -0.012, -7),
    (0.335, 0.250, 0.084, "#DE9C00", "#EFEBDD", None, 0.010, 5),
    (0.270, 0.210, 0.058, "#0F8440", "#D5EBDD", None, -0.014, -10),
    (0.345, 0.250, 0.118, "#067C7A", "#D9ECEB", "LENTEJAS", 0.004, -2),
    (0.280, 0.220, 0.062, "#D65206", "#F1E2D6", None, 0.020, 9),
    (0.310, 0.230, 0.080, "#5230A6", "#E2DCEE", None, -0.004, -5),
    (0.250, 0.200, 0.054, "#C41C55", "#F2DDE4", None, 0.016, 12),
    (0.335, 0.240, 0.114, "#DE9C00", "#EFEBDD", "CROQUETAS", 0.012, 2),
    (0.265, 0.210, 0.058, "#B3150B", "#DDE7EA", None, 0.034, -8),
    (0.295, 0.220, 0.076, "#0B66AC", "#CFE4EE", None, 0.014, 6),
    (0.240, 0.190, 0.054, "#0F8440", "#D5EBDD", None, 0.040, -12),
    (0.265, 0.200, 0.068, "#D65206", "#F1E2D6", None, 0.022, 7),
    (0.215, 0.175, 0.058, "#C41C55", "#F2DDE4", None, 0.042, -9),
]
ROTULADOR = "/System/Library/Fonts/MarkerFelt.ttc"
TW, TD, TH = TAPERES[-1][0], TAPERES[-1][1], max(0.017, TAPERES[-1][2] * 0.20)       # la tapa que se cae
T_RES, T_CAE = 0.24, 0.42                                      # resbala y cae un metro (tiempos.py: clac1 = tapa + 0,66)


def cae(t):
    """Matriz de la tapa de arriba respecto a su sitio en la torre (x derecha, -y hacia ti). Se calcula por el centro de la tapa y se devuelve a su base."""
    d, c0 = t - T["tapa"], V3((0.018, -0.006, 0.010 + TH / 2))
    alto = -(ALTO_TORRE - TH) + TD * 0.475 - c0.z                # lo que baja el centro hasta dar de canto en la cómoda
    if d <= 0:
        c, a, y, g = c0, 0.0, 9, 8
    elif d < T_RES:                                            # resbala, y al pasar el centro del borde, vuelca
        u = d / T_RES
        c, a, y, g = c0 + V3((-0.006 * u, -0.134 * u ** 1.5, -0.012 * max(0, u - 0.6) ** 1.0)), 30 * max(0, (u - 0.35) / 0.65) ** 2, 9 * (1 - u), 8 - 3 * u
    elif t < T["clac1"]:
        s = d - T_RES; u = s / T_CAE; v0 = (-alto - 0.005 - 4.9 * T_CAE ** 2) / T_CAE
        c, a, y, g = c0 + V3((-0.006 - 0.012 * u, -0.134 - 0.066 * ss(0, 1, u) ** 0.6, -0.005 - v0 * s - 4.9 * s * s)), 30 + 78 * ss(0, 1, 0.15 + 0.7 * u) / ss(0, 1, 0.85), 10 * u, 5
    else:                                                      # rebota hacia ti y desaparece por abajo
        s = t - T["clac1"]
        c, a, y, g = c0 + V3((-0.018 + 0.16 * s, -0.200 - 0.62 * s, alto + 0.85 * s - 4.9 * s * s)), 108 + 330 * s, 10 + 70 * s, 5 + 60 * s
    return Matrix.Translation(c) @ rotar(g, "Z") @ rotar(a, "X") @ rotar(y, "Y") @ mover(0, 0, -TH / 2)


def torre():
    """14 táperes de tu madre, sin devolver, contra la ventana. La tapa de arriba va suelta y ya torcida: es la que se cae en `tapa`."""
    r = vacio("TORRE", TORRE)
    M_cinta, M_tinta = mat("cinta", "#F2E6C4", 0.85), mat("rotulador", "#04060E", 0.95)
    tapas, z, ult = {}, 0.0, None
    for i, (w, d, h, col, cu, letrero, dx, g) in enumerate(TAPERES):
        p = vacio(f"tap{i}", (dx, 0, z), r, (0, 0, G(g)))
        M_c = mat(f"tap_c{i}", cu, 0.38, coat=0.35)            # plástico lechoso
        M_t = tapas.setdefault(col, mat("tap_t" + col[1:], col, 0.42, coat=0.25))
        ht = max(0.017, h * 0.20)
        caja(f"tap{i}_c", (w * 0.93, d * 0.93, h - ht), (0, 0, (h - ht) / 2), M_c, p, bisel=0.014, seg=3)
        caja(f"tap{i}_n", (w * 0.955, d * 0.955, 0.008), (0, 0, h - ht - 0.006), M_c, p, bisel=0.003)       # reborde
        q = vacio(f"tap{i}_tapa", (0, 0, h - ht), p)
        caja(f"tap{i}_t", (w, d, ht), (0, 0, ht / 2), M_t, q, bisel=0.007, seg=3)
        cajas(f"tap{i}_p", [((0.010, d * 0.34, ht * 1.9), (s * (w / 2 + 0.002), 0, ht * 0.30)) for s in (-1, 1)] + [((w * 0.30, 0.010, ht * 1.9), (0, -d / 2 - 0.002, ht * 0.30))] * (not letrero), M_t, q, bisel=0.003)
        if letrero:
            c = vacio(f"cinta{i}", (0.0, -d * 0.93 / 2 - 0.0012, (h - ht) * 0.47), p, (0, G((-2.5, 2.0, -1.5)[i % 3]), 0))
            caja(f"cinta{i}_c", (w * 0.88, 0.0022, 0.080), (0, 0, 0), M_cinta, c)
            texto(f"cinta{i}_l", letrero, dict(COCIDO=0.104, LENTEJAS=0.094, CROQUETAS=0.084)[letrero], (0, -0.0016, 0.001), M_tinta, c, fuente=ROTULADOR, grosor=0.0002)
        ult = (q, w, ht)
        z += h
    q, w, ht = ult
    # torcida desde el principio; en `tapa` resbala hacia ti, vuelca, baja rozando la torre, da en el canto de la cómoda (clac1) y se va al suelo (clac2, clac3)
    q0 = q.location.z
    clava(q, lambda t: mover(0, 0, q0) @ cae(t))
    return r, z


ALTO_TORRE = sum(x[2] for x in TAPERES)
CENTRO = TORRE + V3((0.015, -0.10, ALTO_TORRE * 0.5))


# ---------------------------------------------------------------- cámara: tus ojos
FOV_A, FOV_B = 62.0, 40.0                                      # con el móvil delante; y mirando la torre
OJO_A, OJO_B = V3((0.050, -0.200, 1.060)), V3((0.060, 0.200, 1.215))       # recostado en el cabecero; te incorporas al ver los táperes


def va(t):
    """0..1: del móvil a la torre. Empieza al bajar el móvil y llega cuando el foco ya está allí."""
    return ss(T["baja"] + 0.15, T["foco"] + 0.55, t)


def foc(t):
    """focal en píxeles de 1080×1920"""
    return 960 / math.tan(G(mezcla(FOV_A, FOV_B, va(t))) / 2)


def m_camara(t, vivo=1.0):
    k = va(t)
    quieto = 1 - 0.75 * tramo_k(t, T["regla"], T["descuelga"], 0.5, 0.3)        # con el cartel de la regla, casi quieta: se está leyendo
    vivo *= quieto * (1 - 0.6 * k)
    ojo = OJO_A.lerp(OJO_B, k) + V3((0.005 * ruido(t, 14, 0.4), 0.005 * ruido(t, 15, 0.4), 0.0045 * respira(t))) * vivo
    ojo.y += 0.020 * ss(0, T["opciones"], t) + 0.012 * ss(T["crono"], T["respuesta"], t)
    sac = golpe(t, T["respuesta"], 0.03, 0.10) + 0.6 * golpe(t, T["clac1"], 0.04, 0.12)
    cab = -8.0 + (0.55 * ruido(t, 16, 0.4) + 0.12 * respira(t)) * vivo + 0.5 * sac
    qa = Quaternion((0, 0, 1), -G(0.6 * ruido(t, 17, 0.35) * vivo)) @ Quaternion((1, 0, 0), G(90 + cab)) @ Quaternion((0, 0, 1), G((-1.2 + 0.6 * ruido(t, 18, 0.3)) * vivo))
    if k <= 0:
        return cam_mundo(ojo, qa)
    qb = encuadra(ojo, CENTRO, 322 + 4 * ruido(t, 21, 0.3), 790 + 5 * ruido(t, 22, 0.35), foc(t), G(0.8))
    return cam_mundo(ojo, qa.slerp(qb, k))


# ---------------------------------------------------------------- móvil en la mano
MOV_W, MOV_H, MOV_G = 0.0780, 0.1520, 0.0085
FR_MOV = MOV_G / 2                                             # cara de delante


def en_mano(t):
    """El móvil delante de tus ojos (espacio de la cámara): enorme y centrado hasta `baja`; luego abajo a la derecha, con la llamada en marcha.
    Se da en píxeles de 1080×1920: ancho y dónde cae su centro."""
    ancho = nivel(t, [(0, 668, 0), (0.0, 684, 3.4), (T["bizum"], 690, 0.6), (T["crono"], 700, 5.0), (T["ladron"], 730, 0.5), (T["cuenta"], 690, 0.5), (T["regla"], 640, 0.5), (T["baja"], 404, 1.5)])
    px, py = nivel(t, [(0, (540, 1416), 0), (T["regla"], (540, 1500), 0.5), (T["baja"], (806, 1352), 1.6)])
    gy, gx, gz = nivel(t, [(0, (-2.5, 3.0, -1.6), 0), (T["baja"], (-9.0, 7.0, -6.5), 1.6)])
    d = foc(t) * MOV_W / ancho
    m = 1 - 0.6 * va(t)
    px += 5 * ruido(t, 61, 0.5) * m; py += 7 * ruido(t, 62, 0.45) * m
    py += 16 * golpe(t, T["clac1"], 0.05, 0.16) - 10 * golpe(t, T["llama"] - 0.03, 0.05, 0.10)              # respingo con la tapa; y cede un poco al pulsar
    e, s = vibra(t), math.sin(t * 2 * math.pi * 13.7)
    ten = 0.0005 * tramo_k(t, T["opciones"], T["respuesta"], 1.0, 0.1)          # en la cuenta atrás tiembla un poco
    return (mover((px - 540) / foc(t) * d + 0.0005 * s * e + ten * ruido(t, 66, 9), (960 - py) / foc(t) * d + 0.0004 * abs(s) * e + ten * ruido(t, 67, 8), -d)
            @ rotar(gy + 0.8 * ruido(t, 63, 0.5), "Y") @ rotar(gx + 0.9 * ruido(t, 64, 0.4), "X") @ rotar(gz + 0.8 * ruido(t, 65, 0.4) + 0.35 * s * e, "Z"))


def m_movil(t):
    return m_camara(t, 0.3) @ en_mano(t)


def pantalla_movil():
    """La secuencia de pantallas.sh. Para una prueba basta con que estén el fotograma 0 y los que se van a sacar."""
    d = os.path.join(PANT, "movil")
    quiero = [0] + lista_frames(range(0, FFIN))
    faltan = [f for f in quiero if not os.path.exists(os.path.join(d, f"f{f:05d}.jpg"))]
    if faltan:
        print(f"AVISO faltan pantallas en {d}: {faltan[:8]}… va un color liso", flush=True)
        return mat("mov_pant", "#030303", 0.14, emit="#0E1621", fuerza=1.3)
    return pantalla("mov_pant", "movil", 0, FFIN, fuerza=1.7, brillo=0.14)


def movil():
    r = vacio("MOVIL")
    cu = mat("mov_c", "#0b0c10", 0.35, metal=0.4)
    caja("mov_cuerpo", (MOV_W, MOV_H, MOV_G), (0, 0, 0), cu, r, bisel=0.0032, seg=4)
    plano("mov_pantalla", 0.0725, 0.1450, (0, 0, MOV_G / 2 + 0.0002), pantalla_movil(), r)
    for s, y, l in ((1, 0.030, 0.020), (-1, 0.040, 0.012), (-1, 0.022, 0.016)):
        caja("mov_boton", (0.0012, l, 0.003), (s * MOV_W / 2, y, 0), cu, r)
    clava(r, m_movil)
    # la pantalla alumbra el pulgar y los dedos: azul crema con el chat, cálida cuando es ella de verdad
    a = luz("L_mov", "AREA", (0, 0.004, MOV_G / 2 + 0.010), 0.12, "#dfe8ff", rot=(math.pi, 0, 0), padre=r, shape="RECTANGLE", size=0.066, size_y=0.12)
    ch, ll = srgb("#dbe6ff"), srgb("#ffc890")
    curva(a.data, "energy", [0.12 + 0.05 * vibra(t) for t in TT])
    curva(a.data, "color", [tuple(mezcla(p, q, ss(T["descuelga"], T["descuelga"] + 0.1, t)) for p, q in zip(ch, ll)) for t in TT])
    # rebote por detrás, en los dedos que lo abrazan
    b = luz("L_mov_halo", "POINT", (-0.075, 0.020, 0.030), 0.045, "#cfdcff", padre=r, shadow_soft_size=0.02)
    b.data.specular_factor = 0.0
    return r


# ---------------------------------------------------------------- cama y edredón
COLCHON = 0.52


def alto_edredon(x, y):
    n = noise.noise
    ax = abs(x)
    # piernas dobladas debajo: rampa hasta las rodillas y caída a los pies
    lomo = 0.30 * ss(0.10, 0.50, y) * (1 - ss(0.80, 1.28, y)) + 0.055 * ss(1.05, 1.20, y) * (1 - ss(1.48, 1.66, y))
    lomo *= 1 - ss(0.27, 0.60, ax)
    ar = 0.030 * n(V3((x * 2.6 + 3, y * 2.1, 1.7))) + 0.017 * (1 - abs(n(V3((x * 5.2 + y * 2.4, y * 3.4 - x, 7.1)))) * 2.4) + 0.008 * n(V3((x * 13, y * 12, 3.3)))
    ang, r = math.atan2(y - 0.72, x + 1e-6), math.hypot(x, y - 0.72)          # pliegues que tiran desde las rodillas
    ar += 0.014 * math.sin(ang * 13 + 2.2 * n(V3((x * 3, y * 3, 9)))) * ss(0.26, 0.50, r) * (1 - ss(0.75, 1.15, r))
    return mezcla(COLCHON + 0.065 + lomo + ar, 0.30 + 0.05 * n(V3((x * 3, y * 4, 5))), ss(0.70, 0.84, ax))


def cama():
    caja("somier", (1.52, 2.16, 0.22), (0, 0.70, 0.19), M_madera2, bisel=0.02)
    caja("colchon", (1.50, 2.12, 0.21), (0, 0.70, COLCHON - 0.105), M_sabana, bisel=0.045, seg=4)
    caja("cabecero", (1.62, 0.07, 1.10), (0, YC + 0.05, 0.60), M_madera, bisel=0.02)
    caja("piecero", (1.58, 0.05, 0.62), (0, 1.84, 0.31), M_madera, bisel=0.018)
    nx, ny = 210, 230
    x0, x1, y0, y1 = -0.875, 0.875, 0.21, 1.83
    vs = []
    for j in range(ny + 1):
        y = y0 + (y1 - y0) * j / ny
        for i in range(nx + 1):
            x = x0 + (x1 - x0) * i / nx
            z = alto_edredon(x, y)
            b = 0.05 * (1 - ss(y0, y0 + 0.05, y))             # borde de arriba, redondeado
            vs.append((x, y + 0.012 * noise.noise(V3((x * 4, 0, 2))) * (1 - ss(y0, y0 + 0.15, y)), z - b))
    fs = [(j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i) for j in range(ny) for i in range(nx)]
    malla("edredon", vs, fs, M_edredon, suave=True)

    def almohada(name, c, w, d, h, giro, m):
        bm = bmesh.new()
        bmesh.ops.create_cube(bm, size=2)
        bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=14, use_grid_fill=True)
        for v in bm.verts:
            x, y, z = v.co
            f = (max(0.0, 1 - abs(x) ** 3.2) * max(0.0, 1 - abs(y) ** 3.2)) ** 0.42
            v.co = (x * w / 2 * (1 - 0.05 * y * y), y * d / 2 * (1 - 0.06 * x * x), z * h / 2 * (0.10 + 0.90 * f) + 0.012 * noise.noise(V3((x * 2.4, y * 2.2, 4 + z))))
        me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
        me.materials.append(m); me.shade_smooth()
        o = bpy.data.objects.new(name, me); S.collection.objects.link(o)
        o.location, o.rotation_euler = c, (0.0, 0.0, giro)
        return o
    almohada("almohada1", (0.40, -0.10, COLCHON + 0.045), 0.66, 0.42, 0.15, 0.10, M_sabana)
    almohada("almohada2", (-0.40, -0.12, COLCHON + 0.055), 0.66, 0.42, 0.17, -0.06, M_sabana)


def mesita():
    """Solo la mesita y su lámpara, que aquí está encendida: es la que alumbra los táperes."""
    prop("P_mesita", (1.10, 0.10, 0), -math.pi / 2, 1.1)
    prop("P_lampara", (1.215, -0.135, 0.526), 2.5, 0.95)


# ---------------------------------------------------------------- manos
def pulgar_a(lado, codo, fin):
    """Giros del pulgar (g de Pose) para que vaya de su base hacia codo y de ahí a fin (espacio de la mano)."""
    b0 = V3((-lado * 0.036, 0.022, -0.004))
    d1 = (V3(codo) - b0).normalized()
    x1, z1 = math.asin(max(-1, min(1, d1.z))), math.atan2(-d1.x, d1.y)
    r = Matrix.Rotation(z1, 3, "Z") @ Matrix.Rotation(x1, 3, "X")
    d2 = r.transposed() @ (V3(fin) - (b0 + d1 * 0.040)).normalized()
    x2, z2 = math.asin(max(-1, min(1, d2.z))), math.atan2(-d2.x, d2.y)
    return (x1, z1 - lado * 0.75, x2, z2 + lado * 0.35)


def pulgar_ik(lado, fin, hacia):
    """Lo mismo, con la yema en fin y el nudillo doblado hacia el lado que se le diga."""
    b0 = V3((-lado * 0.036, 0.022, -0.004))
    l1, l2 = 0.040, 0.026
    v = V3(fin) - b0
    d = max(0.016, min(v.length, (l1 + l2) * 0.995))
    v.normalize()
    a = (l1 * l1 - l2 * l2 + d * d) / (2 * d)
    p = V3(hacia); p = (p - v * p.dot(v)).normalized()
    return pulgar_a(lado, b0 + v * a + p * math.sqrt(max(0, l1 * l1 - a * a)), fin)


# más tumbada que en factura-aws y más metida detrás: con el móvil tan cerca, las yemas tienen que asomar por delante del canto y verse redondas
Q_PALMA = ejes((-math.sin(G(58)), math.cos(G(58)), 0.05), (0.05, 0, -1.0))
P_PALMA = V3((0.0706, -0.0570, -0.0236))
DEDOS = [(-0.0510, 0.0505, 0.0000), (-0.0506, 0.0300, 0.0050), (-0.0500, 0.0070, 0.0055), (-0.0498, -0.0150, 0.0040)]


BOTON = (660, 1150)                                            # el de llamar, en píxeles de la pantalla 900×1800 (Movil.tsx: BX, BY)


def en_cristal(u, v):
    """píxel de la pantalla del móvil (900×1800) → x, y en el espacio del móvil"""
    return (u / 900 - 0.5) * 0.0725, (0.5 - v / 1800) * 0.1450


def p_movil(t):
    """La derecha sujeta el móvil (espacio del móvil: x derecha, y arriba, z hacia ti): palma detrás, cuatro dedos en el canto izquierdo
    y el pulgar en el aire, sobre el teclado. Da un respingo con cada vibración."""
    qi = Q_PALMA.inverted()
    palma = P_PALMA + V3((0.0012, 0, 0))                                         # un pelo separada del canto: el pulgar pasa por encima sin rozarlo
    ap = 0.0004 * ss(T["descuelga"], T["descuelga"] + 0.2, t)                    # al descolgar, aprieta
    cs = [ik(1, i, qi @ (V3(o) + V3((ap, 0.0010 * ruido(t, 70 + i, 0.6), 0)) - palma)) for i, o in enumerate(DEDOS)]
    bx, by = en_cristal(*BOTON)
    x, y, z = nivel(t, [(0, (0.0250, -0.0420, 0.0205), 0), (T["opciones"], (0.0235, -0.0385, 0.0205), 0.5), (T["respuesta"], (0.0250, -0.0400, 0.0225), 0.12),
                        (T["ladron"] + 0.10, (0.0455, -0.0540, 0.0340), 0.22), (T["cuenta"] - 0.1, (0.0370, -0.0480, 0.0250), 0.7),       # con asco, fuera de la pantalla
                        (T["regla"] + 0.15, (bx + 0.003, by - 0.004, 0.0200), 0.75), (T["llama"] - 0.14, (bx, by, 0.0106), 0.13), (T["llama"] + 0.08, (bx + 0.004, by - 0.004, 0.0190), 0.22),
                        (T["llama"] + 0.55, (0.0325, -0.0440, 0.0185), 0.8), (T["baja"], (0.0325, -0.0440, 0.0170), 0.5)])
    duda = tramo_k(t, T["crono"], T["respuesta"], 0.4, 0.05)
    vivo = 1 - tramo_k(t, T["llama"] - 0.5, T["llama"] + 0.3, 0.3, 0.2)          # al pulsar, sin temblor: acierta en el botón
    x += 0.0040 * duda * ruido(t, 55, 1.1) + 0.0015 * vivo * ruido(t, 57, 0.6); y += 0.0055 * duda * ruido(t, 56, 1.0)
    z += 0.0045 * sum(golpe(t, a, 0.04, 0.12) for a, _ in VIBRA if a <= t < a + 1) + 0.0010 * duda * ruido(t, 58, 7)
    g = pulgar_ik(1, qi @ (V3((x, y, FR_MOV + z)) - palma), qi @ V3((0.75, 0.10, 1.00)))
    return Pose(palma, Q_PALMA, cs, g, -0.10).en(m_movil(t))


def p_indice(t):
    """La izquierda, con «Es su número»: el índice entra por la izquierda, toca el nombre de mamá y se va. En el espacio del móvil: por el centro solo pasa el dedo."""
    x, y = en_cristal(436, 150)
    k = ss(T["toca"] - 0.52, T["toca"] - 0.08, t) * (1 - ss(T["toca"] + 0.20, T["toca"] + 0.72, t))        # 0 fuera, 1 encima del nombre
    baja = ss(T["toca"] - 0.12, T["toca"], t) * (1 - ss(T["toca"] + 0.10, T["toca"] + 0.22, t))            # y solo entonces baja al cristal
    a, e = G(20 + 5 * (1 - k)), G(34)
    d = V3((math.cos(a) * math.cos(e), math.sin(a) * math.cos(e), -math.sin(e)))
    q = ejes(d, (-0.15, 0.25, 1.0))
    cs = [(-0.10 - 0.05 * baja, -0.20 - 0.08 * baja, 0.0), (-1.15, -1.35, 0.0), (-1.25, -1.40, 0.0), (-1.30, -1.45, 0.0)]
    pt = V3((x - 0.120 * (1 - k), y - 0.045 * (1 - k), FR_MOV + mezcla(0.034, 0.0088, baja) + 0.020 * (1 - k)))
    return coloca(-1, q, cs, 0, pt, (0.10, 0.45, -0.20, 0.30)).en(m_movil(t))


def p_izquierda(t):
    """la mano izquierda entera: primero toca el nombre; luego, por debajo del cuadro, va a su sitio para el «vale, vale»"""
    k = ss(T["toca"] + 0.80, T["opciones"] + 1.0, t)
    return p_indice(t) if k <= 0 else p_vale(t) if k >= 1 else p_indice(t).mezcla(p_vale(t), k)


def p_vale(t):
    """La izquierda: fuera de cuadro hasta `baja`; entonces se levanta en plan «vale, vale», con la palma hacia delante, y en `foco` se queda pillada."""
    k = sale(T["foco"] - 0.32, T["foco"] + 0.48, t) if t > T["foco"] - 0.32 else 0.0      # no antes: hasta que no te incorporas, el edredón le queda encima
    t0 = T["foco"] + 0.42                                                        # ya arriba: dos «vale, vale» mientras te riñe, y se queda pillada cuando mamá se calla
    vaiven = -math.sin((t - t0) * 2 * math.pi * 1.9) * tramo_k(t, t0, T["calla"] + 0.04, 0.10, 0.22) if t > t0 else 0.0
    enc = ss(T["clac1"], T["clac1"] + 0.12, t) * (1 - 0.45 * ss(T["clac3"], T["congela"], t))        # se encoge con el golpe de la tapa
    f = foc(t)                                                                   # la focal de este instante: con la del final, «fuera de cuadro» caía dentro
    d = mezcla(0.50, 0.74, k) * f / (960 / math.tan(G(FOV_B) / 2))               # sale de tu lado, cerca de ti, y se adelanta: así no atraviesa el edredón
    px, py = mezcla(-620, 226, k), mezcla(2500, 2010, k) + 40 * enc
    p = V3(((px - 540) / f * d, (960 - py) / f * d + 0.013 * vaiven, -d)) + V3((ruido(t, 81, 0.5), ruido(t, 82, 0.6), 0)) * 0.0012
    q = ejes((-0.10, 1.0, -0.26 + 0.24 * vaiven), (0.26, 0.10, 1.0))
    cs = [(mezcla((0.10, 0.04, -0.02, -0.10)[i], -0.35, enc) + 0.02 * ruido(t, 83 + i, 0.6), mezcla(-0.22 - 0.06 * i, -0.60, enc), -(0.15 - 0.100 * i)) for i in range(4)]
    return Pose(p, q, cs, (0.05, 0.12, -0.05, -0.10), -0.18).en(m_camara(t, 0.5))


# ---------------------------------------------------------------- foco y luz de ojo
PIEL_A, PIEL_B = 0.55, 3.4


def monta_camara():
    c = camara(fov_v=FOV_A, foco=0.18, f=5)
    clava(c, m_camara)
    curva(c.data, "lens", [12 * foc(t) / 960 for t in TT])
    foco, dia = [], []
    for t in TT:
        inv = m_camara(t).inverted()
        z = lambda p: max(0.12, -(inv @ V3(p)).z)
        dm = z(m_movil(t).translation)
        k = ss(T["foco"] - 0.40, T["foco"] + 0.30, t)
        leer = tramo_k(t, T["regla"] + 0.1, T["llama"], 0.4, 0.2)                # con el cartel, el móvil se va de foco hasta que llamas
        foco.append(mezcla(dm * (1 + 0.10 * leer), z(CENTRO + V3((0, -0.02, 0))), k))
        dia.append(mezcla(4.6, 19.0, k))
    curva(c.data, "dof.focus_distance", foco)
    curva(c.data, "dof.aperture_fstop", dia)
    # luz de ojo muy floja y cálida: sin ella la piel se queda gris con la luz azul
    o = luz("L_ojo", "POINT", (0.05, 0.06, 0.02), 0.12, "#ffd2ad", padre=c, sombra=False, shadow_soft_size=0.05)
    o.data.specular_factor = 0.0
    curva(o.data, "energy", [mezcla(0.05, 0.40, va(t)) for t in TT])
    # y una solo para las manos: que la piel sea piel y no piedra
    p = luz("L_piel", "AREA", (0.26, 0.16, -0.02), 0.72, "#ffbd92", rot=(G(-14), G(32), 0), padre=c, sombra=False, size=0.25)
    p.data.specular_factor = 0.0
    g = bpy.data.collections.new("solo_manos")
    for x in S.objects:
        if x.type == "MESH" and x.name.startswith(("MD_", "MI_")):
            g.objects.link(x)
    p.light_linking.receiver_collection = g
    curva(p.data, "energy", [mezcla(PIEL_A, PIEL_B, va(t)) for t in TT])
    return c


# ---------------------------------------------------------------- luz: la noche de guardia-3am y la lámpara de la mesita
def luces():
    w = bpy.data.worlds.new("noche")
    S.world = w
    bg = next(n for n in w.node_tree.nodes if n.type == "BACKGROUND")
    bg.inputs[0].default_value = (*srgb("#304a76"), 1)
    bg.inputs[1].default_value = 1.25
    hacia = lambda d, h: (V3(h) - V3(d)).to_track_quat("-Z", "Y").to_euler()

    def foco_persiana(name, desde, h, energia, ang, paso, tam, n=16, dist=0.9, col="#7fa8ff"):
        """Foco azul con una máscara de lamas delante: pinta las rayas de la persiana."""
        o = luz(name, "SPOT", desde, energia, col, rot=hacia(desde, h), spot_size=G(ang), spot_blend=0.35, shadow_soft_size=0.006)
        solo_sombra(cajas(name + "_lamas", [((tam, paso * 0.46, 0.002), (0, (i - n / 2) * paso, -dist)) for i in range(n + 1)], M_oscuro, o))
        return o
    foco_persiana("L_luna1", (-0.95, 3.12, 2.45), (0.02, 0.62, 0.86), 330, 50, 0.019, 1.0, 34, 0.55)
    foco_persiana("L_luna2", (-0.70, 2.70, 2.30), (XD, 0.32, 1.12), 210, 40, 0.036, 1.0, 18, 0.60)
    luz("L_ventana", "AREA", (0.2, YF - 0.25, 1.9), 15.0, "#7a9ee8", rot=(G(62), 0, 0), shape="RECTANGLE", size=1.5, size_y=0.9)
    luz("L_relleno", "AREA", (-0.8, 0.3, 2.3), 21, "#7391cf", rot=(G(50), G(-10), 0), size=1.2, sombra=False)
    luz("L_farola", "SPOT", (2.0, YF + 1.6, 2.35), 26, "#ff9a45", rot=hacia((2.0, YF + 1.6, 2.35), (0.1, YF - 0.2, 1.45)), spot_size=G(40), spot_blend=0.6, shadow_soft_size=0.05)
    luz("L_estante", "AREA", (0.1, 1.5, 2.2), 26, "#6f8fd0", rot=hacia((0.1, 1.5, 2.2), (1.5, 2.3, 1.1)), size=0.8, sombra=False)
    # la lámpara: un cono cálido en la torre. Floja mientras manda el móvil; sube cuando la miras, como cuando el ojo se acostumbra
    l = luz("L_lampara", "SPOT", (1.02, 0.10, 1.35), 0, "#ffbd78", rot=hacia((1.02, 0.10, 1.35), CENTRO + V3((0, 0, 0.02))), spot_size=G(33), spot_blend=0.75, shadow_soft_size=0.06)
    curva(l.data, "energy", [mezcla(LAMP_A, LAMP_B, ss(T["baja"] + 0.4, T["foco"] + 0.4, t)) for t in TT])


LAMP_A, LAMP_B = 90, 520


def polvo():
    """Motas que flotan en la luz: solo se ven donde da un rayo."""
    M = mat("polvo", "#dfe8ff", 0.9)
    rnd = random.Random(3)
    for g_ in range(5):
        vs, fs = [], []
        for _ in range(26):
            c = V3((rnd.uniform(-0.8, 1.45), rnd.uniform(0.95, 2.9), rnd.uniform(0.75, 1.9)))
            r = rnd.uniform(0.0005, 0.0009)
            k = len(vs)
            vs += [tuple(c + V3(v) * r) for v in ((1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1))]
            fs += [tuple(k + i for i in f) for f in ((0, 2, 4), (2, 1, 4), (1, 3, 4), (3, 0, 4), (2, 0, 5), (1, 2, 5), (3, 1, 5), (0, 3, 5))]
        o = malla(f"polvo{g_}", vs, fs, M)
        o.visible_shadow = False
        curva(o, "location", [(0.05 * ruido(t, 300 + g_, 0.13), 0.05 * ruido(t, 310 + g_, 0.12), 0.012 * t + 0.03 * ruido(t, 320 + g_, 0.2) - 0.18) for t in TT])


# ================================================================ montaje
t_ini = time.time()
habitacion(); ciudad(); zocalo(); poster()
cortina("cortina_i", -1.15, -0.50, 0.0)
cortina("cortina_d", 0.96, 1.40, 2.0)
cama(); mesita(); polvo()
torre()
prop("P_estanteria", (XD - 0.20, 2.42, 0), -math.pi / 2, 0.95)
prop("P_planta", (-1.55, 2.95, 0.0), 0.6, 1.5)                # al otro lado de la cómoda: en su sitio de siempre asomaba detrás del móvil
movil()
MD, MI = monta_mano("MD", 1, M_piel, M_manga, p_movil), monta_mano("MI", -1, M_piel, M_manga, p_izquierda)
luces()
CAM = monta_camara()
prepara_render(exposicion=float(os.environ.get("EXPO", 0.0)), bloom=0.30, umbral=1.25, dispersion=0.004)
print(f"MONTADO en {time.time() - t_ini:.1f}s", flush=True)


def a_px(p):
    q = world_to_camera_view(S, CAM, p)
    return (round(q.x * 1080), round((1 - q.y) * 1920))


def mide(frames):
    """MIDE=1: dónde caen la pantalla y la torre, en píxeles de 1080×1920 (para zonas.ts)"""
    for f in frames:
        S.frame_set(f)
        o = bpy.data.objects["mov_pantalla"]
        mov = [a_px(o.matrix_world @ v.co) for v in o.data.vertices]
        to = [a_px(q.matrix_world @ V3(c)) for q in S.objects if q.type == "MESH" and q.name.startswith("tap") for c in q.bound_box]
        print(f"MIDE f{f} t={f / FPS:.2f} móvil {mov} | torre x {min(p[0] for p in to)}–{max(p[0] for p in to)} y {min(p[1] for p in to)}–{max(p[1] for p in to)}", flush=True)


def revisa(frames):
    """REVISA=1: dedos metidos en el móvil (más de 1 mm) y manos demasiado cerca de la cámara"""
    pz = [o for o in S.objects if o.type == "MESH" and o.name.split("_")[0] in ("MD", "MI")]
    for f in frames:
        S.frame_set(f)
        inv, cam, mal = bpy.data.objects["MOVIL"].matrix_world.inverted(), CAM.matrix_world.translation, []
        inv_c = CAM.matrix_world.inverted()
        for o in pz:
            for v in o.data.vertices:
                w = o.matrix_world @ v.co
                q = inv @ w
                met = min(MOV_W / 2 - abs(q.x), MOV_H / 2 - abs(q.y), MOV_G / 2 - abs(q.z))
                if met > 0.001:
                    mal.append((o.name, "en el móvil", round(met * 1000, 1)))
                if (w - cam).length < 0.075:
                    mal.append((o.name, "cámara", round((w - cam).length, 3)))
        for o in pz:
            if not o.name.startswith("MI_"):
                continue
            for v in o.data.vertices:
                w = o.matrix_world @ v.co
                x, y = a_px(w)
                if not (0 <= x <= 1080 and 0 <= y <= 1920) or (inv_c @ w).z > 0:
                    continue
                if f < T["baja"] * FPS and not T["toca"] - 0.5 < f / FPS < T["toca"] + 0.8:
                    mal.append((o.name, "en cuadro antes de tiempo", 1))
                if (h := alto_edredon(w.x, w.y) - w.z) > 0 and abs(w.x) < 0.87 and 0.27 < w.y < 1.82:
                    mal.append((o.name, "bajo el edredón", round(h * 1000)))
        # la tapa que se cae, contra la torre y la cómoda
        if T["tapa"] < f / FPS < T["clac1"] + 0.3:
            m = bpy.data.objects[f"tap{len(TAPERES) - 1}_tapa"].matrix_world
            for i in range(9):
                for j in range(9):
                    for z_ in (0, TH):
                        w = m @ V3(((i / 8 - 0.5) * TW, (j / 8 - 0.5) * TD, z_)); ho, z0 = TORRE.z, 0.0
                        for n, (tw, td, th, *_, dx, g) in enumerate(TAPERES):
                            q = rotar(-g, "Z") @ (w - TORRE - V3((dx, 0, z0))); z0 += th
                            met = min(tw / 2 - abs(q.x), td / 2 - abs(q.y), q.z, (th if n < len(TAPERES) - 1 else th - TH) - q.z)
                            if met > 0.002:
                                mal.append(("tapa", f"en el táper {n}", round(met * 1000, 1)))
                        met = min(w.y - (YF - 0.46), COMODA_Z - w.z)
                        if met > 0.002:
                            mal.append(("tapa", "en la cómoda", round(met * 1000, 1)))
        peor = {}
        for n, q, v in mal:
            peor[(n, q)] = max(peor.get((n, q), 0), v)
        print(f"REVISA f{f}: {peor or 'ok'}", flush=True)


if os.environ.get("REVISA"):
    revisa(lista_frames(range(0, FFIN)))
elif os.environ.get("MIDE"):
    mide(lista_frames(range(0, FFIN)))
else:
    renderiza("dormitorio", range(0, FCONG + 1))
