# Reel "En Nochebuena robaron millones sin hackear ni un solo banco" (2026-12-28): escena 3D en Blender (bpy 5.3, Eevee).
# Una azotea de Gotham con una cámara acorazada y el ordenador de contabilidad; todo va anclado a la voz (timing.json).
# Modelos de Sketchfab (créditos en guiones/2026-12-28_hackeo-pagos-china.md): GLB en $MODELOS, texturas en $TEX (texturas.py).
#   VK_ICD_FILENAMES=/opt/lavapipe/lvp_icd.json python3 escena.py build            # .blend + anchors.json
#   ... python3 escena.py test 0,90,300 [escala]      ... python3 escena.py render 1 400
import bpy, json, math, os, random, sys, unicodedata
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree

HERE = os.path.dirname(os.path.abspath(__file__))
REEL = os.path.dirname(HERE)
OUT = os.environ.get("OUT", "/tmp/hp")
TEX = os.environ.get("TEX", "/tmp/hp/tex")
MOD = os.environ.get("MODELOS", "/tmp/sf/m")
FPS = 30
timing = json.load(open(os.path.join(REEL, "timing.json")))
DUR = timing["duration"] + 1.2
NF = math.ceil(DUR * FPS)


def norm(s):
    s = "".join(c for c in unicodedata.normalize("NFD", s.lower()) if unicodedata.category(c) != "Mn")
    return "".join(c for c in s if c.isalnum())


def A(word, n=0):
    return [w for w in timing["words"] if norm(w["w"]) == norm(word)][n]["start"]


T = dict(
    millones=A("millones"), banco=A("banco"), fue=A("fue"), hackers=A("hackers"), atacaron=A("atacaron"), mas=A("más"), n50=A("50"),
    y=A("y"), intactos=A("intactos"), entonces=A("entonces"), nadie=A("nadie"), se=A("se"), programa=A("programa"), esta=A("está"),
    puede=A("puede"), solo=A("solo", 1), le=A("le"), codigo=A("código"), empezo=A("empezó"), transf=A("transferencias"), al=A("al", 1),
    orden=A("orden"), normal=A("normal"), cliente=A("cliente"), siempre=A("siempre"), asi=A("así"), pago=A("pagó"), una=A("una", 1),
    perdio=A("perdió"), yuanes=A("yuanes"), ojo=A("ojo"), que=A("qué"), pero=A("pero"), kingdee=A("kingdee"), apagar=A("apagar"),
    noche=A("noche"), fin=A("fin"), festivos=A("festivos"), persona=A("persona"), cada=A("cada"), parche=A("parche"), humano=A("humano"),
    si=A("si"), solos=A("solos"), manda=A("mándaselo"), cuentas=A("cuentas", 1), sigueme=A("sígueme"),
)
F = lambda t: 1 + round(t * FPS)
R = math.radians


def lin(h):
    h = h.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return (*[x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c], 1)


CYAN, RED, GREEN, AMBER = "#5CC8E8", "#FF3B4E", "#3DDC97", "#FFB04A"
LC, LR, LV = "#08A8E8", "#FF1428", "#08D860"   # versión saturada para lo que emite luz (AgX lava los colores)
NIEBLA = "#23566E"


def mat(name, color, rough=0.4, metal=0.0, emit=None, estr=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = lin(color)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if emit:
        b.inputs["Emission Color"].default_value = lin(emit)
        b.inputs["Emission Strength"].default_value = estr
    return m


def tex(name):
    return bpy.data.images.load(os.path.join(TEX, name + ".png"), check_existing=True)


def mat_img(name, img, emit=0.0, rough=0.6):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    n = nt.nodes.new("ShaderNodeTexImage")
    n.image = tex(img)
    nt.links.new(n.outputs["Color"], b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = rough
    if emit:
        nt.links.new(n.outputs["Color"], b.inputs["Emission Color"])
        b.inputs["Emission Strength"].default_value = emit
    return m


def link(o, parent=None):
    if o.name not in bpy.context.scene.collection.objects:
        bpy.context.scene.collection.objects.link(o)
    if parent:
        o.parent = parent
    return o


def empty(name, loc=(0, 0, 0), parent=None):
    o = link(bpy.data.objects.new(name, None), parent)
    o.location = loc
    return o


def box(name, size, loc, m, bevel=0.02, parent=None, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1)
    o = bpy.context.object
    o.name = name
    o.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    o.location, o.rotation_euler = loc, rot
    if bevel:
        md = o.modifiers.new("b", "BEVEL")
        md.width, md.segments = bevel, 2
    o.data.materials.append(m)
    o.parent = parent
    return o


def ball(name, r, loc, m, parent=None):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, segments=20, ring_count=10)
    o = bpy.context.object
    bpy.ops.object.shade_smooth()
    o.name, o.location, o.parent = name, loc, parent
    o.data.materials.append(m)
    return o


def quad(name, w, h, m, loc=(0, 0, 0), rot=(R(90), 0, 0), parent=None, subd=0):
    """Plano con UV completas; con rot (90,0,0) mira a -y."""
    n = subd + 1
    vs = [((i / n - .5) * w, (j / n - .5) * h, 0) for j in range(n + 1) for i in range(n + 1)]
    fs = [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(n) for i in range(n)]
    me = bpy.data.meshes.new(name)
    me.from_pydata(vs, [], fs)
    uv = me.uv_layers.new()
    for l in me.loops:
        v = vs[l.vertex_index]
        uv.data[l.index].uv = (v[0] / w + .5, v[1] / h + .5)
    me.materials.append(m)
    o = link(bpy.data.objects.new(name, me), parent)
    o.location, o.rotation_euler = loc, rot
    return o


def fcurves(idb):
    ad = idb.animation_data
    if not ad or not ad.action:
        return []
    if len(getattr(ad.action, "fcurves", [])):
        return list(ad.action.fcurves)
    return [fc for la in ad.action.layers for st in la.strips for cb in st.channelbags for fc in cb.fcurves]


def keys(o, path, pts, interp=None):
    for t, v in pts:
        setattr(o, path, v)
        o.keyframe_insert(path, frame=F(t))
    if interp:
        for fc in fcurves(o):
            if fc.data_path == path:
                for k in fc.keyframe_points:
                    k.interpolation = interp


def ventana(o, *tramos):
    """Visible solo en los tramos (t0, t1). Se aplica también a los hijos."""
    for x in [o, *o.children_recursive]:
        x.hide_render = True
        x.keyframe_insert("hide_render", frame=0)
        for a, b in tramos:
            x.hide_render = False
            x.keyframe_insert("hide_render", frame=F(a))
            x.hide_render = True
            x.keyframe_insert("hide_render", frame=F(b))


def imp(f):
    """Importa un GLB y lo deja como lista de mallas sin padres, con la transformación aplicada."""
    old = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=os.path.join(MOD, f + ".glb"))
    new = [o for o in bpy.data.objects if o not in old]
    ms = [o for o in new if o.type == "MESH"]
    bpy.ops.object.select_all(action="DESELECT")
    for o in ms:
        o.select_set(True)
    bpy.context.view_layer.objects.active = ms[0]
    bpy.ops.object.parent_clear(type="CLEAR_KEEP_TRANSFORM")
    bpy.ops.object.make_single_user(object=True, obdata=True)
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    for o in new:
        if o.type != "MESH":
            bpy.data.objects.remove(o)
    return ms


def join(ms, name):
    bpy.ops.object.select_all(action="DESELECT")
    for o in ms:
        o.select_set(True)
    bpy.context.view_layer.objects.active = ms[0]
    if len(ms) > 1:
        bpy.ops.object.join()
    o = bpy.context.object
    o.name, o.rotation_mode = name, "XYZ"
    return o


def caja(vs):
    return Vector([min(v[i] for v in vs) for i in range(3)]), Vector([max(v[i] for v in vs) for i in range(3)])


def apoya(o, alto, rot=0.0, eje=2):
    """Centra en x/y, apoya en z=0 y escala para que mida `alto` en el eje."""
    o.data.transform(Matrix.Rotation(rot, 4, "Z"))
    lo, hi = caja([v.co for v in o.data.vertices])
    s = alto / (hi[eje] - lo[eje])
    o.data.transform(Matrix.Scale(s, 4) @ Matrix.Translation(-Vector(((lo.x + hi.x) / 2, (lo.y + hi.y) / 2, lo.z))))
    return o


def aligera(o, r):
    """Reduce polígonos (piezas lejanas o demasiado densas)."""
    md = o.modifiers.new("dec", "DECIMATE"); md.ratio = r
    bpy.context.view_layer.objects.active = o
    bpy.ops.object.modifier_apply(modifier="dec")
    return o


def suelta(o):
    bpy.ops.object.select_all(action="DESELECT")
    o.select_set(True)
    bpy.context.view_layer.objects.active = o
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.mesh.remove_doubles(threshold=1e-5)
    bpy.ops.mesh.separate(type="LOOSE")
    bpy.ops.object.mode_set(mode="OBJECT")
    return list(bpy.context.selected_objects)


# ---------------------------------------------------------------- medidas del decorado
VY = 4.6        # plano de la cara de la cámara acorazada
HZ = 2.15       # altura del centro de la puerta
SUELO = -58.0   # calle, respecto a la azotea
PANT = Vector((-0.17, 0.10, 1.13))  # centro de la pantalla (se ajusta al colocar el monitor)
anchors = {}


def ancla(name, loc, parent=None):
    anchors[name] = empty("a_" + name, loc, parent)


def ciudad():
    ms = imp("city")
    c = apoya(join(ms, "ciudad"), 88)
    m = c.active_material
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    outn = next(n for n in nt.nodes if n.type == "OUTPUT_MATERIAL")
    ltex = b.inputs["Emission Color"].links[0].from_socket
    luz = nt.nodes.new("ShaderNodeValue")
    luz.name = "LUZ"
    nt.links.new(luz.outputs[0], b.inputs["Emission Strength"])
    # niebla por distancia (más barata que un volumen)
    cd = nt.nodes.new("ShaderNodeCameraData")
    mr = nt.nodes.new("ShaderNodeMapRange")
    mr.inputs["From Min"].default_value, mr.inputs["From Max"].default_value = 40, 420
    mr.inputs["To Max"].default_value = 0.93
    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs["Color"].default_value = lin(NIEBLA)
    em.inputs["Strength"].default_value = 0.8
    mx = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(cd.outputs["View Distance"], mr.inputs["Value"])
    nt.links.new(mr.outputs["Result"], mx.inputs["Fac"])
    nt.links.new(b.outputs["BSDF"], mx.inputs[1])
    nt.links.new(em.outputs[0], mx.inputs[2])
    nt.links.new(mx.outputs[0], outn.inputs["Surface"])
    for t, v in ((0, 5.0), (T["parche"] + 0.15, 5.0), (T["parche"] + 1.1, 0.0), (T["si"] - 0.05, 0.0), (T["si"], 5.0)):
        luz.outputs[0].default_value = v
        luz.outputs[0].keyframe_insert("default_value", frame=F(t))
    c.location = (0, 0, SUELO)
    tiles = [(0, 150, 0), (-190, 130, 90), (195, 140, 180), (0, 330, 180), (-200, 320, 0), (210, 330, 90), (-180, -60, 180), (190, -50, 0), (0, 520, 90), (-260, 520, 180), (260, 520, 0)]
    out = []
    for i, (x, y, r) in enumerate(tiles):
        o = c if i == 0 else link(bpy.data.objects.new(f"ciudad{i}", c.data))
        o.location, o.rotation_euler = (x, y, SUELO), (0, 0, R(r))
        out.append(o)
        if i > 3:                           # las manzanas que solo se ven desde arriba
            ventana(o, (T["fue"] - .1, T["y"] - .1), (T["parche"] - .4, T["si"] - .03))
    # agujas góticas en silueta
    with bpy.data.libraries.load("/tmp/sf/agujas.blend" if not os.environ.get("AGUJAS") else os.environ["AGUJAS"]) as (a, d):
        d.objects = [n for n in a.objects if n.startswith("aguja")]
    ag = [o for o in d.objects if o]
    stone = mat("piedra_osc", "#16262F", 0.8)
    sn = stone.node_tree
    sb, so = sn.nodes["Principled BSDF"], next(n for n in sn.nodes if n.type == "OUTPUT_MATERIAL")
    cd = sn.nodes.new("ShaderNodeCameraData"); mr = sn.nodes.new("ShaderNodeMapRange"); em = sn.nodes.new("ShaderNodeEmission"); mx = sn.nodes.new("ShaderNodeMixShader")
    mr.inputs["From Min"].default_value, mr.inputs["From Max"].default_value, mr.inputs["To Max"].default_value = 20, 330, 0.93
    em.inputs["Color"].default_value, em.inputs["Strength"].default_value = lin(NIEBLA), 0.75
    sn.links.new(cd.outputs["View Distance"], mr.inputs["Value"]); sn.links.new(mr.outputs["Result"], mx.inputs["Fac"])
    sn.links.new(sb.outputs[0], mx.inputs[1]); sn.links.new(em.outputs[0], mx.inputs[2]); sn.links.new(mx.outputs[0], so.inputs["Surface"])
    for a in ag:
        if a.name.startswith("aguja") and a.name not in bpy.context.scene.collection.objects:
            link(a); aligera(a, .22); a.hide_render = True
    for k, (n, x, y, h) in enumerate([(0, -17, 62, 92), (1, 34, 96, 90), (2, 48, 100, 100), (0, -52, 110, 104), (1, -34, 190, 104), (0, 30, 230, 110), (2, -44, 150, 96), (0, 74, 180, 104)]):
        src = next(o for o in ag if o.name.startswith(f"aguja{n}"))
        o = link(bpy.data.objects.new(f"torre{k}", src.data))
        o.data.materials.clear(); o.data.materials.append(stone)
        s = h / 60
        o.scale, o.location = (s * 1.25, s * 1.25, s), (x, y, SUELO)
    # calle
    g = quad("calle", 3000, 3000, stone, (0, 0, SUELO), (0, 0, 0))
    # 50 haces rojos sobre azoteas reales (rayos desde arriba)
    bpy.context.view_layer.update()
    rnd = random.Random(11)
    haz = bpy.data.materials.new("haz"); haz.use_nodes = True
    hn = haz.node_tree; hn.nodes.clear()
    ho = hn.nodes.new("ShaderNodeOutputMaterial"); he = hn.nodes.new("ShaderNodeEmission")
    he.inputs["Color"].default_value, he.inputs["Strength"].default_value = lin(LR), 1.3
    hn.links.new(he.outputs[0], ho.inputs["Surface"])
    pts = []
    tr = 0
    dg = bpy.context.evaluated_depsgraph_get()
    while len(pts) < 50 and tr < 6000:
        tr += 1
        y = rnd.uniform(95, 330)
        x = rnd.uniform(-0.23, 0.23) * (y + 25)
        hit, p, nn, *_ = bpy.context.scene.ray_cast(dg, Vector((x, y, 90)), Vector((0, 0, -1)))
        if hit and p.z > SUELO + 22 and nn.z > 0.8 and all((p - q).length > 9 for q in pts):
            pts.append(p.copy())
    pts.sort(key=lambda p: p.y)
    bpy.ops.mesh.primitive_cylinder_add(radius=0.42, depth=1, vertices=8)
    cy = bpy.context.object
    cy.data.transform(Matrix.Translation((0, 0, .5)))
    cy.data.materials.append(haz)
    t0, t1 = T["atacaron"], T["n50"] + 0.35
    for i, p in enumerate(pts):
        o = cy if i == 0 else link(bpy.data.objects.new(f"haz{i}", cy.data))
        o.location = p
        t = t0 + (t1 - t0) * i / 49
        keys(o, "scale", [(0, (0, 0, 0)), (t, (0, 0, 0)), (t + .2, (.85, .85, 30))])
        ventana(o, (t0 - .1, T["y"] - 0.02))
    print("haces", len(pts))


def azotea():
    piso = mat("piso", "#2B4452", 0.22, 0.0)
    nt = piso.node_tree
    n = nt.nodes.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = 1.7
    mr = nt.nodes.new("ShaderNodeMapRange"); mr.inputs["From Min"].default_value, mr.inputs["From Max"].default_value = .42, .6
    mr.inputs["To Min"].default_value, mr.inputs["To Max"].default_value = 0.06, 0.55
    tc = nt.nodes.new("ShaderNodeTexCoord")
    nt.links.new(tc.outputs["Object"], n.inputs["Vector"]); nt.links.new(n.outputs[0], mr.inputs["Value"]); nt.links.new(mr.outputs[0], nt.nodes["Principled BSDF"].inputs["Roughness"])
    box("suelo", (17, 15, 1), (0, 2, -.5), piso, 0)
    stone = mat("piedra", "#33424B", 0.75)
    for s, l in (((17.6, .6, 1.0), (0, 9.4, .5)), ((.6, 15, 1.0), (-8.6, 2, .5)), ((.6, 15, 1.0), (8.6, 2, .5)), ((17.6, .6, .5), (0, -5.4, .25))):
        box("pretil", s, l, stone, .05)
    # cuerpo del edificio, con ventanas encendidas
    vm = mat_img("fachada", "ventanas", 2.0, .6)
    for loc, rz, w in (((0, -5.72, -29.6), 0, 17.8), ((-8.92, 2, -29.6), -90, 15.4), ((8.92, 2, -29.6), 90, 15.4)):
        quad("fachada", w, 57, vm, loc, (R(90), 0, R(rz)))
    e = next(n for n in vm.node_tree.nodes if n.type == "BSDF_PRINCIPLED").inputs["Emission Strength"]
    for t, v in ((0, 2.0), (T["parche"] + .15, 2.0), (T["parche"] + 1.1, 0.0), (T["si"] - .05, 0.0), (T["si"], 2.0)):
        e.default_value = v
        e.keyframe_insert("default_value", frame=F(t))
    g = apoya(join(imp("garg"), "gargola"), 2.5)
    g.location, g.rotation_euler = (7.3, 8.4, .9), (0, 0, R(135))
    g.data.materials.clear(); g.data.materials.append(mat("gargola", "#75868F", .7))
    for x, y, r in ((-7.3, 8.4, 165), (-7.6, -4.4, 0)):
        o = link(bpy.data.objects.new("gargola2", g.data)); o.location, o.rotation_euler = (x, y, .9), (0, 0, R(r))


def acorazada(M):
    """Cámara acorazada: la puerta del modelo viene abierta; se calcula el giro rígido que la cierra."""
    ps = suelta(join(imp("vault"), "vault"))
    th = R(22.190867)
    toL = Matrix.Rotation(-th, 4, "Z")          # coordenadas del muro
    big = max(ps, key=lambda o: o.dimensions.length)
    pared, puerta = [], []
    for o in ps:
        lo, hi = caja([v.co for v in o.data.vertices])
        c = toL @ ((lo + hi) / 2)
        d = (hi - lo).length
        (pared if (o is big or c.y < 0.02 and d < 2.5) else puerta).append(o)
    pared, puerta = join(pared, "muro"), join(puerta, "puerta")
    hole = Vector((1.4887, -0.80, 1.4531))      # centro del hueco en coords del muro
    ax0, ax1 = math.atan2(.15, .99), R(-90)     # eje de la puerta abierta y cerrada (en coords del muro)
    Cd = Vector((0.73, 1.76, 1.453))
    cierra = Matrix.Translation(hole) @ Matrix.Rotation(ax1 - ax0, 4, "Z") @ Matrix.Translation(-Cd)
    # a la escena: hueco en x=0, la cara de fuera mira a -y
    k = 1.12
    esc = Matrix.Translation((0, VY + 0.35, HZ)) @ Matrix.Scale(k, 4) @ Matrix.Rotation(math.pi, 4, "Z") @ Matrix.Translation(-hole)
    pared.data.transform(esc @ toL)
    puerta.data.transform(esc @ cierra)
    # fuera el brazo de la bisagra (tapaba media puerta) y el volante, al centro y más grande
    quita, vol, resto = [], [], []
    for o in suelta(puerta):
        lo, hi = caja([v.co for v in o.data.vertices])
        if hi.y < 4.36 and hi.x - lo.x > .5 and lo.x > -.4:
            quita.append(o)
        elif hi.y < 4.3 and lo.x > -1.3 and hi.x < -.2 and lo.z > 1.6 and hi.z < 2.7:
            vol.append(o)
        else:
            resto.append(o)
    print("## brazo", len(quita), "volante", len(vol))
    for o in quita:
        bpy.data.objects.remove(o)
    puerta, vol = join(resto, "puerta"), join(vol, "volante")
    lo, hi = caja([v.co for v in vol.data.vertices])
    cv = Vector(((lo.x + hi.x) / 2, hi.y, (lo.z + hi.z) / 2))
    vol.data.transform(Matrix.Scale(1.75, 4) @ Matrix.Translation(-cv))
    piv = Vector((1.52, 4.36, 0))
    puerta.data.transform(Matrix.Translation(-piv))
    puerta.location = piv
    vol.parent = puerta
    vol.location = Vector((0, 4.42, HZ)) - piv
    ball("buje", .2, Vector((0, 4.42, HZ)) - piv, M["acero"], puerta)
    puerta.data.update(); pared.data.update()
    t = T["pago"] - .2      # gira el volante, sale el tapón y se abre
    keys(vol, "rotation_euler", [(T["asi"] - .25, (0, 0, 0)), (t + .25, (0, R(200), 0))])
    keys(puerta, "location", [(0, piv), (t, piv), (t + .4, piv + Vector((0, -.8, 0))), (T["ojo"] - .2, piv + Vector((0, -.8, 0))), (T["ojo"] - .1, piv)])
    keys(puerta, "rotation_euler", [(0, (0, 0, 0)), (t + .25, (0, 0, 0)), (t + 1.1, (0, 0, R(112))), (T["ojo"] - .2, (0, 0, R(112))), (T["ojo"] - .1, (0, 0, 0))])
    for sl in {m for o in (pared, puerta, vol) for m in o.data.materials}:
        nt = sl.node_tree
        b = nt.nodes.get("Principled BSDF")
        if not b:
            continue
        for l in list(b.inputs["Roughness"].links) + list(b.inputs["Metallic"].links):
            nt.links.remove(l)
        b.inputs["Roughness"].default_value, b.inputs["Metallic"].default_value = .42, .35
        # la textura trae horneada la sombra del brazo: se levanta con un poco de acero
        if b.inputs["Base Color"].links:
            mx = nt.nodes.new("ShaderNodeMix"); mx.data_type = "RGBA"; mx.blend_type = "ADD"; mx.inputs["Factor"].default_value = 1
            nt.links.new(b.inputs["Base Color"].links[0].from_socket, mx.inputs[6]); mx.inputs[7].default_value = (.030, .045, .055, 1)
            nt.links.new(mx.outputs[2], b.inputs["Base Color"])
    lo, hi = caja([v.co for v in pared.data.vertices])
    print("## muro", [round(x, 2) for x in lo], [round(x, 2) for x in hi])
    # podio e interior dorado
    box("podio", (hi.x - lo.x + 1.2, 3.2, lo.z), ((lo.x + hi.x) / 2, VY + 1.2, lo.z / 2), M["piedra"], .06)
    box("escalon", (hi.x - lo.x + .4, .5, lo.z * .5), ((lo.x + hi.x) / 2, VY - .65, lo.z * .25), M["piedra"], .05)
    oro = mat("oro", "#D9982F", .3, .75, "#FFB347", .10)
    box("fondo", (3.2, .1, 3.0), (0, VY + 2.6, HZ), mat("fondo", "#5A3A14", .7), 0)
    for z in (1.25, 1.95, 2.65):
        for x in range(-4, 5):
            box("lingote", (.24, .4, .2), (x * .29, VY + 2.2, z), oro, .03)
        box("balda", (3, .5, .05), (0, VY + 2.2, z - .13), M["acero"], .01)
    pl = bpy.data.lights.new("oro", "POINT"); pl.color, pl.shadow_soft_size = lin("#FFB85C")[:3], .5
    po = link(bpy.data.objects.new("luz_oro", pl)); po.location = (0, VY + 1.5, HZ + .2)
    for tt, v in ((0, 0), (t, 0), (t + .8, 260), (T["ojo"] - .2, 260), (T["ojo"] - .1, 0)):
        pl.energy = v
        pl.keyframe_insert("energy", frame=F(tt))
    # piloto de estado
    led = ball("piloto", .075, (-1.85, lo.y - .03, 3.35), mat("verde", "#02140A", .3, 0, LV, 1.4))
    ancla("puerta", (.95, lo.y - .1, HZ + .75))
    ancla("piloto", (-1.85, lo.y - .1, 3.35))
    ancla("volante", (.52, 4.25, HZ + .62))
    return lo, hi


def escritorio(M):
    global PANT
    ms = imp("pc")
    giro = Matrix.Scale(.012, 4) @ Matrix.Rotation(-math.pi / 2, 4, "Z") @ Matrix.Translation((0, 0, 12))
    keep, monitor, teclado = [], None, None
    for o in ms:
        lo, hi = caja([v.co for v in o.data.vertices])
        if lo.x > 30:                       # silla, impresora y cajonera
            bpy.data.objects.remove(o); continue
        if hi.z > 88 and hi.x < 0:
            monitor = o
        elif hi.x < 24 and lo.x > 5 and lo.z > 48 and lo.y < 0 and hi.y < 12:
            teclado = o; o.data.transform(giro @ Matrix.Translation((14, -12, 50)) @ Matrix.Scale(1.55, 4) @ Matrix.Translation((-14, 12, -50)))
            keep.append(o)
        else:
            if hi.x < 28 and lo.x > -15 and hi.z > 80:   # torre, un poco más a un lado
                o.data.transform(Matrix.Translation((0, 16, 0)))
            o.data.transform(giro); keep.append(o)
    keep = join(keep, "mesa")
    k = 2.15
    Mm = giro @ Matrix.Translation((-20, -14, 50.5)) @ Matrix.Scale(k, 4) @ Matrix.Translation((20, 14, -50.5))
    monitor.data.transform(Mm)
    esq = [Mm @ Vector(p) for p in ((-15.8, -27.2, 63.5), (-15.8, -.8, 63.5), (-21.7, -.8, 86.1), (-21.7, -27.2, 86.1))]
    c = sum(esq, Vector()) / 4
    w = (esq[1] - esq[0]).length; h = (esq[2] - esq[1]).length
    up = (esq[2] - esq[1]).normalized(); inc = math.atan2(up.y, up.z)
    PANT = c + Vector((0, -.012, 0))
    print("## pantalla", [round(x, 3) for x in PANT], round(w, 3), round(h, 3), "inclinación", round(math.degrees(inc), 1))
    # contenidos de la pantalla
    P = [("s_t3", 0, T["fue"]), ("s_cuentas", T["fue"], T["le"] - .02), ("s_c0", T["le"] - .02, T["codigo"] - .15), ("s_c1", T["codigo"] - .15, T["codigo"] + .1),
         ("s_c2", T["codigo"] + .1, T["empezo"] + .1), ("s_t1", T["empezo"] + .1, T["empezo"] + .55), ("s_t2", T["empezo"] + .55, T["transf"] + .1), ("s_t3", T["transf"] + .1, T["ojo"] - .1),
         ("s_duda", T["ojo"] - .1, T["pero"] - .1), ("s_aviso", T["pero"] - .1, T["persona"] - .4), ("s_cuentas", T["persona"] - .4, T["si"] - .1), ("s_solo", T["si"] - .1, T["sigueme"]), ("s_t3", T["sigueme"], DUR + 1)]
    for i, (n, a, b) in enumerate(P):
        q = quad(f"pant{i}", w, h, mat_img(f"m_{n}_{i}", n, 1.5, .5), PANT, (R(90) - inc, 0, 0))
        ventana(q, (a, b))
    ancla("marco", PANT + Vector((.12, .05, h / 2 + .06)))
    ancla("pantalla", PANT); ancla("pant_dcha", PANT + Vector((w * .5, 0, h * .3)))
    # luz de la pantalla sobre el teclado
    al = bpy.data.lights.new("pant", "AREA"); al.size, al.energy = .6, 9
    ao = link(bpy.data.objects.new("luz_pant", al)); ao.location, ao.rotation_euler = PANT + Vector((0, -.08, 0)), (R(-75), 0, 0)
    for t, col in ((0, RED), (T["fue"], RED), (T["fue"] + .03, CYAN), (T["codigo"] - .15, CYAN), (T["codigo"], RED), (T["ojo"] - .15, RED), (T["ojo"] - .1, CYAN), (T["pero"] - .15, CYAN), (T["pero"] - .1, AMBER), (T["sigueme"] - .05, AMBER), (T["sigueme"], RED)):
        al.color = lin(col)[:3]; al.keyframe_insert("color", frame=F(t))
    lam = apoya(join(imp("lamp"), "lampara"), .62, R(0))
    lam.location, lam.rotation_euler = (-.80, .22, .755), (0, 0, R(14))
    pt = bpy.data.lights.new("lamp", "SPOT"); pt.color, pt.energy, pt.spot_size, pt.spot_blend, pt.shadow_soft_size = lin("#FFC27A")[:3], 60, R(125), .8, .08
    po = link(bpy.data.objects.new("luz_lamp", pt)); po.location = (-.78, .10, 1.27)
    mug = apoya(join(imp("mug"), "taza"), .13)
    for sl in mug.data.materials:                       # taza lisa (la del modelo lleva una palabrota)
        pass
    mug.data.materials.clear(); mug.data.materials.append(mat("taza", "#C7D3D8", .3))
    mug.location = (.42, .16, .755)
    ch = apoya(join(imp("chair"), "silla"), 1.12)
    ch.location, ch.rotation_euler = (-1.25, -.75, 0), (0, 0, R(35))
    return keep


def tuberia(name, pts, r, m):
    cu = bpy.data.curves.new(name, "CURVE"); cu.dimensions = "3D"; cu.bevel_depth, cu.bevel_resolution, cu.resolution_u = r, 3, 16
    sp = cu.splines.new("BEZIER"); sp.bezier_points.add(len(pts) - 1)
    for b, p in zip(sp.bezier_points, pts):
        b.co = p; b.handle_left_type = b.handle_right_type = "AUTO"
    cu.materials.append(m)
    return link(bpy.data.objects.new(name, cu))


def en_curva(pts, k):
    """Catmull-Rom sencillo para mover pulsos por el cable."""
    n = len(pts) - 1
    x = min(max(k, 0), .9999) * n
    i = int(x); u = x - i
    P = [Vector(pts[max(0, min(n, j))]) for j in (i - 1, i, i + 1, i + 2)]
    return .5 * ((2 * P[1]) + (P[2] - P[0]) * u + (2 * P[0] - 5 * P[1] + 4 * P[2] - P[3]) * u * u + (3 * P[1] - P[0] - 3 * P[2] + P[3]) * u ** 3)


def cable(M, lo):
    pts = [(.05, .5, .72), (.1, .85, .12), (.75, 1.5, .03), (.35, 2.5, .03), (1.2, 3.3, .03), (1.75, lo.y - .32, .35), (1.85, lo.y - .02, 1.0)]
    tuberia("cable", pts, .032, mat("cable", "#0E1B22", .35))
    box("toma", (.4, .16, .4), (1.85, lo.y - .02, 1.05), M["acero"], .03)
    ancla("cable", en_curva(pts, .5)); ancla("toma", (1.85, lo.y - .15, 1.1))
    pc = mat("pulso_c", "#021018", .3, 0, LC, 1.6); pr = mat("pulso_r", "#180204", .3, 0, LR, 1.6)
    def pulso(t0, d, m):
        o = ball("pulso", .062, pts[0], m)
        o.scale = (1, 1, 1)
        for j in range(13):
            o.location = en_curva(pts, j / 12); o.keyframe_insert("location", frame=F(t0) + round(j / 12 * d * FPS))
        ventana(o, (t0, t0 + d))
    for i in range(7):
        pulso(T["esta"] + .1 + i * .36, 1.3, pc)
    for i in range(8):
        pulso(T["empezo"] + .1 + i * .16, 1.1, pr)


def billetes():
    m = mat_img("billete", "billete", .22, .6)
    src = quad("bill", .30, .15, m, subd=5)
    for v in src.data.vertices:
        v.co.z = .022 * math.sin(v.co.x * 16) + .012 * math.sin(v.co.y * 24)
    src.data.update()
    src.hide_render = True
    rnd = random.Random(5)
    def vuelo(t0, d, p0, p1, p2, s=1.0, corta=None):
        o = link(bpy.data.objects.new("bill_", src.data))
        a = [rnd.uniform(0, 6.3) for _ in range(3)]; sp = [rnd.uniform(-4, 4) for _ in range(3)]
        n = max(3, int(d / .13))
        for j in range(n + 1):
            u = j / n; t = t0 + d * u
            o.location = (1 - u) ** 2 * Vector(p0) + 2 * u * (1 - u) * Vector(p1) + u * u * Vector(p2)
            o.rotation_euler = [a[i] + sp[i] * d * u for i in range(3)]
            k = min(1, .15 + u * 5) * s
            o.scale = (k, k, k)
            fr = 1 + round(t * FPS)
            for path in ("location", "rotation_euler", "scale"):
                o.keyframe_insert(path, frame=fr)
        ventana(o, (max(0, t0), min(t0 + d, corta or 1e9)))
    U = rnd.uniform
    # gancho: salen de la pantalla y suben por delante de la puerta (también al final, para enlazar)
    for base, n, fin in ((0, 46, T["fue"]), (T["sigueme"] + .5, 34, DUR + 1)):
        for i in range(n):
            t0 = base + (-1.6 if base == 0 else 0) + i * (4.6 / n)
            vuelo(t0, U(1.5, 2.2), PANT + Vector((U(-.2, .2), -.03, U(-.15, .15))), PANT + Vector((U(-.45, .45), U(-1.1, -.5), U(.0, .5))), (U(-1.0, 1.1), U(-1.7, 1.2), U(2.0, 3.4)), U(.8, 1.1), fin)
    # la cámara se abre: salen a chorro
    for i in range(52):
        t0 = T["pago"] + .15 + i * .045
        vuelo(t0, U(1.0, 1.7), (U(-.7, .7), VY + 1.2, HZ + U(-.6, .6)), (U(-1.2, .9), VY - 1.2, HZ + U(.2, 1.3)), (U(-2.2, 2.2), U(-1.5, 2.5), U(.2, 4.2)), U(.9, 1.3), T["ojo"] - .1)


def fajos():
    """Pila de fajos delante de la cámara: se va vaciando en 'perdió varios millones'."""
    top = mat_img("fajo_top", "billete", .10, .6); lado = mat_img("fajo_lado", "canto", .05, .7)
    bpy.ops.mesh.primitive_cube_add(size=1); b = bpy.context.object
    b.data.transform(Matrix.Diagonal((.36, .18, .09, 1)))
    b.data.materials.append(lado); b.data.materials.append(top)
    uv = b.data.uv_layers.active.data
    for p in b.data.polygons:
        p.material_index = 1 if abs(p.normal.z) > .5 else 0
        for li in p.loop_indices:
            v = b.data.vertices[b.data.loops[li].vertex_index].co
            uv[li].uv = ((v.x / .36 + .5, v.y / .18 + .5) if abs(p.normal.z) > .5 else ((v.x / .36 + .5 if abs(p.normal.y) > .5 else v.y / .18 + .5), v.z / .09 + .5))
    b.hide_render = True
    rnd = random.Random(3); L = []
    for z in range(8):
        for y in range(4):
            for x in range(4):
                L.append((x, y, z))
    cen = Vector((.25, 2.35, 0))
    a, e = T["perdio"] + .05, T["yuanes"] + .25
    orden = sorted(L, key=lambda q: -q[2] + rnd.uniform(-.8, .8))
    for i, (x, y, z) in enumerate(orden):
        o = link(bpy.data.objects.new("fajo", b.data))
        p = cen + Vector(((x - 1.5) * .37, (y - 1.5) * .19, .05 + z * .092)) + Vector((rnd.uniform(-.012, .012), rnd.uniform(-.01, .01), 0))
        o.location = p; o.rotation_euler = (0, 0, rnd.uniform(-.06, .06))
        if i < 118:
            t = a + (e - a) * i / 118
            o.keyframe_insert("location", frame=F(t)); o.keyframe_insert("rotation_euler", frame=F(t))
            o.location = p + Vector((rnd.uniform(-1.5, 1.5), rnd.uniform(-2.0, -.6), rnd.uniform(2.6, 4)))
            o.rotation_euler = [rnd.uniform(-3, 3) for _ in range(3)]
            o.keyframe_insert("location", frame=F(t + .7)); o.keyframe_insert("rotation_euler", frame=F(t + .7))
            ventana(o, (T["una"] - .25, t + .7))
        else:
            ventana(o, (T["una"] - .25, T["ojo"] - .1))
    ancla("fajos", cen + Vector((.7, -.2, .5)))


def hojas(M):
    """La orden de pago viaja de la pantalla a la cámara y pasa los controles."""
    g = empty("orden")
    for i, (a, b) in enumerate(((T["empezo"], T["normal"] - .05), (T["normal"] - .05, T["cliente"] - .05), (T["cliente"] - .05, T["siempre"] + .05), (T["siempre"] + .05, T["ojo"]))):
        q = quad(f"hoja{i}", .96, 1.28, mat_img(f"m_o{i}", f"o{i}", .32, .7), parent=g)
        ventana(q, (a, b))
    d = Vector((-.05, 2.75, 2.2))
    keys(g, "location", [(T["empezo"], PANT), (T["transf"], PANT + Vector((0, -.02, 0))), (T["transf"] + .45, (.35, 1.0, 1.9)), (T["al"] + .2, d), (T["asi"], d + Vector((0, .05, 0))), (T["pago"] - .1, (0, VY - .2, HZ))])
    keys(g, "scale", [(T["empezo"], (.01,) * 3), (T["transf"], (.01,) * 3), (T["transf"] + .45, (.6,) * 3), (T["al"] + .2, (1,) * 3), (T["asi"], (1,) * 3), (T["pago"] - .1, (.02,) * 3)])
    keys(g, "rotation_euler", [(T["transf"], (0, 0, 0)), (T["transf"] + .45, (.25, .2, .5)), (T["al"] + .2, (0, 0, .1)), (T["asi"], (0, 0, -.02))])


def mano():
    h = join(imp("hand"), "mano")
    # el modelo apunta con los dedos hacia abajo; se tumba para que "teclee"
    lo, hi = caja([v.co for v in h.data.vertices])
    s = .62 / (hi.z - lo.z)
    h.data.transform(Matrix.Scale(s, 4) @ Matrix.Translation(-Vector(((lo.x + hi.x) / 2, (lo.y + hi.y) / 2, lo.z))))
    g = empty("g_mano"); h.parent = g; h.rotation_euler = (R(-38), 0, R(180))
    base = Vector((.02, -.36, .83))
    pts = [(T["ojo"] - .2, base + Vector((.25, -.3, .7)))]
    pts.append((T["ojo"] + .55, base + Vector((0, 0, .12))))
    t = T["ojo"] + .8
    while t < T["pero"] - .2:
        pts += [(t, base + Vector((.07 * math.sin(t * 7), 0, .0))), (t + .16, base + Vector((.07 * math.sin(t * 7), 0, .07)))]
        t += .34
    keys(g, "location", pts)
    ventana(g, (T["ojo"] - .1, T["pero"] - .05))
    ancla("mano", (.16, 0, .42), g)


def palancas(M):
    parts = suelta(join(imp("lever"), "palanca"))
    parts.sort(key=lambda o: o.dimensions.length)
    lo, hi = caja([o.matrix_world @ v.co for o in parts for v in o.data.vertices])
    print("## palanca piezas", [(o.name, [round(x, 3) for x in o.dimensions], [round(x, 3) for x in (sum((v.co for v in o.data.vertices), Vector()) / len(o.data.vertices))]) for o in parts], [round(x, 3) for x in lo], [round(x, 3) for x in hi])
    k = .62 / (hi.z - lo.z)
    placa = max(parts, key=lambda o: min(o.dimensions.x, o.dimensions.y) * o.dimensions.z)
    mango = [o for o in parts if o is not placa]
    mango = join(mango, "mango")
    cx = Matrix.Scale(k, 4) @ Matrix.Translation(-Vector(((lo.x + hi.x) / 2, (lo.y + hi.y) / 2, (lo.z + hi.z) / 2)))
    placa.data.transform(cx); mango.data.transform(cx)
    a, b = caja([v.co for v in placa.data.vertices])
    pz = (a.z + b.z) / 2
    piv = Vector(((a.x + b.x) / 2, (a.y + b.y) / 2, pz))
    mango.data.transform(Matrix.Translation(-piv))
    placa.data.materials.clear(); placa.data.materials.append(M["acero"])
    mango.data.materials.clear(); mango.data.materials.append(mat("bola", "#E0404C", .3))
    placa.hide_render = mango.hide_render = True
    X0, Y0 = 3.0, 1.2
    box("consola", (1.62, .22, 1.25), (X0, Y0 + .18, 1.3), mat("consola", "#22333D", .4, .4), .04)
    box("pie", (.5, .2, .8), (X0, Y0 + .2, .35), M["acero"], .03)
    for i, t in enumerate((T["noche"], T["fin"] + .1, T["festivos"])):
        x = X0 + (i - 1) * .5
        p = link(bpy.data.objects.new("placa_", placa.data)); p.location = (x, Y0, 1.22); p.hide_render = False
        g = empty("g_mango", (x, Y0, 1.22) + Vector()) if False else empty("g_mango", Vector((x, Y0, 1.22)) + piv)
        q = link(bpy.data.objects.new("mango_", mango.data), g); q.hide_render = False
        keys(g, "rotation_euler", [(0, (0, 0, 0)), (t - .12, (0, 0, 0)), (t + .12, (R(78), 0, 0))])
        for col, a0, b0 in ((LR, 0, t + .1), (LV, t + .1, DUR + 1)):
            l = ball("led", .042, (x, Y0 + .05, 1.72), mat("led" + col + str(i), "#050808", .3, 0, col, 1.5)); ventana(l, (a0, b0))
        ancla(f"pal{i}", (x, Y0 - .05, 1.80))


def revision(M):
    g = empty("hoja_rev", (.42, -.27, .772))
    for i, (a, b) in enumerate(((T["apagar"], T["cada"] + .1), (T["cada"] + .1, T["si"] - .05))):
        q = quad(f"rev{i}", .36, .48, mat_img(f"m_r{i}", f"r{i}", .06, .8), (0, 0, .001 * i), (0, 0, 0), g); ventana(q, (a, b))
    g.rotation_euler = (0, 0, R(-6))
    s = apoya(join(imp("stamp"), "sello"), .34, 0)
    p = Vector((.40, -.40, .775))
    keys(s, "location", [(T["festivos"] + .3, p + Vector((.1, 0, .42))), (T["cada"] - .22, p + Vector((.02, 0, .34))), (T["cada"] + .02, p), (T["cada"] + .14, p), (T["cada"] + .55, p + Vector((.24, .02, .30))), (T["parche"] + .4, p + Vector((.26, .02, .32)))])
    s.rotation_euler = (0, 0, R(84))
    ventana(s, (T["festivos"] + .3, T["parche"] + .5))
    ancla("sello", p + Vector((-.1, 0, .05)))


def lluvia():
    rnd = random.Random(8); vs, fs = [], []
    for i in range(900):
        x, y, z = rnd.uniform(-9, 9), rnd.uniform(-4.5, 16), rnd.uniform(0, 12)
        for dz in (0, 12):
            n = len(vs); h = rnd.uniform(.16, .4)
            vs += [(x, y, z + dz), (x + .004, y, z + dz), (x + .004, y, z + dz + h), (x, y, z + dz + h)]; fs.append((n, n + 1, n + 2, n + 3))
    me = bpy.data.meshes.new("lluvia"); me.from_pydata(vs, [], fs)
    me.materials.append(mat("gota", "#9CC6D6", .2, 0, "#8FC0D2", .55))
    o = link(bpy.data.objects.new("lluvia", me))
    o.driver_add("location", 2).driver.expression = "-((frame*0.42)%12.0)"
    o.visible_shadow = False


def camara():
    target = empty("mira"); rig = empty("rig")
    cd = bpy.data.cameras.new("cam"); cd.sensor_fit = "VERTICAL"; cd.sensor_height = 24; cd.lens_unit = "FOV"; cd.angle_y = R(41); cd.clip_start, cd.clip_end = .05, 1500
    cam = link(bpy.data.objects.new("camara", cd), rig); bpy.context.scene.camera = cam
    tr = cam.constraints.new("TRACK_TO"); tr.target = target; tr.track_axis, tr.up_axis = "TRACK_NEGATIVE_Z", "UP_Y"
    for i, e in ((0, "sin(frame/30*0.6)*0.035"), (2, "cos(frame/30*0.8)*0.03")):
        cam.driver_add("location", i).driver.expression = e
    P = PANT; S, C = [], []
    def s(t, p, m, corte=False):
        S.append((t, p, m))
        if corte:
            C.append(F(t))
    def corte(t, p, m):          # congela la clave anterior y salta
        s(t - 1 / FPS, S[-1][1], S[-1][2]) if False else None
        C.append(F(t)); S.append((t, p, m))
    H0, H1 = (1.0, -3.35, 1.50), (-.03, 1.0, 1.62)
    # 1 gancho
    s(0, H0, H1); s(T["millones"] + .3, (.62, -3.0, 1.6), (-.03, 1.4, 1.72)); s(T["fue"] - .04, (.12, -1.5, 2.3), (0, 4.4, 2.25))
    # 2 ciudad: gárgola y los 50
    corte(T["fue"], (10.7, 6.6, 3.0), (7.1, 8.5, 2.75)); s(T["hackers"] - .4, (10.2, 5.4, 4.0), (6.6, 9.2, 3.1)); s(T["atacaron"] + .1, (0, -10, 34), (0, 140, -14)); s(T["y"] - .13, (3, 62, 44), (0, 230, -16))
    # 3 los bancos, intactos
    corte(T["y"] - .1, (1.5, -.9, 2.35), (.05, 4.4, 2.2)); s(T["entonces"], (.7, .1, 2.2), (0, 4.4, 2.15)); s(T["nadie"] + .3, (.1, 1.3, 2.2), (0, 4.4, 2.12))
    # 4 el programa
    s(T["programa"] - .1, (.45, -2.0, 1.34), tuple(P + Vector((0, 0, -.02)))); s(T["esta"] - .05, (.12, -1.75, 1.22), tuple(P))
    s(T["puede"], (2.9, -2.3, 2.7), (.35, 2.6, 1.25)); s(T["le"] - .3, (2.2, -2.3, 2.5), (.35, 2.6, 1.3))
    # 5 el código
    s(T["codigo"] - .1, (-.12, -1.32, 1.17), tuple(P)); s(T["empezo"], (-.10, -1.22, 1.16), tuple(P)); s(T["transf"], (.5, -1.75, 1.5), tuple(P + Vector((.02, 0, .08))))
    # 6 la orden, ante el banco
    s(T["al"] + .3, (.85, -.35, 2.35), (-.03, 2.9, 2.2)); s(T["asi"], (.45, -.05, 2.3), (-.03, 2.9, 2.2)); s(T["pago"] + .35, (.25, -1.75, 2.4), (-.05, 4.2, 2.15))
    # 7 los millones
    s(T["una"] + .55, (1.9, -2.0, 2.0), (.12, 2.6, 1.05)); s(T["ojo"] - .13, (1.55, -2.1, 2.1), (.1, 2.6, 1.15))
    # 8 qué hizo la IA
    corte(T["ojo"] - .1, (.95, -1.9, 1.45), (0, -.05, 1.05)); s(T["pero"] - .15, (.55, -1.75, 1.35), (-.05, 0, 1.06))
    # 9 el aviso y las palancas
    s(T["pero"] + .55, (.1, -1.85, 1.2), tuple(P)); s(T["apagar"] - .3, (-.05, -1.68, 1.18), tuple(P)); s(T["apagar"] + .65, (3.55, -2.55, 1.6), (3.0, 1.2, 1.36)); s(T["festivos"] + .5, (3.1, -2.2, 1.5), (3.0, 1.2, 1.36))
    # 10 el sello
    s(T["persona"] + .2, (.98, -1.62, 1.62), (.40, -.2, .98)); s(T["parche"] - .1, (.80, -1.48, 1.55), (.40, -.22, .96))
    # 11 retroceso: toda la ciudad a oscuras menos una mesa
    s(T["humano"] + .1, (5, -31, 27), (0, 3, 0)); s(T["si"] - .06, (7, -46, 38), (0, 6, -3))
    # 12 tu empresa
    corte(T["si"] - .03, (-.95, -2.35, 1.5), tuple(P + Vector((-.05, 0, -.03)))); s(T["manda"], (-.35, -1.85, 1.28), tuple(P)); s(T["sigueme"] - .1, (-.15, -1.8, 1.26), tuple(P))
    # 13 vuelta al gancho
    s(T["sigueme"] + 1.5, H0, H1); s(DUR + .2, (1.06, -3.45, 1.5), H1)
    for t, p, m in S:
        rig.location, target.location = p, m
        rig.keyframe_insert("location", frame=F(t)); target.keyframe_insert("location", frame=F(t))
    for o in (rig, target):
        for fc in fcurves(o):
            kp = list(fc.keyframe_points)
            for i, k in enumerate(kp):
                k.interpolation = "BEZIER"; k.handle_left_type = k.handle_right_type = "AUTO_CLAMPED"
                if i + 1 < len(kp) and round(kp[i + 1].co[0]) in C:
                    k.interpolation = "CONSTANT"
    print("## cortes", C)


def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = "BLENDER_EEVEE"
    ev = sc.eevee
    ev.taa_render_samples = int(os.environ.get("SAMPLES", "8"))
    ev.use_raytracing = os.environ.get("RT", "0") == "1"
    ev.use_shadows = True
    ev.shadow_ray_count, ev.shadow_step_count, ev.shadow_resolution_scale = 1, 2, .5
    ev.light_threshold = .03
    sc.render.resolution_x, sc.render.resolution_y, sc.render.fps = 1080, 1920, FPS
    sc.frame_start, sc.frame_end = 1, NF
    sc.render.use_persistent_data = True
    sc.view_settings.view_transform = "AgX"; sc.view_settings.look = "AgX - Medium High Contrast"; sc.view_settings.exposure = .5
    sc.render.image_settings.file_format = "PNG"; sc.render.image_settings.compression = 20
    # cielo: degradado de niebla en el horizonte
    w = bpy.data.worlds.new("W"); sc.world = w; w.use_nodes = True
    nt = w.node_tree; bg = nt.nodes["Background"]
    tc = nt.nodes.new("ShaderNodeTexCoord"); sp = nt.nodes.new("ShaderNodeSeparateXYZ"); cr = nt.nodes.new("ShaderNodeValToRGB")
    nt.links.new(tc.outputs["Generated"], sp.inputs[0]); nt.links.new(sp.outputs["Z"], cr.inputs[0]); nt.links.new(cr.outputs[0], bg.inputs["Color"])
    cr.color_ramp.elements[0].position, cr.color_ramp.elements[0].color = 0.0, lin("#1C4357")
    cr.color_ramp.elements[1].position, cr.color_ramp.elements[1].color = .55, lin("#07131B")
    bg.inputs["Strength"].default_value = .75
    M = dict(piedra=mat("podio", "#3A4A54", .55), acero=mat("acero", "#51626D", .32, .7))
    ciudad(); azotea()
    lo, hi = acorazada(M)
    escritorio(M); cable(M, lo); billetes(); fajos(); hojas(M); mano(); palancas(M); revision(M); lluvia()
    tr = aligera(apoya(join(imp("tree"), "arbol"), 2.7), .5); tr.location = (-1.55, 2.35, 0)
    # luces: luna, contraluz cian y relleno
    def luz(n, tipo, loc, mira, e, col, size=1.0):
        l = bpy.data.lights.new(n, tipo); l.energy, l.color = e, lin(col)[:3]
        if tipo == "AREA":
            l.size = size
        o = link(bpy.data.objects.new(n, l)); o.location = loc
        o.rotation_euler = (Vector(mira) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
        return l
    sun = luz("luna", "SUN", (-8, -10, 18), (0, 4, 0), 1.1, "#9FD0E6"); sun.angle = R(4)
    luz("puerta", "AREA", (3.2, .6, 5.2), (0, VY, HZ), 420, "#BFE3F2", .7)
    luz("contra", "AREA", (-4.2, 3.6, 3.4), (0, 0, 1), 170, CYAN, 1.6)
    luz("mesa", "AREA", (1.9, -2.6, 2.9), (0, 0, .9), 80, "#CFE8F2", .6)
    ro = luz("rojo", "AREA", (-2.4, -1.6, 2.0), (0, .3, .9), 0, RED, 1.2)
    for t, v in ((0, 45), (T["fue"], 45), (T["fue"] + .1, 0), (T["codigo"] - .2, 0), (T["codigo"] + .1, 80), (T["ojo"] - .2, 60), (T["ojo"] - .1, 0), (T["sigueme"], 0), (T["sigueme"] + 1.2, 45)):
        ro.energy = v; ro.keyframe_insert("energy", frame=F(t))
    luz("consola", "AREA", (4.4, -1.0, 2.8), (3, 1.2, 1.3), 150, "#CFE8F2", .9)
    ga = luz("gargola", "AREA", (9.8, 9.6, 5.2), (7.3, 8.4, 2), 170, "#BFE3F2", 1.0)
    hz = bpy.data.lights.new("faro", "POINT"); hz.color, hz.shadow_soft_size = lin("#FFC27A")[:3], .6
    ho = link(bpy.data.objects.new("faro", hz)); ho.location = (.6, -1.2, 3.2)
    for t, v in ((0, 0), (T["parche"] + .2, 0), (T["parche"] + 1.2, 900), (T["si"] - .06, 900), (T["si"] - .03, 0)):
        hz.energy = v; hz.keyframe_insert("energy", frame=F(t))
    # solo dan sombra tres luces, y no la dan ni la ciudad ni la lluvia (cada una cuesta segundos por fotograma)
    for o in bpy.context.scene.objects:
        if o.type == "LIGHT":
            o.data.use_shadow = o.name.split(".")[0] in ("puerta", "mesa", "luz_lamp")
            o.data.shadow_maximum_resolution = .012
        elif o.name.startswith(("ciudad", "torre", "haz", "calle", "fachada", "lluvia", "gargola", "pant", "a_", "bill", "arbol", "pulso", "haz")):
            o.visible_shadow = False
    camara()


def export_anchors():
    from bpy_extras.object_utils import world_to_camera_view
    sc = bpy.context.scene
    data = {n: [] for n in anchors}
    for fr in range(1, NF + 1):
        sc.frame_set(fr)
        for n, o in anchors.items():
            c = world_to_camera_view(sc, sc.camera, o.matrix_world.translation)
            data[n].append([round(c.x * 1080), round((1 - c.y) * 1920), 1 if c.z > 0 else 0])
    json.dump({"fps": FPS, "frames": NF, "anchors": data}, open(os.path.join(REEL, "anchors.json"), "w"), separators=(",", ":"))


if __name__ == "__main__":
    os.makedirs(os.path.join(OUT, "plate"), exist_ok=True)
    BL = os.path.join(OUT, "escena.blend")
    mode = sys.argv[1]
    if mode == "build":
        build(); bpy.ops.wm.save_as_mainfile(filepath=BL); export_anchors(); print("## fotogramas", NF)
        sys.exit()
    bpy.ops.wm.open_mainfile(filepath=BL)
    sc = bpy.context.scene
    if os.environ.get("SAMPLES"):
        sc.eevee.taa_render_samples = int(os.environ["SAMPLES"])
    if os.environ.get("RT"):
        sc.eevee.use_raytracing = os.environ["RT"] == "1"
    import time
    if mode == "test":
        sc.render.resolution_percentage = int(float(sys.argv[3] if len(sys.argv) > 3 else .4) * 100)
        for fr in [int(x) for x in sys.argv[2].split(",")]:
            sc.frame_set(fr); sc.render.filepath = os.path.join(OUT, f"test_{fr:04d}.png"); t = time.time(); bpy.ops.render.render(write_still=True); print("##", fr, round(time.time() - t, 1), "s", flush=True)
    else:                               # render a b [k n]: con k n, solo uno de cada n fotogramas (n procesos a la vez)
        k, n = (int(sys.argv[4]), int(sys.argv[5])) if len(sys.argv) > 5 else (0, 1)
        for fr in range(int(sys.argv[2]), int(sys.argv[3]) + 1):
            if fr % n != k:
                continue
            sc.eevee.use_shadows = not F(T["fue"]) <= fr < F(T["y"] - .1)   # la ciudad de lejos va sin sombras
            p = os.path.join(OUT, "plate", f"f{fr:04d}.png")
            if os.path.exists(p):
                continue
            sc.frame_set(fr); sc.render.filepath = p; bpy.ops.render.render(write_still=True)
