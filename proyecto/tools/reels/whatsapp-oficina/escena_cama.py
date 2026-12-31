"""Tu cama, de noche y en primera persona, del reel whatsapp-oficina: planos 2 (corte_cama → corte_jose) y 4 (corte_cama2 → fin).

Render:  <serie-pov-it>/nuevos/blender-turno.sh -b --factory-startup -P escena_cama.py -- [frames]     (ver comun.py: ANCHO, MUESTRAS, SALIDA, PNG)
Extra:   MIDE=1  escribe dónde caen el móvil, su botón y las yemas en píxeles de 1080×1920, sin renderizar.
Mundo: +Y hacia los pies de la cama y la ventana, +X hacia la mesita. Cuarto, ciudad y luz de noche: guardia-3am/dormitorio.py. Móvil en la mano, manos
y gato: factura-aws/escena_dormitorio.py. Lo nuevo: el móvil centrado y grande, cogido con la izquierda, y el pulgar derecho que manda en la historia.

CÓMO SE ANIMA LO QUE FALTA (todo son funciones del segundo t; no hay claves a mano):
  YEMA        por dónde va la yema del pulgar derecho sobre el cristal: [(segundo, (x, y) en unidades de la pantalla 900×1800, altura en metros)]
  SUSTOS      respingos de la mano y del móvil
  ENCUADRE    dónde cae el móvil en la imagen: [(segundo, ancho en píxeles, x del centro, y del borde de arriba)]
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comun import *
import comun
J = comun._J
S = nueva()
from piezas import *
from bpy_extras.object_utils import world_to_camera_view

FOCAL = 960 / math.tan(G(31))                              # píxeles (1080×1920, fov vertical 62)
C1, C2 = T["corte_cama"], T["corte_cama2"]
EN = lambda t: t < T["corte_jose"] or t >= C2              # segundos en los que esta escena se ve
rotar = lambda g, e: Matrix.Rotation(G(g), 4, e)
mover = lambda x, y, z: Matrix.Translation((x, y, z))
respira = lambda t: math.sin(t * 2 * math.pi / 3.4)


def nivel(t, claves):
    """claves = [(cuándo empieza, valor o tupla, cuánto tarda)]: va de un valor al siguiente"""
    v = claves[0][1]
    for a, w, d in claves[1:]:
        if t < a:
            break
        k = ss(a, a + d, t) if d else 1.0
        v = tuple(mezcla(p, q, k) for p, q in zip(v, w)) if hasattr(w, "__len__") else mezcla(v, w, k)
    return v


# ---------------------------------------------------------------- materiales
M_pared = mat("pared", "#66779a", 0.92)
M_techo = mat("techo", "#5a6888", 0.95)
M_suelo = mat("suelo", "#5b4334", 0.6)
M_blanco = mat("blanco", "#b8c3d6", 0.7)
M_madera = mat("madera", "#6b4630", 0.62)
M_madera2 = mat("madera2", "#4c3124", 0.62)
M_edredon = mat("edredon", "#6f7fa3", 0.95)
M_sabana = mat("sabana", "#c4d0e6", 0.92)
M_cortina = mat("cortina", "#4b5f8c", 0.95)
M_oscuro = mat("oscuro", "#15181f", 0.6)
M_piel = mat("piel", "#E4AA82", 0.72)                       # más cálida que la de factura-aws: aquí todo es azul y se quedaba gris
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


LAMAS = 4                                                     # persiana casi subida: que se vea la ciudad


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
    pe = cajas("persiana", [((w - 0.03, 0.042, 0.0025), (cx, YF + 0.005, VZ1 - 0.03 - i * 0.042), r) for i in range(LAMAS)]
               + [((w - 0.02, 0.035, 0.022), (cx, YF + 0.005, VZ1 - 0.03 - LAMAS * 0.042))], M_blanco)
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


# ---------------------------------------------------------------- cama, edredón y gato
OJO = V3((0.050, -0.200, 1.060))                              # recostado en el cabecero
GATO = V3((-0.245, 1.330, 0.830))                             # dormido a tus pies, encima del edredón
COLCHON = 0.52


def alto_edredon(x, y):
    n = noise.noise
    ax = abs(x)
    # piernas estiradas debajo y, al final, los pies
    lomo = 0.13 * ss(0.10, 0.50, y) + 0.12 * ss(0.95, 1.25, y) * (1 - ss(1.50, 1.68, y))
    lomo *= 1 - ss(0.24, 0.56, ax)
    h = COLCHON + 0.065 + lomo
    h += 0.030 * n(V3((x * 2.6 + 3, y * 2.1, 1.7))) + 0.017 * (1 - abs(n(V3((x * 5.2 + y * 2.4, y * 3.4 - x, 7.1)))) * 2.4) + 0.008 * n(V3((x * 13, y * 12, 3.3)))
    # huella del gato: un hueco blando
    dg = math.hypot(max(0, abs(x - GATO.x) - 0.15), max(0, abs(y - GATO.y) - 0.09))
    h = mezcla(h, GATO.z + 0.004, 1 - ss(0.0, 0.15, dg))
    return mezcla(h, 0.30 + 0.05 * n(V3((x * 3, y * 4, 5))), ss(0.70, 0.84, ax))       # cae por los lados


def cama():
    caja("somier", (1.52, 2.16, 0.22), (0, 0.70, 0.19), M_madera2, bisel=0.02)
    caja("colchon", (1.50, 2.12, 0.21), (0, 0.70, COLCHON - 0.105), M_sabana, bisel=0.045, seg=4)
    caja("cabecero", (1.62, 0.07, 1.10), (0, YC + 0.05, 0.60), M_madera, bisel=0.02)
    caja("piecero", (1.58, 0.05, 0.62), (0, 1.84, 0.31), M_madera, bisel=0.018)
    nx, ny, x0, x1, y0, y1 = 150, 160, -0.875, 0.875, 0.05, 1.83
    vs = [(x, y, alto_edredon(x, y) - 0.05 * (1 - ss(y0, y0 + 0.05, y))) for y in (y0 + (y1 - y0) * j / ny for j in range(ny + 1)) for x in (x0 + (x1 - x0) * i / nx for i in range(nx + 1))]
    fs = [(j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i) for j in range(ny) for i in range(nx)]
    malla("edredon", vs, fs, M_edredon, suave=True)


def _mats_gato():
    if "gato" not in bpy.data.materials:
        mat("gato", "#c4762f", 0.9); mat("gato2", "#e6d3bb", 0.9); mat("gato3", "#8a4a18", 0.9); mat("gato_n", "#3a1c14", 0.6)
        mat("gato_ojo", "#8fb23a", 0.25, emit="#a8d83c", fuerza=0.10); mat("gato_pup", "#0a0c06", 0.3)
    return [bpy.data.materials[n] for n in ("gato", "gato2", "gato3", "gato_n", "gato_ojo", "gato_pup")]


def cabeza_gato(nom, padre):
    """Cabeza que mira a -Y. Devuelve (cuello, párpados, orejas)."""
    P, P2, P3, NA, OJ, PU = _mats_gato()
    cu = vacio(nom + "_cuello", padre=padre)
    caja(nom + "_cab", (0.092, 0.080, 0.078), (0, -0.010, 0.030), P, cu, bisel=0.013, seg=3)
    caja(nom + "_carrillo", (0.060, 0.022, 0.034), (0, -0.054, 0.013), P2, cu, bisel=0.008)
    caja(nom + "_nariz", (0.014, 0.008, 0.009), (0, -0.066, 0.025), NA, cu, bisel=0.003)
    cajas(nom + "_frente", [((0.008, 0.026, 0.004), (x, -0.030, 0.0685)) for x in (-0.018, 0.0, 0.018)], P3, cu, bisel=0.0015)
    cajas(nom + "_bigotes", [((0.034, 0.0012, 0.0012), (s * 0.042, -0.060, 0.012 + d * 0.006), Matrix.Rotation(s * -d * 0.16, 4, "Y")) for s in (-1, 1) for d in (-1, 1)], P2, cu)
    orejas, parp = [], []
    for s in (-1, 1):
        o = malla(nom + "_oreja", [(-0.017, -0.009, 0), (0.017, -0.009, 0), (0.017, 0.009, 0), (-0.017, 0.009, 0), (s * 0.007, 0, 0.040)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4), (0, 3, 2, 1)], P, cu)
        o.location = (s * 0.029, -0.004, 0.066)
        orejas.append(o)
        e = vacio(nom + "_ojo", (s * 0.024, -0.0505, 0.040), cu)
        caja(nom + "_iris", (0.020, 0.005, 0.019), (0, 0, 0), OJ, e, bisel=0.004)
        caja(nom + "_pup", (0.007, 0.004, 0.016), (0, -0.0018, 0), PU, e, bisel=0.002)
        parp.append(e)
    return cu, parp, orejas


def cola_gato(nom, padre, largo=(0.055, 0.052, 0.048, 0.040), g=0.026):
    P, P2, P3, *_ = _mats_gato()
    segs, p = [], padre
    for i, l in enumerate(largo):
        v = vacio(f"{nom}_c{i}", (0, 0, 0) if i == 0 else (0, 0, largo[i - 1]), p)
        caja(f"{nom}_cb{i}", (g - i * 0.0015, g - i * 0.0015, l + 0.010), (0, 0, l / 2), P2 if i == len(largo) - 1 else (P3 if i % 2 else P), v, bisel=0.007)
        segs.append(v); p = v
    return segs


def gato_dormido():
    """El de siempre, de bloques, hecho un ovillo a tus pies. Duerme todo el vídeo: solo respira y mueve la punta de la cola."""
    P, P2, P3, *_ = _mats_gato()
    r = vacio("GATO", GATO, rot=(0, 0, G(24)))
    r.scale = (1.22,) * 3
    lomo = vacio("g_lomo", padre=r)
    caja("g_cuerpo", (0.235, 0.130, 0.105), (0.045, 0, 0.054), P, lomo, bisel=0.024, seg=3)
    caja("g_anca", (0.105, 0.142, 0.100), (0.100, 0, 0.056), P, lomo, bisel=0.026, seg=3)
    cajas("g_rayas", [((0.013, 0.080, 0.010), (x, 0, 0.1045)) for x in (-0.020, 0.012, 0.044, 0.076)] + [((0.013, 0.010, 0.050), (x, -0.0625, 0.066)) for x in (-0.020, 0.012)], P3, lomo, bisel=0.004)
    cajas("g_patas", [((0.070, 0.034, 0.030), (-0.095, -0.036, 0.015)), ((0.070, 0.034, 0.030), (-0.088, 0.020, 0.015)), ((0.060, 0.034, 0.028), (0.062, -0.076, 0.014))], P2, r, bisel=0.010)
    cu, ojos, orejas = cabeza_gato("g", r)
    cola = cola_gato("g", vacio("g_cola", (0.140, -0.040, 0.026), r))
    curva(lomo, "scale", [(1, 1, 1 + 0.028 * respira(t)) for t in TT])
    clava(cu, lambda t: mover(-0.070, -0.046, 0.066 + 0.0020 * respira(t)) @ rotar(-30, "Z") @ rotar(7, "X"))      # cabeza en alto y de cara: de lado y desenfocado no se sabía qué era
    for o in ojos:
        o.scale = (1, 1, 0.12)                                # cerrados: una raya oscura (el verde de los ojos parecía un error)
        for h in o.children: h.data.materials[0] = bpy.data.materials["gato_n"]
    for i, c in enumerate(cola):
        base, amp = [(1.45, 0.0), (0.0, -0.55), (0.0, -0.60), (0.0, -0.50)][i], [0.0, 0.03, 0.06, 0.20][i]
        curva(c, "rotation_euler", [((base[0], 0, 0) if i == 0 else (0, base[1] + amp * math.sin(t * 1.3 - i * 0.7), 0)) for t in TT])
    return r


# ---------------------------------------------------------------- móvil: siempre delante de tus ojos (espacio de la cámara)
MOV_W, MOV_H, MOV_G = 0.0860, 0.1680, 0.0088                  # un pelo más grande que en factura-aws: así el pulgar no se come el botón
PAN_W, PAN_H = 0.0800, 0.1600                                 # la pantalla, 900×1800
FR_MOV = MOV_G / 2
px_pant = lambda x, y: V3(((x / 900 - 0.5) * PAN_W, (0.5 - y / 1800) * PAN_H, FR_MOV))      # punto de la pantalla (en sus unidades) → espacio del móvil

SUSTOS = [(T["brazos"], 1.0), (T["corazones"], 0.7), (T["corazones"] + 0.09, 0.5), (T["corazones"] + 0.18, 0.6), (T["papa"], 0.9), (T["adoptas"], 0.8), (T["escribiendo"], 0.5), (T["hijo"], 0.9), (T["sueldo"], 0.7)]
susto = lambda t: sum(a * golpe(t, s, 0.03, 0.13) for s, a in SUSTOS if s <= t < s + 1.5)
Q = J["toques"]                                               # {nombre: {t, x, y}}: los mismos que iluminan la pantalla
GOLPES = [(Q["menu"]["t"], 0.35), (Q["toca_vinculados"]["t"], 0.45), (Q["ordenador"]["t"], 0.45), (Q["cierra"]["t"], 1.6), (Q["elige"]["t"], 0.4), (Q["menu2"]["t"], 0.35)]
empuje = lambda t: sum(a * golpe(t, s - 0.03, 0.03, 0.10) for s, a in GOLPES if s - 0.03 <= t < s + 1)      # lo que cede el móvil cuando lo tocas
# (segundo, ancho del móvil en píxeles, x del centro, y del borde de arriba, cuánto tarda)
ENCUADRE = [(0, (636, 540, 706), 0), (T["corte_cama"], (650, 540, 692), 1.8), (T["opciones"] - 0.15, (622, 540, 742), 0.35), (T["crono"], (636, 540, 742), 5.0), (T["respuesta"], (626, 540, 742), 0.25), (T["regla"], (636, 540, 742), 4.0),
            (C2 - 0.1, (634, 540, 654), 0), (C2, (652, 540, 636), 2.6), (T["escribiendo"], (690, 540, 596), 0.9), (T["hijo"], (662, 540, 626), 0.22), (T["vuelve"] - 0.2, (672, 540, 588), 1.2)]


def en_mano(t):
    w, cx, y0 = nivel(t, ENCUADRE)
    pxm = w / MOV_W
    d, cy = FOCAL / pxm, y0 + MOV_H * pxm / 2
    s = susto(t)
    return (mover((cx - 540 + 3 * ruido(t, 61, 0.5)) / pxm, (960 - cy - 4 * ruido(t, 62, 0.45)) / pxm + 0.0022 * s, -d)
            @ rotar(0.7 * ruido(t, 63, 0.5) + 1.3 * empuje(t), "Y") @ rotar(-1.5 + 0.7 * ruido(t, 64, 0.4) - 2.0 * s - 0.5 * empuje(t), "X") @ rotar(0.6 + 0.7 * ruido(t, 65, 0.4) + 0.5 * s, "Z") @ mover(0, 0, -0.0016 * empuje(t)))


# el cuarto, detrás: (cabeceo, guiñada). El gato asoma a la izquierda del móvil mientras hay opciones (arriba lo taparía el marco) y por encima en el remate
MIRADA = [(0, (-9.6, 0.0), 0), (C2, (-19.6, 0.0), 0)]


def m_camara(t):
    ca, gu = nivel(t, MIRADA)
    ojo = OJO + V3((0.005 * ruido(t, 14, 0.4), 0.005 * ruido(t, 15, 0.4), 0.0045 * respira(t)))
    q = Quaternion((0, 0, 1), -G(gu + 0.6 * ruido(t, 17, 0.35))) @ Quaternion((1, 0, 0), G(90 + ca + 0.5 * ruido(t, 16, 0.4) + 0.12 * respira(t))) @ Quaternion((0, 0, 1), G(0.6 * ruido(t, 18, 0.3)))
    return Matrix.Translation(ojo) @ q.to_matrix().to_4x4()


def movil():
    r = vacio("MOVIL")
    cu = mat("mov_c", "#12141a", 0.35, metal=0.4)
    caja("mov_cuerpo", (MOV_W, MOV_H, MOV_G), (0, 0, 0), cu, r, bisel=0.0036, seg=4)
    m = pantalla("mov_pant", "movil", FR("corte_cama"), FFIN - 1, fuerza=1.4, brillo=0.30)
    plano("mov_pantalla", PAN_W, PAN_H, (0, 0, FR_MOV + 0.0002), m, r)
    for s, y, l in ((1, 0.030, 0.020), (-1, 0.040, 0.012), (-1, 0.022, 0.016)):
        caja("mov_boton", (0.0012, l, 0.003), (s * MOV_W / 2, y, 0), cu, r)
    clava(r, lambda t: m_camara(t) @ en_mano(t))
    # luz de la pantalla: baña las manos; más verde con el chat y con el botón
    a = luz("L_mov", "AREA", (0, 0.015, FR_MOV + 0.060), 0, "#e2f5ea", rot=(math.pi, 0, 0), padre=r, shape="RECTANGLE", size=0.072, size_y=0.13)
    curva(a.data, "energy", [0.11 + 0.05 * susto(t) for t in TT])
    return r


# ---------------------------------------------------------------- cámara y foco
def monta_camara():
    c = camara(fov_v=62, foco=0.22, f=8.0)
    clava(c, m_camara)
    curva(c.data, "dof.focus_distance", [-en_mano(t).translation.z - 0.004 for t in TT])
    o = luz("L_ojo", "POINT", (0.02, 0.07, 0.03), 2.0, "#ffe0c6", padre=c, sombra=False, shadow_soft_size=0.05)       # sin ella la piel se queda gris
    o.data.specular_factor = 0.0                              # que no se refleje en la pantalla
    return c


# ---------------------------------------------------------------- manos (espacio del móvil: x derecha, y arriba, z hacia ti)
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


BOTON = tuple(J["boton"])                                     # la yema, a un dedo de VINCULAR DISPOSITIVO: debajo y a la derecha, sin tapar el letrero
TOCA = 0.0092                                                 # altura de la yema cuando pisa el cristal: medio pulgar


def toque(q, llega, sube=0.018, alza=0.0, suelta=0.10, queda=0.05):
    """Un toque de verdad: va hacia el sitio, se para encima, baja, aprieta y levanta. llega = lo que tarda el viaje; alza = cuánto coge carrerilla"""
    a, p = q["t"], (q["x"], q["y"])
    return [(a - 0.12 - llega, (*p, sube + alza), llega), (a - 0.08, (*p, TOCA), 0.08), (a + queda, (*p, sube), suelta)]


# (segundo en que sale hacia allí, ((x, y) en unidades de la pantalla, altura sobre el cristal), cuánto tarda)
YEMA = [(0, (770, 1240, 0.024), 0), (T["n2_s"] - 0.05, (812, 1330, 0.032), 0.35), (T["n2_s"] + 1.45, (775, 1235, 0.026), 0.55), (T["opciones"] + 0.1, (770, 1265, 0.024), 0.5),
        (T["n3_s"], (846, 700, 0.021), 0.75), (T["n3_s"] + 0.95, (858, 610, 0.0165), 0.5),                                          # a por el botón de apagar…
        (T["corazones"], (805, 1120, 0.030), 0.30),                                                                                 # …y los corazones se lo quitan de la cabeza
        (T["papa"], (790, 1085, 0.036), 0.09),                                                                                      # tieso
        (T["respuesta"] + 0.1, (780, 1200, 0.025), 0.9), (T["n4_s"] + 1.62, (850, 640, 0.018), 0.42), (T["n4_s"] + 2.25, (776, 1190, 0.025), 0.55),      # «Apagarlo…» y se arrepiente
        *toque(Q["menu"], 0.42), (Q["menu"]["t"] + 0.25, (800, 960, 0.023), 0.6),
        *toque(Q["toca_vinculados"], 0.35), (Q["toca_vinculados"]["t"] + 0.22, (792, 930, 0.022), 0.35),
        *toque(Q["ordenador"], 0.28), (Q["ordenador"]["t"] + 0.25, (775, 850, 0.040), 0.42),                                        # coge carrerilla
        (Q["cierra"]["t"] - 0.07, (Q["cierra"]["x"], Q["cierra"]["y"], TOCA - 0.0006), 0.07), (Q["cierra"]["t"] + 0.22, (Q["cierra"]["x"], Q["cierra"]["y"] + 20, 0.013), 0.2),
        # 4 · mantiene apretado «¿Me adoptas?» hasta que sale el rojo
        (C2 - 0.1, (782, 1010, 0.024), 0), (Q["elige"]["t"] - 0.52, (Q["elige"]["x"], Q["elige"]["y"], 0.018), 0.40), (Q["elige"]["t"] - 0.08, (Q["elige"]["x"], Q["elige"]["y"], TOCA), 0.08), (T["eliminar"] + 0.10, (788, 960, 0.024), 0.30),
        (T["baja"] - 0.25, (792, 1050, 0.033), 0.3)]                                                                                # se levanta para bajar con ganas
FRENA = ((792, 1050, 0.033), (800, 912, 0.0205))              # de dónde sale hacia el rojo y dónde se queda clavado: a un dedo del botón
SUELTA = [(T["hijo"], (806, 1010, 0.031), 0.12), (T["sueldo"], (800, 990, 0.036), 0.10), (T["sueldo"] + 0.25, (818, 1190, 0.029), 0.75),      # se encoge; otro respingo; se suelta
          *toque(Q["menu2"], 0.45), (Q["menu2"]["t"] + 0.22, (*BOTON, 0.019), 0.85), (Q["menu2"]["t"] + 1.15, (BOTON[0], BOTON[1] - 12, 0.0165), 0.6)]


def yema(t):
    if t < T["baja"] + 0.12:
        x, y, z = nivel(t, YEMA)
    elif t < T["hijo"]:                                       # cae cada vez más deprisa y se para en seco: sin frenada, con un pelo de rebote
        k = min(1, (t - T["baja"] - 0.12) / (T["escribiendo"] - T["baja"] - 0.12)) ** 2.2
        k -= 0.10 * golpe(t, T["escribiendo"], 0.02, 0.05)
        x, y, z = (mezcla(p, q, k) for p, q in zip(*FRENA))
    else:
        x, y, z = nivel(t, [(0, FRENA[1], 0), *SUELTA])
    tem = 0.4 + 1.2 * ss(T["opciones"], T["crono"], t) * (t < T["respuesta"]) + 1.3 * (T["escribiendo"] <= t < T["hijo"]) + 2.2 * ss(T["vuelve"] + 0.3, T["vuelve"] + 1, t)
    if any(-0.10 < t - q["t"] < 0.06 for q in Q.values()) or Q["elige"]["t"] <= t < T["eliminar"] + 0.1:
        tem = 0                                               # apoyado no tiembla
    return px_pant(x, y) + V3((0, 0, z)) + tiembla(t, 55, 0.0006 * tem) + V3((0.004, -0.003, 0.012)) * susto(t)


def p_izquierda(t):
    """Sujeta: el canto de la palma en el borde izquierdo, los dedos por detrás y el pulgar delante, abajo, donde no tapa nada."""
    q = ejes((0.20, 0.90, -0.36), (-1.0, 0.22, -0.20))
    p = V3((-0.0640, -0.126, -0.0150))
    qi = q.inverted()
    cs = [ik(-1, i, qi @ (V3((-0.004 + 0.004 * i, 0.032 - 0.021 * i, -FR_MOV - 0.0095)) - p)) for i in range(4)]
    g = pulgar_ik(-1, qi @ (V3((-0.0290, -0.0600, FR_MOV + 0.0098)) - p), qi @ V3((-0.80, 0.30, 0.55)))
    return Pose(p, q, cs, g, 0.10).en(m_camara(t) @ en_mano(t))


def p_derecha(t):
    """La palma, detrás del canto derecho y sin apretar; el pulgar asoma por delante y va a donde diga yema(t). La mano entera acompaña al pulgar."""
    y = yema(t)
    u = ss(0.020, 0.062, y.y)                                 # arriba del todo la mano se tumba: los dedos cruzan por detrás del móvil en vez de asomar por el canto
    q = ejes((mezcla(-0.16, -0.72, u), mezcla(0.93, 0.62, u), -0.34), (mezcla(0.80, 0.62, u), mezcla(0.10, 0.45, u), -0.55))
    base = V3((y.x + 0.040, y.y - 0.036, FR_MOV + 0.017 + 0.35 * (y.z - FR_MOV - 0.017) - 0.026))      # de dónde nace el pulgar: la mano sube y baja menos que la yema, así el que aprieta es él
    p = base - q @ V3((-0.036, 0.022, -0.004))
    qi = q.inverted()
    cs = [ik(1, i, qi @ (V3((mezcla(0.020, -0.018, u) - 0.004 * i, mezcla(y.y + 0.074, 0.066, u) - 0.021 * i, -FR_MOV - 0.0100)) - p)) for i in range(4)]
    g = pulgar_ik(1, qi @ (y - p), qi @ V3((0.75, 0.30, 0.60)))
    return Pose(p, q, cs, g, -0.05).en(m_camara(t) @ en_mano(t))


# ---------------------------------------------------------------- luz: las 23:41, farola en la calle y la pantalla del móvil
def luces():
    w = bpy.data.worlds.new("noche")
    S.world = w
    bg = next(n for n in w.node_tree.nodes if n.type == "BACKGROUND")
    bg.inputs[0].default_value, bg.inputs[1].default_value = (*srgb("#304a76"), 1), 1.25
    hacia = lambda d, h: (V3(h) - V3(d)).to_track_quat("-Z", "Y").to_euler()

    def foco_persiana(name, desde, h, energia, ang, paso, tam, n, dist, col="#7fa8ff"):
        """Foco azul con lamas delante: pinta las rayas de la persiana."""
        o = luz(name, "SPOT", desde, energia, col, rot=hacia(desde, h), spot_size=G(ang), spot_blend=0.35, shadow_soft_size=0.006)
        solo_sombra(cajas(name + "_lamas", [((tam, paso * 0.46, 0.002), (0, (i - n / 2) * paso, -dist)) for i in range(n + 1)], M_oscuro, o))
    foco_persiana("L_luna1", (-0.95, 3.12, 2.45), (0.02, 1.00, 0.80), 300, 50, 0.019, 1.0, 34, 0.55)
    foco_persiana("L_luna2", (-0.70, 2.70, 2.30), (XD, 0.32, 1.12), 210, 40, 0.036, 1.0, 18, 0.60)
    luz("L_ventana", "AREA", (0.2, YF - 0.25, 1.9), 15.0, "#7a9ee8", rot=(G(62), 0, 0), shape="RECTANGLE", size=1.5, size_y=0.9)
    luz("L_relleno", "AREA", (-0.8, 0.3, 2.3), 21, "#7391cf", rot=(G(50), G(-10), 0), size=1.2, sombra=False)
    # luz de luna de lado, solo un filo: separa los dedos de detrás del móvil unos de otros
    luz("L_filo", "SPOT", (1.10, 0.95, 1.75), 15, "#a9c4ff", rot=hacia((1.10, 0.95, 1.75), (0.06, 0.10, 1.05)), spot_size=G(38), spot_blend=0.8, shadow_soft_size=0.04)
    luz("L_farola", "SPOT", (2.0, YF + 1.6, 2.35), 26, "#ff9a45", rot=hacia((2.0, YF + 1.6, 2.35), (0.1, YF - 0.2, 1.45)), spot_size=G(40), spot_blend=0.6, shadow_soft_size=0.05)
    # la lamparita de la cómoda, encendida: contraluz cálido para el gato (sin ella era un bulto)
    luz("L_gato", "SPOT", (0.55, 2.30, 1.75), 60, "#ffc58a", rot=hacia((0.55, 2.30, 1.75), GATO + V3((0, 0, 0.06))), spot_size=G(30), spot_blend=0.8, shadow_soft_size=0.05)
    luz("L_gato2", "SPOT", (-0.55, 0.35, 1.55), 9, "#ffd2a6", rot=hacia((-0.55, 0.35, 1.55), GATO + V3((-0.08, -0.05, 0.10))), spot_size=G(24), spot_blend=0.9, sombra=False)       # y la cara, que está a contraluz


# ---------------------------------------------------------------- montaje
t_ini = time.time()
habitacion(); ciudad(); zocalo(); poster()
cortina("cortina_i", -1.15, -0.50, 0.0)
cortina("cortina_d", 0.96, 1.40, 2.0)
cama(); gato_dormido()
prop("P_estanteria", (XD - 0.20, 2.42, 0), -math.pi / 2, 0.95)
prop("P_planta", (1.18, 2.95, 0.0), 0.6, 1.5)
movil()
MI, MD = monta_mano("MI", -1, M_piel, M_manga, p_izquierda), monta_mano("MD", 1, M_piel, M_manga, p_derecha)
luces()
CAM = monta_camara()
prepara_render(exposicion=float(os.environ.get("EXPO", 0.0)), bloom=0.30, umbral=1.0, dispersion=0.004)
print(f"MONTADO en {time.time() - t_ini:.1f}s", flush=True)

if os.environ.get("MIDE"):
    for f in lista_frames(range(FFIN)):
        S.frame_set(f)
        a = lambda o, p: (lambda q: f"({q.x * 1080:.0f},{(1 - q.y) * 1920:.0f})")(world_to_camera_view(S, CAM, o.matrix_world @ V3(p)))
        m = bpy.data.objects["MOVIL"]
        print(f"MIDE f{f} t={f / FPS:.2f} móvil {a(m, (-MOV_W / 2, MOV_H / 2, FR_MOV))} {a(m, (MOV_W / 2, -MOV_H / 2, FR_MOV))} · botón {a(m, px_pant(44, 640))} {a(m, px_pant(856, 880))}"
              f" · pulgar dcho. {a(MD['pulgar'][1], (0, 0.030, 0))} · izdo. {a(MI['pulgar'][1], (0, 0.030, 0))} · gato {a(bpy.data.objects['GATO'], (0, 0, 0.05))}", flush=True)
else:
    renderiza("cama", [f for f in range(FR("corte_cama"), FFIN) if EN(f / FPS)])
