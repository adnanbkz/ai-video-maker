"""La oficina actual del Simulador de Sysadmin: tu mesa en primera persona y 15 mesas más, cristal, ventanal y ascensor.

SOLO el sitio: aquí no hay ningún momento de ningún reel. Capítulos previstos: 02 (viernes 17:58), 06 (martes 11:00) y 07 (mayo de 2017).
Para usarla: comun.py, piezas.py, thinkpad.py y este archivo en la carpeta del reel, y en su escena.py `from oficina_actual import *`.
Todo lo que cambia entra por fuera, casi siempre como función de t (segundos absolutos del reel).

SITIO (metros; tú miras a +Y; ventanal en -X y al fondo a la izquierda, ascensor y sala de cristal en +X)
  OJO           tus ojos sentado (z 1,35)        OJO_PIE   de pie, con la silla apartada (z 1,68)
  P_C P_N P_U   centro, normal hacia ti y arriba de la pantalla de tu ThinkPad (PANT_W × PANT_H)       ← la protagonista
  M_TEC         espacio del teclado del ThinkPad (z=0 es la base de las teclas; las teclas, en R["tp"]["teclas"])
  MO_C MO_N     centro y normal del monitor grande de tu derecha (MO_W × MO_H)
  MV_C MV_N     centro y normal de la pantalla de tu móvil en su soporte (MV_W × MV_H)
  MU_C          centro de la pantalla grande de pared (MU_W × MU_H, mira a -Y)       RELOJ   centro del reloj       DIAS   contador de días
  SITIOS        las 15 mesas de los demás: (columna, fila) → (x, y). Columnas 0 y 1 = tu bloque; 2 y 3 = el de la ventana

CONSTRUIR
  M = materiales()                                              M["tira"] = pantallas de los demás (8 estados en fila)
  sala(M, m_muro=None, hora=fn, dias=[(t, "12")])               → dict con ascensor, sala de cristal… · hora(t) = segundos desde medianoche
  tu_sitio(M, m_pant, m_monitor=None, m_movil=None)             → dict: tp (el de thinkpad.py), movil, silla, mochila, taza…
  puestos(M, fuera=(), chaquetas=None)                          → {(c, f): dict(pos, pant=[…], silla)}      fuera = mesas que no quieres montar · chaquetas = {(c, f): (color1, color2)}
  estado(o, [(t, n), …])                                        cambia una pantalla: 0 código · 1 hoja de cálculo · 2 correo · 3 gráficas ·
                                                                4 bloqueada · 5 apagada · 6 alerta roja · 7 bien, en verde
                                                                Si existe PANT/tira.png (8 dibujos 16:9 en fila) manda esa en vez de la de relleno
  companeros(M, puestos, gente, desde, hasta)                   gente = [dict(sitio=(c, f), hace=[(t, "teclear"), (t, "girarse", punto), (t, "irse")])]
      acciones: teclear · leer · movil · hablar · girarse · levantarse · manos_cabeza · celebrar · irse.  Cara: normal · sonrisa · susto
      devuelve una lista de dict; "llega" = segundo en que entra en el ascensor (None si no se va)
      el que hace "irse" anda por el pasillo hasta el ascensor (V_ANDA) con mochila=True si la lleva, y su chaqueta no se queda en la silla
  abre_ascensor(R, [(abre, cierra), …])

LUZ       luces(M, estado="viernes_tarde" | "manana" | fn(t) → 0..1 (0 tarde, 1 mañana), alarma=fn(t, zona) → 0..1, color_alarma="#FF2A1A", aire=1)
          zonas 0..3 = de tu fila al fondo.  Se mezcla con cualquiera de las dos: alarma=lambda t, z: ss(3 + .3 * z, 3.2 + .3 * z, t)
          luz_pantalla(R, energia=fn, color=fn): lo que tiñe tu ThinkPad manos y teclas
CÁMARA    cam_mundo(ojo, mirada) · cam_pantalla(ancho_px, cx, cy, el) · cam_monitor(ancho_px, cx, cy) · cam_punto(p, d, el, az, cx, cy)
          asiento(yaw, pitch) y de_pie(yaw, pitch) = la cabeza girada; y pose_teclado(lado, t, R, atras) = tus manos en reposo sobre las teclas
          atras = .026 escribiendo · .062 apartadas, con las teclas a la vista.  Para teclear de verdad: teclea() de guardia-3am/dormitorio.py
REVISAR   REVISA=0,2,5 blender -b --factory-startup -P prueba_oficina.py    choques, cosas flotando y caras pegadas (revisa_oficina.py)
"""
import comun
# piezas.py nombra los momentos de sasser-2004: si el tiempos.json de este reel no los tiene, se dan por no llegados nunca
for _k in ("m_cmd", "m_cd", "m_bandeja", "m_limpia", "m_anda", "m_noche", "m_ultimo", "apaga"):
    comun.T.setdefault(_k, 1e6)
from piezas import *
import numpy as np
import thinkpad as TPAD
from thinkpad import PANT_W, PANT_H, PANT_C, ZTECLA

FOCAL = 960 / math.tan(G(31))                              # px sobre 1080×1920 con fov vertical de 62
COLS = [0.0, -1.8, -4.7, -6.5]
FILAS = [0.0, 2.4, 4.8, 7.2]
SITIOS = {(c, f): (COLS[c], FILAS[f]) for c in range(4) for f in range(4) if (c, f) != (0, 0)}
XD, XI, YF, YC, ALTO = 4.9, -8.3, 10.2, -2.4, 3.2          # pared derecha, ventanal, fondo, detrás de ti; techo
MESA = 0.74
OJO, OJO_PIE = V3((0, -.02, 1.35)), V3((.02, -.10, 1.68))

APERTURA = 111.0
BISAGRA = V3((0, .665, MESA + .0178))
M_TEC = Matrix.Translation(BISAGRA)
_tap = M_TEC @ Matrix.Translation((0, 0, .0035)) @ Matrix.Rotation(-G(APERTURA), 4, "X")
P_C = _tap @ V3((0, -PANT_C, .0005))
P_U, P_N, P_R = (_tap.to_3x3() @ V3((0, -1, 0))).normalized(), (_tap.to_3x3() @ V3((0, 0, -1))).normalized(), V3((1, 0, 0))

MO_W, MO_H, MO_GIRO, MO_INCL = .597, .336, -27.0, 5.0      # 27 pulgadas, girado hacia ti
MO_C = V3((.560, .800, 1.125))
MO_M = Matrix.Translation(MO_C) @ Matrix.Rotation(G(MO_GIRO), 4, "Z") @ Matrix.Rotation(G(-MO_INCL), 4, "X")
MO_N = (MO_M.to_3x3() @ V3((0, -1, 0))).normalized()

MV_W, MV_H = .0700, .1500                                  # móvil en su soporte, delante del monitor
MV_M = Matrix.Translation((.290, .560, MESA + .101)) @ Matrix.Rotation(G(-22), 4, "Z") @ Matrix.Rotation(G(-24), 4, "X")
MV_C, MV_N = MV_M.translation.copy(), (MV_M.to_3x3() @ V3((0, -1, 0))).normalized()

MU_W, MU_H, MU_C = 3.20, 1.80, V3((1.42, YF - .105, 1.98))
RELOJ = V3((1.20, 3.548, 2.12))
ASC_Y, ASC_W, ASC_H = 1.90, 1.10, 2.15                     # ascensor: centro, ancho y alto del hueco, en la pared derecha
SX0, SX1, SY0, SY1 = 2.55, XD, 4.20, 8.20                  # sala de cristal
DIAS = V3((XD, 3.36, 1.62))                                # contador de "días sin incidentes", mira a -X
VX = -3.30                                                 # hasta aquí llega el ventanal del fondo
SOL_AZ, SOL_EL = 147.0, 9.5                                # de dónde viene el sol de la tarde (grados; 180 = -X, 90 = +Y)
R_CIUDAD, TH0, TH1, ZC0, ZC1 = 45.0, 68.0, 215.0, -14.0, 30.0
PINTA_AZ, PINTA_EL = 115.5, 2.3                            # dónde se VE el sol pintado de la tarde: en el ventanal del fondo, sobre los tejados (la luz sigue entrando de lado, por SOL_AZ)


# ---------------------------------------------------------------- materiales
def materiales():
    M = {}
    D = [("roble", "#A97C4F", .50), ("roble2", "#85603D", .55), ("cajon", "#3B4452", .6), ("cajon2", "#465060", .55), ("tapete", "#23272E", .95), ("acero", "#D9DBDC", .42), ("grafito", "#2A2D33", .5), ("negro", "#121316", .5), ("negro2", "#1C1E23", .6), ("goma", "#0C0D0F", .85),
         ("moq1", "#343A43", 1.0), ("moq2", "#3B424C", 1.0), ("moq3", "#2E343C", 1.0), ("suelo", "#77736C", .34), ("pared", "#D8D2C5", .92), ("petroleo", "#1D4A50", .85), ("petroleo2", "#163A40", .85),
         ("techo", "#1B1E23", .95), ("viga", "#23272D", .9), ("tubo", "#3A3F47", .55), ("marco", "#25282D", .5), ("silla", "#23262C", .85), ("silla2", "#31353D", .8), ("blanco", "#EFEDE6", .6),
         ("gris", "#8B9097", .55), ("gris2", "#5A6068", .6), ("fieltro1", "#2F6B6A", .95), ("fieltro2", "#C08A35", .95), ("fieltro3", "#5C6675", .95), ("rojo", "#C23A2B", .55), ("azul", "#2F62B8", .55),
         ("verde", "#3C8C57", .6), ("mostaza", "#E0A32E", .6), ("coral", "#E2725B", .65), ("postit", "#F5DC4E", .8), ("postit2", "#F58FB4", .8), ("postit3", "#7FD0E8", .8), ("papel", "#F2F0E8", .85),
         ("carton", "#B0875A", .9), ("cafe", "#331C10", .3), ("hoja", "#2F7142", .7), ("hoja2", "#4C9455", .7), ("maceta", "#C9C3B6", .7), ("maceta2", "#C06A45", .8), ("tierra", "#2B1E16", 1.0),
         ("pato", "#F7C325", .4), ("pico", "#F07A1E", .5), ("moch", "#2B4A6E", .85), ("moch2", "#1E3550", .85), ("moch3", "#D98B3A", .7), ("chaq", "#5C6B4A", .92), ("chaq2", "#46533A", .92), ("persiana", "#CFC9BB", .8)]
    for n, c, r in D:
        M[n] = mat("of_" + n, c, r)
    M["inox"] = mat("of_inox", "#B9BDC2", .32, metal=.85)
    M["puerta"] = mat("of_puerta", "#8F959C", .62, metal=.35)
    M["inox2"] = mat("of_inox2", "#8D9299", .38, metal=.8)
    M["taza"] = mat("of_taza", "#E9E4D8", .35)
    M["piel"], M["camisa"] = mat("piel", PIEL, .72), mat("camisa", "#4A6284", .95)
    M["led"] = mat("of_led", "#0A2A10", .4, emit="#46FF6A", fuerza=5)
    M["led_a"] = mat("of_led_a", "#2A1804", .4, emit="#FFA53A", fuerza=5)
    M["lampara"] = [mat(f"of_lamp{i}", "#FFFFFF", .5, emit="#FFF2DE", fuerza=5) for i in range(4)]
    M["lamp_sala"] = mat("of_lamp_sala", "#FFFFFF", .5, emit="#FFF2DE", fuerza=4)
    M["pasillo"] = mat("of_pasillo", "#C9B48E", .9, emit="#FFD9A0", fuerza=.4)
    M["cabina"] = mat("of_cabina", "#D8D4CA", .6, emit="#FFE6C2", fuerza=.28)
    M["salida"] = mat("of_salida", "#0B5A2E", .5, emit="#1FC46A", fuerza=1.1)
    M["salida_t"] = mat("of_salida_t", "#FFFFFF", .5, emit="#FFFFFF", fuerza=1.6)
    M["neon"] = mat("of_neon", "#FFFFFF", .4, emit="#FFC98A", fuerza=2.2)
    M["cristal"] = _vidrio("of_cristal", (.80, .90, .92), .07)
    M["vinilo"] = _vidrio("of_vinilo", (.86, .90, .90), .55, rough=.6)
    M["ciudad"] = _mat_ciudad()
    M["tira"] = mat_tira()
    return M


def _vidrio(n, col, alfa, rough=.05):
    """cristal barato: transparente con un poco de color y brillo, sin refracción"""
    m = bpy.data.materials.new(n)
    m.surface_render_method = "BLENDED"
    m.use_transparency_overlap = False
    b = bsdf(m)
    b.inputs["Base Color"].default_value, b.inputs["Alpha"].default_value = (*col, 1), alfa
    b.inputs["Roughness"].default_value = rough
    return m


# ---------------------------------------------------------------- dibujos de relleno (sin archivos: rectángulos con numpy)
def _lin(h):
    return np.array(srgb(h), dtype=np.float32)


class Lienzo:
    """rectángulos sobre una imagen lineal; (0, 0) arriba a la izquierda, medidas de 0 a 1"""

    def __init__(s, w, h, fondo="#000000"):
        s.w, s.h = w, h
        s.a = np.ones((h, w, 3), np.float32) * _lin(fondo)

    def r(s, x, y, w, h, c, k=1.0):
        x0, x1, y0, y1 = round(x * s.w), max(round(x * s.w) + 1, round((x + w) * s.w)), round(y * s.h), max(round(y * s.h) + 1, round((y + h) * s.h))
        c = _lin(c) if isinstance(c, str) else c
        s.a[max(0, y0):max(0, y1), max(0, x0):max(0, x1)] = s.a[max(0, y0):max(0, y1), max(0, x0):max(0, x1)] * (1 - k) + c * k

    def linea(s, pts, c, g=.008):
        c = _lin(c)
        for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
            n = max(2, int(abs(x1 - x0) * s.w))
            for i in range(n):
                k = i / n
                a = abs(y1 - y0) * s.h / n / 2 + g * s.h / 2
                y = (y0 + (y1 - y0) * k) * s.h
                xx = int((x0 + (x1 - x0) * k) * s.w)
                if 0 <= xx < s.w:
                    s.a[max(0, int(y - a)):int(y + a) + 1, xx:xx + 2] = c

    def disco(s, x, y, r, c, r0=0.0, a0=-7, a1=7):
        yy, xx = np.mgrid[0:s.h, 0:s.w]
        dx, dy = xx / s.h - x * s.w / s.h, yy / s.h - y
        d, a = np.hypot(dx, dy), np.arctan2(dx, -dy)
        s.a[(d < r) & (d >= r0) & (a >= a0) & (a <= a1)] = _lin(c)


def _imagen(n, a, lineal=False):
    """matriz (alto, ancho, 3) lineal → imagen de Blender"""
    h, w, _ = a.shape
    im = bpy.data.images.new(n, w, h, alpha=False, float_buffer=True)
    px = np.ones((h, w, 4), np.float32)
    px[:, :, :3] = a[::-1]
    im.pixels.foreach_set(px.ravel())
    im.update()
    im.pack()
    return im


def _texto_falso(L, x, y, w, n, c, rnd, alto=.012, paso=.034, k=1.0):
    for i in range(n):
        L.r(x, y + i * paso, w * rnd.uniform(.45, 1), alto, c, k)


def _dib_estado(e):
    L, rnd = Lienzo(640, 360, "#10131A"), random.Random(40 + e)
    if e == 0:                                                 # editor de código
        L.r(0, 0, 1, .05, "#1D222C"); L.r(0, .05, .17, .95, "#151A22"); L.r(0, .95, 1, .05, "#2B6CB8")
        for i in range(14):
            L.r(.02 + .015 * (i % 3), .09 + i * .045, rnd.uniform(.05, .11), .014, "#5C6675")
        x0 = 0
        for i in range(23):
            x0 = max(0, min(5, x0 + rnd.choice((-1, 0, 0, 1))))
            x = .22 + x0 * .025
            L.r(.185, .085 + i * .037, .014, .010, "#3A4352")
            for _ in range(rnd.choice((0, 1, 2, 3, 3, 4))):
                w = rnd.uniform(.03, .13)
                L.r(x, .083 + i * .037, w, .016, rnd.choice(["#C792EA", "#82AAFF", "#C3E88D", "#F78C6C", "#A6ACCD", "#A6ACCD", "#89DDFF"]))
                x += w + .012
                if x > .72: break
        L.r(.86, .06, .13, .5, "#171C25")
    elif e == 1:                                               # hoja de cálculo
        L.r(0, 0, 1, 1, "#F4F5F3"); L.r(0, 0, 1, .06, "#1F7A48"); L.r(0, .06, 1, .07, "#E4E7E4")
        for i in range(12): L.r(.03 + i * .082, .13, .0025, .87, "#C9CEC9")
        for j in range(22): L.r(0, .13 + j * .040, 1, .0035, "#C9CEC9")
        for j in range(20):
            for i in range(11):
                if rnd.random() < .62: L.r(.045 + i * .082, .145 + j * .040, rnd.uniform(.02, .05), .014, "#4E565C")
        L.r(.44, .17, .076, .72, "#F6C945", .5); L.r(.60, .45, .34, .40, "#FFFFFF")
        for i in range(6): L.r(.63 + i * .05, .82 - (.08 + .045 * i), .032, .08 + .045 * i, "#2F80C8")
    elif e == 2:                                               # correo y chat
        L.r(0, 0, 1, 1, "#EEF1F5"); L.r(0, 0, .06, 1, "#3B3F73"); L.r(.06, 0, .30, 1, "#FFFFFF")
        for i in range(5): L.r(.018, .06 + i * .10, .024, .042, "#8B90CC")
        for i in range(9):
            y = .04 + i * .105
            if i == 2: L.r(.06, y - .02, .30, .10, "#DDE4FB")
            L.r(.075, y, .032, .056, rnd.choice(["#E2725B", "#3C8C57", "#E0A32E", "#2F62B8", "#8E6BB8"]))
            L.r(.12, y + .004, rnd.uniform(.09, .19), .016, "#3A4148"); L.r(.12, y + .034, rnd.uniform(.12, .22), .012, "#A5ACB5")
        _texto_falso(L, .41, .10, .45, 5, "#5B636D", rnd)
        L.r(.41, .33, .36, .12, "#FFFFFF"); L.r(.59, .50, .36, .09, "#C9D4FA"); L.r(.41, .64, .42, .17, "#FFFFFF"); L.r(.41, .88, .54, .06, "#FFFFFF")
        _texto_falso(L, .43, .36, .30, 2, "#7A828C", rnd); _texto_falso(L, .43, .67, .36, 3, "#7A828C", rnd)
    elif e == 3:                                               # panel de gráficas
        L.r(0, 0, 1, .07, "#1A2030")
        for i in range(4):
            L.r(.02 + i * .245, .10, .225, .17, "#1A2130"); L.r(.035 + i * .245, .125, .07, .014, "#66728A"); L.r(.035 + i * .245, .165, .11, .06, ["#4ADE80", "#60A5FA", "#FBBF24", "#E879F9"][i])
        L.r(.02, .31, .60, .64, "#1A2130"); L.r(.64, .31, .34, .30, "#1A2130"); L.r(.64, .65, .34, .30, "#1A2130")
        for j in range(5): L.r(.04, .40 + j * .11, .56, .003, "#2A3346")
        for c, b, s in (("#60A5FA", .70, 3), ("#4ADE80", .82, 5)):
            r2 = random.Random(s); L.linea([(.04 + i * .02, b - .05 * math.sin(i * .5 + s) - r2.uniform(0, .10)) for i in range(29)], c, .010)
        for i in range(12):
            q = rnd.uniform(.05, .22)
            L.r(.66 + i * .025, .58 - q, .016, q, "#A78BFA")
        L.disco(.75, .80, .11, "#FBBF24", .07); L.disco(.75, .80, .11, "#4ADE80", .07, -3.2, 1.4)
        _texto_falso(L, .84, .73, .11, 5, "#66728A", rnd)
    elif e == 4:                                               # bloqueada: fondo liso con la hora
        g = np.linspace(0, 1, 360, dtype=np.float32)[:, None, None]
        L.a[:] = _lin("#23436B") * (1 - g) + _lin("#D9825C") * g * .8
        yy, xx = np.mgrid[0:360, 0:640]
        for a, b, c, h in ((.62, 60, "#3B4B6B", 90), (.74, 47, "#2B3850", 60), (.86, 80, "#1C2638", 40)):
            L.a[yy > a * 360 - h * np.abs(np.sin(xx / b)) * .8] = _lin(c)
        for x in (.40, .445, .515, .56): L.r(x, .24, .032, .10, "#FFFFFF")
        L.r(.488, .262, .010, .018, "#FFFFFF"); L.r(.488, .30, .010, .018, "#FFFFFF"); L.r(.42, .38, .16, .014, "#FFFFFF", .7)
    elif e == 5:
        L.a[:] = _lin("#020203")
    elif e == 6:                                               # alerta
        L.a[:] = _lin("#7E0A0A")
        L.r(.10, .12, .80, .76, "#C81414"); L.r(.10, .12, .80, .13, "#FFFFFF"); L.r(.13, .165, .30, .04, "#C81414")
        for i in range(60): L.r(.27 - i * .0022, .34 + i * .0055, .0044 * i + .004, .006, "#FFD23C")
        L.r(.264, .44, .014, .13, "#7E0A0A"); L.r(.264, .60, .014, .03, "#7E0A0A")
        L.r(.48, .36, .36, .07, "#FFFFFF"); L.r(.48, .47, .30, .035, "#FFC9C0"); L.r(.48, .53, .34, .035, "#FFC9C0"); L.r(.48, .64, .20, .11, "#FFFFFF")
    else:                                                      # todo bien
        L.a[:] = _lin("#0C3B26"); L.disco(.5, .43, .23, "#34D27B")
        L.linea([(.43, .44), (.48, .52), (.575, .35)], "#FFFFFF", .05); L.r(.36, .75, .28, .05, "#BFF3D6")
    return L.a


def _mat_imagen(n, im, f, brillo=.25):
    m = bpy.data.materials.new(n)
    nt, b = m.node_tree, bsdf(m)
    x = nt.nodes.new("ShaderNodeTexImage")
    x.image, x.extension = im, "EXTEND"
    nt.links.new(x.outputs[0], b.inputs["Emission Color"])
    b.inputs["Base Color"].default_value, b.inputs["Roughness"].default_value, b.inputs["Emission Strength"].default_value = (.004, .004, .005, 1), brillo, f
    return m


def mat_relleno(n, e, f=1.2):
    """una pantalla de relleno con el dibujo del estado e, para lo que aún no tenga la suya"""
    return _mat_imagen(n, _imagen("im_" + n, _dib_estado(e)), f)


def mat_tira(f=1.25):
    """los 8 estados de las pantallas de los demás, en fila; cada objeto elige el suyo con su propiedad 'estado'"""
    m = bpy.data.materials.new("tira")
    nt, b, N = m.node_tree, bsdf(m), m.node_tree.nodes.new
    uv, se, at, su, di, co, tx, r = N("ShaderNodeUVMap"), N("ShaderNodeSeparateXYZ"), N("ShaderNodeAttribute"), N("ShaderNodeMath"), N("ShaderNodeMath"), N("ShaderNodeCombineXYZ"), N("ShaderNodeTexImage"), N("ShaderNodeMapRange")
    uv.uv_map = "UVMap"
    at.attribute_type, at.attribute_name = "OBJECT", "estado"
    su.operation, di.operation = "ADD", "DIVIDE"
    di.inputs[1].default_value = 8
    r.inputs["To Min"].default_value, r.inputs["To Max"].default_value = .004, .996      # que no asome el dibujo de al lado
    p = os.path.join(PANT, "tira.png")
    tx.image = bpy.data.images.load(p) if os.path.exists(p) else _imagen("im_tira", np.concatenate([_dib_estado(e) for e in range(8)], 1))
    tx.interpolation, tx.extension = "Linear", "EXTEND"
    L = nt.links.new
    L(uv.outputs[0], se.inputs[0]); L(se.outputs[0], r.inputs["Value"]); L(r.outputs[0], su.inputs[0]); L(at.outputs["Fac"], su.inputs[1]); L(su.outputs[0], di.inputs[0])
    L(di.outputs[0], co.inputs[0]); L(se.outputs[1], co.inputs[1]); L(co.outputs[0], tx.inputs[0]); L(tx.outputs[0], b.inputs["Emission Color"])
    b.inputs["Base Color"].default_value = (.004, .004, .005, 1)
    b.inputs["Roughness"].default_value, b.inputs["Emission Strength"].default_value = .25, f
    return m


def estado(o, claves):
    """claves = [(segundo, estado 0..7)] para una pantalla (o varias)"""
    for x in (o if isinstance(o, (list, tuple)) else [o]):
        x["estado"] = float(claves[0][1])
        if len(claves) > 1:
            d = {}
            for t, e in claves:
                d[round(t * FPS)] = e
            escalones(x, '["estado"]', [(f / FPS, e) for f, e in sorted(d.items())])


# ---------------------------------------------------------------- la ciudad, ya desenfocada (dos horas del día)
def _disco(a, r):
    """desenfoque de objetivo (disco de radio r), por FFT"""
    H_, W_ = a.shape[:2]
    n = int(math.ceil(r))
    gy, gx = np.mgrid[-n:n + 1, -n:n + 1]
    d = np.clip(r + .5 - np.hypot(gx, gy), 0, 1).astype(np.float32); d /= d.sum()
    b = np.pad(a, ((n, n), (n, n), (0, 0)), mode="edge")           # que un borde no se mezcle con el contrario
    ker = np.zeros(b.shape[:2], np.float32); ker[:2 * n + 1, :2 * n + 1] = d
    K = np.fft.rfft2(np.roll(ker, (-n, -n), (0, 1)))
    b = np.stack([np.fft.irfft2(np.fft.rfft2(b[:, :, i]) * K, b.shape[:2]) for i in range(3)], 2)
    return b[n:n + H_, n:n + W_].clip(0).astype(np.float32)


def _tarde(th0, th1, z0, z1, W_, H_, r):
    """el atardecer del viernes: mismos colores, nubes de bloques y tejados que atardecer() de carlos.py. Todo en metros sobre el cilindro de
    la ciudad: el mismo dibujo a cualquier resolución, así el parche fino del ventanal del fondo encaja con el resto sin que se note"""
    K_ = R_CIUDAD * math.pi / 180                                   # metros por grado
    s0 = -K_ * th1                                                  # la s crece hacia la derecha
    mx, mz = W_ / (K_ * (th1 - th0)), H_ / (z1 - z0)
    S = (np.arange(W_, dtype=np.float32) + .5) / mx + s0
    Z = z1 - (np.arange(H_, dtype=np.float32) + .5) / mz
    ix, iz = (lambda s: int(round((s - s0) * mx))), (lambda z: int(round((z1 - z) * mz)))
    cl = [(-14, "#FFC070"), (.6, "#FFB25E"), (2.6, "#FFA04E"), (4.3, "#FF8246"), (6.2, "#EC6A62"), (8.4, "#C9607E"), (12, "#8A5A8C"), (19, "#574582"), (30, "#2F3272")]
    a = np.stack([np.interp(Z, [c[0] for c in cl], [srgb(c[1])[k] for c in cl]) for k in range(3)], 1).astype(np.float32)
    a = np.repeat(a[:, None, :], W_, 1)
    ss_, sz = -K_ * PINTA_AZ, OJO.z + R_CIUDAD * math.tan(G(PINTA_EL))
    d = np.hypot(S[None, :] - ss_, (Z[:, None] - sz) * 1.15)[:, :, None].astype(np.float32)
    rnd = random.Random(21)
    def rect(s_, z_, w, h, f):
        x0, x1, y0, y1 = max(0, ix(s_ - w)), min(W_, ix(s_ + w)), max(0, iz(z_ + h)), min(H_, iz(z_ - h))
        if x1 > x0 and y1 > y0: a[y0:y1, x0:x1] = f(a[y0:y1, x0:x1], ((z_ - Z[y0:y1]) / h * .5 + .5).clip(0, 1)[:, None, None])
    for _ in range(120):                                            # nubes: racimos de rectángulos con el canto de abajo encendido
        cx, cz, q = rnd.uniform(-K_ * 217, -K_ * 66), 2.6 + 17 * rnd.random() ** 1.5, rnd.uniform(.32, .85)
        for _ in range(rnd.randint(4, 8)):
            rect(cx + rnd.uniform(-3.4, 3.4) * q, cz + rnd.uniform(-.5, .5) * q, rnd.uniform(1.0, 3.0) * q, rnd.uniform(.20, .50) * q,
                 lambda b, k: b * .30 + .70 * (_lin("#B4577E") * (1 - k) + _lin("#FFC98A") * k * 1.25))
    a += .9 * _lin("#FFB66A") * np.exp(-d / 1.5) + .42 * _lin("#FF8A4A") * np.exp(-d / 5.0)
    a[d[:, :, 0] < .62] = _lin("#FFE2A8") * 9
    for n, (c1, c2, wa, wb, ha, hb, hs, p) in enumerate((("#C9705E", "#B5627A", 1.6, 3.6, 1.4, 4.4, 1.3, 0), ("#7A4A66", "#5E3E66", 1.8, 4.2, .1, 2.9, .6, .07), ("#33254A", "#2A2146", 2.8, 6.0, -6.0, 1.0, -.7, .15))):
        q, s_ = random.Random(5 + n), -K_ * 217
        while s_ < -K_ * 66:
            w, h, u, az = q.uniform(wa, wb), q.uniform(ha, hb), q.random(), q.random()
            if s_ - 1.0 < ss_ < s_ + w + 1.0: h = min(h, hs)        # hueco para que se vea el sol
            c = _lin(c1) * (1 - u) + _lin(c2) * u
            x0, x1 = max(0, ix(s_)), min(W_, ix(s_ + w))
            if x1 > x0: a[max(0, iz(h)):, x0:x1] = c
            if az < .5:                                             # caseta en la azotea
                rect(s_ + w * (.2 + az * .8), h + .22, w * .12, .24, lambda b, k: c)
            for i in range(1, int(w / .62)):
                for j in range(1, int((h + 7) / .74)):
                    if q.random() < p:
                        rect(s_ + i * .62, h - j * .74, .15, .19, lambda b, k, l=_lin(q.choice(("#FFD28A", "#FFC06A", "#FFE9C0"))) * q.uniform(1.2, 2.2): l)
            s_ += w + q.uniform(0, .35)
    a += .42 * _lin("#FF9448") * np.exp(-d / 1.9)                   # la luz se come los edificios cerca del sol
    return _disco(a, r)


def _ciudad(tarde):
    W_, H_ = 2400, 900
    rnd = random.Random(12)
    zpx = lambda z: (1 - (z - ZC0) / (ZC1 - ZC0)) * H_
    xpx = lambda th: (TH1 - th) / (TH1 - TH0) * W_
    yy, xx = np.mgrid[0:H_, 0:W_].astype(np.float32)
    v = np.clip((zpx(0) - yy) / zpx(0), 0, 1)[:, :, None]       # 0 horizonte, 1 arriba
    sx, sy = xpx(SOL_AZ), zpx(OJO.z + R_CIUDAD * math.tan(G(SOL_EL)))
    ds = np.hypot((xx - sx), (yy - sy) * 1.25)[:, :, None]
    def rampa(cl):
        return np.stack([np.interp(v[:, :, 0], [c[0] for c in cl], [srgb(c[1])[k] for c in cl]) for k in range(3)], 2).astype(np.float32)
    if tarde:
        a = rampa([(0, "#FFA23E"), (.16, "#FF7F2C"), (.36, "#E2573C"), (.65, "#8E4170"), (1, "#2F3272")])
        b = rampa([(0, "#FF9232"), (.14, "#FA7228"), (.30, "#D94E3E"), (.55, "#8E4170"), (1, "#2C3070")])
        k = np.exp(-(np.abs(xx - sx)[:, :, None] / 620) ** 1.6)
        a = a * k + b * (1 - k)
        for _ in range(26):                                      # nubes en franjas, encendidas por debajo
            x, y, w, h = rnd.uniform(0, W_), zpx(rnd.uniform(7, 24)), rnd.uniform(90, 380), rnd.uniform(4, 11)
            z = (np.abs(xx - x) < w * (1 - ((yy - y) / h) ** 2).clip(0)) & (np.abs(yy - y) < h)
            a[z] = a[z] * .45 + _lin("#FF9C72") * .55
        a += 1.3 * _lin("#FFB66A") * np.exp(-ds / 150) + .45 * _lin("#FF8A4A") * np.exp(-ds / 480)
        a[ds[:, :, 0] < 23] = _lin("#FFE2A8") * 16
        capas = [("#CF6A2C", "#B95A2E", .0), ("#7C3C3A", "#68333E", .05), ("#38243A", "#281C34", .15)]
        luces_ = [(1.0, .56, .22), (1.0, .72, .38), (.80, .86, 1.0)]
    else:
        a = rampa([(0, "#E9F3FA"), (.25, "#BFDDF4"), (.6, "#86B9E8"), (1, "#5A97D6")])
        for _ in range(16):
            x, y = rnd.uniform(0, W_), zpx(rnd.uniform(9, 26))
            for _ in range(7):
                p, q, r = x + rnd.uniform(-90, 90), y + rnd.uniform(-12, 8), rnd.uniform(14, 40)
                a[((xx - p) ** 2 + ((yy - q) * 1.5) ** 2) < r * r] = _lin("#F7FAFD")
        capas = [("#C3D5E4", "#B7CBDD", .0), ("#A5B8C9", "#BBB6AE", .30), ("#D8C3A5", "#B9826A", .42)]
        luces_ = [tuple(_lin(c)) for c in ("#5F7F9C", "#7896AE", "#E6F0F6")]
    for n, (c1, c2, p) in enumerate(capas):
        th, r = TH1 + 1, random.Random(5 + n)
        while th > TH0 - 5:
            w = r.uniform(*((2.0, 4.2), (3.0, 6.2), (4.6, 9.0))[n])
            h = r.uniform(*((4.0, 9.5), (.5, 8.0), (-6.0, 5.0))[n])
            if tarde and th - w - 3 < SOL_AZ < th + 3:             # hueco para el sol
                h = min(h, (3.4, 1.5, -4.0)[n])
            x0, x1, y0 = int(xpx(th)), int(xpx(th - w)), int(zpx(h))
            c = _lin(c1) * (1 - (q := r.random())) + _lin(c2) * q
            a[max(0, y0):, max(0, x0):max(0, x1)] = c
            if r.random() < .5:                                    # caseta o antena en la azotea
                q = r.uniform(.2, .6)
                a[max(0, y0 - r.randint(8, 24)):y0, max(0, int(x0 + (x1 - x0) * q)):max(0, int(x0 + (x1 - x0) * (q + .22)))] = c
            if not tarde:                                          # cara de sombra
                a[max(0, y0):, max(0, int(x0 + (x1 - x0) * .72)):max(0, x1)] = c * .72
            px_, pz_ = (0, 15, 24)[n], (0, 18, 27)[n]
            if p:
                for i in range(1, max(1, (x1 - x0) // px_)):
                    for j in range(1, max(1, (H_ - y0) // pz_)):
                        if r.random() < p:
                            l = np.array(luces_[r.choice((0, 0, 1, 1, 2))], np.float32) * (r.uniform(1.2, 3.4) if tarde else 1)
                            X, Y = x0 + i * px_ - px_ // 4, y0 + j * pz_
                            if X > 0: a[Y:Y + pz_ // 2, X:X + px_ // 2] = l
            th -= w + (r.uniform(.2, 1.4) if n else 0)
    if tarde:                                                      # la luz se come los edificios cerca del sol
        a += .55 * _lin("#FF9448") * np.exp(-ds / 170)
    r = 6 if tarde else 5                                          # desenfoque de objetivo (disco), por FFT
    gy, gx = np.mgrid[-r:r + 1, -r:r + 1]
    d = ((gx ** 2 + gy ** 2) <= (r + .3) ** 2).astype(np.float32); d /= d.sum()
    ker = np.zeros((H_, W_), np.float32); ker[:2 * r + 1, :2 * r + 1] = d
    ker = np.roll(ker, (-r, -r), (0, 1))
    K = np.fft.rfft2(ker)
    return np.stack([np.fft.irfft2(np.fft.rfft2(a[:, :, i]) * K, (H_, W_)) for i in range(3)], 2).clip(0).astype(np.float32)


def _noche(th0, th1, z0, z1, W_, H_, r):
    """whatsapp-oficina: la misma ciudad a las 23:41. Bloques casi negros con ventanas encendidas, y el cielo de la ciudad por detrás"""
    rnd = random.Random(23)
    zpx = lambda z: (1 - (z - z0) / (z1 - z0)) * H_
    xpx = lambda th: (th1 - th) / (th1 - th0) * W_
    yy = np.mgrid[0:H_, 0:W_][0].astype(np.float32)
    v = np.clip((zpx(0) - yy) / max(1, zpx(0)), 0, 1)
    cl = [(0, "#3A4F86"), (.25, "#22355F"), (.6, "#121C38"), (1, "#0A1124")]
    a = np.stack([np.interp(v, [c[0] for c in cl], [srgb(c[1])[k] for c in cl]) for k in range(3)], 2).astype(np.float32)
    luz_ = [np.array(srgb(c), np.float32) for c in ("#FFB65E", "#FFCF8A", "#FF9A45", "#BFD8FF")]
    for n, (c, p, w_, h_) in enumerate((("#1C2A4C", .22, (2.0, 4.2), (4.0, 11.0)), ("#131D37", .26, (3.0, 6.2), (.5, 8.5)), ("#0B1122", .30, (4.6, 9.0), (-6.0, 5.0)))):
        th = th1 + 1
        while th > th0 - 5:
            w, h = rnd.uniform(*w_), rnd.uniform(*h_)
            x0, x1, y0 = int(xpx(th)), int(xpx(th - w)), int(zpx(h))
            a[max(0, y0):, max(0, x0):max(0, x1)] = _lin(c)
            px_, pz_ = (th1 - th0) and W_ / (th1 - th0) * (.42, .52, .66)[n], H_ / (z1 - z0) * (.55, .70, .90)[n]
            for i in range(1, max(1, int((x1 - x0) / px_))):
                for j in range(1, max(1, int((H_ - y0) / pz_))):
                    if rnd.random() < p:
                        X, Y = int(x0 + i * px_ - px_ / 4), int(y0 + j * pz_)
                        if X > 0: a[Y:Y + int(pz_ * .5), X:X + int(px_ * .5)] = luz_[rnd.choice((0, 0, 0, 1, 2, 3))] * rnd.uniform(1.0, 3.2)
            th -= w + (rnd.uniform(.2, 1.4) if n else 0)
    gy, gx = np.mgrid[-r:r + 1, -r:r + 1]                       # desenfoque de objetivo (disco), por FFT
    d = ((gx ** 2 + gy ** 2) <= (r + .3) ** 2).astype(np.float32); d /= d.sum()
    ker = np.zeros((H_, W_), np.float32); ker[:2 * r + 1, :2 * r + 1] = d
    K = np.fft.rfft2(np.roll(ker, (-r, -r), (0, 1)))
    return np.stack([np.fft.irfft2(np.fft.rfft2(a[:, :, i]) * K, (H_, W_)) for i in range(3)], 2).clip(0).astype(np.float32)


def _mat_ciudad():
    m = bpy.data.materials.new("ciudad")
    nt, b, N = m.node_tree, bsdf(m), m.node_tree.nodes.new
    t1, t2, mx = N("ShaderNodeTexImage"), N("ShaderNodeTexImage"), N("ShaderNodeMix")
    t1.image = t2.image = _imagen("im_ciudad_noche", _noche(TH0, TH1, ZC0, ZC1, 2400, 900, 4))
    t1.extension = t2.extension = "EXTEND"
    mx.data_type, mx.name = "RGBA", "mezcla_hora"
    ent = [s for s in mx.inputs if s.type == "RGBA"]
    nt.links.new(t1.outputs[0], ent[0]); nt.links.new(t2.outputs[0], ent[1])
    nt.links.new(next(s for s in mx.outputs if s.type == "RGBA"), b.inputs["Emission Color"])
    b.inputs["Base Color"].default_value, b.inputs["Roughness"].default_value, b.inputs["Specular IOR Level"].default_value = (0, 0, 0, 1), 1, 0
    return m


def ciudad(M):
    n, vs, fs, uv = 48, [], [], []
    for i in range(n + 1):
        th = G(TH0 + (TH1 - TH0) * i / n)
        for j, z in enumerate((ZC0, ZC1)):
            vs.append((R_CIUDAD * math.cos(th), R_CIUDAD * math.sin(th), z)); uv.append((1 - i / n, j))
    fs = [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(n)]
    o = malla("ciudad", vs, fs, M["ciudad"])
    l = o.data.uv_layers.new(name="UVMap")
    for q in o.data.loops:
        l.data[q.index].uv = uv[q.vertex_index]
    o.visible_shadow = o.visible_diffuse = False
    # el trozo que se ve de cerca por el ventanal del fondo, cinco veces más fino (solo de tarde; quien use "manana", que lo esconda)
    a0, a1, b0, b1, n = 98.0, 134.0, -5.0, 11.0, 24
    vs = [(R_CIUDAD * .997 * math.cos(G(a0 + (a1 - a0) * i / n)), R_CIUDAD * .997 * math.sin(G(a0 + (a1 - a0) * i / n)), OJO.z + (z - OJO.z) * .997) for i in range(n + 1) for z in (b0, b1)]
    m = bpy.data.materials.new("ciudad_fina")
    t = m.node_tree.nodes.new("ShaderNodeTexImage"); t.image, t.extension = _imagen("im_ciudad_fina", _noche(a0, a1, b0, b1, 1600, 900, 6)), "EXTEND"
    b = bsdf(m); m.node_tree.links.new(t.outputs[0], b.inputs["Emission Color"])
    b.inputs["Base Color"].default_value, b.inputs["Roughness"].default_value, b.inputs["Specular IOR Level"].default_value = (0, 0, 0, 1), 1, 0
    M["ciudad_fina"] = m
    q = malla("ciudad_fina", vs, fs[:n], m)
    l = q.data.uv_layers.new(name="UVMap")
    for k in q.data.loops: l.data[k.index].uv = (1 - (k.vertex_index // 2) / n, k.vertex_index % 2)
    q.visible_shadow = q.visible_diffuse = False
    return o


# ---------------------------------------------------------------- muebles
def planta(M, clase=0):
    """malla de una planta con maceta; origen en el suelo. 0 = alta de hojas anchas · 1 = de lanzas · 2 = suculenta de mesa"""
    rnd = random.Random(3 + clase)
    o = []
    if clase == 2:
        o += [cilindro("pl_m", .034, .055, (0, 0, .0275), M["maceta2"], lados=8, r2=.042), cilindro("pl_t", .036, .004, (0, 0, .0545), M["tierra"], lados=8)]
    else:
        o += [cilindro("pl_m", .15, .34, (0, 0, .17), M["maceta" if clase == 0 else "maceta2"], lados=12, r2=.19), cilindro("pl_t", .17, .02, (0, 0, .325), M["tierra"], lados=12)]
    vs, fs, mi = [], [], []
    def hoja(base, a, inc, L, w, caida, m, talla):
        """tira de 5 tramos doblada por el nervio"""
        d, p, k, n = V3((math.cos(a), math.sin(a), 0)), V3(base), len(vs), 5
        lat = V3((-math.sin(a), math.cos(a), 0))
        for i in range(n + 1):
            u = i / n
            an = inc - caida * u * u
            if i:
                p = p + (d * math.cos(an) + V3((0, 0, 1)) * math.sin(an)) * (L / n)
            q = w * (math.sin(math.pi * min(1, .12 + .88 * u ** talla)) ** .75) + .002
            up = (V3((0, 0, 1)) * math.cos(an) - d * math.sin(an)) * q * .35
            vs.extend([p + lat * q + up, p, p - lat * q + up])
        for i in range(n):
            j = k + 3 * i
            fs.extend([(j, j + 1, j + 4, j + 3), (j + 1, j + 2, j + 5, j + 4)]); mi.extend([m, m])
    if clase == 0:
        for i in range(17):
            a, z = i * 2.4 + rnd.uniform(-.3, .3), .55 + .045 * i
            L = rnd.uniform(.30, .46)
            hoja((.010 * math.cos(a), .010 * math.sin(a), z), a, rnd.uniform(.5, 1.0), L, rnd.uniform(.075, .11), rnd.uniform(1.0, 1.7), i % 2, .8)
        o.append(cilindro("pl_tr", .020, 1.02, (0, 0, .82), M["roble2"], lados=7, r2=.012))
    elif clase == 1:
        for i in range(19):
            a = i * 2.4
            hoja((.05 * math.cos(a) * (i % 3) / 2, .05 * math.sin(a) * (i % 3) / 2, .32), a, rnd.uniform(1.15, 1.5), rnd.uniform(.45, .85), rnd.uniform(.028, .040), rnd.uniform(.1, .5), i % 2, .6)
    else:
        for i in range(13):
            a = i * 2.4
            hoja((0, 0, .055), a, 1.35 - i * .075 if i > 3 else 1.4, .050 + .003 * i, .0105, -.25, i % 2, .7)
    h = malla("pl_h", vs, fs, [M["hoja"], M["hoja2"]])
    h.data.polygons.foreach_set("material_index", mi)
    return junta(f"planta{clase}", o + [h])


def _mesa(M, x=0, y=0, cajon=True):
    """tablero de roble, patas de acero en U y cajonera; origen en el suelo bajo tu cabeza"""
    o = [caja("me_t", (1.76, .80, .026), (x, y + .70, MESA - .013), M["roble"], bisel=.004), caja("me_b", (1.60, .05, .05), (x, y + .92, MESA - .052), M["grafito"]), caja("me_band", (1.10, .14, .06), (x - .1, y + 1.02, MESA - .11), M["negro2"], bisel=.01), cajas("me_col", [((.03, .10, .058), (x - .1 + s * .45, y + 1.02, MESA - .053)) for s in (-1, 1)], M["grafito"])]
    for s in (-1, 1):
        X = x + s * .82
        o.append(cajas("me_p", [((.055, .74, .035), (X, y + .70, MESA - .0445)), ((.05, .05, MESA - .06), (X, y + .37, (MESA - .06) / 2)), ((.05, .05, MESA - .06), (X, y + 1.03, (MESA - .06) / 2))], M["grafito"], bisel=.006))
    if cajon:
        o += [caja("ca_c", (.40, .52, .52), (x + .57, y + .78, .31), M["cajon"], bisel=.008), cajas("ca_f", [((.385, .016, .155), (x + .57, y + .513, .145 + i * .165)) for i in range(3)], M["cajon2"], bisel=.004),
              cajas("ca_a", [((.12, .012, .012), (x + .57, y + .501, .195 + i * .165)) for i in range(3)], M["gris"]), cajas("ca_r", [((.04, .04, .05), (x + .57 + a * .16, y + .78 + b * .21, .025)) for a in (-1, 1) for b in (-1, 1)], M["goma"])]
    return o


def monitor(M, r, w=.56, h=.315, pie=.36, m_pie="acero"):
    """monitor plano sin pantalla; r = vacío en el centro de la pantalla (-Y hacia quien mira); pie = altura del centro sobre la mesa"""
    o = [caja("mo_c", (w + .016, .020, h + .022), (0, .0130, -.003), M["negro"], r, bisel=.004), caja("mo_t", (w * .52, .030, h * .55), (0, .036, -.01), M["negro2"], r, bisel=.012),
         caja("mo_bar", (w + .016, .006, .012), (0, .0010, -h / 2 - .008), M["negro2"], r, bisel=.001), caja("mo_led", (.010, .002, .003), (w / 2 - .02, -.0028, -h / 2 - .008), M["led"], r)]
    return o


def _pie_monitor(M, x, y, z, rot=0.0, m="acero"):
    """columna y base, derechas, que no se inclinan con el monitor"""
    r = vacio("tmp_pie", (x, y, 0), rot=(0, 0, rot))
    return [caja("mo_p1", (.055, .022, z - MESA + .02), (0, .078, (z + MESA) / 2 + .01), M[m], r, bisel=.006), caja("mo_p3", (.05, .040, .05), (0, .062, z + .0), M[m], r, bisel=.006),
            caja("mo_p2", (.25, .19, .012), (0, .070, MESA + .0062), M[m], r, bisel=.005)]


def pantalla_plana(n, w, h, m, matriz, padre=None):
    """plano con UV que mira a -Y local"""
    o = malla(n, [(-w / 2, 0, -h / 2), (w / 2, 0, -h / 2), (w / 2, 0, h / 2), (-w / 2, 0, h / 2)], [(0, 1, 2, 3)], m, padre)
    l = o.data.uv_layers.new(name="UVMap")
    for i, c in enumerate(((0, 0), (1, 0), (1, 1), (0, 1))):
        l.data[i].uv = c
    o.matrix_local = matriz
    return o


def silla_malla(M):
    """silla de oficina de malla negra; origen en el suelo, mira a +Y"""
    o = [caja("si_a", (.49, .47, .075), (0, .02, .445), M["silla"], bisel=.028, seg=3), caja("si_ab", (.30, .30, .05), (0, .0, .39), M["goma"], bisel=.01), cilindro("si_p", .026, .28, (0, 0, .25), M["inox2"], lados=14), cilindro("si_p2", .040, .14, (0, 0, .17), M["goma"], lados=14)]
    rr = Matrix.Rotation(G(9), 4, "X")
    for s in (-1, 1):
        o.append(caja("si_m", (.030, .036, .56), (s * .215, -.268, .83), M["negro2"], rot=(G(9), 0, 0), bisel=.010))
        o += [caja("si_b1", (.032, .040, .20), (s * .275, -.03, .57), M["negro2"], bisel=.008), caja("si_b2", (.070, .27, .026), (s * .275, .01, .675), M["goma"], bisel=.011, seg=3), caja("si_b3", (.06, .05, .03), (s * .255, -.03, .465), M["negro2"], bisel=.006)]
    o += [caja("si_m1", (.45, .036, .036), (0, -.315, 1.10), M["negro2"], rot=(G(9), 0, 0), bisel=.012), caja("si_m2", (.45, .036, .036), (0, -.222, .56), M["negro2"], rot=(G(9), 0, 0), bisel=.012),
          caja("si_r", (.415, .014, .52), (0, -.268, .83), M["silla2"], rot=(G(9), 0, 0), bisel=.005), caja("si_l", (.40, .030, .085), (0, -.238, .69), M["negro2"], rot=(G(9), 0, 0), bisel=.012), caja("si_e", (.07, .035, .24), (0, -.250, .52), M["negro2"], rot=(G(12), 0, 0), bisel=.01)]
    for i in range(5):
        a = i * 2 * math.pi / 5 + .3
        o += [caja("si_es", (.30, .046, .030), (.155 * math.cos(a), .155 * math.sin(a), .092), M["inox2"], rot=(0, G(5), a), bisel=.010), caja("si_ru", (.050, .034, .054), (.300 * math.cos(a), .300 * math.sin(a), .027), M["goma"], rot=(0, 0, a + .8), bisel=.014)]
    return junta("silla", o)


def recuesta(me, ang, todo=False):
    """malla de la silla (o de la chaqueta: todo=True) con el respaldo echado hacia atrás `ang` radianes; el asiento no se mueve"""
    me = me.copy()
    bm = bmesh.new(); bm.from_mesh(me)
    piv, r = V3((0, -.235, .50)), Matrix.Rotation(ang, 3, "X")
    visto = set()
    for v0 in list(bm.verts):
        if v0 in visto: continue
        isla, pila = [], [v0]; visto.add(v0)
        while pila:
            v = pila.pop(); isla.append(v)
            for e in v.link_edges:
                w = e.other_vert(v)
                if w not in visto: visto.add(w); pila.append(w)
        c = sum((v.co for v in isla), V3((0, 0, 0))) / len(isla)
        if todo or (c.y < -.20 and c.z > .49):
            for v in isla: v.co = piv + r @ (v.co - piv)
    bm.to_mesh(me); bm.free()
    return me


def chaqueta_malla(M, m1="chaq", m2="chaq2"):
    """chaqueta colgada en el respaldo de silla_malla (mismo origen)"""
    R9 = (G(9), 0, 0)
    o = [caja("ch_e", (.40, .030, .60), (0, -.312, .765), M[m1], rot=R9, bisel=.012, seg=3), caja("ch_d", (.385, .022, .40), (0, -.236, .90), M[m2], rot=R9, bisel=.008),
         caja("ch_c", (.20, .085, .070), (0, -.318, 1.158), M[m2], rot=(G(24), 0, 0), bisel=.022, seg=3), caja("ch_et", (.050, .004, .020), (0, -.275, 1.128), M["papel"], rot=R9),
         caja("ch_co", (.006, .006, .52), (0, -.3285, .765), M[m2], rot=R9), caja("ch_ba", (.402, .034, .030), (0, -.268, .485), M[m2], rot=R9, bisel=.008)]
    for s in (-1, 1):
        o += [caja("ch_h", (.265, .125, .070), (s * .118, -.300, 1.100), M[m1], rot=(G(9), G(s * 11), 0), bisel=.030, seg=3),
              caja("ch_m", (.090, .080, .40), (s * .246, -.338, .885), M[m1], rot=(G(4), G(-s * 7), 0), bisel=.028, seg=3), caja("ch_m2", (.084, .074, .24), (s * .272, -.322, .600), M[m1], rot=(G(-6), G(-s * 3), 0), bisel=.026, seg=3),
              caja("ch_p", (.088, .078, .040), (s * .277, -.310, .490), M[m2], rot=(G(-6), G(-s * 3), 0), bisel=.014)]
    return junta("chaqueta", o)


def mochila_malla(M):
    """mochila cerrada y lista; origen en su base, el frente mira a -Y"""
    o = [caja("mc_c", (.31, .17, .43), (0, 0, .220), M["moch"], bisel=.055, seg=4), caja("mc_b", (.27, .075, .23), (0, -.100, .150), M["moch"], bisel=.030, seg=3), caja("mc_s", (.285, .150, .10), (0, -.012, .375), M["moch2"], bisel=.045, seg=3),
         caja("mc_ba", (.312, .172, .05), (0, 0, .030), M["moch2"], bisel=.018), caja("mc_z1", (.235, .006, .008), (0, -.1385, .222), M["negro2"]), caja("mc_z2", (.27, .006, .008), (0, -.0875, .318), M["negro2"]),
         caja("mc_t", (.014, .006, .038), (.105, -.1405, .200), M["moch3"], bisel=.002), caja("mc_e", (.060, .005, .036), (-.06, -.139, .165), M["moch3"], bisel=.002), caja("mc_a", (.11, .022, .022), (0, .02, .462), M["moch2"], bisel=.008),
         caja("mc_a1", (.022, .022, .05), (-.045, .02, .440), M["moch2"], bisel=.006), caja("mc_a2", (.022, .022, .05), (.045, .02, .440), M["moch2"], bisel=.006), cilindro("mc_bo", .033, .22, (.180, .0, .155), M["inox"], lados=16, bisel=.006), cilindro("mc_bt", .022, .035, (.180, .0, .282), M["negro"], lados=14),
         caja("mc_br", (.050, .085, .13), (.178, 0, .085), M["moch2"], bisel=.012)]
    for s in (-1, 1):
        o.append(caja("mc_co", (.045, .016, .33), (s * .085, .094, .235), M["moch2"], rot=(G(-2), 0, 0), bisel=.006))
    return junta("mochila", o)


def taza(M, x, y, z=MESA, m="taza", rot=.6, padre=None, nombre="taza"):
    r = vacio(nombre, (x, y, z), padre, (0, 0, rot))
    cilindro("tz_c", .038, .088, (0, 0, .0445), M[m], r, lados=24, r2=.041, bisel=.003)
    cilindro("tz_i", .0355, .0012, (0, 0, .0890), M["cafe"], r, lados=24)
    cajas("tz_a", [((.010, .012, .050), (.066, 0, .046)), ((.034, .012, .010), (.052, 0, .070)), ((.034, .012, .010), (.052, 0, .022))], M[m], r, bisel=.004)
    return r


def _teclado(M, x, y, w=.43, m1="negro2", m2="gris2"):
    return [caja("te_b", (w, .135, .014), (x, y, MESA + .0075), M[m1], bisel=.005)] + [cajas("te_k", [((w * .93 / n - .003, .0185, .007), (x - w * .465 + (i + .5) * w * .93 / n, y + .047 - j * .0235, MESA + .0165)) for j, n in enumerate((15, 14, 13, 12)) for i in range(n)], M[m2], bisel=.0015),
            cajas("te_e", [((w * .36, .0185, .007), (x - w * .06, y - .047, MESA + .0165)), ((w * .20, .0185, .007), (x - w * .36, y - .047, MESA + .0165)), ((w * .27, .0185, .007), (x + w * .27, y - .047, MESA + .0165))], M[m2], bisel=.0015)]


def _raton(M, x, y, m="negro2"):
    return [caja("ra_c", (.060, .105, .034), (x, y, MESA + .0175), M[m], bisel=.014, seg=4), caja("ra_r", (.008, .022, .008), (x, y + .028, MESA + .034), M["gris"], bisel=.003)]


def _libros(M, x, y, cs, rot=0.0):
    z, o = MESA, []
    for i, c in enumerate(cs):
        g = .022 + .008 * (i % 2)
        o += [caja("li", (.215 - .012 * i, .155, g), (x, y, z + g / 2 + .0005), M[c], rot=(0, 0, rot + .12 * (i % 2)), bisel=.003)]
        z += g + .0008
    return o


def _cascos(M, x, y):
    return [cilindro("cs_b", .055, .010, (x, y, MESA + .0055), M["inox2"], lados=18), caja("cs_p", (.016, .016, .25), (x, y, MESA + .130), M["inox2"], bisel=.004), caja("cs_g", (.075, .032, .016), (x, y, MESA + .258), M["inox2"], bisel=.006)] + \
           [caja("cs_o", (.030, .062, .078), (x + s * .078, y, MESA + .150), M["negro"], rot=(0, G(-s * 8), 0), bisel=.014, seg=3) for s in (-1, 1)] + \
           [caja("cs_a", (.018, .024, .085), (x + s * .074, y, MESA + .215), M["negro2"], rot=(0, G(-s * 14), 0), bisel=.005) for s in (-1, 1)] + [caja("cs_d", (.125, .026, .016), (x, y, MESA + .272), M["negro2"], bisel=.006)]


def _botella(M, x, y, m="petroleo"):
    return [cilindro("bo_c", .034, .20, (x, y, MESA + .1005), M[m], lados=18, bisel=.006), cilindro("bo_t", .024, .036, (x, y, MESA + .218), M["negro2"], lados=16, bisel=.004)]


def _flexo(M, x, y, s=1):
    return [cilindro("fl_b", .075, .014, (x, y, MESA + .0075), M["blanco"], lados=20), caja("fl_1", (.014, .014, .34), (x + s * .05, y, MESA + .175), M["blanco"], rot=(0, G(s * 17), 0), bisel=.004), caja("fl_2", (.30, .014, .014), (x + s * -.02, y - .0, MESA + .355), M["blanco"], rot=(0, G(s * 12), 0), bisel=.004),
            caja("fl_3", (.15, .055, .020), (x - s * .19, y, MESA + .385), M["blanco"], rot=(0, G(s * 6), 0), bisel=.006)]


CPL = V3((0, .86, MESA + .385))                              # centro de la pantalla de los demás, en su mesa
CPL_M = Matrix.Translation(CPL) @ Matrix.Rotation(G(-4), 4, "X")
CP2_M = Matrix.Translation((.555, .785, MESA + .385)) @ Matrix.Rotation(G(-30), 4, "Z") @ Matrix.Rotation(G(-4), 4, "X")      # segundo monitor
CPP_M = Matrix.Translation((-.56, .80, MESA + .215)) @ Matrix.Rotation(G(28), 4, "Z") @ Matrix.Rotation(G(-14), 4, "X")     # portátil en alto
PW2, PH2 = .56, .315


def puesto_malla(M, v):
    """la mesa de un compañero con sus cosas, en una malla (sin pantallas ni silla). v = 0..3"""
    r = vacio("tmp_m"); r.matrix_local = CPL_M
    o = _mesa(M) + monitor(M, r) + _pie_monitor(M, 0, .86, CPL.z)
    o += [caja("fi", (1.72, .030, .36), (0, 1.125, MESA + .155), M[("fieltro1", "fieltro3", "fieltro2", "fieltro1")[v]], bisel=.010, seg=3), cajas("fi_g", [((.04, .055, .06), (s * .7, 1.112, MESA - .02)) for s in (-1, 1)], M["gris2"])]
    o += _teclado(M, 0, .47, m1="negro2" if v % 2 else "acero", m2="gris2" if v % 2 else "blanco") + _raton(M, .31, .47, "negro2" if v % 2 else "blanco")
    t = lambda x, y, m, q: [cilindro("tz_c", .038, .088, (x, y, MESA + .0445), M[m], lados=18, r2=.041), cilindro("tz_i", .0355, .0012, (x, y, MESA + .0890), M["cafe"], lados=18), caja("tz_a", (.034, .010, .05), (x + .048 * q, y, MESA + .046), M[m], bisel=.004)]
    pt = lambda x, z, m, a: caja("pi", (.075, .003, .075), (x, 1.1075, z), M[m], rot=(0, G(a), 0))
    if v == 0:                                               # portátil en su soporte y taza
        q = vacio("tmp_p"); q.matrix_local = CPP_M
        o += [caja("pp_t", (.325, .010, .215), (0, .0065, 0), M["gris"], q, bisel=.004), caja("pp_b", (.325, .225, .014), (0, -.112, -.112), M["gris"], q, (G(14), 0, 0), bisel=.004), caja("pp_k", (.27, .10, .003), (0, -.085, -.1035), M["negro2"], q, (G(14), 0, 0)),
              caja("pp_s", (.20, .16, .010), (-.53, .73, MESA + .006), M["inox2"], rot=(0, 0, G(28)), bisel=.004), caja("pp_s2", (.05, .012, .115), (-.545, .765, MESA + .055), M["inox2"], rot=(G(-10), 0, G(28)), bisel=.004)]
        o += t(.52, .55, "coral", 1) + _libros(M, .62, .88, ("azul", "blanco", "mostaza"), .15) + [pt(-.30, 1.00, "postit", 4), pt(-.40, .985, "postit3", -5)]
    elif v == 1:                                             # dos monitores, planta
        q = vacio("tmp_p"); q.matrix_local = CP2_M
        o += monitor(M, q, .50, .281) + _pie_monitor(M, CP2_M.translation.x, CP2_M.translation.y, CP2_M.translation.z, G(-30))
        p = vacio("tmp_pl", (-.58, .86, MESA), rot=(0, 0, .5)); s_ = pon("plm", planta(M, 2), padre=p); s_.scale = (1.7,) * 3
        o += [s_] + t(-.40, .55, "petroleo", -1) + _botella(M, -.72, .62, "coral") + [caja("li_n", (.15, .21, .012), (-.60, .50, MESA + .0065), M["mostaza"], rot=(0, 0, .2), bisel=.002)]
    elif v == 2:                                             # papeles, flexo, cascos
        o += _flexo(M, .70, .92) + _cascos(M, -.62, .84) + t(-.33, .60, "blanco", -1) + [caja("pa1", (.21, .297, .010), (-.62, .52, MESA + .0055), M["papel"], rot=(0, 0, .18)), caja("pa2", (.21, .297, .006), (-.60, .53, MESA + .0138), M["papel"], rot=(0, 0, -.08)),
              cilindro("bol", .004, .14, (-.55, .55, MESA + .0215), M["azul"], rot=(math.pi / 2, 0, .8), lados=8), pt(.35, .98, "postit2", 6), pt(.45, 1.0, "postit", -3), pt(.55, .985, "postit3", 3)]
    else:                                                    # ordenada: caja, botella, pañuelos
        o += _botella(M, .50, .78, "mostaza") + _libros(M, -.62, .84, ("rojo", "verde", "blanco", "azul"), -.1) + [caja("pan", (.22, .115, .075), (.68, .55, MESA + .038), M["fieltro1"], rot=(0, 0, .3), bisel=.004), caja("pan2", (.07, .025, .05), (.68, .55, MESA + .095), M["papel"], rot=(.3, .2, .3), bisel=.008)] + t(-.36, .66, "mostaza", -1)
    me = junta(f"puesto{v}", o)
    for n in ("tmp_m", "tmp_p", "tmp_pl", "tmp_pie"):
        for x in [x for x in bpy.data.objects if x.name.split(".")[0] == n]:
            bpy.data.objects.remove(x)
    return me


VARIANTE = {(1, 0): 1, (0, 1): 0, (1, 1): 2, (0, 2): 1, (1, 2): 3, (0, 3): 2, (1, 3): 0, (2, 0): 3, (3, 0): 0, (2, 1): 1, (3, 1): 2, (2, 2): 0, (3, 2): 3, (2, 3): 2, (3, 3): 1}
CHAQUETAS = {(1, 1): ("chaq", "chaq2"), (2, 1): ("fieltro2", "roble2"), (1, 2): ("moch", "moch2")}


def puestos(M, fuera=(), chaquetas=None):
    """las 15 mesas de los demás con su silla. Devuelve {(c, f): dict(pos, pant=[pantallas], silla)}"""
    ma, si, out = [puesto_malla(M, v) for v in range(4)], silla_malla(M), {}
    rnd = random.Random(17)
    cq = CHAQUETAS if chaquetas is None else chaquetas
    for k, (x, y) in SITIOS.items():
        if k in fuera:
            continue
        v, B = VARIANTE[k], Matrix.Translation((x, y, 0))
        pon(f"puesto_{k[0]}{k[1]}", ma[v], (x, y, 0))
        p = [pantalla_plana(f"pant_{k[0]}{k[1]}", PW2, PH2, M["tira"], B @ CPL_M)]
        if v == 0:
            p.append(pantalla_plana(f"pant2_{k[0]}{k[1]}", .305, .172, M["tira"], B @ CPP_M @ Matrix.Translation((0, 0, .006))))
        elif v == 1:
            p.append(pantalla_plana(f"pant2_{k[0]}{k[1]}", .50, .281, M["tira"], B @ CP2_M))
        for i, s in enumerate(p):
            s["estado"] = float(rnd.choice((0, 1, 2, 3, 0, 3)))
        s = pon(f"silla_{k[0]}{k[1]}", si, (x, y - .02, 0), (0, 0, rnd.uniform(-.25, .25)))
        if k in cq:
            s["chaqueta"] = pon(f"chaqueta_{k[0]}{k[1]}", chaqueta_malla(M, *cq[k]), padre=s)
        out[k] = dict(pos=(x, y), pant=p, silla=s, rot0=s.rotation_euler.z)
    return out


# ---------------------------------------------------------------- la sala
def _texto(s, alto, loc, m, hacia="-y", padre=None, n="rotulo"):
    r = {"-y": (math.pi / 2, 0, 0), "-x": (math.pi / 2, 0, -math.pi / 2), "+x": (math.pi / 2, 0, math.pi / 2)}[hacia]
    return texto(n, s, alto, loc, m, padre, r)


def sala(M, m_muro=None, hora=lambda t: 17 * 3600 + 58 * 60, dias=((0, "12"),)):
    """paredes, techo, ventanal, ascensor, sala de cristal, columna con reloj. Devuelve lo que se mueve"""
    R = {}
    w, d, cx, cy, g = XD - XI, YF - YC, (XD + XI) / 2, (YF + YC) / 2, .14
    rnd = random.Random(8)
    # --- suelo: moqueta de losetas y paso de cemento pulido ---
    caja("suelo", (w + 4, d + .4, .10), (cx + 1.8, cy, -.056), M["goma"])
    PX0, PX1 = 1.0, 2.5
    zona = lambda x, y: x > PX0 and not (SX0 < x and y > SY0)      # donde no hay moqueta
    lo = [[], [], []]
    for i in range(int(w / .5) + 1):
        for j in range(int(d / .5) + 1):
            x, y = XI + .25 + i * .5, YC + .25 + j * .5
            if x < XD and y < YF and not zona(x, y):
                lo[rnd.choice((0, 0, 1, 1, 2))].append(((.497, .497, .006), (x, y, -.003)))
    lo[0] += [((a, .497, .006), (b, YC + .25 + j * .5, -.003)) for j in range(13, int(d / .5) + 1) for a, b in ((.247, 2.5735), (.1975, 4.800)) if YC + .25 + j * .5 < YF]   # remates de la sala de cristal
    for i, l in enumerate(lo):
        cajas(f"moqueta{i}", l, M[f"moq{i + 1}"])
    cajas("cemento", [((1.4955, 1.7955, .006), (PX0 - .05 + .75 + i * 1.5, YC + .9 + j * 1.8, -.0055)) for i in range(3) for j in range(7) if PX0 - .05 + 1.5 * i < XD and (i == 0 or YC + 1.8 * j < SY0 - .1)], M["suelo"])
    # --- ventanal: izquierda entero y fondo hasta VX ---
    z0, z1 = .34, 2.96
    mon = [((.10, .07, z1 - z0), (XI + .02, YC + .02 + i * 1.40, (z0 + z1) / 2)) for i in range(10)] + [((.07, .10, z1 - z0), (XI + .02 + i * 1.25, YF - .02, (z0 + z1) / 2)) for i in range(5)]
    mon += [((.08, d, .045), (XI + .02, cy, 1.02)), ((VX - XI, .08, .045), ((XI + VX) / 2, YF - .02, 1.02)), ((.12, d, .06), (XI + .02, cy, z0)), ((VX - XI, .12, .06), ((XI + VX) / 2, YF - .02, z0)), ((.12, d, .07), (XI + .02, cy, z1)), ((VX - XI, .12, .07), ((XI + VX) / 2, YF - .02, z1))]
    cajas("ventanal", mon, M["marco"], bisel=.008)
    cajas("antepecho", [((g, d + g, z0), (XI - g / 2, cy, z0 / 2)), ((g, d + g, ALTO - z1), (XI - g / 2, cy, (ALTO + z1) / 2)), ((VX - XI, g, z0), ((XI + VX) / 2, YF + g / 2, z0 / 2)), ((VX - XI, g, ALTO - z1), ((XI + VX) / 2, YF + g / 2, (ALTO + z1) / 2))], M["pared"])
    cajas("convector", [((.20, 1.28, .235), (XI + .16, YC + .72 + i * 1.40, .1175)) for i in range(9)] + [((1.14, .20, .235), (XI + .65 + i * 1.25, YF - .16, .1175)) for i in range(4)], M["gris2"], bisel=.012)
    # estores a distintas alturas: dan ritmo y rayas de sombra
    es = {0: .5, 1: .30, 2: .95, 4: .45, 6: .28, 7: .80}
    cajas("estores", [((.012, 1.30, h), (XI + .125, YC + .72 + i * 1.40, z1 - .05 - h / 2)) for i, h in es.items()] + [((1.15, .012, h), (XI + .65 + i * 1.25, YF - .125, z1 - .05 - h / 2)) for i, h in {1: .9, 2: .35}.items()], M["persiana"])
    cajas("estores_b", [((.026, 1.306, .024), (XI + .125, YC + .72 + i * 1.40, z1 - .05 - h)) for i, h in es.items()] + [((1.156, .026, .024), (XI + .65 + i * 1.25, YF - .125, z1 - .05 - h)) for i, h in {1: .9, 2: .35}.items()], M["marco"])
    ciudad(M)
    # --- paredes macizas ---
    y0, y1 = ASC_Y - ASC_W / 2, ASC_Y + ASC_W / 2
    PY0, PY1, PZ = 8.62, 9.78, 2.30                            # hueco del pasillo, en la pared derecha
    cajas("muro_t", [((w + 2 * g, g, ALTO), (cx, YC - g / 2, ALTO / 2))], M["pared"])
    cajas("muro_f", [((XD - VX + g, g, ALTO), ((VX + XD + g) / 2, YF + g / 2, ALTO / 2))], M["petroleo2"])
    cajas("muro_d", [((g, y0 - YC, ALTO), (XD + g / 2, (y0 + YC) / 2, ALTO / 2)), ((g, PY0 - y1, ALTO), (XD + g / 2, (y1 + PY0) / 2, ALTO / 2)), ((g, YF - PY1, ALTO), (XD + g / 2, (PY1 + YF) / 2, ALTO / 2)),
                     ((g, ASC_W, ALTO - ASC_H), (XD + g / 2, ASC_Y, (ALTO + ASC_H) / 2)), ((g, PY1 - PY0, ALTO - PZ), (XD + g / 2, (PY0 + PY1) / 2, (ALTO + PZ) / 2))], M["petroleo"])
    cajas("rodapie", [((.016, y0 - YC - .1, .09), (XD - .008, (y0 - .1 + YC) / 2, .045)), ((.016, SY0 - y1 - .12, .09), (XD - .008, (y1 + .1 + SY0) / 2, .045)), ((XD - VX, .016, .09), ((VX + XD) / 2, YF - .008, .045))], M["negro2"])
    # listones de roble: a los dos lados del ascensor
    li = [((.030, .045, 2.60), (XD - .015, y, 1.30 + .02)) for y in [y0 - .22 - i * .085 for i in range(9)] + [y1 + .22 + i * .085 for i in range(4)]]
    cajas("listones", li, M["roble"], bisel=.004)
    # --- ascensor ---
    cajas("as_marco", [((.05, .094, ASC_H + .09), (XD - .010, y0 - .043, (ASC_H + .09) / 2)), ((.05, .094, ASC_H + .09), (XD - .010, y1 + .043, (ASC_H + .09) / 2)), ((.05, ASC_W, .094), (XD - .010, ASC_Y, ASC_H + .043))], M["inox"], bisel=.006)
    R["hojas"] = []
    for s in (-1, 1):
        h = vacio(f"as_hoja{s}", (XD + .055, ASC_Y + s * ASC_W / 4, 0))
        caja("as_h", (.030, ASC_W / 2 - .003, ASC_H - .012), (0, 0, ASC_H / 2), M["puerta"], h, bisel=.002)
        caja("as_hr", (.004, .012, ASC_H - .30), (-.0165, s * .20, ASC_H / 2), M["inox2"], h)
        R["hojas"].append((s, h))
    q = XD + g
    cajas("as_cab", [((.04, 1.70, 2.35), (q + 1.52, ASC_Y, 1.175)), ((1.50, .04, 2.35), (q + .75, ASC_Y - .87, 1.175)), ((1.50, .04, 2.35), (q + .75, ASC_Y + .87, 1.175)), ((1.54, 1.78, .04), (q + .77, ASC_Y, 2.37))], M["cabina"])
    caja("as_suelo", (1.60, 1.70, .05), (q + .73, ASC_Y, -.026), M["grafito"])
    caja("as_pas", (.05, 1.4, .05), (q + 1.44, ASC_Y, .95), M["inox"], bisel=.012); cajas("as_pas2", [((.05, .03, .03), (q + 1.48, ASC_Y + s * .5, .95)) for s in (-1, 1)], M["inox2"])
    caja("as_bot", (.018, .085, .20), (XD - .009, y1 + .165, 1.12), M["inox"], bisel=.004)
    cajas("as_b2", [((.010, .030, .030), (XD - .020, y1 + .165, 1.12 + s * .032)) for s in (-1, 1)], M["led_a"], bisel=.004)
    caja("as_ind", (.022, .30, .12), (XD - .011, ASC_Y, ASC_H + .20), M["negro"], bisel=.004)
    _texto("4", .095, (XD - .0235, ASC_Y - .02, ASC_H + .20), M["led_a"], "-x")
    malla("as_fl", [(XD - .0235, ASC_Y + .10, ASC_H + .185), (XD - .0235, ASC_Y + .06, ASC_H + .185), (XD - .0235, ASC_Y + .08, ASC_H + .222)], [(0, 1, 2)], M["led_a"])
    # rótulo de planta y contador de días
    _texto("PLANTA 4", .20, (XD - .004, -.42, 2.02), M["blanco"], "-x", n="r_planta"); _texto("Sistemas y Desarrollo", .095, (XD - .004, -.42, 1.84), M["mostaza"], "-x", n="r_planta2")
    yb = DIAS.y
    caja("di_m", (.024, .84, .80), (XD - .012, yb, DIAS.z), M["negro2"], bisel=.006); caja("di_p", (.008, .79, .75), (XD - .0265, yb, DIAS.z), M["blanco"], bisel=.002)
    _texto("DÍAS SIN", .098, (XD - .0312, yb, DIAS.z + .29), M["petroleo2"], "-x", n="r_dias"); _texto("INCIDENTES", .098, (XD - .0312, yb, DIAS.z + .185), M["petroleo2"], "-x", n="r_dias")
    caja("di_n", (.006, .46, .32), (XD - .0325, yb, DIAS.z - .06), M["negro"], bisel=.002)
    R["dias"] = []
    for i, (t, s) in enumerate(dias):
        o = _texto(str(s), .28, (XD - .0362, yb, DIAS.z - .06), M["led_a"], "-x", n=f"r_dias{i}")
        if len(dias) > 1:
            solo(o, (t, dias[i + 1][0] if i + 1 < len(dias) else FFIN / FPS + 1))
        R["dias"].append(o)
    _texto("Récord: 41", .062, (XD - .0312, yb, DIAS.z - .305), M["gris2"], "-x", n="r_rec")
    # puerta del CPD, cerca de ti
    pc = -1.62
    cajas("cp_m", [((.05, .07, 2.12), (XD - .010, pc - .465, 1.06)), ((.05, .07, 2.12), (XD - .010, pc + .465, 1.06)), ((.05, 1.0, .07), (XD - .010, pc, 2.145))], M["negro2"], bisel=.006)
    caja("cp_h", (.027, .86, 2.10), (XD - .006, pc, 1.05), M["gris2"]); caja("cp_v", (.010, .16, .70), (XD - .018, pc - .24, 1.50), M["negro"]); caja("cp_l", (.030, .07, .12), (XD - .012, pc + .60, 1.15), M["negro"], bisel=.006)
    caja("cp_ld", (.004, .012, .012), (XD - .028, pc + .60, 1.185), mat("of_led_r", "#2A0505", .4, emit="#FF3020", fuerza=5)); caja("cp_ma", (.05, .16, .022), (XD - .040, pc + .33, 1.02), M["inox"], bisel=.006)
    caja("cp_c", (.006, .40, .14), (XD - .018, pc + .14, 1.70), M["rojo"], bisel=.002); _texto("CPD", .070, (XD - .0215, pc + .14, 1.725), M["blanco"], "-x"); _texto("NO PASAR", .034, (XD - .0215, pc + .14, 1.662), M["blanco"], "-x")
    # --- pared del fondo: pantalla grande entre listones; a su izquierda, pared lisa (ahí cae el gancho) ---
    cajas("mu_l", [((.045, .034, 2.60), (MU_C.x + s * (MU_W / 2 + .14 + i * .085), YF - .017, 1.32)) for s in (-1, 1) for i in range(5)], M["roble"], bisel=.004)
    caja("mu_c", (MU_W + .03, .060, MU_H + .03), (MU_C.x, YF - .070, MU_C.z), M["negro"], bisel=.006)
    caja("mu_s", (MU_W * .8, .040, MU_H * .7), (MU_C.x, YF - .020, MU_C.z), M["negro2"])
    R["muro"] = pantalla_plana("muro", MU_W, MU_H, m_muro or mat_relleno("muro_rel", 3, 1.3), Matrix.Translation(MU_C))
    cajas("mu_j", [((.007, .003, MU_H), (MU_C.x, MU_C.y - .0015, MU_C.z)), ((MU_W, .003, .007), (MU_C.x, MU_C.y - .0015, MU_C.z))], M["negro"])
    _aparador(M)
    # pasillo que sale a la derecha, pasada la sala de cristal: solo asoma su luz cálida
    yp = (PY0 + PY1) / 2
    cajas("pas", [((2.6, .08, 2.6), (XD + g + 1.3, PY0 - .04, 1.3)), ((2.6, .08, 2.6), (XD + g + 1.3, PY1 + .04, 1.3)), ((.08, 1.4, 2.6), (XD + g + 2.64, yp, 1.3)), ((2.7, 1.32, .08), (XD + g + 1.3, yp, 2.44))], M["pasillo"])
    caja("pas_s", (2.9, 1.18, .05), (XD + 1.42, yp, -.0275), M["suelo"])
    cajas("pas_m", [((.20, .08, PZ + .08), (XD + .04, PY0, (PZ + .08) / 2)), ((.20, .08, PZ + .08), (XD + .04, PY1, (PZ + .08) / 2)), ((.20, PY1 - PY0 - .08, .08), (XD + .04, yp, PZ + .036))], M["negro2"], bisel=.008)
    o = luz("L_pas", "AREA", (XD + 1.2, yp, 2.36), 32, "#FFD29A", (0, G(-28), 0), shape="RECTANGLE", size=1.8, size_y=.9)
    o.data.specular_factor = .3
    caja("sa_c", (.040, .56, .20), (XD - .020, yp, 2.60), M["salida"], bisel=.006); _texto("SALIDA", .100, (XD - .0415, yp + .040, 2.60), M["salida_t"], "-x", n="r_salida")
    malla("sa_f", [(XD - .0415, yp - .215, 2.630), (XD - .0415, yp - .215, 2.570), (XD - .0415, yp - .250, 2.600)], [(0, 1, 2)], M["salida_t"])
    # --- techo: oscuro, con vigas, conducto, bandeja y lámparas lineales por zonas ---
    caja("techo", (w + .4, d + .4, .10), (cx, cy, ALTO + .05), M["techo"])
    cajas("vigas", [((w, .16, .20), (cx, y, ALTO - .10)) for y in (-1.25, 1.15, 3.55, 5.95, 8.35)], M["viga"], bisel=.01).visible_shadow = False
    cilindro("conducto", .17, d, (-3.25, cy, 2.80), M["tubo"], rot=(math.pi / 2, 0, 0), lados=20).visible_shadow = False
    cajas("con_a", [((.37, .035, .37), (-3.25, YC + .8 + i * 1.6, 2.80)) for i in range(8)], M["viga"], bisel=.05).visible_shadow = False
    cajas("bandeja", [((.24, d, .012), (.62, cy, 2.86)), ((.012, d, .05), (.505, cy, 2.885)), ((.012, d, .05), (.735, cy, 2.885))], M["tubo"]).visible_shadow = False
    cajas("band_c", [((.03, d, .025), (.56 + i * .045, cy, 2.879)) for i in range(4)], M["negro"]).visible_shadow = False
    ZL, lx = 2.60, (-.90, -5.60, 1.80)
    cu = [[] for _ in range(4)]
    for z in range(4):
        y = .35 + z * 2.4
        cajas(f"lamp_c{z}", [((.085, 2.02, .060), (x, y, ZL)) for x in lx], M["negro"], bisel=.006).visible_shadow = False
        cajas(f"lamp{z}", [((.062, 1.98, .010), (x, y, ZL - .0325)) for x in lx], M["lampara"][z]).visible_shadow = False
        cu[z] = [((.004, .004, ALTO - ZL), (x, y + s * .85, (ALTO + ZL) / 2)) for x in lx for s in (-1, 1)]
    cajas("lamp_h", sum(cu, []), M["negro"])
    # --- columna de hormigón con el reloj y un cartel ---
    colx, coly = 1.20, 3.75
    caja("columna", (.38, .38, ALTO), (colx, coly, ALTO / 2), mat("of_hormigon", "#8E8A83", .9), bisel=.018); caja("col_z", (.40, .40, .10), (colx, coly, .05), M["negro2"], bisel=.006)
    R["reloj"] = _reloj(M, hora)
    caja("ct_p", (.27, .008, .37), (colx, 3.5555, 1.52), M["mostaza"], bisel=.001); _texto("LOS", .046, (colx, 3.5505, 1.655), M["negro"]); _texto("VIERNES", .052, (colx, 3.5505, 1.598), M["negro"])
    _texto("NO SE", .046, (colx, 3.5505, 1.520), M["negro"]); _texto("TOCA", .064, (colx, 3.5505, 1.455), M["rojo"]); _texto("NADA", .064, (colx, 3.5505, 1.390), M["rojo"])
    # --- sala de cristal ---
    _sala_cristal(M, R)
    # --- plantas ---
    p0, p1 = planta(M, 0), planta(M, 1)
    for m, x, y, r, e in ((p0, 2.24, 3.95, .4, 1.0), (p1, XD - .30, 2.92, 1.0, 1.0), (p0, XI + .55, 1.25, 2.1, 1.1), (p1, XI + .55, 3.75, .2, 1.15), (p0, XI + .55, 6.1, 3.0, 1.0), (p1, -3.55, YF - .45, .2, 1.1), (p0, -.95, YF - .42, 1.2, 1.15), (p1, XD - .42, YF - .38, .2, .9), (p1, XD - .35, .30, .7, .95)):
        pon("planta", m, (x, y, 0), (0, 0, r)).scale = (e,) * 3
    # --- detrás de ti: estantería baja y pizarra ---
    caja("es_c", (2.8, .36, .90), (-1.2, YC + .20, .45), M["roble"], bisel=.006)
    cajas("es_h", [((.86, .02, .38), (-2.12 + i * .92, YC + .382, .245 + j * .42)) for i in range(3) for j in range(2)], M["negro2"])
    cajas("es_l", [((.028 + .012 * (i % 3), .02, .20 + .03 * (i % 4)), (-2.45 + i * .045 + (i // 7) * .62, YC + .400, .06 + .10 + .015 * (i % 4))) for i in range(21)], M["papel"], bisel=.002)
    caja("pi_m", (2.4, .03, 1.1), (-1.2, YC + .016, 1.70), M["acero"], bisel=.006); caja("pi_b", (2.34, .008, 1.04), (-1.2, YC + .034, 1.70), M["blanco"])
    return R


def _aparador(M):
    """mueble bajo la pantalla grande: impresora, cajas y cosas"""
    caja("ap_c", (3.4, .42, .62), (MU_C.x, YF - .27, .35), M["blanco"], bisel=.006); caja("ap_t", (3.44, .45, .026), (MU_C.x, YF - .27, .674), M["roble"], bisel=.004)
    cajas("ap_p", [((.82, .014, .54), (MU_C.x - 1.26 + i * .84, YF - .487, .35)) for i in range(4)], M["fieltro3"], bisel=.004)
    x = MU_C.x - 1.2
    caja("im_c", (.46, .38, .24), (x, YF - .27, .81), M["acero"], bisel=.02); caja("im_t", (.42, .30, .05), (x, YF - .27, .945), M["grafito"], bisel=.012); caja("im_r", (.30, .02, .035), (x, YF - .462, .78), M["negro"]); caja("im_l", (.05, .006, .025), (x + .15, YF - .463, .89), M["led"])
    cajas("ap_x", [((.32, .26, .16), (MU_C.x + .15, YF - .26, .77)), ((.26, .22, .12), (MU_C.x + .17, YF - .27, .912))], M["carton"], bisel=.004)
    cajas("ap_l", [((.035, .17, .22 + .02 * (i % 3)), (MU_C.x + 1.0 + i * .040, YF - .26, .80 + .01 * (i % 3))) for i in range(9)], M["petroleo"], bisel=.003)


def _reloj(M, hora):
    """reloj redondo en la columna; hora(t) = segundos desde medianoche"""
    r = vacio("reloj", RELOJ)
    cilindro("re_c", .185, .040, (0, -.001, 0), M["negro"], r, (math.pi / 2, 0, 0), 48, bisel=.006)
    cilindro("re_f", .168, .004, (0, -.0225, 0), M["blanco"], r, (math.pi / 2, 0, 0), 48)
    cajas("re_m", [((.011 if i % 3 == 0 else .006, .002, .030 if i % 3 == 0 else .016), (.148 * math.sin(a), -.0252, .148 * math.cos(a)), Matrix.Rotation(a, 4, "Y")) for i, a in ((i, i * math.pi / 6) for i in range(12))], M["negro"], r)
    ag = {}
    for n, l, a, y, m in (("h", .092, .014, -.0275, "negro"), ("m", .138, .009, -.0310, "negro"), ("s", .145, .0035, -.0345, "rojo")):
        e = ag[n] = vacio("re_" + n, (0, y, 0), r)
        caja("re_ag" + n, (a, .0025, l + .022), (0, 0, l / 2 - .011), M[m], e)
    cilindro("re_e", .010, .008, (0, -.0365, 0), M["rojo"], r, (math.pi / 2, 0, 0), 16)
    for n, per in (("h", 43200), ("m", 3600), ("s", 60)):
        v = [(0, (math.floor(hora(t)) if n == "s" else hora(t)) / per * 2 * math.pi, 0) for t in TT]
        if max(x[1] for x in v) - min(x[1] for x in v) < 1e-6:
            ag[n].rotation_euler = v[0]
        else:
            curva(ag[n], "rotation_euler", v)
    return r


def _sala_cristal(M, R):
    cx, cy, H = (SX0 + SX1) / 2, (SY0 + SY1) / 2, 2.72
    caja("sc_f", (SX1 - SX0, .10, ALTO), (cx, SY1 + .05, ALTO / 2), M["petroleo2"])
    # dintel macizo hasta el techo, perfiles negros y cristales
    cajas("sc_d", [((.09, SY1 - SY0, ALTO - H), (SX0, cy, (ALTO + H) / 2)), ((SX1 - SX0 - .045, .09, ALTO - H), (cx + .0225, SY0, (ALTO + H) / 2))], M["viga"])
    P = [((.055, .055, H), (SX0, y, H / 2)) for y in (SY0, SY0 + 1.0, SY0 + 2.0, SY0 + 3.0, SY1 - .03)] + [((.055, .055, H), (x, SY0, H / 2)) for x in (SX0 + .80, SX0 + 1.58, SX1 - .03)]
    P += [((.05, SY1 - SY0, .05), (SX0, cy, H - .025)), ((SX1 - SX0, .05, .05), (cx, SY0, H - .025)), ((.05, SY1 - SY0, .06), (SX0, cy, .03)), ((SX1 - SX0, .05, .06), (cx, SY0, .03)), ((.04, 1.0, .04), (SX0, SY0 + 1.5, 2.12))]
    cajas("sc_p", P, M["negro2"], bisel=.005)
    v = [malla("sc_v1", [(SX0, SY0, .06), (SX0, SY1, .06), (SX0, SY1, H - .05), (SX0, SY0, H - .05)], [(0, 1, 2, 3)], M["cristal"]), malla("sc_v2", [(SX0, SY0, .06), (SX1, SY0, .06), (SX1, SY0, H - .05), (SX0, SY0, H - .05)], [(0, 1, 2, 3)], M["cristal"]),
         cajas("sc_vi", [((.004, SY1 - SY0 - .06, .26), (SX0 - .006, cy, 1.16)), ((SX1 - SX0 - .06, .004, .26), (cx, SY0 - .006, 1.16))], M["vinilo"])]
    for o in v:
        o.visible_shadow = False
    caja("sc_t", (.03, .024, .55), (SX0 - .040, SY0 + 1.90, 1.05), M["inox"], bisel=.008); cajas("sc_t2", [((.030, .016, .016), (SX0 - .015, SY0 + 1.90, 1.05 + s * .21)) for s in (-1, 1)], M["inox2"])
    _texto("SALA 1", .125, (SX0 + .37, SY0 - .010, 1.84), M["blanco"], n="r_sala")
    # post-its pegados al cristal, en columnas como un tablero de tareas
    rnd = random.Random(21)
    for m in ("postit", "postit2", "postit3"):
        cajas("sc_n" + m, [((.082, .003, .082), (SX0 + .92 + i * .105 + (i // 2) * .03, SY0 - .0022, 1.90 - j * .105 + rnd.uniform(-.006, .006)), Matrix.Rotation(rnd.uniform(-.08, .08), 4, "Y")) for i in range(6) for j in range(4) if (i * 7 + j * 5 + i * j) % 4 == ("postit", "postit2", "postit3").index(m)], M[m])
    # dentro: mesa, sillas, pizarra al fondo y pantalla en la pared
    caja("sc_mt", (1.05, 2.3, .040), (cx + .02, cy, .73), M["roble"], bisel=.006); cajas("sc_mp", [((.50, .08, .70), (cx + .02, cy + s * .75, .355)) for s in (-1, 1)], M["negro2"], bisel=.01); cajas("sc_mb", [((.62, .12, .02), (cx + .02, cy + s * .75, .010)) for s in (-1, 1)], M["negro2"])
    si = bpy.data.meshes.get("silla") or silla_malla(M)
    for i, (sx, y) in enumerate(((-1, -.72), (-1, .05), (-1, .80), (1, -.68), (1, .10), (1, .78))):
        pon("silla_s", si, (cx + .02 + sx * .82, cy + y, 0), (0, 0, -sx * math.pi / 2 + (.35, -.2, .1, -.15, .5, -.1)[i]))
    caja("sc_pm", (1.76, .025, 1.06), (cx - .05, SY1 - .013, 1.62), M["acero"], bisel=.006); caja("sc_pb", (1.70, .008, 1.00), (cx - .05, SY1 - .030, 1.62), M["blanco"])
    y = SY1 - .036
    Z = lambda x, z: (cx - .05 + x, y, 1.62 + z)
    Z2 = lambda x, z: (cx - .05 + x, y - .0012, 1.62 + z)
    cajas("sc_d1", [((.30, .003, .008), Z(x, z + s * .085)) for x, z in ((-.55, .25), (0, .25), (.55, .25), (0, -.18)) for s in (-1, 1)] + [((.008, .003, .17), Z(x + s * .15, z)) for x, z in ((-.55, .25), (0, .25), (.55, .25), (0, -.18)) for s in (-1, 1)], M["azul"])
    cajas("sc_d2", [((.25, .003, .008), Z2(-.275, .25)), ((.25, .003, .008), Z2(.275, .25)), ((.008, .003, .26), Z2(0, .035))] + [((.22 - .03 * i, .003, .010), Z2(-.62, -.10 - i * .055)) for i in range(4)], M["rojo"])
    cajas("sc_d3", [((.18, .003, .010), Z(x, .25 + s * .02)) for x in (-.55, 0, .55) for s in (-1, 1)] + [((.26, .003, .010), Z(.55, -.12 - i * .06)) for i in range(4)], M["negro2"])
    caja("sc_tv", (.045, 1.30, .76), (SX1 - .024, cy, 1.55), M["negro"], bisel=.006)
    R["tv_sala"] = pantalla_plana("tv_sala", 1.24, .698, M["tira"], Matrix.Translation((SX1 - .048, cy, 1.55)) @ Matrix.Rotation(-math.pi / 2, 4, "Z")); R["tv_sala"]["estado"] = 3.0
    caja("sc_lc", (.085, 2.0, .06), (cx, cy, 2.52), M["negro"], bisel=.006); caja("sc_l", (.062, 1.96, .010), (cx, cy, 2.4875), M["lamp_sala"]).visible_shadow = False
    cajas("sc_lh", [((.004, .004, ALTO - 2.55), (cx, cy + s * .8, (ALTO + 2.55) / 2)) for s in (-1, 1)], M["negro"])


def abre_ascensor(R, tramos, dur=.9):
    """tramos = [(segundo en que se abre, segundo en que se cierra)]"""
    ab = lambda t: max([ss(a, a + dur, t) * (1 - ss(b, b + dur, t)) for a, b in tramos] or [0])
    for s, h in R["hojas"]:
        curva(h, "location", [(h.location.x, ASC_Y + s * (ASC_W / 4 + (ASC_W / 2 - .02) * ab(t)), 0) for t in TT])
    R["asc_abierto"] = ab


# ---------------------------------------------------------------- tu sitio
def tu_sitio(M, m_pant, m_monitor=None, m_movil=None):
    R = {}
    junta_ = _mesa(M)
    pon("tu_mesa", junta("tu_mesa", junta_))
    caja("tu_tapete", (.500, .385, .0024), (0, .505, MESA + .0014), M["tapete"], bisel=.0008)
    # --- ThinkPad ---
    b = vacio("tu_tp", BISAGRA)
    tp = R["tp"] = TPAD.thinkpad(m_pant, b)
    tp["tapa"].rotation_euler.x = -G(APERTURA)
    tp["luz_led"].data.energy = 0
    bsdf(tp["mats"]["letra"]).inputs["Base Color"].default_value = (*srgb("#C9CDD2"), 1)
    cajas("tp_pies", [((.045, .010, .0016), (s * .125, y, -.0143)) for s in (-1, 1) for y in (-.015, -.215)], M["goma"], b)
    # --- monitor grande a la derecha ---
    r = vacio("tu_monitor"); r.matrix_local = MO_M
    monitor(M, r, MO_W, MO_H)
    _pie_monitor(M, MO_C.x, MO_C.y, MO_C.z, G(MO_GIRO), "grafito")[0].parent.name = "tu_pie"
    R["monitor"] = pantalla_plana("tu_monitor_p", MO_W, MO_H, m_monitor or mat_relleno("mon_rel", 3, 1.15), MO_M)
    cajas("mo_pi", [((.050, .002, .050), (-.24, -.0022, -MO_H / 2 - .026))], M["postit"], r)
    # base con conexiones detrás, con sus cables
    caja("do_c", (.060, .21, .030), (.215, .905, MESA + .0155), M["grafito"], rot=(0, 0, .12), bisel=.006); caja("do_l", (.004, .004, .003), (.200, .801, MESA + .020), M["led"])
    cable("do_1", [(.171, .600, MESA + .0115), (.200, .612, MESA + .0070), (.208, .700, MESA + .0050), (.206, .802, MESA + .014)], .0022, M["goma"])
    cable("do_2", [(.232, 1.004, MESA + .014), (.250, 1.06, MESA + .010), (.33, 1.085, MESA + .004), (.40, 1.105, MESA - .02), (.40, 1.112, MESA - .12)], .0026, M["goma"])
    # --- móvil en su soporte: vacío en el centro de la pantalla ---
    v = R["movil"] = vacio("tu_movil"); v.matrix_local = MV_M
    caja("mv_c", (MV_W + .006, .0080, MV_H + .006), (0, .0048, 0), M["negro"], v, bisel=.0035, seg=3)
    R["movil_p"] = pantalla_plana("mv_p", MV_W, MV_H, m_movil or _movil_relleno(), Matrix.Identity(4), v)
    s = vacio("mv_sop", (MV_C.x, MV_C.y, MESA), rot=(0, 0, G(-22)))
    caja("mv_s1", (.080, .090, .008), (0, .030, .0045), M["inox2"], s, bisel=.003); caja("mv_s2", (.050, .006, .130), (0, .0275, .073), M["inox2"], s, (G(-24), 0, 0), bisel=.002); caja("mv_s3", (.060, .022, .006), (0, -.030, .0165), M["inox2"], s, (G(-24), 0, 0), bisel=.002)
    caja("mv_s4", (.060, .040, .006), (0, -.012, .0100), M["inox2"], s, bisel=.002)
    # --- lo tuyo ---
    R["taza"] = taza(M, -.345, .640, m="petroleo", rot=2.5, nombre="tu_taza")
    p = pon("tu_planta", planta(M, 2), (-.640, .985, MESA), (0, 0, .4)); p.scale = (1.55,) * 3
    pon("tu_cascos", junta("tu_cascos", _cascos(M, -.775, .80)))
    pon("tu_libreta", junta("tu_libreta", [caja("lb_c", (.155, .215, .012), (0, 0, .0065), M["negro2"], bisel=.002), caja("lb_h", (.147, .207, .007), (.002, 0, .0105), M["papel"]), caja("lb_t", (.155, .215, .002), (0, 0, .0152), M["negro2"], bisel=.001), caja("lb_g", (.006, .216, .0165), (.060, 0, .0084), M["coral"]),
                                         cilindro("lb_b", .0045, .142, (-.012, -.012, .0210), M["inox"], rot=(math.pi / 2, 0, -.45), lados=10), cilindro("lb_b2", .0048, .030, (-.0355, .0377, .0210), M["azul"], rot=(math.pi / 2, 0, -.45), lados=10)]), (-.565, .560, MESA), (0, 0, .16))
    pon("tu_botella", junta("tu_botella", _botella(M, -.500, 1.030, "petroleo")))
    pato(M, .125, .955, .5)
    for x, y, a in ((-.71, .60, .3),):
        caja("tj", (.054, .086, .0012), (x, y, MESA + .0008), M["blanco"], rot=(0, 0, a), bisel=.0004); caja("tj_f", (.024, .030, .0008), (x - .003, y + .012, MESA + .0018), M["azul"], rot=(0, 0, a))
        cable("tj_c", [(x - .015, y + .040, MESA + .003), (x - .06, y + .12, MESA + .003), (x + .01, y + .17, MESA + .003), (x + .05, y + .10, MESA + .003), (x - .002, y + .042, MESA + .004)], .0022, M["coral"])
    # --- silla con la chaqueta (se ve al levantarte) y mochila en la cajonera de al lado, lista para irse ---
    s = R["silla"] = pon("tu_silla", bpy.data.meshes.get("silla") or silla_malla(M), (0, -.06, 0), (0, 0, .06))
    pon("tu_chaqueta", chaqueta_malla(M), padre=s)
    caja("tc_c", (.40, .50, .50), (1.150, .30, .30), M["cajon"], bisel=.008); caja("tc_co", (.40, .50, .040), (1.150, .30, .5705), M["fieltro1"], bisel=.014, seg=3)
    cajas("tc_f", [((.385, .016, .225), (1.150, .043, .175 + i * .235)) for i in range(2)], M["cajon2"], bisel=.004); cajas("tc_a", [((.12, .012, .012), (1.150, .031, .255 + i * .235)) for i in range(2)], M["gris2"]); cajas("tc_r", [((.04, .04, .05), (1.150 + a * .16, .30 + b * .20, .025)) for a in (-1, 1) for b in (-1, 1)], M["goma"])
    R["mochila"] = pon("tu_mochila", mochila_malla(M), (1.150, .31, .5905), (0, 0, G(-62)))
    return R


def _movil_relleno():
    L = Lienzo(280, 600, "#1A2742")
    g = np.linspace(0, 1, 600, dtype=np.float32)[:, None, None]
    L.a[:] = _lin("#152238") * (1 - g) + _lin("#6B4A72") * g
    for x in (.20, .36, .57, .73): L.r(x, .15, .10, .075, "#FFFFFF")
    L.r(.485, .165, .03, .013, "#FFFFFF"); L.r(.485, .195, .03, .013, "#FFFFFF"); L.r(.30, .25, .40, .012, "#C9D2E4")
    for i in range(2):
        L.r(.07, .42 + i * .145, .86, .12, "#E8ECF4"); L.r(.11, .445 + i * .145, .15, .070, ("#5B5FC7", "#3C8C57")[i]); L.r(.31, .45 + i * .145, .35, .018, "#2B3140"); L.r(.31, .485 + i * .145, .52, .014, "#7A8292")
    L.r(.36, .955, .28, .008, "#FFFFFF")
    return _mat_imagen("movil_rel", _imagen("im_movil", L.a), 1.0)


def pato(M, x, y, r):
    """el pato de goma al que se le explican los errores"""
    pon("pato", junta("pato", [caja("pa_c", (.050, .066, .036), (0, 0, .0185), M["pato"], bisel=.013, seg=3), caja("pa_h", (.036, .036, .034), (0, -.018, .050), M["pato"], bisel=.011, seg=3), caja("pa_o", (.022, .022, .018), (0, .032, .036), M["pato"], rot=(.6, 0, 0), bisel=.006),
                               caja("pa_p", (.020, .018, .007), (0, -.040, .046), M["pico"], bisel=.0025)] + [caja("pa_e", (.004, .005, .006), (s * .0168, -.027, .055), M["negro"]) for s in (-1, 1)]), (x, y, MESA), (0, 0, r))


# ---------------------------------------------------------------- compañeros
MUSLO, PIERNA, BRAZO, ANTEB = .42, .42, .285, .255
V_ANDA, ZANCADA = 1.25, .60


def _orienta(a, b, arriba):
    """cuaternión con +Y de a a b y +Z lo más cerca posible de 'arriba'"""
    y = (V3(b) - V3(a)).normalized()
    z = V3(arriba) - y * V3(arriba).dot(y)
    z = z.normalized() if z.length > 1e-4 else y.orthogonal().normalized()
    return Matrix((y.cross(z), y, z)).transposed().to_quaternion()


def _dos(a, b, l1, l2, polo):
    """codo o rodilla entre a y b; devuelve (articulación, extremo alcanzable)"""
    a, b = V3(a), V3(b)
    d = b - a
    L = max(1e-4, min(d.length, (l1 + l2) * .998))
    u = d.normalized()
    x = (l1 * l1 - l2 * l2 + L * L) / (2 * L)
    p = V3(polo) - u * V3(polo).dot(u)
    p = p.normalized() if p.length > 1e-5 else u.orthogonal().normalized()
    return a + u * x + p * math.sqrt(max(l1 * l1 - x * x, 0)), a + u * L


ROPA = ["#C9962F", "#2F6E70", "#E7E2D6", "#33466B", "#B7563D", "#6B7A4B", "#8C86A8", "#A9B4BE", "#7C3F4C", "#4B7FA8"]
PANT_ = ["#2B3342", "#3B3B40", "#5B5348", "#28303A", "#6A6F76"]
PELO = ["#241712", "#4E3220", "#15120F", "#9C6F36", "#76706A", "#7A3B22"]
PIEL_ = ["#E0BBA3", "#D3AA90", "#B08870", "#E8C9B4", "#94705C"]      # más claras que en los otros capítulos: con la luz de la mañana salían naranjas


def persona(M, n, ropa=None, pelo=None, piel=None, peinado=None, gafas=None, barba=None, mochila=False):
    """personaje de bloques con cara pintada. Mira a +Y; raíz en el suelo bajo la cadera"""
    rnd = random.Random(100 + n)
    f = lambda v, l: v if v is not None else rnd.choice(l)
    c, pa = mat(f"pe{n}_ropa", f(ropa, ROPA), .92), mat(f"pe{n}_pant", rnd.choice(PANT_), .92)
    k = mat(f"pe{n}_piel", f(piel, PIEL_), .75); h = mat(f"pe{n}_pelo", f(pelo, PELO), .85)
    col = tuple(x * .72 for x in bsdf(c).inputs["Base Color"].default_value[:3]); c2 = mat(f"pe{n}_ropa2", col, .92)
    col = tuple(x * .55 for x in bsdf(k).inputs["Base Color"].default_value[:3]); k2 = mat(f"pe{n}_labio", (col[0], col[1] * .7, col[2] * .7), .8)
    ojo, iris, boca, za = M["blanco"], M["negro"], mat(f"pe{n}_boca", "#3A0D10", .8), M["negro2"] if rnd.random() < .5 else M["blanco"]
    peinado, gafas, barba = f(peinado, [0, 1, 2, 3, 0, 1]), f(gafas, [False, False, True]), f(barba, [False, False, False, True]) and peinado != 1
    r = vacio(f"pe{n}")
    P = dict(raiz=r, n=n)
    P["torso"] = pon(f"pe{n}_torso", junta(f"pe{n}_t", [caja("a", (.345, .225, .15), (0, 0, .02), pa, bisel=.035, seg=3), caja("a", (.400, .235, .44), (0, 0, .285), c, bisel=.055, seg=3), caja("a", (.355, .228, .045), (0, 0, .085), c2, bisel=.012),
                                                   caja("a", (.125, .125, .10), (0, 0, .535), k, bisel=.02), caja("a", (.185, .175, .045), (0, .0, .500), c2, bisel=.016)]), padre=r)
    ca = [caja("a", (.232, .222, .272), (0, 0, .140), k, bisel=.020, seg=3), caja("a", (.034, .030, .046), (0, .118, .122), k, bisel=.009)]
    ca += [caja("a", (.022, .045, .060), (s * .124, -.004, .140), k, bisel=.008) for s in (-1, 1)]
    ca += [caja("a", (.044, .006, .038), (s * .054, .1115, .170), ojo, bisel=.002) for s in (-1, 1)] + [caja("a", (.021, .004, .026), (s * .053, .1155, .168), iris, bisel=.001) for s in (-1, 1)]
    h2 = mat(f"pe{n}_pelo2", tuple(min(1, x * 1.14 + .001) for x in bsdf(h).inputs["Base Color"].default_value[:3]), .85)
    mm = lambda q: h2 if q else h
    def nuca(z1, larg, y=-.088, k_=4, an=.248):
        """melena por detrás: una base y mechones de largos distintos que apenas sobresalen"""
        return [caja("a", (an - .004, .074, larg * .94), (0, y + .002, z1 - larg * .47), h, bisel=.022, seg=3)] + [caja("a", (an / k_ * 1.10, .030, L), (-an / 2 + an / k_ * (i + .5), y - .026 + .004 * (i % 2), z1 - .02 - L / 2), mm(i % 2), rot=(0, rnd.uniform(-.025, .025), 0), bisel=.012, seg=3) for i in range(k_) for L in ((larg - .02) * rnd.uniform(.86, 1.04),)]
    def copete(z, k_=5, an=.240, y=.0, alto=.075, fondo=.225):
        return [caja("a", (an / k_ + .008, fondo * rnd.uniform(.92, 1.02), alto + rnd.uniform(-.006, .016)), (-an / 2 + an / k_ * (i + .5), y, z), mm(i % 3 == 0), rot=(rnd.uniform(-.04, .06), rnd.uniform(-.06, .06), 0), bisel=.020, seg=3) for i in range(k_)]
    if peinado == 0:                                         # corto con flequillo a mechones
        ca += copete(.268) + nuca(.285, .185) + [caja("a", (.050, .036, .052 + .014 * (i % 2)), (-.086 + i * .043, .104, .262 - .004 * (i % 2)), mm(i % 2), rot=(0, .28, 0), bisel=.011) for i in range(5)] + [caja("a", (.020, .10, .085), (s * .119, -.035, .215), h, bisel=.007) for s in (-1, 1)]
    elif peinado == 1:                                       # media melena
        ca += copete(.272, an=.252, alto=.070, fondo=.235) + nuca(.300, .290, y=-.082, k_=4, an=.246) + [caja("a", (.12, .036, .050), (-.056, .106, .256), h2, rot=(0, -.30, 0), bisel=.014), caja("a", (.10, .034, .046), (.066, .106, .260), h, rot=(0, .34, 0), bisel=.013)]
        ca += [caja("a", (.030, .078, .27 + .03 * i), (s * .126, -.055 + i * .062, .130 + .012 * i), mm(i), rot=(0, s * .05, 0), bisel=.013) for s in (-1, 1) for i in (0, 1)]
    elif peinado == 2:                                       # moño
        ca += copete(.262, alto=.062, fondo=.230) + nuca(.275, .165, y=-.082) + [caja("a", (.110, .105, .100), (0, -.085, .335), h, rot=(.1, .3, 0), bisel=.036, seg=3), caja("a", (.070, .070, .030), (0, -.080, .292), h2, bisel=.012), caja("a", (.030, .030, .060), (.052, -.10, .365), h2, rot=(.4, .7, 0), bisel=.010)] + [caja("a", (.020, .12, .10), (s * .119, -.030, .210), h, bisel=.007) for s in (-1, 1)]
    else:                                                    # rapado por los lados, alto por arriba
        ca += copete(.292, k_=4, an=.215, y=.006, alto=.095, fondo=.215) + [caja("a", (.238, .050, .145), (0, -.092, .205), h, bisel=.018)] + [caja("a", (.014, .13, .085), (s * .1165, -.030, .215), h, bisel=.005) for s in (-1, 1)]
    if barba:
        ca += [caja("a", (.238, .150, .085), (0, .044, .030), h, bisel=.016), caja("a", (.10, .012, .018), (0, .116, .092), h, bisel=.004)]
    if gafas:
        ca += [cajas("a", [((.064, .005, .005), (s * .055, .1235, .170 + q * .026)) for s in (-1, 1) for q in (-1, 1)] + [((.005, .005, .055), (s * .055 + q * .031, .1235, .170)) for s in (-1, 1) for q in (-1, 1)] + [((.050, .005, .005), (0, .1235, .176)), ((.004, .13, .006), (.121, .060, .180)), ((.004, .13, .006), (-.121, .060, .180))], M["negro"])]
    P["cab"] = pon(f"pe{n}_cab", junta(f"pe{n}_c", ca), padre=r)
    # cejas y bocas: tres gestos que se encienden y apagan
    P["cara"] = {}
    for g, zc, rc in (("normal", .206, 0), ("sonrisa", .209, .10), ("susto", .222, .28), ("verg", .223, .34), ("verg2", .221, .20)):
        o = [caja("a", (.052, .008, .012), (s * .054, .1135, zc), h, rot=(0, -s * rc, 0), bisel=.003) for s in (-1, 1)]
        if g == "normal":
            o.append(caja("a", (.062, .004, .009), (0, .1125, .066), k2, bisel=.001))
        elif g == "sonrisa":
            o += [caja("a", (.050, .004, .010), (0, .1125, .058), k2, bisel=.001)] + [caja("a", (.026, .004, .010), (s * .034, .1125, .066), k2, rot=(0, -s * .6, 0), bisel=.001) for s in (-1, 1)]
        elif g == "verg":                                    # vergüenza ajena: dientes apretados y las comisuras hacia abajo
            o += [caja("a", (.092, .005, .034), (0, .1118, .056), k2, bisel=.003), caja("a", (.082, .005, .023), (0, .1136, .056), ojo, bisel=.002), cajas("a", [((.0022, .002, .023), (x * .0165, .1164, .056)) for x in (-2, -1, 0, 1, 2)] + [((.082, .002, .0022), (0, .1164, .056))], k2)]
            o += [caja("a", (.018, .004, .010), (s * .051, .1125, .040), k2, rot=(0, s * .75, 0), bisel=.001) for s in (-1, 1)]
        elif g == "verg2":                                   # boca pequeña, torcida y cerrada
            o += [caja("a", (.036, .005, .011), (.012, .1125, .058), k2, rot=(0, .16, 0), bisel=.002)]
        else:
            o += [caja("a", (.058, .005, .050), (0, .1118, .058), k2, bisel=.002), caja("a", (.046, .005, .038), (0, .1135, .057), boca, bisel=.001), caja("a", (.040, .003, .009), (0, .1165, .071), ojo)]
        P["cara"][g] = pon(f"pe{n}_{g}", junta(f"pe{n}_{g}", o), padre=P["cab"])
    P["parp"] = pon(f"pe{n}_parp", junta(f"pe{n}_pp", [caja("a", (.050, .007, .042), (s * .054, .1155, .170), k, bisel=.001) for s in (-1, 1)]), padre=P["cab"])
    # miembros: cada uno sale hacia +Y desde su articulación
    P["br"], P["an"], P["mu"], P["pi"], P["pie"] = {}, {}, {}, {}, {}
    for s in (-1, 1):
        P["br"][s] = pon(f"pe{n}_b{s}", junta("b", [caja("a", (.098, BRAZO + .06, .098), (0, BRAZO / 2, 0), c, bisel=.026, seg=3)]), padre=r)
        P["an"][s] = pon(f"pe{n}_a{s}", junta("a", [caja("a", (.086, ANTEB, .086), (0, ANTEB / 2 - .01, 0), c, bisel=.022, seg=3), caja("a", (.092, .035, .092), (0, ANTEB - .035, 0), c2, bisel=.012), caja("a", (.078, .105, .040), (0, ANTEB + .045, 0), k, bisel=.014, seg=3), caja("a", (.022, .055, .024), (-s * .046, ANTEB + .030, .004), k, rot=(0, 0, s * .45), bisel=.008)]), padre=r)
        P["mu"][s] = pon(f"pe{n}_m{s}", junta("m", [caja("a", (.138, MUSLO + .09, .138), (0, MUSLO / 2, 0), pa, bisel=.036, seg=3)]), padre=r)
        P["pi"][s] = pon(f"pe{n}_p{s}", junta("p", [caja("a", (.112, PIERNA + .02, .112), (0, PIERNA / 2 - .01, 0), pa, bisel=.026, seg=3)]), padre=r)
        P["pie"][s] = pon(f"pe{n}_z{s}", junta("z", [caja("a", (.095, .245, .070), (0, .050, -.035), za, bisel=.024, seg=3), caja("a", (.098, .250, .018), (0, .050, -.064), M["goma"], bisel=.006)]), padre=r)
    mv = vacio("t"); P["tel"] = pon(f"pe{n}_tel", junta("tel", [caja("a", (.070, .145, .009), (0, ANTEB + .100, .030), M["negro"], bisel=.003), caja("a", (.062, .132, .001), (0, ANTEB + .100, .0352), mat(f"pe{n}_tpant", "#020203", .2, emit="#BFD6FF", fuerza=1.6))]), padre=P["an"][1]); bpy.data.objects.remove(mv)
    P["moch"] = pon(f"pe{n}_moch", mochila_malla(M), (0, -.215, .10), (0, 0, 0), P["torso"]) if mochila else None
    return P


def ruta_salida(x, y):
    """por detrás de su silla, pasillo de cemento y ascensor"""
    s = 1
    p = [(x + .16 * s, y - .16), (x + .62 * s, y - .62), (x + 1.05 * s, y - .84), (1.70, y - .84), (1.86, y - .60 if y < ASC_Y else y - 1.05), (1.86, ASC_Y + (.45 if y - .84 > ASC_Y else -.45)), (2.30, ASC_Y), (XD - .4, ASC_Y), (XD + .95, ASC_Y)]
    if y == FILAS[1]:
        p = [q for q in p[:4]] + [(2.6, ASC_Y - .10), (XD - .4, ASC_Y), (XD + .95, ASC_Y)]
    return p


class Camino:
    """polilínea con las esquinas redondeadas, por longitud"""

    def __init__(s, pts):
        q = []
        for a, b in zip(pts, pts[1:]):
            n = max(1, int(math.dist(a, b) / .03))
            q += [(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n) for i in range(n)]
        q = np.array(q + [pts[-1]])
        w = np.hanning(25); w /= w.sum()
        e = np.pad(q, ((12, 12), (0, 0)), "edge")
        s.q = np.stack([np.convolve(e[:, i], w, "valid") for i in range(2)], 1)
        s.l = np.r_[0, np.cumsum(np.hypot(*np.diff(s.q, axis=0).T))]
        s.largo = float(s.l[-1])

    def en(s, d):
        f = lambda d: V3((float(np.interp(d, s.l, s.q[:, 0])), float(np.interp(d, s.l, s.q[:, 1])), 0))
        v = f(min(s.largo, d + .12)) - f(max(0, d - .12))
        return f(d), math.atan2(-v.x, v.y)


def _giro(a, b):
    """de a a b por el camino corto"""
    return a + (b - a + math.pi) % (2 * math.pi) - math.pi


def _pose_base(x, y, s, t, f):
    """sentado, manos en el regazo"""
    return dict(x=x, y=y - .02, rz=0.0, h=.555 + .003 * math.sin(t * 1.6 + f), hy=-.05, lean=.02, tw=0.0, cp=.04, cy=0.0, mi=(-.13, .24, .68), md=(.13, .24, .68), pi=(-.12, .36, .075), pd=(.12, .33, .075), ii=0.0, id=0.0, polo=(.45, -.6, -.5), sx=0.0, sy=0.0, srz=0.0, tel=0.0)


def _mira_a(q, p, limite=1.25, reparto=.35):
    """gira cabeza (y un poco el torso) hacia un punto del mundo"""
    d = V3(p) - V3((q["x"], q["y"], q["h"] + .72))
    a = _giro(0, math.atan2(-d.x, d.y) - q["rz"])
    a = max(-limite * 1.3, min(limite * 1.3, a))
    q["tw"], q["cy"] = a * reparto, a * (1 - reparto)
    q["cp"] = max(-.5, min(.6, -math.atan2(d.z, math.hypot(d.x, d.y))))
    return q


def _accion(nom, arg, P, t, t0, pos, f, q0rz):
    """pose de cada acción en el segundo t (t0 = cuando empieza)"""
    x, y = pos
    u, n = t - t0, lambda s, fr=1.0: ruido(t + f * 3.1, s, fr)
    q = _pose_base(x, y, 0, t, f)
    if nom == "teclear":
        ac = ss(-.25, .1, n(3, .45))                            # ráfagas
        q.update(lean=.12 + .015 * n(1, .4), tw=.05 * n(2, .3), cp=.13 + .03 * n(4, .5), cy=.10 * n(5, .35), mi=(-.105 + .02 * n(6, 2), .345, .800 + .012 * ac * abs(math.sin(t * 15 + f))), md=(.105 + .02 * n(7, 2), .345, .800 + .012 * ac * abs(math.sin(t * 17 + f * 2))), polo=(.55, -.5, -.45))
    elif nom == "leer":                                      # mano al ratón y otra en la barbilla
        q.update(lean=.15 + .012 * n(1, .4), tw=.04 * n(2, .3), cp=.02 + .03 * n(4, .5), cy=.12 * n(5, .3), md=(.305 + .012 * n(6, .9), .345 + .010 * n(7, .8), .800), mi=(-.075, .235, 1.035 + .003 * n(8)), polo=(.5, -.2, -.7))
    elif nom == "movil":
        q.update(lean=-.03, cp=.50 + .02 * n(4, .6), cy=-.06 + .03 * n(5, .4), md=(.075, .285, .955 + .004 * n(6, 2)), mi=(-.12, .165, .695), tel=1.0, polo=(.55, -.4, -.7))
    elif nom == "hablar":
        q.update(lean=.04 + .02 * n(1, .6), md=(.20 + .05 * n(6, 1.1), .30, .90 + .07 * n(7, 1.3)), mi=(-.15, .26, .74 + .04 * n(8, .9)), cp=.03 + .05 * n(4, 1.2), cy=.08 * n(5, .8))
        if arg is not None:
            d = V3(arg) - V3((x, y, 0)); a = max(-2.4, min(2.4, math.atan2(-d.x, d.y)))
            q["rz"] = q["srz"] = a * .72; _mira_a(q, arg)
    elif nom in ("girarse", "girado", "susto"):              # "girado": ya está así, sin moverse (para después de un corte). gira la silla hacia el punto (por defecto, hacia ti)
        p = V3(arg) if arg is not None else OJO
        d = p - V3((x, y, 0)); a = math.atan2(-d.x, d.y)
        re = .085 * math.exp(-max(0, u - .52) * 6.5) * math.sin(max(0, u - .52) * 13) * (1 if a > 0 else -1) if u > .52 and nom == "girarse" else 0.0      # la silla se pasa un pelo y vuelve
        q["rz"] = q["srz"] = a * .80 + re
        q.update(lean=.06 + .010 * n(1, .5), md=(.16, .25, .70), mi=(-.14, .25, .70))
        _mira_a(q, p); q["cy"] += .03 * n(5, .5)
        g = P.get("manos", 0)                                # no todos hacen lo mismo mientras miran
        if g:
            H_ = Matrix.Translation((0, q["hy"], q["h"])) @ (rz(q["tw"]) @ rx(-q["lean"])).to_matrix().to_4x4() @ Matrix.Translation((0, 0, .575)) @ (rz(q["cy"]) @ rx(-q["cp"] + q["lean"])).to_matrix().to_4x4()
            if g == 1: q.update(md=tuple(H_ @ V3((.055, .235, .015))), polo=(.45, -.2, -.9))                            # se tapa la boca
            elif g == 2: q.update(md=tuple(H_ @ V3((.185, .115, .165))), polo=(.9, .1, -.6), cp=q["cp"] + .05)          # mano a la sien
            elif g == 3: q.update(md=(-.07, .215, .865), mi=(.07, .235, .835), polo=(.9, -.3, -.5), lean=-.02)          # brazos cruzados
            elif g == 4: q.update(md=(.10, .27, .93), mi=(-.10, .25, .72), polo=(.6, -.4, -.7))                         # la taza a medio camino
    elif nom in ("levantarse", "manos_cabeza", "celebrar"):
        q.update(h=.885 + .003 * math.sin(t * 1.7 + f), hy=0, y=y - .16, lean=.03 + .01 * n(1, .4), pi=(-.115, .015, .075), pd=(.115, -.015, .075), mi=(-.285, .045, .845), md=(.285, .045, .845), sy=-.40, polo=(.3, -1, 0), cp=.10)
        if arg is not None:
            d = V3(arg) - V3((x, y, 0)); a = max(-1.9, min(1.9, math.atan2(-d.x, d.y)))
            q["rz"] = a * .55; _mira_a(q, arg)
        if nom == "manos_cabeza":
            q.update(mi=(-.165, .02, 1.60 + .008 * n(8, 3)), md=(.165, .02, 1.60 + .008 * n(9, 3)), polo=(1, .25, .1)); q["cp"] += .06; q["cy"] += .16 * math.sin(u * 2.6)
        elif nom == "celebrar":
            b = abs(math.sin(u * 7)) * .05
            q.update(h=q["h"] + b, mi=(-.27, .06, 1.80 + b), md=(.27, .06, 1.80 + b), polo=(1, -.2, 0), cp=-.12, pi=(-.115, .015, .075 + b), pd=(.115, -.015, .075 + b))
    elif nom == "irse":
        ca, sl = P["camino"], .85                             # se gira con la silla, se levanta y anda
        k, d = ss(.05, sl, u), max(0.0, u - .70)
        d = V_ANDA * (d - .5 * (1 - math.exp(-d / .35)) * .35 * 2 if d > 0 else 0)
        d = max(0.0, min(ca.largo, d))
        p, rz_ = ca.en(d)
        a0 = -math.pi / 2                                     # hacia el pasillo
        rz_ = mezcla(a0, _giro(a0, rz_), ss(0, .5, d))
        sit = _pose_base(x, y, 0, t, f)
        q.update(x=mezcla(x, p.x, k), y=mezcla(y - .02, p.y, k), rz=rz_ * ss(0, .60, u) if u < .6 else rz_, h=mezcla(.555, .885, k), hy=mezcla(-.05, 0, k), lean=.05 + .38 * math.sin(math.pi * ss(0, sl, u)) * (u < sl), srz=a0 * ss(0, .60, u), sy=-.06 * k, cp=.02, cy=.05 * n(5, .5))
        an = ss(.02, .35, d) * (1 - ss(ca.largo - .3, ca.largo, d))
        ph = d / (2 * ZANCADA)                                # un ciclo = dos pasos; pie apoyado = va hacia atrás a la velocidad del cuerpo
        for s_, m, c_ in (("pi", "ii", 0.0), ("pd", "id", .5)):
            v = (ph + c_) % 1.0
            if v < .5:
                yy, zz, inc = ZANCADA * (.5 - v * 2), 0.0, .22 * (1 - ss(0, .09, v)) - .36 * ss(.36, .5, v)
            else:
                w = (v - .5) * 2
                yy, zz, inc = ZANCADA * (-.5 + ss(0, 1, w)), .085 * math.sin(math.pi * w), mezcla(-.36, .22, w)
            lado = -1 if s_ == "pi" else 1
            fin = (lado * .085, yy * an, .075 + zz * an + (max(0, -inc) * .165 + max(0, inc) * .076) * an)
            q[s_] = tuple(mezcla(a, b, k) for a, b in zip(sit[s_], fin)); q[m] = inc * an
        q["h"] += .018 * math.cos(ph * 4 * math.pi) * an
        ba = math.sin(ph * 2 * math.pi) * an
        q["tw"] = .07 * ba
        re = lambda l, s_: tuple(mezcla(a, b, k) for a, b in zip(l, (s_ * .275, .055 - s_ * .16 * ba, .860 + .02 * abs(ba))))
        q["mi"], q["md"], q["polo"] = re(sit["mi"], -1), re(sit["md"], 1), (.25, -1, 0)
    return q


def _mezcla_pose(a, b, k):
    r = {}
    for c in a:
        if isinstance(a[c], tuple):
            r[c] = tuple(mezcla(i, j, k) for i, j in zip(a[c], b[c]))
        elif c in ("rz", "srz"):
            r[c] = mezcla(a[c], _giro(a[c], b[c]) if abs(b[c] - a[c]) < math.pi else b[c], k)
        else:
            r[c] = mezcla(a[c], b[c], k)
    return r


DUR = {"levantarse": .75, "manos_cabeza": .60, "celebrar": .55, "girarse": .60, "girado": 1e-3, "susto": .35, "irse": .35}
GESTO = {"manos_cabeza": "susto", "susto": "susto", "celebrar": "sonrisa", "hablar": "habla"}


def _claves(idb, path, vals, f0, paso):
    """como curva(), con una clave cada 'paso' fotogramas y una sola si el canal no se mueve"""
    v = np.array(vals, np.float64)
    for i in range(v.shape[1]):
        c = v[:, i]
        fc = _fc_(idb, path, i)
        n = 1 if np.ptp(c) < 1e-5 else len(c)
        fc.keyframe_points.add(n)
        co = np.empty(2 * n); co[0::2] = f0 + np.arange(n) * paso; co[1::2] = c[:n]
        fc.keyframe_points.foreach_set("co", co)
        fc.keyframe_points.foreach_set("interpolation", [0 if any(f0 + j * paso < k_ <= f0 + (j + 1) * paso for k_ in FC) else 1 for j in range(n)])      # nada se mueve suave al cruzar un corte
        fc.update()


from piezas import _fc as _fc_


def companeros(M, pu, gente, desde=0.0, hasta=None, paso=2):
    """gente = [dict(sitio=(c, f), hace=[(t, acción[, punto])…], cara=[(t, gesto)…], y lo que acepta persona(): ropa, pelo, piel, peinado, gafas, barba, mochila)]
    Se calculan entre desde y hasta (cuando se les ve). 'paso' = una postura cada tantos fotogramas"""
    hasta = FFIN / FPS if hasta is None else hasta
    fs = list(range(round(desde * FPS), round(hasta * FPS) + paso, paso))
    out = []
    for n, g in enumerate(gente):
        ha = sorted([tuple(h) + (None,) * (3 - len(h)) for h in g["hace"]], key=lambda h: h[0])
        g2 = {k: v for k, v in g.items() if k in ("ropa", "pelo", "piel", "peinado", "gafas", "barba", "mochila")}
        P = persona(M, g.get("n", n), **g2)
        P["manos"] = g.get("manos", 0)
        if P["manos"] == 4:
            e = vacio("t"); taza(M, 0, 0, 0, m=("coral", "mostaza", "blanco")[n % 3], rot=0, padre=e, nombre="tz_mano"); bpy.context.view_layer.update()
            P["tz"] = pon("tz_mano", junta("tz_mano", [o for o in e.children_recursive if o.type == "MESH"]), (.0, ANTEB + .075, .030), (-.35, 0, 0), P["an"][1])
            for o in [*e.children_recursive, e]: bpy.data.objects.remove(o)
        x, y = SITIOS[g["sitio"]] if g.get("sitio") else g["pos"]
        P["camino"] = Camino(g.get("ruta") or ruta_salida(x, y))
        si = pu[g["sitio"]]["silla"] if g.get("sitio") else None
        f = n * 1.37
        se = next((h[0] for h in ha if h[1] == "irse"), None)
        if se is not None and si and si.get("chaqueta"):
            si["chaqueta"].hide_render = True                 # el que se va lleva su chaqueta puesta, no la deja en la silla
        llega = se + .70 + .35 + (P["camino"].largo - .9) / V_ANDA if se is not None else None
        ob = [P["raiz"], P["torso"], P["cab"]] + [P[k][s] for k in ("br", "an", "mu", "pi", "pie") for s in (-1, 1)]
        L, Q, prev, SL, SR = [[] for _ in ob], [[] for _ in ob], [None] * len(ob), [], []
        for fr in fs:
            t = fr / FPS
            i = max([j for j, h in enumerate(ha) if h[0] <= t], default=0)
            q = _accion(ha[i][1], ha[i][2], P, t, ha[i][0], (x, y), f, 0)
            if i:
                k = ss(ha[i][0], ha[i][0] + DUR.get(ha[i][1], .55), t)
                if k < 1:
                    q = _mezcla_pose(_accion(ha[i - 1][1], ha[i - 1][2], P, t, ha[i - 1][0], (x, y), f, 0), q, k)
            H = V3((0, q["hy"], q["h"]))
            T_ = Matrix.Translation(H) @ (rz(q["tw"]) @ rx(-q["lean"])).to_matrix().to_4x4()
            C_ = T_ @ Matrix.Translation((0, 0, .575)) @ (rz(q["cy"]) @ rx(-q["cp"] + q["lean"])).to_matrix().to_4x4()
            m = [Matrix.Translation((q["x"], q["y"], 0)) @ Matrix.Rotation(q["rz"], 4, "Z"), T_, C_]
            br, an, mu, pi_, pie = [], [], [], [], []
            for s, ma, pp, inc in ((-1, "mi", "pi", "ii"), (1, "md", "pd", "id")):
                h = T_ @ V3((s * .238, 0, .455))
                po = (s * q["polo"][0], q["polo"][1], q["polo"][2])
                c, e = _dos(h, q[ma], BRAZO, ANTEB, po)
                br.append(Matrix.Translation(h) @ _orienta(h, c, (0, .2, 1)).to_matrix().to_4x4())
                an.append(Matrix.Translation(c) @ _orienta(c, e, (0, -.35, 1)).to_matrix().to_4x4())
                h = Matrix.Translation(H) @ rz(q["tw"] * .3).to_matrix().to_4x4() @ V3((s * .092, 0, -.005))
                c, e = _dos(h, q[pp], MUSLO, PIERNA, (s * .10, 1, .25))
                mu.append(Matrix.Translation(h) @ _orienta(h, c, (0, .3, 1)).to_matrix().to_4x4())
                pi_.append(Matrix.Translation(c) @ _orienta(c, e, (0, 1, 0)).to_matrix().to_4x4())
                pie.append(Matrix.Translation(e) @ rz(-s * .08).to_matrix().to_4x4() @ rx(q[inc]).to_matrix().to_4x4())
            for j, mm in enumerate(m + br + an + mu + pi_ + pie):
                l, qq, _ = mm.decompose()
                if prev[j] and prev[j].dot(qq) < 0:
                    qq.negate()
                prev[j] = qq
                L[j].append(tuple(l)); Q[j].append(tuple(qq))
            if si:
                SL.append((x, y - .02 + q["sy"], 0)); SR.append((0, 0, q["srz"]))
        for o, l, qq in zip(ob, L, Q):
            o.rotation_mode = "QUATERNION"
            _claves(o, "location", l, fs[0], paso); _claves(o, "rotation_quaternion", qq, fs[0], paso)
        if si:
            _claves(si, "location", SL, fs[0], paso); _claves(si, "rotation_euler", SR, fs[0], paso)
        # gestos, parpadeo, móvil y mochila
        rnd, fin = random.Random(n), hasta + 1
        ge = g.get("cara") or [(h[0], GESTO.get(h[1], "normal")) for h in ha]
        cl = []
        for i, (t, c) in enumerate(ge):
            b = ge[i + 1][0] if i + 1 < len(ge) else fin
            if c == "habla":
                while t < b:
                    cl.append((t, rnd.choice(("susto", "sonrisa", "susto", "normal")))); t += rnd.uniform(.09, .17)
            else:
                cl.append((t if i else 0, c))
        for c, o in P["cara"].items():
            escalones(o, "hide_render", [(t, c != d) for t, d in cl])
        pa, t = [(0, 1)], desde + rnd.uniform(.3, 2.5)
        while t < hasta:
            pa += [(t, 0), (t + .10, 1)]; t += rnd.uniform(1.8, 4.5)
        escalones(P["parp"], "hide_render", pa)
        escalones(P["tel"], "hide_render", [(0 if i == 0 else h[0] + .2, h[1] != "movil") for i, h in enumerate(ha)])
        if P.get("tz"): escalones(P["tz"], "hide_render", [(0 if i == 0 else h[0] + .18 * (h[1] != "girado"), h[1] not in ("girarse", "girado")) for i, h in enumerate(ha)])
        if P["moch"]:
            escalones(P["moch"], "hide_render", [(0, 1)] + ([(se + .55, 0)] if se is not None else []))
        if llega is not None:
            for o in [P["raiz"], *P["raiz"].children_recursive]:
                if o.animation_data and o.animation_data.action and o is not P["raiz"] and any(o is z for z in [*P["cara"].values(), P["parp"], P["tel"], P["moch"]]):
                    fc = _fc_(o, "hide_render"); k = fc.keyframe_points; fr = round((llega + .7) * FPS)
                    for p in [p for p in k if p.co.x >= fr][::-1]:
                        k.remove(p)
                    k.add(1); k[-1].co, k[-1].interpolation = (fr, 1), "CONSTANT"; fc.update()
                else:
                    escalones(o, "hide_render", [(0, 0), (llega + .7, 1)])
        P["llega"] = llega
        out.append(P)
    return out


# ---------------------------------------------------------------- luz
def anima_color(o, fn):
    curva(o.data, "color", [tuple(fn(t)) for t in TT])


ESTADOS = {
    # whatsapp-oficina: las 23:41, techo apagado; mandan el monitor (lo pone escena_oficina.py) y lo que entra de la calle
    "noche": dict(sol=0.0, sol2=0.0, ciudad=.45, vent=380, vcol="#5E7FD8", lamp=(.0, .0, .0, .0), sala=.0, rel=24, rcol="#5C74C8", mundo=.34, mcol="#4A5FA8", pas=.05, aire=.0012),
    #                 sol de la tarde, sol de la mañana (fuerza) · ciudad: brillo · cielo por la ventana: vatios y color · lámparas por zona · relleno: vatios y color · mundo · aire: neblina
    "viernes_tarde": dict(sol=30.0, sol2=0.0, ciudad=.92, vent=820, vcol="#FFAE78", lamp=(.16, .06, .0, .45), sala=.24, rel=88, rcol="#B9A2C4", mundo=.75, mcol="#A98AA6", pas=.10, aire=.0055),
    "mediodia": dict(sol=0.0, sol2=7.5, ciudad=1.75, vent=760, vcol="#FFF0D2", lamp=(.42, .42, .42, .42), sala=.5, rel=46, rcol="#FFE9CB", mundo=.36, mcol="#E9D9BC", pas=.10, aire=.0016),
    "manana": dict(sol=0.0, sol2=3.2, ciudad=1.35, vent=420, vcol="#DCEBFF", lamp=(.85, .85, .85, .85), sala=.8, rel=30, rcol="#E4ECFF", mundo=.24, mcol="#B9CDE6", pas=.10, aire=.0012),
}


def neblina(densidad, muestras=48, tam="8"):
    """aire con polvo dentro de la sala: por él se ven los rayos del sol y el resplandor de las pantallas. densidad = fn(t)"""
    S = bpy.context.scene
    m = bpy.data.materials.new("neblina")
    nt = m.node_tree
    nt.nodes.remove(bsdf(m))
    v = nt.nodes.new("ShaderNodeVolumeScatter")
    v.name = "polvo"
    v.inputs["Color"].default_value, v.inputs["Anisotropy"].default_value = (1, .96, .90, 1), .55
    nt.links.new(v.outputs[0], next(n for n in nt.nodes if n.type == "OUTPUT_MATERIAL").inputs["Volume"])
    o = caja("neblina", (XD - XI - .02, YF - YC - .02, ALTO - .02), ((XD + XI) / 2, (YF + YC) / 2, ALTO / 2), m)
    o.visible_shadow = False
    curva(nt, 'nodes["polvo"].inputs["Density"].default_value', [densidad(t) for t in TT])
    e = S.eevee
    e.volumetric_tile_size, e.volumetric_samples, e.volumetric_start, e.volumetric_end = tam, muestras, .1, 22
    e.use_volumetric_shadows, e.volumetric_shadow_samples = True, 16
    e.volumetric_sample_distribution = .6
    return o


def luces(M, estado="viernes_tarde", alarma=None, color_alarma="#FF2A1A", aire=1.0, pareja=("viernes_tarde", "manana"), brillo_pant=lambda t: 1.0, brillo_lamp=lambda t: 1.0):
    """toda la luz del sitio, en función de t. estado: nombre, o fn(t) → 0..1 (0 = viernes_tarde, 1 = manana).
    alarma: None, o fn(t, zona 0..3) → 0..1: esa zona se apaga y mandan las pantallas. aire = cuánta neblina (0 = nada; casi no cuesta tiempo)"""
    A, B = ESTADOS[pareja[0]], ESTADOS[pareja[1]]             # pareja=("manana", "mediodia"): la usa este capítulo
    kh = estado if callable(estado) else (lambda t, v=1.0 if estado == "manana" else 0.0: v)
    al = alarma or (lambda t, z: 0.0)
    am = lambda t: sum(al(t, z) for z in range(4)) / 4
    lp = lambda a, b, k: tuple(mezcla(x, y, k) for x, y in zip(a, b))
    v = lambda c: lambda t: mezcla(A[c], B[c], kh(t))
    co = lambda c: lambda t: lp(srgb(A[c]), srgb(B[c]), kh(t))
    AZUL = srgb("#5468C8")
    # soles
    for n, c, az, el, col, an in (("L_sol", "sol", SOL_AZ, SOL_EL, "#FFA35C", .9), ("L_sol2", "sol2", *(163, 40, "#FFF1DC", 1.4))):
        d = V3((-math.cos(G(az)) * math.cos(G(el)), -math.sin(G(az)) * math.cos(G(el)), -math.sin(G(el))))
        o = luz(n, "SUN", (-6, 3, 6), 1, col, tuple(d.to_track_quat("-Z", "Y").to_euler()), angle=G(an))
        curva(o.data, "energy", [v(c)(t) * (1 - .86 * am(t)) for t in TT])
        if n == "L_sol2" and pareja[1] == "mediodia":        # a mediodía, más alto, más cálido y con la sombra más corta
            e = [tuple(V3((-math.cos(G(x)) * math.cos(G(y)), -math.sin(G(x)) * math.cos(G(y)), -math.sin(G(y)))).to_track_quat("-Z", "Y").to_euler()) for x, y in ((163, 36), (154, 58))]
            curva(o, "rotation_euler", [e[1] if kh(t) > .5 else e[0] for t in TT]); anima_color(o, lambda t: lp(srgb("#FFF1DC"), srgb("#FFDCA2"), kh(t)))
    # ciudad: mezcla de horas y brillo
    nt = M["ciudad"].node_tree
    curva(nt, 'nodes["mezcla_hora"].inputs[0].default_value', [kh(t) if pareja[0] == "viernes_tarde" else 1.0 for t in TT])
    for k in ("ciudad", "ciudad_fina"): fuerza(M[k], lambda t: v("ciudad")(t) * (1 - .62 * am(t)))
    # cielo por el ventanal
    for n, loc, rot, sx, sy, e in (("i", (XI + .32, 4.0, 1.65), (0, G(-90), 0), 2.5, 12.2, 1.0), ("f", ((XI + VX) / 2, YF - .32, 1.65), (G(-90), 0, 0), 4.8, 2.5, .42)):
        o = luz("L_v" + n, "AREA", loc, 1, "#FFFFFF", rot, shape="RECTANGLE", size=sx, size_y=sy)
        o.data.specular_factor = .35
        curva(o.data, "energy", [e * v("vent")(t) * (1 - .75 * am(t)) for t in TT])
        anima_color(o, lambda t: lp(co("vcol")(t), AZUL, .55 * am(t)))
    # lámparas por zonas
    for z in range(4):
        fn = lambda t, z=z: mezcla(A["lamp"][z], B["lamp"][z], kh(t)) * (1 - al(t, z))
        fuerza(M["lampara"][z], lambda t, fn=fn: .015 + 7.0 * fn(t) * brillo_lamp(t))
        for n, (x, w, e) in enumerate(((-.35, 3.4, 1.0), (-5.6, 2.6, .8))):
            o = luz(f"L_l{z}{n}", "AREA", (x, .35 + z * 2.4, 3.14), 1, "#FFF0DA", (0, 0, 0), shape="RECTANGLE", size=w, size_y=2.0)
            o.data.specular_factor = .25
            curva(o.data, "energy", [92 * e * fn(t) for t in TT])
    fuerza(M["lamp_sala"], lambda t: .02 + 5 * v("sala")(t) * (1 - al(t, 2)))
    o = luz("L_sala", "AREA", ((SX0 + SX1) / 2, (SY0 + SY1) / 2, 2.44), 1, "#FFF0DA", (0, 0, 0), shape="RECTANGLE", size=1.2, size_y=2.6)
    curva(o.data, "energy", [70 * v("sala")(t) * (1 - al(t, 2)) for t in TT])
    # pantallas: en cada zona, el resplandor que dejan (azulado; con la alarma, su color y más fuerte)
    CA = srgb(color_alarma) if isinstance(color_alarma, str) else color_alarma
    for z in range(4):
        for n, x in enumerate((-.9, -5.6)):
            o = luz(f"L_p{z}{n}", "AREA", (x, FILAS[z] + (.78 if z or n else 1.0), 1.32), 1, "#9CC2FF", tuple(V3((0, -1, -.25)).to_track_quat("-Z", "Y").to_euler()), shape="RECTANGLE", size=2.6, size_y=.35, sombra=False)
            o.data.specular_factor = .15
            curva(o.data, "energy", [(1.6 * brillo_pant(t) + 20 * al(t, z) * (.86 + .14 * math.sin(t * 5 + z))) * (.35 if z == 0 and n == 0 else 1) for t in TT])
            anima_color(o, lambda t, z=z: lp((.42, .62, 1), CA, ss(.05, .5, al(t, z))))
    # relleno desde detrás de ti, para que las sombras no queden negras
    o = luz("L_rel", "AREA", (-1.5, -2.0, 2.5), 1, "#FFFFFF", tuple(mira((-1.5, -2.0, 2.5), (-1.0, 5, .6)).to_euler()), size=3.0, sombra=False)
    o.data.specular_factor = 0
    curva(o.data, "energy", [v("rel")(t) * (1 - .45 * am(t)) for t in TT])
    anima_color(o, lambda t: lp(co("rcol")(t), AZUL, .75 * am(t)))
    # pasillo del fondo y cabina del ascensor
    fuerza(M["pasillo"], lambda t: v("pas")(t) * (1 - .8 * al(t, 3)))
    o = luz("L_cab", "AREA", (XD + .9, ASC_Y, 2.25), 9, "#FFE2B8", (0, 0, 0), size=.9)
    # la memoria de sombras de Blender se llena a 1080 con tantas lámparas: más sitio, y sombras menos finas en las que son difusas
    bpy.context.scene.eevee.shadow_pool_size = "1024"
    for o in bpy.data.objects:
        if o.type == "LIGHT" and o.data.type == "AREA" and o.name.startswith(("L_l", "L_v", "L_sala", "L_pas", "L_cab")):
            o.data.shadow_maximum_resolution = .012
    if aire:
        neblina(lambda t: aire * mezcla(v("aire")(t), .0060, am(t)))
    W = bpy.data.worlds.new("mundo"); bpy.context.scene.world = W
    bg = next((x for x in W.node_tree.nodes if x.type == "BACKGROUND"), None)
    if bg:
        curva(W.node_tree, f'nodes["{bg.name}"].inputs["Strength"].default_value', [v("mundo")(t) * (1 - .6 * am(t)) for t in TT])
        curva(W.node_tree, f'nodes["{bg.name}"].inputs["Color"].default_value', [(*co("mcol")(t), 1) for t in TT])


def luz_pantalla(R, energia=lambda t: .9, color=lambda t: (.72, .82, 1), retro=lambda t: 0.0):
    """lo que tu ThinkPad ilumina hacia ti (manos, teclas) y la retroiluminación del teclado"""
    o = R["tp"]["luz_pant"]
    curva(o.data, "energy", [energia(t) for t in TT]); anima_color(o, color)
    fuerza(R["tp"]["mats"]["retro"], lambda t: 1.6 * retro(t)); fuerza(R["tp"]["mats"]["letra"], lambda t: .9 * retro(t))


# ---------------------------------------------------------------- cámara y manos
def cam_mundo(ojo, mirada, giro=0.0):
    return Matrix.Translation(ojo) @ mira(ojo, mirada, giro).to_matrix().to_4x4()


def cam_punto(p, d, el, az=0.0, cx=540.0, cy=960.0, giro=0.0, guiño=0.0, cabeceo=0.0):
    """Cámara a distancia d del punto p, vista desde una elevación el y un acimut az (0 = desde -Y, + = desde tu derecha),
    con p en el píxel (cx, cy) sobre 1080×1920."""
    e, a = G(el), G(az)
    pos = V3(p) + V3((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e))) * d
    ay, ax = math.atan((960 - cy) / FOCAL), math.atan((cx - 540) / FOCAL)
    q = rz(a + ax + G(guiño)) @ rx(math.pi / 2 - e - ay + G(cabeceo)) @ rz(G(giro))
    return Matrix.Translation(pos) @ q.to_matrix().to_4x4()


def cam_pantalla(ancho_px, cx=540, cy=505, el=17.0, az=0.0, **k):
    """tu ThinkPad con la pantalla a ese ancho en píxeles y su centro en (cx, cy)"""
    return cam_punto(P_C, FOCAL * PANT_W / ancho_px, el, az, cx, cy, **k)


def cam_monitor(ancho_px, cx=540, cy=560, el=4.0, **k):
    """el monitor grande de tu derecha, de frente"""
    return cam_punto(MO_C, FOCAL * MO_W / ancho_px, el, MO_GIRO, cx, cy, **k)


def _cabeza(ojo, yaw, pitch, giro=0.0):
    return Matrix.Translation(ojo) @ (rz(-G(yaw)) @ rx(math.pi / 2 + G(pitch)) @ rz(G(giro))).to_matrix().to_4x4()


def asiento(yaw=0.0, pitch=-20.0, giro=0.0):
    """sentado: grados a tu derecha (+) y hacia arriba (+)"""
    return _cabeza(OJO + V3((.05 * math.sin(G(yaw)), .05 * math.cos(G(yaw)) - .05, 0)), yaw, pitch, giro)


def de_pie(yaw=0.0, pitch=-10.0, giro=0.0, ojo=None):
    return _cabeza(V3(ojo) if ojo else OJO_PIE, yaw, pitch, giro)


REPOSO = {-1: ["f", "d", "s", "a"], 1: ["j", "k", "l", "ñ"]}


def pose_teclado(lado, t, R, atras=.026):   # atras: cuánto se apartan los dedos hacia ti (.026 = escribiendo; .062 = descansando, con la pantalla y las teclas a la vista)
    """Pose de tus manos en reposo sobre las teclas del ThinkPad (en el mundo). Para escribir, copiar teclea() de guardia-3am/dormitorio.py"""
    te = R["tp"]["teclas"]
    casa = [V3((te[k][1], te[k][2] - atras, ZTECLA + .0123)) for k in REPOSO[lado]]
    q = rz(lado * .17) @ rx(.10) @ ry(lado * .05)
    w = V3((sum(c.x for c in casa) / 4 + lado * .0245, casa[0].y - .1305, .0245)) + V3((ruido(t, 21 + lado, .7), ruido(t, 23 + lado, .6), .7 * ruido(t, 25 + lado, .9))) * .0015
    qi, cs = q.inverted(), []
    for i in range(4):
        cs.append(ik(lado, i, qi @ (casa[i] + V3((0, 0, .0015 * (1 + ruido(t, 40 + i + lado * 5, 1.3)))) - w)))
    return Pose(w, q, cs, (-.12, -lado * .60, -.10, lado * .12)).en(M_TEC)
