"""Prepara en Blender (módulo bpy, sin ventana) los modelos de Sketchfab del reel FaceStealer.

Uso: python tools/reels/blender_facestealer.py <carpeta con los .glb originales> <salida> [pieza]
Recorta al amigo a medio cuerpo, saca de cada cabeza una careta hueca y aligera las mallas.
"""
import bpy, bmesh, sys, os, math
from mathutils import Vector

SRC, OUT = sys.argv[1], sys.argv[2]
SOLO = sys.argv[3] if len(sys.argv) > 3 else None


def cargar(n):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=os.path.join(SRC, n + ".glb"))
    ms = [o for o in bpy.context.scene.objects if o.type == "MESH" and len(o.data.polygons)]
    for o in ms:
        mw = o.matrix_world.copy()
        o.parent = None
        o.matrix_world = mw
    bpy.ops.object.select_all(action="DESELECT")
    for o in ms:
        o.select_set(True)
    bpy.context.view_layer.objects.active = ms[0]
    bpy.ops.object.make_single_user(object=True, obdata=True)
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    for o in list(bpy.context.scene.objects):
        if o not in ms:
            bpy.data.objects.remove(o)
    return ms


def caja(ms):
    c = [o.matrix_world @ v.co for o in ms for v in o.data.vertices]
    return Vector([min(v[i] for v in c) for i in range(3)]), Vector([max(v[i] for v in c) for i in range(3)])


def corta(o, co, no):
    """quita lo que queda del lado de `no`"""
    bm = bmesh.new()
    bm.from_mesh(o.data)
    bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=co, plane_no=no, clear_outer=True)
    bm.to_mesh(o.data)
    bm.free()


def aligera(ms, total):
    n = sum(len(o.data.polygons) for o in ms)
    if n > total:
        for o in ms:
            m = o.modifiers.new("d", "DECIMATE")
            m.ratio = total / n
            bpy.context.view_layer.objects.active = o
            bpy.ops.object.modifier_apply(modifier="d")


def texturas(maxpx):
    for im in bpy.data.images:
        if im.size[0] > maxpx or im.size[1] > maxpx:
            k = maxpx / max(im.size)
            im.scale(max(1, int(im.size[0] * k)), max(1, int(im.size[1] * k)))


def normaliza(ms, alto):
    lo, hi = caja(ms)
    k = alto / (hi.z - lo.z)
    c = (lo + hi) / 2
    for o in ms:
        for v in o.data.vertices:
            v.co = (v.co - Vector((c.x, c.y, c.z))) * k


def exporta(n):
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, n + ".glb"), export_format="GLB", export_image_format="JPEG", export_jpeg_quality=88, export_animations=False)
    print("OK", n, os.path.getsize(os.path.join(OUT, n + ".glb")) // 1024, "KB", sum(len(o.data.polygons) for o in bpy.context.scene.objects if o.type == "MESH"))


def suelda(ms):
    """los vértices repetidos en las costuras de la textura abrirían grietas al aligerar"""
    for o in ms:
        bm = bmesh.new()
        bm.from_mesh(o.data)
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5 * max(o.dimensions))
        bm.to_mesh(o.data)
        bm.free()
        if o.data.has_custom_normals:
            bpy.context.view_layer.objects.active = o
            bpy.ops.mesh.customdata_custom_splitnormals_clear()
        for p in o.data.polygons:
            p.use_smooth = True


def principal(o):
    """deja solo el trozo conectado más grande"""
    bm = bmesh.new()
    bm.from_mesh(o.data)
    vistos, trozos = set(), []
    for v in bm.verts:
        if v in vistos:
            continue
        pila, isla = [v], []
        vistos.add(v)
        while pila:
            w = pila.pop()
            isla.append(w)
            for e in w.link_edges:
                u = e.other_vert(w)
                if u not in vistos:
                    vistos.add(u)
                    pila.append(u)
        trozos.append(isla)
    trozos.sort(key=len)
    bmesh.ops.delete(bm, geom=[v for t in trozos[:-1] for v in t if len(t) < len(trozos[-1]) * 0.1], context="VERTS")
    bm.to_mesh(o.data)
    bm.free()


def canto(ms):
    """el borde de la careta se dobla hacia atrás para que tenga grosor; el interior se pinta oscuro en three.js"""
    o = max(ms, key=lambda q: len(q.data.polygons))
    m = bpy.data.materials.new("canto")
    m.use_nodes = True
    m.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (0.05, 0.07, 0.08, 1)
    o.data.materials.append(m)
    bm = bmesh.new()
    bm.from_mesh(o.data)
    borde = [e for e in bm.edges if e.is_boundary and max(v.co.y for v in e.verts) > max(v.co.y for v in bm.verts) - 0.28]
    r = bmesh.ops.extrude_edge_only(bm, edges=borde)
    for g in r["geom"]:
        if isinstance(g, bmesh.types.BMVert):
            g.co.y += 0.035
            g.co.x *= 0.97
        if isinstance(g, bmesh.types.BMFace):
            g.material_index = len(o.data.materials) - 1
    bm.to_mesh(o.data)
    bm.free()


def careta(src, dst, mallas, frente, barbilla, frenteAlta, tris, px):
    """media cabeza: solo la cara, con grosor y el interior oscuro. frente/barbilla/frenteAlta en fracción de la caja"""
    ms = cargar(src)
    ms = [o for o in ms if any(o.name.startswith(p) for p in mallas)] if mallas else ms
    for o in list(bpy.context.scene.objects):
        if o not in ms:
            bpy.data.objects.remove(o)
    lo, hi = caja(ms)
    d = hi - lo
    # la caja de la cabeza: del 'barbilla' para arriba
    zc = lo.z + d.z * barbilla
    top = [v.co for o in ms for v in o.data.vertices if v.co.z > zc]
    y0, y1 = min(v.y for v in top), max(v.y for v in top)
    for o in ms:
        corta(o, Vector((0, 0, zc)), Vector((0, 0.35, -1)).normalized())
        corta(o, Vector((0, y0 + (y1 - y0) * frente, 0)), Vector((0, 1, 0)))
        corta(o, Vector((0, 0, lo.z + d.z * frenteAlta)), Vector((0, 0.5, 1)).normalized())
    ms = [o for o in ms if len(o.data.polygons)]
    suelda(ms)
    principal(max(ms, key=lambda q: len(q.data.polygons)))
    aligera(ms, tris)
    texturas(px)
    normaliza(ms, 1.0)
    canto(ms)
    exporta(dst)


def amigo():
    ms = cargar("vest")
    lo, hi = caja(ms)
    for o in ms:
        corta(o, Vector((0, 0, lo.z + (hi.z - lo.z) * 0.56)), Vector((0, 0, -1)))
    ms = [o for o in ms if len(o.data.polygons)]
    suelda(ms)
    aligera(ms, 70000)
    texturas(2048)
    normaliza(ms, 1.0)
    exporta("amigo")


def simple(n, dst, tris, px, alto=1.0):
    ms = cargar(n)
    aligera(ms, tris)
    texturas(px)
    normaliza(ms, alto)
    exporta(dst)


P = {
    "amigo": amigo,
    "cara1": lambda: careta("vest", "cara1", None, 0.5, 0.865, 0.985, 22000, 2048),
    "cara2": lambda: careta("woman", "cara2", ["Head", "Eye_", "Eyelashes"], 0.5, 0.36, 0.93, 22000, 1024),
    "cara3": lambda: careta("bald", "cara3", None, 0.5, 0.3, 0.95, 16000, 1024),
    "mini1": lambda: careta("vest", "mini1", None, 0.5, 0.865, 0.985, 4000, 256),
    "mini2": lambda: careta("woman", "mini2", ["Head"], 0.5, 0.36, 0.93, 900, 256),
    "mini3": lambda: careta("bald", "mini3", None, 0.5, 0.3, 0.95, 900, 256),
    "sudadera": lambda: simple("hoodie", "sudadera", 60000, 1024),
    "caballo": lambda: simple("horse", "caballo", 40000, 1024),
    "webcam": lambda: simple("webcam", "webcam", 50000, 1024),
    "moneda": lambda: simple("coin", "moneda", 3000, 512),
    "mesa": lambda: simple("desk", "mesa", 20000, 1024),
    "ciudad": lambda: simple("city", "ciudad", 9000, 1024),
}
for k, f in P.items():
    if SOLO in (None, k):
        f()
