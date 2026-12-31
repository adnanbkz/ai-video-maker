"""Los objetos de movil-robado: la mesita con la lámpara encendida, el cable del cargador con la silueta del móvil que falta, la hucha,
el móvil, el gato tumbado con la pata encima y la mantita (tapando y levantada). Todo de bloques y por código, en funciones.

El gato no cambia de postura en todo el reel: solo mueve cabeza, ojos, cola y la pata del móvil. La mantita se calcula encima de él, así que
el bulto, las orejas que se marcan y la cola que asoma son los de verdad."""
from cuarto import *
from bpy.app.handlers import persistent
from mathutils.bvhtree import BVHTree
import glob, random

try:
    import numpy as np
except ImportError:
    np = None

# ---------------------------------------------------------------- mesita y lámpara
MESA_Z = 0.526
LAMPARA = V3((1.310, 0.300, MESA_Z))                           # en guardia-3am está al otro lado de los libros; aquí, a la izquierda, para que alumbre la mano
CALIDA = "#ffb268"
CODO, CABEZA_FLEXO = V3((0, -0.030, 0.385)), -42              # dónde se dobla el flexo y cuánto se le levanta la cabeza


def mesita():
    """La de siempre, con el sitio del móvil vacío. Devuelve el punto de la bombilla."""
    prop("P_mesita", (1.10, 0.10, 0), -math.pi / 2, 1.1)
    la = prop("P_lampara", LAMPARA, -1.02, 0.95, nombre="lampara")
    la.data = la.data.copy()
    for i, m in enumerate(la.data.materials):                  # la pantalla de dentro, encendida
        if m.name.startswith("White"):
            la.data.materials[i] = mat("bombilla", "#ffdca8", 0.6, emit="#ffbe78", fuerza=9.0)
        elif m.name.startswith("Black"):
            la.data.materials[i] = mat("flexo", "#4a5c86", 0.45)
    # el flexo, con la cabeza levantada hacia la cama: se ve la bombilla
    gira = Matrix.Translation(CODO) @ Matrix.Rotation(G(CABEZA_FLEXO), 4, "X") @ Matrix.Translation(-CODO)
    for v in la.data.vertices:
        if v.co.y < CODO.y and v.co.z > 0.20:
            v.co = gira @ v.co
    bpy.context.view_layer.update()
    vs = [la.matrix_world @ v.co for p in la.data.polygons if la.data.materials[p.material_index].name == "bombilla" for v in (la.data.vertices[k] for k in p.vertices)]
    luz_ = sum(vs, V3()) / len(vs)
    lib = [mat("lib1", "#8c3b32", 0.8), mat("lib2", "#2f5d6b", 0.8), mat("lib3", "#b98a3c", 0.8), mat("pag", "#cdbf9f", 0.9)]
    z = MESA_Z
    for i, (w, d, h, g_) in enumerate([(0.17, 0.125, 0.030, 0.10), (0.16, 0.115, 0.024, -0.12), (0.150, 0.110, 0.034, 0.06), (0.135, 0.10, 0.022, -0.05)]):
        r = vacio(f"libro{i}", (1.265, -0.150, z + h / 2), rot=(0, 0, math.pi / 2 + g_))
        caja(f"libro{i}_t", (w, d, h), (0, 0, 0), lib[i % 3], r, bisel=0.003)
        caja(f"libro{i}_p", (w - 0.008, d + 0.001, h - 0.008), (0.005, 0.0, 0), lib[3], r)
        z += h + 0.0005
    return luz_


# ---------------------------------------------------------------- el cable y la silueta del móvil que falta
MOV_W, MOV_H, MOV_G = 0.0780, 0.1520, 0.0085
SIL_W, SIL_H, SIL_R = 0.0930, 0.1730, 0.0142                   # la silueta, algo mayor que el móvil: es lo que se tiene que ver en miniatura


def silueta(padre):
    """El hueco del móvil: contorno a rayas blancas que brillan, vacío, colgando de la boca del conector (z = 0 → −SIL_H). Cada raya es una pieza: al soltar
    el cable se deshace. Devuelve la lista de rayas."""
    M = mat("raya", "#ffffff", 0.6, emit="#ffffff", fuerza=1.35)
    w, h, r = SIL_W / 2, SIL_H, SIL_R
    # recorrido por el borde, desde arriba en el centro, en el sentido de las agujas
    tramos = [("l", V3((0, 0)).to_2d(), V3((w - r, 0)).to_2d())]
    pts = []
    n = 14

    def arco(cx, cz, a0):
        return [(cx + r * math.cos(G(a0 - 90 * i / n)), cz + r * math.sin(G(a0 - 90 * i / n))) for i in range(n + 1)]
    pts += [(0, 0)] + arco(w - r, -r, 90) + arco(w - r, -h + r, 0) + arco(-w + r, -h + r, -90) + arco(-w + r, -r, 180) + [(0, 0)]
    L = [0.0]
    for a, b in zip(pts, pts[1:]):
        L.append(L[-1] + math.dist(a, b))
    tot = L[-1]

    def en(s):
        s = s % tot
        for i in range(len(pts) - 1):
            if L[i + 1] >= s:
                k = (s - L[i]) / max(1e-9, L[i + 1] - L[i])
                return (mezcla(pts[i][0], pts[i + 1][0], k), mezcla(pts[i][1], pts[i + 1][1], k))
    N, llena, ancho, fondo = 26, 0.64, 0.0050, 0.0034
    rayas = []
    for i in range(N):
        s0, s1 = tot * (i + 0.5 - llena / 2) / N, tot * (i + 0.5 + llena / 2) / N
        m = 7
        ce = [en(s0 + (s1 - s0) * j / m) for j in range(m + 1)]
        c = en((s0 + s1) / 2)
        vs, fs = [], []
        for j, p in enumerate(ce):
            a, b = en(s0 + (s1 - s0) * j / m - 1e-4), en(s0 + (s1 - s0) * j / m + 1e-4)
            tx, tz = b[0] - a[0], b[1] - a[1]
            q = math.hypot(tx, tz) or 1
            nx, nz = -tz / q * ancho / 2, tx / q * ancho / 2
            for sx, sy in ((1, -1), (1, 1), (-1, 1), (-1, -1)):
                vs.append((p[0] + nx * sx - c[0], sy * fondo / 2, p[1] + nz * sx - c[1]))
        for j in range(m):
            for q in range(4):
                fs.append((4 * j + q, 4 * j + (q + 1) % 4, 4 * j + 4 + (q + 1) % 4, 4 * j + 4 + q))
        fs += [(3, 2, 1, 0), (4 * m, 4 * m + 1, 4 * m + 2, 4 * m + 3)]
        o = malla(f"raya{i}", vs, fs, M, padre, loc=(c[0], 0, c[1]))
        o.visible_shadow = False
        rayas.append(o)
    # la muesca de la cámara y el botón: dicen «esto era un móvil»
    rayas.append(caja("raya_camara", (0.0185, fondo, 0.0050), (0, 0, -h + 0.0105), M, padre, bisel=0.0024, seg=3))
    # cristal vacío, casi nada
    v = bpy.data.materials.new("vacio")
    nt = v.node_tree
    nt.nodes.clear()
    sa, mx, tr, em = (nt.nodes.new(x) for x in ("ShaderNodeOutputMaterial", "ShaderNodeMixShader", "ShaderNodeBsdfTransparent", "ShaderNodeEmission"))
    em.inputs["Color"].default_value = (*srgb("#9fc0ff"), 1); em.inputs["Strength"].default_value = 0.55
    mx.inputs[0].default_value = 0.13
    nt.links.new(tr.outputs[0], mx.inputs[1]); nt.links.new(em.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], sa.inputs["Surface"])
    v.surface_render_method = "BLENDED"
    c = malla("raya_vacio", [(x, 0.001, z) for x, z in pts[1:-1]], [tuple(range(len(pts) - 2))], v, padre)
    c.visible_shadow = False
    return rayas + [c]


def hucha(padre):
    """Hucha de cerdito dorada, de bloques, de perfil. Origen en el centro. Mira a −X."""
    O, O2, N = mat("oro", "#e2a51c", 0.34, metal=0.55, emit="#ffb400", fuerza=0.30), mat("oro2", "#b87a0c", 0.4, metal=0.5, emit="#ff9a00", fuerza=0.18), mat("oro_n", "#2a1804", 0.6)
    r = vacio("HUCHA", padre=padre)
    caja("hu_cuerpo", (0.043, 0.030, 0.032), (0, 0, 0), O, r, bisel=0.0075, seg=3)
    caja("hu_cabeza", (0.020, 0.024, 0.024), (-0.0235, 0, 0.003), O, r, bisel=0.0055, seg=3)
    caja("hu_morro", (0.008, 0.014, 0.0115), (-0.0350, 0, -0.0005), O2, r, bisel=0.0028)
    for s in (-1, 1):
        caja("hu_agujero", (0.0012, 0.0024, 0.0040), (-0.0392, s * 0.0033, -0.0005), N, r)
        caja("hu_ojo", (0.0034, 0.0016, 0.0040), (-0.0262, s * 0.0122, 0.0068), N, r, bisel=0.0006)
        caja("hu_oreja", (0.0080, 0.0040, 0.0100), (-0.0185, s * 0.0085, 0.0165), O2, r, rot=(s * -0.25, 0.35, 0), bisel=0.0018)
        for x in (-0.0125, 0.0125):
            caja("hu_pata", (0.0088, 0.0088, 0.0100), (x, s * 0.0090, -0.0185), O2, r, bisel=0.0020)
    caja("hu_ranura", (0.0150, 0.0030, 0.0008), (0.001, 0, 0.0161), N, r)
    cajas("hu_rabo", [((0.0030, 0.0030, 0.0075), (0.0232, 0, 0.0060)), ((0.0062, 0.0030, 0.0030), (0.0250, 0, 0.0105))], O2, r, bisel=0.0010)
    mo = vacio("hu_moneda", (0.001, 0, 0.0270), r)
    cilindro("hu_mo", 0.0085, 0.0026, (0, 0, 0), O, mo, rot=(math.pi / 2, 0, 0), lados=20, bisel=0.0005)
    cilindro("hu_mo2", 0.0058, 0.0030, (0, 0, 0), O2, mo, rot=(math.pi / 2, 0, 0), lados=20)
    return r, mo, (O, O2)


def tubo_que_cae(nom, puntos_en, tiempos, r, m, lados=8, paso=7):
    """Cable que cambia de forma: puntos_en(t) -> puntos de control en el mundo. Una forma por cada segundo de `tiempos` y, entre medias, mezcla lineal."""
    def anillo(t):
        P = [V3(q) for q in puntos_en(t)]
        P = [P[0] * 2 - P[1]] + P + [P[-1] * 2 - P[-2]]
        C = []
        for i in range(1, len(P) - 2):                         # Catmull-Rom
            a, b, c, d = P[i - 1:i + 3]
            for j in range(paso + (i == len(P) - 3)):
                u = j / paso
                C.append(0.5 * ((2 * b) + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3))
        vs, lado = [], V3((0, 1, 0))
        for i, q in enumerate(C):
            tg = (C[min(i + 1, len(C) - 1)] - C[max(i - 1, 0)]).normalized()
            lado = (lado - tg * lado.dot(tg)).normalized(); o = tg.cross(lado)
            vs += [q + (lado * math.cos(2 * math.pi * k / lados) + o * math.sin(2 * math.pi * k / lados)) * r for k in range(lados)]
        return vs
    F = [anillo(t) for t in tiempos]
    n = len(F[0]) // lados
    fs = [(i * lados + k, i * lados + (k + 1) % lados, (i + 1) * lados + (k + 1) % lados, (i + 1) * lados + k) for i in range(n - 1) for k in range(lados)]
    o = malla(nom, F[0], fs, m, suave=True)
    o.shape_key_add(name="Base")
    for j in range(1, len(F)):
        k = o.shape_key_add(name=f"cae{j}")
        k.data.foreach_set("co", [c for q in F[j] for c in q])
        a, b, c = tiempos[j - 1], tiempos[j], tiempos[j + 1] if j + 1 < len(F) else None
        curva(o.data.shape_keys, f'key_blocks["cae{j}"].value', [0.0 if t <= a else (t - a) / (b - a) if t <= b else 1.0 if c is None else max(0.0, 1 - (t - b) / (c - b)) for t in TT])
    return o


def salta(o, i, m_sil, ts):
    """La raya i sale volando al soltar el cable: cada una hacia su lado, girando y encogiéndose. m_sil(t) -> dónde está la silueta en el mundo."""
    rnd = random.Random(40 + i)
    quieta = Matrix.Translation(o.location)
    w0 = m_sil(ts) @ quieta
    d = (w0.translation - m_sil(ts) @ V3((0, 0, -SIL_H / 2))).normalized()
    v = d * rnd.uniform(0.55, 1.05) + V3((rnd.uniform(-0.45, -0.10), rnd.uniform(-0.15, 0.15), rnd.uniform(0.20, 0.60)))
    if i == 1:
        v.z -= 0.55                                            # esta salía derecha al pulgar
    eje, vel = V3((rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(-1, 1))).normalized(), rnd.uniform(6, 14)
    ret = 0.012 * (i % 3)

    def m(t):
        x = t - ts - ret
        if x <= 0:
            return m_sil(t).inverted() @ w0 if t > ts else quieta
        return m_sil(t).inverted() @ Matrix.Translation(w0.translation + v * x + V3((0, 0, -3.2)) * x * x) @ Matrix.Rotation(vel * x, 4, eje) @ w0.to_3x3().to_4x4()
    clava(o, m)
    curva(o, "scale", [(max(0.001, 1 - ss(0.20, 0.52, t - ts - ret)),) * 3 for t in TT])


def cargador(pinza, frente, m_pendulo, puntos_atras):
    """pinza = punto donde lo aprietan los dedos; frente = giro del plano de la silueta para que mire a la cámara (Quaternion).
    m_pendulo(t) -> Matrix del balanceo y, después de `suelta`, de la caída. Devuelve dict con las piezas."""
    B, GR, ME = mat("cable", "#e9ecf2", 0.5), mat("cable2", "#c3c9d6", 0.55), mat("clavija", "#aab2c0", 0.3, metal=0.9)
    base = Matrix.Translation(pinza) @ frente.to_matrix().to_4x4()
    r = vacio("CARGADOR")
    clava(r, lambda t: base @ m_pendulo(t))
    cable("ca_abajo", [(0, 0, 0.004), (0, 0, -0.008), (0, 0, -0.018)], 0.0040, B, r)
    cajas("ca_fuelle", [((0.0150 - 0.0010 * (i % 2) * 3, 0.0125 - 0.0010 * (i % 2) * 3, 0.0026), (0, 0, -0.0150 - 0.0026 * i)) for i in range(3)], GR, r, bisel=0.0010)
    caja("ca_cuerpo", (0.0275, 0.0160, 0.0205), (0, 0, -0.0315), B, r, bisel=0.0050, seg=3)
    caja("ca_boca", (0.0165, 0.0070, 0.0100), (0, 0, -0.0455), ME, r, bisel=0.0022, seg=3)
    # por encima de la pinza sube un poco, se dobla y se va por detrás de la mesita hasta el enchufe de la pared
    ts, W0 = T["suelta"], [base @ V3(p) for p in puntos_atras]

    def atras(t):
        """al soltarlo se viene abajo con el enchufe: cada punto un poco después que el anterior, hasta la mesita"""
        out = [base @ m_pendulo(t) @ V3(puntos_atras[0])]
        for i, q in enumerate(W0[1:], 1):
            x = max(0.0, t - ts - 0.03 - 0.018 * i)
            out.append(V3((q.x, q.y, max(min(q.z, MESA_Z + 0.006 + 0.002 * (i % 2)), q.z - 4.9 * x * x))))
        return out
    tubo_que_cae("ca_atras", atras, [ts] + [ts + 0.03 + 0.045 * j for j in range(1, 9)], 0.0040, B)
    s = vacio("SILUETA", (0, 0, -0.0525), r)
    rayas = silueta(s)
    m_sil = lambda t: base @ m_pendulo(t) @ Matrix.Translation((0, 0, -0.0525))
    for i, o in enumerate(rayas[:-1]):
        salta(o, i, m_sil, ts)
    solo(rayas[-1], (0, ts + 0.02))                            # el cristal, casi invisible, se va el primero
    h, moneda, oros = hucha(s)
    h.location = (0.004, 0, -SIL_H * 0.53)
    return dict(raiz=r, silueta=s, rayas=rayas, hucha=h, moneda=moneda, oros=oros)


# ---------------------------------------------------------------- pantallas dibujadas con Remotion
def pantalla_de(nom, carpeta, brillo, relleno):
    """Secuencia PANT/<carpeta>/fNNNNN.jpg (NNNNN = fotograma absoluto). Con fotos sueltas basta que esté la de cada fotograma pedido."""
    fs = sorted(glob.glob(os.path.join(PANT, carpeta, "f*.jpg")))
    if not fs:
        print(f"AVISO sin pantallas en {os.path.join(PANT, carpeta)}: va un color", flush=True)
        return mat(nom, "#030303", brillo, emit=relleno, fuerza=1.0)
    m = pantalla(nom, carpeta, int(os.path.basename(fs[0])[1:6]), int(os.path.basename(fs[-1])[1:6]), fuerza=1.0, brillo=brillo)
    return m


def movil(m_mundo):
    """Tu móvil. m_mundo(t) -> Matrix. Devuelve (raíz, material de la pantalla, luz de la pantalla)."""
    r = vacio("MOVIL")
    cu = mat("mov_c", "#0b0c10", 0.35, metal=0.4)
    caja("mov_cuerpo", (MOV_W, MOV_H, MOV_G), (0, 0, 0), cu, r, bisel=0.0032, seg=4)
    m = pantalla_de("mov_pant", "movil", 0.14, "#ff5f97")
    plano("mov_pantalla", 0.0725, 0.1450, (0, 0, MOV_G / 2 + 0.0002), m, r)
    for s, y, l in ((1, 0.030, 0.020), (-1, 0.040, 0.012), (-1, 0.022, 0.016)):
        caja("mov_boton", (0.0012, l, 0.003), (s * MOV_W / 2, y, 0), cu, r)
    clava(r, m_mundo)
    a = luz("L_mov", "AREA", (0, 0.010, MOV_G / 2 + 0.012), 0, "#ffd9e6", rot=(math.pi, 0, 0), padre=r, shape="RECTANGLE", size=0.066, size_y=0.13)
    return r, m, a


# ---------------------------------------------------------------- el gato
def _mats_gato():
    if "gato" not in bpy.data.materials:
        mat("gato", "#c4762f", 0.9); mat("gato2", "#e6d3bb", 0.9); mat("gato3", "#8a4a18", 0.9); mat("gato_n", "#3a1c14", 0.6)
        mat("gato_ojo", "#8fb23a", 0.25, emit="#a8d83c", fuerza=0.25); mat("gato_pup", "#0a0c06", 0.3); mat("gato_brillo", "#ffffff", 0.3, emit="#ffffff", fuerza=1.2)
    return [bpy.data.materials[n] for n in ("gato", "gato2", "gato3", "gato_n", "gato_ojo", "gato_pup")]


def cabeza_gato(nom, padre):
    """Cabeza que mira a -Y (la de factura-aws, con párpados). Devuelve (cuello, ojos, orejas, párpados)."""
    P, P2, P3, NA, OJ, PU = _mats_gato()
    cu = vacio(nom + "_cuello", padre=padre)
    caja(nom + "_cab", (0.092, 0.080, 0.078), (0, -0.010, 0.030), P, cu, bisel=0.013, seg=3)
    caja(nom + "_carrillo", (0.060, 0.022, 0.034), (0, -0.054, 0.013), P2, cu, bisel=0.008)
    caja(nom + "_nariz", (0.014, 0.008, 0.009), (0, -0.066, 0.025), NA, cu, bisel=0.003)
    caja(nom + "_boca", (0.022, 0.003, 0.0022), (0, -0.0652, 0.0085), NA, cu, bisel=0.0008)
    cajas(nom + "_frente", [((0.008, 0.026, 0.004), (x, -0.030, 0.0685)) for x in (-0.018, 0.0, 0.018)] + [((0.008, 0.004, 0.012), (x, -0.0495, 0.062)) for x in (-0.018, 0.0, 0.018)], P3, cu, bisel=0.0015)
    cajas(nom + "_bigotes", [((0.034, 0.0012, 0.0012), (s * 0.042, -0.060, 0.012 + d * 0.006), Matrix.Rotation(s * -d * 0.16, 4, "Y")) for s in (-1, 1) for d in (-1, 1)], P2, cu)
    orejas, ojos, parp, chispas = [], [], [], []
    for s in (-1, 1):
        o = malla(nom + "_oreja", [(-0.017, -0.009, 0), (0.017, -0.009, 0), (0.017, 0.009, 0), (-0.017, 0.009, 0), (s * 0.007, 0, 0.040)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4), (0, 3, 2, 1)], P, cu)
        o.location = (s * 0.029, -0.004, 0.066)
        orejas.append(o)
        e = vacio(nom + "_ojo", (s * 0.024, -0.0505, 0.040), cu)
        caja(nom + "_iris", (0.022, 0.005, 0.021), (0, 0, 0), OJ, e, bisel=0.004)
        caja(nom + "_pup", (0.008, 0.004, 0.017), (0, -0.0018, 0), PU, e, bisel=0.002)
        lid = vacio(nom + "_parpado", (0, -0.0004, 0.0122), e)
        caja(nom + "_parpado_c", (0.0245, 0.0086, 1.0), (0, 0, -0.5), P, lid)
        parp.append(lid)
        chispas.append(caja(nom + "_chispa", (0.0042, 0.003, 0.0042), (0.0030, -0.0030, 0.0050), bpy.data.materials["gato_brillo"], e, bisel=0.0008))
        ojos.append(e)
    return cu, ojos, orejas, parp, chispas


ESC_GATO = 1.16
M_GATO = Matrix.Translation(CAMA_GATO + V3((0, 0, 0.002))) @ rotar(-16, "Z")      # de cara a ti
GATO_CUERPO = 40                                               # el lomo se va hacia atrás a la izquierda
COLA = [(128, 0.066), (166, 0.062), (182, 0.062), (186, 0.060), (194, 0.056), (212, 0.052), (236, 0.046)]      # cada trozo: rumbo (grados desde +Y, hacia la izquierda) y largo
HOMBRO = V3((-0.030, -0.030, 0.050))                           # de la pata que toca el móvil (espacio del gato)


def gato(m_movil, cuello, ojos_k, cola_k, pata_k, cola_abre):
    """El gato, tumbado bajo la mantita, con la pata derecha encima de tu móvil.
    cuello(t) -> (giro z, cabeceo x, ladeo y, sube) · ojos_k(t) -> 0 cerrados … 1 abiertos · cola_k(t) -> 0…1 coletazo · pata_k(t) -> 0 apoyada … 1 levantada
    cola_abre(t) -> 0 la punta se mete hacia la mantita … 1 estirada, lejos del móvil"""
    P, P2, P3, *_ = _mats_gato()
    r = vacio("GATO")
    r.matrix_world = M_GATO @ Matrix.Diagonal((ESC_GATO,) * 3).to_4x4()
    b = vacio("g_lomo", (0, 0, 0), r, rot=(0, 0, G(GATO_CUERPO)))
    caja("g_pecho", (0.108, 0.105, 0.098), (0, 0.022, 0.052), P, b, bisel=0.026, seg=3)
    caja("g_cuerpo", (0.128, 0.150, 0.108), (0, 0.090, 0.056), P, b, bisel=0.028, seg=3)
    caja("g_anca", (0.150, 0.110, 0.104), (0, 0.155, 0.054), P, b, bisel=0.030, seg=3)
    cajas("g_rayas", [((0.082, 0.014, 0.010), (0, y, z)) for y, z in ((0.045, 0.1045), (0.075, 0.1085), (0.105, 0.1085), (0.135, 0.1085))]
          + [((0.010, 0.014, 0.052), (-0.0625, y, 0.066)) for y in (0.060, 0.092, 0.124)], P3, b, bisel=0.004)
    # patas de delante: la izquierda, recogida debajo; la derecha, larga, encima de la pantalla
    caja("g_pata_i", (0.036, 0.085, 0.032), (0.036, -0.055, 0.017), P, r, bisel=0.010)
    caja("g_pie_i", (0.040, 0.034, 0.030), (0.036, -0.092, 0.017), P2, r, bisel=0.010)
    br = vacio("g_brazo", HOMBRO, r)
    L1 = 0.125
    caja("g_brazo_a", (0.033, L1, 0.031), (0, -L1 / 2 + 0.010, 0), P, br, bisel=0.009)
    cajas("g_brazo_r", [((0.034, 0.010, 0.032), (0, -0.058, 0)), ((0.034, 0.010, 0.032), (0, -0.080, 0))], P3, br, bisel=0.004)
    caja("g_mano", (0.041, 0.036, 0.029), (0, -L1 + 0.004, -0.001), P2, br, bisel=0.010)
    cajas("g_dedos", [((0.0022, 0.010, 0.012), (x, -L1 - 0.0125, 0.002)) for x in (-0.007, 0.007)], P3, br, bisel=0.0008)
    inv = r.matrix_world.inverted()

    def brazo(t):
        mm = m_movil(t)
        toca = inv @ (mm @ V3((0.020, 0.052, MOV_G / 2 + 0.0165)))          # arriba a la derecha de la pantalla: no tapa el mensaje
        toca += inv.to_3x3() @ (mm.to_3x3() @ V3((0.006, 0.006, 0.029))) * pata_k(t)
        d = (toca - HOMBRO).normalized()
        n = (inv.to_3x3() @ mm.to_3x3() @ V3((0, 0, 1))).normalized()
        return Matrix.Translation(toca - d * (L1 - 0.004)) @ ejes(-d, n).to_matrix().to_4x4()
    clava(br, brazo)
    cu, ojos, orejas, parp, chispas = cabeza_gato("g", r)
    clava(cu, lambda t: (lambda z, x, y, s: Matrix.Translation((0.004, -0.030, 0.088 + s)) @ Matrix.Rotation(z, 4, "Z") @ Matrix.Rotation(y, 4, "Y") @ Matrix.Rotation(x, 4, "X"))(*cuello(t)))
    for o in parp:
        curva(o, "scale", [(1, 1, max(0.0005, 0.0235 * (1 - ojos_k(t)))) for t in TT])
    borde = lambda t: 0.0122 - 0.0235 * (1 - ojos_k(t))        # hasta dónde baja el párpado: el brillo del ojo va por debajo, y con el ojo cerrado no se ve
    for o in chispas:
        curva(o, "location", [(0.0030, -0.0030, min(0.0050, borde(t) - 0.0026)) for t in TT])
        curva(o, "scale", [(max(0.001, ss(-0.0075, -0.0050, borde(t))),) * 3 for t in TT])
    solo(bpy.data.objects["g_bigotes"], (T["destapa"] - 0.03, T["fin"] + 1))      # tapado no hacen falta, y pincharían la tela
    # cola: sale del anca, da la vuelta por la izquierda, junto al portátil, y asoma por delante, siempre fuera de la mantita. Sigue el edredón
    bpy.context.view_layer.update()
    a = b.matrix_world @ V3((-0.050, 0.170, 0.030))
    pts = [a]
    for i, (rumbo, l) in enumerate(COLA):
        q = pts[-1] + V3((-math.sin(G(rumbo)), math.cos(G(rumbo)), 0)) * l
        q.z = max(alto_edredon(q.x, q.y) + 0.017, pts[-1].z - 0.05) + (0.006 if i >= 5 else 0) + (0.012 if i >= 6 else 0)
        pts.append(q)
    padre, mp = None, Matrix()
    for i in range(len(COLA)):
        l = (pts[i + 1] - pts[i]).length
        mw = Matrix.Translation(pts[i]) @ ejes(pts[i + 1] - pts[i], (0, 0, 1)).to_matrix().to_4x4()
        v = vacio(f"g_c{i}", padre=padre)
        g = 0.034 - 0.0012 * i
        caja(f"g_cb{i}", (g, l + 0.012, g), (0, l / 2, 0), P2 if i == len(COLA) - 1 else (P3 if i % 2 else P), v, bisel=0.009)
        lo, n_ = mp.inverted() @ mw, max(0, i - 3)
        clava(v, lambda t, lo=lo, n_=n_, i=i: lo @ Matrix.Rotation(G(n_ * (2.2 * math.sin(t * 1.9 - n_ * 0.6) + 4 * cola_k(t)) - (9 * cola_abre(t) if i >= 2 else 0)), 4, "Z") @ Matrix.Rotation(G(n_ * 2.5 * cola_k(t)), 4, "X"))
        padre, mp = v, mw
    return dict(raiz=r, cuello=cu, ojos=ojos, orejas=orejas, brazo=br)


# ---------------------------------------------------------------- la mantita
MA_C, MA_W, MA_H, MA_G = V3((0.352, 0.550, 0)), 0.405, 0.520, -8.0   # centro, ancho, largo y giro sobre la cama
CREMA = "#dccba6"


def _punto(m, nu, nv):
    """Punto gordo: columnas de ochos en relieve y dos franjas de color cerca del borde, con las coordenadas de la tela (UV)."""
    nt = m.node_tree
    N = lambda op, a, b=0.0: (lambda n: (setattr(n, "operation", op), [nt.links.new(v, n.inputs[i]) if hasattr(v, "links") else setattr(n.inputs[i], "default_value", v) for i, v in enumerate((a, b))], n.outputs[0])[2])(nt.nodes.new("ShaderNodeMath"))
    uv = nt.nodes.new("ShaderNodeTexCoord"); se = nt.nodes.new("ShaderNodeSeparateXYZ")
    nt.links.new(uv.outputs["UV"], se.inputs[0])
    u, v = N("MULTIPLY", se.outputs["X"], nu), N("MULTIPLY", se.outputs["Y"], nv)
    fu = N("FRACT", u)
    medio = N("ABSOLUTE", N("SUBTRACT", fu, 0.5))              # 0 en el centro de la columna … 0,5 en el surco
    uve = N("ABSOLUTE", N("SUBTRACT", N("FRACT", N("ADD", v, N("MULTIPLY", medio, 1.3))), 0.5))      # puntos en V
    alto = N("SUBTRACT", N("SUBTRACT", 1.0, N("POWER", N("MULTIPLY", medio, 2.0), 3.0)), N("MULTIPLY", N("POWER", N("MULTIPLY", uve, 2.0), 3.0), 0.75))
    bu = nt.nodes.new("ShaderNodeBump")
    bu.inputs["Strength"].default_value = 0.85; bu.inputs["Distance"].default_value = 0.0040
    nt.links.new(alto, bu.inputs["Height"])
    b = bsdf(m)
    nt.links.new(bu.outputs[0], b.inputs["Normal"])
    # color: el surco, más oscuro; franjas terracota en los dos extremos
    y = se.outputs["Y"]
    ext = N("MINIMUM", y, N("SUBTRACT", 1.0, y))
    fr = N("MAXIMUM", N("LESS_THAN", N("ABSOLUTE", N("SUBTRACT", ext, 0.105)), 0.026), N("LESS_THAN", N("ABSOLUTE", N("SUBTRACT", ext, 0.175)), 0.010))
    base = b.inputs["Base Color"].default_value[:]
    m1 = nt.nodes.new("ShaderNodeMix"); m1.data_type = "RGBA"
    c = [i for i in m1.inputs if i.type == "RGBA"]
    c[0].default_value = base; c[1].default_value = (*srgb("#a5452f"), 1)
    nt.links.new(fr, m1.inputs[0])
    m2 = nt.nodes.new("ShaderNodeMix"); m2.data_type = "RGBA"; m2.blend_type = "MULTIPLY"
    c2 = [i for i in m2.inputs if i.type == "RGBA"]
    m2.inputs[0].default_value = 1.0
    nt.links.new([o for o in m1.outputs if o.type == "RGBA"][0], c2[0])
    cc = nt.nodes.new("ShaderNodeCombineColor")
    g = N("ADD", 0.52, N("MULTIPLY", alto, 0.48))
    for i in cc.inputs:
        nt.links.new(g, i)
    nt.links.new(cc.outputs[0], c2[1])
    nt.links.new([o for o in m2.outputs if o.type == "RGBA"][0], b.inputs["Base Color"])


def mantita(tapados, k_levanta, brillo_k, foco, levantada, paso_alto, respira_k, tiembla_k, orejas, oreja_k, agarre):
    """Mantita de punto encima del gato. tapados = objetos que cubre · k_levanta(t) 0 tapando … 1 levantada · brillo_k(t) = luz rosa que se transparenta
    · foco = punto del mundo donde está el móvil · levantada(u, v) -> punto del mundo de la tela cuando la sujeta la mano (u 0…1 de izquierda a derecha, v 0 = borde de delante)
    · paso_alto(p, q) -> punto por el que pasa la tela al ir de p a q, por encima del gato (el tirón es una curva, no una recta) · respira_k, tiembla_k(t) = el gato respira; el móvil vibra
    · orejas = puntas de las orejas en el mundo · oreja_k = una función del tiempo por oreja: el tic que se marca en la tela · agarre = (u, v) de donde la coge la mano.
    Devuelve (objeto, camino), con camino(k) -> por dónde va el punto que sujeta la mano."""
    M = mat("manta", CREMA, 0.95)
    _punto(M, 34, 40)
    nx, ny = 118, 130
    gi = Matrix.Rotation(G(MA_G), 2)
    xy = lambda u, v: MA_C.to_2d() + gi @ V3(((u - 0.5) * MA_W, (v - 0.5) * MA_H)).to_2d()
    # obstáculo: el edredón y, encima, el gato y el móvil
    bpy.context.scene.frame_set(FF[0]); bpy.context.view_layer.update()
    arb = []
    for o in tapados:
        if o.type == "MESH":
            arb.append(BVHTree.FromPolygons([o.matrix_world @ v.co for v in o.data.vertices], [p.vertices[:] for p in o.data.polygons]))
    ob, su = np.empty((ny + 1, nx + 1)), np.empty((ny + 1, nx + 1))
    for j in range(ny + 1):
        for i in range(nx + 1):
            x, y = xy(i / nx, j / ny)
            h = s = alto_edredon(x, y) + 0.0045
            for a in arb:
                hit = a.ray_cast(V3((x, y, 1.6)), V3((0, 0, -1)))
                if hit[0] is not None:
                    h = max(h, hit[0].z + 0.0075)
            ob[j, i], su[j, i] = h, s
    q = np.pad(ob, 1, mode="edge")                             # cada punto, a la altura del más alto de sus vecinos: si no, las orejas asomaban por los lados de la tela
    ob = np.max([q[1 + a:ny + 2 + a, 1 + b:nx + 2 + b] for a in (-1, 0, 1) for b in (-1, 0, 1)], axis=0)
    # la tela, tensa por encima: se relaja hasta apoyarse
    z = ob.copy()
    cae = 1.7e-4
    for _ in range(1400):
        p = np.pad(z, 1, mode="edge")
        z = np.maximum(ob, (p[:-2, 1:-1] + p[2:, 1:-1] + p[1:-1, :-2] + p[1:-1, 2:]) / 4 - cae)
    alza = np.clip((z - su) / 0.05, 0, 1)
    vs, uvs = [], []
    for j in range(ny + 1):
        for i in range(nx + 1):
            x, y = xy(i / nx, j / ny)
            a = math.atan2(y - foco.y - 0.10, x - foco.x - 0.03)
            pl = 0.0060 * math.sin(a * 15 + 2.5 * noise.noise(V3((x * 8, y * 8, 2)))) * alza[j, i] * (1 - alza[j, i]) * 4
            vs.append((x, y, z[j, i] + max(0, pl)))
            uvs.append((i / nx, j / ny))
    fs = [(j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i) for j in range(ny) for i in range(nx)]
    def arriba(p):                                             # la tela levantada tampoco atraviesa al gato
        for a in arb:
            hit = a.ray_cast(V3((p.x, p.y, 1.6)), V3((0, 0, -1)))
            if hit[0] is not None and p.y > CAMA_GATO.y + 0.02:
                p.z = max(p.z, hit[0].z + 0.010)
        return tuple(p)
    le = [arriba(levantada(i / nx, j / ny)) for j in range(ny + 1) for i in range(nx + 1)]
    # flecos en los dos extremos: tiras de dos caras
    n0, fl = len(vs), 0.024
    nf = 27
    for v_, sg in ((0, -1), (1, 1)):
        for q in range(nf):
            u0, u1 = (q + 0.22) / nf, (q + 0.78) / nf
            k = len(vs)
            for t_ in (0, 0.5, 1):
                for u in (u0, u1):
                    uu = mezcla(u, (u0 + u1) / 2, 0.35 * t_)
                    j, i = (0 if v_ == 0 else ny), round(uu * nx)
                    x, y = xy(uu, v_ + sg * fl * t_ / MA_H)
                    x += 0.004 * t_ * math.sin(q * 2.7)
                    zz = mezcla(z[j, i], alto_edredon(x, y) + 0.004, min(1, t_ * 1.2))
                    vs.append((x, y, zz)); uvs.append((uu, v_))
                    a = V3(levantada(uu, v_))
                    le.append(tuple(a + V3((0.003 * math.sin(q * 2.7) * t_, 0, -fl * t_ if v_ == 0 else 0))))
            fs += [(k, k + 1, k + 3, k + 2), (k + 2, k + 3, k + 5, k + 4)]
    o = malla("mantita", vs, fs, M, suave=True)
    ul = o.data.uv_layers.new(name="UVMap")
    for l in o.data.loops:
        ul.data[l.index].uv = uvs[l.vertex_index]
    o.shape_key_add(name="Base")
    # al subir, la tela se suelta de las orejas: sin esto conservaba su forma unos fotogramas, como si fuera de cartón. `plano` = la misma tela muy alisada
    zp = z.copy()
    for _ in range(170):
        p = np.pad(zp, 1, mode="edge"); zp = (p[:-2, 1:-1] + p[2:, 1:-1] + p[1:-1, :-2] + p[1:-1, 2:]) / 4
    plano = [(p[0], p[1], float(zp[n // (nx + 1), n % (nx + 1)])) for n, p in enumerate(vs[:n0])]
    for v_ in (0, 1):                                          # cada fleco baja o sube con el borde del que cuelga
        for q in range(nf):
            for t_ in range(3):
                for u in ((q + 0.22) / nf, (q + 0.78) / nf):
                    p = vs[len(plano)]; j, i = (0 if v_ == 0 else ny), round(mezcla(u, (q + 0.5) / nf, 0.175 * t_) * nx)
                    plano.append((p[0], p[1], p[2] + float(zp[j, i] - z[j, i]) * (1 - min(1, 0.6 * t_))))
    k = o.shape_key_add(name="plano")
    k.data.foreach_set("co", [c for p in plano for c in p])
    curva(o.data.shape_keys, 'key_blocks["plano"].value', [ss(0.03, 0.22, k_levanta(t)) * (1 - k_levanta(t)) ** 2 for t in TT])
    al = [tuple(paso_alto(V3(p), V3(q))) for p, q in zip(vs, le)]
    for nom, co, fn in (("alto", al, lambda q: 2 * q * (1 - q)), ("levantada", le, lambda q: q * q)):      # curva de Bézier: por encima del gato
        k = o.shape_key_add(name=nom)
        k.data.foreach_set("co", [c for p in co for c in p])
        curva(o.data.shape_keys, f'key_blocks["{nom}"].value', [fn(k_levanta(t)) for t in TT])
    # el gato respira debajo; el móvil vibra; y a ratos una oreja da un tic. Solo mientras está tapado
    alz = [float(alza[j, i]) for j in range(ny + 1) for i in range(nx + 1)] + [0.0] * (len(vs) - n0)
    tapa_ = lambda t: 1 - ss(0.0, 0.2, k_levanta(t))
    cerca = lambda p, c, r: math.exp(-((p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2) / (r * r))
    def clave(nom, dif, fn, lo=0.0):
        k = o.shape_key_add(name=nom)
        k.slider_min = lo; k.slider_max = 1.0
        k.data.foreach_set("co", [c + d for p, e in zip(vs, dif) for c, d in zip(p, e)])
        curva(o.data.shape_keys, f'key_blocks["{nom}"].value', [fn(t) * tapa_(t) for t in TT])
    clave("respira", [(0, 0, 0.0052 * a) for a in alz], respira_k, -1.0)
    clave("vibra", [tuple(V3((0.0030 * math.sin(p[0] * 210), 0, 0.0055 * abs(math.sin(p[1] * 160 + p[0] * 90)))) * cerca(p, foco, 0.105)) for p in vs], tiembla_k, -1.0)
    for i, (c, fn) in enumerate(zip(orejas, oreja_k)):
        clave(f"oreja{i}", [tuple(V3((0.016 * (1 if i else -1), -0.006, -0.013)) * cerca(p, c, 0.026)) for p in vs], fn)
    ia, ja = round(agarre[0] * nx), round(agarre[1] * ny)
    pa = [V3(q[ja * (nx + 1) + ia]) for q in (vs, al, le)]
    camino = lambda q: pa[0] * (1 - q) ** 2 + pa[1] * 2 * q * (1 - q) + pa[2] * q * q
    so = o.modifiers.new("grosor", "SOLIDIFY")
    so.thickness, so.offset = 0.0055, 0.0
    # luz rosa que se transparenta desde el móvil
    nt = M.node_tree
    ge = nt.nodes.new("ShaderNodeNewGeometry"); di = nt.nodes.new("ShaderNodeVectorMath"); di.operation = "DISTANCE"
    di.inputs[1].default_value = foco
    ra = nt.nodes.new("ShaderNodeMapRange"); ra.interpolation_type = "SMOOTHERSTEP"
    ra.inputs["From Min"].default_value, ra.inputs["From Max"].default_value, ra.inputs["To Min"].default_value, ra.inputs["To Max"].default_value = 0.02, 0.135, 1.0, 0.0
    mu = nt.nodes.new("ShaderNodeMath"); mu.operation = "MULTIPLY"; mu.name = "rosa"
    nt.links.new(ge.outputs["Position"], di.inputs[0]); nt.links.new(di.outputs["Value"], ra.inputs["Value"]); nt.links.new(ra.outputs[0], mu.inputs[0])
    bs = bsdf(M)
    bs.inputs["Emission Color"].default_value = (*srgb("#ff4f8f"), 1)
    nt.links.new(mu.outputs[0], bs.inputs["Emission Strength"])
    curva(nt, 'nodes["rosa"].inputs[1].default_value', [brillo_k(t) for t in TT])
    return o, camino
