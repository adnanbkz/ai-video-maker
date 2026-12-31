"""El dormitorio de noche de guardia-3am (escenario fijo): paredes, persiana, ciudad, cortinas, cómoda, cuadro y cama. No se cambia ni el sitio ni la luz azul.
Solo son nuevos el hueco del edredón donde duerme el gato (CAMA_GATO) y que el portátil está un poco a la izquierda para dejarle sitio.

El mundo: +Y hacia los pies de la cama y la ventana, +X hacia la mesita."""
from piezas import *
from thinkpad import GRUESO

S = nueva()                                                    # escena vacía: antes que los materiales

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
M_piel = mat("piel", "#D2AC99", 0.72)                       # la de factura-aws: con luz cálida, la otra sale de barro
M_manga = mat("manga", "#93a3bf", 0.9)
for m, v in ((M_edredon, 0.35), (M_sabana, 0.3), (M_cortina, 0.3)):
    try:
        bsdf(m).inputs["Sheen Weight"].default_value = v * 0.3
    except KeyError:
        pass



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
    cajas("marco", [((w + 0.12, 0.05, 0.06), (cx, YF - 0.02, VZ1 + 0.03)), ((w + 0.20, 0.17, 0.045), (cx, YF - 0.05, VZ0 - 0.022)),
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
    curva(o.data.shape_keys, 'key_blocks["viento"].value', [0.35 + 0.65 * ruido(t, 5 + fase, 0.45) + 0.6 * golpe(t, T["suelta"] + 0.10, 0.30, 0.8) for t in TT])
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
                        if 0.075 < cx / (y - 0.1) < 0.255 and 0.06 < (cz - 1.02) / (y - 0.1) < 0.235:
                            continue                          # hueco oscuro detrás del gato, para que se recorte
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


def baliza():
    m = mat("baliza", "#200404", 0.6, emit="#ff2a1a", fuerza=0)
    caja("baliza", (0.30, 0.30, 0.30), (-1.35, 25.5, 9.35), m)
    curva(m.node_tree, f'nodes["{bsdf(m).name}"].inputs["Emission Strength"].default_value', [14 * math.exp(-((t % 1.6) / 0.35) ** 2) for t in TT])


def zocalo():
    """Cómoda bajo la ventana, con cosas encima."""
    y = YF - 0.25
    caja("comoda", (1.5, 0.42, 0.84), (0.25, y, 0.42), M_madera2, bisel=0.012)
    cajas("cajones", [((0.70, 0.02, 0.22), (0.25 + s * 0.365, y - 0.215, 0.16 + i * 0.25)) for s in (-1, 1) for i in range(3)], M_madera, bisel=0.006)
    cajas("tiradores", [((0.10, 0.02, 0.014), (0.25 + s * 0.365, y - 0.235, 0.16 + i * 0.25)) for s in (-1, 1) for i in range(3)], M_oscuro, bisel=0.004)
    prop("P_libros", (0.72, y, 0.84), 0.2, 1.0)
    # router con sus lucecitas
    caja("router", (0.20, 0.13, 0.03), (-0.20, y - 0.03, 0.855), M_oscuro, bisel=0.006)
    cajas("router_ant", [((0.012, 0.008, 0.16), (-0.27, y + 0.03, 0.94)), ((0.012, 0.008, 0.16), (-0.13, y + 0.03, 0.94))], M_oscuro, bisel=0.003)
    for i in range(4):
        m = mat(f"router_led{i}", "#04140a", 0.5, emit="#38ff9a" if i else "#ffb020", fuerza=4)
        caja(f"router_l{i}", (0.008, 0.004, 0.005), (-0.245 + i * 0.022, y - 0.096, 0.857), m)
        rnd = random.Random(i)
        curva(m.node_tree, f'nodes["{bsdf(m).name}"].inputs["Emission Strength"].default_value', [5.0 if (i == 0 or noise.noise(V3((t * 7, i * 9.1, 0))) > -0.1) else 0.4 for t in TT])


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


# ---------------------------------------------------------------- sitios de la cama
COLCHON = 0.52
BISAGRA, INCL = V3((-0.060, 0.735, 0.905)), 12.0               # el portátil, en las rodillas; 6 cm a la izquierda y un palmo corto más lejos que en guardia-3am: así el marco de las opciones tapa la pantalla entera
CAMA_GATO = V3((0.315, 0.560, 0.775))                          # hueco llano a la derecha del portátil: ahí duerme el gato, bajo la mantita
MOV_C, MOV_N = V3((0.240, 0.385, 0.842)), V3((-0.075, -0.420, 0.905)).normalized()      # tu móvil, apoyado en un pliegue del edredón delante del gato: centro y hacia dónde mira


def alto_edredon(x, y):
    n = noise.noise
    ax = abs(x)
    # piernas dobladas debajo: rampa hasta las rodillas y caída a los pies
    lomo = 0.30 * ss(0.10, 0.50, y) * (1 - ss(0.80, 1.28, y)) + 0.055 * ss(1.05, 1.20, y) * (1 - ss(1.48, 1.66, y))
    lomo *= 1 - ss(0.27, 0.60, ax)
    h = COLCHON + 0.065 + lomo
    ar = 0.030 * n(V3((x * 2.6 + 3, y * 2.1, 1.7))) + 0.017 * (1 - abs(n(V3((x * 5.2 + y * 2.4, y * 3.4 - x, 7.1)))) * 2.4) + 0.008 * n(V3((x * 13, y * 12, 3.3)))
    # pliegues que tiran desde las rodillas
    ang = math.atan2(y - 0.72, x + 1e-6)
    r = math.hypot(x, y - 0.72)
    ar += 0.014 * math.sin(ang * 13 + 2.2 * n(V3((x * 3, y * 3, 9)))) * ss(0.26, 0.50, r) * (1 - ss(0.75, 1.15, r))
    h += ar
    # hueco del gato y del móvil, a la derecha
    g = CAMA_GATO
    dg = math.hypot(max(0, abs(x - g.x) - 0.13), max(0, abs(y - g.y + 0.06) - 0.18))
    h = mezcla(h, g.z + 0.16 * min(0, y - 0.40) + 0.25 * ar, 1 - ss(0.0, 0.16, dg))
    # el pliegue donde se apoya el móvil: un plano inclinado hacia ti
    zm = MOV_C.z - (MOV_N.x * (x - MOV_C.x) + MOV_N.y * (y - MOV_C.y)) / MOV_N.z - 0.0085
    dm = math.hypot(max(0, abs(x - MOV_C.x) - 0.040), max(0, abs(y - MOV_C.y) - 0.062))
    h = mezcla(h, zm, 1 - ss(0.0, 0.075, dm))
    # huella del portátil (plano inclinado)
    zp = BISAGRA.z - GRUESO - 0.004 + (y - BISAGRA.y) * math.tan(G(INCL))
    dx, dy = max(0, abs(x - BISAGRA.x) - 0.185), max(0, y - BISAGRA.y - 0.092, BISAGRA.y - 0.260 - y)
    k = 1 - ss(0.0, 0.10 if x < BISAGRA.x else 0.05, math.hypot(dx, dy)) * (0.45 if y < BISAGRA.y - 0.26 and dx == 0 else 1)
    h = mezcla(h, zp, k)
    # caída por los lados
    cae = ss(0.70, 0.84, ax)
    return mezcla(h, 0.30 + 0.05 * n(V3((x * 3, y * 4, 5))), cae)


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
        o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
        o.location, o.rotation_euler = c, (0.0, 0.0, giro)
        return o
    almohada("almohada1", (0.40, -0.10, COLCHON + 0.045), 0.66, 0.42, 0.15, 0.10, M_sabana)
    almohada("almohada2", (-0.40, -0.12, COLCHON + 0.055), 0.66, 0.42, 0.17, -0.06, M_sabana)


def polvo():
    """Motas que flotan en la luz: solo se ven donde da un rayo."""
    M = mat("polvo", "#dfe8ff", 0.9)
    rnd = random.Random(3)
    for g_ in range(5):
        vs, fs = [], []
        for _ in range(60):
            c = V3((rnd.uniform(-0.8, 1.45), rnd.uniform(0.95, 2.9), rnd.uniform(0.75, 1.9)))
            r = rnd.uniform(0.0009, 0.0017)
            k = len(vs)
            vs += [tuple(c + V3(v) * r) for v in ((1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1))]
            fs += [tuple(k + i for i in f) for f in ((0, 2, 4), (2, 1, 4), (1, 3, 4), (3, 0, 4), (2, 0, 5), (1, 2, 5), (3, 1, 5), (0, 3, 5))]
        o = malla(f"polvo{g_}", vs, fs, M)
        o.visible_shadow = False
        curva(o, "location", [(0.05 * ruido(t, 300 + g_, 0.13), 0.05 * ruido(t, 310 + g_, 0.12), 0.012 * t + 0.03 * ruido(t, 320 + g_, 0.2) - 0.18) for t in TT])


