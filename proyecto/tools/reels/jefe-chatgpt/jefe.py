"""El jefe de ahora (el de viernes-1758: pelo gris, moreno de playa, gafas de sol en la frente) con el esqueleto y la cara de wannacry-2017.
Aquí el torso y la cabeza sueltos; actores.py le pone brazos, piernas y movimiento, y escena.py lo que hace.

cuerpo(M, flores="vivas")  → dict con las piezas (mira a -Y local, su izquierda es +X). flores="mustias" y gafas="caidas": el del rellano, tres semanas después
"""
import comun
for _k in ("m_cmd", "m_cd", "m_bandeja", "m_limpia", "m_anda", "m_noche", "m_ultimo", "apaga"):   # momentos de sasser que nombra piezas.py
    comun.T.setdefault(_k, 1e6)
from piezas import *
V, rad = Vector, math.radians


def ease(m, x):
    x = min(1.0, max(0.0, x))
    if m == "l": return x
    if m == "o": return 1 - (1 - x) ** 3
    if m == "i": return x ** 3
    if m == "b":  # se pasa y vuelve
        return 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2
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
    """oscilación amortiguada que empieza en t0"""
    return 0.0 if t < t0 else amp * math.sin((t - t0) * frec * 2 * math.pi) * math.exp(-(t - t0) * amort)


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
    """codo o rodilla entre a y b; devuelve (articulación, extremo alcanzable)"""
    a, b = V(a), V(b)
    d = b - a
    L = min(d.length, (l1 + l2) * 0.999)
    u = d.normalized()
    b = a + u * L
    x = (l1 * l1 - l2 * l2 + L * L) / (2 * L)
    h = math.sqrt(max(l1 * l1 - x * x, 0))
    p = V(polo) - u * V(polo).dot(u)
    return a + u * x + p.normalized() * h, b


def forma_boca(w, ot, ob, sonrisa=0.0, sesgo=0.0, cuad=2.0, g=0.0022):
    """lista de (x, z_sup, z_inf) relativa al centro de la boca"""
    out = []
    for i in range(NB):
        u = -1 + 2 * i / (NB - 1)
        c = sonrisa * (u * u - .4) + sesgo * u + max(0, sesgo) * .6 * max(0, u) ** 2
        k = (1 - abs(u) ** cuad) ** (1 / cuad)
        out.append((w * u, c + g + ot * k, c - g - ob * k))
    return out


NB = 11   # columnas de la boca
BOCAS = dict(
    sonrisa=forma_boca(.050, .006, .024, .015, .000, 2.2),
    a=forma_boca(.042, .012, .036, .006, .000),
    e=forma_boca(.049, .010, .021, .011, .000, 2.6),
    o=forma_boca(.026, .016, .027, .000, .000),
    grito=forma_boca(.058, .024, .064, -.008, .000, 2.8),
    orgullo=forma_boca(.060, .004, .032, .024, .000, 2.4),
    puchero=forma_boca(.034, .001, .004, -.010, .000, 3.0),
    rabia_a=forma_boca(.050, .015, .040, -.012, .000, 2.4),
    rabia_e=forma_boca(.057, .013, .025, -.014, .000, 3.2),
)
BASE_BOCA = forma_boca(.044, .0, .0, .012, .0)


def boca(M, padre):
    """tres mallas (labio, hueco, dientes) con las mismas formas"""
    def tira(name, vsde, m, y):
        fs = [(i, i + 1, NB + i + 1, NB + i) for i in range(NB - 1)]
        o = malla(name, vsde(BASE_BOCA), fs, m, padre, loc=(0, y, 0))
        o.shape_key_add(name="Basis")
        for k, f in BOCAS.items():
            sk = o.shape_key_add(name=k)
            for i, v in enumerate(vsde(f)):
                sk.data[i].co = v
        return o

    def hueco(f): return [(x, 0, zi) for x, zs, zi in f] + [(x, 0, zs) for x, zs, zi in f]
    def labio(f): return [(x * 1.13, 0, zi - .0045) for x, zs, zi in f] + [(x * 1.13, 0, zs + .0035) for x, zs, zi in f]
    def diente(f):
        r = []
        for x, zs, zi in f: r.append((x * .93, 0, zs - min(.013, max(0, (zs - zi) - .004) * .55)))
        return r + [(x * .93, 0, zs - .0008) for x, zs, zi in f]
    def lengua(f):
        c = f[NB // 2]
        alto = max(0, (c[1] - c[2]) - .012) * .36
        r = [(x * .74, 0, max(zi, c[2]) + .001) for x, zs, zi in f]
        return r + [(x * .74, 0, b[2] + alto * math.sqrt(max(0, 1 - (2 * i / (NB - 1) - 1) ** 2))) for i, ((x, zs, zi), b) in enumerate(zip(f, r))]
    return [tira("b_labio", labio, M["labio"], -.0008), tira("b_hueco", hueco, M["boca"], -.0020),
            tira("b_lengua", lengua, M["lengua"], -.0028), tira("b_diente", diente, M["diente"], -.0034)]


Z_OJO, Y_CARA = 0.178, -0.120
HOM, L1, L2 = 1.46, 0.30, 0.29                             # altura del hombro, brazo y antebrazo


def mats(M):
    m = {}
    for n, c, r in [("traje", "#30426B", .85), ("traje2", "#212D4A", .85), ("pant", "#293657", .9), ("camisa", "#F1F1EC", .85), ("corbata", "#C22A2A", .6), ("corbata2", "#E9C04A", .6),
                    ("jpiel", "#DFA078", .72), ("jclara", "#F2D0B4", .72), ("jnariz", "#CF7654", .7), ("pelo_j", "#8F9298", .8), ("pelo_j2", "#C2C5CA", .8), ("cana", "#C2C5CA", .88), ("cana2", "#A9ACB2", .88), ("zapato", "#2A1A12", .35), ("parpado", "#E2AF8A", .8),
                    ("ojo", "#F6F4F0", .35), ("iris", "#1A120E", .3), ("boca", "#3A0D10", .8), ("labio", "#A4564A", .8), ("diente", "#FBFAF5", .35), ("lengua", "#C04A50", .6),
                    ("gafa", "#0C0C10", .12), ("gafa_o", "#C9A24A", .3), ("lap", "#3A3D44", .45), ("lap2", "#26282E", .5), ("lap3", "#8B9099", .4), ("etiq", "#FFFFFF", .7), ("etiq2", "#FF7A1A", .6),
                    ("flor", "#FF5B8A", .7), ("flor2", "#FFD23F", .7), ("flor3", "#4FC97A", .7), ("mus", "#A8687C", .9), ("mus2", "#B09650", .9), ("mus3", "#74845A", .9), ("mus4", "#7E6143", .9), ("ceja", "#777A81", .85), ("fresa", "#FF5B8A", .7), ("sol", "#FFD23F", .7), ("palma", "#4FC97A", .7), ("cielo", "#3FA7E8", .7), ("clavija", "#DDE6EE", .25), ("oro", "#D9A93A", .3)]:
        m[n] = mat("j_" + n, c, r)
    m["brillo_ojo"] = mat("j_brillo_ojo", "#FFFFFF", .5, emit="#FFFFFF", fuerza=1.8)
    m["pant_j"] = mat("j_pantalla", "#020203", .2, emit="#9FC4FF", fuerza=1.2)
    return m


def cuerpo(M, flores="vivas", gafas="frente"):
    import actores as A
    m, P = mats(M), {}
    P["m"] = m
    t = P["torso"] = vacio("j_torso")                       # origen en la cadera
    caja("jt_cad", (.35, .24, .16), (0, 0, .02), m["pant"], t, bisel=.03, seg=3)
    caja("jt_cint", (.37, .255, .035), (0, 0, .095), m["zapato"], t, bisel=.008); caja("jt_heb", (.05, .01, .035), (0, -.130, .095), m["oro"], t, bisel=.004)
    caja("jt_cam", (.36, .25, .46), (0, 0, .33), m["camisa"], t, bisel=.04, seg=3); caja("jt_barr", (.33, .10, .22), (0, -.095, .20), m["camisa"], t, bisel=.045, seg=4)
    for s in (-1, 1):                                       # americana abierta: delanteros, solapas y cuello
        caja(f"jt_am{s}", (.135, .285, .60), (s * .150, -.004, .265), m["traje"], t, bisel=.03, seg=3); caja(f"jt_sol{s}", (.050, .022, .26), (s * .098, -.146, .43), m["traje2"], t, (0, rad(s * 16), 0), bisel=.007)
        caja(f"jt_cu{s}", (.085, .035, .045), (s * .052, -.112, .572), m["camisa"], t, (0, rad(s * 24), 0), bisel=.008); caja(f"jt_bo{s}", (.085, .008, .018), (s * .160, -.148, .150), m["traje2"], t, bisel=.003)
    caja("jt_esp", (.40, .09, .60), (0, .100, .265), m["traje"], t, bisel=.03, seg=3); caja("jt_hom", (.46, .235, .13), (0, .012, .510), m["traje"], t, bisel=.045, seg=4); caja("jt_pan", (.055, .012, .035), (.150, -.150, .445), m["camisa"], t, (0, .2, 0), bisel=.003)
    co = P["corbata"] = vacio("j_corb", (.012, -.135, .535), t, (0, rad(-6), 0))      # corbata floja y torcida
    caja("jc_nu", (.044, .030, .040), (0, -.004, -.005), m["corbata"], co, bisel=.010)
    malla("jc_pa", [(-.018, -.010, -.02), (.018, -.010, -.02), (.034, -.040, -.30), (0, -.044, -.345), (-.034, -.040, -.30), (-.018, .004, -.02), (.018, .004, -.02), (.034, -.028, -.30), (0, -.032, -.345), (-.034, -.028, -.30)],
          [(0, 1, 2, 3, 4), (9, 8, 7, 6, 5), (0, 5, 6, 1), (1, 6, 7, 2), (2, 7, 8, 3), (3, 8, 9, 4), (4, 9, 5, 0)], m["corbata"], co)
    for i in range(4): caja(f"jc_r{i}", (.05 + i * .006, .004, .010), (0, -.0165 - i * .0072, -.075 - i * .062), m["corbata2"], co, (rad(-5), rad(28), 0))
    caja("jt_cue", (.125, .125, .15), (0, .0, .60), m["jpiel"], t, bisel=.02)
    # collar de flores: recién comprado y tieso, o mustio, vencido hacia abajo, con pétalos caídos y huecos
    if flores == "vivas":
        rnd = random.Random(4)
        for i in range(19):
            a = math.pi * 2 * i / 19
            f = math.cos(a) * .5 + .5                       # 1 = delante
            x, y, z = .172 * math.sin(a), -.045 - (.165 if f > .5 else .140) * math.cos(a), .614 - .100 * f ** 2.4
            caja(f"jf{i}", (.050, .036, .050), (x, y - .006 * f, z), m[("flor", "flor2", "flor3")[i % 3]], t, (rnd.uniform(-.4, .4), rnd.uniform(-.8, .8), a), bisel=.014, seg=3)
    else:
        rnd = random.Random(4)
        for i in range(20):
            if i in (4, 13): continue                           # las que se han caído por el camino
            a = math.pi * 2 * i / 20
            f = math.cos(a) * .5 + .5                           # 1 = delante
            x, y, z = .172 * math.sin(a), -.045 - (.165 if f > .5 else .137) * math.cos(a), .616 - .108 * f ** 2.4
            c = m[("mus", "mus2", "mus3", "mus", "mus4")[i % 5]]
            g = rnd.uniform(-.5, .5)
            caja(f"jf{i}", (.030, .026, .030), (x, y - .004 * f, z), c, t, (g, rnd.uniform(-.8, .8), a), bisel=.010)
            for k in range(3): caja(f"jfp{i}{k}", (.030, .010, .038), (x + .016 * math.cos(a) * (k - 1), y - .012 * f + .010 * (1 - f) + .016 * math.sin(a) * (k - 1), z - .020 - .006 * (k == 1)), c, t, (.25 * f, (k - 1) * .55 + g * .4, a), bisel=.004)
    # cabeza
    h = P["cabeza"] = vacio("j_cab")
    caja("jh_cr", (.255, .235, .300), (0, 0, .165), m["jpiel"], h, bisel=.016, seg=3)
    P["mandibula"] = vacio("j_mand", (0, 0, .040), h); caja("jh_ma", (.2535, .234, .072), (0, 0, 0), m["jpiel"], P["mandibula"], bisel=.016, seg=3)
    caja("jh_marca", (.236, .010, .078), (0, Y_CARA + .0035, Z_OJO), m["jclara"], h, bisel=.004)      # la marca de las gafas de sol
    caja("jh_nariz", (.044, .044, .060), (0, -.134, .118), m["jnariz"], h, (.18, 0, 0), bisel=.012, seg=3)
    for s in (-1, 1):                                       # las sienes, y solo las sienes, con canas
        caja(f"jh_or{s}", (.026, .050, .070), (s * .136, .005, .165), m["jpiel"], h, bisel=.009)
        # el pelo baja entero por el lado y por detrás de la oreja; lo gris es la patilla y unas vetas. Antes eran dos parches claros, uno a cada
        # lado de la oreja, y de perfil parecían dos ojos sin pupila
        caja(f"jh_la{s}", (.030, .196, .088), (s * .121, .012, .264), m["pelo_j"], h, bisel=.012)
        caja(f"jh_cb{s}", (.032, .078, .125), (s * .1215, .070, .200), m["pelo_j"], h, bisel=.012, seg=3)
        caja(f"jh_ca{s}", (.031, .034, .040), (s * .1222, -.040, .206), m["cana"], h, bisel=.008, seg=3)      # corta y pegada al pelo: si baja por la mejilla, parece un ojo cerrado
        cajas(f"jh_cc{s}", [((.004, .013, (.050, .036, .044)[i]), (s * .1348, (-.068, -.041, -.012)[i], (.256, .262, .250)[i])) for i in range(3)], m["cana2"], h, bisel=.002)
    caja("jh_pe", (.268, .205, .070), (0, .022, .322), m["pelo_j"], h, bisel=.028, seg=4); caja("jh_pn", (.258, .055, .220), (0, .105, .215), m["pelo_j"], h, bisel=.018, seg=3)
    for i, (x, w, z, g, c) in enumerate(((-.094, .082, .326, .26, 0), (-.034, .080, .338, .22, 1), (.028, .080, .347, .18, 0), (.086, .078, .351, .12, 1))): caja(f"jh_tu{i}", (w, .130, .076), (x, -.070, z), m["pelo_j2" if c else "pelo_j"], h, (.10, g, 0), bisel=.022, seg=4)
    A._ojos(P, h, m, "j_", .060, .028, .240, m["ceja"], (.074, .018, .020), .058, .050)
    b = P["boca_e"] = vacio("j_boca", (0, Y_CARA - .0005, .064), h)
    P["boca"] = A._boca(m, b, BOCAS, BASE_BOCA, "jb_")
    g = P["gafas"] = vacio("j_gafas", (0, -.130, .293), h, (rad(-16), 0, 0)) if gafas == "frente" else vacio("j_gafas", (.010, -.134, .302), h, (rad(-12), rad(11), 0))      # gafas de sol en la frente, o ya medio caídas
    for s in (-1, 1):
        caja(f"jg_l{s}", (.104, .014, .066), (s * .060, 0, 0), m["gafa"], g, bisel=.012, seg=3); caja(f"jg_o{s}", (.112, .010, .074), (s * .060, .004, 0), m["gafa_o"], g, bisel=.013, seg=3); caja(f"jg_p{s}", (.010, .16, .012), (s * .134, .075, .012), m["gafa_o"], g, (rad(18), 0, 0), bisel=.003)
    caja("jg_pu", (.030, .010, .010), (0, 0, .012), m["gafa_o"], g, bisel=.003)
    return P
