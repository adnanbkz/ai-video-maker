"""Modela en Blender la escena del reel 3D del Echo Dot (2026-12-24) y la exporta a GLB para Remotion/three.js.

Uso (Blender como módulo de Python, `pip install bpy`):
    python3 tools/reels/blender_echo-dot-3d.py
Salida: public/echodot3d/escena.glb y public/echodot3d/escena.blend (para abrirlo en Blender en el Mac).

Estilo inspirado en la referencia (sala acogedora de noche, escritorio, personaje-caja junto al altavoz), pero todo
cambiado: pared verde azulado, lámpara mostaza, póster de luna, taza, y un personaje propio (Lumi, caja lila con dos
pies y antena) en vez del de la referencia.
Unidades: metros "de juguete". La mesa está en z=0, el Echo en el origen, la cámara mira hacia +Y.
"""
import math
import os

import bpy
import bmesh

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../..")
OUT = os.path.join(ROOT, "public/echodot3d")
os.makedirs(OUT, exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)


def mat(name, color, rough=0.6, metal=0.0, emit=None, emit_strength=0.0, alpha=1.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if emit:
        b.inputs["Emission Color"].default_value = (*emit, 1)
        b.inputs["Emission Strength"].default_value = emit_strength
    if alpha < 1:
        b.inputs["Alpha"].default_value = alpha
    return m


def srgb(h):
    h = h.lstrip("#")
    c = [int(h[i : i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)


def put(obj, name, m=None, parent=None):
    obj.name = name
    if m:
        obj.data.materials.clear()
        obj.data.materials.append(m)
    if parent:
        obj.parent = parent
    return obj


def bevel(obj, w=0.05, seg=4):
    mod = obj.modifiers.new("bevel", "BEVEL")
    mod.width = w
    mod.segments = seg
    mod.limit_method = "NONE"


def smooth(obj):
    for p in obj.data.polygons:
        p.use_smooth = True


def cube(name, size, loc, m, bev=0.0, parent=None, seg=4):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o = bpy.context.object
    o.scale = size
    bpy.ops.object.transform_apply(scale=True)
    if bev:
        bevel(o, bev, seg)
        smooth(o)
    return put(o, name, m, parent)


def cyl(name, r, h, loc, m, verts=64, parent=None, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, location=loc, vertices=verts, rotation=rot)
    o = bpy.context.object
    smooth(o)
    return put(o, name, m, parent)


def sphere(name, r, loc, m, scale=(1, 1, 1), parent=None, seg=32):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc, segments=seg, ring_count=seg // 2)
    o = bpy.context.object
    o.scale = scale
    bpy.ops.object.transform_apply(scale=True)
    smooth(o)
    return put(o, name, m, parent)


def torus(name, R, r, loc, m, parent=None, rot=(0, 0, 0), arc=None):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, location=loc, rotation=rot, major_segments=64, minor_segments=16)
    o = bpy.context.object
    if arc is not None:  # deja solo un arco (ojos felices "^")
        bm = bmesh.new()
        bm.from_mesh(o.data)
        kill = [v for v in bm.verts if v.co.y < arc]  # el toro está en su plano XY local
        bmesh.ops.delete(bm, geom=kill, context="VERTS")
        bm.to_mesh(o.data)
        bm.free()
    smooth(o)
    return put(o, name, m, parent)


def empty(name, loc=(0, 0, 0), parent=None):
    o = bpy.data.objects.new(name, None)
    o.location = loc
    bpy.context.collection.objects.link(o)
    if parent:
        o.parent = parent
    return o


# ---------------- materiales ----------------
M = {
    "pared": mat("pared", srgb("#2F5E5F"), 0.9),
    "zocalo": mat("zocalo", srgb("#16292B"), 0.8),
    "mesa": mat("mesa", srgb("#7A4A30"), 0.35),
    "marco": mat("marco", srgb("#E9E2D6"), 0.5),
    "noche": mat("noche", srgb("#0B1430"), 1.0, emit=srgb("#0E1A3E"), emit_strength=0.6),
    "edif": mat("edif", srgb("#070B18"), 1.0),
    "ventanas": mat("ventanas", srgb("#FFD27A"), 1.0, emit=srgb("#FFC766"), emit_strength=3.0),
    "luna": mat("luna", srgb("#F4EBD0"), 1.0, emit=srgb("#F4EBD0"), emit_strength=2.0),
    "poster": mat("poster", srgb("#2E4F6B"), 0.8),
    "poster_luna": mat("poster_luna", srgb("#F2C14E"), 0.7),
    "poster_monte": mat("poster_monte", srgb("#3E7C6B"), 0.8),
    "lampara_base": mat("lampara_base", srgb("#D9A441"), 0.25),
    "pantalla": mat("pantalla", srgb("#F3E6C8"), 0.8, emit=srgb("#FFD9A0"), emit_strength=1.6),
    "laton": mat("laton", srgb("#B8913E"), 0.3, 0.9),
    "maceta": mat("maceta", srgb("#EDE6DA"), 0.5),
    "tierra": mat("tierra", srgb("#3A2618"), 1.0),
    "hoja": mat("hoja", srgb("#3F8F4E"), 0.55),
    "libro1": mat("libro1", srgb("#B33A3A"), 0.6),
    "libro2": mat("libro2", srgb("#2F6E8E"), 0.6),
    "libro3": mat("libro3", srgb("#E8D9B8"), 0.7),
    "taza": mat("taza", srgb("#3B5BA9"), 0.3),
    "cafe": mat("cafe", srgb("#3B2416"), 0.2),
    # Echo Dot 2 (2016): negro mate, botones arriba, anillo de luz
    "echo_cuerpo": mat("echo_cuerpo", srgb("#2A2A2E"), 0.45),
    "echo_tapa": mat("echo_tapa", srgb("#1D1D20"), 0.35),
    "echo_boton": mat("echo_boton", srgb("#3A3A40"), 0.4),
    "echo_anillo": mat("echo_anillo", srgb("#30C8FF"), 0.3, emit=srgb("#30C8FF"), emit_strength=4.0),
    "echo_base": mat("echo_base", srgb("#151517"), 0.8),
    # Lumi
    "lumi": mat("lumi", srgb("#9C86F2"), 0.55),
    "lumi_oscuro": mat("lumi_oscuro", srgb("#7A63D6"), 0.6),
    "ojo": mat("ojo", srgb("#121212"), 0.25),
    "brillo": mat("brillo", srgb("#FFFFFF"), 0.2, emit=srgb("#FFFFFF"), emit_strength=1.0),
    "mejilla": mat("mejilla", srgb("#FF8FA8"), 0.7),
    "antena_bola": mat("antena_bola", srgb("#FFC94D"), 0.3, emit=srgb("#FFC94D"), emit_strength=1.5),
    # Home Assistant hub y portátil
    "hub": mat("hub", srgb("#1A1C20"), 0.35),
    "led": mat("led", srgb("#42CC7E"), 0.3, emit=srgb("#42CC7E"), emit_strength=5.0),
    "ha_azul": mat("ha_azul", srgb("#18BCF2"), 0.4, emit=srgb("#18BCF2"), emit_strength=1.2),
    "portatil": mat("portatil", srgb("#B9BCC2"), 0.3, 0.8),
    "pantalla_pc": mat("pantalla_pc", srgb("#0D1117"), 0.3),
    "teclas": mat("teclas", srgb("#2C2E33"), 0.6),
}

# ---------------- sala ----------------
sala = empty("sala")
cube("mesa", (16, 12, 0.3), (0, -1.4, -0.15), M["mesa"], 0.02, sala)
cube("pared", (16, 0.2, 10), (0, 4.6, 4.5), M["pared"], 0, sala)
cube("zocalo", (16, 0.25, 0.35), (0, 4.45, 0.17), M["zocalo"], 0.01, sala)

# ventana con ciudad de noche (izquierda arriba)
win = empty("ventana", (-1.7, 4.48, 3.6), sala)
cube("ventana_cielo", (2.6, 0.02, 2.2), (0, 0.06, 0), M["noche"], 0, win)
import random

random.seed(7)
x = -1.25
while x < 1.25:
    w = random.uniform(0.18, 0.36)
    h = random.uniform(0.4, 1.5)
    cube(f"edif_{x:.2f}", (w, 0.02, h), (x + w / 2, 0.04, -1.1 + h / 2), M["edif"], 0, win)
    for _ in range(int(h * 7)):
        cube("luz", (0.03, 0.01, 0.04), (x + random.uniform(0.04, w - 0.04), 0.025, -1.1 + random.uniform(0.08, h - 0.06)), M["ventanas"], 0, win)
    x += w + 0.02
sphere("luna", 0.13, (0.85, 0.03, 0.75), M["luna"], (1, 0.2, 1), win)
for fx, fz, sx, sz in [(0, 1.15, 2.8, 0.12), (0, -1.15, 2.8, 0.12), (-1.36, 0, 0.12, 2.4), (1.36, 0, 0.12, 2.4), (0, 0, 0.06, 2.3), (0, 0.1, 2.7, 0.06)]:
    cube("marco", (sx, 0.12, sz), (fx, -0.02, fz), M["marco"], 0.01, win)

# póster (derecha arriba): luna amarilla sobre montañas
pos = empty("poster", (2.1, 4.48, 3.7), sala)
cube("poster_marco", (1.3, 0.05, 1.7), (0, 0, 0), M["marco"], 0.01, pos)
cube("poster_fondo", (1.14, 0.02, 1.54), (0, -0.03, 0), M["poster"], 0, pos)
cyl("poster_luna", 0.26, 0.02, (0.1, -0.05, 0.25), M["poster_luna"], 48, pos, (math.pi / 2, 0, 0))
bpy.ops.mesh.primitive_cone_add(vertices=3, radius1=0.55, depth=0.02, location=(-0.15, -0.05, -0.45), rotation=(math.pi / 2, 0, 0))
put(bpy.context.object, "poster_monte", M["poster_monte"], pos)

# lámpara (derecha)
lam = empty("lampara", (1.9, 2.1, 0), sala)
sphere("lampara_base", 0.42, (0, 0, 0.42), M["lampara_base"], (1, 1, 1.05), lam)
cyl("lampara_cuello", 0.05, 0.5, (0, 0, 1.05), M["laton"], 24, lam)
bpy.ops.mesh.primitive_cone_add(vertices=64, radius1=0.75, radius2=0.45, depth=0.75, location=(0, 0, 1.55))
o = bpy.context.object
o.data.materials.append(M["pantalla"])
smooth(o)
put(o, "lampara_pantalla", None, lam)

# planta (izquierda)
pl = empty("planta", (-2.3, 2.3, 0), sala)
cyl("maceta", 0.38, 0.6, (0, 0, 0.3), M["maceta"], 48, pl)
cyl("tierra", 0.34, 0.02, (0, 0, 0.59), M["tierra"], 48, pl)
random.seed(3)
for i in range(11):
    a = i / 11 * math.tau
    tilt = random.uniform(0.5, 1.0)
    L = random.uniform(0.8, 1.3)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1, location=(0, 0, 0), segments=16, ring_count=8)
    leaf = bpy.context.object
    leaf.scale = (0.11, 0.025, L / 2)
    bpy.ops.object.transform_apply(scale=True)
    leaf.location = (math.cos(a) * 0.25 * tilt, math.sin(a) * 0.25 * tilt, 0.6 + L / 2 * math.cos(tilt * 0.8))
    leaf.rotation_euler = (math.sin(a) * tilt * -0.9, math.cos(a) * tilt * 0.9, a)
    smooth(leaf)
    put(leaf, f"hoja_{i}", M["hoja"], pl)

# libros (izquierda, detrás) y taza
lb = empty("libros", (-1.1, 2.9, 0), sala)
for i, (mm, w, d, h, rz) in enumerate([("libro1", 1.0, 0.7, 0.16, 0.05), ("libro2", 0.92, 0.66, 0.14, -0.08), ("libro3", 0.86, 0.62, 0.15, 0.12)]):
    z = sum([0.16, 0.14, 0.15][:i]) + h / 2
    b = cube(f"libro_{i}", (w, d, h), (0, 0, z), M[mm], 0.01, lb)
    b.rotation_euler = (0, 0, rz)
tz = empty("taza", (-1.7, 1.2, 0), sala)
cyl("taza_cuerpo", 0.2, 0.42, (0, 0, 0.21), M["taza"], 48, tz)
cyl("taza_cafe", 0.18, 0.01, (0, 0, 0.39), M["cafe"], 48, tz)
torus("taza_asa", 0.12, 0.03, (0.22, 0, 0.22), M["taza"], tz, (math.pi / 2, 0, 0))

# ---------------- Echo Dot 2.ª gen ----------------
echo = empty("echo", (0.55, 0.7, 0))
cyl("echo_cuerpo", 0.5, 0.36, (0, 0, 0.18), M["echo_cuerpo"], 96, echo)
bevel(bpy.context.object, 0.03, 3)
tapa = empty("echo_tapa_grupo", (0, 0, 0.36), echo)  # la tapa se levanta en la animación
cyl("echo_tapa", 0.47, 0.04, (0, 0, 0.02), M["echo_tapa"], 96, tapa)
torus("echo_anillo", 0.475, 0.022, (0, 0, 0.0), M["echo_anillo"], tapa)
for i, (bx, by) in enumerate([(-0.2, 0.0), (0.2, 0.0), (0.0, 0.2), (0.0, -0.2)]):
    cyl(f"echo_boton_{i}", 0.06, 0.02, (bx, by, 0.045), M["echo_boton"], 32, tapa)
cyl("echo_base", 0.46, 0.02, (0, 0, 0.01), M["echo_base"], 96, echo)
# etiqueta de la base (se ve al darle la vuelta): plano mirando hacia abajo, UV 0..1 para la textura del modelo
bpy.ops.mesh.primitive_plane_add(size=0.56, location=(0, 0, -0.002), rotation=(math.pi, 0, 0))
put(bpy.context.object, "echo_etiqueta", mat("echo_etiqueta", srgb("#DDDDDD"), 0.6), echo)

# chip interior (Alexa / Claude): dos cubitos que entran y salen
cube("chip_alexa", (0.22, 0.22, 0.22), (0, 0, 0.2), mat("chip_alexa", srgb("#2C6BFF"), 0.3, emit=srgb("#2C6BFF"), emit_strength=2.0), 0.03, echo)
cube("chip_claude", (0.22, 0.22, 0.22), (0, 0, 0.2), mat("chip_claude", srgb("#FF8A3D"), 0.3, emit=srgb("#FF8A3D"), emit_strength=2.0), 0.03, echo)

# ---------------- Lumi, el personaje ----------------
lumi = empty("lumi", (-0.75, 0.55, 0))
cuerpo = empty("lumi_cuerpo", (0, 0, 0.12), lumi)  # pivote abajo: se aplasta y estira desde los pies
cube("lumi_caja", (0.7, 0.62, 0.62), (0, 0, 0.31), M["lumi"], 0.12, cuerpo, 6)
for s, nm in [(-1, "L"), (1, "R")]:
    sphere(f"lumi_pie{nm}", 0.11, (s * 0.18, 0, -0.04), M["lumi_oscuro"], (1, 1.2, 0.75), lumi)
    brazo = empty(f"lumi_brazo{nm}", (s * 0.36, 0, 0.32), cuerpo)
    sphere(f"lumi_mano{nm}", 0.075, (s * 0.06, 0, -0.04), M["lumi_oscuro"], (1, 1, 1.25), brazo)
# antena
cyl("lumi_antena", 0.012, 0.16, (0.05, 0, 0.7), M["lumi_oscuro"], 12, cuerpo)
sphere("lumi_antena_bola", 0.045, (0.05, 0, 0.8), M["antena_bola"], (1, 1, 1), cuerpo)
# cara (mira a -Y, hacia la cámara)
cara = empty("lumi_cara", (0, -0.315, 0.36), cuerpo)
for s, nm in [(-1, "L"), (1, "R")]:
    ojo = empty(f"lumi_ojo{nm}", (s * 0.14, 0, 0.03), cara)
    sphere(f"lumi_ojo{nm}_negro", 0.06, (0, 0, 0), M["ojo"], (0.8, 0.35, 1.15), ojo)
    sphere(f"lumi_ojo{nm}_brillo", 0.018, (0.015, -0.02, 0.03), M["brillo"], (1, 0.5, 1), ojo)
    torus(f"lumi_feliz{nm}", 0.055, 0.014, (s * 0.14, 0, 0.0), M["ojo"], cara, (math.pi / 2, 0, 0), arc=0.0)
    sphere(f"lumi_mejilla{nm}", 0.05, (s * 0.22, 0.005, -0.06), M["mejilla"], (1, 0.2, 0.6), cara)
torus("lumi_boca_sonrisa", 0.06, 0.013, (0, 0, -0.05), M["ojo"], cara, (-math.pi / 2, 0, 0), arc=0.0)
sphere("lumi_boca_o", 0.04, (0, 0, -0.07), M["ojo"], (0.9, 0.3, 1.1), cara)
torus("lumi_boca_triste", 0.05, 0.012, (0, 0, -0.1), M["ojo"], cara, (math.pi / 2, 0, 0), arc=0.0)

# ---------------- Home Assistant hub ----------------
hub = empty("hub", (1.45, 0.9, 0))
cube("hub_caja", (0.7, 0.5, 0.18), (0, 0, 0.09), M["hub"], 0.03, hub)
cube("hub_led", (0.04, 0.01, 0.025), (0.28, -0.252, 0.1), M["led"], 0, hub)
cube("hub_logo", (0.14, 0.01, 0.1), (-0.18, -0.252, 0.1), M["ha_azul"], 0.01, hub)

# ---------------- portátil (para el desbloqueo con Linux) ----------------
pc = empty("portatil", (0.2, 1.6, 0))
cube("portatil_base", (1.5, 1.0, 0.05), (0, 0, 0.025), M["portatil"], 0.02, pc)
cube("portatil_teclado", (1.3, 0.5, 0.01), (0, 0.05, 0.055), M["teclas"], 0, pc)
tap = empty("portatil_tapa", (0, 0.5, 0.05), pc)
cube("portatil_marco", (1.5, 0.04, 0.95), (0, 0, 0.475), M["portatil"], 0.02, tap)
bpy.ops.mesh.primitive_plane_add(size=1, location=(0, -0.022, 0.48), rotation=(math.pi / 2, 0, 0))
o = bpy.context.object
o.scale = (1.38, 0.82, 1)
bpy.ops.object.transform_apply(scale=True)
put(o, "portatil_pantalla", M["pantalla_pc"], tap)  # UV 0..1: en three.js se le pone la terminal como CanvasTexture
tap.rotation_euler = (math.radians(-12), 0, 0)

bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, "escena.blend"))
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, "escena.glb"), export_format="GLB", export_apply=True, export_lights=False, export_cameras=False)
print("ok", OUT)
