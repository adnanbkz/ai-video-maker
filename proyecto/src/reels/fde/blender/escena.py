# Reel "Forward Deployed Engineer" (2026-12-25): escena 3D en Blender (bpy 5.3, Eevee, sin interfaz).
# Construye todo el mundo por código, anima la cámara anclada a la voz (timing.json) y exporta
#   - fotogramas PNG 1080x1920 (plate 3D) a OUT/plate/
#   - anchors.json: posición en pantalla de los puntos que llevan etiqueta (los dibuja Remotion)
#   - fde.blend (para abrirlo en el Mac si hace falta)
# Uso:
#   VK_ICD_FILENAMES=/opt/lavapipe/lvp_icd.json python3 escena.py build          # .blend + anchors.json
#   ... python3 escena.py test 0,90,300 [escala]                                   # fotogramas sueltos
#   ... python3 escena.py render 0 400                                              # tramo de fotogramas
import bpy, json, math, os, sys
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
REEL = os.path.dirname(HERE)
OUT = os.environ.get("OUT", "/tmp/fde_out")
PAGE = os.environ.get("PAGE", "/tmp/bl/page.png")  # captura real de la oferta (página entera, 1800 px de ancho)
FONT_BLACK = "/usr/share/fonts/opentype/inter/Inter-Black.otf"
FONT_BOLD = "/usr/share/fonts/opentype/inter/Inter-Bold.otf"
FPS = 30

timing = json.load(open(os.path.join(REEL, "timing.json")))
DUR = timing["duration"] + 1.3
NF = math.ceil(DUR * FPS)


def norm(s):
    import unicodedata
    s = "".join(c for c in unicodedata.normalize("NFD", s.lower()) if unicodedata.category(c) != "Mn")
    return "".join(c for c in s if c.isalnum())


def A(word, n=0):
    hits = [w for w in timing["words"] if norm(w["w"]) == norm(word)]
    return hits[n]["start"]


T = dict(
    forward=A("forward"), openai=A("openai"), n185=A("185"), n325=A("325"), acciones=A("acciones"),
    que=A("qué"), imagina=A("imagina"), vende=A("vende"), hospital=A("hospital"), pero=A("pero"),
    historiales=A("historiales"), veinte=A("20"), no=A("no"), nada=A("nada"), ahi=A("ahí"), metes=A("metes"),
    medicos=A("médicos"), conectas=A("conectas"), sistemas=A("sistemas"), pruebas=A("pruebas"), casos=A("casos"),
    nada2=A("nada", 1), ok=A("ok"), medico=A("médico"), porque=A("porque"), ofertas=A("ofertas"), n800=A("800"),
    nueve=A("9"), segun=A("según"), estados=A("estados"), n2000=A("2000"), bien=A("bien"),
    mandaselo=A("mándaselo"), curro=A("curro"), sigueme=A("sígueme"),
)
F = lambda t: 1 + round(t * FPS)  # Blender empieza en el fotograma 1

# ---------------------------------------------------------------- utilidades


def hexc(h, a=1.0):
    h = h.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    c = [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c]
    return (*c, a)


BG = "#0A1A24"
AMBER = "#FFB547"
CYAN = "#22D3EE"
GREEN = "#3DDC97"
RED = "#FF4D5E"


def mat(name, color, rough=0.4, metal=0.0, emit=None, estr=0.0, objcolor=False):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = hexc(color) if isinstance(color, str) else color
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if emit:
        b.inputs["Emission Color"].default_value = hexc(emit)
        b.inputs["Emission Strength"].default_value = estr
    if objcolor:  # el color de emisión sale de obj.color (se puede animar por objeto)
        oi = nt.nodes.new("ShaderNodeObjectInfo")
        nt.links.new(oi.outputs["Color"], b.inputs["Emission Color"])
        nt.links.new(oi.outputs["Alpha"], b.inputs["Emission Strength"])
    return m


def box(name, size, loc, m, bevel=0.03, rot=(0, 0, 0), parent=None):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.object
    o.name = name
    o.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel:
        md = o.modifiers.new("bev", "BEVEL")
        md.width = bevel
        md.segments = 3
    o.data.materials.append(m)
    if parent:
        o.parent = parent
    return o


def cyl(name, r, h, loc, m, rot=(0, 0, 0), verts=48, parent=None, bevel=0.0):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, location=loc, rotation=rot, vertices=verts)
    o = bpy.context.object
    o.name = name
    if bevel:
        md = o.modifiers.new("bev", "BEVEL")
        md.width = bevel
        md.segments = 3
    bpy.ops.object.shade_smooth()
    o.data.materials.append(m)
    if parent:
        o.parent = parent
    return o


def sphere(name, r, loc, m, parent=None):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc, segments=32, ring_count=16)
    o = bpy.context.object
    o.name = name
    bpy.ops.object.shade_smooth()
    o.data.materials.append(m)
    if parent:
        o.parent = parent
    return o


def empty(name, loc=(0, 0, 0), parent=None):
    o = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(o)
    o.location = loc
    if parent:
        o.parent = parent
    return o


def text(name, body, size, loc, m, font=FONT_BLACK, extrude=0.06, rot=(math.radians(90), 0, 0), align="CENTER", parent=None):
    cu = bpy.data.curves.new(name, "FONT")
    cu.body = body
    cu.font = bpy.data.fonts.load(font, check_existing=True)
    cu.size = size
    cu.extrude = extrude
    cu.bevel_depth = extrude * 0.25
    cu.bevel_resolution = 2
    cu.align_x = align
    cu.align_y = "CENTER"
    cu.space_line = 0.9
    o = bpy.data.objects.new(name, cu)
    bpy.context.collection.objects.link(o)
    o.location = loc
    o.rotation_euler = rot
    o.data.materials.append(m)
    if parent:
        o.parent = parent
    return o


def key(o, path, t, val, interp=None):
    """Clave en el segundo t. val puede ser tupla para vectores."""
    setattr(o, path, val) if not path.startswith("[") else None
    o.keyframe_insert(data_path=path, frame=F(t))
    if interp:
        for fc in fcurves(o):
            if fc.data_path == path:
                for kp in fc.keyframe_points:
                    if kp.co[0] == F(t):
                        kp.interpolation = interp


def fcurves(idblock):
    """F-curves de un objeto, compatible con la acción por capas de Blender 5."""
    ad = idblock.animation_data
    if not ad or not ad.action:
        return []
    act = ad.action
    if hasattr(act, "fcurves") and len(getattr(act, "fcurves", [])):
        return list(act.fcurves)
    out = []
    for layer in getattr(act, "layers", []):
        for strip in layer.strips:
            for cb in strip.channelbags:
                out.extend(cb.fcurves)
    return out


def keys(o, path, pts):
    for t, v in pts:
        setattr(o, path, v)
        o.keyframe_insert(data_path=path, frame=F(t))


def vis(o, t_on=None, t_off=None):
    """Aparece/desaparece de golpe (para objetos fuera de cuadro o tapados)."""
    def setv(t, v):
        o.hide_render = not v
        o.keyframe_insert("hide_render", frame=F(t))
    setv(0, t_on is None or t_on <= 0)
    if t_on and t_on > 0:
        setv(t_on, True)
    if t_off:
        setv(t_off, False)
    for c in o.children_recursive:
        c.hide_render = o.hide_render
        for t, v in ([(0, t_on is None or t_on <= 0)] + ([(t_on, True)] if t_on and t_on > 0 else []) + ([(t_off, False)] if t_off else [])):
            c.hide_render = not v
            c.keyframe_insert("hide_render", frame=F(t))


def const_interp(o, path):
    for fc in fcurves(o):
        if fc.data_path == path:
            for kp in fc.keyframe_points:
                kp.interpolation = "CONSTANT"


# ---------------------------------------------------------------- escena

def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = "BLENDER_EEVEE"
    sc.eevee.taa_render_samples = int(os.environ.get("SAMPLES", "12"))
    sc.render.resolution_x, sc.render.resolution_y = 1080, 1920
    sc.render.fps = FPS
    sc.frame_start, sc.frame_end = 1, NF
    sc.view_settings.view_transform = "AgX"
    sc.view_settings.look = "AgX - Medium High Contrast"
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_depth = "8"
    try:
        sc.eevee.use_shadows = True
        sc.eevee.use_bloom = True
    except Exception:
        pass

    # mundo: azul petróleo, ambiente baja
    w = bpy.data.worlds.new("W")
    sc.world = w
    w.use_nodes = True
    w.node_tree.nodes["Background"].inputs["Color"].default_value = hexc(BG)
    w.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.9

    # suelo enorme con sombra de contacto
    floor_m = mat("suelo", "#0C2230", rough=0.95)
    bpy.ops.mesh.primitive_plane_add(size=600, location=(150, 0, 0))
    bpy.context.object.data.materials.append(floor_m)
    bpy.context.object.name = "suelo"

    # luz principal (sol suave, arriba-delante-lado) + contraluz cian que sigue a la cámara
    bpy.ops.object.light_add(type="SUN", rotation=(math.radians(50), math.radians(-18), math.radians(-30)))
    sun = bpy.context.object
    sun.data.energy = 2.6
    sun.data.angle = math.radians(12)
    sun.name = "sol"

    M = dict(
        alu=mat("aluminio", "#9AA6B2", rough=0.3, metal=0.8),
        alu_dark=mat("aluminio_osc", "#3A4350", rough=0.35, metal=0.7),
        key=mat("tecla", "#1A2028", rough=0.45),
        white=mat("blanco", "#E9EEF2", rough=0.38),
        title=mat("titulo", "#F4F6F8", rough=0.3, emit="#FFFFFF", estr=0.15),
        amber=mat("ambar", AMBER, rough=0.35, emit=AMBER, estr=1.2),
        amber_soft=mat("ambar_suave", AMBER, rough=0.4, emit=AMBER, estr=0.35),
        grey=mat("gris", "#5B6B78", rough=0.45),
        grey_dark=mat("gris_osc", "#2A3640", rough=0.5),
        cabinet=mat("archivador", "#6E7B6A", rough=0.4, metal=0.55),
        paper=mat("papel", "#D9C9A3", rough=0.7),
        glass=mat("cristal", "#1A2A36", rough=0.08, metal=0.2),
        window=mat("ventana", "#FFE2A8", rough=0.3, emit="#FFD58A", estr=1.6),
        coat=mat("bata", "#F2F5F7", rough=0.5),
        skin=mat("piel", "#C89B7B", rough=0.6),
        hoodie=mat("sudadera", "#1F2A36", rough=0.6),
        card=mat("caso", "#E6ECF0", rough=0.5, objcolor=True),
        green=mat("verde", GREEN, rough=0.35, emit=GREEN, estr=2.0),
        cable=mat("cable", AMBER, rough=0.3, emit=AMBER, estr=2.5),
        rack=mat("rack", "#20262E", rough=0.35, metal=0.6),
        led=mat("led", CYAN, emit=CYAN, estr=4.0),
        cross=mat("cruz", "#FFFFFF", emit="#FFFFFF", estr=2.0),
        person=mat("persona", "#3B4752", rough=0.55),
        person_on=mat("persona_on", AMBER, rough=0.4, emit=AMBER, estr=1.5),
        bar=mat("barra", "#4A5866", rough=0.4, metal=0.3),
    )

    anchors = {}  # nombre -> objeto (empty) cuya posición en pantalla se exporta

    # ======================= 1. PORTÁTIL con la oferta real (origen)
    lap = empty("PORTATIL", (0, 0, 0))
    lap.rotation_euler = (0, 0, math.radians(-28))
    box("base", (3.4, 2.3, 0.13), (0, 0, 0.065), M["alu"], bevel=0.05, parent=lap)
    box("teclado", (3.0, 1.15, 0.01), (0, -0.25, 0.135), M["key"], bevel=0.0, parent=lap)
    # teclas (array)
    k = box("tecla", (0.17, 0.17, 0.03), (-1.38, -0.72, 0.15), M["key"], bevel=0.015, parent=lap)
    a1 = k.modifiers.new("ax", "ARRAY"); a1.count = 14; a1.relative_offset_displace = (1.18, 0, 0)
    a2 = k.modifiers.new("ay", "ARRAY"); a2.count = 5; a2.relative_offset_displace = (0, 1.2, 0)
    box("trackpad", (1.1, 0.62, 0.008), (0, 0.65 - 1.15 - 0.15, 0.135), M["alu_dark"], bevel=0.01, parent=lap)
    hinge = empty("bisagra", (0, 1.12, 0.13), parent=lap)
    hinge.rotation_euler = (math.radians(-12), 0, 0)
    box("tapa", (3.4, 0.09, 2.15), (0, 0.045, 1.075), M["alu"], bevel=0.04, parent=hinge)
    box("marco", (3.28, 0.01, 2.04), (0, -0.003, 1.075), M["key"], bevel=0.0, parent=hinge)
    # pantalla: plano con la captura real; se desplaza (scroll) con un nodo Mapping animado
    bpy.ops.mesh.primitive_plane_add(size=1, location=(0, -0.012, 1.09), rotation=(math.radians(90), 0, 0))
    scr = bpy.context.object
    scr.name = "pantalla"
    SW, SH = 3.12, 3.12 * 1125 / 1800  # ventana de 1800x1125 px de la página
    scr.scale = (SW, SH, 1)
    scr.parent = hinge
    sm = bpy.data.materials.new("pantalla")
    sm.use_nodes = True
    nt = sm.node_tree
    for n in list(nt.nodes):
        nt.nodes.remove(n)
    outn = nt.nodes.new("ShaderNodeOutputMaterial")
    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs["Strength"].default_value = 1.35
    tex = nt.nodes.new("ShaderNodeTexImage")
    img = bpy.data.images.load(PAGE)
    tex.image = img
    tex.extension = "CLIP"
    tex.interpolation = "Cubic"
    tc = nt.nodes.new("ShaderNodeTexCoord")
    mp = nt.nodes.new("ShaderNodeMapping")
    PH = img.size[1]  # 12390
    vis_frac = 1125 / PH
    mp.inputs["Scale"].default_value = (1, vis_frac, 1)
    nt.links.new(tc.outputs["UV"], mp.inputs["Vector"])
    nt.links.new(mp.outputs["Vector"], tex.inputs["Vector"])
    nt.links.new(tex.outputs["Color"], em.inputs["Color"])
    nt.links.new(em.outputs["Emission"], outn.inputs["Surface"])
    scr.data.materials.append(sm)

    def scroll_px(t, top_px, interp="BEZIER"):
        # top_px = fila de la página arriba de la ventana
        y = 1 - (top_px + 1125) / PH
        mp.inputs["Location"].default_value = (0, y, 0)
        mp.inputs["Location"].keyframe_insert("default_value", frame=F(t))

    SAL = 7110  # ventana que enseña "Compensation / $185K – $325K + Offers Equity"
    scroll_px(0, 120)
    scroll_px(T["openai"] + 0.05, 120)
    scroll_px(T["openai"] + 1.35, SAL)
    scroll_px(T["mandaselo"] - 0.2, SAL)
    scroll_px(T["mandaselo"], 120)

    # ancla: línea del sueldo en pantalla (fila 7660 de la página -> coordenada local del plano)
    def screen_anchor(name, px_x, px_y_in_window):
        lx = (px_x / 1800 - 0.5) * SW
        lz = 1.09 + (0.5 - px_y_in_window / 1125) * SH
        e = empty(name, (lx, -0.03, lz), parent=hinge)
        anchors[name] = e
        return e

    screen_anchor("a_sueldo", 900, 7660 - SAL)
    screen_anchor("a_sueldo_izq", 500, 7660 - SAL)

    # título 3D grande encima del portátil
    tgrp = empty("TITULO", (0.35, 0.2, 3.3))
    t1 = text("t_forward", "FORWARD\nDEPLOYED", 0.64, (0, 0, 0.36), M["title"], parent=tgrp)
    t2 = text("t_engineer", "ENGINEER", 0.64, (0, 0, -0.5), M["amber"], parent=tgrp)
    # el título sube y se va cuando la cámara entra en la pantalla; vuelve en el final
    keys(tgrp, "location", [(0, (0.35, 0.2, 3.3)), (T["openai"], (0.35, 0.2, 3.3)), (T["openai"] + 0.7, (0.35, 0.2, 7.5)),
                            (T["mandaselo"] + 0.3, (0.35, 0.2, 7.5)), (T["mandaselo"] + 1.1, (0.35, 0.2, 3.3))])
    # cubo "IA" que sale de la pantalla y vuela al hospital
    ia_m = mat("ia_nucleo", AMBER, rough=0.2, emit=AMBER, estr=3.0)
    ia = empty("IA", (0, 0.6, 1.4))
    box("ia_nucleo", (0.62, 0.62, 0.62), (0, 0, 0), ia_m, bevel=0.06, parent=ia)
    text("ia_txt", "IA", 0.3, (0, -0.32, 0), M["key"], font=FONT_BLACK, extrude=0.02, parent=ia)
    anchors["a_ia"] = empty("a_ia", (0, 0, 0.45), parent=ia)

    # ======================= 2. HOSPITAL (x = 34)
    HX = 16
    hosp = empty("HOSPITAL", (HX, 6, 0))
    box("h_cuerpo", (7.5, 4.5, 5.2), (0, 0, 2.6), M["white"], bevel=0.08, parent=hosp)
    box("h_ala", (3.2, 4.0, 3.4), (-5.2, 0.4, 1.7), M["white"], bevel=0.08, parent=hosp)
    box("h_entrada", (2.4, 1.2, 1.6), (0.8, -2.6, 0.8), M["glass"], bevel=0.04, parent=hosp)
    box("h_marquesina", (3.4, 1.8, 0.14), (0.8, -2.8, 1.75), M["grey_dark"], bevel=0.03, parent=hosp)
    # ventanas
    wv = box("h_ventana", (0.7, 0.06, 0.6), (-2.8, -2.26, 2.2), M["window"], bevel=0.0, parent=hosp)
    a1 = wv.modifiers.new("ax", "ARRAY"); a1.count = 6; a1.relative_offset_displace = (1.62, 0, 0)
    a2 = wv.modifiers.new("az", "ARRAY"); a2.count = 4; a2.relative_offset_displace = (0, 0, 1.75)
    wv2 = box("h_ventana_ala", (0.6, 0.06, 0.55), (-6.2, -1.62, 1.0), M["window"], bevel=0.0, parent=hosp)
    a1 = wv2.modifiers.new("ax", "ARRAY"); a1.count = 3; a1.relative_offset_displace = (1.7, 0, 0)
    a2 = wv2.modifiers.new("az", "ARRAY"); a2.count = 2; a2.relative_offset_displace = (0, 0, 2.2)
    # cartel con cruz
    box("h_cartel", (1.6, 0.25, 1.6), (0, -2.3, 6.1), M["grey_dark"], bevel=0.05, parent=hosp)
    box("h_cruz_v", (0.32, 0.1, 1.1), (0, -2.45, 6.1), M["cross"], bevel=0.02, parent=hosp)
    box("h_cruz_h", (1.1, 0.1, 0.32), (0, -2.45, 6.1), M["cross"], bevel=0.02, parent=hosp)
    text("h_txt", "HOSPITAL", 0.42, (2.3, -2.3, 4.6), M["title"], font=FONT_BOLD, extrude=0.04, parent=hosp)
    # árboles bajos para dar escala
    for i, (x, y) in enumerate([(-8, -3.5), (5.6, -3.2), (7.2, -1.0), (-9.5, 0.5)]):
        cyl(f"tronco{i}", 0.1, 0.8, (x, y, 0.4), M["grey_dark"], parent=hosp)
        sphere(f"copa{i}", 0.75, (x, y, 1.35), mat(f"copa{i}", "#2F5A4A", rough=0.7), parent=hosp)
    anchors["a_hospital"] = empty("a_hospital", (0, -2.3, 6.9), parent=hosp)

    # ======================= 3. ARCHIVO del hospital (x = 70): archivador viejo, rack, cubo IA, médicos
    RX = 70
    room = empty("ARCHIVO", (RX, 0, 0))
    box("pared", (16, 0.3, 7), (0, 4.2, 3.5), mat("pared", "#102634", rough=0.9), bevel=0.0, parent=room)
    # archivador de 4 cajones
    cab = empty("archivador", (-2.6, 1.6, 0), parent=room)
    box("cab_cuerpo", (1.6, 1.5, 3.2), (0, 0, 1.6), M["cabinet"], bevel=0.04, parent=cab)
    drawers = []
    for i in range(4):
        d = empty(f"cajon{i}", (0, -0.76, 0.42 + i * 0.78), parent=cab)
        box(f"cajon_frente{i}", (1.45, 0.06, 0.68), (0, 0, 0), M["cabinet"], bevel=0.02, parent=d)
        box(f"cajon_asa{i}", (0.45, 0.06, 0.07), (0, -0.07, 0.15), M["alu"], bevel=0.01, parent=d)
        box(f"cajon_caja{i}", (1.4, 1.3, 0.55), (0, 0.68, -0.02), M["cabinet"], bevel=0.01, parent=d)
        for j in range(5):  # carpetas amarillentas
            box(f"carpeta{i}_{j}", (1.25, 0.05, 0.62), (0, 0.25 + j * 0.2, 0.18), M["paper"], bevel=0.005, parent=d)
        drawers.append(d)
    anchors["a_archivo"] = empty("a_archivo", (0, -0.8, 3.3), parent=cab)
    # cajones: vista explotada en "historiales"
    for i, d in enumerate(drawers):
        t0 = T["historiales"] + 0.1 * i
        keys(d, "location", [(0, (0, -0.76, 0.42 + i * 0.78)), (t0, (0, -0.76, 0.42 + i * 0.78)),
                             (t0 + 0.45, (0, -0.76 - 0.55 - 0.18 * i, 0.42 + i * 0.78))])
    # rack de servidores ("sus sistemas")
    rack = empty("rack", (3.0, 1.8, 0), parent=room)
    box("rack_cuerpo", (1.4, 1.2, 3.4), (0, 0, 1.7), M["rack"], bevel=0.03, parent=rack)
    for i in range(7):
        box(f"rack_u{i}", (1.2, 0.05, 0.32), (0, -0.62, 0.5 + i * 0.42), M["grey_dark"], bevel=0.01, parent=rack)
        box(f"rack_led{i}", (0.06, 0.03, 0.06), (0.45, -0.66, 0.5 + i * 0.42), M["led"], bevel=0.0, parent=rack)
    anchors["a_rack"] = empty("a_rack", (-0.3, -0.7, 2.4), parent=rack)
    # pedestal del cubo IA en el centro
    cyl("pedestal", 0.55, 1.2, (0.2, 0.6, 0.6), M["grey_dark"], parent=room, bevel=0.03)
    # cables (curvas que se dibujan)
    def cable(name, p0, p1, p2, t0, dur):
        cu = bpy.data.curves.new(name, "CURVE")
        cu.dimensions = "3D"
        sp = cu.splines.new("BEZIER")
        sp.bezier_points.add(2)
        for bp, p in zip(sp.bezier_points, (p0, p1, p2)):
            bp.co = p
            bp.handle_left_type = bp.handle_right_type = "AUTO"
        cu.bevel_depth = 0.05
        cu.bevel_resolution = 3
        cu.bevel_factor_end = 0.0
        o = bpy.data.objects.new(name, cu)
        bpy.context.collection.objects.link(o)
        o.parent = room
        o.data.materials.append(M["cable"])
        cu.bevel_factor_end = 0.0
        cu.keyframe_insert("bevel_factor_end", frame=F(t0))
        cu.bevel_factor_end = 1.0
        cu.keyframe_insert("bevel_factor_end", frame=F(t0 + dur))
        return o

    cable("cable_archivo", (0.0, 0.5, 1.6), (-1.3, 0.2, 0.08), (-2.5, 0.75, 1.2), T["conectas"], 0.8)
    cable("cable_rack", (0.4, 0.5, 1.6), (1.8, 0.3, 0.08), (2.6, 1.1, 1.0), T["sistemas"] - 0.1, 0.8)

    # personas (estilizadas, sin cara): médicos con bata y el ingeniero
    def persona(name, loc, body_m, parent, scale=1.0, rotz=0.0):
        p = empty(name, loc, parent=parent)
        p.scale = (scale,) * 3
        p.rotation_euler = (0, 0, rotz)
        bpy.ops.mesh.primitive_cylinder_add(radius=0.36, depth=1.3, location=(0, 0, 0.85), vertices=32)
        b = bpy.context.object
        b.name = name + "_cuerpo"
        md = b.modifiers.new("bev", "BEVEL"); md.width = 0.18; md.segments = 6
        bpy.ops.object.shade_smooth()
        b.data.materials.append(body_m)
        b.parent = p
        sphere(name + "_cabeza", 0.27, (0, 0, 1.78), M["skin"], parent=p)
        return p

    docs = [persona("medico0", (-4.6, -1.2, 0), M["coat"], room, rotz=math.radians(25)),
            persona("medico1", (-5.4, 0.2, 0), M["coat"], room, rotz=math.radians(40)),
            persona("medico2", (4.9, -0.9, 0), M["coat"], room, rotz=math.radians(-30))]
    for d in docs:  # cruz pequeña en el pecho
        box(d.name + "_cruz", (0.16, 0.02, 0.05), (0, -0.37, 1.15), M["green"], bevel=0.0, parent=d)
        box(d.name + "_cruz2", (0.05, 0.02, 0.16), (0, -0.37, 1.15), M["green"], bevel=0.0, parent=d)
    eng = persona("ingeniero", (-1.6, -2.2, 0), M["hoodie"], room, rotz=math.radians(10))
    box("ing_franja", (0.74, 0.02, 0.09), (0, -0.37, 1.32), M["amber"], bevel=0.0, parent=eng)
    anchors["a_ingeniero"] = empty("a_ingeniero", (0, 0, 2.15), parent=eng)
    anchors["a_medicos"] = empty("a_medicos", (0, 0, 2.15), parent=docs[0])
    # el ingeniero entra desde la izquierda en "ahí entras tú"
    keys(eng, "location", [(0, (-9.0, -2.4, 0)), (T["ahi"] - 0.1, (-9.0, -2.4, 0)), (T["ahi"] + 0.6, (-3.3, -2.4, 0)),
                           (T["conectas"] - 0.1, (-3.3, -2.4, 0)), (T["conectas"] + 0.5, (-1.4, -2.0, 0))])

    # casos reales: tarjetas que pasan por el cubo y se encienden en verde
    cases = []
    for i in range(4):
        c = box(f"caso{i}", (0.42, 0.03, 0.56), (0, 0, 0), M["card"], bevel=0.01, parent=room)
        t0 = T["pruebas"] + 0.32 * i
        keys(c, "location", [(0, (-1.8, -0.4, 2.6)), (t0, (-1.8, -0.4, 2.6)), (t0 + 0.4, (0.2, -0.1, 2.25)),
                             (t0 + 0.8, (1.2 + 0.0, -0.6, 2.9 + 0.0))])
        keys(c, "location", [(t0 + 1.3, (1.0 + i * 0.5, -1.0, 3.3 - i * 0.05))])
        c.color = (*hexc(GREEN)[:3], 0.0)
        c.keyframe_insert("color", frame=F(t0 + 0.38))
        c.color = (*hexc(GREEN)[:3], 2.2)
        c.keyframe_insert("color", frame=F(t0 + 0.5))
        c.hide_render = True
        c.keyframe_insert("hide_render", frame=1)
        c.hide_render = False
        c.keyframe_insert("hide_render", frame=F(t0 - 0.05))
        const_interp(c, "hide_render")
        cases.append(c)

    # botón de aprobación del médico (verde): baja en "OK"
    con = empty("consola", (4.0, -2.0, 0), parent=room)
    box("consola_cuerpo", (1.1, 0.8, 1.05), (0, 0, 0.525), M["grey_dark"], bevel=0.04, parent=con)
    btn = cyl("boton", 0.3, 0.16, (0, 0, 1.12), M["green"], parent=con, bevel=0.02)
    keys(btn, "location", [(0, (0, 0, 1.12)), (T["ok"] - 0.05, (0, 0, 1.12)), (T["ok"] + 0.08, (0, 0, 1.06)),
                           (T["ok"] + 0.35, (0, 0, 1.12))])
    anchors["a_boton"] = empty("a_boton", (0, 0, 1.25), parent=con)
    # médico que aprueba, al lado de la consola
    persona("medico3", (4.9, -1.2, 0), M["coat"], room, rotz=math.radians(-60))

    # luces del archivo: rojo frío en "no pilla nada", verde en "OK"
    bpy.ops.object.light_add(type="AREA", location=(RX, -3, 6))
    lr = bpy.context.object
    lr.name = "luz_estado"
    lr.data.size = 8
    lr.data.color = hexc(RED)[:3]
    keys(lr.data, "energy", [(0, 0), (T["no"] - 0.1, 0), (T["no"] + 0.4, 900), (T["ahi"] - 0.1, 900), (T["ahi"] + 0.4, 0)])
    bpy.ops.object.light_add(type="AREA", location=(RX + 4, -4, 5))
    lg = bpy.context.object
    lg.name = "luz_ok"
    lg.data.size = 6
    lg.data.color = hexc(GREEN)[:3]
    keys(lg.data, "energy", [(0, 0), (T["ok"], 0), (T["ok"] + 0.3, 700), (T["porque"] + 0.4, 700), (T["porque"] + 0.9, 0)])

    # ======================= 4. GRÁFICA de ofertas (x = 100)
    GX = 100
    chart = empty("GRAFICA", (GX, 0, 0))
    chart.rotation_euler = (0, 0, math.radians(32))
    box("g_base", (8.6, 2.4, 0.25), (0, 0, 0.125), M["grey_dark"], bevel=0.05, parent=chart)
    vals = [1.0, 1.25, 1.6, 2.0, 2.7, 3.6, 4.8, 6.6, 9.0]  # x9 = +800 %
    bars = []
    for i, v in enumerate(vals):
        bm = M["amber"] if i == len(vals) - 1 else M["bar"]
        b = box(f"barra{i}", (0.62, 0.9, 1.0), (-3.6 + i * 0.9, 0, 0.25), bm, bevel=0.03, parent=chart)
        # escala desde abajo: origen en la base
        b.data.transform(__import__("mathutils").Matrix.Translation((0, 0, 0.5)))
        t0 = T["porque"] + 0.6 + 0.09 * i
        h = v * 0.62
        keys(b, "scale", [(0, (1, 1, 0.02)), (t0, (1, 1, 0.02)), (t0 + 0.5, (1, 1, h))])
        bars.append(b)
    anchors["a_barra_ini"] = empty("a_barra_ini", (-3.6, 0, 0.25 + 0.62 + 0.2), parent=chart)
    anchors["a_barra_fin"] = empty("a_barra_fin", (-3.6 + 8 * 0.9, 0, 0.25 + 9 * 0.62 + 0.25), parent=chart)

    # ======================= 5. MULTITUD (x = 130): muchos ingenieros grises, muy pocos ámbar
    CX = 130
    crowd = empty("MULTITUD", (CX, 6, 0))
    bpy.ops.mesh.primitive_cylinder_add(radius=0.16, depth=0.5, location=(0, 0, 0.3), vertices=12)
    pb = bpy.context.object
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.12, location=(0, 0, 0.67), segments=12, ring_count=8)
    ph = bpy.context.object
    pb.select_set(True)
    ph.select_set(True)
    bpy.context.view_layer.objects.active = pb
    bpy.ops.object.join()
    fig = bpy.context.object
    fig.name = "figura"
    fig.data.materials.append(M["person"])
    fig.parent = crowd
    fig.location = (-14.0, -2.0, 0)
    ax = fig.modifiers.new("ax", "ARRAY"); ax.count = 56; ax.use_relative_offset = False; ax.use_constant_offset = True
    ax.constant_offset_displace = (0.52, 0, 0)
    ay = fig.modifiers.new("ay", "ARRAY"); ay.count = 40; ay.use_relative_offset = False; ay.use_constant_offset = True
    ay.constant_offset_displace = (0, 0.6, 0)
    import random
    random.seed(7)
    lit = []
    for i in range(22):
        gx, gy = random.randrange(4, 52), random.randrange(0, 34)
        o = bpy.data.objects.new(f"figura_on{i}", fig.data.copy())
        bpy.context.collection.objects.link(o)
        o.data.materials[0] = M["person_on"]
        o.parent = crowd
        o.location = (-14.0 + gx * 0.52, -2.0 + gy * 0.6, 0.002)
        o.scale = (1.25, 1.25, 1.25)
        lit.append(o)
    # las ámbar se encienden en "dos mil"
    M["person_on"].node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = 0.0
    es = M["person_on"].node_tree.nodes["Principled BSDF"].inputs["Emission Strength"]
    es.default_value = 0.0
    es.keyframe_insert("default_value", frame=F(T["n2000"] - 0.2))
    es.default_value = 2.2
    es.keyframe_insert("default_value", frame=F(T["n2000"] + 0.3))
    anchors["a_multitud"] = empty("a_multitud", (lit[0].location.x, lit[0].location.y, 1.0), parent=crowd)

    # ======================= CONTRALUZ cian (siempre detrás de lo que mira la cámara)
    bpy.ops.object.light_add(type="AREA", location=(0, 6, 4))
    rim = bpy.context.object
    rim.name = "contraluz"
    rim.data.color = hexc(CYAN)[:3]
    rim.data.energy = 1400
    rim.data.size = 6
    bpy.ops.object.light_add(type="AREA", location=(3, -5, 6))
    keyl = bpy.context.object
    keyl.name = "principal"
    keyl.data.energy = 1100
    keyl.data.size = 5
    # luz ámbar cálida del título en el gancho ("caliente")
    bpy.ops.object.light_add(type="POINT", location=(0, -1.5, 4.2))
    hot = bpy.context.object
    hot.name = "calor"
    hot.data.color = hexc(AMBER)[:3]
    keys(hot.data, "energy", [(0, 350), (A("caliente"), 350), (A("caliente") + 0.3, 900), (T["openai"], 600), (T["openai"] + 0.6, 0),
                              (T["mandaselo"], 0), (T["mandaselo"] + 0.8, 600)])

    # ======================= CÁMARA
    target = empty("mira", (0, 0.8, 1.9))
    rig = empty("rig", (0, -8.6, 2.6))
    cam_d = bpy.data.cameras.new("cam")
    cam_d.sensor_fit = "VERTICAL"
    cam_d.sensor_height = 24
    cam_d.lens_unit = "FOV"
    cam_d.angle_y = math.radians(41)
    cam_d.clip_start = 0.05
    cam_d.clip_end = 400
    cam = bpy.data.objects.new("camara", cam_d)
    bpy.context.collection.objects.link(cam)
    cam.parent = rig
    sc.camera = cam
    tr = cam.constraints.new("TRACK_TO")
    tr.target = target
    tr.track_axis = "TRACK_NEGATIVE_Z"
    tr.up_axis = "UP_Y"
    # respiración siempre: sin/cos lentos en la posición local de la cámara
    for i, expr in ((0, "sin(frame/30*0.6)*0.06"), (2, "cos(frame/30*0.8)*0.05")):
        d = cam.driver_add("location", i).driver
        d.expression = expr

    # luces que siguen a la cámara: principal arriba-delante-lado y contraluz detrás del objetivo
    keyl.parent = rig
    keyl.location = (4, 2, 4.5)
    kt = keyl.constraints.new("TRACK_TO"); kt.target = target; kt.track_axis = "TRACK_NEGATIVE_Z"; kt.up_axis = "UP_Y"
    rim.parent = target
    rim.location = (-3.5, 5.5, 2.5)
    rt = rim.constraints.new("TRACK_TO"); rt.target = target; rt.track_axis = "TRACK_NEGATIVE_Z"; rt.up_axis = "UP_Y"

    # planos: (t, posición del rig, mira). Bezier = sale y frena (inOut).
    shots = []
    S = lambda t, p, m: shots.append((t, p, m))
    bpy.context.view_layer.update()
    sal = anchors["a_sueldo"].matrix_world.translation.copy()
    nrm = (hinge.matrix_world.to_3x3() @ Vector((0, -1, 0))).normalized()
    side = (hinge.matrix_world.to_3x3() @ Vector((1, 0, 0))).normalized()
    v = lambda x: tuple(round(c, 3) for c in x)
    # 1 gancho: medio con título, push-in lento
    S(0, (1.3, -8.3, 3.3), (0.35, 0.8, 2.5))
    S(T["openai"] - 0.15, (-0.6, -7.4, 3.0), (0.3, 0.8, 2.45))
    # 2 entra en la pantalla hasta la línea del sueldo (frontal)
    S(T["openai"] + 0.75, v(sal + nrm * 5.6 + side * 0.35), v(sal))
    S(T["acciones"] + 0.4, v(sal + nrm * 4.5 + side * 0.1), v(sal))
    # 3 retroceso + el cubo IA sale de la pantalla y la cámara lo sigue hasta el hospital
    S(T["que"] + 0.75, (2.2, -9.0, 3.1), (0.8, 0.6, 1.7))
    S(T["imagina"] + 0.5, (0.6, -7.0, 3.0), (1.6, -1.0, 2.6))
    S(T["vende"], (2.0, -8.6, 3.6), (4.0, -1.5, 3.0))
    S(T["hospital"] - 0.15, (HX + 3.2, -13.8, 4.6), (HX, 4.5, 3.2))
    S(T["pero"], (HX + 2.7, -12.3, 4.4), (HX - 0.2, 5.0, 3.3))
    # 4 entra por una ventana -> archivo
    S(T["pero"] + 0.55, (HX - 0.53, 3.1, 3.25), (HX - 0.53, 6.0, 3.25))
    S(T["pero"] + 0.5666, (RX - 1.2, -6.0, 3.0), (RX - 2.6, 1.3, 2.0))
    S(T["veinte"] + 0.2, (RX - 1.8, -4.9, 2.7), (RX - 2.6, 1.0, 1.9))
    S(T["nada"] + 0.4, (RX - 1.0, -6.6, 3.1), (RX - 1.4, 0.8, 1.8))
    # 5 entra el ingeniero con los médicos
    S(T["medicos"] + 0.3, (RX - 3.0, -10.6, 3.3), (RX - 3.8, -0.8, 1.3))
    # 6 conecta: plano alto del centro, cables y casos
    S(T["sistemas"] + 0.4, (RX + 0.3, -11.5, 6.2), (RX + 0.2, 0.6, 1.5))
    S(T["casos"] + 0.6, (RX + 0.6, -9.6, 5.4), (RX + 0.5, 0.2, 2.1))
    # 7 OK del médico: detalle del botón
    S(T["nada2"] + 0.45, (RX + 5.6, -4.8, 2.6), (RX + 4.0, -2.0, 1.1))
    S(T["medico"] + 0.3, (RX + 5.2, -4.3, 2.4), (RX + 4.0, -2.0, 1.1))
    # 8 subida: la cámara mira al techo (oscuro) y aparece la gráfica
    S(T["porque"] + 0.5, (RX + 4.8, -4.8, 7.5), (RX + 4.4, -1.5, 9.5))
    S(T["porque"] + 0.5166, (GX + 3.2, -9.6, 2.0), (GX + 1.2, 0.8, 2.6))
    S(T["n800"] + 0.2, (GX + 3.6, -11.6, 4.2), (GX + 1.4, 1.2, 3.0))
    S(T["nueve"] + 0.5, (GX + 4.2, -11.4, 5.2), (GX + 1.6, 1.4, 3.2))
    # 9 travelling a la multitud y retroceso hasta ver miles
    S(T["segun"] + 0.9, (CX - 2.0, -5.0, 3.2), (CX - 2.0, 5.0, 0.4))
    S(T["n2000"] + 0.1, (CX, -9.0, 9.0), (CX, 7.0, 0.0))
    S(T["bien"] + 0.4, (CX + 0.5, -10.5, 13.0), (CX, 8.0, 0.0))
    # 10 corte al portátil del principio (bucle), ahora con el título de vuelta
    S(T["mandaselo"] - 0.0166, (CX + 0.5, -10.8, 13.4), (CX, 8.0, 0.0))
    S(T["mandaselo"], (1.2, -6.4, 2.7), (0.35, 0.8, 2.3))
    S(T["curro"] + 0.4, (1.0, -8.0, 3.2), (0.35, 0.8, 2.5))
    # 11 despedida: movimiento lento
    S(DUR, (-0.7, -8.4, 3.3), (0.3, 0.8, 2.5))

    for t, p, m in shots:
        rig.location = p
        rig.keyframe_insert("location", frame=F(t))
        target.location = m
        target.keyframe_insert("location", frame=F(t))
    # cortes: la clave anterior queda CONSTANTE para que no haya interpolación a través del corte
    cut_times = [T["pero"] + 0.55, T["porque"] + 0.5, T["mandaselo"] - 0.0166]
    for o in (rig, target):
        for fc in fcurves(o):
            for kp in fc.keyframe_points:
                kp.interpolation = "BEZIER"
                kp.handle_left_type = kp.handle_right_type = "AUTO_CLAMPED"
                if any(abs(kp.co[0] - F(ct)) < 0.5 for ct in cut_times):
                    kp.interpolation = "CONSTANT"

    # cubo IA: sale de la pantalla en "imagina", vuela al hospital en "vende", luego aparece en el pedestal
    keys(ia, "location", [(0, (0.5, 0.9, 1.3)), (T["imagina"], (0.5, 0.9, 1.3)), (T["imagina"] + 0.5, (1.6, -1.0, 2.6)),
                          (T["vende"], (4.0, -1.5, 3.0)), (T["hospital"] - 0.1, (HX + 0.8, 3.0, 2.0)),
                          (T["pero"] + 0.3, (HX + 0.8, 3.4, 1.4))])
    keys(ia, "scale", [(0, (0.01, 0.01, 0.01)), (T["imagina"] - 0.01, (0.01, 0.01, 0.01)), (T["imagina"] + 0.4, (1, 1, 1)),
                       (T["pero"] + 0.3, (1, 1, 1))])
    # en el archivo, el cubo está en el pedestal
    keys(ia, "location", [(T["pero"] + 0.5666, (RX + 0.2, 0.6, 1.6))])
    keys(ia, "scale", [(T["pero"] + 0.5666, (1, 1, 1))])
    for fc in fcurves(ia):
        for kp in fc.keyframe_points:
            if abs(kp.co[0] - F(T["pero"] + 0.3)) < 0.5:
                kp.interpolation = "CONSTANT"
    keys(ia, "rotation_euler", [(0, (0, 0, 0)), (DUR, (0, 0, math.radians(200)))])
    # núcleo del cubo: parpadea apagado en "no pilla nada", vuelve con los casos
    ie = ia_m.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"]
    for t, v in [(0, 3.0), (T["no"] - 0.05, 3.0), (T["no"] + 0.05, 0.2), (T["no"] + 0.2, 1.8), (T["no"] + 0.3, 0.2),
                 (T["ahi"], 0.2), (T["conectas"] + 0.6, 3.5)]:
        ie.default_value = v
        ie.keyframe_insert("default_value", frame=F(t))

    # anclas en la escena
    with open(os.path.join(OUT, "anchor_names.json"), "w") as f:
        json.dump(list(anchors.keys()), f)
    return anchors


def export_anchors():
    from bpy_extras.object_utils import world_to_camera_view
    sc = bpy.context.scene
    cam = sc.camera
    names = [o.name for o in bpy.data.objects if o.name.startswith("a_")]
    data = {n: [] for n in names}
    for fr in range(1, NF + 1):
        sc.frame_set(fr)
        for n in names:
            o = bpy.data.objects[n]
            co = world_to_camera_view(sc, cam, o.matrix_world.translation)
            data[n].append([round(co.x * 1080, 1), round((1 - co.y) * 1920, 1), 1 if co.z > 0 else 0])
    with open(os.path.join(REEL, "anchors.json"), "w") as f:
        json.dump({"fps": FPS, "frames": NF, "anchors": data}, f, separators=(",", ":"))


if __name__ == "__main__":
    os.makedirs(os.path.join(OUT, "plate"), exist_ok=True)
    mode = sys.argv[1] if len(sys.argv) > 1 else "build"
    build()
    sc = bpy.context.scene
    if mode == "build":
        export_anchors()
        bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, "fde.blend"))
        print("frames", NF)
    elif mode == "test":
        frames = [int(x) for x in sys.argv[2].split(",")]
        k = float(sys.argv[3]) if len(sys.argv) > 3 else 0.5
        sc.render.resolution_percentage = int(k * 100)
        for fr in frames:
            sc.frame_set(fr)
            sc.render.filepath = os.path.join(OUT, f"test_{fr:04d}.png")
            bpy.ops.render.render(write_still=True)
    elif mode == "render":
        a, b = int(sys.argv[2]), int(sys.argv[3])
        sc.frame_start, sc.frame_end = a, b
        sc.render.filepath = os.path.join(OUT, "plate", "f")
        sc.render.use_overwrite = False
        sc.render.use_placeholder = True
        bpy.ops.render.render(animation=True)
