"""El becario Carlos (fullstack) en el cuarto de los becarios. De lado, no es pov.

Solo personaje, cuarto y acciones: aquí no hay ni un segundo escrito a mano. Los momentos entran por fuera (ver prueba_carlos.py):

    E = monta(f0, f1, acciones=acciones_por_momentos(MOM), torre=torre_por_momentos(MOM), palabras=PALABRAS, pantalla=None, hora="17:58")
    camara_planos(E, [(t, "lado"), (t2, "despegue", 1.2, "s"), ...])

El cuarto y su luz son los de guardia-3am/jose.py (escenario fijo, aprobado el 27-12-2026): mismo sitio, morado y cian. Cambian los objetos
personales (pizarra, segundo monitor, portátil con pegatinas, pósit, taza, patito, la torre de cristal que despega) y la hora: por la ventana y por
el agujero del techo entra el atardecer naranja de la oficina, porque es el mismo minuto.

Ejes del cuerpo: mira a -Y local, su izquierda es +X, arriba +Z. En el mundo mira a -X y su izquierda da a la cámara (-Y).
No usa piezas.py: ese archivo pide los cortes de sasser-2004 en tiempos.json.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comun import *
import bmesh

MORADO, CIAN = "#8B00FF", "#00FFFF"
rad = math.radians
V = Vector
DOSPI = 2 * math.pi

# ---------- medidas fijas ----------
PARED_Y = 1.18
TECHO_Z = 2.67                       # cara de abajo del techo
X0, ALT_AS = 0.14, 0.565             # silla y altura de la cadera (como José)
TX, TY, TZ, TGIRO = -0.43, -0.42, 0.021, rad(-5)     # la torre en el suelo
TA, TF, TH = 0.46, 0.24, 0.50        # ancho, fondo y alto de la torre
H_TECHO = TECHO_Z - TZ - TH - 0.11   # lo que sube hasta que el patito toca el techo
HUECO = V((TX, TY, TECHO_Z))
TAZA_R, TAZA_H = .069, .158
HAZ = V((.30, -.06, .95))            # adónde apunta la luz que entra por el agujero


# ---------- curvas ----------
def ease(m, x):
    x = min(1.0, max(0.0, x))
    if m == "l": return x
    if m == "o": return 1 - (1 - x) ** 3
    if m == "i": return x ** 3
    if m == "b": return 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2      # se pasa y vuelve
    if m == "q": return x * x * x * (x * (6 * x - 15) + 10)
    return x * x * (3 - 2 * x)


def canal(*claves):
    """claves: (t, valor[, curva de llegada]). Valor = número o tupla."""
    cl = [(c[0], c[1], c[2] if len(c) > 2 else "s") for c in claves]
    cl.sort(key=lambda c: c[0])

    def fn(t):
        if t <= cl[0][0]: return cl[0][1]
        for a, b in zip(cl, cl[1:]):
            if t < b[0]:
                k = ease(b[2], (t - a[0]) / (b[0] - a[0]))
                if isinstance(a[1], (tuple, list)):
                    return tuple(p + (q - p) * k for p, q in zip(a[1], b[1]))
                return a[1] + (b[1] - a[1]) * k
        return cl[-1][1]
    return fn


def rebote(t, t0, amp, frec, amort):
    return 0.0 if t < t0 else amp * math.sin((t - t0) * frec * DOSPI) * math.exp(-(t - t0) * amort)


def _fc(idb, path, i=None):
    ad = idb.animation_data or idb.animation_data_create()
    if not ad.action:
        ad.action = bpy.data.actions.new("a_" + idb.name)
    return ad.action.fcurve_ensure_for_datablock(idb, path) if i is None else ad.action.fcurve_ensure_for_datablock(idb, path, index=i)


def curva(idb, path, valores, f0, modo=1):
    """un valor (o tupla) por fotograma desde f0. modo 1 = lineal, 0 = escalón"""
    n = len(valores)
    dim = len(valores[0]) if hasattr(valores[0], "__len__") else 0
    if path == "rotation_quaternion":
        out = [valores[0]]
        for q in valores[1:]:
            out.append(tuple(-x for x in q) if sum(a * b for a, b in zip(q, out[-1])) < 0 else q)
        valores = out
    for i in range(max(1, dim)):
        fc = _fc(idb, path, i if dim else None)
        fc.keyframe_points.add(n)
        co = [0.0] * (2 * n)
        for k, v in enumerate(valores):
            co[2 * k], co[2 * k + 1] = f0 + k, float(v[i] if dim else v)
        fc.keyframe_points.foreach_set("co", co)
        fc.keyframe_points.foreach_set("interpolation", [modo] * n)
        fc.update()


class Cinta:
    """junta un valor por fotograma de muchas cosas y las clava todas al final"""
    def __init__(s, f0):
        s.f0, s.d = f0, {}

    def pon(s, idb, path, v):
        k = (idb.as_pointer(), path)
        if k not in s.d: s.d[k] = (idb, path, [])
        s.d[k][2].append(tuple(v) if hasattr(v, "__len__") else v)

    def matriz(s, o, Mx):
        o.rotation_mode = "QUATERNION"
        l, q, _ = Mx.decompose()
        s.pon(o, "location", l); s.pon(o, "rotation_quaternion", q)

    def vuelca(s):
        for idb, path, v in s.d.values():
            if len({tuple(x) if hasattr(x, "__len__") else x for x in v}) == 1:      # quieto: una clave basta
                v = v[:1]
            curva(idb, path, v, s.f0)


def se_ve(o, fn, f0, f1):
    for x in [o, *o.children_recursive]:
        curva(x, "hide_render", [0 if fn(f / FPS) else 1 for f in range(f0, f1 + 1)], f0, 0)


# ---------- geometría ----------
FUENTE = "/System/Library/Fonts/Supplemental/"
MONO = os.path.expanduser("~/Library/Fonts/JetBrainsMonoNerdFont-ExtraBold.ttf")
MANO_ESC = 1.18


def texto(name, s, alto, loc, m, padre=None, rot=(math.pi / 2, 0, 0), fuente="DIN Condensed Bold.ttf", grosor=0.0005, centro=True, linea=1.0):
    cu = bpy.data.curves.new(name, "FONT")
    p = fuente if fuente.startswith("/") else FUENTE + fuente
    if os.path.exists(p):
        cu.font = bpy.data.fonts.load(p, check_existing=True)
    cu.body, cu.size, cu.extrude, cu.space_line = s, alto, grosor, linea
    cu.align_x, cu.align_y = ("CENTER" if centro else "LEFT"), "CENTER"
    cu.materials.append(m)
    o = bpy.data.objects.new(name, cu)
    bpy.context.scene.collection.objects.link(o)
    o.parent, o.location, o.rotation_euler = padre, loc, rot
    return o


def texto_curvo(name, s, alto, r, m, padre, z=0.0, giro=0.0, fuente="DIN Condensed Bold.ttf", grosor=0.001):
    """texto enrollado en un cilindro vertical de radio r, de frente a -Y (giro en radianes, + hacia +X)"""
    o = texto(name + "_t", s, alto, (0, 0, 0), m, None, (0, 0, 0), fuente, grosor)
    bpy.context.view_layer.update()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bpy.data.objects.remove(o)
    for v in me.vertices:
        a, e = v.co.x / r + giro, r + .0012 + v.co.z
        v.co = (e * math.sin(a), -e * math.cos(a), z + v.co.y)
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    o.parent = padre
    return o


def malla(name, vs, fs, m=None, padre=None, loc=(0, 0, 0), liso=False):
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(v) for v in vs], [], fs)
    me.update()
    if liso: me.shade_smooth()
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    if m: me.materials.append(m)
    o.parent, o.location = padre, loc
    return o


def normales(o):
    bm = bmesh.new(); bm.from_mesh(o.data)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free()
    return o


def cajas(name, lista, m, padre=None, bisel=0.0):
    """muchas cajas en una malla: [(tamaño, centro[, matriz])]"""
    bm = bmesh.new()
    for it in lista:
        r = it[2] if len(it) > 2 else Matrix()
        g = bmesh.ops.create_cube(bm, size=1, matrix=Matrix.Translation(it[1]) @ r.to_4x4() @ Matrix.Diagonal((*it[0], 1)))
        if bisel:
            bmesh.ops.bevel(bm, geom=list({e for v in g["verts"] for e in v.link_edges}), offset=min(bisel, min(it[0]) * 0.45), segments=1, affect="EDGES")
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me); bm.free()
    me.materials.append(m)
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    o.parent = padre
    return o


def cilindro(name, r, h, loc, m, padre=None, rot=(0, 0, 0), n=12, r2=None):
    vs, fs = [], []
    r2 = r if r2 is None else r2
    for i in range(n):
        a = DOSPI * i / n
        vs += [(r * math.cos(a), r * math.sin(a), -h / 2), (r2 * math.cos(a), r2 * math.sin(a), h / 2)]
    for i in range(n):
        j = (i + 1) % n
        fs.append((2 * i, 2 * j, 2 * j + 1, 2 * i + 1))
    fs += [tuple(2 * i for i in reversed(range(n))), tuple(2 * i + 1 for i in range(n))]
    o = malla(name, vs, fs, m, padre, loc)
    o.rotation_euler = rot
    return o


def torno(name, perfil, m, padre=None, n=12, loc=(0, 0, 0), rot=(0, 0, 0)):
    """perfil = [(r, z), ...] girado alrededor de Z"""
    vs = [(r * math.cos(DOSPI * i / n), r * math.sin(DOSPI * i / n), z) for r, z in perfil for i in range(n)]
    fs = [(k * n + i, k * n + (i + 1) % n, (k + 1) * n + (i + 1) % n, (k + 1) * n + i) for k in range(len(perfil) - 1) for i in range(n)]
    o = normales(malla(name, vs, fs, m, padre, loc))
    o.rotation_euler = rot
    return o


def lofter(name, anillos, m, padre=None, tapa=True):
    """piel entre anillos cerrados con el mismo número de puntos"""
    n = len(anillos[0])
    vs = [p for a in anillos for p in a]
    fs = [(k * n + i, k * n + (i + 1) % n, (k + 1) * n + (i + 1) % n, (k + 1) * n + i) for k in range(len(anillos) - 1) for i in range(n)]
    if tapa: fs.append(tuple((len(anillos) - 1) * n + i for i in range(n)))
    return normales(malla(name, vs, fs, m, padre))


def trazos(name, lineas, ancho, m, padre, y):
    """garabatos: polilíneas (x, z) como cinta fina en el plano XZ"""
    vs, fs = [], []
    for l in lineas:
        for a, b in zip(l, l[1:]):
            a, b = V((a[0], a[1])), V((b[0], b[1]))
            d = b - a
            if d.length < 1e-6: continue
            u = d.normalized(); n = V((-u.y, u.x)) * ancho / 2; e = u * ancho * .35
            k = len(vs)
            for q in (a - e - n, b + e - n, b + e + n, a - e + n):
                vs.append((q.x, y, q.y))
            fs.append((k, k + 1, k + 2, k + 3))
    return malla(name, vs, fs, m, padre)


def arco(cx, cz, r, a0=0, a1=360, n=16, rz=None):
    rz = r if rz is None else rz
    return [(cx + r * math.cos(rad(a0 + (a1 - a0) * i / n)), cz + rz * math.sin(rad(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]


def tubo(name, puntos, r, m, padre=None):
    cu = bpy.data.curves.new(name, "CURVE")
    cu.dimensions, cu.bevel_depth, cu.bevel_resolution, cu.resolution_u = "3D", r, 1, 4
    s = cu.splines.new("NURBS")
    s.points.add(len(puntos) - 1)
    for b, p in zip(s.points, puntos): b.co = (*p, 1)
    s.order_u, s.use_endpoint_u = 4, True
    cu.materials.append(m)
    o = bpy.data.objects.new(name, cu)
    bpy.context.scene.collection.objects.link(o)
    o.parent = padre
    return o


def hueso(name, largo, ancho, alto, m, bisel=0.02):
    """vacío en la articulación con una caja que sale hacia +Y"""
    e = vacio(name)
    caja(name + "_c", (ancho, largo + min(ancho, alto) * 0.5, alto), (0, largo / 2, 0), m, e, bisel=bisel)
    return e


def orienta(a, b, arriba):
    """cuaternión con +Y de a a b y +Z lo más cerca posible de 'arriba'"""
    y = (V(b) - V(a)).normalized()
    z = V(arriba) - y * V(arriba).dot(y)
    z = z.normalized() if z.length > 1e-5 else y.orthogonal().normalized()
    x = y.cross(z)
    return Matrix((x, y, z)).transposed().to_quaternion()


def dos_huesos(a, b, l1, l2, polo):
    a, b = V(a), V(b)
    d = b - a
    L = min(d.length, (l1 + l2) * 0.999)
    u = d.normalized()
    b = a + u * L
    x = (l1 * l1 - l2 * l2 + L * L) / (2 * L)
    h = math.sqrt(max(l1 * l1 - x * x, 0))
    p = V(polo) - u * V(polo).dot(u)
    return a + u * x + p.normalized() * h, b


def esfera(r, sub=2):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=r)
    out = [tuple(v.co) for v in bm.verts], [tuple(v.index for v in f.verts) for f in bm.faces]
    bm.free()
    return out


def uv_metros(o, paso):
    """UV en metros / paso, proyectadas por la cara: los cuadros salen del mismo tamaño en toda la ropa"""
    me = o.data
    uv = me.uv_layers.active or me.uv_layers.new(name="UVMap")
    for p in me.polygons:
        n = p.normal
        ax = max(range(3), key=lambda i: abs(n[i]))
        for l in p.loop_indices:
            c = me.vertices[me.loops[l].vertex_index].co
            uv.data[l].uv = ((c.y, c.z), (c.x, c.z), (c.x, c.y))[ax][0] / paso, ((c.y, c.z), (c.x, c.z), (c.x, c.y))[ax][1] / paso


# ---------- materiales ----------
def cuadros(name, fondo, raya, hilo):
    """camisa de cuadros: imagen de 32 px hecha aquí"""
    n = 32
    f, r, h = (V(srgb(c)) for c in (fondo, raya, hilo))
    img = bpy.data.images.new(name, n, n, float_buffer=True)
    img.colorspace_settings.name = "Linear Rec.709"
    px = []
    for y in range(n):
        for x in range(n):
            a, b = 3 <= x < 15, 3 <= y < 15
            c = f.lerp(r, .5 * a + .5 * b)
            if x in (23, 24) or y in (23, 24): c = c.lerp(h, .75)
            px += [*c, 1.0]
    img.pixels = px
    img.pack()
    m = mat(name, fondo, 0.95)
    t = m.node_tree.nodes.new("ShaderNodeTexImage")
    t.image, t.interpolation = img, "Linear"
    m.node_tree.links.new(t.outputs["Color"], bsdf(m).inputs["Base Color"])
    return m


def con_hollin(m, cabeza, tope=1.0, escala=9.0, ojos=False):
    """hollín de explosión de dibujos según un valor 0..1: a 1 cubre unas tres cuartas partes, a manchas, y por los claros se ve el color de debajo.
    Con ojos=True deja limpio alrededor de los ojos y de la boca: es donde los tenía apretados."""
    nt = m.node_tree
    b = bsdf(m)
    N = nt.nodes.new
    val, tc, no = N("ShaderNodeValue"), N("ShaderNodeTexCoord"), N("ShaderNodeTexNoise")
    val.name = "hollin"
    val.outputs[0].default_value = 0
    if cabeza: tc.object = cabeza
    no.inputs["Scale"].default_value, no.inputs["Detail"].default_value = escala, 2.5
    nt.links.new(tc.outputs["Object"], no.inputs["Vector"])
    # mancha = (ruido - umbral) · 9, con umbral = 0,85 - 0,47 · hollín
    k1, k2, k3 = N("ShaderNodeMath"), N("ShaderNodeMath"), N("ShaderNodeMath")
    k1.operation, k2.operation, k3.operation = "MULTIPLY_ADD", "ADD", "MULTIPLY"
    k1.inputs[1].default_value, k1.inputs[2].default_value = .47, -.85
    nt.links.new(val.outputs[0], k1.inputs[0])
    nt.links.new(no.outputs[0], k2.inputs[0]); nt.links.new(k1.outputs[0], k2.inputs[1])
    nt.links.new(k2.outputs[0], k3.inputs[0]); k3.inputs[1].default_value = 14; k3.use_clamp = True
    k4 = N("ShaderNodeMath"); k4.operation = "MULTIPLY"; k4.inputs[1].default_value = tope
    nt.links.new(k3.outputs[0], k4.inputs[0])
    if ojos:
        sp, ab, dx, dz, hy, li = N("ShaderNodeSeparateXYZ"), N("ShaderNodeMath"), N("ShaderNodeMath"), N("ShaderNodeMath"), N("ShaderNodeMath"), N("ShaderNodeMapRange")
        ab.operation, dx.operation, dz.operation, hy.operation = "ABSOLUTE", "MULTIPLY_ADD", "MULTIPLY_ADD", "MULTIPLY"
        dx.inputs[1].default_value, dx.inputs[2].default_value = 1 / .046, -.062 / .046
        dz.inputs[1].default_value, dz.inputs[2].default_value = 1 / .043, -.178 / .043
        p2, su = N("ShaderNodeMath"), N("ShaderNodeMath")
        p2.operation, su.operation = "MULTIPLY", "ADD"
        nt.links.new(tc.outputs["Object"], sp.inputs[0]); nt.links.new(sp.outputs[0], ab.inputs[0]); nt.links.new(ab.outputs[0], dx.inputs[0]); nt.links.new(sp.outputs[2], dz.inputs[0])
        for k, q in ((dx, hy), (dz, p2)): nt.links.new(k.outputs[0], q.inputs[0]); nt.links.new(k.outputs[0], q.inputs[1])
        nt.links.new(hy.outputs[0], su.inputs[0]); nt.links.new(p2.outputs[0], su.inputs[1]); nt.links.new(su.outputs[0], li.inputs[0])
        li.inputs[1].default_value, li.inputs[2].default_value, li.inputs[3].default_value, li.inputs[4].default_value = .75, 1.35, .10, 1.0
        k5 = N("ShaderNodeMath"); k5.operation = "MULTIPLY"
        nt.links.new(k4.outputs[0], k5.inputs[0]); nt.links.new(li.outputs[0], k5.inputs[1]); k4 = k5
        # y otro redondel en la boca
        bx, bz, b1, b2, bs, bl, k6 = (N("ShaderNodeMath") for _ in range(7))
        bl = N("ShaderNodeMapRange")
        bx.operation, bz.operation, b1.operation, b2.operation, bs.operation, k6.operation = "MULTIPLY", "MULTIPLY_ADD", "MULTIPLY", "MULTIPLY", "ADD", "MULTIPLY"
        bx.inputs[1].default_value, bz.inputs[1].default_value, bz.inputs[2].default_value = 1 / .070, 1 / .040, -.066 / .040
        nt.links.new(sp.outputs[0], bx.inputs[0]); nt.links.new(sp.outputs[2], bz.inputs[0])
        for k, q in ((bx, b1), (bz, b2)): nt.links.new(k.outputs[0], q.inputs[0]); nt.links.new(k.outputs[0], q.inputs[1])
        nt.links.new(b1.outputs[0], bs.inputs[0]); nt.links.new(b2.outputs[0], bs.inputs[1]); nt.links.new(bs.outputs[0], bl.inputs[0])
        bl.inputs[1].default_value, bl.inputs[2].default_value, bl.inputs[3].default_value, bl.inputs[4].default_value = .70, 1.40, .15, 1.0
        nt.links.new(k4.outputs[0], k6.inputs[0]); nt.links.new(bl.outputs[0], k6.inputs[1]); k4 = k6
    mx = N("ShaderNodeMix"); mx.data_type = "RGBA"
    ent = [s for s in mx.inputs if s.enabled]
    sal = next(s for s in mx.outputs if s.enabled)
    col = b.inputs["Base Color"]
    if col.links: nt.links.new(col.links[0].from_socket, ent[1])
    else: ent[1].default_value = col.default_value
    n2, m2 = N("ShaderNodeTexNoise"), N("ShaderNodeMix")                      # dos tonos: carbón y ceniza
    if cabeza: nt.links.new(tc.outputs["Object"], n2.inputs["Vector"])
    n2.inputs["Scale"].default_value, n2.inputs["Detail"].default_value = escala * 3.1, 2.0
    m2.data_type = "RGBA"
    e2, s2 = [x for x in m2.inputs if x.enabled], next(x for x in m2.outputs if x.enabled)
    r2 = N("ShaderNodeMapRange"); r2.inputs[1].default_value, r2.inputs[2].default_value = .44, .66
    nt.links.new(n2.outputs[0], r2.inputs[0]); nt.links.new(r2.outputs[0], e2[0])
    e2[1].default_value, e2[2].default_value = (*srgb("#161923"), 1), (*srgb("#4B5162"), 1)
    nt.links.new(s2, ent[2])
    nt.links.new(k4.outputs[0], ent[0])
    nt.links.new(sal, col)
    return m


def aditivo(name, col, fuerza, tinte=1.0):
    """transparente que suma luz: cristales, brillos, rayo de luna, estela de ventilador. Devuelve (material, emisión, transparencia)"""
    m = bpy.data.materials.new(name)
    nt = m.node_tree
    nt.nodes.clear()
    o, a, t, e = (nt.nodes.new(k) for k in ("ShaderNodeOutputMaterial", "ShaderNodeAddShader", "ShaderNodeBsdfTransparent", "ShaderNodeEmission"))
    nt.links.new(t.outputs[0], a.inputs[0]); nt.links.new(e.outputs[0], a.inputs[1]); nt.links.new(a.outputs[0], o.inputs[0])
    t.inputs[0].default_value = (tinte, tinte, tinte, 1)
    e.inputs["Color"].default_value, e.inputs["Strength"].default_value = (*srgb(col), 1), fuerza
    m.surface_render_method = "BLENDED"
    return m, e, t


def vapor(name, col, alfa, brilla=.03, filo=1.1):
    """humo: bola que se deshace por el borde (transparencia según el ángulo), para que las bolas se fundan en una nube"""
    m = mat(name, col, 1.0, emit=col, fuerza=brilla)
    nt, b = m.node_tree, bsdf(m)
    g, r, p, k = (nt.nodes.new(x) for x in ("ShaderNodeLayerWeight", "ShaderNodeMath", "ShaderNodeMath", "ShaderNodeMath"))
    g.inputs["Blend"].default_value = .5
    r.operation, p.operation, k.operation = "SUBTRACT", "POWER", "MULTIPLY"
    r.inputs[0].default_value, p.inputs[1].default_value, k.inputs[1].default_value = 1.0, filo, alfa
    nt.links.new(g.outputs["Facing"], r.inputs[1]); nt.links.new(r.outputs[0], p.inputs[0]); nt.links.new(p.outputs[0], k.inputs[0])
    oi, q = nt.nodes.new("ShaderNodeObjectInfo"), nt.nodes.new("ShaderNodeMath")          # el alfa del objeto lo desvanece (Nube.bola)
    q.operation = "MULTIPLY"
    nt.links.new(k.outputs[0], q.inputs[0]); nt.links.new(oi.outputs["Alpha"], q.inputs[1]); nt.links.new(q.outputs[0], b.inputs["Alpha"])
    m.surface_render_method = "DITHERED"
    return m


def fuego(name, rampa, alfa):
    """llama: de la tobera (z = 0) a la punta (z = -1). rampa = [(lugar 0..1, color, fuerza)]; se apaga hacia la punta y por el borde"""
    m = bpy.data.materials.new(name)
    nt = m.node_tree
    nt.nodes.clear()
    N = nt.nodes.new
    o, mx, tr, em = N("ShaderNodeOutputMaterial"), N("ShaderNodeMixShader"), N("ShaderNodeBsdfTransparent"), N("ShaderNodeEmission")
    tc, sp, ne, cr, g, a1, a2, a3 = N("ShaderNodeTexCoord"), N("ShaderNodeSeparateXYZ"), N("ShaderNodeMath"), N("ShaderNodeValToRGB"), N("ShaderNodeLayerWeight"), N("ShaderNodeMapRange"), N("ShaderNodeMath"), N("ShaderNodeMath")
    ne.operation = "MULTIPLY"; ne.inputs[1].default_value = -1
    nt.links.new(tc.outputs["Object"], sp.inputs[0]); nt.links.new(sp.outputs[2], ne.inputs[0]); nt.links.new(ne.outputs[0], cr.inputs[0])
    el = cr.color_ramp.elements
    while len(el) < len(rampa): el.new(.5)
    for e, (x, col, fu) in zip(el, rampa): e.position, e.color = x, (*(q * fu for q in srgb(col)), 1)
    nt.links.new(cr.outputs[0], em.inputs["Color"])
    a1.inputs[1].default_value, a1.inputs[2].default_value, a1.inputs[3].default_value, a1.inputs[4].default_value = .35, 1.0, 1.0, .0
    g.inputs["Blend"].default_value = .35
    a2.operation, a3.operation = "SUBTRACT", "MULTIPLY"
    a2.inputs[0].default_value = 1.0
    nt.links.new(ne.outputs[0], a1.inputs[0]); nt.links.new(g.outputs["Facing"], a2.inputs[1])
    nt.links.new(a2.outputs[0], a3.inputs[0]); nt.links.new(a1.outputs[0], a3.inputs[1])
    a4 = N("ShaderNodeMath"); a4.operation, a4.use_clamp = "MULTIPLY", True; a4.inputs[1].default_value = alfa
    nt.links.new(a3.outputs[0], a4.inputs[0]); nt.links.new(a4.outputs[0], mx.inputs[0])
    nt.links.new(tr.outputs[0], mx.inputs[1]); nt.links.new(em.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], o.inputs[0])
    m.surface_render_method = "BLENDED"
    return m


def _suave(a, r):
    """desenfoque de caja, tres pasadas"""
    import numpy as np
    for _ in range(3):
        for eje in (0, 1):
            c = np.cumsum(np.pad(a, [(r + 1, r) if e == eje else (0, 0) for e in range(3)], mode="edge"), axis=eje, dtype=np.float64)
            n = a.shape[eje]
            a = ((np.take(c, range(2 * r + 1, n + 2 * r + 1), eje) - np.take(c, range(0, n), eje)) / (2 * r + 1)).astype(np.float32)
    return a


def atardecer(name, w, h, sol, ciudad=True, semilla=5):
    """viernes, 17:58: el mismo cielo que el ventanal de la oficina (mismos colores), pintado aquí. sol = (x, y) en 0..1 desde arriba a la izquierda.
    Con ciudad, para la ventana; sin ella, el cielo visto hacia arriba, para el agujero del techo."""
    import numpy as np
    r = random.Random(semilla)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    lin = lambda c: np.array(srgb(c), np.float32)
    def rampa(v, cl): return np.stack([np.interp(v, [c[0] for c in cl], [srgb(c[1])[k] for c in cl]) for k in range(3)], 2).astype(np.float32)
    if ciudad: a = rampa(1 - yy / h, [(0, "#FFB25E"), (.34, "#FFA04E"), (.52, "#FF8246"), (.74, "#E8695E"), (1, "#9A5A80")])
    else: a = rampa((xx / w) * .55 + (yy / h) * .45, [(0, "#FFA84A"), (.35, "#FF7C2C"), (.62, "#F0583C"), (1, "#A8558C")])
    sx, sy = sol[0] * w, sol[1] * h
    d = np.hypot(xx - sx, (yy - sy) * (1.2 if ciudad else 1))[:, :, None] / h
    # nubes de bloques: racimos de rectángulos con el canto de abajo encendido
    for _ in range(9 if ciudad else 46):
        cx, cy, q = r.uniform(0, w), r.uniform(.04, .52 if ciudad else .98) * h, r.uniform(.5, 1.25) * h * (.060 if ciudad else .055)
        for _ in range(r.randint(3, 6)):
            bx, by, bw, bh = cx + r.uniform(-2.6, 2.6) * q, cy + r.uniform(-.5, .4) * q, r.uniform(1.0, 2.6) * q, r.uniform(.28, .62) * q
            z = (abs(xx - bx) < bw) & (abs(yy - by) < bh)
            k = ((yy - by) / bh * .5 + .5)[:, :, None].clip(0, 1)
            c = lin("#C4607A") * (1 - k) + lin("#FFC98A") * k * 1.25
            a[z] = (a * .30 + c * .70)[z]
    a += .9 * lin("#FFB66A") * np.exp(-d / .10) + .42 * lin("#FF8A4A") * np.exp(-d / .34)
    if ciudad:
        a[d[:, :, 0] < .036] = lin("#FFE2A8") * 9
        a = _suave(a, 2)
        for n, (c1, c2, wmin, wmax, hmin, hmax, p) in enumerate((("#C9705E", "#B5627A", .10, .20, .40, .58, 0), ("#7A4A66", "#5E3E66", .10, .19, .26, .46, .05), ("#33254A", "#2A2146", .14, .25, .12, .33, .13))):
            x = -.03 * w
            while x < w:
                bw, bh, q = r.uniform(wmin, wmax) * w, r.uniform(hmin, hmax) * h, r.random()
                if x < sx < x + bw: bh = min(bh, h - sy - .01 * h)             # hueco para que se vea el sol
                x0, x1, y0 = int(max(0, x)), int(min(w, x + bw)), int(h - bh)
                c = lin(c1) * (1 - q) + lin(c2) * q
                a[y0:, x0:x1] = c
                if r.random() < .5: a[max(0, y0 - int(.022 * h)):y0, x0 + (x1 - x0) // 4:x0 + (x1 - x0) // 2] = c
                for i in range(1, max(1, int((x1 - x0) / (.028 * w)))):
                    for j in range(1, int((h - y0) / (.034 * h))):
                        if r.random() < p:
                            X, Y = int(x0 + i * .028 * w), int(y0 + j * .034 * h)
                            a[Y:Y + int(.016 * h), X:min(x1, X + int(.013 * w))] = lin(r.choice(("#FFD28A", "#FFC06A", "#FFE9C0"))) * r.uniform(1.2, 2.2)
                x += bw + r.uniform(0, .02) * w
        a += .40 * lin("#FF9448") * np.exp(-d / .12)
    a = _suave(a, 2 if ciudad else 3)
    img = bpy.data.images.new(name, w, h, float_buffer=True)
    img.colorspace_settings.name = "Linear Rec.709"
    img.pixels.foreach_set(np.dstack([a[::-1], np.ones((h, w, 1), np.float32)]).astype(np.float32).ravel())
    img.pack()
    m = mat(name, "#000000", 1.0, emit="#FFFFFF", fuerza=1.0)
    b, t = bsdf(m), m.node_tree.nodes.new("ShaderNodeTexImage")
    b.inputs["Specular IOR Level"].default_value = 0
    t.image, t.extension = img, "EXTEND"
    m.node_tree.links.new(t.outputs["Color"], b.inputs["Emission Color"])
    return m


def materiales():
    M = {}
    # los del cuarto, iguales que en jose.py
    M["pared"] = mat("pared", "#8A86A6", 0.95)
    M["zocalo"] = mat("zocalo", "#D8D8E4", 0.6)
    M["suelo"] = mat("suelo", "#4A3A3C", 0.55)
    M["alfombra"] = mat("alfombra", "#2B2A3C", 1.0)
    M["mesa"] = mat("mesa", "#34303F", 0.45)
    M["mesa_osc"] = mat("mesa_osc", "#22232C", 0.6)
    M["negro"] = mat("negro", "#121218", 0.45)
    M["gris"] = mat("gris", "#3B3D49", 0.5)
    M["blanco"] = mat("blanco", "#ECECF2", 0.5)
    M["metal"] = mat("metal", "#9A9CA8", 0.35, 0.8)
    M["silla"] = mat("silla", "#17181F", 0.5, coat=0.15)
    M["silla_b"] = mat("silla_b", "#E9E9F0", 0.5)
    M["silla_m"] = mat("silla_m", "#8A2BE0", 0.5)
    M["led_m"] = mat("led_m", "#000000", 0.5, emit=MORADO, fuerza=7)
    M["led_c"] = mat("led_c", "#000000", 0.5, emit=CIAN, fuerza=3.5)
    M["reloj"] = mat("reloj", "#000000", 0.5, emit="#FF3B30", fuerza=3.0)
    M["led_b"] = mat("led_b", "#000000", 0.5, emit="#FFFFFF", fuerza=2.2)
    # Carlos
    M["piel"] = mat("piel_carlos", "#E0AC86", 0.75)
    M["parpado"] = mat("parpado", "#CF9670", 0.8)
    M["nariz"] = mat("nariz", "#D69C76", 0.75)
    M["peca"] = mat("peca", "#B9734F", 0.8)
    M["pelo"] = mat("pelo", "#4E2B18", 0.8)
    M["barba"] = mat("barba", "#4A2614", 0.8)
    M["gorro"] = mat("gorro", "#E0A21B", 0.95)
    M["gorro_v"] = mat("gorro_v", "#C98A10", 0.95)
    M["camiseta"] = mat("camiseta", "#E9E6DC", 0.9)
    M["camisa"] = cuadros("camisa", "#C8402B", "#2B2238", "#F0D9A8")
    M["camisa_v"] = mat("camisa_v", "#8E2F28", 0.95)
    M["vaquero"] = mat("vaquero", "#2A3352", 0.9)
    M["vuelta"] = mat("vuelta", "#6F7FA6", 0.9)
    M["calcetin"] = mat("calcetin", "#E0A21B", 0.95)
    M["zapa"] = mat("zapa", "#D8D6CF", 0.7)
    M["zapa_r"] = mat("zapa_r", "#C2402C", 0.7)
    M["suela"] = mat("suela", "#F1EFE8", 0.8)
    M["casco"] = mat("casco", "#1A1B24", 0.35, coat=0.4)
    M["casco_g"] = mat("casco_g", "#4A4D5E", 0.7)
    M["ojo"] = mat("ojo", "#F4F2EE", 0.35, emit="#FFFFFF", fuerza=0.05)
    M["iris"] = mat("iris", "#2A1A10", 0.3)
    M["boca"] = mat("boca", "#3A0D10", 0.8)
    M["labio"] = mat("labio", "#9C5542", 0.8)
    M["diente"] = mat("diente", "#F6F3EC", 0.4)
    M["lengua"] = mat("lengua", "#C04A50", 0.6)
    M["taza"] = mat("taza", "#F2F0EA", 0.35, coat=0.3)
    M["taza_t"] = mat("taza_t", "#B8261C", 0.6)
    M["cafe"] = mat("cafe", "#2A140A", 0.12)
    M["gota"] = mat("gota", "#4A2413", 0.2)
    # torre
    M["chapa"] = mat("chapa", "#1B1C26", 0.4, 0.2)
    M["chapa_i"] = mat("chapa_i", "#12131B", 0.7)
    M["placa"] = mat("placa", "#15233A", 0.6)
    M["aspa"] = mat("aspa", "#5A6076", 0.5)
    for i in range(5):
        M[f"rgb{i}"] = mat(f"rgb{i}", "#000000", 0.5, emit=CIAN, fuerza=3)
    M["pato"] = mat("pato", "#FFC81E", 0.35, coat=0.4)
    M["pico"] = mat("pico", "#FF6A1A", 0.5)
    # efectos
    M["fuego0"] = fuego("fuego0", [(0, "#FF8A10", 2.2), (.45, "#FF4A00", 1.5), (1, "#E01800", .9)], 1.15)
    M["fuego1"] = fuego("fuego1", [(0, "#FFC040", 3.2), (.5, "#FF8A00", 2.4), (1, "#FF4A00", 1.4)], 1.3)
    M["fuego2"] = fuego("fuego2", [(0, "#FFF6D8", 7.0), (.6, "#FFD060", 4.5), (1, "#FF9A14", 2.0)], 1.6)
    M["chispa"] = mat("chispa", "#000000", 1, emit="#FFB43A", fuerza=14.0)
    M["humo0"] = vapor("humo0", "#34323E", .80)
    M["humo1"] = vapor("humo1", "#77738A", .68)
    M["humo_g"] = vapor("humo_g", "#CFC8DA", .34)
    M["humo2"] = vapor("humo2", "#C4BFCE", .66)
    M["polvo"] = mat("polvo", "#CFC4B4", 1.0)
    M["polvo_n"] = vapor("polvo_n", "#D8CDBE", .46)
    M["yeso_c"] = mat("yeso_c", "#8A5B45", 1.0)
    M["quemado"] = mat("quemado", "#07060A", 1.0)
    M["mota"] = mat("mota", "#FFD9A8", 1.0, emit="#FFB878", fuerza=1.3)
    M["ascua"] = mat("ascua", "#000000", 1.0, emit="#FF5A14", fuerza=5.0)
    M["estela_m"] = vapor("estela_m", "#7A14FF", .97, .55)
    M["estela_c"] = vapor("estela_c", "#00B4D8", .97, .40)
    M["lata"] = mat("lata", "#D9DCE8", .3, .6)
    M["lata_v"] = mat("lata_v", "#1FBF6A", .45)
    M["sudadera"] = mat("sudadera", "#7E8294", .95)
    M["sudadera_o"] = mat("sudadera_o", "#5C6072", .95)
    return M


# ---------- cuarto (sitio fijo de jose.py; lo personal es de Carlos) ----------
def pantalla_relleno(M, mon, an, al):
    """si no llega textura: la web de las grapas y EN MI PC: FUNCIONA (P11), para que las pruebas no salgan en negro"""
    fondo = mat("pantalla_carlos", "#020203", 0.2, emit="#E9E2CF", fuerza=.55)
    plano("mon_pantalla", an, al, (0, 0.003, 0), fondo, mon, (math.pi / 2, 0, 0))
    ti, ve, bl = mat("mp_tinta", "#000000", 1, emit="#4A4438", fuerza=.5), mat("mp_verde", "#000000", 1, emit="#0E8F4C", fuerza=.9), mat("mp_bla", "#000000", 1, emit="#FFFFFF", fuerza=1.5)
    texto("mp_t", "GRAPAS AL POR MAYOR", .058, (0, -.001, al / 2 - .040), ti, mon)
    cajas("mp_grapa", [((.150, .001, .016), (0, -.001, .108)), ((.016, .001, .050), (-.067, -.001, .088)), ((.016, .001, .050), (.067, -.001, .088))], ti, mon)
    caja("mp_ok", (an, .001, .215), (0, -.0005, -al / 2 + .1075), ve, mon)
    texto("mp_o1", "EN MI PC:", .085, (0, -.002, -al / 2 + .172), bl, mon)
    texto("mp_o2", "FUNCIONA", .150, (0, -.002, -al / 2 + .068), bl, mon)
    return fondo


def pizarra(M):
    p = vacio("pizarra", (-0.24, PARED_Y - 0.012, 1.95), rot=(0, rad(-1.0), 0))
    b = mat("piz_b", "#1E2036", 0.6)
    caja("piz_h", (0.60, 0.012, 0.50), (0, 0, 0), b, p)
    for sx, sz, x, z in ((.63, .022, 0, .25), (.63, .022, 0, -.25), (.022, .52, -.305, 0), (.022, .52, .305, 0)):
        caja(f"piz_m{x}{z}", (sx, .026, sz), (x, -.004, z), M["metal"], p, bisel=.004)
    caja("piz_r", (.36, .05, .012), (.02, -.028, -.262), M["metal"], p, bisel=.003)
    y = -.0075
    n, r, a = (mat(k, c, .8) for k, c in (("rot_n", "#E9E6F4"), ("rot_r", "#FF6A54"), ("rot_a", "#58C8F0")))
    texto("piz_t", "VIERNES = DEPLOY", .092, (-.005, y, .185), n, p, rot=(math.pi / 2, rad(1.5), 0), fuente="DIN Condensed Bold.ttf")
    trazos("piz_sub", [[(-.215, .137), (-.05, .143), (.10, .135), (.215, .141)]], .009, r, p, y)
    # cajitas: web -> api -> datos
    def cj(x, z, w, h): return [(x - w / 2, z - h / 2), (x + w / 2 + .003, z - h / 2 - .003), (x + w / 2, z + h / 2), (x - w / 2 - .004, z + h / 2 + .002), (x - w / 2, z - h / 2)]
    trazos("piz_c", [cj(-.215, .055, .11, .075), cj(-.215, -.085, .11, .075)], .007, a, p, y)
    texto("piz_c1", "WEB", .055, (-.215, y, .052), a, p); texto("piz_c2", "API", .055, (-.215, y, -.088), a, p)
    trazos("piz_f", [[(-.235, .012), (-.237, -.040)], [(-.250, -.022), (-.237, -.044), (-.222, -.024)], [(-.195, -.042), (-.193, .010)], [(-.208, -.008), (-.193, .014), (-.178, -.006)]], .006, n, p, y)
    texto("piz_14", "14 visitas!!", .060, (-.165, y, -.180), r, p, rot=(math.pi / 2, rad(4), 0))
    # el cohete: anuncia el final sin decirlo
    coh = [(.0, .135), (.040, .085), (.045, .0), (.045, -.050), (-.045, -.050), (-.045, .0), (-.040, .085), (.0, .135)]
    T_ = lambda l: [(.145 + x * math.cos(-.30) - z * math.sin(-.30), -.020 + x * math.sin(-.30) + z * math.cos(-.30)) for x, z in l]
    trazos("piz_co", [T_(coh), T_([(.045, -.005), (.082, -.055), (.082, -.080), (.045, -.050)]), T_([(-.045, -.005), (-.082, -.055), (-.082, -.080), (-.045, -.050)])], .008, n, p, y)
    trazos("piz_co2", [T_(arco(0, .040, .019))], .007, a, p, y)
    trazos("piz_co3", [T_([(-.030, -.058), (-.018, -.105), (-.006, -.072), (.002, -.130), (.012, -.072), (.022, -.108), (.032, -.058)])], .008, r, p, y)
    return p


def monitor2(M, mp2=None):
    """segundo monitor, en vertical, en la mesa del fondo"""
    m = vacio("monitor2", (.235, .80, 1.225), rot=(rad(-2), 0, rad(13)))
    w, h = .305, .52
    caja("m2_marco", (w + .022, .026, h + .024), (0, .017, 0), M["negro"], m, bisel=.006)
    caja("m2_brazo", (.045, .045, .30), (0, .055, -.32), M["gris"], m, bisel=.006)
    caja("m2_pie", (.20, .17, .016), (.24, .85, .761), M["gris"], bisel=.005)
    if mp2:
        plano("m2_pant", w, h, (0, .002, 0), mp2, m, (math.pi / 2, 0, 0))
        return m
    plano("m2_pant", w, h, (0, .002, 0), mat("m2_fondo", "#020203", .2, emit="#0A0E1E", fuerza=.8), m, (math.pi / 2, 0, 0))
    cols = [mat(f"m2_c{i}", "#000000", 1, emit=c, fuerza=f) for i, (c, f) in enumerate((("#6C7BB8", .7), ("#5CE6FF", .9), ("#FF7AD9", .9), ("#5CFFA8", .9), ("#FFC94A", .9)))]
    rnd = random.Random(5)
    L = [[] for _ in cols]
    for r in range(17):
        x, sang = -w / 2 + .022, rnd.choice((0, 1, 1, 2, 2, 3))
        if r % 6 == 5: continue
        x += sang * .020
        for _ in range(rnd.randint(1, 3)):
            l = rnd.uniform(.025, .085)
            if x + l > w / 2 - .02: break
            L[rnd.choice((0, 0, 1, 2, 3, 4))].append(((l, .001, .010), (x + l / 2, 0, h / 2 - .030 - r * .028)))
            x += l + .010
    for i, l in enumerate(L):
        if l: cajas(f"m2_l{i}", l, cols[i], m)
    return m


def pegatina(name, forma, col, x, z, rot, padre, y, esc=1.0):
    """silueta con borde blanco, como una pegatina troquelada"""
    e = vacio(name, (x, y, z), padre, (0, rot, 0))
    for k, (g, m) in enumerate(((1.22, mat(name + "_b", "#FFFFFF", .5)), (1.0, mat(name + "_c", col, .5)))):
        n = len(forma)
        malla(f"{name}{k}", [(p[0] * g * esc, -.0006 * (k + 1), p[1] * g * esc) for p in forma], [tuple(range(n))], m, e)
    return e


def portatil(M):
    """cerrado y de pie en su soporte, con la tapa hacia la cámara: ahí van las pegatinas (inventadas, sin marcas)"""
    e = vacio("portatil", (.215, .645, .772), rot=(rad(-7), 0, rad(9)))
    caja("po_soporte", (.17, .075, .022), (0, .0, -.008), M["metal"], e, bisel=.004)
    caja("po_base", (.325, .011, .215), (0, .007, .112), M["gris"], e, bisel=.005)
    caja("po_tapa", (.325, .007, .215), (0, -.003, .112), mat("po_tapa", "#8E93A8", .4, .5), e, bisel=.003)
    y = -.0068
    est = [((.034 if i % 2 == 0 else .015) * math.sin(i * math.pi / 5), (.034 if i % 2 == 0 else .015) * math.cos(i * math.pi / 5)) for i in range(10)]
    pegatina("pg_est", est, "#FFC81E", -.115, .165, .2, e, y)
    pegatina("pg_cir", arco(0, 0, .030, n=14)[:-1], "#7B2BE8", .110, .160, 0, e, y)
    texto("pg_llave", "{ }", .036, (.110, y - .0022, .160), M["blanco"], e, fuente=MONO)
    pegatina("pg_hola", [(-.058, -.020), (.058, -.020), (.058, .020), (-.058, .020)], "#E8402C", -.010, .118, -.10, e, y)
    texto("pg_holat", "HOLA MUNDO", .034, (-.010, y - .0024, .117), M["blanco"], e, rot=(math.pi / 2, -.10, 0))
    # robot de pegatina
    pegatina("pg_rob", [(-.028, -.024), (.028, -.024), (.028, .020), (.006, .020), (.006, .032), (-.006, .032), (-.006, .020), (-.028, .020)], "#18C6B0", .100, .058, .12, e, y)
    for s in (-1, 1): caja(f"pg_ro{s}", (.011, .001, .011), (.100 + s * .012, y - .002, .060), M["negro"], e)
    caja("pg_rb", (.026, .001, .005), (.099, y - .002, .044), M["negro"], e)
    pegatina("pg_ray", [(-.004, .034), (.020, .034), (.006, .008), (.022, .008), (-.012, -.036), (-.002, -.004), (-.018, -.004)], "#2F7BFF", -.105, .055, -.1, e, y)
    return e


def posit(M, mon, al):
    p = vacio("posit", (.262, -.004, -al / 2 - .004), mon, (rad(5), rad(4), 0))
    mp = mat("posit", "#FFD93B", .9)
    vs = [(-.092, 0, .012), (.092, 0, .012), (.092, 0, -.075), (-.092, 0, -.075), (.092, -.012, -.168), (-.092, -.006, -.168)]
    malla("posit_h", vs, [(3, 2, 1, 0), (5, 4, 2, 3)], mp, p)
    t = mat("posit_t", "#1B1730", .9)
    texto("posit_1", "NO", .074, (0, -.003, -.040), t, p)
    texto("posit_2", "TOCAR", .074, (0, -.0065, -.112), t, p, rot=(math.pi / 2 - .09, 0, 0))
    return p


def cuarto(M, mp=None, mp2=None, hora="17:58"):
    R = {}
    caja("suelo", (6, 6, 0.1), (0, 0, -0.05), M["suelo"])
    for i in range(14):
        caja(f"junta{i}", (6, 0.008, 0.002), (0, -2.6 + i * 0.28, 0.0005), M["negro"])
    caja("pared", (6, 0.1, 2.9), (0, PARED_Y + 0.05, 1.4), M["pared"])
    caja("pared_d", (0.1, 6, 2.9), (2.25, 0, 1.4), M["pared"])
    caja("zocalo", (6, 0.02, 0.10), (0, PARED_Y - 0.01, 0.05), M["zocalo"], bisel=0.004)
    caja("zocalo_d", (0.02, 6, 0.10), (2.19, 0, 0.05), M["zocalo"], bisel=0.004)
    caja("alfombra", (2.0, 1.7, 0.016), (0.25, -0.35, 0.008), M["alfombra"], bisel=0.006)
    caja("alfombra_b", (1.86, 1.56, 0.004), (0.25, -0.35, 0.017), M["silla_m"])
    caja("alfombra_c", (1.80, 1.50, 0.005), (0.25, -0.35, 0.018), M["alfombra"])
    R["techo"] = techo(M)

    caja("moldura", (6, 0.05, 0.05), (0, PARED_Y - 0.03, 2.30), M["blanco"], bisel=0.008)
    caja("led_pared", (6, 0.014, 0.018), (0, PARED_Y - 0.03, 2.265), M["led_m"])

    # mesa en L
    caja("mesa_a", (2.3, 0.62, 0.035), (-0.55, 0.84, 0.735), M["mesa"], bisel=0.006)
    caja("mesa_b", (0.62, 1.05, 0.035), (-1.02, 0.06, 0.735), M["mesa"], bisel=0.006)
    caja("led_mesa", (2.28, 0.010, 0.012), (-0.55, 0.535, 0.712), M["led_c"])
    caja("cajonera", (0.56, 0.44, 0.68), (-1.02, -0.18, 0.375), M["mesa_osc"], bisel=0.008)
    for i in range(3):
        caja(f"cajon{i}", (0.50, 0.014, 0.195), (-1.02, -0.405, 0.15 + i * 0.215), M["gris"], bisel=0.005)
        caja(f"tirador{i}", (0.16, 0.014, 0.012), (-1.02, -0.418, 0.20 + i * 0.215), M["metal"], bisel=0.003)
    caja("pata_a", (0.04, 0.56, 0.72), (0.57, 0.84, 0.36), M["mesa_osc"])

    # monitor principal: mismo sitio y giro que el de José
    mon = vacio("monitor", (-0.30, 0.50, 1.30), rot=(rad(-3), 0, rad(20)))
    ANm, ALm = 0.74, 0.74 * 9 / 16
    caja("mon_marco", (ANm + 0.026, 0.028, ALm + 0.030), (0, 0.018, -0.002), M["negro"], mon, bisel=0.006)
    caja("mon_tras", (0.36, 0.05, 0.24), (0, 0.05, 0), M["gris"], mon, bisel=0.012)
    if mp: plano("mon_pantalla", ANm, ALm, (0, 0.003, 0), mp, mon, (math.pi / 2, 0, 0))
    else: mp = pantalla_relleno(M, mon, ANm, ALm)
    caja("mon_led", (0.02, 0.004, 0.004), (0, 0.002, -ALm / 2 - 0.010), M["led_c"], mon)
    caja("mon_brazo", (0.05, 0.05, 0.52), (-0.27, 0.70, 1.02), M["gris"], bisel=0.008)
    caja("mon_pie", (0.24, 0.20, 0.02), (-0.27, 0.70, 0.762), M["gris"], bisel=0.006)
    caja("mon_codo", (0.05, 0.16, 0.05), (-0.27, 0.62, 1.26), M["gris"], bisel=0.008)
    R["monitor"], R["pantalla"] = mon, mp
    R["posit"] = posit(M, mon, ALm)

    tec = vacio("teclado", (-0.36, 0.60, 0.768), rot=(rad(13), 0, rad(6)))
    caja("tec_base", (0.40, 0.15, 0.022), (0, 0, 0), M["negro"], tec, bisel=0.005)
    cols = ["#8B00FF", "#C400FF", "#4060FF", "#00B4FF", "#00FFFF", "#40FFB0"]
    R["teclas"] = [mat(f"tecla{i}", "#4A4860", 0.5, emit=c, fuerza=.28) for i, c in enumerate(cols)]
    for r in range(4):
        for k in range(15):
            caja(f"tk{r}_{k}", (0.021, 0.026, 0.014), (-0.184 + k * 0.0263, -0.050 + r * 0.033, 0.016), R["teclas"][min(5, k * 6 // 15)], tec, bisel=0.003, seg=1)

    R["pizarra"] = pizarra(M)
    R["monitor2"] = monitor2(M, mp2)
    portatil(M)

    # becario del mes: el marco es del cuarto, la foto es la suya
    cua = vacio("cuadro", (0.33, PARED_Y - 0.015, 1.97), rot=(0, rad(2.5), 0))
    caja("cu_marco", (0.27, 0.022, 0.35), (0, 0, 0), mat("dorado", "#C99A3A", 0.4, 0.5), cua, bisel=0.005)
    caja("cu_papel", (0.235, 0.004, 0.315), (0, -0.011, 0), mat("cu_papel", "#8F89A8", .8), cua)      # apagado: la frase de Carlos pasa por encima
    # debajo, la foto de verdad: José (capucha gris y gafas)
    jo = vacio("cu_jose", (0, -.013, .045), cua)
    caja("cj_f", (.17, .003, .17), (0, 0, 0), mat("cj_f", "#A98AE0", .8), jo)
    caja("cj_h", (.140, .003, .050), (0, -.0030, -.060), M["sudadera"], jo)
    caja("cj_c", (.112, .003, .120), (0, -.0036, .010), M["sudadera"], jo, bisel=.0012)
    caja("cj_i", (.082, .003, .092), (0, -.0045, .004), M["piel"], jo)
    caja("cj_p", (.082, .003, .026), (0, -.0052, .040), M["negro"], jo)
    for q in (-1, 1): caja(f"cj_g{q}", (.034, .003, .024), (q * .020, -.0055, .012), M["negro"], jo); caja(f"cj_l{q}", (.024, .003, .015), (q * .020, -.0062, .012), M["blanco"], jo)
    caja("cj_b", (.026, .003, .005), (0, -.0055, -.022), M["negro"], jo)
    # encima, la de Carlos: cuelga del celo de arriba a la derecha (origen del vacío), que es el único que aguanta
    fo = R["foto"] = vacio("cu_carlos", (.098, -.0215, .122), cua, (0, rad(-5), 0))
    g = vacio("cu_carlos_d", (-.078, 0, -.080), fo)
    caja("cu_papel2", (.158, .002, .168), (0, 0, 0), mat("cu_papel2", "#C6C1D4", .8), g)
    caja("cu_fondo", (.140, .002, .140), (0, -.0014, .006), mat("cu_f", "#7FD8C4", .8), g)
    caja("cu_hombros", (0.118, 0.002, 0.040), (0, -0.0028, -0.044), M["camisa_v"], g)
    caja("cu_cam", (0.034, 0.002, 0.040), (0, -0.0038, -0.044), M["camiseta"], g)
    caja("cu_cara", (0.066, 0.003, 0.072), (0, -0.0042, 0.010), M["piel"], g)
    caja("cu_gorro", (0.080, 0.005, 0.032), (0, -0.0050, 0.055), M["gorro"], g)
    caja("cu_vuelta", (0.088, 0.007, 0.015), (0, -0.0060, 0.042), M["gorro_v"], g)
    for q in (-1, 1): caja(f"cu_ojo{q}", (0.009, 0.003, 0.012), (q * .015, -0.0066, 0.018), M["iris"], g)
    caja("cu_big", (0.030, 0.003, 0.004), (0, -0.0066, 0.002), M["barba"], g)
    caja("cu_boca", (0.034, 0.003, 0.009), (0, -0.0066, -0.010), M["diente"], g)
    ce = mat("celo", "#E9D9A0", .3)
    caja("cu_celo1", (.050, .0012, .020), (.0, -.0035, .0), ce, fo, (0, rad(38), 0))
    R["celo2"] = caja("cu_celo2", (.050, .0012, .020), (-.154, -.0035, -.004), ce, fo, (0, rad(-36), 0))
    R["cuadro"] = cua
    texto("cu_t1", "BECARIO", 0.050, (0, -0.014, -0.078), M["negro"], cua, grosor=0.0005)
    texto("cu_t2", "DEL MES", 0.050, (0, -0.014, -0.121), M["negro"], cua, grosor=0.0005)

    caja("balda", (0.62, 0.20, 0.025), (0.32, PARED_Y - 0.10, 1.62), M["blanco"], bisel=0.004)
    prop("P_libros", (0.13, PARED_Y - 0.10, 1.633), 0, 0.85)
    caja("rel_c", (0.24, 0.07, 0.10), (0.42, PARED_Y - 0.13, 1.684), M["negro"], bisel=0.010)
    texto("rel_t", hora, 0.085, (0.42, PARED_Y - 0.167, 1.682), M["reloj"], fuente="DIN Alternate Bold.ttf", grosor=0.001)

    # ventana con el atardecer de la oficina: es el mismo minuto
    vx, vz, vw, vh = 1.22, 1.62, 0.86, 1.10
    M["tarde"] = atardecer("tarde", 516, 660, (.30, .50))
    bsdf(M["tarde"]).inputs["Emission Strength"].default_value = 1.15
    plano("ven_cielo", vw, vh, (vx, PARED_Y - 0.010, vz), M["tarde"], None, (math.pi / 2, 0, 0))
    for dx, dz, sx, sz in [(0, vh / 2, vw + .1, .05), (0, -vh / 2, vw + .16, .05), (-vw / 2, 0, .05, vh), (vw / 2, 0, .05, vh), (0, 0, .03, vh), (0, 0.10, vw, .03)]:
        caja(f"marco{dx}{dz}", (sx, 0.06, sz), (vx + dx, PARED_Y - 0.03, vz + dz), M["blanco"], bisel=0.006)

    # suelo: pizza, monopatín y planta
    R["caja"] = prop("P_cajapizza", (-0.36, -0.90, 0.022), 0.5, 1.0)
    R["porcion"] = prop("P_porcion", (-0.36, -0.90, 0.032), 0.9, 1.0)
    prop("P_planta", (1.72, 0.80, 0.0), 0.4, 1.2)
    mo = vacio("monopatin", (.13, -.63, .021), rot=(0, 0, rad(-24)))
    caja("mo_tabla", (.44, .135, .014), (0, 0, .067), M["gorro"], mo, bisel=.006)
    caja("mo_lija", (.42, .125, .002), (0, 0, .0745), M["negro"], mo)
    for s in (-1, 1):
        caja(f"mo_p{s}", (.085, .125, .012), (s * .245, 0, .083), M["gorro"], mo, (0, s * -.38, 0), bisel=.005)
        caja(f"mo_e{s}", (.030, .09, .022), (s * .15, 0, .044), M["metal"], mo, bisel=.004)
        for q in (-1, 1): cilindro(f"mo_r{s}{q}", .024, .026, (s * .15, q * .052, .024), M["zapa_r"], mo, (math.pi / 2, 0, 0), n=12)
    R["monopatin"] = mo
    # latas: la de la balda es la primera que nota que algo va mal
    R["latas"] = []
    for i, (p_, col, r_) in enumerate((((.580, PARED_Y - .10, 1.6335), "silla_m", (0, 0, 2.1)), ((.40, -1.02, .0515), "lata_v", (math.pi / 2, 0, .9)))):
        e = vacio(f"lata{i}", p_, rot=r_)
        torno(f"la_c{i}", [(.0005, 0), (.024, 0), (.030, .008), (.030, .104), (.025, .114), (.0005, .114)], M["lata"], e, 14)
        torno(f"la_f{i}", [(.0306, .022), (.0306, .092)], M[col], e, 14)
        cajas(f"la_r{i}", [((.010, .002, .040), (0, -.0310, .057), Matrix.Rotation(.5, 3, "Y"))], M["blanco"], e)
        R["latas"].append(e)
    perchero(M)
    return R


def perchero(M):
    """la sudadera gris de José, colgada en la pared de la derecha: él también vive aquí. Solo se ve en el plano del techo"""
    e = vacio("perchero", (2.185, .47, 1.78), rot=(0, 0, rad(-90)))
    caja("pe_tabla", (.30, .022, .060), (0, 0, 0), M["mesa_osc"], e, bisel=.005)
    for x in (-.09, .0, .09): caja(f"pe_g{x}", (.018, .055, .018), (x, -.035, -.004), M["metal"], e, bisel=.004)
    s_ = vacio("sudadera_jose", (0, -.090, -.075), e, (rad(3), rad(2), 0))
    lofter("su_cuerpo", [rect_red(.205, .070, -.640), rect_red(.215, .078, -.560), rect_red(.205, .070, -.300), rect_red(.195, .064, -.120), rect_red(.120, .052, -.020), rect_red(.060, .035, .010)], M["sudadera"], s_)
    lofter("su_bajo", [rect_red(.198, .066, -.690), rect_red(.206, .072, -.640), rect_red(.206, .072, -.625)], M["sudadera_o"], s_)
    lofter("su_capucha", [rect_red(.105, .060, -.190, -.030), rect_red(.128, .076, -.120, -.035), rect_red(.118, .072, -.030, -.028), rect_red(.070, .050, .022, -.014)], M["sudadera"], s_)
    lofter("su_hueco", [rect_red(.070, .012, -.150, -.106), rect_red(.092, .012, -.110, -.110), rect_red(.080, .012, -.050, -.100), rect_red(.040, .012, -.020, -.084)], M["sudadera_o"], s_)
    for q in (-1, 1):
        caja(f"su_manga{q}", (.105, .100, .470), (q * .225, .0, -.345), M["sudadera"], s_, (0, q * -.10, 0), bisel=.022)
        caja(f"su_puno{q}", (.085, .084, .055), (q * .249, .0, -.600), M["sudadera_o"], s_, (0, q * -.10, 0), bisel=.012)
        caja(f"su_cordon{q}", (.009, .009, .150), (q * .045, -.092, -.250), M["blanco"], s_, (rad(-3), 0, 0), bisel=.002)
    caja("su_bolsillo", (.210, .012, .130), (0, -.082, -.500), M["sudadera_o"], s_, bisel=.005)
    texto("su_logo", ">_", .085, (0, -.0800, -.350), M["negro"], s_, fuente=MONO, grosor=.002)
    return e


def contorno_hueco():
    """borde roto del agujero, en ejes de mundo alrededor de (0, 0): rectángulo de la torre con dientes"""
    rnd = random.Random(11)
    n = 22
    out = []
    for i in range(n):
        a = DOSPI * i / n
        c, s = math.cos(a), math.sin(a)
        r = min(.315 / max(abs(c), 1e-6), .235 / max(abs(s), 1e-6), .345)
        r *= rnd.uniform(.86, 1.0) if i % 2 else rnd.uniform(1.02, 1.17)
        out.append(V((r * c, r * s)))
    return out


def techo(M):
    """el techo de jose.py con el agujero ya cortado y tapado: 'tapa' (entera) y 'trozos' (los cascotes que caen)"""
    cu = contorno_hueco()
    n = len(cu)
    fuera = []
    for p in cu:
        k = min((3 - (HUECO.x if u else HUECO.y) * (1 if q > 0 else -1)) / abs(q) for u, q in ((1, p.x), (0, p.y)) if abs(q) > 1e-6)
        fuera.append(p * k)

    def corona(name, a, b, m_b, padre=None, loc=(0, 0, 0)):
        vs = [(p.x, p.y, z) for z in (0, .10) for l in (a, b) for p in l]
        k = len(a)
        fs, mi = [], []
        for i in range(k):
            j = (i + 1) % k
            fs += [(i, j, k + j, k + i), (2 * k + i, 3 * k + i, 3 * k + j, 2 * k + j), (i, 2 * k + i, 2 * k + j, j)]
            mi += [0, 0, 1]
        o = malla(name, vs, fs, M["pared"], padre, loc)
        o.data.materials.append(m_b)
        for p, q in zip(o.data.polygons, mi): p.material_index = q
        return normales(o)
    corona("techo", cu, fuera, M["yeso_c"], None, tuple(HUECO))
    # cuatro cajas por dentro de la losa cierran las esquinas que el abanico no cubre
    q = .55
    for k, (x0, x1, y0, y1) in enumerate(((-3, HUECO.x - q, -3, 3), (HUECO.x + q, 3, -3, 3), (HUECO.x - q, HUECO.x + q, -3, HUECO.y - q), (HUECO.x - q, HUECO.x + q, HUECO.y + q, 3))):
        caja(f"techo_q{k}", (x1 - x0, y1 - y0, .08), ((x0 + x1) / 2, (y0 + y1) / 2, TECHO_Z + .051), M["pared"])
    vs = [(p.x, p.y, 0) for p in cu]
    tapa = malla("techo_tapa", vs, [tuple(range(n))], M["pared"], None, tuple(HUECO))
    # cascotes: cuñas con un corte a media altura
    rnd = random.Random(4)
    medio = [p * rnd.uniform(.42, .62) for p in cu]
    grupos, i = [], 0
    while i < n:
        k = min(rnd.choice((2, 3, 3, 4)), n - i)
        grupos.append([cu[(i + q) % n] for q in range(k + 1)] + [medio[(i + q) % n] for q in reversed(range(k + 1))])
        i += k
    centro = [medio[q] for q in range(0, n, 2)]
    grupos += [[V((0, 0))] + centro[:6], [V((0, 0))] + centro[5:] + centro[:1]]
    trozos = []
    for k, g in enumerate(grupos):
        c = sum(g, V((0, 0))) / len(g)
        m_ = len(g)
        vs = [((p - c).x * .94, (p - c).y * .94, z) for z in (0, .055) for p in g]
        fs = [tuple(range(m_)), tuple(reversed(range(m_, 2 * m_)))] + [(q, (q + 1) % m_, m_ + (q + 1) % m_, m_ + q) for q in range(m_)]
        o = malla(f"cascote{k}", vs, fs, M["pared"], None, tuple(HUECO + V((c.x, c.y, 0))))
        o.data.materials.append(M["yeso_c"])
        for p in o.data.polygons:
            if p.index > 0: p.material_index = 1
        trozos.append((normales(o), c))
    # grietas que salen del agujero
    gr = []
    for k in range(0, n, 2):
        p, d = cu[k], cu[k].normalized()
        t = V((-d.y, d.x))
        q1 = p + d * rnd.uniform(.05, .10) + t * rnd.uniform(-.04, .04)
        q2 = q1 + d * rnd.uniform(.05, .14) + t * rnd.uniform(-.05, .05)
        w = .010
        for a, b, wa, wb in ((p, q1, w, w * .6), (q1, q2, w * .6, .001)):
            gr.append([a - t * wa, a + t * wa, b + t * wb, b - t * wb])
    grietas = malla("techo_grietas", [(p.x, p.y, -.0015) for g in gr for p in g], [(4 * k, 4 * k + 1, 4 * k + 2, 4 * k + 3) for k in range(len(gr))], M["negro"], None, tuple(HUECO))
    # cielo de verdad detrás: el mismo atardecer, visto hacia arriba
    M["cielo_alto"] = atardecer("cielo_alto", 640, 640, (.12, .10), False, 12)
    bsdf(M["cielo_alto"]).inputs["Emission Strength"].default_value = .46
    plano("cielo", 130, 130, (26, 30, 34), M["cielo_alto"], None, (math.pi, 0, 0))
    return dict(tapa=tapa, trozos=trozos, grietas=grietas)


# ---------- silla (la de jose.py) ----------
def silla(M):
    B = vacio("silla_base")
    for i in range(5):
        a = i * DOSPI / 5 + 0.3
        caja(f"si_p{i}", (0.30, 0.055, 0.035), (0.15 * math.cos(a), 0.15 * math.sin(a), 0.095), M["silla"], B, (0, 0.10, a), bisel=0.008)
        cilindro(f"si_r{i}", 0.032, 0.040, (0.29 * math.cos(a), 0.29 * math.sin(a), 0.036), M["negro"], B, (math.pi / 2, 0, a), n=10)
    cilindro("si_gas", 0.028, 0.26, (0, 0, 0.22), M["metal"], B)
    A_ = vacio("silla_asiento", (0, 0, 0.36), B)
    caja("si_as", (0.44, 0.50, 0.095), (0, -0.02, 0.05), M["silla"], A_, bisel=0.022)
    caja("si_as2", (0.24, 0.47, 0.02), (0, -0.03, 0.098), M["silla_b"], A_, bisel=0.008)
    for s in (-1, 1):
        caja(f"si_al{s}", (0.075, 0.46, 0.085), (s * 0.215, -0.03, 0.095), M["silla_m"], A_, (0, s * -0.25, 0), bisel=0.02)
        caja(f"si_br{s}", (0.040, 0.050, 0.23), (s * 0.285, 0.04, 0.17), M["negro"], A_, bisel=0.008)
        caja(f"si_ap{s}", (0.080, 0.27, 0.032), (s * 0.290, -0.02, 0.292), M["silla"], A_, bisel=0.012)
    R = vacio("silla_respaldo", (0, 0.23, 0.08), A_)
    caja("si_re", (0.44, 0.085, 0.74), (0, 0.03, 0.38), M["silla"], R, bisel=0.025)
    caja("si_re2", (0.30, 0.085, 0.24), (0, 0.03, 0.83), M["silla"], R, bisel=0.030)
    caja("si_fr", (0.085, 0.02, 0.80), (0, -0.018, 0.44), M["silla_b"], R, bisel=0.006)
    caja("si_tr", (0.10, 0.02, 0.86), (0, 0.078, 0.45), M["silla_b"], R, bisel=0.006)
    for s in (-1, 1):
        caja(f"si_l{s}", (0.075, 0.115, 0.58), (s * 0.225, -0.012, 0.36), M["silla_b"], R, (0, 0, s * 0.35), bisel=0.02)
        caja(f"si_lm{s}", (0.020, 0.120, 0.50), (s * 0.262, -0.018, 0.36), M["silla_m"], R, (0, 0, s * 0.35), bisel=0.008)
        caja(f"si_o{s}", (0.075, 0.110, 0.21), (s * 0.165, -0.014, 0.83), M["silla_m"], R, (0, 0, s * 0.45), bisel=0.02)
    return dict(base=B, asiento=A_, respaldo=R)


# ---------- la torre ----------
def ventilador(name, r, loc, padre, m_led, M, estela):
    """aro de luz fijo + rodete que gira (7 aspas) + disco que tapa el parpadeo cuando va muy rápido"""
    e = vacio(name, loc, padre)
    n = 20
    vs = [(q * math.cos(DOSPI * i / n), y, q * math.sin(DOSPI * i / n)) for y in (-.008, .008) for q in (r, r * .86) for i in range(n)]
    fs = []
    for i in range(n):
        j = (i + 1) % n
        fs += [(i, j, n + j, n + i), (2 * n + i, 3 * n + i, 3 * n + j, 2 * n + j), (i, 2 * n + i, 2 * n + j, j), (n + i, n + j, 3 * n + j, 3 * n + i)]
    normales(malla(name + "_aro", vs, fs, m_led, e))
    g = vacio(name + "_giro", (0, .002, 0), e)
    vs, fs = [], []
    for k in range(7):
        a = DOSPI * k / 7
        for (rr, da, y) in ((.20, -.30, -.006), (.84, -.10, -.005), (.84, .42, .006), (.20, .34, .006)):
            vs.append((r * rr * math.cos(a + da), y, r * rr * math.sin(a + da)))
        fs.append((4 * k, 4 * k + 1, 4 * k + 2, 4 * k + 3))
    malla(name + "_aspas", vs, fs, M["aspa"], g)
    cilindro(name + "_buje", r * .24, .016, (0, -.004, 0), M["chapa"], g, (math.pi / 2, 0, 0), n=10)
    caja(name + "_marca", (r * .12, .002, r * .12), (r * .10, -.013, 0), m_led, g)
    d = cilindro(name + "_disco", r * .85, .001, (0, -.011, 0), estela, e, (math.pi / 2, 0, 0), n=20)
    d.visible_shadow = False
    return g, d


def llama(name, r, m, padre, n=7):
    """gota de fuego hacia -Z, de largo 1 y radio r"""
    return torno(name, [(r * .55, .0), (r * .95, -.10), (r, -.24), (r * .78, -.45), (r * .42, -.72), (.001, -1.0)], m, padre, n)


def torre_pc(M):
    Q = {}
    e = Q["raiz"] = vacio("torre", (TX, TY, TZ), rot=(0, 0, TGIRO))
    a, f, h, g = TA, TF, TH, .012
    for x in (-1, 1):
        for y in (-1, 1): caja(f"to_pie{x}{y}", (.05, .04, .020), (x * (a / 2 - .05), y * (f / 2 - .035), .010), M["negro"], e, bisel=.004)
    z0 = .018
    alto = h - z0
    caja("to_base", (a, f, g), (0, 0, z0 + g / 2), M["chapa"], e, bisel=.004)
    caja("to_tapa", (a, f, g), (0, 0, h - g / 2), M["chapa"], e, bisel=.004)
    caja("to_tras", (a - .004, g, alto - .01), (0, f / 2 - g / 2, z0 + alto / 2), M["chapa"], e)
    for s in (-1, 1): caja(f"to_lado{s}", (g, f, alto - .01), (s * (a / 2 - g / 2), 0, z0 + alto / 2), M["chapa"], e, bisel=.003)
    # marco del cristal
    for s in (-1, 1):
        caja(f"to_mv{s}", (.020, .010, alto), (s * (a / 2 - .010), -f / 2, z0 + alto / 2), M["chapa"], e, bisel=.003)
    caja("to_mh1", (a, .010, .020), (0, -f / 2, h - .010), M["chapa"], e, bisel=.003)
    caja("to_mh0", (a, .010, .022), (0, -f / 2, z0 + .011), M["chapa"], e, bisel=.003)
    # rejilla de arriba: por ahí sale el humo
    cajas("to_rej", [((.012, .13, .004), (-.16 + i * .027, .0, h + .001)) for i in range(11)], M["negro"], e)
    # dentro
    caja("to_fondo", (a - .03, .008, alto - .03), (0, .066, z0 + alto / 2), M["chapa_i"], e)
    caja("to_faldon", (a - .03, .165, .066), (0, -.020, z0 + g + .034), M["chapa_i"], e, bisel=.004)
    texto("to_turbo", "TURBO", .062, (.085, -.1035, z0 + g + .033), M["rgb4"], e, rot=(math.pi / 2, .0, 0), grosor=.0006)
    cajas("to_turbo_r", [((.030, .002, .006), (-.02 + i * .012, -.1035, z0 + g + .046 - i * .013), Matrix.Rotation(-.5, 3, "Y")) for i in range(3)], M["rgb3"], e)
    caja("to_placa", (.225, .006, .335), (.098, .058, .295), M["placa"], e, bisel=.002)
    rnd = random.Random(2)
    cajas("to_chips", [((rnd.uniform(.014, .036), .008, rnd.uniform(.010, .024)), (rnd.uniform(-.01, .19), .052, rnd.uniform(.15, .44))) for _ in range(16)], M["gris"], e)
    # bomba del refrigerador
    cilindro("to_bomba", .036, .034, (.060, .036, .365), M["chapa"], e, (math.pi / 2, 0, 0), n=16)
    normales(malla("to_bomba_l", [(q * math.cos(DOSPI * i / 20), 0, q * math.sin(DOSPI * i / 20)) for q in (.033, .025) for i in range(20)], [(i, (i + 1) % 20, 20 + (i + 1) % 20, 20 + i) for i in range(20)], M["rgb3"], e, (.060, .018, .365)))
    for k in range(2): tubo(f"to_tubo{k}", [(.040 + k * .03, .020, .335), (.030 + k * .05, -.010, .30), (-.005 + k * .07, -.005, .40), (.0 + k * .09, .02, .478)], .0065, M["casco_g"], e)
    # memorias
    for i in range(4):
        caja(f"to_ram{i}", (.009, .030, .118), (.128 + i * .017, .036, .365), M["chapa"], e)
        caja(f"to_raml{i}", (.0095, .006, .118), (.128 + i * .017, .019, .365), M["rgb4"], e)
    # gráfica
    caja("to_gpu", (.250, .085, .056), (.088, .010, .205), M["gris"], e, bisel=.006)
    caja("to_gpul", (.220, .004, .009), (.088, -.0345, .216), M["rgb3"], e)
    caja("to_gpub", (.10, .003, .018), (.03, -.0345, .194), M["chapa"], e)
    M["estela"], Q["estela"], _ = aditivo("estela", CIAN, 0.0, 1.0)
    Q["giros"], Q["discos"] = [], []
    for i, z in enumerate((.420, .291, .162)):
        gi, di = ventilador(f"to_v{i}", .060, (-.132, -.078, z), e, M[f"rgb{i}"], M, M["estela"])
        Q["giros"].append(gi); Q["discos"].append(di)
        cajas(f"to_vm{i}", [((.128, .020, .006), (-.132, -.070, z + s * .0625)) for s in (-1, 1)], M["chapa_i"], e)
    # cristal: tinte y dos reflejos en diagonal
    M["cristal"], _, _ = aditivo("cristal", "#9FB6FF", .012, .86)
    M["reflejo"], _, _ = aditivo("reflejo", "#C9D4FF", .055)
    y = -f / 2 - .001
    c = plano("to_cristal", a - .036, alto - .038, (0, y, z0 + alto / 2), M["cristal"], e, (math.pi / 2, 0, 0))
    for k, (x0, w) in enumerate(((-.02, .055), (.055, .016))):
        q = malla(f"to_ref{k}", [(x0 - .10, y - .001, .045), (x0 - .10 + w, y - .001, .045), (x0 + .10 + w, y - .001, .478), (x0 + .10, y - .001, .478)], [(0, 1, 2, 3)], M["reflejo"], e)
        q.visible_shadow = False
    c.visible_shadow = False
    # botón de encendido y toberas
    caja("to_boton", (.022, .003, .008), (a / 2 - .045, -f / 2 - .006, h - .010), M["led_b"], e)
    for x in (-.13, 0, .13):
        torno(f"to_tob{x}", [(.022, .020), (.040, -.006), (.036, -.006), (.018, .018)], M["metal"], e, 10, (x, 0, 0))
    # fuego
    Q["llamas"] = []
    for i, x in enumerate((-.13, 0, .13)):
        for k, r in enumerate((.075, .050, .026)):
            o = llama(f"fuego{i}{k}", r, M[f"fuego{k}"], e, 7 - k)
            o.location = (x, 0, .004)
            o.visible_shadow = False
            Q["llamas"].append((o, i, k))
    return Q


def patito(M):
    """patito de goma con gafas de sol: viaja encima de la torre. Mira a -X local; origen en la base"""
    e = vacio("patito")
    def bola(n, r, loc, esc, m, sub=2):
        me = bpy.data.meshes.new(n); bm = bmesh.new()
        bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=r); bm.to_mesh(me); bm.free()
        o = bpy.data.objects.new(n, me); bpy.context.scene.collection.objects.link(o)
        me.materials.append(m); o.parent, o.location, o.scale = e, loc, esc
        return o
    bola("pa_cuerpo", .036, (.006, 0, .027), (1.18, .92, .76), M["pato"])
    caja("pa_cola", (.026, .030, .012), (.050, 0, .043), M["pato"], e, (0, -.7, 0), bisel=.005)
    bola("pa_cabeza", .026, (-.014, 0, .072), (1, 1, .98), M["pato"])
    caja("pa_pico", (.022, .024, .008), (-.044, 0, .066), M["pico"], e, (0, -.12, 0), bisel=.003)
    for s in (-1, 1):
        caja(f"pa_ala{s}", (.040, .010, .024), (.012, s * .032, .032), M["pato"], e, (0, -.25, 0), bisel=.004)
        caja(f"pa_gafa{s}", (.006, .022, .014), (-.0385, s * .013, .079), M["negro"], e, bisel=.002)
        caja(f"pa_pat{s}", (.030, .003, .005), (-.024, s * .0255, .082), M["negro"], e)
    caja("pa_puente", (.005, .012, .005), (-.040, 0, .083), M["negro"], e)
    return e


# ---------- Carlos ----------
NB = 11


def forma_boca(w, ot, ob, sonrisa=0.0, sesgo=0.0, cuad=2.0, g=0.0022):
    """lista de (x, z_sup, z_inf) relativa al centro de la boca (igual que José)"""
    out = []
    for i in range(NB):
        u = -1 + 2 * i / (NB - 1)
        c = sonrisa * (u * u - .4) + sesgo * u + max(0, sesgo) * .6 * max(0, u) ** 2
        k = (1 - abs(u) ** cuad) ** (1 / cuad)
        out.append((w * u, c + g + ot * k, c - g - ob * k))
    return out


BOCAS = dict(
    sonrisa=forma_boca(.050, .001, .009, .020, .003),
    feliz=forma_boca(.054, .002, .027, .020, .002, 2.4),
    a=forma_boca(.040, .010, .034, .004, .002),
    e=forma_boca(.046, .008, .020, .010, .002, 2.6),
    o=forma_boca(.024, .016, .026, .000, .000),
    panico=forma_boca(.048, .016, .046, -.008, .000, 3.2),
    asombro=forma_boca(.031, .020, .050, -.002, .000, 2.3),
    mueca=forma_boca(.046, .005, .010, -.010, .000, 3.4),
)
BASE_BOCA = forma_boca(.036, .0, .0, .004, .0)


def boca(M, padre):
    def tira(name, vsde, m, y):
        fs = [(i, i + 1, NB + i + 1, NB + i) for i in range(NB - 1)]
        o = malla(name, vsde(BASE_BOCA), fs, m, padre, (0, y, 0))
        o.shape_key_add(name="Basis")
        for k, f in BOCAS.items():
            sk = o.shape_key_add(name=k)
            sk.slider_max = 2
            for i, v in enumerate(vsde(f)): sk.data[i].co = v
        return o

    def hueco(f): return [(x, 0, zi) for x, zs, zi in f] + [(x, 0, zs) for x, zs, zi in f]
    def labio(f): return [(x * 1.13, 0, zi - .0045) for x, zs, zi in f] + [(x * 1.13, 0, zs + .0035) for x, zs, zi in f]
    def diente(f):
        r = [(x * .93, 0, zs - min(.013, max(0, (zs - zi) - .004) * .55)) for x, zs, zi in f]
        return r + [(x * .93, 0, zs - .0008) for x, zs, zi in f]
    def lengua(f):
        c = f[NB // 2]
        alto = max(0, (c[1] - c[2]) - .012) * .36
        r = [(x * .74, 0, max(zi, c[2]) + .001) for x, zs, zi in f]
        return r + [(x * .74, 0, b[2] + alto * math.sqrt(max(0, 1 - (2 * i / (NB - 1) - 1) ** 2))) for i, ((x, zs, zi), b) in enumerate(zip(f, r))]
    return [tira("b_labio", labio, M["labio"], -.0008), tira("b_hueco", hueco, M["boca"], -.0020),
            tira("b_lengua", lengua, M["lengua"], -.0028), tira("b_diente", diente, M["diente"], -.0034)]


Z_OJO, Y_CARA = 0.178, -0.120


def rect_red(w, d, z, dy=0.0, k=.42):
    """contorno de 16 puntos: rectángulo con esquinas matadas"""
    cw, cd = w * (1 - k), d * (1 - k)
    p = [(-cw, -d), (-cw * .33, -d), (cw * .33, -d), (cw, -d), (w, -cd), (w, -cd * .33), (w, cd * .33), (w, cd),
         (cw, d), (cw * .33, d), (-cw * .33, d), (-cw, d), (-w, cd), (-w, cd * .33), (-w, -cd * .33), (-w, -cd)]
    return [(x, y + dy, z) for x, y in p]


def gorro(M, padre):
    """gorro de lana con vuelta acanalada; origen en la frente-coronilla, para poder torcerlo"""
    e = vacio("gorro", (0, .004, .286), padre, (rad(-7), 0, 0))
    lofter("go_copa", [rect_red(.139, .132, .010), rect_red(.145, .138, .045, .003), rect_red(.140, .134, .090, .012), rect_red(.112, .110, .130, .028), rect_red(.066, .068, .152, .046), rect_red(.020, .022, .158, .056)], M["gorro"], e)
    lofter("go_dentro", [rect_red(.140, .133, -.022), rect_red(.137, .130, .02)], M["gorro_v"], e, False)
    b = rect_red(.147, .140, 0, 0, .34)
    li, lj = [], []
    n = len(b)
    for i in range(n):                       # canalé: barritas alrededor
        a, c = V(b[i]), V(b[(i + 1) % n])
        d = c - a
        q = max(1, round(d.length / .021))
        for j in range(q):
            m_ = a + d * ((j + .5) / q)
            g = Matrix.Rotation(math.atan2(d.y, d.x), 3, "Z")
            (li if (i + j) % 2 else lj).append(((d.length / q * .92, .020, .060), (m_.x, m_.y, .006), g))
    cajas("go_vuelta1", li, M["gorro_v"], e, .005); cajas("go_vuelta2", lj, M["gorro_v"], e, .005)
    et = caja("go_etiqueta", (.036, .004, .026), (.070, -.1535, .006), M["blanco"], e, bisel=.002)
    texto("go_et", "</>", .018, (.070, -.1565, .006), M["negro"], e, fuente=MONO)
    return e


def camisa(M, padre):
    """sobrecamisa abierta: piel con grosor, el delantero deja ver la camiseta"""
    def anillo(w, d, a, z, dy=0.0, c=.045):
        p = [(-a, -d - .012), (-w + c, -d - .008), (-w, -d + c), (-w, 0), (-w, d - c), (-w + c, d), (0, d + .004), (w - c, d), (w, d - c), (w, 0), (w, -d + c), (w - c, -d - .008), (a, -d - .012)]
        return [(x, y + dy, z) for x, y in p]
    an = [anillo(.216, .150, .118, .100), anillo(.212, .147, .108, .20), anillo(.222, .144, .096, .33), anillo(.228, .143, .086, .44), anillo(.205, .137, .074, .505), anillo(.150, .118, .060, .548, .004, .04)]
    n = len(an[0])
    vs = [p for a in an for p in a]
    fs = [(r * n + i, r * n + i + 1, (r + 1) * n + i + 1, (r + 1) * n + i) for r in range(len(an) - 1) for i in range(n - 1)]
    o = normales(malla("t_camisa", vs, fs, M["camisa"], padre))
    if o.data.polygons[6].normal.y < 0:      # la espalda tiene que mirar hacia fuera
        o.data.flip_normals()
    s = o.modifiers.new("grosor", "SOLIDIFY"); s.thickness, s.offset = .014, 1
    uv_metros(o, .135)
    for q in (-1, 1):                        # cuello de la camisa
        c = caja(f"t_solapa{q}", (.066, .014, .078), (q * .094, -.143, .505), M["camisa"], padre, (rad(-20), q * -.42, q * -.12), bisel=.004)
        uv_metros(c, .135)
    c = caja("t_cuello_c", (.235, .020, .065), (0, .118, .560), M["camisa"], padre, (rad(8), 0, 0), bisel=.006); uv_metros(c, .135)
    c = caja("t_bolsillo", (.075, .008, .080), (.152, -.166, .385), M["camisa_v"], padre, (0, 0, .05), bisel=.004)
    return o


def cascos(M, padre):
    """auriculares al cuello: los cascos cuelgan sobre el pecho y la diadema pasa por detrás de la nuca"""
    e = vacio("cascos", (0, 0, 0), padre)
    tubo("ca_diadema", [(-.112, -.158, .500), (-.148, -.120, .565), (-.168, -.02, .588), (-.150, .105, .592), (-.07, .172, .590), (.07, .172, .590), (.150, .105, .592), (.168, -.02, .588), (.148, -.120, .565), (.112, -.158, .500)], .0125, M["casco"], e)
    M["casco_led"] = mat("casco_led", "#000000", .5, emit=CIAN, fuerza=3.0)
    for s in (-1, 1):
        c = vacio(f"casco{s}", (s * .108, -.176, .455), e, (rad(-8), 0, s * .22))
        cilindro(f"ca_a{s}", .049, .026, (0, -.006, 0), M["casco"], c, (math.pi / 2, 0, 0), n=16)
        cilindro(f"ca_b{s}", .046, .018, (0, .014, 0), M["casco_g"], c, (math.pi / 2, 0, 0), n=16)
        normales(malla(f"ca_l{s}", [(q * math.cos(DOSPI * i / 16), 0, q * math.sin(DOSPI * i / 16)) for q in (.037, .029) for i in range(16)], [(i, (i + 1) % 16, 16 + (i + 1) % 16, 16 + i) for i in range(16)], M["casco_led"], c, (0, -.0200, 0)))
    return e


def taza(M):
    """la taza enorme: "SENIOR" (el becario). Origen en el centro del cuerpo; el asa mira a +X"""
    e = vacio("taza")
    r, h = TAZA_R, TAZA_H
    torno("ta_cuerpo", [(.0005, -h / 2), (r * .94, -h / 2), (r, -h / 2 + .008), (r, h / 2 - .004), (r - .003, h / 2), (r - .008, h / 2), (r - .009, h / 2 - .02), (r - .009, -h / 2 + .012), (.0005, -h / 2 + .012)], M["taza"], e, 20)
    cilindro("ta_cafe", r - .009, .004, (0, 0, h / 2 - .026), M["cafe"], e, n=20)
    cajas("ta_asa", [((.052, .020, .017), (r + .020, 0, .040)), ((.052, .020, .017), (r + .020, 0, -.040)), ((.017, .020, .097), (r + .046, 0, 0))], M["taza"], e, .005)
    texto_curvo("ta_txt", "SENIOR", .059, r, M["taza_t"], e, .008, -.60)
    texto_curvo("ta_txt2", "(CASI)", .030, r, M["taza_t"], e, -.045, -.60)
    return e


def carlos(M):
    P = {}
    t = P["torso"] = vacio("torso")
    caja("t_cadera", (0.33, 0.24, 0.17), (0, 0, 0.03), M["vaquero"], t, bisel=0.03)
    caja("t_tripa", (0.385, 0.265, 0.25), (0, 0, 0.225), M["camiseta"], t, bisel=0.035)
    caja("t_pecho", (0.41, 0.255, 0.22), (0, 0.005, 0.415), M["camiseta"], t, bisel=0.045)
    caja("t_cuello", (0.25, 0.22, 0.06), (0, 0.01, 0.530), M["camiseta"], t, bisel=0.03)
    P["cuello"] = caja("t_cuello2", (0.125, 0.125, 0.16), (0, 0.0, 0.575), M["piel"], t, bisel=0.02)
    for q, c in ((-1, "["), (1, "]")): texto(f"t_logo{q}", c, 0.150, (q * .031 - .008, -0.1345, 0.300), M["negro"], t, fuente=MONO, grosor=0.002)
    camisa(M, t)
    P["cascos"] = cascos(M, t)

    h = P["cabeza"] = vacio("cabeza")
    caja("c_craneo", (0.252, 0.235, 0.315), (0, 0, 0.165), M["piel"], h, bisel=0.012)
    md = P["mandibula"] = vacio("mandibula", (0, 0, 0.040), h)
    caja("c_mandibula", (0.2505, 0.234, 0.066), (0, 0, 0), M["piel"], md, bisel=0.012)
    caja("c_nariz", (0.038, 0.032, 0.050), (0, -0.130, 0.120), M["nariz"], h, (0.18, 0, 0), bisel=0.007)
    for s in (-1, 1):
        caja(f"c_oreja{s}", (.026, .048, .066), (s * .134, .004, .165), M["nariz"], h, (0, 0, s * -.25), bisel=.008)
        for k, (x, z) in enumerate(((.050, .126), (.066, .134), (.080, .122))):
            caja(f"peca{s}{k}", (.0065, .003, .0065), (s * x, Y_CARA - .0008, z), M["peca"], h, bisel=.001)
        # patillas
        caja(f"c_patilla{s}", (.012, .040, .085), (s * .1275, -.050, .238), M["pelo"], h, bisel=.004)
    # la barba de cuatro pelos y el bigotillo a medio crecer
    for k, (x, l, a) in enumerate(((-.022, .026, .16), (-.006, .034, -.05), (.010, .028, .12), (.026, .020, -.22))):
        caja(f"pelo_b{k}", (.0058, .0058, l), (x, -.1195, -.020 - l / 2), M["barba"], md, (.16, a, 0))
    P["bigote"] = vacio("bigote", (0, Y_CARA - .002, .0885), h)
    for s in (-1, 1):
        for k in range(4):
            caja(f"big{s}{k}", (.0050, .004, .013), (s * (.010 + k * .0088), 0, -.002 - k * .0012), M["barba"], P["bigote"], (0, s * (.35 + .16 * k), 0))
    # pelo que asoma por debajo del gorro
    caja("c_pelo", (0.262, 0.246, 0.070), (0, 0.001, 0.296), M["pelo"], h, bisel=0.012)
    caja("c_nuca", (0.257, 0.040, 0.130), (0, 0.108, 0.215), M["pelo"], h, bisel=0.012)
    P["pelo"] = []
    for i, (x, w, l, a) in enumerate([(-.106, .034, .040, .10), (-.080, .040, .026, .24), (-.046, .040, .020, -.14), (.088, .036, .020, .20), (.112, .028, .034, -.08)]):
        e = vacio(f"mechon{i}", (x, -0.112, .276), h, (0, a, 0))
        q = .30
        malla(f"mech{i}", [(-w / 2, -.022, 0), (w / 2, -.022, 0), (w * q / 2, -.018, -l), (-w * q / 2, -.018, -l),
                           (-w / 2, .020, 0), (w / 2, .020, 0), (w * q / 2, -.006, -l), (-w * q / 2, -.006, -l)],
              [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], M["pelo"], e)
        P["pelo"].append((e, a))
    # remolino de la coronilla: solo se ve cuando el gorro salta
    for k, (x, y, a) in enumerate(((-.03, .01, -.35), (.01, -.02, .10), (.045, .02, .45))):
        malla(f"remo{k}", [(-.018, -.012, 0), (.018, -.012, 0), (.018, .012, 0), (-.018, .012, 0), (.012 * a * 3, .0, .045)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], M["pelo"], h, (x, y, .328))
    P["ojos"], P["iris"], P["parp"], P["parpi"], P["cejas"] = [], [], [], [], []
    for s in (-1, 1):
        o = vacio(f"ojo{s}", (s * 0.062, Y_CARA - 0.003, Z_OJO), h)
        caja(f"ojo_b{s}", (0.058, 0.008, 0.052), (0, 0, 0), M["ojo"], o, bisel=0.004)
        ir = vacio(f"iris{s}", (0, -0.005, 0), h)
        caja(f"iris_c{s}", (0.026, 0.004, 0.030), (0, 0, 0), M["iris"], ir, bisel=0.002)
        caja(f"iris_b{s}", (0.008, 0.002, 0.009), (0.005, -0.0025, 0.007), M["led_b"], ir)
        pa = vacio(f"parp{s}", (s * 0.062, Y_CARA - 0.006, Z_OJO + 0.028), h)
        caja(f"parp_c{s}", (0.064, 0.016, 0.056), (0, 0, -0.028), M["parpado"], pa)
        pi = vacio(f"parpi{s}", (s * 0.062, Y_CARA - 0.006, Z_OJO - 0.028), h)
        caja(f"parpi_c{s}", (0.064, 0.014, 0.056), (0, 0, 0.028), M["parpado"], pi)
        ce = vacio(f"ceja{s}", (s * 0.062, Y_CARA - 0.007, 0.230), h)
        caja(f"ceja_c{s}", (0.070, 0.014, 0.016), (0, 0, 0), M["pelo"], ce, bisel=0.004)
        P["ojos"].append(o); P["iris"].append(ir); P["parp"].append(pa); P["parpi"].append(pi); P["cejas"].append(ce)
    b = P["boca_e"] = vacio("boca", (0.003, Y_CARA - 0.0005, 0.060), h)
    P["boca"] = boca(M, b)
    P["gorro"] = gorro(M, h)

    # brazos: manga de cuadros remangada en el codo y antebrazo de piel
    P["brazo"], P["ante"], P["mano"] = {}, {}, {}
    for lado, k in ((-1, "izq"), (1, "der")):
        P["brazo"][k] = hueso("brazo_" + k, 0.25, 0.125, 0.125, M["camisa"], 0.03)
        uv_metros(bpy.data.objects["brazo_" + k + "_c"], .135)
        a = P["ante"][k] = vacio("ante_" + k)
        caja("an_piel" + k, (.076, .250, .068), (0, .125, 0), M["piel"], a, bisel=.018)
        mu = malla("an_mu" + k, *esfera(.0375), M["piel"], a, (0, .262, 0), liso=True)
        v = caja("an_vuelta" + k, (.124, .062, .118), (0, .036, 0), M["camisa_v"], a, bisel=.014)
        q = P["mano"][k] = mano("mano_" + k, lado, M["piel"], M["camisa"], largo_manga=0.05)
        for x in ("_puno", "_manga", "_muneca"): bpy.data.objects.remove(bpy.data.objects["mano_" + k + x])
        q["raiz"].scale = (MANO_ESC,) * 3
    caja("an_pulsera", (.082, .016, .074), (0, .215, 0), M["zapa_r"], P["ante"]["izq"], bisel=.004)
    P["muslo"], P["espin"], P["pie"] = {}, {}, {}
    for k in ("izq", "der"):
        P["muslo"][k] = hueso("muslo_" + k, 0.40, 0.155, 0.155, M["vaquero"], 0.03)
        P["espin"][k] = hueso("espin_" + k, 0.34, 0.125, 0.125, M["vaquero"], 0.025)
        caja("vuelta_" + k, (.138, .045, .138), (0, .335, 0), M["vuelta"], P["espin"][k], bisel=.010)
        f = P["pie"][k] = vacio("pie_" + k)       # origen en el tobillo, +Y hacia la punta, +Z empeine
        caja("z_a" + k, (0.112, 0.27, 0.085), (0, 0.065, -0.030), M["zapa"], f, bisel=0.022)
        caja("z_t" + k, (0.108, 0.10, 0.10), (0, -0.020, 0.030), M["zapa"], f, bisel=0.02)
        caja("z_k" + k, (0.088, 0.080, 0.10), (0, -0.018, 0.075), M["calcetin"], f, bisel=0.012)
        caja("z_s" + k, (0.120, 0.285, 0.032), (0, 0.065, -0.082), M["suela"], f, bisel=0.008)
        caja("z_p" + k, (0.104, 0.05, 0.040), (0, 0.185, -0.045), M["blanco"], f, bisel=0.012)
        caja("z_l" + k, (0.115, 0.09, 0.012), (0, 0.05, -0.060), M["zapa_r"], f, bisel=0.003)
        for i in range(3):
            caja(f"z_c{i}{k}", (0.06, 0.010, 0.008), (0, 0.045 + i * 0.030, 0.015 - i * 0.003), M["zapa_r"], f, bisel=0.002)
    P["taza"] = taza(M)
    P["gotas"] = [caja(f"gota{i}", (.015,) * 3, (0, 0, -1), M["gota"], bisel=.003) for i in range(22)]
    for o in P["gotas"]: o.visible_shadow = False
    # hollín
    P["hollin"] = [(m, x) for m, x in ((con_hollin(M["piel"], h, .97, 7, True), 1.0), (con_hollin(M["nariz"], h, .97, 9), 1.0), (con_hollin(M["gorro"], h, .85, 7), .60), (con_hollin(M["gorro_v"], h, .85, 7), .64),
                                       (con_hollin(M["camiseta"], t, .85, 6), .72), (con_hollin(M["camisa"], t, .80, 6), .55), (con_hollin(M["camisa_v"], t, .8, 6), .55), (con_hollin(M["taza"], P["taza"], .8, 9), .42))]
    return P


# ---------- posturas ----------
# Manos (mi = izquierda, la de la taza; md = derecha): muñeca en (hacia fuera, adelante, altura sobre la cadera); d = hacia dónde van los dedos,
# n = hacia dónde mira el dorso, p = hacia dónde sale el codo (todas en fuera, adelante, arriba); c = (índice ×2, resto ×2, separación, pulgar x, pulgar z).
# Pies: (adelante, altura del tobillo). Cabeza: cab_pit negativo = hacia arriba. "sigue" = cuánto persigue con la cabeza y los ojos a la torre.
PUNO = (-1.35, -1.35, -1.35, -1.35, 0, 0, 0)
FLOJA = (-.35, -.45, -.45, -.55, .02, -.30, -.58)
APOYO = V((-.304, .012, .338))      # muñeca, en ejes del asiento, con la palma encima del reposabrazos derecho
APOYADA = (-.05, -.08, -.05, -.08, .02, -.08, -.38)          # palma plana sobre el reposabrazos
TRANQUILO = dict(
    silla_x=X0, yaw=13, resp=19, torso=17, salto=0, cab_yaw=32, cab_pit=-5, cab_rol=5, cuello=0, sigue=0, sigue_ojos=0,
    parp=.16, parpi=.20, ojo_x=1.0, ojo_z=1.0, ojo_y=0, iris=1.0, mir_x=-.004, mir_z=0,
    ceja_i=.008, ceja_d=.005, ceja_ri=5, ceja_rd=3,
    sonrisa=1.0, feliz=0, panico=0, asombro=0, mueca=0, cierra=0,
    mi=(.290, .085, .300), di=(.10, 1, .12), ni=(1, -.10, 0), pi_=(.75, -.55, -.75), ci=PUNO, taza_r=0,
    md=(.285, .150, .188), dd=(-.02, 1, -.02), nd=(.15, 0, 1), pd_=(.80, -.60, -.30), cd=APOYADA, apoya=1, taza_p=0,
    ti=(.270, .119), td=(.335, .119), gi=0, gd=0, lat_i=.070, lat_d=.070,
    gorro_r=0, gorro_p=0, gorro_z=0, temblor=0, vida=1)


def _p(**k): return {**TRANQUILO, **({"apoya": 0} if "md" in k else {}), **k}      # si dice dónde va la mano derecha, ya no está en el reposabrazos


POSES = dict(
    tranquilo=TRANQUILO,
    # gesticula con la derecha mientras habla
    habla=_p(resp=15, torso=11, cab_yaw=38, cab_pit=-7, cab_rol=3, feliz=.35, sonrisa=.65, ceja_i=.016, ceja_d=.014, ceja_ri=8, ceja_rd=6, parp=.08,
             md=(.150, .400, .400), dd=(.35, .85, .45), nd=(.95, .25, -.50), pd_=(.9, -.5, -.5), cd=(-.15, -.20, -.28, -.35, .10, 0, .3)),
    bebe=_p(resp=20, torso=18, cab_yaw=34, cab_pit=-14, cab_rol=0, parp=.80, parpi=.30, sonrisa=.2, mi=(.300, .075, .612), di=(-1, .12, 0), ni=(.12, 1, 0), pi_=(1, .3, -1), taza_p=-38),
    reclinado=_p(resp=29, torso=29, cab_yaw=34, cab_pit=-7, cab_rol=7, parp=.34, parpi=.24, ceja_ri=-3, ceja_rd=8, ceja_d=.014, ceja_i=.002,
                 md=(.150, -.430, .600), dd=(-.90, -.35, .15), nd=(.0, -1, .20), pd_=(.75, .90, .25), mi=(.290, .130, .300), ti=(.285, .119), td=(.36, .119)),
    senala=_p(resp=10, torso=3, cab_yaw=24, cab_pit=-8, cab_rol=-2, feliz=1.0, sonrisa=0, parp=.05, ceja_i=.018, ceja_d=.018, ceja_ri=8, ceja_rd=8, mir_x=-.008, mir_z=.003,
              md=(.360, .060, .470), dd=(.25, .80, .50), nd=(.95, .10, .30), pd_=(.8, -.6, -.9), cd=(-.02, -.04, -1.40, -1.45, 0, 0, .45)),
    pulgar=_p(resp=13, torso=8, cab_yaw=44, cab_pit=-6, cab_rol=7, feliz=1.0, sonrisa=0, parp=.10, parpi=.34, ceja_i=.014, ceja_d=.014,
              md=(.170, .400, .480), dd=(-.25, .95, .05), nd=(1, .25, 0), pd_=(.9, -.4, -.7), cd=(-1.4, -1.5, -1.4, -1.5, 0, 0, .95)),
    # se le borra la sonrisa: mira la torre
    escama=_p(resp=8, torso=4, cab_yaw=30, cab_pit=6, cab_rol=-4, sigue=.75, sigue_ojos=1, sonrisa=.12, mueca=.75, parp=.04, parpi=.04, iris=.86, ceja_i=.012, ceja_d=.018, ceja_ri=16, ceja_rd=12,
              mi=(.290, .150, .270)),
    susto=_p(silla_x=X0 + .25, yaw=20, resp=13, torso=13, cab_yaw=34, cab_pit=-4, cab_rol=-5, sigue=.55, sigue_ojos=1, sonrisa=0, panico=1.0, parp=0, parpi=0, ojo_x=1.12, ojo_z=1.38, ojo_y=.006, iris=.68,
             ceja_i=.030, ceja_d=.028, ceja_ri=22, ceja_rd=22, mi=(.440, .110, .330), di=(.45, .85, .10), taza_r=-16, pi_=(1, -.5, -.3),
             md=(.420, .080, .860), dd=(.30, .15, 1), nd=(.25, -1, .1), pd_=(1, -.3, -.7), cd=(.10, -.12, .08, -.16, .16, 0, .35), ti=(.30, .119), td=(.34, .119), temblor=1, vida=0),
    # se agacha y se tapa la cabeza
    agacha=_p(silla_x=X0 + .28, yaw=16, resp=9, torso=-30, cab_yaw=40, cab_pit=32, cab_rol=-6, sonrisa=0, mueca=1.1, parp=1.0, parpi=.35, ceja_i=-.012, ceja_d=-.012, ceja_ri=16, ceja_rd=16,
              md=(.235, .360, .760), dd=(-.30, .50, .80), nd=(1, 0, .35), pd_=(1, -.10, -.10), cd=(-.15, -.20, -.15, -.20, .14, 0, 0), mi=(.350, .260, .250), ti=(.27, .119), td=(.33, .119), temblor=1, vida=0),
    # boquiabierto mirando al techo, brazos caídos y la taza ladeándose
    boquiabierto=_p(silla_x=X0 + .27, yaw=18, resp=35, torso=14, cab_yaw=34, cab_pit=-30, cab_rol=3, cuello=.030, sigue=1, sigue_ojos=1, sonrisa=0, asombro=1.0, parp=0, parpi=0, ojo_x=1.08, ojo_z=1.30, ojo_y=.004, iris=.66,
                    ceja_i=.024, ceja_d=.024, ceja_ri=12, ceja_rd=12, mi=(.365, .150, .200), taza_r=-14, vida=.3),
    # quieto, tiznado, con sonrisa de circunstancias
    tiznado=_p(silla_x=X0 + .27, yaw=20, resp=11, torso=6, cab_yaw=50, cab_pit=-1, cab_rol=0, sonrisa=0, mueca=.55, parp=.06, parpi=0, ojo_x=1.06, ojo_z=1.18, iris=.72, mir_x=.002,
               ceja_i=.020, ceja_d=.020, ceja_ri=15, ceja_rd=15, mi=(.285, .150, .390), gorro_r=17, gorro_p=-5, gorro_z=.012, vida=.35),
)
POSES["mira_taza"] = {**POSES["tiznado"], "sigue": .55, "sigue_ojos": 1, "cab_rol": 6, "mueca": .25, "sonrisa": .5, "ceja_i": .026, "ceja_ri": 4, "ceja_d": .010, "ceja_rd": 14, "parp": .12}


def visemas(palabras, toma=None):
    """[{w, s, e, toma}] en segundos -> [(centro, media anchura, forma, fuerza)] por vocal, como José"""
    out = []
    forma = dict(a=("a", 1.0), á=("a", 1.0), e=("e", .85), é=("e", .85), i=("e", .55), í=("e", .75), o=("o", .95), ó=("o", .95), u=("o", .55), ú=("o", .6))
    for p in palabras:
        if toma and p.get("toma") != toma: continue
        vo = [c for c in p["w"].lower() if c in forma]
        if not vo: continue
        d = (p["e"] - p["s"]) / len(vo)
        for i, c in enumerate(vo):
            k, a = forma[c]
            out.append((p["s"] + d * (i + .5), max(d * .62, .05), k, a))
    return out


def _lerp(a, b, k):
    return tuple(x + (y - x) * k for x, y in zip(a, b)) if isinstance(a, (tuple, list)) else a + (b - a) * k


class Actor:
    """acciones = [(segundo, postura[, duración[, curva]])]; postura = nombre de POSES o (nombre, {cambios}).
    El nombre 'susto' añade solo el bote de la silla, la patada y el salto del gorro."""
    def __init__(s, acciones, voc=(), hollin=lambda t: 0.0, objetivo=None, fin=1e9, parpadeos=None, semilla=1):
        s.ac = []
        for a in sorted(acciones, key=lambda a: a[0]):
            n, x = (a[1], {}) if isinstance(a[1], str) else a[1]
            s.ac.append((a[0], {**POSES[n], **x}, a[2] if len(a) > 2 else .45, a[3] if len(a) > 3 else "s", n))
        s.voc, s.hollin, s.fin = list(voc), hollin, fin
        s.objetivo = objetivo or (lambda t: V((TX, TY, .35)))
        s.sustos = [a[0] for a in s.ac[1:] if a[4] == "susto"]
        r = random.Random(semilla)
        s.parp, x = [], s.ac[0][0] + 1.1
        while parpadeos is None and x < min(fin, s.ac[-1][0] + 60):
            s.parp.append(x); x += r.uniform(1.9, 3.6)
        if parpadeos is not None: s.parp = list(parpadeos)

    def v(s, t):
        v = dict(s.ac[0][1])
        for t0, p, d, c, _ in s.ac[1:]:
            if t <= t0: break
            k = ease(c, (t - t0) / max(d, 1e-6))
            for q in v: v[q] = _lerp(v[q], p[q], k)
        for t0 in s.sustos:
            d = t - t0
            if not 0 < d < 1.6: continue
            v["salto"] += _BOTE(d)
            k = _PATADA(d)
            for a, g, z, e in (("ti", "gi", .30, .10), ("td", "gd", .24, .16)):
                v[a] = (v[a][0] + e * k, v[a][1] + z * k); v[g] += 38 * k
            v["resp"] += _LATIGO(d) * .5 + 4 * ss(0, .12, d) * (1 - ss(.45, .8, d)); v["torso"] += _LATIGO(d) * .5
            v["gorro_z"] += _VUELO(d); v["gorro_r"] += 16 * _VUELO(d) / .1
            v["cab_pit"] += _CABEZA(d)
        return v

    def taza_en(s, t):
        """más o menos dónde está la taza, sin pasar por fk (que pregunta por el objetivo)"""
        v = s.v(t)
        B = Matrix.Rotation(rad(-90 + v["yaw"]), 3, "Z")
        return V((v["silla_x"], 0, ALT_AS)) + B @ V((v["mi"][0], .10 - v["mi"][1] - .20, v["mi"][2] + .10))

    def fk(s, t):
        """todas las matrices del cuerpo en el instante t"""
        v = s.v(t)
        w = DOSPI * t
        mece = v["vida"] * 1.7 * math.sin(w * .40 + .4)
        resp = .003 * math.sin(w * .28)
        tb = v["temblor"]
        tr = lambda k, a=.0035: tb * a * ruido(t, k, 11) * 2
        v["resp"] += mece; v["torso"] += mece
        sx = v["silla_x"]
        r = {"v": v}
        B = Matrix.Rotation(rad(-90 + v["yaw"]), 4, "Z")
        r["base"] = Matrix.Translation((sx, 0, 0)) @ Matrix.Rotation(rad(-90 + v["yaw"] * .8 + (sx - X0) * 60), 4, "Z")
        r["asiento"] = Matrix.Rotation(rad(-mece * .5 - (v["resp"] - mece) * .12), 4, "X")
        r["respaldo"] = Matrix.Rotation(rad(-max(v["resp"], 4)), 4, "X")
        ex = B.to_3x3()
        izq, ade, arr = ex @ V((1, 0, 0)), ex @ V((0, -1, 0)), V((0, 0, 1))
        cad = V((sx, 0, ALT_AS + v["salto"] + resp + tr(1, .002))) - ade * .10
        Mt = r["torso"] = Matrix.Translation(cad) @ B @ Matrix.Rotation(rad(-v["torso"]), 4, "X")
        cue = Mt @ V((0, -.005, .575 + v["cuello"]))
        hab = sum(a * max(0, 1 - abs(t - c) / (h * 1.6)) for c, h, k, a in s.voc)
        yaw, pit = v["cab_yaw"], v["cab_pit"] - (v["torso"] - mece) * .20
        # perseguir la torre con la cabeza y lo que falte con los ojos
        d = s.objetivo(t) - (cue + V((0, 0, .17)))
        yt, pt = math.degrees(math.atan2(-d.y, -d.x)), -math.degrees(math.atan2(d.z, math.hypot(d.x, d.y)))
        yt, pt = max(-10, min(60, yt)), max(-34 - max(0, v["torso"]) * .8, min(26, pt))
        yaw += (yt - yaw) * v["sigue"]; pit += (pt - pit) * v["sigue"]
        pit += v["vida"] * 1.4 * math.sin(w * .40 - .6) - hab * 2.2 + tr(3, .4)
        yaw += tr(4, .5) + v["vida"] * 1.6 * ruido(t, 5, .5)
        r["cabeza"] = (Matrix.Translation(cue) @ Matrix.Rotation(rad(-90 + yaw), 4, "Z") @ Matrix.Rotation(rad(pit), 4, "X")
                       @ Matrix.Rotation(rad(v["cab_rol"] + tr(5, .5) + hab * 1.5 * math.sin(t * 5)), 4, "Y"))
        l = r["cabeza"].to_3x3().inverted() @ d.normalized()          # hacia dónde queda la torre vista desde la cara
        k = v["sigue_ojos"]
        v["mir_x"] += (max(-.013, min(.013, l.x * .030)) - v["mir_x"]) * k
        v["mir_z"] += (max(-.012, min(.014, l.z * .030)) - v["mir_z"]) * k
        # brazos
        RA = (r["base"] @ Matrix.Translation((0, 0, .36)) @ r["asiento"])                   # la silla, para apoyar la mano en su reposabrazos
        for lado, sg, mu, di, no, po in (("izq", 1, v["mi"], v["di"], v["ni"], v["pi_"]), ("der", -1, v["md"], v["dd"], v["nd"], v["pd_"])):
            q = lambda a: izq * (sg * a[0]) + ade * a[1] + arr * a[2]
            hom = Mt @ V((sg * .222, 0, .455))
            m_ = cad + q(mu) + V((tr(6 + sg, .006), tr(9 + sg, .006), tr(12 + sg, .006)))
            if lado == "der": m_ += arr * hab * .012 * (1 if mu[2] > .3 else 0)
            di, no = q(di), q(no)
            if lado == "der" and v["apoya"] > 0:
                k, ra = v["apoya"], RA.to_3x3()
                m_ = m_.lerp(RA @ APOYO, k) + arr * .24 * k * (1 - k); di = di.normalized().lerp(ra @ V((0, -1, -.10)), k); no = no.normalized().lerp(ra @ V((0, -.10, 1)), k)
            codo, m_ = dos_huesos(hom, m_, .25, .285, q(po))
            r["brazo_" + lado] = Matrix.Translation(hom) @ orienta(hom, codo, izq * sg).to_matrix().to_4x4()
            r["ante_" + lado] = Matrix.Translation(codo) @ orienta(codo, m_, no).to_matrix().to_4x4()
            r["mano_" + lado] = Matrix.Translation(m_) @ orienta(V((0, 0, 0)), di, no).to_matrix().to_4x4()
        # la taza cuelga del asa y se mantiene derecha salvo taza_r
        Mh = r["mano_izq"]
        eje = Mh.to_3x3()
        pu = Mh @ V((0, .100, -.040))                                  # donde cierra el puño
        atras = (eje @ V((0, -1, 0))); atras.z = 0; atras.normalize()
        z = arr
        Mz = Matrix((atras, z.cross(atras), z)).transposed()           # +X = hacia la mano
        Mz = Matrix.Rotation(rad(v["taza_r"]), 3, Mz.col[1]) @ Matrix.Rotation(rad(v["taza_p"]), 3, Mz.col[0]) @ Mz      # r = se vuelca hacia la mano (+) o al revés (-); p = hacia la cara
        r["taza"] = Matrix.Translation(pu) @ Mz.to_4x4() @ Matrix.Translation((-TAZA_R - .046, 0, 0))
        # piernas
        for lado, sg, l, g, lat in (("izq", 1, v["ti"], v["gi"], v["lat_i"]), ("der", -1, v["td"], v["gd"], v["lat_d"])):
            cadl = cad + izq * (sg * .088)
            to = V((sx, 0, 0)) + ade * l[0] + izq * (sg * lat) + V((0, 0, l[1]))
            rod, to = dos_huesos(cadl, to, .40, .38, arr + ade * .5 + izq * sg * .12)
            r["muslo_" + lado] = Matrix.Translation(cadl) @ orienta(cadl, rod, arr + ade * .3).to_matrix().to_4x4()
            r["espin_" + lado] = Matrix.Translation(rod) @ orienta(rod, to, ade + arr * .3).to_matrix().to_4x4()
            a = rad(g)
            pun = ade * math.cos(a) + arr * math.sin(a) + izq * sg * .14
            r["pie_" + lado] = Matrix.Translation(to) @ orienta(V((0, 0, 0)), pun, arr * math.cos(a) - ade * math.sin(a)).to_matrix().to_4x4()
        return r


# el susto, en segundos desde que empieza
_BOTE = canal((0, 0), (.08, -.018), (.26, .15, "o"), (.43, 0, "i"), (.53, .035, "o"), (.63, 0, "i"))
_PATADA = canal((.04, 0), (.24, 1, "o"), (.48, 0, "i"))
_LATIGO = canal((0, 0), (.09, 9, "o"), (.30, -10, "o"), (.55, 6), (.80, 0))
_VUELO = canal((.10, 0), (.28, .10, "o"), (.46, 0, "i"), (.54, .018, "o"), (.62, 0, "i"))
_CABEZA = canal((0, 0), (.10, 9), (.28, -8, "o"), (.55, 3), (.8, 0))


def anima_carlos(P, Si, A, C, f0, f1, plop=None):
    for f in range(f0, f1 + 1):
        t = f / FPS
        r = A.fk(t)
        v = r["v"]
        C.matriz(Si["base"], r["base"])
        C.pon(Si["asiento"], "rotation_euler", r["asiento"].to_euler()); C.pon(Si["respaldo"], "rotation_euler", r["respaldo"].to_euler())
        for k in ("torso", "cabeza", "taza"): C.matriz(P[k], r[k])
        for k in ("izq", "der"):
            C.matriz(P["mano"][k]["raiz"], r["mano_" + k])
            for q in ("brazo", "ante", "muslo", "espin", "pie"): C.matriz(P[q][k], r[f"{q}_{k}"])
            c, sg = (v["ci"], -1) if k == "izq" else (v["cd"], 1)
            tb = v["temblor"]
            for i, (n, p) in enumerate(P["mano"][k]["dedos"]):
                a, b = (c[0], c[1]) if i == 0 else (c[2], c[3])
                j = tb * .08 * ruido(t, 20 + i + sg, 9)
                C.pon(n, "rotation_euler", (a + j, 0, sg * (1.5 - i) * c[4]))
                C.pon(p, "rotation_euler", (b + j, 0, 0))
            p0, p1 = P["mano"][k]["pulgar"]
            C.pon(p0, "rotation_euler", (c[5], 0, sg * (.75 + c[6]))); C.pon(p1, "rotation_euler", (0, 0, -sg * .35))
        # cara
        par = max([0.0] + [1 - abs(t - c) / .075 for c in A.parp if abs(t - c) < .075])
        pl = lambda k: min(1, max(.02, k * 10))
        for i, s in enumerate((-1, 1)):
            zo = Z_OJO + v["ojo_y"]
            C.pon(P["ojos"][i], "location", (s * .062, Y_CARA - .003, zo)); C.pon(P["ojos"][i], "scale", (v["ojo_x"], 1, v["ojo_z"]))
            C.pon(P["iris"][i], "location", (s * .062 + v["mir_x"], Y_CARA - .008, zo + v["mir_z"])); C.pon(P["iris"][i], "scale", (v["iris"], 1, v["iris"]))
            for q, z, sg, tope in (("parp", v["parp"], 1, 1.0), ("parpi", v["parpi"], -1, .3)):
                k = mezcla(z, max(tope, z), par)
                C.pon(P[q][i], "location", (s * .062, Y_CARA - .006, zo + sg * .028 * v["ojo_z"])); C.pon(P[q][i], "scale", (v["ojo_x"], pl(k), max(.01, k * v["ojo_z"])))
            cz, cr = (v["ceja_d"], v["ceja_rd"]) if i == 0 else (v["ceja_i"], v["ceja_ri"])
            C.pon(P["cejas"][i], "location", (s * .062, Y_CARA - .007, .230 + cz + v["temblor"] * .002 * ruido(t, 40 + i, 9))); C.pon(P["cejas"][i], "rotation_euler", (0, rad(s * cr), 0))
        val = {k: 0.0 for k in BOCAS}
        for c, h, k, a in A.voc:
            if abs(t - c) < h: val[k] = max(val[k], a * (.5 + .5 * math.cos(math.pi * (t - c) / h)))
        tot = min(1, val["a"] + val["e"] + val["o"])
        for k in ("sonrisa", "feliz", "mueca"): val[k] = v[k] * (1 - tot * .85)
        for k in ("panico", "asombro"): val[k] = v[k] * (1 - .5 * tot) * (1 + v["temblor"] * .07 * ruido(t, 50, 10))
        for o in P["boca"]:
            for k, x in val.items(): C.pon(o.data.shape_keys, f'key_blocks["{k}"].value', x)
        ca = min(1.1, val["panico"] + val["asombro"] * 1.1 + val["feliz"] * .25 + val["a"] * .35)
        C.pon(P["mandibula"], "location", (0, 0, .040 - .024 * ca)); C.pon(P["boca_e"], "location", (.003, Y_CARA - .0005, .060 - .012 * ca))
        C.pon(P["bigote"], "location", (0, Y_CARA - .002, .0885 + .002 * tot))
        C.pon(P["gorro"], "location", (rad(v["gorro_r"]) * .035, .004, .286 + v["gorro_z"])); C.pon(P["gorro"], "rotation_euler", (rad(-7 + v["gorro_p"]), rad(v["gorro_r"]), 0))
        for i, (e, a) in enumerate(P["pelo"]):                          # pelo de punta con el hollín
            C.pon(e, "rotation_euler", (rad(-(35 + 16 * math.sin(i * 2.1)) * A.hollin(t)), a * (1 + .8 * A.hollin(t)), 0))
        for m, x in P["hollin"]: C.pon(m.node_tree, 'nodes["hollin"].outputs[0].default_value', A.hollin(t) * x)
    # café que salta: en cada susto y cuando cae algo en la taza
    rnd = random.Random(3)
    chorros = [(t0 + .10, 11, (.05, .95), (1.0, 2.0)) for t0 in A.sustos] + ([(plop, 11, (-.75, .75), (1.1, 2.1))] if plop else [])
    libres = list(P["gotas"])
    for t0, n, lat, alto in chorros:
        M0 = A.fk(t0)["taza"]
        for _ in range(n):
            if not libres: break
            o = libres.pop()
            p0, vg, es, g0 = M0 @ V((0, 0, TAZA_H / 2)), V((rnd.uniform(*lat), rnd.uniform(-.7, .4), rnd.uniform(*alto))), rnd.uniform(.7, 1.6), round((t0 + rnd.uniform(0, .05)) * FPS)
            loc, rot, esc = [(0, 0, -1)], [(0, 0, 0)], [(0, 0, 0)]
            for f in range(g0, min(f1, g0 + 45) + 1):
                d = (f - g0) / FPS
                p = p0 + vg * d + V((0, 0, -4.9 * d * d))
                loc.append(tuple(p)); rot.append((d * 9, d * 7, 0)); esc.append((es if p.z > .03 else 0,) * 3)
            curva(o, "location", loc, g0 - 1); curva(o, "rotation_euler", rot, g0 - 1); curva(o, "scale", esc, g0 - 1)


# ---------- la torre en marcha ----------
def arcoiris(t, i, vel=.10):
    """color que recorre solo cian, azul, violeta y rosa: la paleta del cuarto"""
    p = [srgb(c) for c in ("#00F0FF", "#2A6BFF", "#8B00FF", "#FF2FD0", "#8B00FF", "#2A6BFF")]
    x = (t * vel + i * .19) % 1 * len(p)
    a, b = p[int(x)], p[(int(x) + 1) % len(p)]
    return tuple(q + (w - q) * (x % 1) for q, w in zip(a, b))


TORRE_QUIETA = dict(giro=lambda t: 1.3, color=arcoiris, luz=lambda t, i: 1.0, humo=lambda t: 0.0, chispas=lambda t: 0.0, vibra=lambda t: 0.0,
                    llama=lambda t: 0.0, altura=lambda t: 0.0, ladeo=lambda t: 0.0, despega=None, techo=None, bocanada=None, pato_cae=None, pato_plop=None, rumbo=None)


def torre_por_momentos(m):
    """funciones de la torre a partir de los momentos: acelera, tope, humo, alarma, chispas, vibra, despega, techo [, bocanada, pato_cae, pato_plop].
    Todo son funciones de t: se puede cambiar una suelta con {**torre_por_momentos(m), 'humo': otra}."""
    ac, to, hu, al, ch, vi, de, te = (m[k] for k in ("acelera", "tope", "humo", "alarma", "chispas", "vibra", "despega", "techo"))
    giro = canal((ac, 1.3), (to, 15, "i"), (vi, 20), (de, 26))
    rojo, nar = srgb("#FF1408"), srgb("#FF7A10")

    def color(t, i):
        vel = .10 + 1.1 * ss(ac, to, t)                 # el arcoíris se acelera con los ventiladores
        c = arcoiris(ac + (t - ac) * vel / .10, i) if t > ac else arcoiris(t, i)
        k = ss(al, al + .25, t)
        r = _lerp(rojo, nar, .5 + .5 * math.sin(t * 9 + i * 1.7))
        return _lerp(c, r, k)

    def luz(t, i):
        k = 1 + .5 * ss(ac, to, t)
        # avería: late despacio, dos veces por segundo como mucho (más rápido puede dar crisis a quien es sensible)
        return k * (1 - .42 * ss(al, al + .3, t) * (.5 + .5 * math.sin((t - al) * 2 * DOSPI + i * .5)))

    D = te - de

    def altura(t):
        d = (t - de) / D
        if d <= 0: return 0.0
        titubeo = .13 * ss(0, .22, d) + .022 * math.sin(d * 19) * ss(.12, .25, d) * (1 - ss(.40, .55, d))
        return min(H_TECHO, titubeo + (H_TECHO - .13) * max(0, (d - .36) / .64) ** 2.5)

    q = dict(giro=giro, color=color, luz=luz,
             humo=canal((hu, 0), (hu + .6, .7), (vi, 1.0), (de, 1.0), (de + .4, .3)),
             chispas=lambda t: .75 * ss(ch, ch + .1, t) * (1 - ss(te, te + .05, t)) * (.35 + .65 * (ruido(t, 77, 3.1) > -.05)),
             vibra=canal((to - .3, 0), (to, .07), (vi - .25, .07), (vi, .25), (de - .15, 1.0), (de + .3, .8), (te, .35)),
             llama=lambda t: (.30 * ss(de - .35, de - .05, t) + .35 * ss(de, de + .3, t) + .45 * ss(de + .36 * D, te, t)) * (1 + .10 * ruido(t, 88, 14)),
             altura=altura,
             ladeo=lambda t: 5.0 * math.sin((t - de) * 7) * ss(de, de + .2, t) * (1 - ss(de + .45 * D, te, t)),
             despega=de, techo=te, bocanada=m.get("bocanada"), pato_cae=m.get("pato_cae"), pato_plop=m.get("pato_plop"), rumbo=None)
    return q


def acciones_por_momentos(m):
    """la actuación normal del remate. Claves que use: inicio, senala, tranquilo2, acelera, humo, chispas, vibra, despega, techo, tiznado"""
    a = [(m.get("inicio", 0), "tranquilo")]
    for k, p, d in (("habla", "habla", .45), ("senala", "senala", .40), ("pulgar", "pulgar", .40), ("reclina", "reclinado", .60), ("tranquilo2", "tranquilo", .50), ("mira_torre", "escama", .35)):
        if k in m: a.append((m[k], p, d))
    a.append((m["susto"], "susto", .28, "o"))
    if "agacha" in m: a.append((m["agacha"], "agacha", .30, "o"))
    a.append((m["mira_techo"], "boquiabierto", .50))
    if "tiznado" in m: a.append((m["tiznado"], "tiznado", .55))
    if m.get("pato_plop"): a.append((m["pato_plop"] + .30, "mira_taza", .40))
    return a


class Torre:
    """posición de la torre en cada instante"""
    def __init__(s, q, camara_ref):
        s.q = {**TORRE_QUIETA, **q}
        te = s.q["techo"]
        s.ojo = V(camara_ref)
        s.rumbo = V(s.q["rumbo"]) if s.q["rumbo"] else (HUECO - s.ojo).normalized()     # sale por donde mira la cámara: se la ve irse por el agujero
        s.der = s.rumbo.cross(V((0, 0, 1))).normalized(); s.arr = s.der.cross(s.rumbo)
        s.v0 = (s.q["altura"](te) - s.q["altura"](te - .02)) / .02 if te else 0
        s.te = te

    def pos(s, t):
        q = s.q
        if s.te is None or t <= s.te: return V((0, 0, q["altura"](t)))
        d = t - s.te
        s_ = s.v0 * d + 5.0 * d * d
        rec = V((0, 0, H_TECHO + s_))
        # visto desde la cámara cruza el agujero de abajo a la izquierda a arriba a la derecha: la estela se dibuja sola detrás
        k = min(1.0, max(0.0, math.log(max(s_, 1e-3) / 2.6) / math.log(22 / 2.6)))
        lejos = (HUECO - s.ojo).length + s_
        desvio = s.der * lejos * math.tan(rad(mezcla(-4.2, 3.4, k))) + s.arr * lejos * math.tan(rad(mezcla(-2.3, 1.7, k ** 1.6)))
        return rec.lerp(V((0, 0, TECHO_Z - TZ)) + s.rumbo * s_ + desvio, ss(.8, 2.6, s_))

    def M(s, t):
        q, v = s.q, s.q["vibra"](t)
        p = V((TX, TY, TZ)) + s.pos(t)
        bota = .016 * v * v * abs(math.sin(t * 6.5 * math.pi)) if s.te is None or t < (s.q["despega"] or 1e9) else 0
        p += V((ruido(t, 101, 12) * .020 * v, ruido(t, 102, 11) * .010 * v, bota))
        return (Matrix.Translation(p) @ Matrix.Rotation(TGIRO + rad(ruido(t, 103, 9) * 5.0 * v), 4, "Z") @ Matrix.Rotation(rad(q["ladeo"](t) + ruido(t, 104, 10) * 4.0 * v), 4, "Y"))


def anima_torre(Q, Tr, M, C, luces_t, f0, f1):
    q = Tr.q
    ang = [0.0, .7, 1.9]
    nodo = lambda m, s: f'nodes["{bsdf(m).name}"].inputs["{s}"].default_value'
    for f in range(f0, f1 + 1):
        t = f / FPS
        C.matriz(Q["raiz"], Tr.M(t))
        w = q["giro"](t)
        ver = min(w, 1.9 + .25 * math.sin(t * 1.3))          # a más velocidad las aspas parecerían ir al revés: se frena lo que se ve y entra el disco
        for i, (g, d) in enumerate(zip(Q["giros"], Q["discos"])):
            ang[i] += ver * DOSPI / FPS * (1 + .08 * i)
            C.pon(g, "rotation_euler", (0, ang[i], 0))
        cols = [tuple(q["color"](t, i)) for i in range(5)]
        for i in range(5):
            C.pon(M[f"rgb{i}"].node_tree, nodo(M[f"rgb{i}"], "Emission Color"), (*cols[i], 1))
            C.pon(M[f"rgb{i}"].node_tree, nodo(M[f"rgb{i}"], "Emission Strength"), (4.2 if i < 3 else 3.4) * q["luz"](t, i))
        media = tuple(sum(c[k] for c in cols[:3]) / 3 for k in range(3))
        e = Q["estela"]
        C.pon(e.id_data, f'nodes["{e.name}"].inputs["Color"].default_value', (*media, 1))
        C.pon(e.id_data, f'nodes["{e.name}"].inputs["Strength"].default_value', .34 * ss(2.5, 12, w))
        lu = sum(q["luz"](t, i) for i in range(5)) / 5
        fl = max(0.0, q["llama"](t))
        lejos = 1 if Tr.te is None else 1 - ss(Tr.te + .05, Tr.te + .30, t)
        for o, en, col in ((luces_t["dentro"], 1.5 * lu, media), (luces_t["torre"], 2.2 * lu, media), (luces_t["fuego"], 75 * fl * lejos * (1 + .20 * ruido(t, 90, 13)), srgb("#FF7A2A")), (luces_t["fuego2"], 60 * fl * lejos * (1 + .20 * ruido(t, 91, 12)), srgb("#FF8A3A"))):
            C.pon(o.data, "energy", max(0.0, en)); C.pon(o.data, "color", col)
        h = Tr.pos(t).z
        for o, i, k in Q["llamas"]:
            lar = fl * (.62, .46, .28)[k] * (1 + .22 * ruido(t, 60 + i * 3 + k, 13))
            lar = min(lar, max(.05, h * 1.25 + .05)) if h < .6 else lar
            if h > 5: lar *= 1 + (h - 5) * .10                # lejos, la llama crece para que se siga viendo la estrella
            an = (1 + .14 * ruido(t, 70 + i * 3 + k, 12)) * (1 + max(0, h - 5) * .06) * (min(1, fl * 3))
            C.pon(o, "scale", (an, an, lar) if fl > .02 else (0, 0, 0)); C.pon(o, "rotation_euler", (0, 0, t * 5 * (1 if k % 2 else -1) + i))


# ---------- humo, chispas, polvo ----------
class Nube:
    """bolas blandas (humo, polvo) y cubitos (chispas, migas): cada una con su curva, solo mientras vive"""
    def __init__(s, M, f0, f1, semilla=5):
        s.M, s.f0, s.f1, s.r, s.n = M, f0, f1, random.Random(semilla), 0
        s.me = []
        for k in range(3):
            bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=3, radius=1)
            for v in bm.verts: v.co *= 1 + .34 * noise.noise(v.co * 1.7 + V((k * 9, 0, 0)))
            me = bpy.data.meshes.new(f"bola{k}"); bm.to_mesh(me); bm.free(); me.shade_smooth(); s.me.append(me)
        bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); me = bpy.data.meshes.new("miga"); bm.to_mesh(me); bm.free(); s.cubo = me
        s.copias = {}

    def _obj(s, base, m, sombra):
        k = (base.name, m.name)
        if k not in s.copias:
            c = base.copy(); c.materials.clear(); c.materials.append(m); s.copias[k] = c
        o = bpy.data.objects.new(f"nube{s.n}", s.copias[k]); s.n += 1
        bpy.context.scene.collection.objects.link(o); o.visible_shadow = sombra
        return o

    def _clava(s, o, t0, vida, fn):
        a, b = max(s.f0, math.floor(t0 * FPS)), min(s.f1, math.ceil((t0 + vida) * FPS))
        if b <= a: bpy.data.objects.remove(o); return
        L, R, E = [], [], []
        for f in range(a - 1, b + 2):
            d = f / FPS - t0
            if d < 0 or d > vida: p, r, e = (L[-1] if L else fn(0)[0]), (R[-1] if R else (0, 0, 0)), (0, 0, 0)
            else: p, r, e = fn(d)
            L.append(tuple(p)); R.append(tuple(r)); E.append(tuple(e) if hasattr(e, "__len__") else (e, e, e))
        curva(o, "location", L, a - 1); curva(o, "rotation_euler", R, a - 1); curva(o, "scale", E, a - 1)

    def bola(s, t0, vida, p0, vel, e0, e1, m, freno=2.0, sube=0.0, suelo=False, sombra=False):
        o = s._obj(s.r.choice(s.me), s.M[m], sombra)
        p0, vel, g, sm = V(p0), V(vel), [s.r.uniform(-1.6, 1.6) for _ in range(3)], s.r.uniform(0, 99)
        ap = s.r.uniform(.8, 1.05)

        def fn(d):
            x = d / vida
            e = (e0 + (e1 - e0) * (1 - (1 - x) ** 2)) * ss(0, .10, x + .04) * (1 + .25 * x)
            p = p0 + vel * ((1 - math.exp(-freno * d)) / freno) + V((ruido(d, sm, 1.2) * .10 * x, ruido(d, sm + 1, 1.2) * .08 * x, sube * d))
            if suelo: p.z = max(p.z, .02 + e * .55)
            return p, (g[0] * d, g[1] * d, g[2] * d), (e, e, e * ap)
        a, b = max(s.f0, math.floor(t0 * FPS)), min(s.f1, math.ceil((t0 + vida) * FPS))
        s._clava(o, t0, vida, fn)
        if b > a: curva(o, "color", [(1, 1, 1, 1 - ss(.30, 1, (f / FPS - t0) / vida)) for f in range(a - 1, b + 2)], a - 1)

    def mota(s, t0, t1, p0, tam, m):
        """cubito que flota y cae muy despacio, para el polvo dentro de un rayo de luz"""
        o = s._obj(s.cubo, s.M[m], False)
        p0, k, w = V(p0), s.r.uniform(0, 99), s.r.uniform(-2, 2)
        s._clava(o, t0, t1 - t0, lambda d: (p0 + V((.10 * ruido(d, k, .5), .08 * ruido(d, k + 1, .5), -.05 * d)), (w * d, w * d * .7, 0), tam * ss(0, .4, d)))

    def tiro(s, t0, vida, p0, vel, tam, m, g=9.8, suelo=.03, estira=0.0, queda=False):
        """cubito con caída libre; con estira se alarga en la dirección en que va (chispas); con queda, se para en el suelo"""
        o = s._obj(s.cubo, s.M[m], False)
        p0, vel, gi = V(p0), V(vel), [s.r.uniform(-9, 9) for _ in range(3)]
        tc = (vel.z + math.sqrt(max(0, vel.z ** 2 + 2 * g * (p0.z - suelo)))) / g if g else 1e9

        def fn(d):
            e = min(d, tc)
            p = p0 + vel * e + V((0, 0, -g * e * e / 2))
            if d >= tc: p.z = suelo
            if estira:
                u = vel + V((0, 0, -g * e))
                return p, u.to_track_quat("Z", "Y").to_euler(), (tam * (1 - d / vida * .7), tam * (1 - d / vida * .7), tam + estira * u.length * (1 - d / vida))
            k = 1 if queda else 1 - ss(.7, 1, d / vida)
            return p, [x * e for x in gi], tam * k
        s._clava(o, t0, vida, fn)


def emite(fn, t0, t1, por_segundo):
    """instantes de nacimiento de una emisión con caudal fn(t) 0..1"""
    out, ac = [], 0.0
    for k in range(int((t1 - t0) * 120)):
        t = t0 + k / 120
        ac += max(0.0, fn(t)) * por_segundo / 120
        while ac >= 1: ac -= 1; out.append(t)
    return out


def efectos(M, Tr, R, A, f0, f1):
    q, N = Tr.q, Nube(M, f0, f1)
    r = N.r
    t0, t1 = f0 / FPS, f1 / FPS
    de, te = q["despega"], q["techo"]
    # humo que sale por la rejilla de arriba, se va hacia la pared (lejos de Carlos)
    for t in emite(q["humo"], t0, min(t1, te or t1), 27):
        p = Tr.M(t) @ V((r.uniform(-.17, .10), r.uniform(-.04, .06), TH + .01))
        N.bola(t, r.uniform(1.3, 2.1), p, (r.uniform(-.16, .02), r.uniform(.05, .22), .30), .048, r.uniform(.070, .130), r.choice(("humo0", "humo0", "humo1")), 1.2, .30)
    # chispas
    for t in emite(q["chispas"], t0, t1, 42):
        p = Tr.M(t) @ V((r.choice((-1, 1)) * r.uniform(.12, .235), -.115, r.uniform(.10, .48)))
        N.tiro(t, r.uniform(.28, .60), p, (r.uniform(-1.1, 1.0), r.uniform(-.9, -.1), r.uniform(.6, 2.6)), r.uniform(.005, .009), "chispa", estira=.011)
    if de is not None:
        # nube del despegue: se abre a ras de suelo
        for t in emite(lambda t: ss(de - .30, de, t) * (1 - ss(de + .55 * (te - de), te, t)), t0, t1, 64):
            a = r.uniform(0, DOSPI)
            v = r.uniform(.9, 1.9)
            p = V((TX + .10 * math.cos(a), TY + .07 * math.sin(a), .05))
            N.bola(t, r.uniform(.8, 1.7), p, (v * math.cos(a) * 1.1, v * math.sin(a) * .8, .10), .05, r.uniform(.09, .17), r.choice(("humo2", "humo1", "humo2")), 3.0, .05, True)
        # columna que deja al subir
        for t in emite(lambda t: ss(de + .25 * (te - de), de + .5 * (te - de), t), de, min(t1, te + .12), 95):
            p = Tr.M(t) @ V((r.uniform(-.12, .12), r.uniform(-.05, .05), -.30))
            if p.z > .10: N.bola(t, r.uniform(.65, 1.15), p, (r.uniform(-.2, .12), r.uniform(-.1, .2), -.45), .055, r.uniform(.08, .15), r.choice(("humo2", "humo1")), 2.2, .10, True)
        # migas de techo que caen por la vibración
        for t in emite(q["vibra"], t0, te, 9):
            N.tiro(t, 1.4, (TX + r.uniform(-.6, .9), TY + r.uniform(-.4, .6), TECHO_Z), (0, 0, -.1), r.uniform(.006, .014), "polvo", g=6.0)
        # agujero: polvo claro y migas para todos lados
        for _ in range(26):
            a = r.uniform(0, DOSPI); v = r.uniform(.9, 2.2)
            N.bola(te + r.uniform(0, .10), r.uniform(.45, .95), HUECO + V((.25 * math.cos(a), .18 * math.sin(a), -.03)), (v * math.cos(a), v * math.sin(a), r.uniform(-.9, -.1)), .05, r.uniform(.10, .19), "polvo_n", 2.4, -.10)
        for _ in range(70):
            a = r.uniform(0, DOSPI); v = r.uniform(.1, 1.2)
            N.tiro(te + r.uniform(0, .5), 60, HUECO + V((.28 * math.cos(a), .20 * math.sin(a), 0)), (v * math.cos(a), v * math.sin(a) * .8, r.uniform(-.8, .6)), r.uniform(.008, .026), r.choice(("polvo", "polvo", "yeso_c")), suelo=.030, queda=True)
        # goteo de polvo que sigue cayendo un rato
        for t in emite(lambda t: 1 - ss(te + .4, te + 3.0, t), te + .3, t1, 9):
            a = r.uniform(0, DOSPI)
            N.tiro(t, 1.2, HUECO + V((.30 * math.cos(a), .22 * math.sin(a), .02)), (0, 0, 0), r.uniform(.005, .012), "polvo", g=7)
        # estela en el cielo, morada y cian: es la que se ve luego desde la oficina
        for i, t in enumerate(emite(lambda t: 1, te + .36, min(t1, te + 2.4), 52)):
            g = i * 1.1                                         # las dos hebras, trenzadas
            e = .0125 * (Tr.M(t).translation - Tr.ojo).length
            p = Tr.M(t) @ V((0, 0, -.30)) + (Tr.der * math.cos(g) + Tr.arr * math.sin(g)) * e * .55 + Tr.rumbo * .3
            N.bola(t, 2.6, p, (0, 0, 0), e, e * 1.3, ("estela_m", "estela_c")[i % 2], .6)
        # motas de polvo flotando en el rayo
        haz = HAZ - HUECO
        for _ in range(60):
            k, a = r.uniform(.10, .92), r.uniform(0, DOSPI)
            N.mota(te + r.uniform(.5, 1.2), t1 + 1, HUECO + haz * k + V((.22 * math.cos(a) * r.random(), .16 * math.sin(a) * r.random(), 0)), r.uniform(.0035, .008), "mota")
        # lo que queda humeando en el suelo
        for t in emite(lambda t: 1, te + .4, t1, 3.2):
            N.bola(t, 2.2, (TX + r.uniform(-.14, .14), TY + r.uniform(-.08, .08), .04), (0, 0, .1), .014, .050, "humo1", 1.0, .17)
        cascotes(R["techo"], te, f0, f1)
    if q["bocanada"] is not None:                      # tapa la cara un instante y al irse aparece el hollín
        b = q["bocanada"]
        for k in range(20):
            t = b + r.uniform(-.16, .16)
            cara = A.fk(b)["cabeza"] @ V((0, -.20, .13))
            p0 = V((TX + .12, TY + .10, .55))
            des = cara + V((r.uniform(-.10, .12), r.uniform(-.17, .02), r.uniform(-.16, .20)))
            N.bola(t - .30, r.uniform(.75, 1.0), p0, (des - p0) * 3.6, .05, r.uniform(.12, .17), r.choice(("humo0", "humo1", "humo0")), 3.6, .12)
        for t in emite(lambda t: 1, b + .30, t1, 26):   # al gorro le sigue saliendo un hilo de humo
            p = A.fk(t)["cabeza"] @ V((.05 + r.uniform(-.008, .008), .03, .440))
            N.bola(t, 1.1, p, (.05 * math.sin(t * 3), 0, .12), .010, .034, "humo_g", 1.0, .17)
    return N


def cascotes(TE, te, f0, f1):
    """los trozos del techo: saltan, caen, botan una vez y se quedan por el suelo"""
    r = random.Random(8)
    se_ve(TE["tapa"], lambda t: t < te, f0, f1)
    se_ve(TE["grietas"], lambda t: t >= te, f0, f1)
    for k, (o, c) in enumerate(TE["trozos"]):
        se_ve(o, lambda t: t >= te, f0, f1)
        p0 = V(o.location)
        a = math.atan2(c.y, c.x) + r.uniform(-.3, .3)
        v = r.uniform(.35, .75)
        vel = V((v * math.cos(a) - .10, v * math.sin(a) * .8, r.uniform(-.2, .9)))
        gi = V((r.uniform(-1, 1), r.uniform(-1, 1), r.uniform(-.6, .6))) * 5
        x, y = p0.x + vel.x * .78, p0.y + vel.y * .78                      # si va a dar en las piernas de Carlos, que caiga delante
        if -.15 < x < .7 and -.34 < y < .3: vel.y -= .62
        tc = (vel.z + math.sqrt(vel.z ** 2 + 2 * 9.8 * (p0.z - .03))) / 9.8
        reposo = (gi * tc); final = (round(reposo.x / math.pi) * math.pi, round(reposo.y / math.pi) * math.pi, reposo.z)
        L, R = [], []
        for f in range(f0, f1 + 1):
            d = max(0.0, f / FPS - te)
            e = min(d, tc)
            p = p0 + vel * e + V((0, 0, -4.9 * e * e))
            g = gi * e
            if d > tc:
                x = min(1, (d - tc) / .30)
                p += V((vel.x, vel.y, 0)) * .10 * ease("o", x); p.z = .03 + .10 * 4 * x * (1 - x)
                g = V(_lerp(tuple(reposo), final, ease("o", x)))
                if abs(math.cos(final[0])) > .5: p.z += .055 * ((math.cos(final[0]) * math.cos(final[1])) < 0) * x
            L.append(tuple(p)); R.append(tuple(g))
        curva(o, "location", L, f0); curva(o, "rotation_euler", R, f0)


# ---------- lo que hay por el cuarto: tiembla, sale volando y se descuelga ----------
def anima_cuarto(R, Tr, C, f0, f1):
    q = Tr.q
    vi, de, te = q["vibra"], q["despega"], q["techo"]
    if de is None: return
    r0 = {k: (V(R[k].location), Euler(R[k].rotation_euler)) for k in ("caja", "porcion", "monopatin", "posit", "foto", "celo2", "cuadro", "pizarra")}
    la = [(V(o.location), Euler(o.rotation_euler)) for o in R["latas"]]
    R["latas"][1].rotation_mode = "QUATERNION"
    sale_ = lambda t, a, k: 0.0 if t <= a else 1 - math.exp(-(t - a) * k)
    caida = canal((0, 0), (.16, 1.18, "i"), (.32, .80, "s"), (.48, 1.06, "s"), (.64, .92, "s"), (.80, 1.0, "s"))      # la foto cae, se pasa y se balancea
    for f in range(f0, f1 + 1):
        t = f / FPS
        v = max(vi(t) * (1 if t < te else 0), 1.3 * math.exp(-max(0, t - te) * 7) if t >= te else 0)
        # la lata de la balda baila; la del suelo se va rodando
        o, (p, e) = R["latas"][0], la[0]
        C.pon(o, "location", (p.x + .004 * v * ruido(t, 140, 9), p.y + .003 * v * ruido(t, 143, 9), p.z + abs(math.sin(t * 6.5 * math.pi)) * .012 * v))
        C.pon(o, "rotation_euler", (.10 * v * ruido(t, 146, 8), .10 * v * ruido(t, 149, 8), e.z + .8 * v * ruido(t, 152, 3)))
        o, (p, e) = R["latas"][1], la[1]
        k = 1.1 * sale_(t, de + .05, 1.9)
        C.pon(o, "location", (p.x + k * math.cos(e.z), p.y + k * math.sin(e.z), p.z + .004 * v * abs(math.sin(t * 19))))
        C.pon(o, "rotation_quaternion", tuple(Euler(e).to_quaternion() @ Quaternion((0, 0, 1), -k / .0305)))
        # la caja de pizza la barre el chorro; la porción sale volando
        p, e = r0["caja"]
        k = sale_(t, de + .03, 3.2)
        C.pon(R["caja"], "location", (p.x + .16 * k, p.y - .80 * k, p.z + .05 * math.sin(math.pi * min(1, max(0, (t - de) / .35))) + .004 * v * abs(math.sin(t * 20))))
        C.pon(R["caja"], "rotation_euler", (e.x + .16 * math.sin(math.pi * min(1, max(0, (t - de) / .35))), e.y, e.z + .75 * k))
        p, e = r0["porcion"]
        d, T_ = max(0.0, t - de - .05), .80
        x = min(d, T_)
        z = p.z + 3.92 * x - 4.9 * x * x if d > 0 else p.z + .010 * v * abs(math.sin(t * 20))
        C.pon(R["porcion"], "location", (p.x + .95 * x, p.y - .55 * x, max(.030, z)))
        C.pon(R["porcion"], "rotation_euler", (e.x + DOSPI * 1.0 * x / T_, e.y + DOSPI * 1.0 * x / T_, e.z + 3 * x))
        # el monopatín se va rodando
        p, e = r0["monopatin"]
        k = sale_(t, de + .06, 1.6)
        C.pon(R["monopatin"], "location", (p.x + 1.5 * k * math.cos(e.z), p.y + 1.5 * k * math.sin(e.z), p.z + .006 * v * abs(math.sin(t * 17))))
        # el pósit se despega y revolotea
        p, e = r0["posit"]
        d = max(0.0, t - de - .30)
        C.pon(R["posit"], "location", (p.x + .55 * sale_(d, 0, 1.6) + .05 * math.sin(d * 7), p.y - .28 * sale_(d, 0, 2.0), p.z + .22 * math.sin(min(d, 1.2) * 2.6) - .55 * max(0, d - .5)))
        C.pon(R["posit"], "rotation_euler", (e.x + .9 * math.sin(d * 6) * min(1, d * 3), e.y + 1.2 * d, e.z + .8 * math.sin(d * 5) * min(1, d * 3)))
        # pizarra y cuadro, torcidos por el golpe
        for n, a0, fr, fin in (("pizarra", 5.5, 2.6, 2.2), ("cuadro", 9.0, 3.1, -4.0)):
            p, e = r0[n]
            d = max(0.0, t - te)
            C.pon(R[n], "rotation_euler", (e.x, e.y + rad(.35 * v * ruido(t, 160, 10) + (fin * (1 - math.exp(-d * 5)) + a0 * math.sin(d * fr * DOSPI) * math.exp(-d * 4.5) if d else 0)), e.z))
        # la foto de Carlos pierde un celo: cae, cuelga del otro y aparece la de José
        p, e = r0["foto"]
        d = max(0.0, t - te - .10)
        C.pon(R["foto"], "rotation_euler", (e.x, e.y + rad(-72) * caida(d), e.z))


# ---------- cables ----------
class Cable:
    """cuerda de 12 nudos con gravedad y suelo. Un extremo en la torre, otro en la mesa; cuando se tensa del todo se suelta por 'suelta'"""
    def __init__(s, name, en_torre, fijo, holgura, col, suelta="torre", r=.0075):
        s.name, s.a, s.b, s.h, s.suelta, s.r, s.n = name, V(en_torre), V(fijo), holgura, suelta, r, 12
        s.m = mat("cab_" + name, col, .5)

    def simula(s, Tr, M, f0, f1, N):
        n = s.n
        a0 = Tr.M(f0 / FPS) @ s.a
        largo = (a0 - s.b).length * (1 + s.h)
        seg = largo / (n - 1)
        p = [a0.lerp(s.b, i / (n - 1)) + V((0, 0, -.35 * math.sin(math.pi * i / (n - 1)))) for i in range(n)]
        o = [x.copy() for x in p]
        libre, ts = False, None
        sub, dt = 8, 1 / FPS / 8
        hist = []

        def paso(t):
            nonlocal libre, ts
            a = Tr.M(t) @ s.a
            if not libre and (a - s.b).length > largo * 1.02: libre, ts = True, t
            for i in range(n):
                x = p[i].copy()
                p[i] = p[i] + (p[i] - o[i]) * .992 + V((0, 0, -9.8 * dt * dt))
                o[i] = x
            for _ in range(14):
                if not (libre and s.suelta == "torre"): p[0] = a.copy()
                if not (libre and s.suelta == "mesa"): p[-1] = s.b.copy()
                for i in range(n - 1):
                    d = p[i + 1] - p[i]
                    L = d.length or 1e-6
                    k = d * ((L - seg) / L)
                    fi = i == 0 and not (libre and s.suelta == "torre")
                    fj = i + 1 == n - 1 and not (libre and s.suelta == "mesa")
                    if fi and fj: continue
                    p[i] += k * (0 if fi else 1 if fj else .5); p[i + 1] -= k * (0 if fj else 1 if fi else .5)
                for i in range(n):
                    if p[i].z < .030:
                        p[i].z = .030; o[i] = o[i].lerp(p[i], .35)
        for _ in range(FPS * 2 * sub): paso(f0 / FPS)
        for f in range(f0, f1 + 1):
            for k in range(sub): paso((f - 1 + (k + 1) / sub) / FPS)
            hist.append([x.copy() for x in p])
        c = tubo("cable_" + s.name, [tuple(x) for x in hist[0]], s.r, s.m)
        for i in range(n):
            curva(c.data, f"splines[0].points[{i}].co", [(*h[i], 1) for h in hist], f0)
        # clavija en la punta que se suelta
        k, j = (0, 1) if s.suelta == "torre" else (n - 1, n - 2)
        e = vacio("clavija_" + s.name)
        caja("clv_a" + s.name, (.024, .040, .016), (0, -.012, 0), M["negro"], e, bisel=.003)
        caja("clv_b" + s.name, (.016, .016, .009), (0, .014, 0), M["metal"], e)
        L, Q = [], []
        for h in hist:
            q = orienta(h[j], h[k], (0, 0, 1)); L.append(tuple(h[k])); Q.append(tuple(q))
        e.rotation_mode = "QUATERNION"
        curva(e, "location", L, f0); curva(e, "rotation_quaternion", Q, f0)
        if s.suelta == "mesa" and Tr.te is not None:              # se va con la torre: fuera de la vista cuando ya no se distingue
            for x in (c, e): se_ve(x, lambda t: t < Tr.te + .9, f0, f1)
        if ts is not None:                                          # chispazo al soltarse
            pt = hist[max(0, round(ts * FPS) - f0 - 1)][k]
            for _ in range(12):
                N.tiro(ts, N.r.uniform(.25, .5), pt, (N.r.uniform(-1.3, 1.3), N.r.uniform(-1.2, .4), N.r.uniform(.2, 2.0)), N.r.uniform(.005, .009), "chispa", estira=.011)
        return ts


def cables(Tr, M, f0, f1, N):
    l = [Cable("pantalla", (.150, TF / 2 + .01, .40), (-.02, .545, .700), .34, "#23D3E8", "torre"),
         Cable("red", (-.190, TF / 2 + .01, .34), (-.80, .20, .700), .30, "#E03BC8", "torre"),
         Cable("corriente", (.02, TF / 2 + .01, .09), (-.10, .62, .05), .55, "#E8E8F2", "mesa", .0095)]
    return {c.name: c.simula(Tr, M, f0, f1, N) for c in l}


def anima_pato(e, Tr, A, C, f0, f1):
    """va montado en la torre; si hay pato_cae, vuelve a caer por el agujero y acaba en la taza en pato_plop"""
    q = Tr.q
    ca, pl = q["pato_cae"], q["pato_plop"]
    g0 = Matrix.Rotation(rad(24), 4, "Z")
    for f in range(f0, f1 + 1):
        t = f / FPS
        if ca is None or t < ca:
            v = q["vibra"](t)
            b = abs(math.sin(t * 6.5 * math.pi + .6)) * .020 * v * (1 - ss(q["despega"] or 1e9, (q["despega"] or 1e9) + .2, t))
            Mx = Tr.M(t) @ Matrix.Translation((.150, -.02, TH + .002 + b)) @ g0 @ Matrix.Rotation(rad(6 * v * ruido(t, 120, 9)), 4, "Y")
        else:
            Mt = A.fk(min(t, pl) if t < pl else t)["taza"]
            dentro = Mt @ Matrix.Translation((0, 0, .050)) @ Matrix.Rotation(rad(24), 4, "Z") @ Matrix.Rotation(rad(-10 + rebote(t, pl, 13, 2.2, 3.0)), 4, "Y")
            if t >= pl:
                Mx = Matrix.Translation((0, 0, -.018 * math.exp(-(t - pl) * 5) * math.cos((t - pl) * 16))) @ dentro
            else:
                k = (t - ca) / (pl - ca)
                a, b = HUECO + V((.03, .02, .30)), (A.fk(pl)["taza"] @ V((0, 0, .050)))
                p = a.lerp(b, k); p.z = a.z + (b.z - a.z) * k ** 1.15      # es de goma: casi a velocidad fija, y así se le ve caer
                Mx = Matrix.Translation(p) @ Matrix.Rotation(rad(24), 4, "Z") @ Matrix.Rotation(rad(-10) + DOSPI * 2 * (1 - k), 4, "Y")
        C.matriz(e, Mx)
    if ca is not None: se_ve(e, lambda t: not ca - 1.5 / FPS < t < ca, f0, f1)      # el fotograma del salto no se dibuja: dejaría una raya


# ---------- luces ----------
def luces(M, Q, brillo=lambda t: 1.0, color_pantalla="#B4FFF0", f0=0, f1=0, techo_t=None, rayo=lambda t: 1.0):
    """las de jose.py, con las mismas posiciones, tamaños, colores y fuerzas. Se suman las de la torre, el fuego y la luna del agujero"""
    L, m3 = {}, rad(90)
    L["frente"] = luz("L_frente", "AREA", (-1.05, -.22, 1.28), 17, color_pantalla, (0, -m3, 0), shape="RECTANGLE", size=.5, size_y=.8)
    L["mon"] = luz("L_mon", "AREA", (-.29, .45, 1.30), 5, color_pantalla, (m3, 0, rad(20)), shape="RECTANGLE", size=.7, size_y=.4)
    L["relleno"] = luz("L_relleno", "AREA", (-1.0, -2.6, 2.3), 34, "#FFE6D8", tuple(mira((-1.0, -2.6, 2.3), (.2, 0, 1.0)).to_euler()), size=1.6)
    L["contra"] = luz("L_contra", "AREA", (1.45, .55, 1.95), 48, "#B45CFF", tuple(mira((1.45, .55, 1.95), (.35, 0, 1.15)).to_euler()), size=.7)
    L["pared"] = luz("L_pared", "AREA", (.2, PARED_Y - .10, 2.24), 30, "#A21CFF", (rad(18), 0, 0), shape="RECTANGLE", size=3.4, size_y=.05)
    L["mesa"] = luz("L_mesa", "AREA", (-.4, .62, .70), 3.0, CIAN, (rad(35), 0, 0), shape="RECTANGLE", size=2.0, size_y=.05)
    L["sol"] = luz("L_sol", "AREA", (1.22, PARED_Y - .13, 1.60), 30, "#FF8C3C", tuple(mira((1.22, PARED_Y - .13, 1.60), (.10, -1.6, .75)).to_euler()), shape="RECTANGLE", size=.75, size_y=1.0)
    # torre: una luz delante y otra dentro, que toman el color de los ventiladores (anima_torre)
    e = Q["raiz"]
    L["torre"] = luz("L_torre", "AREA", (0, -TF / 2 - .16, .26), 2.2, "#6AA0FF", (m3, 0, 0), e, size=.34)
    L["dentro"] = luz("L_dentro", "POINT", (-.02, -.075, .30), 1.5, "#6AA0FF", (0, 0, 0), e, shadow_soft_size=.05)
    L["fuego"] = luz("L_fuego", "POINT", (0, -.02, -.22), 0, "#FF7A2A", (0, 0, 0), e, shadow_soft_size=.12)
    L["fuego2"] = luz("L_fuego2", "POINT", (.10, -.42, -.10), 0, "#FF8A3A", (0, 0, 0), e, sombra=False, shadow_soft_size=.3)
    for k in ("frente", "mon", "relleno", "torre", "fuego2"):
        L[k].data.specular_factor = 0.0
    for k, b in (("frente", 17), ("mon", 5)):                    # vida de la pantalla
        curva(L[k].data, "energy", [b * brillo(f / FPS) * (1 + .16 * ruido(f / FPS, 70, 3)) for f in range(f0, f1 + 1)], f0)
    # por el agujero entra el atardecer, justo encima de Carlos
    if techo_t is not None:
        haz = (HAZ - HUECO).normalized()
        L["hueco"] = luz("L_hueco", "SPOT", tuple(HUECO - haz * 4.6), 0, "#FFC08A", tuple(mira(HUECO - haz * 4.6, HUECO).to_euler()), spot_size=rad(15), spot_blend=.35, shadow_soft_size=.12)
        L["hueco"].data.specular_factor = .15
        kk = [ss(techo_t + .05, techo_t + .9, f / FPS) for f in range(f0, f1 + 1)]
        curva(L["hueco"].data, "energy", [1500 * k for k in kk], f0)
        # rayo visible: cono que suma luz
        m, em, _ = aditivo("rayo", "#FF7E22", 0.0)
        nt = m.node_tree
        g, mp, tc, mu = (nt.nodes.new(x) for x in ("ShaderNodeLayerWeight", "ShaderNodeMapRange", "ShaderNodeTexCoord", "ShaderNodeMath"))
        sp = nt.nodes.new("ShaderNodeSeparateXYZ"); val = nt.nodes.new("ShaderNodeValue"); val.name = "fuerza"
        nt.links.new(tc.outputs["Object"], sp.inputs[0]); nt.links.new(sp.outputs[2], mp.inputs[0])
        mp.inputs[1].default_value, mp.inputs[2].default_value, mp.inputs[3].default_value, mp.inputs[4].default_value = -2.7, 0, .0, 1.0
        g.inputs[0].default_value = .5
        mu2, mu3 = nt.nodes.new("ShaderNodeMath"), nt.nodes.new("ShaderNodeMath")
        mu.operation = mu2.operation = "MULTIPLY"; mu3.operation = "SUBTRACT"; mu3.inputs[0].default_value = 1.0
        nt.links.new(g.outputs["Facing"], mu3.inputs[1]); pw = nt.nodes.new("ShaderNodeMath"); pw.operation = "POWER"; pw.inputs[1].default_value = 2.2
        nt.links.new(mu3.outputs[0], pw.inputs[0]); mt, mr = nt.nodes.new("ShaderNodeMath"), nt.nodes.new("ShaderNodeMapRange")       # nace por debajo del agujero, para que no se vea su boca
        mt.operation = "MULTIPLY"; mr.inputs[1].default_value, mr.inputs[2].default_value, mr.inputs[3].default_value, mr.inputs[4].default_value = 0, -.55, 0, 1
        nt.links.new(sp.outputs[2], mr.inputs[0]); nt.links.new(pw.outputs[0], mt.inputs[0]); nt.links.new(mr.outputs[0], mt.inputs[1]); nt.links.new(mt.outputs[0], mu.inputs[0]); nt.links.new(mp.outputs[0], mu.inputs[1])
        nt.links.new(mu.outputs[0], mu2.inputs[0]); nt.links.new(val.outputs[0], mu2.inputs[1]); nt.links.new(mu2.outputs[0], em.inputs["Strength"])
        d = haz * ((TECHO_Z - .03) / -haz.z)
        n = 18
        o = malla("rayo", [(.27 * math.cos(DOSPI * i / n), .20 * math.sin(DOSPI * i / n), 0) for i in range(n)] + [(d.x + .43 * math.cos(DOSPI * i / n), d.y + .34 * math.sin(DOSPI * i / n), d.z) for i in range(n)],
                  [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], m, None, tuple(HUECO), liso=True)
        o.visible_shadow = False
        curva(nt, 'nodes["fuerza"].outputs[0].default_value', [.30 * k * rayo(f0 / FPS + i / FPS) for i, k in enumerate(kk)], f0)
    w = bpy.data.worlds.new("mundo")
    bpy.context.scene.world = w
    bg = next(n for n in w.node_tree.nodes if n.type == "BACKGROUND")
    bg.inputs[0].default_value = (.020, .018, .045, 1)
    return L


def marca_quemado(M, de, f0, f1):
    """lo que queda en la alfombra: mancha negra con ascuas"""
    r = random.Random(6)
    n = 26
    bo = [(TX + (.30 + r.uniform(-.05, .06)) * math.cos(DOSPI * i / n), TY + (.20 + r.uniform(-.035, .045)) * math.sin(DOSPI * i / n), .0222) for i in range(n)]
    o = malla("quemado", bo, [tuple(range(n))], M["quemado"])
    a = cajas("ascuas", [((r.uniform(.006, .016), r.uniform(.006, .012), .004), (TX + r.uniform(-.24, .24), TY + r.uniform(-.14, .14), .024), Matrix.Rotation(r.uniform(0, 3), 3, "Z")) for _ in range(34)], M["ascua"])
    k = [ss(de, de + .5, f / FPS) for f in range(f0, f1 + 1)]
    for x in (o, a): se_ve(x, lambda t: t >= de + .1, f0, f1)
    curva(M["ascua"].node_tree, f'nodes["{bsdf(M["ascua"]).name}"].inputs["Emission Strength"].default_value', [5 * k_ * (1 - .85 * ss(de + 1, de + 4.5, f0 / FPS + i / FPS)) * (1 + .3 * ruido(i / FPS, 130, 3)) for i, k_ in enumerate(k)], f0)


# ---------- cámara ----------
def _cara(dist, lado, alto, baja=.0):
    """plano pegado a la cara: se calcula con dónde está la cabeza"""
    def fn(E, t):
        c = E["actor"].fk(t)["cabeza"]
        o = c @ V((0, -.12, .15))
        d = V((lado, -1, alto)).normalized()
        return o + d * dist, o + V((0, 0, baja))
    return fn


PLANOS = dict(
    # el plano fijo del cuarto (el de José, un pelo más abierto para la torre)
    lado=dict(p=(-1.33, -3.50, .90), a=(-.055, 0, .735), fov=40, foco="cara", f=2.0),
    torre=dict(p=(-1.02, -2.10, .52), a=(-.36, -.20, .40), fov=40, foco="torre", f=2.4),
    # abierto y mirando algo hacia arriba: caben Carlos, la torre subiendo y el techo
    despegue=dict(p=(-1.10, -4.05, .62), a=(-.02, 0, 1.12), fov=45, foco="cara", f=4.0),
    vuelo=dict(p=(-1.05, -3.70, .50), a=(-.01, 0, 1.56), fov=47, foco="cara", f=4.0),
    # desde abajo: el agujero arriba y Carlos mirándolo
    techo=dict(p=(-1.70, -2.10, .36), a=(.09, -.03, 1.70), fov=62, foco="cara", f=5.0),
    cara=dict(fn=_cara(1.62, -.36, .02, -.18), fov=40, foco="cara", f=2.8),
)


def camara_planos(E, lista, vida=1.0, golpes=()):
    """lista = [(segundo, plano[, duración del viaje[, curva]])]; sin duración, corte seco. plano = nombre o dict como los de PLANOS.
    golpes = [(segundo, fuerza)]: sacudidas; además tiembla sola con la vibración de la torre."""
    f0, f1, Tr, A = E["f0"], E["f1"], E["torre"], E["actor"]
    cam = camara("cam", 40, 3.5, 2.0)
    cam.data.clip_end = 400
    lista = sorted([(x[0], PLANOS[x[1]] if isinstance(x[1], str) else x[1], x[2] if len(x) > 2 else 0, x[3] if len(x) > 3 else "s") for x in lista], key=lambda x: x[0])

    def uno(pl, t):
        p, a = pl["fn"](E, t) if "fn" in pl else (V(pl["p"]), V(pl["a"]))
        r = A.fk(t)
        fo = r["cabeza"] @ V((0, -.14, .15)) if pl.get("foco", "cara") == "cara" else Tr.M(t) @ V((0, -.1, .3)) if pl["foco"] == "torre" else V(pl["foco"])
        return p, a, pl["fov"], pl.get("f", 2.0), fo

    cortes, L, Qs, fv, fd, ap = set(), [], [], [], [], []
    for f in range(f0, f1 + 1):
        t = f / FPS
        v = uno(lista[0][1], t)
        for t0, pl, d, c in lista[1:]:
            if t < t0 - 1e-6: break
            k = ease(c, (t - t0) / d) if d else 1
            w = uno(pl, t)
            v = tuple(x.lerp(y, k) if isinstance(x, Vector) else x + (y - x) * k for x, y in zip(v, w))
        p, a, fov, ab, fo = v
        tb = min(1.0, Tr.q["vibra"](t) * .45 + Tr.q["llama"](t) * .35 * (1 if Tr.te is None or t < Tr.te else 0))
        for t0, fu in golpes:
            if t >= t0: tb += fu * math.exp(-(t - t0) * 5)
        p = p + V((.018 * math.sin(t * 1.1), .010 * math.sin(t * .7), .016 * math.sin(t * .9))) * vida + V((ruido(t, 80, 9), 0, ruido(t, 81, 9))) * .030 * tb
        a = a + V((ruido(t, 82, 8), 0, ruido(t, 83, 8))) * .045 * tb
        L.append(tuple(p)); Qs.append(tuple(mira(p, a, rad(1.1 * tb * ruido(t, 84, 7)))))
        fv.append(12 / math.tan(rad(fov) / 2)); fd.append(max(.1, (fo - p).length)); ap.append(ab)
    cam.rotation_mode = "QUATERNION"
    curva(cam, "location", L, f0); curva(cam, "rotation_quaternion", Qs, f0); curva(cam.data, "lens", fv, f0)
    curva(cam.data, "dof.focus_distance", fd, f0); curva(cam.data, "dof.aperture_fstop", ap, f0)
    for t0, _, d, _ in lista[1:]:                        # en los cortes secos, ni un fotograma a medio camino
        if not d:
            for idb in (cam, cam.data):
                for lay in idb.animation_data.action.layers:
                    for st in lay.strips:
                        for bag in st.channelbags:
                            for fc in bag.fcurves:
                                i = round(t0 * FPS) - 1 - f0
                                if 0 <= i < len(fc.keyframe_points): fc.keyframe_points[i].interpolation = "CONSTANT"
    return cam


# ---------- todo junto ----------
def acabado():
    """el render de jose.py; con tanta pieza hace falta más memoria para las sombras"""
    S = prepara_render(exposicion=0.35, bloom=0.30, umbral=1.2, dispersion=0.004)
    S.eevee.shadow_pool_size = "1024"
    return S


def monta(f0, f1, acciones, torre=None, palabras=(), toma=None, pantalla=None, pantalla2=None, hora="17:58", hollin=None, brillo=lambda t: 1.0,
          color_pantalla="#B4FFF0", parpadeos=None, escena_nueva=True, rayo=lambda t: 1.0):
    """Construye el cuarto con Carlos y clava la animación de los fotogramas f0..f1 (absolutos). Devuelve un dict con todo lo que hay dentro.

    acciones  [(segundo, postura, duración, curva)] (acciones_por_momentos)      torre  funciones de t (torre_por_momentos)
    palabras  [{w, s, e, toma}] como en tiempos.json; mueven la boca               hollin fn(t) 0..1; si no se da, sale con la bocanada
    pantalla, pantalla2  materiales de los dos monitores (comun.pantalla); sin ellos, un relleno
    rayo fn(t) 0..1: cuánto se ve el haz que entra por el agujero (se apaga si la cámara se mete dentro: lo velaría todo)
    """
    if escena_nueva: nueva()
    M = materiales()
    q = {**TORRE_QUIETA, **(torre or {})}
    Tr = Torre(q, PLANOS["techo"]["p"])
    if hollin is None:
        b = q["bocanada"]
        hollin = (lambda t: 0.0) if b is None else (lambda t: ss(b - .04, b + .06, t))
    te = q["techo"]

    def objetivo(t):                                    # la torre hasta que sale; luego el agujero; cuando cae el patito, la taza
        if te is None: return Tr.M(t) @ V((0, 0, .30))
        o = (Tr.M(min(t, te)) @ V((0, 0, .30))).lerp(HUECO, ss(te, te + .3, t))
        pl = q["pato_plop"]
        if pl and t > pl: o = o.lerp(A.taza_en(t), ss(pl, pl + .2, t))
        return o
    A = Actor(acciones, visemas(palabras, toma), hollin, objetivo, f1 / FPS, parpadeos)
    R = cuarto(M, pantalla, pantalla2, hora)
    Si, P, Q, Pa = silla(M), carlos(M), torre_pc(M), patito(M)
    C = Cinta(f0)
    L = luces(M, Q, brillo, color_pantalla, f0, f1, te, rayo)
    anima_carlos(P, Si, A, C, f0, f1, q["pato_plop"])
    anima_torre(Q, Tr, M, C, L, f0, f1)
    anima_pato(Pa, Tr, A, C, f0, f1)
    anima_cuarto(R, Tr, C, f0, f1)
    C.vuelca()
    N = efectos(M, Tr, R, A, f0, f1)
    sueltas = cables(Tr, M, f0, f1, N)
    if q["despega"] is not None: marca_quemado(M, q["despega"], f0, f1)
    else:
        for o, _ in R["techo"]["trozos"]: o.hide_render = True
        R["techo"]["grietas"].hide_render = True
    print("CARLOS: cables que se sueltan", {k: round(v, 2) if v else None for k, v in sueltas.items()}, "· nubes", N.n, flush=True)
    return dict(M=M, cuarto=R, silla=Si, carlos=P, torre_o=Q, pato=Pa, luces=L, actor=A, torre=Tr, f0=f0, f1=f1, cables=sueltas)
