"""ThinkPad T480 de bloques, a escala real (metros). Lo usa dormitorio.py.

Espacio del portátil: origen en el eje de la bisagra (centro), +X derecha, +Y hacia el fondo, +Z arriba. La base va de y=0 a y=-FONDO
con la cara de las teclas en z=0. La tapa es un vacío en la bisagra: rotation_euler.x = -radians(apertura), 0 = cerrada.
"""
from comun import *
import bmesh

ANCHO_TP, FONDO, GRUESO = 0.3366, 0.2327, 0.0135
PANT_W, PANT_H = 0.3099, 0.3099 * 9 / 16
PANT_C = 0.120                       # distancia de la bisagra al centro de la pantalla
U = 0.0186                           # paso de tecla
FILA = [-0.0268, -0.0425, -0.0611, -0.0797, -0.0983, -0.1169]
ZTECLA = 0.0024                      # cara de arriba de las teclas
TP_X = -0.75 * U                     # columna del TrackPoint (entre G y H)
FUENTE = "/System/Library/Fonts/Supplemental/Arial Bold.ttf"


def _fuente():
    return bpy.data.fonts.load(FUENTE, check_existing=True)


def texto(txt, alto, m=None, padre=None, loc=(0, 0, 0), rot=(0, 0, 0), nombre=None, centro=True, grosor=0.0, fuente=None):
    """Texto convertido a malla (en el plano XY, mira a +Z). Devuelve el objeto."""
    cu = bpy.data.curves.new("txt", "FONT")
    cu.body, cu.size = txt, alto
    cu.font = bpy.data.fonts.load(fuente, check_existing=True) if fuente else _fuente()
    cu.resolution_u = 3
    cu.extrude = grosor
    if centro:
        cu.align_x, cu.align_y = "CENTER", "CENTER"
    tmp = bpy.data.objects.new("txt", cu)
    bpy.context.scene.collection.objects.link(tmp)
    bpy.context.view_layer.update()
    me = bpy.data.meshes.new_from_object(tmp.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bpy.data.objects.remove(tmp)
    me.materials.clear()
    if m:
        me.materials.append(m)
    o = bpy.data.objects.new(nombre or f"txt_{txt[:8]}", me)
    bpy.context.scene.collection.objects.link(o)
    o.parent = padre
    o.location, o.rotation_euler = loc, rot
    return o


def _ancho(me):
    xs = [v.co.x for v in me.vertices]
    return min(xs), max(xs)


def logo(alto, m_letra, m_led, padre, loc, rot):
    """'ThinkPad' con el punto de la i aparte, en LED rojo. loc = centro del logotipo."""
    r = vacio("logo", loc, padre, rot)
    o = texto("Th\u0131nkPad", alto, m_letra, r, centro=False)
    a, b = _ancho(o.data)
    t1 = texto("Th\u0131", alto, None, None, centro=False)
    t2 = texto("\u0131", alto, None, None, centro=False)
    fin = _ancho(t1.data)[1]
    palo = _ancho(t2.data)
    xi = fin - (palo[1] - palo[0]) / 2
    bpy.data.objects.remove(t1); bpy.data.objects.remove(t2)
    cx = (a + b) / 2
    o.location = (-cx, -alto * 0.36, 0)
    d = alto * 0.17
    p = cilindro("led_i", d * 0.62, 0.0008, (xi - cx, -alto * 0.36 + alto * 0.655, 0.0002), m_led, r)
    return r, p


def cilindro(name, r, h, loc, m, padre=None, rot=(0, 0, 0), lados=16, r2=None, bisel=0.0):
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=lados, radius1=r, radius2=r if r2 is None else r2, depth=h)
    if bisel:
        bmesh.ops.bevel(bm, geom=[e for e in bm.edges if abs(e.verts[0].co.z - e.verts[1].co.z) < 1e-6], offset=bisel, segments=2, profile=0.6, affect="EDGES")
    bm.to_mesh(me); bm.free()
    if m:
        me.materials.append(m)
    me.shade_auto_smooth() if hasattr(me, "shade_auto_smooth") else None
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    o.parent = padre
    o.location, o.rotation_euler = loc, rot
    return o


def _contorno(x0, x1, y0, y1, r_abajo, r_arriba, n=4):
    """Rectángulo redondeado (y0 = lado del usuario, con más radio: la 'sonrisa' de las teclas ThinkPad)."""
    pts = []
    for cx, cy, r, a0 in [(x1 - r_abajo, y0 + r_abajo, r_abajo, -90), (x1 - r_arriba, y1 - r_arriba, r_arriba, 0),
                          (x0 + r_arriba, y1 - r_arriba, r_arriba, 90), (x0 + r_abajo, y0 + r_abajo, r_abajo, 180)]:
        for i in range(n + 1):
            a = math.radians(a0 + 90 * i / n)
            pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return pts


def _tecla_malla(rects, m_tecla, m_letra, letra=None, alto_letra=0.0052):
    """rects = [(x0, x1, y0, y1), ...] relativos al centro de la tecla."""
    bm = bmesh.new()
    for x0, x1, y0, y1 in rects:
        rb = min(0.0034, (y1 - y0) * 0.3)
        c0 = _contorno(x0, x1, y0, y1, rb, 0.0014)
        m = 0.0007
        c1 = _contorno(x0 + m, x1 - m, y0 + m, y1 - m, rb - m * 0.6, 0.0010)
        v0 = [bm.verts.new((x, y, 0.0002)) for x, y in c0]
        v1 = [bm.verts.new((x, y, ZTECLA - 0.0005)) for x, y in c0]
        v2 = [bm.verts.new((x, y, ZTECLA)) for x, y in c1]
        k = len(c0)
        for a, b in ((v0, v1), (v1, v2)):
            for i in range(k):
                bm.faces.new((a[i], a[(i + 1) % k], b[(i + 1) % k], b[i]))
        bm.faces.new(v2)
    me = bpy.data.meshes.new("tecla")
    bm.to_mesh(me); bm.free()
    me.materials.append(m_tecla)
    me.materials.append(m_letra)
    if letra:
        t = texto(letra, alto_letra * (0.72 if len(letra) > 1 else 1.0))
        x0, x1, y0, y1 = rects[0]
        a, b = _ancho(t.data)
        for v in t.data.vertices:      # letra arriba a la izquierda, como en el T480
            v.co.x += x0 + 0.0030 - a
            v.co.y += y1 - 0.0052 if (y1 - y0) > 0.012 else (y0 + y1) / 2
            v.co.z = ZTECLA + 0.00012
        bm = bmesh.new(); bm.from_mesh(me)
        n0 = len(bm.faces)
        bm.from_mesh(t.data)
        bm.faces.ensure_lookup_table()
        for f in bm.faces[n0:]:
            f.material_index = 1
        bm.to_mesh(me); bm.free()
        bpy.data.objects.remove(t)
    return me


def teclado(padre, m_tecla, m_letra):
    """Devuelve {nombre: (objeto, x, y)}: una tecla = un objeto, para que se hunda de verdad."""
    X0 = -7.5 * U
    h = 0.0024                           # hueco entre teclas (por ahí sale la luz)
    out = {}

    def pon(nom, a, b, fila, letra=None, y0=None, y1=None, extra=None):
        xa, xb = X0 + a * U + h / 2, X0 + b * U - h / 2
        ya = (FILA[fila] - U / 2 + h / 2) if y0 is None else y0
        yb = (FILA[fila] + U / 2 - h / 2) if y1 is None else y1
        cx, cy = (xa + xb) / 2, (ya + yb) / 2
        rects = [(xa - cx, xb - cx, ya - cy, yb - cy)]
        if extra:
            rects.append(tuple(v - (cx if i < 2 else cy) for i, v in enumerate(extra)))
        me = _tecla_malla(rects, m_tecla, m_letra, letra)
        o = bpy.data.objects.new("tecla_" + nom, me)
        bpy.context.scene.collection.objects.link(o)
        o.parent = padre
        o.location = (cx, cy, 0)
        out[nom] = (o, cx, cy)

    fs = ["Esc"] + [f"F{i}" for i in range(1, 13)] + ["Inicio", "Fin", "Ins", "Supr"]
    w = 15 / 17
    for i, k in enumerate(fs):
        pon(k, i * w, (i + 1) * w, 0, k, FILA[0] - 0.0048, FILA[0] + 0.0048)
    for i, k in enumerate("º1234567890'¡"):
        pon(k, i, i + 1, 1, k)
    pon("retroceso", 13, 15, 1, "\u2190")
    pon("tab", 0, 1.5, 2, "Tab")
    for i, k in enumerate("qwertyuiop`+"):
        pon(k, 1.5 + i, 2.5 + i, 2, k.upper())
    pon("mayus", 0, 1.75, 3, "Bloq")
    for i, k in enumerate("asdfghjklñ´ç"):
        pon(k, 1.75 + i, 2.75 + i, 3, k.upper())
    ya, yb = FILA[3] - U / 2 + h / 2, FILA[2] - U / 2 + h / 2
    pon("enter", 13.5, 15, 2, "Intro", extra=(X0 + 13.75 * U + h / 2, X0 + 15 * U - h / 2, ya, yb + 0.004))
    pon("shift", 0, 1.25, 4, "May\u00fas")
    for i, k in enumerate("<zxcvbnm,.-"):
        pon(k, 1.25 + i, 2.25 + i, 4, k.upper())
    pon("shiftd", 12.25, 15, 4, "May\u00fas")
    for i, k in enumerate(["Fn", "Ctrl", "Win", "Alt"]):
        pon(k, i, i + 1, 5, k)
    pon(" ", 4, 9, 5)
    for i, k in enumerate(["AltGr", "ImpPt", "Ctrl2"]):
        pon(k, 9 + i, 10 + i, 5, k.replace("2", ""))
    m = FILA[5]
    for i, (a, b) in enumerate([("RePag", "izq"), ("arriba", "abajo"), ("AvPag", "der")]):
        pon(a, 12 + i, 13 + i, 5, None, m + 0.0006, m + U / 2 - h / 2)
        pon(b, 12 + i, 13 + i, 5, None, m - U / 2 + h / 2, m - 0.0006)
    return out


def thinkpad(m_pantalla, padre=None):
    """Devuelve dict: raiz, tapa, teclas, mats (chasis, tecla, letra, retro, tp, led), pantalla, luz_pant, luz_led."""
    M = dict(
        chasis=mat("tp_chasis", "#1b1b1d", 0.55),
        marco=mat("tp_marco", "#111113", 0.62),
        tecla=mat("tp_tecla", "#17171a", 0.5),
        letra=mat("tp_letra", "#9a9a9a", 0.6, emit="#dfe9ff", fuerza=0.0),
        retro=mat("tp_retro", "#0a0a0a", 0.8, emit="#dbe7ff", fuerza=0.0),
        tp=mat("tp_trackpoint", "#c4101a", 0.85, emit="#ff1420", fuerza=0.0),
        rojo=mat("tp_raya", "#b30f18", 0.6, emit="#ff1420", fuerza=0.02),
        led=mat("tp_led", "#40060a", 0.4, emit="#ff1018", fuerza=6.0),
        metal=mat("tp_metal", "#8d9096", 0.38, metal=0.9),
        gris=mat("tp_logo", "#a9adb5", 0.45, metal=0.3),
        touch=mat("tp_touchpad", "#121214", 0.32),
        hueco=mat("tp_hueco", "#050506", 0.8),
    )
    R = vacio("TP", padre=padre)
    # --- base ---
    caja("tp_base", (ANCHO_TP, FONDO, GRUESO), (0, -FONDO / 2, -GRUESO / 2), M["chasis"], R, bisel=0.0022, seg=3)
    caja("tp_base_cola", (ANCHO_TP * 0.60, 0.012, GRUESO * 0.8), (0, 0.004, -GRUESO * 0.55), M["chasis"], R, bisel=0.002)
    # tapa trasera de la bisagra: cierra la rendija por la que se veía el edredón
    caja("tp_fondo", (ANCHO_TP - 0.004, 0.006, 0.021), (0, 0.0130, 0.0005), M["chasis"], R, bisel=0.002)
    # hueco del teclado: plano que brilla por debajo de las teclas
    plano("tp_retro", 15 * U + 0.002, 0.1055, (0, (FILA[0] + FILA[5]) / 2 - 0.0020, 0.00025), M["retro"], R)
    for s, (w_, d_, x_, y_) in enumerate([(15 * U + 0.007, 0.0024, 0, -0.0200), (15 * U + 0.007, 0.0024, 0, -0.1283),
                                          (0.0024, 0.108, 7.5 * U + 0.0023, -0.0742), (0.0024, 0.108, -7.5 * U - 0.0023, -0.0742)]):
        caja(f"tp_aro{s}", (w_, d_, 0.0016), (x_, y_, 0.0005), M["chasis"], R, bisel=0.0005)
    teclas = teclado(R, M["tecla"], M["letra"])
    # TrackPoint: cúpula roja con base
    cilindro("tp_tpbase", 0.0056, 0.0026, (TP_X, (FILA[3] + FILA[4]) / 2, 0.0013), M["hueco"], R)
    cilindro("tp_tp", 0.0047, 0.0030, (TP_X, (FILA[3] + FILA[4]) / 2, 0.0040), M["tp"], R, lados=20, r2=0.0040, bisel=0.0010)
    # tres botones y touchpad
    for x, w_, k in [(-0.0345, 0.040, 0), (0, 0.027, 1), (0.0345, 0.040, 2)]:
        caja(f"tp_boton{k}", (w_, 0.0140, 0.0026), (TP_X + x, -0.1385, 0.0006), M["tecla"], R, bisel=0.0011)
        if k != 1:
            caja(f"tp_raya{k}", (w_ - 0.006, 0.0014, 0.0006), (TP_X + x, -0.1332, 0.0018), M["rojo"], R)
        else:
            for j in range(3):
                cilindro(f"tp_punto{j}", 0.0007, 0.0005, (TP_X - 0.005 + j * 0.005, -0.1385, 0.0020), M["gris"], R, lados=8)
    caja("tp_touch_marco", (0.1035, 0.0625, 0.0010), (TP_X, -0.1785, 0.0001), M["hueco"], R, bisel=0.0004)
    caja("tp_touch", (0.1010, 0.0600, 0.0012), (TP_X, -0.1785, 0.0003), M["touch"], R, bisel=0.0005)
    caja("tp_huella", (0.0130, 0.0130, 0.0010), (0.0905, -0.1640, 0.0002), M["hueco"], R, bisel=0.0004)
    caja("tp_encendido", (0.0135, 0.0060, 0.0012), (0.1500, -0.0100, 0.0003), M["tecla"], R, bisel=0.0005)
    _, led_palma = logo(0.0135, M["gris"], M["led"], R, (0.1180, -0.2060, 0.0003), (0, 0, math.radians(20)))
    # puertos en los lados (se adivinan)
    for s in (-1, 1):
        for y_, d_ in ((-0.035, 0.010), (-0.060, 0.014), (-0.090, 0.016)):
            caja("tp_puerto", (0.0012, d_, 0.0045), (s * ANCHO_TP / 2, y_, -0.0062), M["hueco"], R)
    # --- bisagras cuadradas ---
    for s in (-1, 1):
        caja("tp_bis_base", (0.046, 0.0150, 0.0085), (s * 0.118, 0.0010, -0.0018), M["metal"], R, bisel=0.0012)
    # --- tapa ---
    L = vacio("TP_tapa", (0, 0, 0.0035), R)
    for s in (-1, 1):
        caja("tp_bis_tapa", (0.040, 0.0135, 0.0075), (s * 0.118, -0.0010, 0.0030), M["metal"], L, bisel=0.0012)
    GT = 0.0066
    caja("tp_tapa", (ANCHO_TP, FONDO - 0.006, GT), (0, -FONDO / 2 - 0.0030, GT / 2 + 0.0006), M["chasis"], L, bisel=0.0020, seg=3)
    zi = 0.0006                           # cara interior de la tapa
    yc = -PANT_C
    top, bot = -(FONDO - 0.0015), -0.0070
    ya, yb = yc - PANT_H / 2, yc + PANT_H / 2
    lat = (ANCHO_TP - PANT_W) / 2
    for n, sx, sy, cx, cy in [("arriba", ANCHO_TP - 0.002, ya - top, 0, (ya + top) / 2), ("abajo", ANCHO_TP - 0.002, bot - yb, 0, (bot + yb) / 2),
                              ("izq", lat - 0.001, PANT_H, -(PANT_W + lat) / 2 + 0.0005, yc), ("der", lat - 0.001, PANT_H, (PANT_W + lat) / 2 - 0.0005, yc)]:
        caja("tp_marco_" + n, (sx, sy, 0.0014), (cx, cy, zi - 0.0005), M["marco"], L, bisel=0.0004)
    pan = plano("tp_pantalla", PANT_W, PANT_H, (0, yc, zi - 0.0001), m_pantalla, L, rot=(math.pi, 0, 0))
    # cámara con tapita, y modelo en el marco
    caja("tp_cam", (0.020, 0.0045, 0.0010), (0, (ya + top) / 2, zi - 0.0010), M["hueco"], L, bisel=0.0004)
    cilindro("tp_cam_ojo", 0.0014, 0.0006, (-0.004, (ya + top) / 2, zi - 0.0016), M["touch"], L)
    texto("T480", 0.0052, M["gris"], L, (0.146, (ya + top) / 2, zi - 0.00135), (math.pi, 0, 0), "tp_t480")
    _, led_marco = logo(0.0085, M["gris"], M["led"], L, (0.128, (bot + yb) / 2 + 0.002, zi - 0.00135), (math.pi, 0, 0))      # a la derecha: a la izquierda va la etiqueta
    # logotipo de la tapa: se lee desde el lado del usuario con el portátil cerrado
    _, led_tapa = logo(0.0215, M["gris"], M["led"], L, (0.1000, -0.1960, GT + 0.0009), (0, 0, math.radians(18)))
    luz_led = luz("L_led", "POINT", (0.086, -0.194, GT + 0.012), 0.004, "#ff1420", padre=L, shadow_soft_size=0.004, sombra=False)
    luz_pant = luz("L_pant", "AREA", (0, yc, zi - 0.006), 0.0, "#cfe0ff", padre=L, shape="RECTANGLE", size=PANT_W * 0.95, size_y=PANT_H * 0.95)
    return dict(raiz=R, tapa=L, teclas=teclas, mats=M, pantalla=pan, luz_pant=luz_pant, luz_led=luz_led)
