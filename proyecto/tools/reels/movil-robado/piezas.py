"""Ayudas de geometría, curvas y manos de movil-robado (copiadas de factura-aws/piezas.py y escena_dormitorio.py, sin su historia)."""
from comun import *
from comun import _J
import bmesh

G = math.radians
V3 = Vector
FFIN = _J["frames"] - 1
FOCAL = 960 / math.tan(G(31))                      # píxeles (1080×1920, fov vertical 62)


def _clavados():
    """Fotogramas en los que se clava la animación: todos, o solo los vecinos de los pedidos si son pocos (fotos de prueba: monta en segundos)."""
    fs = lista_frames(range(0, FFIN + 1))
    if len(fs) > 12:
        return list(range(0, FFIN + 1))
    return sorted({g for f in fs for g in (f - 1, f, f + 1, f + 2) if g >= 0})


FF = _clavados()
TT = [f / FPS for f in FF]
rotar = lambda a, eje: Matrix.Rotation(G(a), 4, eje)
mover = lambda *v: Matrix.Translation(v)


# ---------------------------------------------------------------- curvas
def _fc(idb, path, i=None):
    ad = idb.animation_data or idb.animation_data_create()
    if not ad.action:
        ad.action = bpy.data.actions.new("a_" + idb.name)
    return ad.action.fcurve_ensure_for_datablock(idb, path) if i is None else ad.action.fcurve_ensure_for_datablock(idb, path, index=i)


def curva(idb, path, valores):
    """Un valor (o tupla) por cada segundo de TT, lineal. Toda la toma es continua: no hay cortes."""
    n = len(valores)
    dim = len(valores[0]) if hasattr(valores[0], "__len__") else 0
    for i in range(max(1, dim)):
        fc = _fc(idb, path, i if dim else None)
        fc.keyframe_points.add(n)
        co = [0.0] * (2 * n)
        for k, v in enumerate(valores):
            co[2 * k], co[2 * k + 1] = FF[k], (v[i] if dim else v)
        fc.keyframe_points.foreach_set("co", co)
        fc.keyframe_points.foreach_set("interpolation", [1] * n)
        fc.update()


def escalones(idb, path, claves):
    """claves = [(segundo, valor)]: cada valor se queda hasta la siguiente"""
    fc = _fc(idb, path)
    fc.keyframe_points.add(len(claves))
    fc.keyframe_points.foreach_set("co", [x for t, v in claves for x in (round(t * FPS), float(v))])
    fc.keyframe_points.foreach_set("interpolation", [0] * len(claves))
    fc.update()


def fuerza(m, fn):
    """emisión de un material, función del tiempo"""
    curva(m.node_tree, f'nodes["{bsdf(m).name}"].inputs["Emission Strength"].default_value', [fn(t) for t in TT])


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


def solo(o, *tramos):
    """el objeto solo se ve en esos tramos [(a, b)] en segundos"""
    cl = [(0, 1)] if not any(a <= 0 for a, _ in tramos) else []
    for a, b in tramos:
        cl += [(a, 0), (b, 1)]
    for x in [o, *o.children_recursive]:
        escalones(x, "hide_render", cl)


def golpe(t, t0, sube=0.03, cae=0.12):
    """impulso 0→1→0 que empieza en t0"""
    if t < t0:
        return 0.0
    return (t - t0) / sube if t < t0 + sube else math.exp(-(t - t0 - sube) / cae)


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


# ---------------------------------------------------------------- cámara
def cam_mundo(ojo, q):
    return Matrix.Translation(ojo) @ q.to_matrix().to_4x4()


def encuadra(ojo, p, px, py, giro=0.0):
    """Cuaternión de cámara, puesta en ojo, con el punto p en el píxel (px, py) de 1080×1920."""
    ojo, p = V3(ojo), V3(p)
    L = (p - ojo).normalized()
    for _ in range(9):
        q = mira(ojo, ojo + L, giro)
        v = q.inverted() @ (p - ojo)
        x, y = 540 + FOCAL * v.x / -v.z, 960 - FOCAL * v.y / -v.z
        L = (q @ V3(((x - px) / FOCAL, -(y - py) / FOCAL, -1))).normalized()
    return mira(ojo, ojo + L, giro)


def en_pixel(cam, px, py, d):
    """Punto del mundo que cae en el píxel (px, py) a d metros de profundidad de la cámara cam (Matrix)."""
    return cam @ V3(((px - 540) / FOCAL * d, (960 - py) / FOCAL * d, -d))


def funde(m, n, k, arco=None):
    la, qa, _ = m.decompose(); lb, qb, _ = n.decompose()
    l = la.lerp(lb, k)
    if arco:
        l += V3(arco) * math.sin(math.pi * min(1, max(0, k)))
    if qa.dot(qb) < 0:
        qb.negate()
    return cam_mundo(l, qa.slerp(qb, k))


respira = lambda t: math.sin(t * 2 * math.pi / 3.4)


# ---------------------------------------------------------------- mallas
def malla(name, verts, caras, m=None, padre=None, suave=False, loc=(0, 0, 0)):
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(v) for v in verts], [], caras)
    for x in (m if isinstance(m, (list, tuple)) else [m] if m else []):
        me.materials.append(x)
    if suave:
        me.shade_smooth()
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    o.parent, o.location = padre, loc
    return o


def cajas(name, lista, m, padre=None, bisel=0.0):
    """Muchas cajas en una malla: [(tamaño, centro[, matriz])]"""
    bm = bmesh.new()
    for it in lista:
        r = it[2] if len(it) > 2 else Matrix()
        g = bmesh.ops.create_cube(bm, size=1, matrix=Matrix.Translation(it[1]) @ r @ Matrix.Diagonal((*it[0], 1)))
        if bisel:
            bmesh.ops.bevel(bm, geom=list({e for v in g["verts"] for e in v.link_edges}), offset=min(bisel, min(it[0]) * 0.45), segments=2, profile=0.6, affect="EDGES")
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me); bm.free()
    me.materials.append(m)
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    o.parent = padre
    return o


def cilindro(name, r, h, loc, m, padre=None, rot=(0, 0, 0), lados=20, r2=None, bisel=0.0):
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=lados, radius1=r, radius2=r if r2 is None else r2, depth=h)
    if bisel:
        bmesh.ops.bevel(bm, geom=[e for e in bm.edges if abs(e.verts[0].co.z - e.verts[1].co.z) < 1e-6], offset=bisel, segments=2, profile=0.6, affect="EDGES")
    for f in bm.faces:
        f.smooth = abs(f.normal.z) < 0.5
    bm.to_mesh(me); bm.free()
    me.materials.append(m)
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    o.parent, o.location, o.rotation_euler = padre, loc, rot
    return o


def cable(name, puntos, r, m, padre=None, res=6):
    """tubo por una lista de puntos (curva suave)"""
    cu = bpy.data.curves.new(name, "CURVE")
    cu.dimensions, cu.bevel_depth, cu.bevel_resolution, cu.resolution_u = "3D", r, 2, res
    s = cu.splines.new("BEZIER")
    s.bezier_points.add(len(puntos) - 1)
    for b, p in zip(s.bezier_points, puntos):
        b.co = p
        b.handle_left_type = b.handle_right_type = "AUTO"
    cu.materials.append(m)
    o = bpy.data.objects.new(name, cu)
    bpy.context.scene.collection.objects.link(o)
    o.parent = padre
    return o


def texto(name, s, alto, loc, m, padre=None, rot=(math.pi / 2, 0, 0), fuente="/System/Library/Fonts/Supplemental/Arial Bold.ttf", grosor=0.0004):
    cu = bpy.data.curves.new(name, "FONT")
    if os.path.exists(fuente):
        cu.font = bpy.data.fonts.load(fuente, check_existing=True)
    cu.body, cu.size, cu.extrude = s, alto, grosor
    cu.align_x = cu.align_y = "CENTER"
    cu.materials.append(m)
    o = bpy.data.objects.new(name, cu)
    bpy.context.scene.collection.objects.link(o)
    o.parent, o.location, o.rotation_euler = padre, loc, rot
    return o


def junta(name, objs):
    """funde objetos de malla en una sola malla con varios materiales (para copiarla 59 veces casi gratis)"""
    bpy.context.view_layer.update()
    bm, mats = bmesh.new(), []
    for o in objs:
        if o.type != "MESH":
            me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
        else:
            me = o.data.copy()
        me.transform(o.matrix_world)
        idx = []
        for m in (o.data.materials or [None]):
            if m not in mats:
                mats.append(m)
            idx.append(mats.index(m))
        n0 = len(bm.faces)
        bm.from_mesh(me)
        bm.faces.ensure_lookup_table()
        for f in bm.faces[n0:]:
            f.material_index = idx[min(f.material_index, len(idx) - 1)]
        bpy.data.meshes.remove(me)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me); bm.free()
    for m in mats:
        me.materials.append(m)
    for o in objs:
        bpy.data.objects.remove(o)
    return me


def pon(name, me, loc=(0, 0, 0), rot=(0, 0, 0), padre=None):
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    o.parent, o.location, o.rotation_euler = padre, loc, rot
    return o


def solo_sombra(o):
    """máscara de luz: no se ve, pero corta la luz"""
    o.visible_camera = o.visible_diffuse = o.visible_glossy = o.visible_transmission = False
    o.visible_shadow = True


# ---------------------------------------------------------------- manos
FAL = [(0.040, 0.034), (0.045, 0.038), (0.041, 0.035), (0.032, 0.028)]    # mismas medidas que mano() de comun.py
rz, rx, ry = (lambda a: Quaternion((0, 0, 1), a)), (lambda a: Quaternion((1, 0, 0), a)), (lambda a: Quaternion((0, 1, 0), a))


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
    b = -math.acos(max(-1, min(1, (r * r - l1 * l1 - l2 * l2) / (2 * l1 * l2))))
    a = math.atan2(z, h) + math.atan2(l2 * math.sin(-b), l1 + l2 * math.cos(b))
    return (a, b, s)


def ejes(y, z):
    """Cuaternión con +Y local = y, y +Z local lo más parecido a z."""
    y = V3(y).normalized()
    z = V3(z); z = (z - y * z.dot(y)).normalized()
    return Matrix((y.cross(z), y, z)).transposed().to_quaternion()


class Pose:
    """p, q = muñeca; c = 4 dedos (nudillo, falange, apertura); g = pulgar (x0, z0, x1, z1) sumado al reposo; e = giro del antebrazo;
    b = cuánto se adelanta la base del pulgar para oponerse a los dedos (en una pinza)"""
    __slots__ = ("p", "q", "c", "g", "e", "b")

    def __init__(s, p, q, c, g=(0, 0, 0, 0), e=0.0, b=(0, 0, 0)):
        s.p, s.q, s.c, s.g, s.e, s.b = V3(p), q, c, g, e, V3(b)

    def en(s, m):
        l, q, _ = (m @ Matrix.Translation(s.p) @ s.q.to_matrix().to_4x4()).decompose()
        return Pose(l, q, s.c, s.g, s.e, s.b)

    def mezcla(s, o, k, arco=None):
        p = s.p.lerp(o.p, k)
        if arco:
            p = p + V3(arco) * math.sin(math.pi * k)
        f = lambda a, b: tuple(mezcla(x, y, k) for x, y in zip(a, b))
        return Pose(p, s.q.slerp(o.q, k), [f(a, b) for a, b in zip(s.c, o.c)], f(s.g, o.g), mezcla(s.e, o.e, k), s.b.lerp(o.b, k))


def pulgar_a(lado, codo, fin, b=(0, 0, 0)):
    """Giros del pulgar (g de Pose) para que vaya de su base hacia codo y de ahí a fin (espacio de la mano)."""
    b0 = V3((-lado * 0.036, 0.022, -0.004)) + V3(b)
    d1 = (V3(codo) - b0).normalized()
    x1, z1 = math.asin(max(-1, min(1, d1.z))), math.atan2(-d1.x, d1.y)
    r = Matrix.Rotation(z1, 3, "Z") @ Matrix.Rotation(x1, 3, "X")
    d2 = r.transposed() @ (V3(fin) - (b0 + d1 * 0.040)).normalized()
    x2, z2 = math.asin(max(-1, min(1, d2.z))), math.atan2(-d2.x, d2.y)
    return (x1, z1 - lado * 0.75, x2, z2 + lado * 0.35)


def pulgar_ik(lado, fin, hacia, b=(0, 0, 0)):
    """Lo mismo, con la yema en fin y el nudillo doblado hacia el lado que se le diga."""
    b0 = V3((-lado * 0.036, 0.022, -0.004)) + V3(b)
    l1, l2 = 0.040, 0.026
    v = V3(fin) - b0
    d = max(0.016, min(v.length, (l1 + l2) * 0.995))
    v.normalize()
    a = (l1 * l1 - l2 * l2 + d * d) / (2 * d)
    p = V3(hacia); p = (p - v * p.dot(v)).normalized()
    return pulgar_a(lado, b0 + v * a + p * math.sqrt(max(0, l1 * l1 - a * a)), fin, b)


def coloca(lado, q, cs, i, obj, g=(0, 0, 0, 0), e=0.0):
    """Pose con la punta del dedo i en obj."""
    return Pose(V3(obj) - q @ punta(lado, i, cs[i]), q, cs, g, e)


ABIERTA = [(-0.10, -0.18, 0.20), (-0.04, -0.14, 0.06), (-0.06, -0.16, -0.08), (-0.14, -0.20, -0.24)]
RELAJADA = [(-0.30, -0.42, 0.06), (-0.26, -0.42, 0.02), (-0.30, -0.45, -0.02), (-0.38, -0.50, -0.07)]
PUNO = [(-1.30, -1.45, 0.0)] * 4


def lado_c(cs, lado):
    return [(a, b, s * lado) for a, b, s in cs]


def tiembla(t, sem, amp):
    return V3((ruido(t, sem, 8.5), ruido(t, sem + 1, 9.5), ruido(t, sem + 2, 11))) * amp


def monta_mano(nom, lado, m_piel, m_manga, pose, manga=0.42):
    """pose(t) -> Pose en el mundo. Clava muñeca, dedos, pulgar y antebrazo en todos los fotogramas."""
    h = mano(nom, lado, m_piel, m_manga, largo_manga=manga)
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
    z0, z1 = lado * 0.75, -lado * 0.35
    curva(h["pulgar"][0], "location", [tuple(V3((-lado * 0.036, 0.022, -0.004)) + p.b) for p in ps])
    curva(h["pulgar"][0], "rotation_euler", [(p.g[0], 0, z0 + p.g[1]) for p in ps])
    curva(h["pulgar"][1], "rotation_euler", [(p.g[2], 0, z1 + p.g[3]) for p in ps])
    return h
