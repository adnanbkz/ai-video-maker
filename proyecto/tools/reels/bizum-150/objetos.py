"""Objetos de bizum-150, de bloques y hechos por código. Los usan las dos escenas.

  mats_vaso() → materiales del vaso (se comparten: 46 vasos, tres materiales)
  vaso(MV)    → vacío en el centro del vaso de café con tapa (boca hacia +Z, JOSÉ hacia -Y y +Y)
  vaso_malla(MV) → el mismo vaso fundido en una sola malla, para copiarlo 45 veces casi gratis
  vapor(...)  → dos cintas de vapor que suben de un punto
  movil(m)    → tu móvil; la pantalla mira a +Z local, arriba +Y. MOV_W × MOV_H × MOV_G
  mesa_terraza(), desayuno(sitio, giro), suelo_terraza(), silla_terraza(sitio, giro)
"""
from piezas import *

VASO_H, VASO_R0, VASO_R1 = .086, .0285, .0385        # vaso pequeño, de café a 1,20 €
VASO_R = (VASO_R0 + VASO_R1) / 2
VASO_ALTO = VASO_H + .012                             # de la base a lo alto de la tapa: lo que sube cada fila de la pirámide
MOV_W, MOV_H, MOV_G = .0780, .1520, .0085


def imagen_mat(n, archivo, col, rough=.7, emit=0.0):
    """papel con la imagen impresa (recibe luz, no brilla); si aún no está, color liso"""
    p = os.path.join(PANT, archivo)
    m = mat(n, col, rough)
    if not os.path.exists(p):
        print(f"AVISO: falta pantallas/{archivo}, uso color liso", flush=True)
        return m
    nt, b = m.node_tree, bsdf(m)
    x = nt.nodes.new("ShaderNodeTexImage"); x.image, x.extension = bpy.data.images.load(p, check_existing=True), "EXTEND"
    nt.links.new(x.outputs[0], b.inputs["Base Color"])
    if emit:
        nt.links.new(x.outputs[0], b.inputs["Emission Color"]); b.inputs["Emission Strength"].default_value = emit
    return m


# ---------------------------------------------------------------- vaso de café
def _torno(n, perfil, m, padre, lados=40, uv=False, suave=True):
    """perfil [(r, z)] girado en Z, con UV 0..1 a lo largo de la vuelta: u = .25 mira a -Y y u = .75 a +Y"""
    vs, fs = [], []
    for r, z in perfil:
        for i in range(lados + 1):
            a = 2 * math.pi * i / lados
            vs.append((-r * math.cos(a), -r * math.sin(a), z))     # u crece hacia la derecha de quien lo mira
    k = lados + 1
    for j in range(len(perfil) - 1):
        for i in range(lados): fs.append((j * k + i, j * k + i + 1, (j + 1) * k + i + 1, (j + 1) * k + i))
    o = malla(n, vs, fs, m, padre, suave=suave)
    if uv:
        u = o.data.uv_layers.new(name="UVMap")
        z0, z1 = perfil[0][1], perfil[-1][1]
        for l in o.data.loops:
            v = l.vertex_index
            u.data[l.index].uv = ((v % k) / lados, (perfil[v // k][1] - z0) / (z1 - z0))
    if o.data.polygons[0].normal.dot(o.data.polygons[0].center) < 0 and perfil[0][0] > 0: o.data.flip_normals()
    return o


def mats_vaso(emit=0.0):
    return dict(papel=imagen_mat("va_papel", "vaso.png", "#F7F5EF", .55, emit), liso=mat("va_liso", "#F7F5EF", .55), tapa=mat("va_tapa", "#2A2320", .4, coat=.25), hueco=mat("va_hueco", "#0C0908", .8))


def vaso(MV, nombre="vaso", lados=40, vacio_=False):
    """vaso de papel blanco con su tapa oscura"""
    r = vacio(nombre)
    h, a, b = VASO_H, VASO_R0, VASO_R1
    _torno("va_c", [(a, -h / 2), (b, h / 2 - .008)], MV["papel"], r, lados, uv=True)
    _torno("va_b", [(.0005, -h / 2 + .003), (a - .001, -h / 2 + .003), (a + .0012, -h / 2 + .001), (a + .0012, -h / 2 + .006)], MV["liso"], r, lados)
    _torno("va_t", [(b - .001, h / 2 - .010), (b + .0045, h / 2 - .010), (b + .0050, h / 2 - .003), (b + .0015, h / 2 + .001), (b - .001, h / 2 + .011), (b - .006, h / 2 + .012), (b - .008, h / 2 + .007), (.0005, h / 2 + .006)], MV["tapa"], r, lados)
    caja("va_ag", (.013, .0065, .002), (0, b * .60, h / 2 + .0062), MV["hueco"], r, bisel=.0008)
    return r


def vaso_malla(MV, lados=20):
    r = vaso(MV, "vaso_molde", lados)
    me = junta("vaso_m", list(r.children))
    me.shade_smooth()
    bpy.data.objects.remove(r)
    return me


def vapor(name, donde, ojo, tam=(.055, .150), fuerza_=.55, denso=.34, fin=None):
    """Humo del café: cintas transparentes que miran a la cámara. fin = segundo en que deja de echar humo de golpe."""
    m = bpy.data.materials.new(name)
    nt = m.node_tree
    nt.nodes.clear()
    N = lambda tipo, **kw: (lambda q: ([setattr(q, a, b) for a, b in kw.items()], q)[1])(nt.nodes.new(tipo))
    sa, mx, tr, em = N("ShaderNodeOutputMaterial"), N("ShaderNodeMixShader"), N("ShaderNodeBsdfTransparent"), N("ShaderNodeEmission")
    co, mp, no, gr, se = N("ShaderNodeTexCoord"), N("ShaderNodeMapping"), N("ShaderNodeTexNoise"), N("ShaderNodeMapRange"), N("ShaderNodeSeparateXYZ")
    no.inputs["Scale"].default_value = 2.6; no.inputs["Detail"].default_value = 2.0; no.inputs["Distortion"].default_value = 0.9
    mp.inputs["Scale"].default_value = (1.2, 0.75, 1)
    em.inputs["Color"].default_value = (*srgb("#fff1dc"), 1); em.inputs["Strength"].default_value = fuerza_
    L = nt.links.new
    L(co.outputs["UV"], mp.inputs["Vector"]); L(mp.outputs[0], no.inputs["Vector"]); L(co.outputs["UV"], se.inputs[0])
    gr.inputs["From Min"].default_value, gr.inputs["From Max"].default_value = 0.42, 0.74
    L(no.outputs[0], gr.inputs["Value"])

    def op(o, a, b):
        q = N("ShaderNodeMath", operation=o)
        for i, v in enumerate((a, b)):
            if hasattr(v, "links"): L(v, q.inputs[i])
            else: q.inputs[i].default_value = v
        return q.outputs[0]
    u, v = se.outputs["X"], se.outputs["Y"]
    bordes = op("MULTIPLY", op("MULTIPLY", u, op("SUBTRACT", 1.0, u)), 4.0)
    alto = op("MULTIPLY", op("SUBTRACT", 1.0, v), op("MINIMUM", op("MULTIPLY", v, 7.0), 1.0))
    L(op("MULTIPLY", op("MULTIPLY", op("MULTIPLY", bordes, bordes), alto), op("MULTIPLY", gr.outputs[0], denso)), mx.inputs[0])
    L(tr.outputs[0], mx.inputs[1]); L(em.outputs[0], mx.inputs[2]); L(mx.outputs[0], sa.inputs["Surface"])
    m.surface_render_method = "BLENDED"
    curva(nt, f'nodes["{mp.name}"].inputs["Location"].default_value', [(0.10 * ruido(t, 71, 0.4), -0.30 * t, 0.11 * t) for t in TT])
    # la cinta sube y, desde arriba, se ve tumbada hacia el fondo: el plano contiene la vertical inclinada y mira al ojo
    d = V3(donde)
    sube = V3((-.78, -.26, .52)).normalized()            # la brisa lo tumba hacia la izquierda: si subiera recto se saldría de cuadro
    n = (V3(ojo) - d); n = (n - sube * n.dot(sube)).normalized()
    q = Matrix((sube.cross(n), sube, n)).transposed().to_euler()
    out = []
    for i, (kw, kh, dx) in enumerate([(1, 1, 0.0), (.7, .8, .012)]):
        o = plano(f"{name}{i}", tam[0] * kw, tam[1] * kh, tuple(d + V3((dx, .004 * i, 0)) + sube * tam[1] * kh * .46), m, rot=tuple(q))
        o.visible_shadow = False
        if fin: solo(o, (0, fin))
        out.append(o)
    return out


# ---------------------------------------------------------------- tu móvil
def movil(m_pant):
    r = vacio("MOVIL")
    cu = mat("mov_c", "#0b0c10", 0.35, metal=0.4)
    caja("mov_cuerpo", (MOV_W, MOV_H, MOV_G), (0, 0, 0), cu, r, bisel=0.0032, seg=4)
    bsdf(m_pant).inputs["Specular IOR Level"].default_value = .18        # cristal casi mate: el cielo reflejado lavaba los negros
    p = plano("mov_pantalla", 0.0735, 0.1470, (0, 0, MOV_G / 2 + 0.0002), m_pant, r)
    p.visible_shadow = False
    for s, y, l in ((1, 0.030, 0.020), (-1, 0.040, 0.012), (-1, 0.022, 0.016)):
        caja("mov_boton", (0.0012, l, 0.003), (s * MOV_W / 2, y, 0), cu, r)
    return r


# ---------------------------------------------------------------- terraza
MESA_Z = .74


def mesa_terraza(x0=-.46, x1=.46, y0=-.30, y1=.232):
    """tablero de tablas de madera oscura, con sus juntas y su canto"""
    rnd = random.Random(7)
    cols = ["#4A2511", "#532B14", "#41200F", "#593018"]
    ms = [mat(f"tabla{i}", c, .52, coat=.12) for i, c in enumerate(cols)]
    paso = .0735
    y, i = y1, 0
    while y > y0 + .01:
        caja(f"tab{i}", (x1 - x0, paso - .0030, .026), ((x0 + x1) / 2, y - paso / 2, MESA_Z - .013 - rnd.uniform(0, .0006)), ms[(i * 3 + rnd.randrange(2)) % 4], bisel=.0028)
        y -= paso; i += 1
    caja("mesa_bajo", (x1 - x0 - .03, y1 - y - .03, .02), ((x0 + x1) / 2, (y1 + y) / 2, MESA_Z - .040), mat("mesa_bajo", "#1B110B", .9))
    # vetas: rayitas finas y oscuras en cada tabla
    vet = []
    for k in range(90):
        a = rnd.randrange(i)
        vet.append(((rnd.uniform(.05, .20), rnd.uniform(.0004, .0009), .0004), (rnd.uniform(x0 + .1, x1 - .1), y1 - (a + rnd.uniform(.15, .85)) * paso, MESA_Z + .0001 - .0003)))
    o = cajas("mesa_vetas", vet, mat("veta", "#26150C", .7)); o.visible_shadow = False


def desayuno(loc, giro):
    """platito blanco con medio cruasán de bloques: se reconoce desde arriba"""
    r = vacio("desayuno", loc, rot=(0, 0, giro))
    lo = mat("de_loza", "#E9E4DA", .35, coat=.4)
    _torno("de_plato", [(.0005, .0040), (.026, .0040), (.0300, .0050), (.0480, .0100), (.0495, .0108), (.0490, .0092), (.0300, .0012), (.0280, .0002), (.0005, .0002)], lo, r, 28)
    ms = [mat("de_cr1", "#B4641F", .5, coat=.3), mat("de_cr2", "#C97C30", .5, coat=.3)]
    R0, n = .025, 7                                            # media luna de rollitos muy redondeados que se montan unos en otros: gordos en el centro, finos en las puntas
    for i in range(n):
        u = (i - (n - 1) / 2) / ((n - 1) / 2)                  # -1..1
        g_, k_ = G(u * 98), math.cos(u * 1.25)
        an, al, la = .009 + .018 * k_, .008 + .015 * k_, .0125 + .0055 * k_
        o = caja(f"de_c{i}", (la, an, al), (R0 * math.sin(g_), R0 * math.cos(g_) - .012, .0050 + al / 2), ms[i % 2], r, (0, G(8) * u, -g_), bisel=min(la, al) * .46, seg=6)
        o.data.shade_smooth()
    rnd = random.Random(2)
    cajas("de_migas", [((.0020, .0016, .0012), (rnd.uniform(-.026, .026), rnd.uniform(-.030, -.012), .0050)) for _ in range(9)], ms[0], r)
    return r


def suelo_terraza():
    """baldosas claras de acera, fuera de foco"""
    a, b = mat("bald1", "#B9A993", .9), mat("bald2", "#A89882", .9)
    caja("acera", (6, 6, .05), (0, 1.5, -.031), mat("junta_s", "#7C7061", 1.0))
    c1, c2 = [], []
    for i in range(-7, 8):
        for j in range(-3, 14):
            (c1 if (i + j) % 2 else c2).append(((.292, .292, .02), (i * .30, j * .30, -.004)))
    cajas("baldosas1", c1, a, bisel=.003); cajas("baldosas2", c2, b, bisel=.003)


def silla_terraza(loc, giro):
    """silla de bar de aluminio y lamas, la de enfrente"""
    r = vacio("silla_t", loc, rot=(0, 0, giro))
    al, la = mat("st_al", "#C4CAD2", .35, .8), mat("st_lama", "#B5562F", .6)
    for x in (-.20, .20):
        for y in (-.20, .20):
            caja(f"st_p{x}{y}", (.026, .026, .45 if y < 0 else .82), (x, y, .225 if y < 0 else .41), al, r, bisel=.006)
    cajas("st_as", [((.40, .052, .014), (0, -.19 + i * .062, .455)) for i in range(7)], la, r, bisel=.004)
    cajas("st_re", [((.40, .014, .050), (0, .205, .58 + i * .070)) for i in range(4)], la, r, bisel=.004)
    return r
