"""Prepara en Blender los modelos de Sketchfab del reel "La boda de las IA" (2026-12-28) y los exporta a GLB.

Uso (Blender como módulo, `pip install bpy`): python3 tools/reels/blender_bodaia.py <carpeta de descargas>
Entrada: <carpeta>/<nombre>/scene.glb (ids y autores en guiones/2026-12-28_boda-ia.md). Salida: public/bodaia/*.glb
Unidades: 1 = la altura de un robot. Todo queda apoyado en el suelo, centrado y mirando al frente (+Z en three.js).
"""
import math, os, random, sys

import bpy
from mathutils import Matrix, Vector

DL = sys.argv[1]
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../public/bodaia")
os.makedirs(OUT, exist_ok=True)


def load(n):
    bpy.ops.object.select_all(action="DESELECT")
    bpy.ops.import_scene.gltf(filepath=f"{DL}/{n}/scene.glb")
    new = list(bpy.context.selected_objects)
    ms = [o for o in new if o.type == "MESH"]
    for o in ms:  # transformaciones a la malla y fuera los vacíos
        mw = o.matrix_world.copy()
        o.parent = None
        o.data = o.data.copy()
        o.data.transform(mw)
        o.matrix_world = Matrix()
    for o in new:
        if o.type != "MESH":
            bpy.data.objects.remove(o)
    return ms


def bounds(ms):
    p = [v.co for o in ms for v in o.data.vertices]
    return Vector([min(q[i] for q in p) for i in range(3)]), Vector([max(q[i] for q in p) for i in range(3)])


def norm(ms, size, axis, rot=None, floor=True):
    if rot is not None:
        for o in ms:
            o.data.transform(rot)
    lo, hi = bounds(ms)
    k = size / (hi - lo)[axis]
    c = (lo + hi) / 2
    if floor:
        c.z = lo.z
    for o in ms:
        o.data.transform(Matrix.Scale(k, 4) @ Matrix.Translation(-c))


def join(ms, name):
    bpy.ops.object.select_all(action="DESELECT")
    for o in ms:
        o.select_set(True)
    bpy.context.view_layer.objects.active = ms[0]
    if len(ms) > 1:
        bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active
    o.name = o.data.name = name
    return o


def decimate(o, faces):
    n = len(o.data.polygons)
    if n > faces:
        bpy.context.view_layer.objects.active = o
        m = o.modifiers.new("d", "DECIMATE")
        m.ratio = faces / n
        bpy.ops.object.modifier_apply(modifier="d")


def save(name, objs):
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=f"{OUT}/{name}.glb", use_selection=True, export_format="GLB", export_image_format="JPEG", export_jpeg_quality=90, export_animations=False)
    print(name, sum(len(o.data.polygons) for o in objs), [tuple(round(x, 2) for x in o.dimensions) for o in objs][:6])


def fresh():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def mat(name, col, rough=0.5, metal=0.0, alpha=1.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*col, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if alpha < 1:
        b.inputs["Alpha"].default_value = alpha
        m.surface_render_method = "BLENDED"
    return m


# ---------- robot: cuerpo, cabeza y brazos sueltos ----------
for name, faces in (("bot", 5200), ("botalta", 99999)):
    fresh()
    ms = load("bot")
    norm(ms, 1.0, 2)
    parts = {"cuerpo": [], "cabeza": [], "brazoI": [], "brazoD": []}
    lo_arm = []
    for o in ms:
        bpy.ops.object.select_all(action="DESELECT")
        o.select_set(True)
        bpy.context.view_layer.objects.active = o
        bpy.ops.mesh.separate(type="LOOSE")
        for q in list(bpy.context.selected_objects):
            lo, hi = bounds([q])
            c = (lo + hi) / 2
            arm = abs(c.x) > 0.14 and 0.12 < c.z < 0.5 and lo.z > 0.1
            k = ("brazoD" if c.x < 0 else "brazoI") if arm else ("cabeza" if c.z > 0.5 else "cuerpo")
            parts[k].append(q)
    objs = []
    tot = sum(len(q.data.polygons) for v in parts.values() for q in v)
    for k, v in parts.items():
        o = join(v, k)
        decimate(o, int(faces * len(o.data.polygons) / tot))
        lo, hi = bounds([o])
        piv = {"cuerpo": Vector((0, 0, 0)), "cabeza": Vector((0, 0, lo.z + 0.02))}.get(k, Vector(((lo.x + hi.x) / 2 * 0.8, (lo.y + hi.y) / 2, hi.z - 0.05)))
        o.data.transform(Matrix.Translation(-piv))
        o.location = piv
        print(name, k, [round(x, 3) for x in (*lo, *hi)], "pivote", [round(x, 3) for x in piv])
        objs.append(o)
    save(name, objs)

# ---------- velo de novia: casquete que cae por detrás, con pliegues ----------
fresh()
N, H = 48, 26
vs, fs = [], []
for j in range(H + 1):
    v = j / H
    for i in range(N + 1):
        a = math.pi * (0.02 + 0.96 * i / N)  # solo por detrás y los lados
        if v < 0.4:
            th = v / 0.4 * math.pi / 2
            r, z = 0.325 * math.sin(th), 0.62 + 0.325 * math.cos(th)
        else:
            u = (v - 0.4) / 0.6
            r, z = 0.325 + 0.2 * u ** 1.4, 0.62 - 0.6 * u
        fold = 1 + 0.07 * max(0, v - 0.3) * math.sin(a * 19 + 2 * v)
        vs.append((r * fold * math.cos(a), r * fold * math.sin(a), z))
for j in range(H):
    for i in range(N):
        q = j * (N + 1) + i
        fs.append((q, q + 1, q + N + 2, q + N + 1))
me = bpy.data.meshes.new("velo")
me.from_pydata(vs, [], fs)
me.shade_smooth()
velo = bpy.data.objects.new("velo", me)
bpy.context.scene.collection.objects.link(velo)
me.materials.append(mat("tul", (0.95, 0.95, 1.0), 0.8, 0, 0.62))
save("velo", [velo])

# ---------- arco con rosas repartidas ----------
fresh()
arco = join(load("arco"), "arco")
norm([arco], 2.15, 2)
arco.data.transform(Matrix.Scale(1.18, 4, (1, 0, 0)))
rosa = join(load("rosa"), "rosa")
norm([rosa], 0.55, 2, floor=False)
decimate(rosa, 1500)
rnd = random.Random(4)
lo, hi = bounds([arco])
R = (hi.x - lo.x) / 2
top = hi.z - R
flores = []
n = 34
for i in range(n):
    s = i / (n - 1)
    L = 2 * top + math.pi * R
    d = s * L
    if d < top:
        p = Vector((-R, 0, d))
    elif d > top + math.pi * R:
        p = Vector((R, 0, L - d))
    else:
        a = math.pi - (d - top) / R
        p = Vector((R * math.cos(a), 0, top + R * math.sin(a)))
    o = rosa.copy()
    o.data = rosa.data.copy()
    k = rnd.uniform(0.75, 1.15)
    o.data.transform(Matrix.Translation(p + Vector((rnd.uniform(-0.05, 0.05), rnd.uniform(-0.16, 0.05), 0))) @ Matrix.Rotation(rnd.uniform(-0.5, 0.5), 4, "Y") @ Matrix.Rotation(rnd.uniform(-0.6, 0.9), 4, "X") @ Matrix.Rotation(rnd.uniform(0, 6.28), 4, "Z") @ Matrix.Scale(k, 4))
    bpy.context.scene.collection.objects.link(o)
    flores.append(o)
bpy.data.objects.remove(rosa)
save("arco", [arco, join(flores, "flores")])

# ---------- chip (plataforma, 5,4 de lado) con la placa de verdad debajo ----------
fresh()
chip = load("chip")
norm(chip, 5.4, 0, Matrix.Rotation(math.pi / 2, 4, "X"))
lo, hi = bounds(chip)
print("chip", lo, hi)
save("chip", [join(chip, "chip")])
fresh()
pl = load("placa")
norm(pl, 17, 0)
save("placa", [join(pl, "placa")])

# ---------- atrezo ----------
def simple(n, size, axis, faces=None, drop=(), rot=None, out=None, floor=True):
    fresh()
    ms = load(n)
    for o in list(ms):
        if any(o.name.startswith(d) for d in drop):
            ms.remove(o)
            bpy.data.objects.remove(o)
    norm(ms, size, axis, rot, floor)
    o = join(ms, out or n)
    if faces:
        decimate(o, faces)
    save(out or n, [o])


simple("chistera", 0.36, 1)
simple("casco", 0.66, 0)
simple("farol", 0.62, 2)
simple("loto", 1.5, 0)
simple("tarta", 1.05, 2, 9000)
simple("piano", 1.25, 0)
simple("carrito", 0.8, 2, None, ("Object_2",))
simple("gazebo", 4.6, 2, 42000)
simple("banco", 1.3, 0, None, ("cover", "scarf", "group1"))
simple("rj45", 3.0, 0, floor=False)
simple("grulla", 1.7, 0)
fresh()
an = load("anillo")
norm(an, 0.42, 2)
save("anillo", an)
fresh()
ca = [o for o in load("cartas") if "Paper" not in o.name]
norm(ca, 0.42, 0, None, False)
save("carta", [join(ca, "carta")])
fresh()
pc = load("pc")
norm(pc, 4.75, 0)
lo, hi = bounds(pc)
for o in pc:
    a, b = bounds([o])
    print("pc", o.name, [round(x, 2) for x in (*a, *b)])
save("pc", pc)

# ---------- monitor solo, girado para que la pantalla mire al frente ----------
fresh()
pc = load("pc")
for o in list(pc):
    if o.name not in ("defaultMaterial.002", "defaultMaterial.003", "defaultMaterial.004"):
        pc.remove(o)
        bpy.data.objects.remove(o)
scr = max((o for o in pc if o.name == "defaultMaterial.004"), key=lambda o: len(o.data.polygons))
f = max((p for p in scr.data.polygons if p.normal.y < -0.5), key=lambda p: p.area)
nv = f.normal
yaw = math.atan2(nv.x, -nv.y)
for o in pc:
    o.data.transform(Matrix.Rotation(-yaw, 4, "Z"))
norm(pc, 4.5, 0)
f = max((p for p in scr.data.polygons if p.normal.y < -0.5), key=lambda p: p.area)
print("PANTALLA", [tuple(round(x, 3) for x in scr.data.vertices[i].co) for i in f.vertices], tuple(f.normal), "area", f.area)
big = sorted((p for p in scr.data.polygons if p.normal.y < -0.5), key=lambda p: -p.area)[:4]
for p in big:
    c = [scr.data.vertices[i].co for i in p.vertices]
    print("  cara", round(p.area, 2), [round(min(v[i] for v in c), 2) for i in range(3)], [round(max(v[i] for v in c), 2) for i in range(3)])
save("monitor", pc)
