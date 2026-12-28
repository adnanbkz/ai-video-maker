"""Prepara en Blender los modelos de Sketchfab del reel "Si ChatGPT fuera humano un día" (2026-12-28) y los exporta a GLB.

Uso (Blender como módulo, `pip install bpy`): python3 tools/reels/blender_humano.py <carpeta de descargas>
Entrada: <carpeta>/<nombre>/scene.glb (ids y autores en guiones/2026-12-28_chatgpt-humano-un-dia.md). Salida: public/humano/*.glb
Unidades: 1 = la altura del robot. Todo queda apoyado en el suelo, centrado y mirando al frente (+Z en three.js).
"""
import math, os, sys

import bpy
from mathutils import Matrix, Vector

DL = sys.argv[1]
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../public/humano")
os.makedirs(OUT, exist_ok=True)


def fresh():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def load(n):
    bpy.ops.object.select_all(action="DESELECT")
    bpy.ops.import_scene.gltf(filepath=f"{DL}/{n}/scene.glb")
    new = list(bpy.context.selected_objects)
    ms = [o for o in new if o.type == "MESH" and len(o.data.polygons)]
    for o in ms:  # transformaciones a la malla y fuera los vacíos
        mw = o.matrix_world.copy()
        o.parent = None
        o.data = o.data.copy()
        o.data.transform(mw)
        o.matrix_world = Matrix()
    for o in new:
        if o not in ms:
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
    for im in bpy.data.images:  # nada necesita más de 1K
        if im.size[0] > 1024:
            im.scale(1024, max(1, round(1024 * im.size[1] / im.size[0])))
    bpy.ops.export_scene.gltf(filepath=f"{OUT}/{name}.glb", use_selection=True, export_format="GLB", export_image_format="AUTO", export_jpeg_quality=88, export_animations=False)
    for o in objs:
        lo, hi = bounds([o])
        print(name, o.name, len(o.data.polygons), [round(x, 2) for x in (*lo, *hi)], [m.name for m in o.data.materials], flush=True)


# ---------- robot: cuerpo, cabeza y brazos sueltos ----------
def bot():
    fresh()
    ms = load("bot")
    norm(ms, 1.0, 2)
    parts = {"cuerpo": [], "cabeza": [], "brazoI": [], "brazoD": []}
    for o in ms:
        bpy.ops.object.select_all(action="DESELECT")
        o.select_set(True)
        bpy.context.view_layer.objects.active = o
        bpy.ops.mesh.separate(type="LOOSE")
        for q in list(bpy.context.selected_objects):
            lo, hi = bounds([q])
            c = (lo + hi) / 2
            arm = abs(c.x) > 0.14 and 0.12 < c.z < 0.5 and lo.z > 0.1
            parts[("brazoD" if c.x < 0 else "brazoI") if arm else ("cabeza" if c.z > 0.5 else "cuerpo")].append(q)
    objs = []
    for k, v in parts.items():
        o = join(v, k)
        lo, hi = bounds([o])
        piv = {"cuerpo": Vector((0, 0, 0)), "cabeza": Vector((0, 0, lo.z + 0.02))}.get(k, Vector(((lo.x + hi.x) / 2 * 0.8, (lo.y + hi.y) / 2, hi.z - 0.05)))
        o.data.transform(Matrix.Translation(-piv))
        o.location = piv
        objs.append(o)
    save("bot", objs)


def simple(n, size, axis, faces=None, rot=None):
    fresh()
    ms = load(n)
    norm(ms, size, axis, rot)
    o = join(ms, n)
    if faces:
        decimate(o, faces)
    save(n, [o])


# ---------- arces: dos árboles, corteza simplificada y hojas aparte (para teñirlas) ----------
def arboles():
    for name, cor, hoj in (("arce1", ["Object_4"], ["Object_6"]), ("arce2", ["Object_8"], ["Object_10"])):
        fresh()
        ms = load("arbol")
        keep = [o for o in ms if o.name in cor + hoj]
        for o in ms:
            if o not in keep:
                bpy.data.objects.remove(o)
        norm(keep, 4.6, 2)
        a = join([o for o in keep if o.name in cor], "corteza")
        b = join([o for o in bpy.data.objects if o.name in hoj], "hojas")
        decimate(a, 6000)
        save(name, [a, b])


def espejo():
    fresh()
    ms = load("espejo")
    norm(ms, 1.62, 2)
    print([(o.name, o.data.materials[0].name, [tuple(round(x, 2) for x in q) for q in bounds([o])]) for o in ms])
    save("espejo", ms)


def globo():
    fresh()
    ms = load("globo")
    norm(ms, 1.35, 2)
    for o in ms:
        o.name = "bola" if "Globe_Globe" in o.name else ("pie1" if "part-1" in o.name else "pie2")
    save("globo", ms)


def palanca():
    fresh()
    ms = load("palanca")
    norm(ms, 1.5, 2)
    o = ms[0]
    bpy.context.view_layer.objects.active = o
    o.select_set(True)
    bpy.ops.mesh.separate(type="LOOSE")
    ps = list(bpy.context.selected_objects)
    mango = [q for q in ps if bounds([q])[1].z > 1.2]
    m = join(mango, "mango")
    piv = Vector((0, 0.18, 0.6))  # eje de giro
    m.data.transform(Matrix.Translation(-piv))
    m.location = piv
    save("palanca", [m, join([q for q in ps if q not in mango], "base")])


# ---------- móvil del proyecto (iphone18promax.glb), de pie y ligero ----------
def movil():
    fresh()
    os.makedirs(f"{DL}/movil", exist_ok=True)
    if not os.path.exists(f"{DL}/movil/scene.glb"):
        os.rename(f"{DL}/iphone18promax.glb", f"{DL}/movil/scene.glb")
    ms = load("movil")
    norm(ms, 2.7, 2)
    for o in ms:
        if "Screen" in o.data.materials[0].name:
            print("PANTALLA", [tuple(round(x, 3) for x in q) for q in bounds([o])])
    o = join(ms, "movil")
    save("movil", [o])


for f in sys.argv[2:] or []:
    globals()[f]()
if len(sys.argv) > 2:
    sys.exit()
bot()
simple("banco", 2.0, 0)
simple("farol", 3.3, 2)
simple("maleta", 0.95, 0)
arboles()
espejo()
globo()
palanca()
movil()
