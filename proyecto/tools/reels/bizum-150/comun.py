"""Base común de las dos escenas de Blender 5.3 del reel bizum-150 (la terraza del bar y el cuarto de José).

Uso dentro de una escena:   import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from comun import *
Render:  blender-turno.sh -b --factory-startup -P escena.py -- [frames]    frames: "1,100,200" | "300-420" | "300-420/3" | vacío = todos
Entorno: ANCHO=1080 (final) o 540 (prueba) · MUESTRAS=24 (final) o 8 · SALIDA=carpeta · GUARDA=1 para guardar el .blend
Unidades: metros. Eje Z arriba. El fotograma f de Blender = segundo f/30 del vídeo (f empieza en 0, tiempo ABSOLUTO del reel).
"""
import bpy, json, math, os, random, sys, time
from mathutils import Euler, Matrix, Quaternion, Vector, noise

AQUI = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(AQUI, "../../.."))
W = os.path.abspath(os.path.join(ROOT, "../../2026-12-29_bizum-150"))
PROPS = os.path.join(ROOT, "tools/pov/modelos-pov.blend")   # los 13 modelos de los escenarios fijos
PANT = os.path.join(W, "pantallas")
FPS = 30
_J = json.load(open(os.path.join(ROOT, "src/reels/bizum-150/tiempos.json")))
T = _J["t"]                       # T["wannacry"] = segundos absolutos
FR = lambda k: round(T[k] * FPS)  # FR("wannacry") = fotograma
PALABRAS = _J["palabras"]
ANCHO = int(os.environ.get("ANCHO", 540))
MUESTRAS = int(os.environ.get("MUESTRAS", 8))


def srgb(h):
    """'#141414' -> lineal"""
    h = h.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)


def nueva():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    S = bpy.context.scene
    S.render.fps = FPS
    S.frame_start, S.frame_end = 0, _J["frames"] - 1
    return S


# ---------- materiales ----------
def mat(name, col, rough=0.75, metal=0.0, emit=None, fuerza=0.0, coat=0.0):
    m = bpy.data.materials.new(name)
    b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = (*(srgb(col) if isinstance(col, str) else col), 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    b.inputs["Coat Weight"].default_value = coat
    if emit:
        b.inputs["Emission Color"].default_value = (*(srgb(emit) if isinstance(emit, str) else emit), 1)
        b.inputs["Emission Strength"].default_value = fuerza
    return m


def bsdf(m):
    return next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")


def anima_emision(m, claves, interp="LINEAR"):
    """claves = [(segundo, fuerza), ...]"""
    s = bsdf(m).inputs["Emission Strength"]
    for t, v in claves:
        s.default_value = v
        s.keyframe_insert("default_value", frame=t * FPS)
    _interp(m.node_tree, interp)


def _interp(idb, modo):
    ad = idb.animation_data
    if not ad or not ad.action:
        return
    for layer in ad.action.layers:
        for strip in layer.strips:
            for bag in strip.channelbags:
                for fc in bag.fcurves:
                    for kp in fc.keyframe_points:
                        kp.interpolation = modo


interp = _interp


def hay_secuencia(carpeta, f0, f1):
    d = os.path.join(PANT, carpeta)
    return all(os.path.exists(os.path.join(d, f"f{f:05d}.jpg")) for f in range(f0, f1 + 1))


def pantalla_suelta(name, archivo, fuerza=1.6, brillo=0.15):
    """Como pantalla(), con una sola imagen: para las fotos de prueba, cuando la secuencia entera aún no está."""
    m = bpy.data.materials.new(name)
    nt, b = m.node_tree, bsdf(m)
    t = nt.nodes.new("ShaderNodeTexImage")
    t.image = bpy.data.images.load(archivo)
    t.interpolation, t.extension = "Cubic", "EXTEND"
    nt.links.new(t.outputs["Color"], b.inputs["Emission Color"])
    b.inputs["Base Color"].default_value = (0.004, 0.004, 0.005, 1)
    b.inputs["Emission Strength"].default_value = fuerza
    b.inputs["Roughness"].default_value = brillo
    return m


def pantalla_o_fotos(name, carpeta, f0, f1, fuerza=1.6, brillo=0.15):
    """La secuencia si está entera; si no, las fotos sueltas que haya, que renderiza() cambia en cada fotograma."""
    if hay_secuencia(carpeta, f0, f1):
        return pantalla(name, carpeta, f0, f1, fuerza, brillo)
    d = os.path.join(PANT, carpeta)
    fs = sorted(n for n in os.listdir(d) if n.endswith(".jpg"))
    print(f"AVISO: la secuencia {carpeta} no está entera; uso las {len(fs)} fotos sueltas", flush=True)
    m = pantalla_suelta(name, os.path.join(d, fs[0]), fuerza, brillo)
    img = next(n for n in m.node_tree.nodes if n.type == "TEX_IMAGE")
    ims = {int(n[1:6]): bpy.data.images.load(os.path.join(d, n)) for n in fs}

    def pon(f):
        img.image = ims[max([k for k in ims if k <= f] or [min(ims)])]
    CAMBIOS.append(pon)
    return m


CAMBIOS = []                       # funciones(f) que renderiza() llama antes de cada fotograma


def pantalla(name, carpeta, f0, f1, fuerza=1.6, brillo=0.15):
    """Material emisivo con la secuencia PANT/<carpeta>/f00000.jpg, donde el número = fotograma absoluto del reel.
    Fuera de [f0, f1] se queda el primer o el último fotograma."""
    m = bpy.data.materials.new(name)
    nt = m.node_tree
    b = bsdf(m)
    t = nt.nodes.new("ShaderNodeTexImage")
    img = bpy.data.images.load(os.path.join(PANT, carpeta, f"f{f0:05d}.jpg"))
    img.source = "SEQUENCE"
    t.image = img
    u = t.image_user
    u.frame_start, u.frame_duration, u.frame_offset = f0, f1 - f0 + 1, f0 - 1
    u.use_auto_refresh = True
    t.interpolation = "Cubic"
    t.extension = "EXTEND"
    nt.links.new(t.outputs["Color"], b.inputs["Emission Color"])
    b.inputs["Base Color"].default_value = (0.004, 0.004, 0.005, 1)
    b.inputs["Emission Strength"].default_value = fuerza
    b.inputs["Roughness"].default_value = brillo
    return m


# ---------- geometría ----------
def caja(name, size, loc=(0, 0, 0), m=None, padre=None, rot=(0, 0, 0), bisel=0.0, seg=2):
    """Caja centrada con bisel real (loc y rot en el espacio del padre)."""
    import bmesh
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    bmesh.ops.scale(bm, vec=size, verts=bm.verts)
    if bisel:
        bmesh.ops.bevel(bm, geom=list(bm.edges), offset=min(bisel, min(size) * 0.49), segments=seg, profile=0.6, affect="EDGES")
    uv = bm.loops.layers.uv.new("UVMap")
    for f in bm.faces:
        n = f.normal
        for l in f.loops:
            c = l.vert.co
            if abs(n.y) >= max(abs(n.x), abs(n.z)):
                l[uv].uv = (c.x / size[0] + 0.5 if n.y < 0 else 0.5 - c.x / size[0], c.z / size[2] + 0.5)
            elif abs(n.z) >= abs(n.x):
                l[uv].uv = (c.x / size[0] + 0.5, c.y / size[1] + 0.5)
            else:
                l[uv].uv = (c.y / size[1] + 0.5, c.z / size[2] + 0.5)
    bm.to_mesh(me)
    bm.free()
    if bisel and seg > 1:
        me.shade_auto_smooth() if hasattr(me, "shade_auto_smooth") else None
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    if m:
        me.materials.append(m)
    o.parent = padre
    o.location, o.rotation_euler = loc, rot
    return o


def plano(name, w, h, loc=(0, 0, 0), m=None, padre=None, rot=(0, 0, 0)):
    """Rectángulo en el plano XY local (mira a +Z) con UV 0..1 para pantallas, pósteres y caras."""
    me = bpy.data.meshes.new(name)
    me.from_pydata([(-w / 2, -h / 2, 0), (w / 2, -h / 2, 0), (w / 2, h / 2, 0), (-w / 2, h / 2, 0)], [], [(0, 1, 2, 3)])
    uv = me.uv_layers.new(name="UVMap")
    for i, c in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)]):
        uv.data[i].uv = c
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    if m:
        me.materials.append(m)
    o.parent = padre
    o.location, o.rotation_euler = loc, rot
    return o


def vacio(name, loc=(0, 0, 0), padre=None, rot=(0, 0, 0)):
    o = bpy.data.objects.new(name, None)
    bpy.context.scene.collection.objects.link(o)
    o.parent = padre
    o.location, o.rotation_euler = loc, rot
    return o


def prop(name, loc, rotz=0.0, escala=1.0, nombre=None, rot=None):
    """Trae un modelo de props.blend (Poly Pizza): P_mesita P_lampara P_lata P_cajapizza P_porcion P_estanteria P_libros
    P_zapatillas P_planta P_torrepc P_gato P_cama P_silla. Origen = centro de la base."""
    if name not in bpy.data.objects or nombre:
        with bpy.data.libraries.load(PROPS, link=False) as (src, dst):
            dst.objects = [name]
        o = dst.objects[0]
    else:
        o = bpy.data.objects[name].copy()
    if o.name not in bpy.context.scene.collection.objects:
        bpy.context.scene.collection.objects.link(o)
    o.location = loc
    o.rotation_euler = rot or (0, 0, rotz)
    o.scale = (escala,) * 3
    if nombre:
        o.name = nombre
    return o


def luz(name, tipo, loc, energia, col="#ffffff", rot=(0, 0, 0), padre=None, sombra=True, **kw):
    """tipo: POINT AREA SPOT SUN. kw: size, size_y, shape, spot_size, spot_blend, shadow_soft_size, spread..."""
    L = bpy.data.lights.new(name, tipo)
    L.energy = energia
    L.color = srgb(col) if isinstance(col, str) else col
    L.use_shadow = sombra
    for k, v in kw.items():
        setattr(L, k, v)
    o = bpy.data.objects.new(name, L)
    bpy.context.scene.collection.objects.link(o)
    o.parent = padre
    o.location, o.rotation_euler = loc, rot
    return o


def anima_luz(o, claves, interp_="LINEAR"):
    """claves = [(segundo, energía, color|None), ...]"""
    for t, e, c in claves:
        o.data.energy = e
        o.data.keyframe_insert("energy", frame=t * FPS)
        if c is not None:
            o.data.color = srgb(c) if isinstance(c, str) else c
            o.data.keyframe_insert("color", frame=t * FPS)
    _interp(o.data, interp_)


# ---------- manos de bloques (estilo de la referencia) ----------
PIEL = "#C98E6B"


def mano(name, lado, piel, manga, padre=None, largo_manga=0.34):
    """Mano de bloques. lado=-1 izquierda, +1 derecha. Ejes locales: +Y hacia los dedos, +Z dorso arriba, palma mira a -Z.
    Origen en la muñeca. Devuelve dict(raiz, dedos=[[nudillo, falange], ...x4], pulgar=[base, punta]).
    Doblar un dedo = rotation_euler.x NEGATIVA en nudillo y falange (hacia la palma)."""
    r = vacio(name, (0, 0, 0), padre)
    caja(name + "_palma", (0.082, 0.092, 0.030), (0, 0.050, 0), piel, r, bisel=0.009, seg=4)
    caja(name + "_muneca", (0.058, 0.05, 0.036), (0, -0.005, 0), piel, r, bisel=0.009, seg=4)
    caja(name + "_puno", (0.092, 0.035, 0.072), (0, -0.035, 0), manga, r, bisel=0.010)
    caja(name + "_manga", (0.086, largo_manga, 0.068), (0, -0.045 - largo_manga / 2, 0), manga, r, bisel=0.012)
    dedos = []
    for i, (l1, l2) in enumerate([(0.040, 0.034), (0.045, 0.038), (0.041, 0.035), (0.032, 0.028)]):
        x = -lado * (0.0305 - i * 0.0203)
        n = vacio(f"{name}_n{i}", (x, 0.096 - (0.004 if i in (0, 3) else 0), 0.002), r)
        caja(f"{name}_d{i}a", (0.0185, l1, 0.0195), (0, l1 / 2, 0), piel, n, bisel=0.0062, seg=5)
        p = vacio(f"{name}_p{i}", (0, l1, 0), n)
        caja(f"{name}_d{i}b", (0.0175, l2, 0.0180), (0, l2 / 2 - 0.001, 0), piel, p, bisel=0.0062, seg=5)
        dedos.append([n, p])
    b = vacio(name + "_t0", (-lado * 0.036, 0.022, -0.004), r, (0, 0, lado * 0.75))
    caja(name + "_ta", (0.022, 0.042, 0.021), (0, 0.020, 0), piel, b, bisel=0.0070, seg=5)
    q = vacio(name + "_t1", (0, 0.040, 0), b, (0, 0, -lado * 0.35))
    caja(name + "_tb", (0.020, 0.034, 0.019), (0, 0.016, 0), piel, q, bisel=0.0070, seg=5)
    for o in r.children_recursive:                             # tan cerca de la cámara, las caras del bisel se veían como un cristal tallado
        if o.type == "MESH":
            o.data.shade_smooth(); o.data.set_sharp_from_angle(angle=math.radians(35))
    return dict(raiz=r, dedos=dedos, pulgar=[b, q])


# ---------- animación ----------
def ss(a, b, x):
    x = min(1.0, max(0.0, (x - a) / max(b - a, 1e-6)))
    return x * x * (3 - 2 * x)


def sale(a, b, x):
    """entrada rápida que frena (ease out)"""
    x = min(1.0, max(0.0, (x - a) / max(b - a, 1e-6)))
    return 1 - (1 - x) ** 3


def mezcla(a, b, k):
    return a + (b - a) * k


def ruido(t, semilla, frec=1.0):
    return noise.noise(Vector((t * frec, semilla * 17.31, semilla * 3.7)))


def hornea(o, f0, f1, fn, paso=1):
    """fn(t) -> dict(loc=, rot=(euler) | quat=, esc=). Una clave por fotograma, interpolación lineal."""
    for f in range(f0, f1 + 1, paso):
        d = fn(f / FPS)
        if "loc" in d:
            o.location = d["loc"]; o.keyframe_insert("location", frame=f)
        if "rot" in d:
            o.rotation_euler = d["rot"]; o.keyframe_insert("rotation_euler", frame=f)
        if "quat" in d:
            o.rotation_mode = "QUATERNION"
            o.rotation_quaternion = d["quat"]; o.keyframe_insert("rotation_quaternion", frame=f)
        if "esc" in d:
            o.scale = d["esc"]; o.keyframe_insert("scale", frame=f)
    _interp(o, "LINEAR")


def mira(desde, hacia, giro=0.0):
    """cuaternión de cámara que mira de un punto a otro, con inclinación lateral en radianes"""
    q = (Vector(hacia) - Vector(desde)).to_track_quat("-Z", "Y")
    return q @ Quaternion((0, 0, 1), giro)


def camara(name="cam", fov_v=62, foco=1.0, f=2.8):
    c = bpy.data.objects.new(name, bpy.data.cameras.new(name))
    S = bpy.context.scene
    S.collection.objects.link(c)
    S.camera = c
    c.data.sensor_fit = "VERTICAL"
    c.data.sensor_height = 24
    c.data.lens = 12 / math.tan(math.radians(fov_v) / 2)
    c.data.clip_start = 0.01
    c.data.dof.use_dof = True
    c.data.dof.focus_distance = foco
    c.data.dof.aperture_fstop = f
    return c


# ---------- render ----------
def prepara_render(exposicion=0.0, bloom=0.35, umbral=1.0, dispersion=0.006, contraste="AgX - Medium High Contrast", motion_blur=True):
    S = bpy.context.scene
    S.render.engine = "BLENDER_EEVEE"
    e = S.eevee
    e.taa_render_samples = MUESTRAS
    e.use_shadows = True
    e.shadow_ray_count = 1
    e.shadow_step_count = 4
    e.use_raytracing = True
    e.ray_tracing_method = "SCREEN"
    e.use_fast_gi = True
    S.render.use_motion_blur = motion_blur
    S.render.motion_blur_shutter = 0.4
    S.render.motion_blur_position = "START"      # hacia delante: si empieza antes, el primer fotograma de cada corte mezcla los dos planos
    S.render.resolution_x, S.render.resolution_y = ANCHO, ANCHO * 16 // 9
    S.render.resolution_percentage = 100
    S.render.image_settings.file_format = "PNG" if os.environ.get("PNG") else "JPEG"
    S.render.image_settings.quality = 96
    S.view_settings.view_transform = "AgX"
    try:
        S.view_settings.look = contraste
    except TypeError:
        pass
    S.view_settings.exposure = exposicion
    g = bpy.data.node_groups.new("comp", "CompositorNodeTree")
    g.interface.new_socket("Image", in_out="OUTPUT", socket_type="NodeSocketColor")
    S.compositing_node_group = g
    S.render.use_compositing = True
    rl = g.nodes.new("CompositorNodeRLayers")
    gl = g.nodes.new("CompositorNodeGlare")
    gl.inputs["Type"].default_value = "Bloom"
    gl.inputs["Threshold"].default_value = umbral
    gl.inputs["Strength"].default_value = bloom
    gl.inputs["Size"].default_value = 0.55
    ld = g.nodes.new("CompositorNodeLensdist")
    ld.inputs["Dispersion"].default_value = dispersion
    ou = g.nodes.new("NodeGroupOutput")
    g.links.new(rl.outputs["Image"], gl.inputs["Image"])
    g.links.new(gl.outputs["Image"], ld.inputs["Image"])
    g.links.new(ld.outputs["Image"], ou.inputs[0])
    return S


def lista_frames(todos):
    a = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    if not a or not a[0]:
        return list(todos)
    out = []
    for p in a[0].split(","):
        paso = 1
        if "/" in p:
            p, s = p.split("/"); paso = int(s)
        if "-" in p:
            x, y = p.split("-"); out += list(range(int(x), int(y) + 1, paso))
        else:
            out.append(int(p))
    return out


def renderiza(nombre, todos):
    """Escribe SALIDA/f00000.jpg. Con SALTA=1 no repite los que ya existen (para repartir y reanudar)."""
    S = bpy.context.scene
    sal = os.environ.get("SALIDA", os.path.join(W, "fotogramas", nombre))
    os.makedirs(sal, exist_ok=True)
    if os.environ.get("GUARDA"):
        bpy.ops.wm.save_as_mainfile(filepath=os.path.join(W, "blender", f"{nombre}.blend"))
    ext = "png" if S.render.image_settings.file_format == "PNG" else "jpg"
    for f in lista_frames(todos):
        p = os.path.join(sal, f"f{f:05d}.{ext}")
        if os.environ.get("SALTA") and os.path.exists(p):
            continue
        S.frame_set(f)
        for fn in CAMBIOS:
            fn(f)
        S.render.filepath = p
        t = time.time()
        bpy.ops.render.render(write_still=True)
        print(f"FRAME {f} {time.time() - t:.2f}s", flush=True)
