"""Dormitorio pov del reel guardia-3am: una sola toma continua, de 0 a corte_jose.

Render:  blender -b --factory-startup -P dormitorio.py -- [frames]      (ver comun.py: ANCHO, MUESTRAS, SALIDA, SALTA, GUARDA, PNG)
Extra:   MIDE=1 escribe las esquinas de la pantalla y del móvil en píxeles 1080×1920 de cada fotograma pedido, sin renderizar.
Todo sale de tiempos.json (T) y de tecleo.json. El mundo: +Y hacia los pies de la cama y la ventana, +X hacia la mesita.
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comun import *
from thinkpad import *
import bmesh, glob
from bpy_extras.object_utils import world_to_camera_view

F0, F1 = 0, FR("corte_jose")
FOCAL = 960 / math.tan(math.radians(31))      # píxeles (1080×1920, fov vertical 62)
V3 = Vector
PITIDO = 0.5                                   # igual que en pantallas/Movil.tsx

S = nueva()


# ---------------------------------------------------------------- utilidades
def curva(idb, path, valores, f0=F0):
    """Clava un valor (o tupla) por fotograma, interpolación lineal. Mucho más rápido que keyframe_insert."""
    ad = idb.animation_data or idb.animation_data_create()
    if not ad.action:
        ad.action = bpy.data.actions.new("a_" + idb.name)
    n = len(valores)
    dim = len(valores[0]) if hasattr(valores[0], "__len__") else 0
    for i in range(max(1, dim)):
        fc = ad.action.fcurve_ensure_for_datablock(idb, path, index=i) if dim else ad.action.fcurve_ensure_for_datablock(idb, path)
        fc.keyframe_points.add(n)
        co = [0.0] * (2 * n)
        for k, v in enumerate(valores):
            co[2 * k] = f0 + k
            co[2 * k + 1] = v[i] if dim else v
        fc.keyframe_points.foreach_set("co", co)
        fc.keyframe_points.foreach_set("interpolation", [1] * n)
        fc.update()


TT = [f / FPS for f in range(F0, F1 + 1)]


def clava(o, fn):
    """fn(t) -> Matrix en el espacio del padre"""
    L, Q, prev = [], [], None
    for t in TT:
        l, q, _ = fn(t).decompose()
        if prev and prev.dot(q) < 0:
            q.negate()
        prev = q
        L.append(tuple(l)); Q.append(tuple(q))
    o.rotation_mode = "QUATERNION"
    curva(o, "location", L)
    curva(o, "rotation_quaternion", Q)


def malla(name, verts, caras, m=None, padre=None, suave=False):
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], caras)
    if m:
        for x in (m if isinstance(m, (list, tuple)) else [m]):
            me.materials.append(x)
    if suave:
        me.shade_smooth()
    o = bpy.data.objects.new(name, me)
    S.collection.objects.link(o)
    o.parent = padre
    return o


def cajas(name, lista, m, padre=None, bisel=0.0):
    """Muchas cajas en una malla: [(tamaño, centro[, matriz])]"""
    bm = bmesh.new()
    for it in lista:
        sz, c = it[0], it[1]
        r = it[2] if len(it) > 2 else Matrix()
        g = bmesh.ops.create_cube(bm, size=1, matrix=Matrix.Translation(c) @ r @ Matrix.Diagonal((*sz, 1)))
        if bisel:
            ed = {e for v in g["verts"] for e in v.link_edges}
            bmesh.ops.bevel(bm, geom=list(ed), offset=bisel, segments=2, profile=0.6, affect="EDGES")
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me); bm.free()
    me.materials.append(m)
    o = bpy.data.objects.new(name, me)
    S.collection.objects.link(o)
    o.parent = padre
    return o


def solo_sombra(o):
    """Se usa como máscara de luz: no se ve, pero corta la luz."""
    o.visible_camera = o.visible_diffuse = o.visible_glossy = o.visible_transmission = False
    o.visible_shadow = True


def ejes(y, z):
    """Cuaternión con +Y local = y, y +Z local lo más parecido a z."""
    y = V3(y).normalized()
    z = V3(z); z = (z - y * z.dot(y)).normalized()
    x = y.cross(z)
    return Matrix((x, y, z)).transposed().to_quaternion()


def golpe(t, t0, sube=0.03, cae=0.12):
    """impulso 0→1→0 que empieza en t0"""
    if t < t0:
        return 0.0
    return (t - t0) / sube if t < t0 + sube else math.exp(-(t - t0 - sube) / cae)


def pitido(t):
    return math.exp(-(t % PITIDO) * 6.5) if t < T["silencia"] else 0.0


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
M_piel = mat("piel", PIEL, 0.72)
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
    curva(o.data.shape_keys, 'key_blocks["viento"].value', [0.35 + 0.65 * ruido(t, 5 + fase, 0.45) + 0.5 * golpe(t, T["wannacry"] + 0.05, 0.25, 0.6) for t in TT])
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


# ---------------------------------------------------------------- portátil: dónde está en cada momento
BISAGRA, INCL, APERTURA = V3((0.0, 0.66, 0.875)), 12.0, 116.0
M_BASE = Matrix.Translation(BISAGRA) @ Matrix.Rotation(math.radians(INCL), 4, "X")
G = lambda x: math.radians(x)


def m_portatil(t):
    k = ss(T["agarra"] + 0.16, T["abre"] + 0.06, t)
    m = M_BASE @ Matrix.Translation((0.022 * (1 - k), 0.055 * (1 - k), 0)) @ Matrix.Rotation(G(-9) * (1 - k), 4, "Z")
    b = golpe(t, T["wannacry"] + 0.02, 0.04, 0.09) * 0.5 + golpe(t, T["regalo_enter"], 0.02, 0.07) * 1.0
    r = max((golpe(t, q["t"], 0.02, 0.05) for q in TECLEO if q["grupo"] == "regalo" and abs(q["t"] - t) < 0.3), default=0) * 0.12
    return m @ Matrix.Translation((0, 0, -0.005 * (b + r))) @ Matrix.Rotation(G(-0.7) * b, 4, "Y") @ Matrix.Rotation(G(-0.5) * (b + r), 4, "X")


def apertura(t):
    a, b = T["abre"], T["abierto"]
    k = ss(a, b, t)
    k = 0.35 * sale(a, b, t) + 0.65 * k
    return APERTURA * k + 2.2 * math.sin(max(0, t - b) * 22) * math.exp(-max(0, t - b) * 9) * (t > b) + 0.9 * golpe(t, T["regalo_enter"], 0.02, 0.08)


def m_tapa(t):
    return m_portatil(t) @ Matrix.Translation((0, 0, 0.0035)) @ Matrix.Rotation(-G(apertura(t)), 4, "X")


# pantalla abierta (para encuadrar): centro, derecha, arriba y normal hacia ti
_tap = M_BASE @ Matrix.Translation((0, 0, 0.0035)) @ Matrix.Rotation(-G(APERTURA), 4, "X")
P_C = _tap @ V3((0, -PANT_C, 0.0005))
P_U = (_tap.to_3x3() @ V3((0, -1, 0))).normalized()
P_N = (_tap.to_3x3() @ V3((0, 0, -1))).normalized()
P_R = V3((1, 0, 0))

# ---------------------------------------------------------------- móvil: mesita → mano → edredón
MOV_W, MOV_H, MOV_G = 0.0780, 0.1520, 0.0085
OJO0 = V3((0.592, 0.082, 0.668))               # tumbado de lado, mejilla en la almohada
MESA_Z = 0.526


def _m_movil_mesa():
    n = (V3((OJO0.x, OJO0.y, 0)) - V3((0.925, 0.055, 0))).normalized()
    n = Matrix.Rotation(G(13), 3, "Z") @ n                       # un poco girado: se le ve el canto
    n = (n * math.cos(G(13)) + V3((0, 0, 1)) * math.sin(G(13))).normalized()
    arriba = (V3((0, 0, 1)) - n * n.z).normalized()
    der = arriba.cross(n)
    r = Matrix((der, arriba, n)).transposed()
    c = V3((0.925, 0.055, MESA_Z + 0.0015)) + arriba * (MOV_H / 2) + n * (MOV_G / 2)
    return Matrix.Translation(c) @ r.to_4x4()


M_MESA = _m_movil_mesa()
M_EDRE = Matrix.Translation((0.252, 0.505, 0.878)) @ Matrix.Rotation(G(-14), 4, "Z") @ Matrix.Rotation(G(44), 4, "X")
T_COGE, T_DEJA = T["giro"] + 0.06, T["giro_fin"] - 0.04


def m_movil(t):
    m = M_MESA.copy()
    if t < T["silencia"]:                                    # vibra a saltitos mientras pita
        p = pitido(t)
        e = min(1.0, p * 1.6)
        n = math.floor(t / PITIDO)
        av = (n + ss(0, 0.22, t % PITIDO)) * 0.0022
        s = math.sin(t * 2 * math.pi * 13.7)
        m = Matrix.Translation((0.0, -av, 0)) @ m @ Matrix.Translation((0.0011 * s * e, 0.0012 * abs(math.sin(t * 2 * math.pi * 9.1)) * e, 0)) @ Matrix.Rotation(0.020 * s * e, 4, "Z")
        return m
    av = (math.floor(T["silencia"] / PITIDO) + 1) * 0.0022
    m = Matrix.Translation((0.0, -av, 0)) @ m
    emp = golpe(t, T["silencia"], 0.03, 0.10)
    m = m @ Matrix.Translation((0, 0, -0.002 * emp))
    k = ss(T_COGE, T_DEJA, t)
    if k <= 0:
        return m
    la, qa, _ = m.decompose(); lb, qb, _ = M_EDRE.decompose()
    l = la.lerp(lb, k) + V3((-0.02, 0.0, 0.11)) * math.sin(math.pi * k)
    r = Matrix.Translation(l) @ qa.slerp(qb, k).to_matrix().to_4x4()
    if T["jefe"] <= t < T["jefe"] + 1.75:                    # dos vibraciones: un mensaje y luego otro
        d = t - T["jefe"]
        e = max(ss(0, 0.03, d) * (1 - ss(0.42, 0.5, d)), ss(1.2, 1.23, d) * (1 - ss(1.6, 1.7, d)))
        s = math.sin(t * 2 * math.pi * 13.7)
        r = r @ Matrix.Translation((0.0013 * s * e, 0.0008 * abs(s) * e, 0)) @ Matrix.Rotation(0.02 * s * e, 4, "Z")
    return r


# ---------------------------------------------------------------- cama y edredón
COLCHON = 0.52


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
    # huella del portátil (plano inclinado) y del móvil
    zp = BISAGRA.z - GRUESO - 0.004 + (y - BISAGRA.y) * math.tan(G(INCL))
    dx, dy = max(0, ax - 0.205), max(0, y - 0.752, 0.400 - y)
    k = 1 - ss(0.0, 0.10, math.hypot(dx, dy)) * (0.45 if y < 0.40 and ax < 0.205 else 1)
    h = mezcla(h, zp, k)
    li = M_EDRE.inverted() @ V3((x, y, M_EDRE.translation.z))
    c, nn = M_EDRE.translation, M_EDRE.to_3x3() @ V3((0, 0, 1))
    zm = c.z - (nn.x * (x - c.x) + nn.y * (y - c.y)) / nn.z - 0.012
    k = 1 - ss(0.0, 0.085, math.hypot(max(0, abs(li.x) - 0.046), max(0, abs(li.y) - 0.070)))
    if ax > 0.2:
        h = mezcla(h, zm, k * ss(0.198, 0.215, x))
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
        o = bpy.data.objects.new(name, me); S.collection.objects.link(o)
        o.location, o.rotation_euler = c, (0.0, 0.0, giro)
        return o
    almohada("almohada1", (0.40, -0.10, COLCHON + 0.045), 0.66, 0.42, 0.15, 0.10, M_sabana)
    almohada("almohada2", (-0.40, -0.12, COLCHON + 0.055), 0.66, 0.42, 0.17, -0.06, M_sabana)


# ---------------------------------------------------------------- mesita
def mesita():
    prop("P_mesita", (1.10, 0.10, 0), -math.pi / 2, 1.1)
    prop("P_lampara", (1.215, -0.135, MESA_Z), 2.5, 0.95)
    lib = [mat("lib1", "#8c3b32", 0.8), mat("lib2", "#2f5d6b", 0.8), mat("lib3", "#b98a3c", 0.8), mat("pag", "#cdbf9f", 0.9)]
    # libros tumbados detrás del móvil: ahí se apoya
    z = MESA_Z
    for i, (w, d, h, g_) in enumerate([(0.17, 0.125, 0.030, 0.10), (0.16, 0.115, 0.024, -0.12), (0.150, 0.110, 0.034, 0.06), (0.135, 0.10, 0.022, -0.05)]):
        r = vacio(f"libro{i}", (1.030, 0.050, z + h / 2), rot=(0, 0, math.pi / 2 + g_))
        caja(f"libro{i}_t", (w, d, h), (0, 0, 0), lib[i % 3], r, bisel=0.003)
        caja(f"libro{i}_p", (w - 0.008, d + 0.001, h - 0.008), (0.005, 0.0, 0), lib[3], r)
        z += h + 0.0005
    # despertador bajo con cifras ámbar, en el borde de la mesita
    r = vacio("reloj", (0.934, 0.196, MESA_Z + 0.019), rot=(0, 0, G(14)))
    caja("reloj_c", (0.040, 0.066, 0.037), (0, 0, 0), M_oscuro, r, bisel=0.007, seg=3)
    plano("reloj_v", 0.056, 0.027, (-0.0202, 0, 0), mat("reloj_cristal", "#050506", 0.2), r, rot=(math.pi / 2, 0, -math.pi / 2))
    texto("03:07", 0.0205, mat("reloj_luz", "#1a0c02", 0.6, emit="#ff8a1e", fuerza=1.7), r, (-0.0206, 0, -0.0005), (math.pi / 2, 0, -math.pi / 2), "reloj_hora")


def movil():
    r = vacio("MOVIL")
    cu = mat("mov_c", "#0b0c10", 0.35, metal=0.4)
    caja("mov_cuerpo", (MOV_W, MOV_H, MOV_G), (0, 0, 0), cu, r, bisel=0.0032, seg=4)
    if glob.glob(os.path.join(PANT, "movil", "f*.jpg")) and os.path.exists(os.path.join(PANT, "movil", "f00000.jpg")):
        m = pantalla("mov_pant", "movil", 0, F1, fuerza=1.35, brillo=0.12)
    else:
        m = mat("mov_pant", "#050505", 0.15, emit="#ff2a1a", fuerza=1.2)
    plano("mov_pantalla", 0.0725, 0.1450, (0, 0, MOV_G / 2 + 0.0002), m, r)
    for s, y, l in ((1, 0.030, 0.020), (-1, 0.040, 0.012), (-1, 0.022, 0.016)):
        caja("mov_boton", (0.0012, l, 0.003), (s * MOV_W / 2, y, 0), cu, r)
    clava(r, m_movil)
    # luz de la pantalla y luz de rebote por detrás (tiñe la pared y la mesita)
    a = luz("L_mov", "AREA", (0, 0.025, MOV_G / 2 + 0.012), 0, "#ff3a26", rot=(math.pi, 0, 0), padre=r, shape="RECTANGLE", size=0.066, size_y=0.09)
    b = luz("L_mov_halo", "POINT", (-0.05, 0.150, -0.070), 0, "#ff2a1c", padre=r, shadow_soft_size=0.03)
    ea, eb, ca, cb = [], [], [], []
    roj, bla, ver, azu = srgb("#ff2a1a"), srgb("#ffd9cf"), srgb("#59ffb0"), srgb("#8fb4ff")
    mix = lambda p, q, k: tuple(p[i] + (q[i] - p[i]) * k for i in range(3))
    for t in TT:
        if t < T["silencia"]:
            p = pitido(t)
            ea.append(0.05 + 0.15 * p); ca.append(mix(roj, bla, 0.06 + 0.22 * p)); eb.append(0.25 + 1.3 * p); cb.append(roj)
        elif t < T["silencia"] + 1.0:
            k = 1 - ss(0.82, 1.0, t - T["silencia"])
            ea.append(0.22 * k); ca.append(ver); eb.append(0.05 * k); cb.append(ver)
        elif T["jefe"] <= t < T["jefe"] + 4.0:
            d = t - T["jefe"]
            k = ss(0, 0.07, d) * (1 - ss(3.8, 4.0, d))
            ea.append((0.55 + 0.9 * golpe(d, 0.0, 0.05, 0.2) + 0.7 * golpe(d, 1.2, 0.05, 0.2)) * k); ca.append(azu); eb.append(0.0); cb.append(azu)
        else:
            ea.append(0.0); ca.append(azu); eb.append(0.0); cb.append(azu)
    for o, e, c in ((a, ea, ca), (b, eb, cb)):
        curva(o.data, "energy", e); curva(o.data, "color", c)
    return r


# ---------------------------------------------------------------- gato
def gato():
    """Gato de bloques dormido en la repisa. Con el susto levanta la cabeza y le brillan los ojos."""
    P = mat("gato", "#c4762f", 0.9)
    P2 = mat("gato2", "#e6d3bb", 0.9)
    ojo = mat("gato_ojo", "#1c2a10", 0.3, emit="#c8ff5a", fuerza=0.0)
    r = vacio("GATO", (0.52, YF - 0.045, VZ0 + 0.001), rot=(0, 0, G(8)))
    r.scale = (1.28,) * 3
    caja("g_cuerpo", (0.25, 0.125, 0.115), (0.03, 0, 0.058), P, r, bisel=0.022, seg=3)
    caja("g_lomo", (0.15, 0.11, 0.05), (0.06, 0, 0.110), P, r, bisel=0.020, seg=3)
    cola = vacio("g_cola", (0.120, -0.02, 0.022), r)
    caja("g_cola1", (0.030, 0.20, 0.030), (0, -0.085, 0), P, cola, bisel=0.008)
    caja("g_cola2", (0.032, 0.055, 0.032), (0, -0.205, 0), P2, cola, bisel=0.008)
    caja("g_pata", (0.055, 0.035, 0.030), (-0.105, -0.055, 0.016), P2, r, bisel=0.008)
    cu = vacio("g_cuello", (-0.075, -0.012, 0.075), r)
    caja("g_cab", (0.092, 0.085, 0.080), (-0.030, -0.012, 0.028), P, cu, bisel=0.012, seg=3)
    caja("g_hocico", (0.040, 0.020, 0.028), (-0.030, -0.058, 0.014), P2, cu, bisel=0.006)
    for s in (-1, 1):
        me = malla("g_oreja", [(-0.015, -0.008, 0), (0.015, -0.008, 0), (0.015, 0.008, 0), (-0.015, 0.008, 0), (s * 0.006, 0, 0.036)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4), (0, 3, 2, 1)], P, cu)
        me.location = (-0.030 + s * 0.029, -0.010, 0.064)
    ojos = [caja("g_ojo", (0.017, 0.006, 0.016), (-0.030 + s * 0.022, -0.055, 0.036), ojo, cu, bisel=0.003) for s in (-1, 1)]
    tw = T["wannacry"]

    def cuello(t):
        k = sale(tw + 0.10, tw + 0.32, t)                     # susto: arriba de golpe
        b = ss(T["explica2"] + 0.6, T["explica2"] + 1.8, t)      # se vuelve a dormir... a medias
        k *= 1 - 0.45 * b
        res = 0.02 * math.sin(t * 2.1)
        gi = 0.35 * ss(T["jefe"] + 0.2, T["jefe"] + 0.5, t) * (1 - ss(T["jefe"] + 1.8, T["jefe"] + 2.3, t))
        return Matrix.Translation((-0.075 - 0.030 * k, -0.012, 0.075 - 0.028 * (1 - k) + 0.075 * k)) @ Matrix.Rotation(-0.10 * k + gi, 4, "Z") @ Matrix.Rotation(-(0.30 + res) * (1 - k), 4, "X") @ Matrix.Rotation(0.32 * (1 - k), 4, "Y")
    clava(cu, cuello)
    def cola_m(t):                                            # cuelga de la repisa; con el susto se pone tiesa y luego se balancea
        k = ss(tw + 0.12, tw + 0.32, t) * (1 - ss(T["explica2"], T["explica2"] + 1.2, t))
        x = mezcla(1.22 + 0.06 * math.sin(t * 1.3), -1.40 - 0.25 * golpe(t, tw + 0.25, 0.08, 0.3), k)
        return Matrix.Translation((0.120, mezcla(-0.072, -0.02, k), mezcla(0.018, 0.045, k))) @ Matrix.Rotation(mezcla(0.10 * math.sin(t * 1.1), 0.38 * math.sin(t * 2.6), k), 4, "Y") @ Matrix.Rotation(x, 4, "X")
    clava(cola, cola_m)
    parp = lambda t: 0.0 if any(abs(t - tw - d) < 0.05 for d in (1.9, 2.15, 4.6, 7.0, 9.3, 11.4, 14.2, 17.0, 19.5)) else 1.0
    curva(ojo.node_tree, f'nodes["{bsdf(ojo).name}"].inputs["Emission Strength"].default_value', [7.0 * sale(tw + 0.12, tw + 0.22, t) * parp(t) * (1 - 0.75 * ss(T["explica2"], T["explica2"] + 1.5, t)) for t in TT])
    for o in ojos:
        curva(o, "scale", [(1, 1, 0.12 + 0.88 * sale(tw + 0.10, tw + 0.20, t) * parp(t) * (1 - 0.5 * ss(T["explica2"], T["explica2"] + 1.5, t))) for t in TT])


# ---------------------------------------------------------------- manos: cinemática
FAL = [(0.040, 0.034), (0.045, 0.038), (0.041, 0.035), (0.032, 0.028)]    # mismas medidas que mano() de comun.py


def nudillo(lado, i):
    return V3((-lado * (0.0305 - i * 0.0203), 0.096 - (0.004 if i in (0, 3) else 0), 0.002))


def punta(lado, i, c):
    """Centro de la punta del dedo i en el espacio de la mano, con c = (nudillo, falange, apertura)."""
    a, b, s = c
    l1, l2 = FAL[i]
    v = Matrix.Rotation(b, 3, "X") @ V3((0, l2, 0)) + V3((0, l1, 0))
    return nudillo(lado, i) + Matrix.Rotation(s, 3, "Z") @ (Matrix.Rotation(a, 3, "X") @ v)


def ik(lado, i, obj):
    """(nudillo, falange, apertura) para llevar la punta del dedo a obj (espacio de la mano)."""
    d = obj - nudillo(lado, i)
    s = max(-0.45, min(0.45, -math.atan2(d.x, max(d.y, 0.012))))
    h, z = math.hypot(d.x, d.y) if d.y > 0 else 0.012, d.z
    l1, l2 = FAL[i]
    r = min(math.hypot(h, z), (l1 + l2) * 0.998)
    cb = max(-1, min(1, (r * r - l1 * l1 - l2 * l2) / (2 * l1 * l2)))
    b = -math.acos(cb)
    a = math.atan2(z, h) + math.atan2(l2 * math.sin(-b), l1 + l2 * math.cos(b))
    return (a, b, s)


class Pose:
    """p, q = muñeca en el mundo; c = 4 dedos (nudillo, falange, apertura); g = pulgar (x0, z0, x1, z1) sumado al reposo;
    e = giro del antebrazo respecto a la mano (negativo = codo más alto)"""
    __slots__ = ("p", "q", "c", "g", "e")

    def __init__(s, p, q, c, g=(0, 0, 0, 0), e=0.0):
        s.p, s.q, s.c, s.g, s.e = V3(p), q, c, g, e

    def en(s, m):
        l, q, _ = (m @ Matrix.Translation(s.p) @ s.q.to_matrix().to_4x4()).decompose()
        return Pose(l, q, s.c, s.g, s.e)

    def mezcla(s, o, k, arco=None):
        p = s.p.lerp(o.p, k)
        if arco:
            p = p + V3(arco) * math.sin(math.pi * k)
        return Pose(p, s.q.slerp(o.q, k), [tuple(mezcla(x, y, k) for x, y in zip(a, b)) for a, b in zip(s.c, o.c)], tuple(mezcla(x, y, k) for x, y in zip(s.g, o.g)), mezcla(s.e, o.e, k))


rz, rx, ry = (lambda a: Quaternion((0, 0, 1), a)), (lambda a: Quaternion((1, 0, 0), a)), (lambda a: Quaternion((0, 1, 0), a))

# ---------------------------------------------------------------- tecleo
_p = os.path.join(ROOT, "src/reels/guardia-3am/tecleo.json")


def _tecleo():
    if os.path.exists(_p):
        return json.load(open(_p))
    out = []                                                  # reserva si aún no existe tecleo.json
    for g, a, b, txt in [("ssh", "ssh_tecleo", "ssh_enter", "ssh root@prod-eu-01"), ("script", "script_tecleo", "script_enter", "./guardia.sh"),
                         ("who", "who_tecleo", "who_enter", "who"), ("regalo", "regalo_tecleo", "regalo_enter", "cat petya > /dev/pts/1")]:
        for i, c in enumerate(txt):
            out.append(dict(t=mezcla(T[a], T[b] - 0.12, i / max(1, len(txt) - 1)), tecla=c, grupo=g))
        out.append(dict(t=T[b], tecla="Enter", grupo=g))
    return out


TECLEO = _tecleo()
ALIAS = {"Enter": "enter", "Tab": "tab", "@": "2", "/": "7", "|": "1", ">": "<", "=": "0", "_": "-", ":": ".", ";": ",", '"': "2", "$": "4", "&": "6", "~": "4", "?": "'", "*": "+"}
DEDO = {}
for _l, _i, _ks in [(-1, 3, ["º", "1", "q", "a", "<", "z", "tab", "mayus", "shift"]), (-1, 2, list("2wsx")), (-1, 1, list("3edc")), (-1, 0, list("45rtfgvb")),
                    (1, 0, list("67yuhjnm")), (1, 1, list("8ik,")), (1, 2, list("9ol.")), (1, 3, list("0pñ-'¡`+´ç") + ["enter", "retroceso", "shiftd"])]:
    for _k in _ks:
        DEDO[_k] = (_l, _i)
REPOSO = {-1: ["f", "d", "s", "a"], 1: ["j", "k", "l", "ñ"]}
ZTOQUE = ZTECLA + 0.0088                                      # centro de la punta cuando toca la tecla


def prepara_pulsaciones(teclas):
    ev = []
    for q in TECLEO:
        k = ALIAS.get(q["tecla"], q["tecla"].lower())
        if k == " ":
            ev.append(dict(t=q["t"], k=" ", l=1, i=-1, g=q["grupo"]))
            continue
        if k not in teclas or k not in DEDO:
            k = "k"
        l, i = DEDO[k]
        o, x, y = teclas[k]
        if k == "enter":
            y -= 0.006
        ev.append(dict(t=q["t"], k=k, l=l, i=i, x=x, y=y, g=q["grupo"]))
    return ev


def teclea(lado, t, teclas, ev):
    """Mano sobre el teclado (espacio del portátil): cada dedo llega con cinemática inversa a la tecla que toca."""
    atras = 0.022 + 0.012 * ss(T["panel"] - 0.1, T["panel"] + 0.4, t)      # más atrás cuando la cámara se acerca: deja ver teclas y etiqueta
    casa = [V3((teclas[k][1], teclas[k][2] - atras, ZTOQUE + 0.0035)) for k in REPOSO[lado]]
    mios = [e for e in ev if e["l"] == lado and -0.35 < e["t"] - t < 0.35 and not (e["g"] == "regalo" and e["k"] == "enter")]
    rabia = ss(T["regalo_tecleo"] - 0.1, T["regalo_tecleo"], t) * (1 - ss(T["regalo_enter"] - 0.2, T["regalo_enter"], t))
    desp, peso, baja = V3((0, 0, 0)), 0.0, 0.0
    dedo = [[] for _ in range(4)]
    pulgar = 0.0
    for e in mios:
        d = t - e["t"]
        toque = ss(-0.030, 0.0, d) * (1 - ss(0.035, 0.075, d))
        baja = max(baja, toque)
        if e["i"] < 0:
            pulgar = max(pulgar, toque)
            continue
        v = V3((e["x"], e["y"], 0)) - V3((casa[e["i"]].x, casa[e["i"]].y, 0))
        va = ss(-0.105, -0.028, d) * (1 - ss(0.060, 0.160, d))
        dedo[e["i"]].append((va, v, toque))
        wm = ss(-0.17, -0.01, d) * (1 - ss(0.05, 0.24, d))
        L = v.length
        desp += v * max(0.0, 1 - 0.019 / max(L, 1e-6)) * wm
        peso += wm
    if peso > 1:
        desp /= peso
    xc = sum(c.x for c in casa) / 4
    gi = -lado * -0.17
    q = rz(gi) @ rx(0.10) @ ry(lado * 0.05)
    vivo = 0.0015
    w = V3((xc + lado * 0.0245, -0.2365 - atras, 0.0245)) + desp + V3((ruido(t, 21 + lado, 0.7) * vivo, ruido(t, 23 + lado, 0.6) * vivo, 0.0010 * ruido(t, 25 + lado, 0.9)))
    w.z += -0.0030 * baja + rabia * (0.008 + 0.010 * max(0, ruido(t, 31 + lado, 7)))
    w.x += rabia * 0.003 * ruido(t, 33 + lado, 9)
    w.z += 0.018 * ss(-0.242, -0.214, w.y)                    # al estirarse, el puño de la manga libra el canto
    qi = q.inverted()
    cs = []
    for i in range(4):
        obj = casa[i].copy()
        sw = sum(a for a, _, _ in dedo[i])
        tq = 0.0
        for a, v, z in dedo[i]:
            obj += V3((v.x, v.y, 0)) * (a / max(1.0, sw))
            tq = max(tq, z)
        alza = min(1.0, sw) * (1 - tq)
        obj.z += alza * (0.010 + 0.012 * rabia) - tq * 0.0047 + (1 - min(1, sw)) * (0.0015 * (1 + ruido(t, 40 + i + lado * 5, 1.3)) + 0.010 * rabia)
        cs.append(ik(lado, i, qi @ (obj - w)))
    # pulgar apoyado sobre el espacio
    return Pose(w, q, cs, (-0.12 - 0.11 * pulgar, -lado * 0.60, -0.10, lado * 0.12))


def coloca(lado, q, cs, i, obj, g=(0, 0, 0, 0), e=0.0):
    """Pose con la punta del dedo i en obj."""
    return Pose(V3(obj) - q @ punta(lado, i, cs[i]), q, cs, g, e)


# ---- poses sueltas ----
ABIERTA = [(-0.18, -0.30, 0.10), (-0.12, -0.26, 0.03), (-0.14, -0.28, -0.04), (-0.22, -0.32, -0.12)]
PUNO = [(-1.30, -1.45, 0.0)] * 4


def lado_c(cs, lado):
    return [(a, b, s * lado) for a, b, s in cs]


def p_dedo_movil(t):
    """Índice que toca ACEPTAR (espacio del móvil: x derecha, y arriba, z hacia ti)."""
    m = m_movil(min(t, T["silencia"] + 0.5) if t < T_COGE else t)
    a, s = T["mano_movil"], T["silencia"]
    k = sale(a - 0.05, a + 0.50 * (s - a), t)
    toca = ss(s - 0.12, s - 0.015, t) * (1 - ss(s + 0.07, s + 0.19, t))
    q = ejes((-0.42, -0.20, -0.88), (0.25, 0.95, 0.0))         # por encima del tablero, desde la derecha
    cs = [(-0.05, -0.14, 0.0), (-0.95, -1.75, 0.0), (-1.05, -1.75, 0.0), (-1.1, -1.7, 0.0)]
    obj = V3((0.000, -0.0575, MOV_G / 2 + 0.0095)) + V3((0.002, 0.006, 0.024)) * (1 - toca) + V3((0.16, -0.05, 0.17)) * (1 - k)
    obj += V3((ruido(t, 51, 1.2), ruido(t, 52, 1.2), 0)) * 0.006 * (1 - toca)
    return coloca(1, q, cs, 0, obj, (-0.35, 0.35, -0.2, 0.3)).en(m)


def p_coge_movil(t):
    """La mano abarca el móvil por delante y se lo lleva."""
    k = ss(0.02, 0.30, ss(T_COGE, T_DEJA, t))             # sobre la mesita agarra por arriba; en el aire baja la mano
    q = ejes((-0.12, 0.72, -0.68), (0, 0.68, 0.73)).slerp(ejes((-0.10, 0.985, -0.14), (0, 0.10, 1.0)), k) @ ry(-0.10)
    cs = [(-0.42, -0.62, 0.10), (-0.36, -0.58, 0.02), (-0.40, -0.60, -0.05), (-0.55, -0.72, -0.12)]
    return Pose(V3((0.026, -0.040, 0.128)).lerp(V3((0.020, -0.112, 0.046)), k), q, cs, (-0.55, 0.15, -0.35, -0.2)).en(m_movil(t))


def p_tapa(lado, t):
    """Yemas en el canto de la tapa: empujan desde dentro mientras sube."""
    ang = apertura(t)
    k = ss(0, 30, ang)
    lx = lado * 0.112
    obj = V3((lx, -(FONDO + 0.0085) + 0.0155 * k, 0.0010 - 0.0145 * k - 0.0070 * ss(60, 112, ang)))
    ka = ss(0, 112, ang)
    pit = G(-4 + 50 * ka)
    q = rz(lado * 0.20) @ rx(pit)
    cs = lado_c([(-0.10 + 0.38 * ka, -0.30 + 0.20 * ka, 0.05), (-0.06 + 0.36 * ka, -0.26 + 0.18 * ka, 0.0), (-0.09 + 0.38 * ka, -0.30 + 0.20 * ka, -0.05), (-0.20 + 0.46 * ka, -0.40 + 0.28 * ka, -0.10)], lado)
    ml = m_portatil(t).inverted() @ m_tapa(t)
    return coloca(lado, q, cs, 1, ml @ obj, (-0.25 + 0.25 * ka, lado * 0.20, -0.2 + 0.2 * ka, 0), -G(50) * ka).en(m_portatil(t))


def tiembla(t, sem, amp):
    return V3((ruido(t, sem, 8.5), ruido(t, sem + 1, 9.5), ruido(t, sem + 2, 11))) * amp


def p_susto(lado, t):
    """Las manos saltan del teclado: abiertas, a los lados."""
    k = sale(T["wannacry"] + 0.02, T["wannacry"] + 0.16, t)
    b = ss(T["wannacry"] + 0.45, T["wannacry"] + 1.35, t)
    ten = 0.5 + 0.5 * ss(T["crono"], T["respuesta"], t)
    amp = 0.0012 + 0.0030 * ten + 0.004 * golpe(t, T["wannacry"] + 0.16, 0.05, 0.5)
    p = V3((lado * 0.098, -0.350, 0.062)).lerp(V3((lado * 0.093, -0.372, 0.020)), b) + tiembla(t, 60 + lado * 7, amp)
    q = rz(lado * mezcla(0.05, 0.14, b)) @ rx(mezcla(0.62, 0.16, b) + 0.05 * ruido(t, 70 + lado, 9) * ten) @ ry(lado * mezcla(-0.25, -0.08, b))
    a = mezcla(1.0, 0.45, b)
    # duda: el índice derecho va hacia las teclas, tiembla encima y se retira de golpe
    tc, tr = T["crono"], T["respuesta"]
    du = ss(tc + 1.5, tc + 2.3, t) * (1 - sale(tc + 3.5, tc + 3.75, t)) if lado == 1 else 0.0
    p = p + V3((-0.002, 0.105, 0.036)) * du
    # y cerca del final los dedos tamborilean
    ne = ss(tr - 3.2, tr - 2.9, t) * (1 - ss(tr - 0.25, tr, t)) + 0.8 * ss(tc + 0.1, tc + 0.4, t) * (1 - ss(tc + 1.2, tc + 1.5, t))
    tam = lambda i: ne * 0.26 * max(0.0, math.sin(t * 2 * math.pi * 2.6 - i * 0.95 + lado)) if lado == 1 or t > tc + 3 else 0.0
    cs = [(tam(i) + 0.18 * a - 0.28 * b + 0.05 * ruido(t, 80 + i + lado * 5, 10) * ten, -0.22 - 0.30 * b + 0.05 * ruido(t, 90 + i + lado * 5, 9), lado * (0.24 - 0.16 * i) * a) for i in range(4)]
    if du > 0:
        dd = [(-0.10, -0.22, 0.0), (-0.75, -1.70, 0.0), (-0.85, -1.75, 0.0), (-0.9, -1.7, 0.0)]
        cs = [tuple(mezcla(x, y, du) for x, y in zip(c, e)) for c, e in zip(cs, dd)]
    return Pose(p, q, cs, (0.1 * a - 0.2 * b, -lado * (0.10 * a + 0.45 * b), 0, lado * 0.2)).en(m_portatil(t))


N5 = [q for q in PALABRAS if q["toma"] == "n5"]


def p_rabia(lado, t):
    """Manos en garra sobre las teclas mientras despotrica: se crispan con cada palabra."""
    e = min(1.2, sum(golpe(t, q["s"], 0.05, 0.09) for q in N5 if abs(q["s"] - t) < 0.6))
    xc = -0.0698 if lado < 0 else 0.0418
    p = V3((xc + lado * 0.0245, -0.270, 0.034 + 0.012 * e)) + tiembla(t, 100 + lado * 3, 0.0018)
    q = rz(lado * 0.17) @ rx(0.06 + 0.10 * e) @ ry(lado * 0.05)
    cs = [(0.16 - 0.30 * e - 0.04 * i, -1.02 - 0.45 * e + 0.05 * ruido(t, 110 + i, 9), lado * (0.17 - 0.115 * i)) for i in range(4)]
    return Pose(p, q, cs, (-0.10 - 0.2 * e, -lado * 0.45, -0.35 - 0.3 * e, -lado * 0.2)).en(m_portatil(t))


def palabra(txt, reserva):
    return next((q["s"] for q in N5 if q["w"].lower().strip(".,") == txt), reserva)


T_SENALA = palabra("es", mezcla(T["n5_s"], T["n5_e"], 0.28))
T_TOCA = [palabra("fokin", T_SENALA + 0.3), palabra("becario", T_SENALA + 0.6), palabra("becario", T_SENALA + 0.6) + 0.17]


def p_senala(t):
    """Índice derecho acusando a la fila del becario: un toque en la pantalla con «fokin» y dos con «becario»."""
    pxm = PANEL_W / PANT_W
    x, y = 800, 672                                          # bajo la fila marcada, donde la pantalla está vacía
    h = PANEL_W * 9 / 16
    toque = max(golpe(t, a - 0.04, 0.04, 0.05) for a in T_TOCA)
    obj = P_C + P_R * ((x - PANEL_W / 2) / pxm) - P_U * ((y - (900 - h / 2)) / pxm) + P_N * (0.012 + 0.026 * (1 - toque))
    di = -0.34 * P_R + 0.50 * P_U - 0.80 * P_N
    q = ejes(di, 0.80 * P_U + 0.50 * P_N + 0.15 * P_R)
    cs = [(-0.04, -0.12, 0.0), (-1.20, -1.55, 0.0), (-1.25, -1.55, 0.0), (-1.25, -1.5, 0.0)]
    po = coloca(1, q, cs, 0, obj, (-0.95, -0.25, -0.9, 0.1), -0.25)
    po.p = po.p + tiembla(t, 130, 0.0012)
    return po


def p_puno(t):
    """Levanta el puño derecho y lo clava en el Intro."""
    te = T["regalo_enter"]
    sube = sale(te - 0.42, te - 0.13, t)
    baja = min(1.0, max(0.0, (t - (te - 0.085)) / 0.085)) ** 2
    vu = ss(te + 0.16, te + 0.40, t)
    ox, oy = TECLA_ENTER
    q0, q1 = rz(0.16) @ rx(0.55) @ ry(0.05), rz(0.16) @ rx(-0.10) @ ry(0.05)
    k = sube * (1 - baja)
    q = q1.slerp(q0, k)
    # lo que toca es la segunda falange doblada: se calcula para no hundirse en la tecla
    cod = nudillo(1, 1) + Matrix.Rotation(PUNO[1][0], 3, "X") @ V3((0, FAL[1][0], 0))
    base = V3((ox - 0.004, oy + 0.004, ZTECLA + 0.0175)) - q1 @ cod
    p = base + V3((-0.040, -0.030, 0.100)) * k + V3((0, -0.012, 0.022)) * vu + tiembla(t, 120, 0.0012)
    return Pose(p, q, PUNO, (-0.45, -0.75, -0.5, -0.6)).en(m_portatil(t))


def suavea(a, b):
    return lambda t: ss(a, b, t)


def rapido(a, b):
    return lambda t: sale(a, b, t)


def secuencia(lado, teclas, ev):
    tk = lambda t: teclea(lado, t, teclas, ev).en(m_portatil(t))
    fuera = lambda t: Pose(V3((lado * 0.24, -0.52, -0.10)), rz(lado * 0.2) @ rx(0.5), lado_c(ABIERTA, lado)).en(m_portatil(t))
    ag, ab, a2 = T["agarra"], T["abre"], T["abierto"]
    puno_on = T["n5_s"] + 0.05
    puno_off = T["regalo_tecleo"] - 0.24
    pasos = []
    if lado == 1:
        ini = p_dedo_movil
        pasos.append((suavea(T["silencia"] + 0.10, T_COGE), p_coge_movil, None))
        pasos.append((suavea(T_DEJA, ag + 0.26), lambda t: p_tapa(1, t), (0.0, -0.05, 0.05)))
    else:
        ini = fuera
        pasos.append((rapido(ag - 0.12, ag + 0.24), lambda t: p_tapa(-1, t), (0, 0, 0.03)))
    pasos += [
        (suavea(a2 + 0.02, T["ssh_tecleo"] - 0.16), tk, (0, -0.02, 0.03)),
        (rapido(T["wannacry"] + 0.03, T["wannacry"] + 0.17), lambda t: p_susto(lado, t), None),
        (suavea(T["respuesta"] + 0.55 + 0.12 * (lado == 1), T["explica1"] + 0.75), tk, (0, 0, 0.02)),
        (suavea(puno_on, puno_on + 0.28), lambda t: p_rabia(lado, t), None),
    ]
    if lado == 1:
        pasos.append((suavea(T_SENALA - 0.20, T_SENALA + 0.08), p_senala, (0, -0.02, 0.01)))
    pasos.append((suavea(puno_off, puno_off + 0.20), tk, (0, 0, 0.02)))
    if lado == 1:
        pasos.append((suavea(T["regalo_enter"] - 0.40, T["regalo_enter"] - 0.22), p_puno, None))

    def pose(t):
        p = ini(t)
        for i, (k, f, arco) in enumerate(pasos):
            v = k(t)
            if v >= 1 and i + 1 < len(pasos) and pasos[i + 1][0](t) >= 1:
                continue
            if v > 0:
                p = f(t) if v >= 1 else p.mezcla(f(t), v, arco)
        return p
    return pose


def monta_mano(lado, teclas, ev):
    nom = "MD" if lado == 1 else "MI"
    h = mano(nom, lado, M_piel, M_manga, largo_manga=0.30)
    pose = secuencia(lado, teclas, ev)
    ps = [pose(t) for t in TT]
    L, Q, prev = [], [], None
    for p in ps:
        q = p.q.copy()
        if prev and prev.dot(q) < 0:
            q.negate()
        prev = q
        L.append(tuple(p.p)); Q.append(tuple(q))
    h["raiz"].rotation_mode = "QUATERNION"
    curva(h["raiz"], "location", L); curva(h["raiz"], "rotation_quaternion", Q)
    codo = vacio(nom + "_codo", (0, -0.014, 0), h["raiz"])
    for x in ("_puno", "_manga"):
        o = bpy.data.objects[nom + x]
        o.parent = codo
        o.location.y += 0.014
    curva(codo, "rotation_euler", [(p.e, 0, 0) for p in ps])
    for i, (n, f) in enumerate(h["dedos"]):
        curva(n, "rotation_euler", [(p.c[i][0], 0, p.c[i][2]) for p in ps])
        curva(f, "rotation_euler", [(p.c[i][1], 0, 0) for p in ps])
    z0, z1 = lado * 0.75, -lado * 0.35                        # reposo del pulgar en mano()
    curva(h["pulgar"][0], "rotation_euler", [(p.g[0], 0, z0 + p.g[1]) for p in ps])
    curva(h["pulgar"][1], "rotation_euler", [(p.g[2], 0, z1 + p.g[3]) for p in ps])
    return h


# ---------------------------------------------------------------- cámara
def cam_mundo(ojo, mirada, giro=0.0):
    return Matrix.Translation(ojo) @ mira(ojo, mirada, giro).to_matrix().to_4x4()


def cam_pantalla(ancho_px, cx=540.0, cy=630.0, guiño=0.0, cabeceo=0.0, giro=0.0):
    """Cámara de frente a la pantalla: ancho de la pantalla en px y dónde cae su centro (sobre 1080×1920)."""
    pxm = ancho_px / PANT_W
    d = FOCAL / pxm
    pos = P_C + P_N * d - P_R * ((cx - 540) / pxm) - P_U * ((960 - cy) / pxm)
    r = Matrix((P_R, P_U, P_N)).transposed().to_quaternion()
    q = Quaternion((0, 0, 1), -G(guiño)) @ r @ Quaternion((1, 0, 0), G(cabeceo)) @ Quaternion((0, 0, 1), G(giro))
    return Matrix.Translation(pos) @ q.to_matrix().to_4x4()


# claves del encuadre de pantalla: (segundo, ancho en px, cx, cy)
PANEL_W = 1080 / 0.75


def encuadre(t):
    tw, tr, tp, te = T["wannacry"], T["respuesta"], T["panel"], T["regalo_enter"]
    w = mezcla(790, 1050, ss(T["terminal"] - 0.15, T["logs"] - 0.05, t))
    w += 8 * ss(T["logs"], tw, t)
    cx, cy = 540.0, mezcla(700.0, 630.0, ss(T["terminal"] - 0.1, T["logs"] - 0.05, t))
    if t > tw:                                               # golpe atrás en 4 fotogramas, rebote y asiento
        d = t - tw
        k = sale(0, 4 / FPS, d)
        w = mezcla(w, 800, k)
        if d > 4 / FPS:
            e = d - 4 / FPS
            w += 62 * (1 - math.exp(-e * 9) * math.cos(e * 15))
        w = mezcla(w, 930, ss(T["opciones"], tr, t))
    if t > tr:
        w = mezcla(w, 985, ss(tr, tr + 0.9, t))
        w = mezcla(w, 1010, ss(tr + 0.9, tp, t))
    if t > tp - 0.2:                                         # más cerca: 75 % izquierdo de la pantalla
        k = ss(tp - 0.12, tp + 0.42, t)
        h = PANEL_W * 9 / 16
        w, cx, cy = mezcla(w, PANEL_W, k), mezcla(cx, PANEL_W / 2, k), mezcla(cy, 900 - h / 2, k)
    if t > te - 0.6:                                         # se aparta para que se vea el puñetazo
        k = ss(te - 0.50, te - 0.10, t)
        w, cx, cy = mezcla(w, 960, k), mezcla(cx, 485, k), mezcla(cy, 632, k)
    return w, cx, cy


def m_camara(t):
    # tumbado: la cabeza pesa, respira y se despierta
    b = math.sin(t * 2 * math.pi / 3.4)
    fr0 = V3((1, 0.108, 0)).normalized()
    ojo0 = OJO0 + V3((0.004 * ruido(t, 1, 0.5) - 0.012 * ss(0, 2.4, t), 0.004 * ruido(t, 2, 0.4), 0.0035 * b))
    mir0 = ojo0 + fr0 + V3((0, 0.018 * ruido(t, 3, 0.45), -0.078 + 0.016 * ruido(t, 4, 0.5) + 0.012 * (1 - ss(0, 1.2, t))))
    A = cam_mundo(ojo0, mir0, G(mezcla(5.5, 3.0, ss(0, 3, t)) + 0.7 * ruido(t, 5, 0.4)))
    # incorporado, mirando el portátil cerrado
    ojo1 = V3((0.015, 0.005, 1.205 + 0.004 * b))
    mir1 = V3((0.030, 0.605, 0.905))
    B = cam_mundo(ojo1, mir1, G(-1.5 + 0.8 * ruido(t, 6, 0.5)))
    g0, g1 = T["giro"], T["giro_fin"]

    def blend(m, n, k, arco=None, k2=None):
        la, qa, _ = m.decompose(); lb, qb, _ = n.decompose()
        l = la.lerp(lb, k)
        if arco:
            l += V3(arco) * math.sin(math.pi * k)
        k2 = k if k2 is None else k2
        q = qa.slerp(qb, k2) if 0 <= k2 <= 1 else qb @ qb.slerp(qa, k2 - 1).inverted() @ qb      # k2 > 1: se pasa de largo
        return Matrix.Translation(l) @ q.to_matrix().to_4x4()
    if t <= g0 - 0.1:
        m = A
    else:
        kp = ss(g0 - 0.08, g1 + 0.10, t)                      # el cuerpo tarda más que la cabeza
        kr = ss(g0 + 0.02, g1, t)
        kr = kr + 0.045 * math.sin(math.pi * ss(g1 - 0.12, g1 + 0.30, t))      # se pasa un poco y vuelve
        m = blend(A, B, kp, (0.03, -0.05, 0.03), kr)
    if t > T["abre"] - 0.2:
        w, cx, cy = encuadre(t)
        tw, tr, te = T["wannacry"], T["respuesta"], T["regalo_enter"]
        quieto = 1 - 0.75 * ss(T["who_enter"], T["who_sale"], t) * (1 - ss(T["n5_s"], T["n5_s"] + 0.3, t))
        ten = ss(T["opciones"], tr, t) * (1 - ss(tr, tr + 0.4, t))
        fl = (0.30 + 0.9 * ss(tw, tw + 0.6, t) * (1 - ss(tr, tr + 0.8, t)) + 0.35 * ten) * quieto
        gy = 0.42 * ruido(t, 11, 0.45) * fl
        gp = 0.36 * ruido(t, 12, 0.5) * fl + 0.12 * b * fl
        gr = 0.55 * ruido(t, 13, 0.35) * fl
        # latido en la espera
        lat = ten * 0.16 * golpe((t - T["crono"]) % mezcla(1.0, 0.62, ten), 0, 0.05, 0.10) if t > T["crono"] else 0
        # sacudidas
        sac = golpe(t, tw, 0.02, 0.16) * 1.0 + golpe(t, te, 0.015, 0.09) * 0.9
        rab = max((golpe(t, q["t"], 0.02, 0.05) for q in TECLEO if q["grupo"] == "regalo" and abs(q["t"] - t) < 0.3), default=0) * 0.10
        rab += 0.14 * sum(golpe(t, q["s"], 0.05, 0.08) for q in N5 if abs(q["s"] - t) < 0.5) * (t < T["regalo_tecleo"])
        gy += sac * 1.5 * math.sin(t * 71) + rab * math.sin(t * 60)
        gp += sac * 1.7 * math.cos(t * 83) - 1.6 * golpe(t, tw, 0.05, 0.12) + lat - 0.9 * golpe(t, te, 0.02, 0.08) + rab * math.cos(t * 67)
        gr += sac * 1.6 * math.sin(t * 59 + 1)
        # mirada de reojo al móvil
        tj = T["jefe"]
        re = ss(tj + 0.12, tj + 0.36, t) * (1 - ss(tj + 0.92, tj + 1.22, t))
        ma = ss(tr - 3.1, tr - 2.6, t) * (1 - ss(tr - 1.5, tr - 1.0, t))
        gp -= 3.2 * ma; gr += 1.0 * ma
        gy += 21.5 * re; gp -= 1.0 * re; gr += -2.0 * re
        C = cam_pantalla(w, cx, cy, gy, gp, gr)
        m = blend(m, C, ss(T["abre"] - 0.1, T["terminal"] + 0.05, t), (0, -0.02, 0.0)) if t < T["terminal"] + 0.05 else C
    return m


def monta_camara():
    c = camara(fov_v=62, foco=0.36, f=2.8)
    clava(c, m_camara)
    foco, dia = [], []
    tw, tr = T["wannacry"], T["respuesta"]
    for t in TT:
        cam = m_camara(t)
        z = lambda p: max(0.12, -(cam.inverted() @ V3(p)).z)
        dm = z(M_MESA.translation)
        f = mezcla(dm * 0.90, dm, ss(0.15, 1.0, t) + 0.12 * math.sin(math.pi * ss(0.8, 1.35, t)))
        a = mezcla(1.4, 2.2, ss(0.1, 1.1, t))
        k = ss(T["giro"] + 0.15, T["giro_fin"] + 0.10, t)
        dl = z(m_portatil(t) @ V3((0.06, -0.17, 0.008)))
        f, a = mezcla(f, dl, k), mezcla(a, 2.8, k)
        dp = z(P_C)
        k = ss(T["abre"] + 0.2, T["terminal"], t)
        f = mezcla(f, dp, k)
        # en la espera el foco se te va a las manos: la pantalla queda un poco blanda
        bl = ss(T["opciones"] - 0.2, T["opciones"] + 0.3, t) * (1 - ss(tr - 0.05, tr + 0.25, t))
        f = mezcla(f, dp * 0.74, bl); a = mezcla(a, 2.4, bl)
        re = ss(T["jefe"] + 0.15, T["jefe"] + 0.38, t) * (1 - ss(T["jefe"] + 0.92, T["jefe"] + 1.2, t))
        f = mezcla(f, z(M_EDRE.translation), re)
        foco.append(f); dia.append(a)
    # luz de ojo muy floja: sin ella la piel se queda gris con la luz azul
    o = luz("L_ojo", "POINT", (0.0, 0.05, 0.02), 0.10, "#ffc190", padre=c, sombra=False, shadow_soft_size=0.05)
    o.data.specular_factor = 0.0                              # que no se refleje en la pantalla
    def ojo(t):
        e = mezcla(0.14, 0.62, ss(T["giro"], T["giro_fin"], t))
        e = mezcla(e, 0.26, ss(T["abre"] + 0.2, T["terminal"], t))
        e = mezcla(e, 0.15, ss(T["panel"] - 0.1, T["panel"] + 0.4, t))
        return e * (1 - 0.92 * ss(T["wannacry"], T["wannacry"] + 0.05, t) * (1 - ss(T["respuesta"], T["respuesta"] + 1.0, t)))
    curva(o.data, "energy", [ojo(t) for t in TT])
    curva(c.data, "dof.focus_distance", foco)
    curva(c.data, "dof.aperture_fstop", dia)
    return c


# ---------------------------------------------------------------- luz
def luces(P):
    w = bpy.data.worlds.new("noche")
    S.world = w
    bg = next(n for n in w.node_tree.nodes if n.type == "BACKGROUND")
    bg.inputs[0].default_value = (*srgb("#304a76"), 1)
    bg.inputs[1].default_value = 1.25

    def foco_persiana(name, desde, hacia, energia, ang, paso, tam, n=16, dist=0.9, col="#7fa8ff", giro=0.0):
        """Foco azul con una máscara de lamas delante: pinta las rayas de la persiana."""
        q = (V3(hacia) - V3(desde)).to_track_quat("-Z", "Y") @ Quaternion((0, 0, 1), giro)
        o = luz(name, "SPOT", desde, energia, col, rot=q.to_euler(), spot_size=G(ang), spot_blend=0.35, shadow_soft_size=0.006)
        g = cajas(name + "_lamas", [((tam, paso * 0.46, 0.002), (0, (i - n / 2) * paso, -dist)) for i in range(n + 1)], M_oscuro, o)
        solo_sombra(g)
        return o
    # rayas sobre el edredón y la pared de los pies de la cama; y sobre la pared de la mesita
    l1 = foco_persiana("L_luna1", (-0.95, 3.12, 2.45), (0.02, 0.62, 0.86), 330, 50, 0.019, 1.0, 34, 0.55)
    curva(l1.data, "energy", [330 * (1 - 0.8 * ss(T["abre"] + 0.3, T["abierto"], t)) for t in TT])      # con la tapa abierta solo dejaba sombras dentadas en la bisagra
    foco_persiana("L_luna2", (-0.70, 2.70, 2.30), (XD, 0.32, 1.12), 210, 40, 0.036, 1.0, 18, 0.60)
    # claridad general de la ventana
    luz("L_ventana", "AREA", (0.2, YF - 0.25, 1.9), 15.0, "#7a9ee8", rot=(G(62), 0, 0), shape="RECTANGLE", size=1.5, size_y=0.9)
    rel = luz("L_relleno", "AREA", (-0.8, 0.3, 2.3), 21, "#7391cf", rot=(G(50), G(-10), 0), size=1.2, sombra=False)
    # con WannaCry el ojo se cierra: baja el azul y manda el rojo
    baja = lambda t: 1 - 0.62 * ss(T["wannacry"], T["wannacry"] + 0.12, t) * (1 - ss(T["respuesta"], T["respuesta"] + 1.2, t))
    curva(rel.data, "energy", [21 * baja(t) for t in TT])
    curva(w.node_tree, f'nodes["{bg.name}"].inputs["Strength"].default_value', [1.25 * baja(t) for t in TT])
    # farola: contraluz cálido en la cortina y el gato
    luz("L_farola", "SPOT", (2.0, YF + 1.6, 2.35), 26, "#ff9a45", rot=(V3((0.1, YF - 0.2, 1.45)) - V3((2.0, YF + 1.6, 2.35))).to_track_quat("-Z", "Y").to_euler(), spot_size=G(40), spot_blend=0.6, shadow_soft_size=0.05)

    luz("L_gato", "SPOT", (0.15, 2.35, 1.95), 9, "#ffe9d2", rot=(V3((0.50, YF - 0.05, 1.48)) - V3((0.15, 2.35, 1.95))).to_track_quat("-Z", "Y").to_euler(), spot_size=G(34), spot_blend=0.8, sombra=False)

    # luz de la pantalla del portátil y su rebote en el cuarto
    tw, tr, tp = T["wannacry"], T["respuesta"], T["panel"]
    az, ve, ro, vs, bl = srgb("#c9dcff"), srgb("#4dff9a"), srgb("#ff1408"), srgb("#5dffa8"), srgb("#cfe6ff")
    mix = lambda p, q, k: tuple(p[i] + (q[i] - p[i]) * k for i in range(3))
    Ep, Cp, Er, Cr = [], [], [], []
    for t in TT:
        e = 0.95 * ss(T["teclado_on"], T["teclado_on"] + 0.10, t); c = az; r = 0.0
        if t < T["terminal"]:
            e *= 0.55 + 0.45 * ss(0, 0.3, t - T["teclado_on"])
        k = ss(T["terminal"], T["terminal"] + 0.3, t)
        e, c = mezcla(e, 0.55, k), mix(c, ve, 0.6 * k)
        if t >= T["logs"]:
            d = t - T["logs"]
            e = mezcla(0.55, 1.25, ss(0, 0.4, d)) + 0.30 * ruido(t, 200, 9)
            c = mix(ve, srgb("#ffb347"), 0.30 * ss(0.9, tw - T["logs"], d) * (0.5 + 0.5 * ruido(t, 201, 6)))
            r = 1.2 * ss(0, 0.5, d)
        cr = c
        if t >= tw - 1e-6:                                    # mismos golpes de luz que la pantalla: 0-3, 6-9 y 13-15
            f = round((t - tw) * FPS)
            inv = f < 3 or 6 <= f < 9 or 13 <= f < 15
            lat = (0.5 + 0.5 * math.cos((f - 15) / FPS * math.pi * 2 * 0.8)) ** 3
            e = 2.7 if inv else (1.0 if f < 15 else 1.15 + 0.75 * lat)
            r = 15 if inv else (4.5 if f < 15 else 5.5 + 4.0 * lat)
            c = cr = ro
        if t >= tr:
            d = t - tr
            e = mezcla(1.25, 0.65, ss(0.15, 1.3, d)); r = mezcla(6, 1.8, ss(0.15, 1.5, d)); c = cr = mix(ro, vs, ss(-0.02, 0.05, d) if d > 0 else 1)
        if t >= tp - 0.1:
            k = ss(tp - 0.1, tp + 0.4, t)
            e, r = mezcla(e, 0.48, k), mezcla(r, 1.4, k)
            c = mix(c, bl, 0.35 * k)
        if t > T["regalo_enter"]:
            e += 1.4 * golpe(t, T["regalo_enter"], 0.02, 0.15)
        if round(t * FPS) == FR("wannacry") - 1:              # la pantalla se apaga un fotograma antes del golpe
            e, r = 0.04, 0.0
        Ep.append(max(0, e)); Cp.append(c); Er.append(max(0, r)); Cr.append(cr)
    curva(P["luz_pant"].data, "energy", Ep); curva(P["luz_pant"].data, "color", Cp)
    re = luz("L_rebote", "AREA", (0.0, 0.15, 1.75), 0, "#ff1408", rot=(G(82), 0, 0), size=1.1, sombra=False)
    re2 = luz("L_rebote2", "AREA", (-0.1, 0.9, 2.45), 0, "#ff1408", rot=(0, 0, 0), size=1.6, sombra=False)
    curva(re.data, "energy", Er); curva(re.data, "color", Cr)
    curva(re2.data, "energy", [x * 0.42 for x in Er]); curva(re2.data, "color", Cr)
    # la estantería y la pared derecha, que se ven en el giro y al mirar el móvil
    hacia = lambda d, h: (V3(h) - V3(d)).to_track_quat("-Z", "Y").to_euler()
    luz("L_estante", "AREA", (0.1, 1.5, 2.2), 26, "#6f8fd0", rot=hacia((0.1, 1.5, 2.2), (1.5, 2.3, 1.1)), size=0.8, sombra=False)
    re3 = luz("L_rebote3", "AREA", (0.1, 1.3, 1.9), 0, "#ff1408", rot=hacia((0.1, 1.3, 1.9), (1.55, 2.2, 1.2)), size=0.8, sombra=False)
    curva(re3.data, "energy", [x * 1.3 for x in Er]); curva(re3.data, "color", Cr)
    # LED, teclas y TrackPoint
    nodo = lambda m: f'nodes["{bsdf(m).name}"].inputs["Emission Strength"].default_value'
    enc = lambda t: ss(T["teclado_on"], T["teclado_on"] + 0.16, t) * (1 + 0.5 * golpe(t, T["teclado_on"], 0.08, 0.12))
    MM = P["mats"]
    curva(MM["retro"].node_tree, nodo(MM["retro"]), [0.34 * enc(t) for t in TT])
    curva(MM["letra"].node_tree, nodo(MM["letra"]), [0.95 * enc(t) for t in TT])
    curva(MM["tp"].node_tree, nodo(MM["tp"]), [0.03 + (0.55 + 1.8 * golpe(t, T["trackpoint"], 0.08, 0.30)) * ss(T["trackpoint"], T["trackpoint"] + 0.08, t) for t in TT])
    curva(MM["rojo"].node_tree, nodo(MM["rojo"]), [0.03 + 0.25 * enc(t) for t in TT])
    resp = lambda t: 0.72 + 0.28 * math.sin(t * 2 * math.pi / 2.2)
    curva(MM["led"].node_tree, nodo(MM["led"]), [9.0 * resp(t) for t in TT])
    curva(P["luz_led"].data, "energy", [0.010 * resp(t) for t in TT])
    # brillo del teclado hacia arriba (toca las yemas de los dedos)
    tl = luz("L_teclas", "AREA", (0, -0.075, 0.004), 0, "#dfe9ff", rot=(math.pi, 0, 0), padre=P["raiz"], shape="RECTANGLE", size=0.27, size_y=0.10, sombra=False)
    curva(tl.data, "energy", [0.050 * enc(t) for t in TT])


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


# ================================================================ montaje
t_ini = time.time()
habitacion(); ciudad(); baliza(); zocalo(); poster()
cortina("cortina_i", -1.15, -0.50, 0.0)
cortina("cortina_d", 0.96, 1.40, 2.0)
cama(); mesita(); gato(); polvo()
prop("P_estanteria", (XD - 0.20, 2.42, 0), -math.pi / 2, 0.95)
prop("P_planta", (1.18, 2.95, 0.0), 0.6, 1.5)
prop("P_zapatillas", (1.05, 0.72, 0), 1.9, 1.0)
if len(glob.glob(os.path.join(PANT, "portatil", "f*.jpg"))) > 10 and os.path.exists(os.path.join(PANT, "portatil", f"f{FR('teclado_on'):05d}.jpg")):
    M_pant = pantalla("tp_pant", "portatil", FR("teclado_on"), F1, fuerza=1.25, brillo=0.22)
    curva(M_pant.node_tree, f'nodes["{bsdf(M_pant).name}"].inputs["Emission Strength"].default_value', [1.25 * ss(T["teclado_on"] - 0.01, T["teclado_on"] + 0.10, t) for t in TT])
else:
    M_pant = mat("tp_pant", "#030303", 0.22, emit="#0c3a1f", fuerza=1.0)
P = thinkpad(M_pant)
clava(P["raiz"], m_portatil)
curva(P["tapa"], "rotation_euler", [(-G(apertura(t)), 0, 0) for t in TT])
TECLA_ENTER = (P["teclas"]["enter"][1], P["teclas"]["enter"][2] - 0.006)
EV = prepara_pulsaciones(P["teclas"])
for k_, (o_, x_, y_) in P["teclas"].items():                # cada tecla se hunde cuando la tocan
    es = [e["t"] for e in EV if e["k"] == k_]
    if es:
        curva(o_, "location", [(x_, y_, -0.0013 * max((ss(-0.012, 0.006, t - e) * (1 - ss(0.035, 0.075, t - e)) for e in es if abs(t - e) < 0.2), default=0)) for t in TT])
movil()
MD, MI = monta_mano(1, P["teclas"], EV), monta_mano(-1, P["teclas"], EV)
luces(P)
CAM = monta_camara()
prepara_render(exposicion=float(os.environ.get("EXPO", 0.0)), bloom=0.30, umbral=1.0, dispersion=0.005)
print(f"MONTADO en {time.time() - t_ini:.1f}s", flush=True)



def revisa(frames):
    """REVISA=1: busca manos que atraviesan teclas, tapa o mesita, y tirones de cámara o de muñeca. No renderiza."""
    import numpy as np
    pz = [o for o in S.objects if o.type == "MESH" and o.name.split("_")[0] in ("MD", "MI")]
    co = {}
    for o in pz:
        a_ = np.empty(len(o.data.vertices) * 3); o.data.vertices.foreach_get("co", a_)
        v = a_.reshape(-1, 3)
        if o.name.endswith("_manga"):                         # la manga es larga: puntos intermedios
            lo, hi = v.min(0), v.max(0)
            v = np.array([(x, y, z) for x in (lo[0], hi[0]) for z in (lo[2], hi[2]) for y in np.linspace(lo[1], hi[1], 25)])
        co[o] = np.c_[v, np.ones(len(v))]
    malos = {k: [] for k in ("teclas", "tapa", "mesita", "camara")}
    ant, tir = {}, []
    for f in frames:
        S.frame_set(f); t = f / FPS
        ml, mt = np.array(P["raiz"].matrix_world.inverted()), np.array(P["tapa"].matrix_world.inverted())
        cam = CAM.matrix_world.translation
        for o in pz:
            w = co[o] @ np.array(o.matrix_world).T
            v = w @ ml.T
            d = v[(abs(v[:, 0]) < 0.166) & (v[:, 1] < -0.002) & (v[:, 1] > -0.231) & (v[:, 2] > -0.08)]
            if len(d) and d[:, 2].min() < ZTECLA - 0.0030:
                malos["teclas"].append((f, o.name, round(1000 * (d[:, 2].min() - ZTECLA), 1)))
            v = w @ mt.T
            d = v[(abs(v[:, 0]) < 0.166) & (v[:, 1] < -0.004) & (v[:, 1] > -0.230) & (abs(v[:, 2]) < 0.05)]
            if len(d) and d[:, 2].min() < 0 < d[:, 2].max():
                malos["tapa"].append((f, o.name, round(1000 * d[:, 2].max(), 1)))
            d = w[(w[:, 0] > 0.805) & (w[:, 0] < 1.39) & (w[:, 1] > -0.19) & (w[:, 1] < 0.39)]
            if len(d) and d[:, 2].min() < MESA_Z - 0.004:
                malos["mesita"].append((f, o.name, round(1000 * (d[:, 2].min() - MESA_Z), 1)))
            r = np.linalg.norm(w[:, :3] - np.array(cam), axis=1).min()
            if r < 0.075:
                malos["camara"].append((f, o.name, round(r, 3)))
        for n, o in (("cam", CAM), ("MD", MD["raiz"]), ("MI", MI["raiz"])):
            l, q, _ = o.matrix_world.decompose()
            if n in ant and ant[n][0] == f - 1:
                dv = (l - ant[n][1]).length * 1000
                dq = math.degrees(2 * math.acos(min(1, abs(q.dot(ant[n][2])))))
                tir.append((round(dv, 1), round(dq, 1), n, f))
            ant[n] = (f, l, q)
    for k, v in malos.items():
        pi = {}
        for f, n, d in v:
            pi.setdefault(n, []).append((f, d))
        print(f"REVISA {k}: {len({f for f, _, _ in v})} fotogramas", flush=True)
        for n, q in sorted(pi.items(), key=lambda z: -len(z[1]))[:10]:
            print(f"REVISA    {n}: {len(q)} f, {q[0][0]}-{q[-1][0]}, peor {min(q, key=lambda z: z[1]) if k != 'tapa' else max(q, key=lambda z: z[1])}")
    for n in ("cam", "MD", "MI"):
        print("REVISA rápido", n, "mm:", sorted([x for x in tir if x[2] == n], reverse=True)[:6], "grados:", [(x[1], x[3]) for x in sorted([x for x in tir if x[2] == n], key=lambda x: -x[1])[:6]])


if os.environ.get("REVISA"):
    revisa(lista_frames(range(F0, F1)))
elif os.environ.get("MIDE"):
    pan, mov = P["pantalla"], bpy.data.objects["mov_pantalla"]
    for f in lista_frames(range(F0, F1)):
        S.frame_set(f)
        out = []
        for o in (pan, mov):
            pts = [world_to_camera_view(S, CAM, o.matrix_world @ v.co) for v in o.data.vertices]
            out.append(" ".join(f"({p.x * 1080:.0f},{(1 - p.y) * 1920:.0f})" for p in pts))
        print(f"MIDE f{f} t={f / FPS:.2f} pantalla {out[0]} | móvil {out[1]}", flush=True)
else:
    renderiza("dormitorio", range(F0, F1))
