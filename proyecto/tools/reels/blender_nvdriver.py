"""Modela en Blender las piezas del reel speedy "nvdriver" (2026-12-25) y las exporta a GLB para Remotion/three.js.

Uso (Blender como módulo de Python, `pip install bpy`):
    python3 tools/reels/blender_nvdriver.py
Salida: public/nvdriver/piezas.glb y public/nvdriver/piezas.blend (para abrirlo en Blender en el Mac).

Cada pieza es un vacío raíz con nombre (GPU, CAJA, CANDADO, MONITOR, TORRE) y todas están en el origen: three.js las
clona por nombre. La gráfica está montada de pie (largo en X, alto en Z) y sus capas se separan en Y para la vista
explotada: carcasa, ventiladores, aletas, placa, chip, memorias y placa trasera son nodos sueltos.
Gráfica genérica, sin marcas reales.
"""
import math
import os

import bpy

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../..")
OUT = os.path.join(ROOT, "public/nvdriver")
os.makedirs(OUT, exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)


def srgb(h):
    h = h.lstrip("#")
    c = [int(h[i : i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)


def mat(name, hexcol, rough=0.5, metal=0.0, emit=None, strength=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*srgb(hexcol), 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if emit:
        b.inputs["Emission Color"].default_value = (*srgb(emit), 1)
        b.inputs["Emission Strength"].default_value = strength
    return m


M = {
    "carcasa": mat("carcasa", "#2A3036", 0.38, 0.75),
    "carcasa_osc": mat("carcasa_osc", "#15191D", 0.45, 0.4),
    "aleta": mat("aleta", "#A9B2BA", 0.3, 0.85),
    "cobre": mat("cobre", "#B86B3E", 0.3, 0.9),
    "pcb": mat("pcb", "#13201C", 0.55, 0.1),
    "oro": mat("oro", "#D4A94A", 0.3, 0.95),
    "chip": mat("chip", "#1B1E22", 0.35, 0.3),
    "die": mat("die", "#6E7884", 0.2, 0.9),
    "memoria": mat("memoria", "#0E1012", 0.4, 0.2),
    "trasera": mat("trasera", "#3A4148", 0.32, 0.8),
    "aspa": mat("aspa", "#101315", 0.5, 0.0),
    "buje": mat("buje", "#22272C", 0.35, 0.6),
    "led": mat("led", "#3FD0C9", 0.4, 0.0, "#3FD0C9", 6.0),
    "chapa": mat("chapa", "#8E979F", 0.28, 0.9),
    "caja": mat("caja", "#0D1013", 0.42, 0.2),
    "caja_borde": mat("caja_borde", "#2B3238", 0.35, 0.7),
    "candado": mat("candado", "#C8352E", 0.35, 0.3),
    "arco": mat("arco", "#C9CFD4", 0.22, 0.95),
    "pantalla": mat("pantalla", "#05080A", 0.15, 0.0),
    "plastico": mat("plastico", "#1A1F24", 0.4, 0.1),
}


def root(name):
    e = bpy.data.objects.new(name, None)
    bpy.context.scene.collection.objects.link(e)
    return e


def put(o, name, m, parent):
    o.name = name
    if o.data is not None and m is not None:
        o.data.materials.clear()
        o.data.materials.append(m)
    o.parent = parent
    return o


def bevel(o, w=0.02, seg=3):
    mod = o.modifiers.new("bevel", "BEVEL")
    mod.width = w
    mod.segments = seg
    mod.limit_method = "ANGLE"
    for p in o.data.polygons:
        p.use_smooth = True
    o.data.shade_auto_smooth() if hasattr(o.data, "shade_auto_smooth") else None


def cube(name, size, loc, m, parent, bev=0.0, seg=3):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o = bpy.context.object
    o.scale = size
    bpy.ops.object.transform_apply(scale=True)
    if bev:
        bevel(o, bev, seg)
    return put(o, name, m, parent)


def cyl(name, r, h, loc, m, parent, verts=48, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, location=loc, vertices=verts, rotation=rot)
    o = bpy.context.object
    for p in o.data.polygons:
        p.use_smooth = True
    return put(o, name, m, parent)


def apply_mods(o):
    bpy.context.view_layer.objects.active = o
    for mod in list(o.modifiers):
        bpy.ops.object.modifier_apply(modifier=mod.name)


def boolean_cut(target, cutter):
    mod = target.modifiers.new("cut", "BOOLEAN")
    mod.operation = "DIFFERENCE"
    mod.object = cutter
    apply_mods(target)
    bpy.data.objects.remove(cutter, do_unlink=True)


def join(objs, name, parent):
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.join()
    o = bpy.context.object
    o.name = name
    o.parent = parent
    return o


# ---------------- GPU ----------------
L, H = 2.6, 1.05  # largo (X) y alto (Z) de la placa
gpu = root("GPU")
X90 = (math.pi / 2, 0, 0)

# placa trasera (más atrás, +Y)
bp = cube("trasera", (L, 0.03, H), (0, 0.09, 0), M["trasera"], gpu, 0.012)
# placa base de la tarjeta (PCB) + contactos dorados abajo
pcb = cube("pcb", (L - 0.05, 0.035, H - 0.04), (0, 0.04, 0), M["pcb"], gpu)
fingers = []
for i in range(34):
    fingers.append(cube(f"f{i}", (0.022, 0.006, 0.09), (-0.55 + i * 0.034, 0.02, -H / 2 - 0.02), M["oro"], gpu))
join(fingers, "contactos", gpu)
# chip: encapsulado + die
cube("chip", (0.46, 0.03, 0.46), (0.0, 0.005, 0.02), M["chip"], gpu, 0.006)
cube("die", (0.24, 0.02, 0.24), (0.0, -0.016, 0.02), M["die"], gpu, 0.004)
mems = []
for (x, z) in [(-0.42, 0.3), (-0.42, 0.02), (-0.42, -0.26), (0.42, 0.3), (0.42, 0.02), (0.42, -0.26),
               (-0.14, 0.4), (0.14, 0.4), (-0.14, -0.36), (0.14, -0.36)]:
    mems.append(cube("m", (0.16, 0.02, 0.11), (x, 0.012, z), M["memoria"], gpu, 0.003))
join(mems, "memorias", gpu)
# condensadores / fases a la derecha
caps = []
for i in range(6):
    for j in range(2):
        caps.append(cyl("c", 0.03, 0.06, (0.82 + i * 0.07, -0.01, 0.25 - j * 0.12), M["chapa"], gpu, 16, X90))
join(caps, "fases", gpu)
# heatpipes de cobre + aletas (nodo "aletas")
fins = []
for i in range(46):
    x = -1.18 + i * 0.052
    fins.append(cube("a", (0.012, 0.15, H - 0.16), (x, -0.13, 0), M["aleta"], gpu))
aletas = join(fins, "aletas", gpu)
pipes = []
for k, z in enumerate([-0.24, -0.08, 0.08, 0.24]):
    pipes.append(cyl("p", 0.028, L - 0.25, (0, -0.06, z), M["cobre"], gpu, 20, (0, math.pi / 2, 0)))
join(pipes, "heatpipes", gpu)

# carcasa delantera con dos huecos para ventiladores
sh = cube("carcasa", (L + 0.08, 0.1, H + 0.06), (0, -0.27, 0), M["carcasa"], gpu, 0.03, 4)
apply_mods(sh)
FAN_X = (-0.62, 0.62)
FAN_R = 0.43
for fx in FAN_X:
    bpy.ops.mesh.primitive_cylinder_add(radius=FAN_R + 0.02, depth=0.4, location=(fx, -0.27, 0), rotation=X90,
                                        vertices=96)
    boolean_cut(sh, bpy.context.object)
for p in sh.data.polygons:
    p.use_smooth = True
# aros alrededor de los huecos y marco oscuro
for i, fx in enumerate(FAN_X):
    bpy.ops.mesh.primitive_torus_add(major_radius=FAN_R + 0.03, minor_radius=0.018, location=(fx, -0.325, 0),
                                     rotation=X90, major_segments=96, minor_segments=12)
    o = bpy.context.object
    for p in o.data.polygons:
        p.use_smooth = True
    put(o, f"aro_{i}", M["carcasa_osc"], gpu)
# tira de luz (acento) en el canto superior
cube("led", (L - 0.3, 0.02, 0.018), (0, -0.30, H / 2 + 0.03), M["led"], gpu)
# chapa del soporte (bracket) a la izquierda
br = cube("soporte", (0.03, 0.42, H + 0.22), (-L / 2 - 0.05, -0.12, 0.08), M["chapa"], gpu, 0.006)
slots = []
for k in range(5):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(-L / 2 - 0.05, -0.2, 0.42 - k * 0.12))
    c = bpy.context.object
    c.scale = (0.1, 0.12, 0.05)
    bpy.ops.object.transform_apply(scale=True)
    boolean_cut(br, c)

# ventiladores (cada uno un nodo, el eje de giro es su Y local)
for i, fx in enumerate(FAN_X):
    fan = root(f"ventilador_{i}")
    fan.parent = gpu
    fan.location = (fx, -0.27, 0)
    hub = cyl("buje", 0.12, 0.07, (0, -0.01, 0), M["buje"], fan, 48, X90)
    blades = []
    for b in range(9):
        bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, 0))
        bl = bpy.context.object
        bl.scale = (0.28, 0.012, 0.11)
        bpy.ops.object.transform_apply(scale=True)
        bl.location = (0.24, 0, 0)
        bpy.ops.object.transform_apply(location=True)
        bl.rotation_euler = (0.38, 0, 0)  # inclinación del aspa
        bpy.ops.object.transform_apply(rotation=True)
        bl.rotation_euler = (0, b * 2 * math.pi / 9, 0)
        bpy.ops.object.transform_apply(rotation=True)
        bevel(bl, 0.01, 2)
        apply_mods(bl)
        blades.append(bl)
    a = join(blades, f"aspas_{i}", fan)
    a.data.materials.clear()
    a.data.materials.append(M["aspa"])
    hub.name = f"buje_{i}"

# ---------------- CAJA (el driver cerrado) ----------------
caja = root("CAJA")
cube("caja_cuerpo", (1.0, 1.0, 0.72), (0, 0, 0.36), M["caja"], caja, 0.05, 4)
cube("caja_banda", (1.02, 1.02, 0.05), (0, 0, 0.62), M["caja_borde"], caja, 0.02)
tapa = root("caja_tapa")
tapa.parent = caja
tapa.location = (0, 0.5, 0.72)  # bisagra en el canto de atrás
cube("tapa", (1.04, 1.04, 0.14), (0, -0.5, 0.07), M["caja"], tapa, 0.05, 4)
cube("tapa_banda", (1.06, 1.06, 0.035), (0, -0.5, 0.02), M["caja_borde"], tapa, 0.012)
# cierre delantero
cube("cierre", (0.18, 0.05, 0.16), (0, -0.52, 0.66), M["caja_borde"], caja, 0.015)

# ---------------- CANDADO ----------------
cand = root("CANDADO")
cube("candado_cuerpo", (0.5, 0.2, 0.42), (0, 0, 0.21), M["candado"], cand, 0.06, 5)
cyl("bombin", 0.055, 0.03, (0, -0.105, 0.2), M["arco"], cand, 32, X90)
arco = root("candado_arco")
arco.parent = cand
arco.location = (0, 0, 0.42)
bpy.ops.mesh.primitive_torus_add(major_radius=0.16, minor_radius=0.04, location=(0, 0, 0.12), rotation=X90,
                                 major_segments=64, minor_segments=16)
t = bpy.context.object
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, -0.1))
cut = bpy.context.object
cut.scale = (1, 1, 0.4)
bpy.ops.object.transform_apply(scale=True)
boolean_cut(t, cut)
legs = [t]
for x in (-0.16, 0.16):
    legs.append(cyl("pata", 0.04, 0.14, (x, 0, 0.05), M["arco"], arco, 24))
a = join(legs, "arco", arco)
for p in a.data.polygons:
    p.use_smooth = True
a.data.materials.clear()
a.data.materials.append(M["arco"])

# ---------------- MONITOR ----------------
mon = root("MONITOR")
cube("marco", (1.9, 0.07, 1.12), (0, 0, 1.0), M["plastico"], mon, 0.03)
cube("monitor_pantalla", (1.82, 0.01, 1.04), (0, -0.04, 1.0), M["pantalla"], mon)
cube("cuello", (0.12, 0.06, 0.5), (0, 0.06, 0.3), M["chapa"], mon, 0.02)
cube("pie", (0.7, 0.36, 0.04), (0, 0.04, 0.02), M["chapa"], mon, 0.02)

# ---------------- TORRE (PC de pruebas) ----------------
tor = root("TORRE")
cube("torre_caja", (0.6, 1.25, 1.3), (0, 0, 0.65), M["plastico"], tor, 0.03)
cube("torre_cristal", (0.01, 1.1, 1.12), (-0.305, 0, 0.67), M["pantalla"], tor)
cube("torre_led", (0.012, 0.02, 1.1), (-0.31, -0.6, 0.67), M["led"], tor)
for k, z in enumerate([0.25, 0.65, 1.05]):
    cyl(f"torre_vent_{k}", 0.16, 0.02, (-0.29, 0.5, z), M["aspa"], tor, 32, (0, math.pi / 2, 0))

# ---------------- exportar ----------------
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, "piezas.blend"))
for o in bpy.data.objects:
    o.select_set(True)
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, "piezas.glb"), export_format="GLB", export_apply=True,
                          use_selection=False, export_yup=True)
print("OK", OUT)
