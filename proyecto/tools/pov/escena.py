# Escena pov de prueba: "¿Y si mañana se cayera internet en todo el mundo?"
# Calle comercial de noche (tipo Gran Vía), multitud de bloques, pantallas que se apagan, tú con el móvil.
# Con gráfica: ANCHO=1080 MUESTRAS=32 SOMBRAS=1 blender -b -P escena.py -- /tmp/pov/frames/ [1,100,200]
import bpy, math, random, sys, os
from mathutils import Vector, Euler

args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT = args[0] if args else "/tmp/pov/frames/"
FR = args[1] if len(args) > 1 else None  # "1,120,200" para pruebas
AQUI = os.path.dirname(os.path.abspath(__file__))
TEX = os.path.join(AQUI, "tex", "")
SKY_GLB = os.path.join(AQUI, "skyline.glb")
ANCHO = int(os.environ.get("ANCHO", 720))  # 1080 para el final
MUESTRAS = int(os.environ.get("MUESTRAS", 8))  # 32+ con gráfica
SOMBRAS = os.environ.get("SOMBRAS", "0") == "1"  # sombras en las farolas: solo con gráfica
FPS, N = 30, 360
random.seed(7)

bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
S.render.fps = FPS
S.frame_start, S.frame_end = 1, N

# ---------- utilidades ----------
def mat(name, col, emit=None, strength=0.0, rough=0.8):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*col, 1)
    b.inputs["Roughness"].default_value = rough
    if emit:
        b.inputs["Emission Color"].default_value = (*emit, 1)
        b.inputs["Emission Strength"].default_value = strength
    return m

def img_mat(name, path, strength=0.0, emissive=False):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    t = nt.nodes.new("ShaderNodeTexImage")
    t.image = bpy.data.images.load(path)
    t.interpolation = "Closest" if "face" in path else "Linear"
    nt.links.new(t.outputs["Color"], b.inputs["Base Color"])
    if emissive:
        nt.links.new(t.outputs["Color"], b.inputs["Emission Color"])
        b.inputs["Emission Strength"].default_value = strength
    b.inputs["Roughness"].default_value = 0.6
    return m

def box(name, loc, size, m, parent=None, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.object
    o.name = name
    o.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    o.data.materials.append(m)
    if parent:
        o.parent = parent
        o.matrix_parent_inverse = parent.matrix_world.inverted()
    return o

def plane(name, loc, size, m, rot):
    bpy.ops.mesh.primitive_plane_add(size=1, location=loc, rotation=rot)
    o = bpy.context.object
    o.name = name
    o.scale = (size[0], size[1], 1)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    o.data.materials.append(m)
    return o

def empty(name, loc, parent=None):
    e = bpy.data.objects.new(name, None)
    S.collection.objects.link(e)
    e.location = loc
    if parent:
        e.parent = parent
    return e

def key(o, path, frame, val, idx=-1):
    setattr(o, path, val) if idx < 0 else getattr(o, path).__setitem__(idx, val)
    o.keyframe_insert(path, index=idx, frame=frame)

def smoothstep(a, b, x):
    x = min(1, max(0, (x - a) / (b - a)))
    return x * x * (3 - 2 * x)

# ---------- mundo: cielo de anochecer ----------
w = bpy.data.worlds.new("cielo")
w.use_nodes = True
nt = w.node_tree
bg = nt.nodes["Background"]
tc = nt.nodes.new("ShaderNodeTexCoord")
sep = nt.nodes.new("ShaderNodeSeparateXYZ")
mr = nt.nodes.new("ShaderNodeMapRange")
ramp = nt.nodes.new("ShaderNodeValToRGB")
nt.links.new(tc.outputs["Generated"], sep.inputs[0])
nt.links.new(sep.outputs["Z"], mr.inputs["Value"])
mr.inputs["From Min"].default_value = -0.05
mr.inputs["From Max"].default_value = 0.45
nt.links.new(mr.outputs["Result"], ramp.inputs["Fac"])
nt.links.new(ramp.outputs["Color"], bg.inputs["Color"])
ramp.color_ramp.elements[0].position = 0.0
ramp.color_ramp.elements[0].color = (1.0, 0.38, 0.2, 1)
ramp.color_ramp.elements[1].position = 1.0
ramp.color_ramp.elements[1].color = (0.01, 0.012, 0.05, 1)
mid = ramp.color_ramp.elements.new(0.25)
mid.color = (0.32, 0.08, 0.32, 1)
mid2 = ramp.color_ramp.elements.new(0.55)
mid2.color = (0.04, 0.04, 0.16, 1)
bg.inputs["Strength"].default_value = 0.35
S.world = w

# ---------- luces ----------
sun = bpy.data.objects.new("sol", bpy.data.lights.new("sol", "SUN"))
S.collection.objects.link(sun)
sun.data.energy = 0.6
sun.data.color = (1.0, 0.55, 0.4)
sun.data.angle = math.radians(3)
sun.rotation_euler = Euler((math.radians(80), 0, math.radians(200)))
fill = bpy.data.objects.new("relleno", bpy.data.lights.new("relleno", "SUN"))
S.collection.objects.link(fill)
fill.data.energy = 0.25
fill.data.color = (0.5, 0.55, 1.0)
fill.data.use_shadow = False
fill.rotation_euler = Euler((math.radians(50), 0, math.radians(20)))

# ---------- calle ----------
asfalto = mat("asfalto", (0.05, 0.05, 0.06), rough=0.35)
acera = mat("acera", (0.35, 0.32, 0.30), rough=0.7)
raya = mat("raya", (0.9, 0.9, 0.85), rough=0.6)
box("calzada", (0, 45, -0.05), (12, 130, 0.1), asfalto)
for sx in (-1, 1):
    box(f"acera{sx}", (sx * 7.5, 45, 0.05), (4, 130, 0.12), acera)
for y in range(-4, 110, 6):
    box(f"raya{y}", (0, y, 0.005), (0.18, 2.6, 0.01), raya)
for y in range(2, 40, 1):  # paso de cebra delante
    pass
for i in range(7):
    box(f"cebra{i}", (-4.2 + i * 1.4, 14, 0.006), (0.8, 3.2, 0.01), raya)

# ---------- edificios con ventanas encendidas ----------
def edificio_mat(i, col):
    m = bpy.data.materials.new(f"edif{i}")
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    br = nt.nodes.new("ShaderNodeTexBrick")
    tc = nt.nodes.new("ShaderNodeTexCoord")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    com = nt.nodes.new("ShaderNodeCombineXYZ")
    nt.links.new(tc.outputs["Object"], sep.inputs[0])
    nt.links.new(sep.outputs["Y"], com.inputs["X"])
    nt.links.new(sep.outputs["Z"], com.inputs["Y"])
    nt.links.new(com.outputs[0], br.inputs["Vector"])
    br.offset = 0
    br.inputs["Scale"].default_value = 0.42
    br.inputs["Mortar Size"].default_value = 0.3
    br.inputs["Brick Width"].default_value = 1.0
    br.inputs["Row Height"].default_value = 1.0
    br.inputs["Color1"].default_value = (1.0, 0.66, 0.3, 1)
    br.inputs["Color2"].default_value = (0.25, 0.3, 0.45, 1)
    br.inputs["Mortar"].default_value = (*col, 1)
    nt.links.new(br.outputs["Color"], b.inputs["Base Color"])
    mix = nt.nodes.new("ShaderNodeMath")
    mix.operation = "SUBTRACT"
    mix.inputs[0].default_value = 1.0
    nt.links.new(br.outputs["Fac"], mix.inputs[1])  # 1 en ventana
    mul = nt.nodes.new("ShaderNodeMath")
    mul.operation = "MULTIPLY"
    mul.inputs[1].default_value = 1.6
    nt.links.new(mix.outputs[0], mul.inputs[0])
    nt.links.new(br.outputs["Color"], b.inputs["Emission Color"])
    nt.links.new(mul.outputs[0], b.inputs["Emission Strength"])
    b.inputs["Roughness"].default_value = 0.7
    return m

fach = [(0.55, 0.35, 0.28), (0.62, 0.55, 0.45), (0.35, 0.38, 0.45), (0.7, 0.62, 0.5), (0.45, 0.3, 0.3), (0.3, 0.33, 0.3)]
y = -8
i = 0
anuncios = []
while y < 95:
    for sx in (-1, 1):
        wdt = random.uniform(7, 11)
        h = random.uniform(14, 34)
        d = 10
        col = random.choice(fach)
        box(f"ed{i}_{sx}", (sx * (9.5 + d / 2), y + wdt / 2, h / 2), (d, wdt - 0.4, h), edificio_mat(i * 2 + (sx > 0), col))
        # bajo comercial iluminado
        box(f"tienda{i}_{sx}", (sx * 9.45, y + wdt / 2, 1.6), (0.1, wdt - 1.2, 2.6), mat(f"esc{i}{sx}", (1, 0.9, 0.7), (1, 0.85, 0.6), 3.0))
        box(f"toldo{i}_{sx}", (sx * 9.0, y + wdt / 2, 3.15), (1.0, wdt - 1.0, 0.25), mat(f"toldo{i}{sx}", random.choice([(0.7, 0.1, 0.1), (0.1, 0.3, 0.6), (0.1, 0.45, 0.3), (0.8, 0.6, 0.1)])))
    y += 10.5
    i += 1

# pantallas publicitarias grandes en las fachadas (se apagan en el vídeo)
pos = [(-1, 10, 9), (1, 16, 11), (-1, 24, 12), (1, 31, 8), (-1, 38, 14), (1, 44, 12), (-1, 54, 10), (1, 60, 15)]
for j, (sx, yy, zz) in enumerate(pos):
    m = img_mat(f"anuncio{j}", f"{TEX}ad{j % 8}.png", 6.0, True)
    o = plane(f"pantalla{j}", (sx * 9.33, yy, zz), (5.0, 7.5), m, (math.pi / 2, 0, sx * -math.pi / 2))
    box(f"marco{j}", (sx * 9.42, yy, zz), (0.1, 5.4, 7.9), mat(f"marco{j}", (0.05, 0.05, 0.05)))
    anuncios.append((o, m))
# letreros de neón verticales
neon = [(1, 0.2, 0.6), (0.2, 0.9, 1), (1, 0.75, 0.2), (0.6, 0.3, 1)]
for j in range(10):
    sx = -1 if j % 2 else 1
    c = neon[j % 4]
    box(f"neon{j}", (sx * 8.9, 4 + j * 6.5, 6.5), (0.25, 0.8, 4.0), mat(f"neon{j}", c, c, 12.0))

# ciudad al fondo (Sketchfab, CC BY: "Low Poly Night City Building Skyline")
bpy.ops.import_scene.gltf(filepath=SKY_GLB)
sky_objs = [o for o in bpy.context.selected_objects]
root = empty("skyline", (0, 0, 0))
for o in sky_objs:
    if o.parent is None:
        o.parent = root
root.scale = (1, 1, 1)
root.location = (-17, 223, -2)
root.rotation_euler = (0, 0, math.radians(90))

# farolas
lampm = mat("farola", (0.1, 0.1, 0.1))
bulb = mat("bombilla", (1, 0.8, 0.5), (1, 0.75, 0.45), 20)
for yy in range(4, 90, 12):
    for sx in (-1, 1):
        box(f"poste{yy}{sx}", (sx * 6.2, yy, 2.5), (0.15, 0.15, 5), lampm)
        box(f"bulbo{yy}{sx}", (sx * 5.7, yy, 5.0), (0.8, 0.35, 0.18), bulb)
        L = bpy.data.objects.new(f"luz{yy}{sx}", bpy.data.lights.new(f"luz{yy}{sx}", "POINT"))
        S.collection.objects.link(L)
        L.location = (sx * 5.7, yy, 4.7)
        L.data.energy = 600
        L.data.color = (1, 0.7, 0.4)
        L.data.shadow_soft_size = 0.5
        L.data.use_shadow = SOMBRAS

# coches parados con faros
for j, (xx, yy, c) in enumerate([(-3, 26, (0.8, 0.1, 0.1)), (3, 34, (0.95, 0.75, 0.1)), (-3, 47, (0.1, 0.3, 0.8)), (3, 58, (0.9, 0.9, 0.9))]):
    car = box(f"coche{j}", (xx, yy, 0.55), (1.8, 4.2, 0.8), mat(f"coche{j}", c, rough=0.3))
    box(f"cab{j}", (xx, yy + 0.3, 1.2), (1.6, 2.2, 0.6), mat(f"cab{j}", (0.08, 0.1, 0.14), rough=0.1))
    for s2 in (-0.6, 0.6):
        box(f"faro{j}{s2}", (xx + s2, yy - 2.12, 0.6), (0.35, 0.05, 0.18), mat(f"faro{j}{s2}", (1, 1, 0.9), (1, 0.95, 0.8), 25))

# ---------- personas de bloques ----------
PAL = [(0.85, 0.2, 0.2), (0.15, 0.45, 0.85), (0.95, 0.75, 0.15), (0.2, 0.65, 0.35), (0.6, 0.3, 0.8), (0.95, 0.95, 0.95),
       (0.1, 0.1, 0.12), (0.95, 0.45, 0.15), (0.3, 0.8, 0.85), (0.9, 0.5, 0.65)]
PANTS = [(0.12, 0.15, 0.3), (0.1, 0.1, 0.1), (0.35, 0.3, 0.25), (0.2, 0.25, 0.35)]
HAIR = [(0.08, 0.05, 0.03), (0.3, 0.18, 0.08), (0.75, 0.6, 0.3), (0.5, 0.15, 0.05), (0.15, 0.15, 0.15)]
face_mats = {}
def face_mat(si, e):
    k = (si, e)
    if k not in face_mats:
        face_mats[k] = img_mat(f"cara{si}{e}", f"{TEX}face{si}_{e}.png")
    return face_mats[k]
skin_cols = [(0.8, 0.52, 0.36), (0.58, 0.27, 0.15), (0.3, 0.14, 0.06), (0.16, 0.07, 0.03), (0.87, 0.62, 0.45)]
skin_cols = [(232/255, 190/255, 160/255), (201/255, 142/255, 107/255), (150/255, 100/255, 70/255), (110/255, 70/255, 45/255), (240/255, 205/255, 175/255)]

def persona(name, loc, rotz, scale=1.0, surprise=False):
    si = random.randrange(5)
    root = empty(name, loc)
    root.rotation_euler = (0, 0, rotz)
    root.scale = (scale,) * 3
    shirt = mat(name + "c", random.choice(PAL))
    pants = mat(name + "p", random.choice(PANTS))
    skin = mat(name + "s", skin_cols[si])
    hair = mat(name + "h", random.choice(HAIR))
    parts = {}
    def b(n, l, s, m, par):
        o = box(name + n, l, s, m)
        o.parent = par
        o.location = l
        return o
    hip = empty(name + "hip", (0, 0, 0.95), root)
    b("torso", (0, 0, 0.3), (0.46, 0.26, 0.56), shirt, hip)
    head = empty(name + "head", (0, 0, 0.6), hip)
    hm = bpy.data.meshes.new(name + "hm")
    bpy.ops.mesh.primitive_cube_add(size=1)
    ho = bpy.context.object
    ho.scale = (0.32, 0.32, 0.32)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    ho.data.materials.append(skin)
    ho.data.materials.append(face_mat(si, 1 if surprise else 0))
    # cara mirando a -Y (delante); la cara frontal del cubo es la de normal -Y
    for p in ho.data.polygons:
        if p.normal.y < -0.9:
            p.material_index = 1
    # UV de la cara frontal entera
    uv = ho.data.uv_layers.active.data
    for p in ho.data.polygons:
        if p.material_index == 1:
            for li, (u, v) in zip(p.loop_indices, [(0, 0), (1, 0), (1, 1), (0, 1)]):
                pass
    ho.parent = head
    ho.location = (0, 0, 0.16)
    ho.name = name + "cabeza"
    b("pelo", (0, 0.02, 0.35), (0.34, 0.35, 0.08), hair, head)
    b("nuca", (0, 0.15, 0.2), (0.34, 0.05, 0.3), hair, head)
    arms = []
    for sx in (-1, 1):
        sh = empty(name + f"hom{sx}", (sx * 0.31, 0, 0.55), hip)
        b(f"brazo{sx}", (0, 0, -0.24), (0.14, 0.16, 0.48), shirt, sh)
        b(f"mano{sx}", (0, 0, -0.52), (0.13, 0.14, 0.1), skin, sh)
        arms.append(sh)
    legs = []
    for sx in (-1, 1):
        hp = empty(name + f"cad{sx}", (sx * 0.12, 0, 0.0), hip)
        b(f"pierna{sx}", (0, 0, -0.45), (0.2, 0.22, 0.9), pants, hp)
        b(f"zap{sx}", (0, -0.04, -0.92), (0.21, 0.3, 0.08), mat(name + f"z{sx}", (0.9, 0.9, 0.9) if random.random() < 0.4 else (0.1, 0.1, 0.1)), hp)
        legs.append(hp)
    return root, hip, head, arms, legs

def fix_face_uv(o):
    # la cara frontal (normal -Y) usa toda la textura
    me = o.data
    uvl = me.uv_layers.active.data
    for p in me.polygons:
        if p.normal.y < -0.9:
            vs = [me.vertices[me.loops[li].vertex_index].co for li in p.loop_indices]
            for li, co in zip(p.loop_indices, vs):
                uvl[li].uv = (0.5 - co.x / 0.32 * -1 * -1 if False else (co.x / 0.32 + 0.5), co.z / 0.32 + 0.5)

people = []
def anima_persona(p, mode, speed, path0, dirv, phase, stop_at=None):
    root, hip, head, arms, legs = p
    fix_face_uv(head.children[0] if head.children[0].type == "MESH" else [c for c in head.children if c.name.endswith("cabeza")][0])
    for f in range(1, N + 1, 2):
        t = f / FPS
        stopk = smoothstep(stop_at, stop_at + 1.2, t) if stop_at else 0.0
        if mode == "walk":
            # distancia recorrida integrando la velocidad (frena al apagarse todo)
            dist = speed * (min(t, stop_at or 99) + (max(0, t - (stop_at or 99)) * 0) ) if not stop_at else speed * (t if t < stop_at else stop_at + 0.6 * (1 - math.exp(-(t - stop_at) * 1.5)))
            loc = Vector(path0) + Vector(dirv) * dist
            root.location = loc
            root.keyframe_insert("location", frame=f)
            amp = 0.55 * (1 - stopk)
            sw = math.sin(t * 2 * math.pi * speed * 0.9 + phase) * amp
            for k, a in enumerate(arms):
                a.rotation_euler = (sw * (1 if k else -1), 0, 0)
                a.keyframe_insert("rotation_euler", frame=f)
            for k, l in enumerate(legs):
                l.rotation_euler = (sw * (-1 if k else 1), 0, 0)
                l.keyframe_insert("rotation_euler", frame=f)
            hip.location = (0, 0, 0.95 + abs(math.sin(t * 2 * math.pi * speed * 0.9 + phase)) * 0.04 * (1 - stopk))
            hip.keyframe_insert("location", frame=f)
        else:  # parado mirando el móvil; levanta la cabeza cuando se apaga todo
            arms[1].rotation_euler = (-1.2 * (1 - stopk * 0.6), 0, -0.3)
            arms[1].keyframe_insert("rotation_euler", frame=f)
            hip.location = (0, 0, 0.95 + math.sin(t * 1.5 + phase) * 0.01)
            hip.keyframe_insert("location", frame=f)
        head.rotation_euler = ((-0.35 if mode == "phone" else 0) * (1 - stopk) + stopk * 0.35, 0, math.sin(t * 0.7 + phase) * 0.15 * (1 - stopk) + stopk * 0.3 * math.sin(phase))
        head.keyframe_insert("rotation_euler", frame=f)

STOP = 6.4  # segundos: se apagan las pantallas y la gente se para
for j in range(80):
    side = random.choice([-1, 1])
    x = side * random.uniform(5.8, 8.6) if random.random() < 0.75 else random.uniform(-4.5, 4.5)
    yy = random.uniform(3, 55)
    if random.random() < 0.3:
        p = persona(f"p{j}", (x, yy, 0.1 if abs(x) > 5.5 else 0), random.uniform(0, 6.28))
        anima_persona(p, "phone", 0, (x, yy, 0), (0, 0, 0), random.uniform(0, 6), STOP + random.uniform(0, 1.5))
    else:
        dirn = random.choice([-1, 1])
        p = persona(f"p{j}", (x, yy, 0), 0 if dirn < 0 else math.pi)
        z = 0.1 if abs(x) > 5.5 else 0
        anima_persona(p, "walk", random.uniform(1.1, 1.6), (x, yy, z), (0, -dirn * 1.0, 0) if False else (0, dirn * -1.0 * -1, 0), random.uniform(0, 6), STOP + random.uniform(0, 1.2))
        # orientación: la cara mira a -Y local; dirección de avance = (0, dirn)
        p[0].rotation_euler = (0, 0, math.pi if dirn > 0 else 0)
    people.append(p)

# vecino que te mira al final (a tu derecha)
amigo = persona("amigo", (1.25, 3.7, 0), math.radians(-56), surprise=True)
anima_persona(amigo, "phone", 0, (1.25, 3.7, 0), (0, 0, 0), 1.0, 8.5)

# ---------- cámara al hombro + tu mano con el móvil ----------
cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
S.collection.objects.link(cam)
S.camera = cam
cam.data.lens = 20  # ~ FOV vertical 62 en 9:16
cam.data.sensor_fit = "VERTICAL"
cam.data.sensor_height = 24
cam.data.lens = 21
cam.data.clip_start = 0.02

skin_you = mat("tu_piel", skin_cols[1])
sleeve = mat("tu_manga", (0.12, 0.14, 0.2))
hand = empty("mano", (0.06, -0.15, -0.44), cam)
hand.rotation_euler = (-0.25, 0, -0.08)
def hb(n, l, sz, m, r=(0, 0, 0)):
    o = box(n, (0, 0, 0), sz, m)
    o.parent = hand
    o.location = l
    o.rotation_euler = r
    return o
hb("movil", (0, 0, 0), (0.075, 0.15, 0.008), mat("movil", (0.04, 0.04, 0.05), rough=0.2))
hb("palma", (0.0, -0.06, -0.012), (0.095, 0.075, 0.022), skin_you)
hb("pulgar", (-0.045, -0.01, 0.0), (0.02, 0.06, 0.02), skin_you, (0, 0, -0.3))
for k in range(3):
    hb(f"dedo{k}", (0.043, 0.02 - k * 0.025, -0.002), (0.018, 0.02, 0.02), skin_you)
hb("antebrazo", (0.03, -0.17, -0.03), (0.075, 0.18, 0.075), sleeve, (0.5, 0, 0.15))
on = plane("pant_on", (0, 0, 0), (0.068, 0.14), img_mat("p_on", TEX + "phone_on.png", 2.5, True), (0, 0, 0))
off = plane("pant_off", (0, 0, 0), (0.068, 0.14), img_mat("p_off", TEX + "phone_off.png", 2.0, True), (0, 0, 0))
for o in (on, off):
    o.parent = hand
    o.location = (0, 0, 0.0045)
    o.rotation_euler = (0, 0, 0)

T_OFF = 3.2  # el móvil se queda sin conexión
for f in (1, int(T_OFF * FPS) - 1):
    off.hide_render = True; off.keyframe_insert("hide_render", frame=f)
    on.hide_render = False; on.keyframe_insert("hide_render", frame=f)
off.hide_render = False; off.keyframe_insert("hide_render", frame=int(T_OFF * FPS))
on.hide_render = True; on.keyframe_insert("hide_render", frame=int(T_OFF * FPS))

def cam_at(t):
    walk = smoothstep(0, 5.2, t)
    yy = -1.0 + 3.2 * walk - 3.2 * smoothstep(0, 5.2, t) + 3.2 * min(t, 5.2) / 5.2 * 0 + 3.0 * smoothstep(0, 5.5, t)
    step = (1 - smoothstep(4.5, 5.5, t)) * math.sin(t * 2 * math.pi * 1.8) * 0.03
    loc = Vector((math.sin(t * 0.8) * 0.02, yy, 1.65 + step + math.sin(t * 1.7) * 0.006))
    # mirada: calle → pantallas arriba a la izquierda → tu vecino a la derecha
    up = smoothstep(5.6, 7.0, t)
    side = smoothstep(9.0, 10.4, t)
    tgt_calle = Vector((0.2, yy + 20, 1.9))
    tgt_up = Vector((-9.4, yy + 9.5, 9.5))
    tgt_amigo = Vector((1.05, 3.7, 1.45))
    tgt = tgt_calle.lerp(tgt_up, up).lerp(tgt_amigo, side)
    tgt += Vector((math.sin(t * 1.3) * 0.05, 0, math.sin(t * 2.1) * 0.04))
    return loc, tgt

for f in range(1, N + 1):
    t = f / FPS
    loc, tgt = cam_at(t)
    cam.location = loc
    d = tgt - loc
    cam.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    cam.keyframe_insert("location", frame=f)
    cam.keyframe_insert("rotation_euler", frame=f)
    # la mano baja al mirar arriba y vuelve
    low = smoothstep(5.4, 6.4, t) * (1 - smoothstep(9.0, 9.8, t)) * 0.0 + smoothstep(5.4, 6.4, t)
    hand.location = (0.06, -0.15 - low * 0.25, -0.44)
    hand.keyframe_insert("location", frame=f)

# pantallas que se apagan de una en una
for j, (o, m) in enumerate(anuncios):
    b = m.node_tree.nodes["Principled BSDF"]
    s = b.inputs["Emission Strength"]
    t0 = STOP - 0.4 + j * 0.22
    s.default_value = 6.0
    s.keyframe_insert("default_value", frame=int(t0 * FPS))
    s.default_value = 0.0
    s.keyframe_insert("default_value", frame=int(t0 * FPS) + 3)
    c = b.inputs["Base Color"]
    # base negra al apagarse
    lk = [l for l in m.node_tree.links if l.to_socket == c]
    mixn = m.node_tree.nodes.new("ShaderNodeMixRGB")
    tex = lk[0].from_socket
    m.node_tree.links.remove(lk[0])
    m.node_tree.links.new(tex, mixn.inputs[1])
    mixn.inputs[2].default_value = (0.01, 0.01, 0.012, 1)
    m.node_tree.links.new(mixn.outputs[0], c)
    mixn.inputs[0].default_value = 0
    mixn.inputs[0].keyframe_insert("default_value", frame=int(t0 * FPS))
    mixn.inputs[0].default_value = 1
    mixn.inputs[0].keyframe_insert("default_value", frame=int(t0 * FPS) + 3)

# ---------- render ----------
S.render.engine = "BLENDER_EEVEE_NEXT"
S.eevee.taa_render_samples = MUESTRAS
S.eevee.use_shadows = True
S.eevee.shadow_ray_count = 1
S.eevee.use_raytracing = False
S.render.resolution_x, S.render.resolution_y = ANCHO, ANCHO * 16 // 9
S.render.image_settings.file_format = "JPEG"
S.render.image_settings.quality = 92
S.view_settings.view_transform = "AgX"
S.view_settings.look = "AgX - Medium High Contrast"
S.eevee.use_volumetric_shadows = False
# niebla de profundidad suave
vol = nt  # (mundo) — sin volumétrico para ir rápido
# bloom con el compositor
S.use_nodes = True
ct = S.node_tree
rl = ct.nodes["Render Layers"]
comp = ct.nodes["Composite"]
gl = ct.nodes.new("CompositorNodeGlare")
gl.glare_type = "FOG_GLOW"
gl.quality = "MEDIUM"
gl.threshold = 0.9
gl.size = 7
gl.mix = -0.6
ct.links.new(rl.outputs["Image"], gl.inputs["Image"])
ct.links.new(gl.outputs["Image"], comp.inputs["Image"])

os.makedirs(OUT, exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, "escena.blend"))
frames = [int(x) for x in FR.split(",")] if FR else range(1, N + 1)
import time
for f in frames:
    S.frame_set(f)
    S.render.filepath = os.path.join(OUT, f"f{f:04d}.jpg")
    t = time.time()
    bpy.ops.render.render(write_still=True)
    print("FRAME", f, round(time.time() - t, 1), flush=True)
