"""Objetos de jefe-chatgpt, de bloques y con el mismo acabado que la oficina. Los dibujos salen de W/pantallas (pantallas.sh); si falta uno, color liso.

  caja_carton(M, n, imagen)     → vacío en el centro de la base. Abierta por arriba; el rótulo mira a -Y. CJ_W × CJ_D × CJ_H
  tus_cosas(M, caja)            → lo que asoma: planta, taza y pato
  carpeta(M, n, imagen)         → vacío en el centro de la hoja; la hoja mira a +Z y su arriba es +Y. CP_W × CP_H es la hoja
  boli(M)                       → vacío en la punta; el boli sale hacia +Z. BO_L
  hoja_seq(n, carpeta, a, b, col)  → material de papel que cambia: W/pantallas/<carpeta>/fNNNNN.jpg. Fuera del tramo se queda en el borde
  silla_nuevo(M)                → la silla del sustituto: alta, con respaldo bajito (que se vea la oficina por detrás) y cojín. Devuelve (vacío, altura del cojín)
  auricular(M, n)               → de los del teléfono de mesa. +Y a lo largo, la oreja a -Z
  fijo(M, n, loc, giro)         → teléfono de mesa: dict(raiz, suena=[rayitas], led)
  portatil_corbata(M, m_pant)   → el sustituto: ThinkPad sin marcas, corbata roja y cable de enchufe colgando. Origen: centro de la base; la pantalla mira a -Y
"""
from oficina_actual import *
import thinkpad as TPAD

CJ_W, CJ_D, CJ_H, CJ_G = .350, .280, .222, .006
CP_W, CP_H = .296, .208
BO_L, BO_R = .150, .0066


def imagen_mat(n, archivo, col, rough=.8, emit=0.0):
    """papel o cartón con el dibujo impreso (recibe luz, no brilla)"""
    p = os.path.join(PANT, archivo)
    m = mat(n, col, rough)
    if not os.path.exists(p):
        print(f"AVISO: falta pantallas/{archivo}, uso color liso", flush=True); return m
    nt, b = m.node_tree, bsdf(m)
    x = nt.nodes.new("ShaderNodeTexImage"); x.image, x.extension = bpy.data.images.load(p), "EXTEND"
    nt.links.new(x.outputs[0], b.inputs["Base Color"])
    b.inputs["Specular IOR Level"].default_value = .12      # sin este brillo, la tinta sale gris con la luz de cara
    if emit: nt.links.new(x.outputs[0], b.inputs["Emission Color"]); b.inputs["Emission Strength"].default_value = emit
    return m


def hoja_seq(n, carpeta, a, b, col="#F6F3EA"):
    d = os.path.join(PANT, carpeta)
    m = mat(n, col, .85)
    if not os.path.exists(os.path.join(d, f"f{a:05d}.jpg")): print(f"AVISO: falta pantallas/{carpeta}, uso color liso", flush=True); return m
    nt, p = m.node_tree, bsdf(m)
    x = nt.nodes.new("ShaderNodeTexImage"); im = bpy.data.images.load(os.path.join(d, f"f{a:05d}.jpg")); im.source = "SEQUENCE"
    x.image, x.extension = im, "EXTEND"
    u = x.image_user; u.frame_start, u.frame_duration, u.use_auto_refresh = 0, 1, True      # una secuencia normal sale rosa antes de empezar: aquí manda frame_offset, que nunca se sale del tramo
    import piezas
    piezas.curva(nt, f'nodes["{x.name}"].image_user.frame_offset', [float(min(b, max(a, round(t * 30))) - 1) for t in piezas.TT])
    nt.links.new(x.outputs[0], p.inputs["Base Color"]); p.inputs["Specular IOR Level"].default_value = .12
    return m


def silla_nuevo(M, z=1.20):
    """como la tuya, pero subida del todo y con el respaldo bajo"""
    N, G2 = M["negro2"], M["goma"]
    o = [caja("sn_a", (.49, .47, .075), (0, .02, .445 * z), M["silla"], bisel=.028, seg=3), caja("sn_ab", (.30, .30, .05), (0, 0, .39 * z), G2, bisel=.01), cilindro("sn_p", .026, .40, (0, 0, .29), M["inox2"], lados=14), cilindro("sn_p2", .040, .16, (0, 0, .18), G2, lados=14)]
    for s in (-1, 1): o += [caja("sn_b1", (.032, .040, .22), (s * .285, -.03, .57 * z), N, bisel=.008), caja("sn_b2", (.070, .25, .026), (s * .285, .0, .675 * z), G2, bisel=.011, seg=3), caja("sn_b3", (.07, .05, .03), (s * .255, -.03, .465 * z), N, bisel=.006)]
    o += [caja("sn_r", (.42, .040, .17), (0, -.235, .612 * z), M["silla2"], rot=(G(9), 0, 0), bisel=.018, seg=3), caja("sn_e", (.07, .035, .24), (0, -.225, .53 * z), N, rot=(G(12), 0, 0), bisel=.01)]
    for i in range(5):
        a = i * 2 * math.pi / 5 + .3
        o += [caja("sn_es", (.30, .046, .030), (.155 * math.cos(a), .155 * math.sin(a), .092), M["inox2"], rot=(0, G(5), a), bisel=.010), caja("sn_ru", (.050, .034, .054), (.300 * math.cos(a), .300 * math.sin(a), .027), G2, rot=(0, 0, a + .8), bisel=.014)]
    r = vacio("silla_nuevo"); pon("silla_nuevo_m", junta("silla_nuevo", o), padre=r)
    top = .4825 * z; h = .058
    caja("cojin", (.385, .300, h), (0, .105, top + h / 2 - .004), mat("cojin", "#D9A23A", .95), r, bisel=.024, seg=4)      # el cojín de los sitios importantes
    cajas("cojin_b", [((.022, .022, .022), (sx * .188, .105 + sy * .146, top + h / 2 - .004), Matrix.Rotation(.7, 4, "Z")) for sx in (-1, 1) for sy in (-1, 1)], mat("cojin2", "#8E3B2A", .9), r, bisel=.006)
    return r, top + h - .004


def auricular(M, n):
    r = vacio(n); c = mat("au_c", "#2B2F38", .45) if "au_c" not in bpy.data.materials else bpy.data.materials["au_c"]
    caja(n + "_a", (.040, .200, .024), (0, 0, .010), c, r, bisel=.010, seg=3)
    for s in (-1, 1): caja(f"{n}_b{s}", (.052, .054, .034), (0, s * .078, -.004), c, r, bisel=.012, seg=3); cilindro(f"{n}_o{s}", .017, .004, (0, s * .078, -.0215), M["negro"], r, lados=16)
    cable(n + "_ca", [(0, -.100, .010), (.004, -.150, .014), (.014, -.215, .010), (.004, -.270, -.012), (-.020, -.330, -.004)], .0042, c, r)
    return r


def fijo(M, n, loc, giro=0.0, esc=1.25):
    """teléfono de mesa claro, con el piloto y tres rayitas que dicen que suena"""
    e = vacio(n, loc, rot=(0, 0, giro)); e.scale = (esc,) * 3; t = vacio(n + "_t", padre=e)
    cu, cl, os_ = [mat(k, c, .5) if k not in bpy.data.materials else bpy.data.materials[k] for k, c in (("fj_c", "#C94A3A"), ("fj_t", "#F4EEE2"), ("fj_o", "#2B2F38"))]
    malla(n + "_c", [(-.095, -.105, 0), (.095, -.105, 0), (.095, .105, 0), (-.095, .105, 0), (-.095, -.105, .018), (.095, -.105, .018), (.095, .105, .072), (-.095, .105, .072)], [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], cu, t)
    q = Matrix.Rotation(math.atan2(.054, .21), 4, "X"); en = lambda x, y, z=0.0: (x, y, .045 + y * .257 + z)
    cajas(n + "_k", [((.019, .015, .008), en(.008 + i * .026, .022 - j * .021, .004), q) for i in range(3) for j in range(4)], cl, t, bisel=.002)
    a = vacio(n + "_a", padre=t); cajas(n + "_au", [((.040, .165, .026), en(-.058, 0, .030), q)], os_, a, bisel=.010); cajas(n + "_au2", [((.050, .050, .030), en(-.058, s * .072, .014), q) for s in (-1, 1)], os_, a, bisel=.010)
    led = mat(n + "_led", "#2A0505", .4, emit="#FF5A30", fuerza=0.0); caja(n + "_l", (.080, .030, .010), en(.038, .070, .004), led, t, (math.atan2(.054, .21), 0, 0), bisel=.003)
    am = bpy.data.materials.get("fj_suena") or mat("fj_suena", "#F7E04B", .6, emit="#F7E04B", fuerza=1.6)
    ra = [caja(f"{n}_r{i}", (.013, .006, .050), (.185 * math.sin(g), .02, .075 + .125 * math.cos(g)), am, e, (0, g, 0), bisel=.003) for i, g in enumerate((-.62, 0.0, .62))]
    return dict(raiz=e, tiembla=t, auricular=a, suena=ra, led=led)


def caja_carton(M, n="caja", imagen="caja-tuya.png", solapa=True):
    r = vacio(n)
    ca, dentro, canto = mat("cj_carton", "#B98A57", .92), mat("cj_dentro", "#94693F", .95), mat("cj_canto", "#D2A878", .95)
    w, d, h, g = CJ_W, CJ_D, CJ_H, CJ_G
    caja(n + "_f", (w, d, g), (0, 0, g / 2), ca, r, bisel=.002)
    caja(n + "_d", (w, g, h), (0, -d / 2 + g / 2, h / 2), ca, r, bisel=.0025); caja(n + "_t", (w, g, h), (0, d / 2 - g / 2, h / 2), dentro, r, bisel=.0025)
    for s in (-1, 1): caja(f"{n}_l{s}", (g, d - 2 * g, h), (s * (w / 2 - g / 2), 0, h / 2), ca, r, bisel=.0025)
    cajas(n + "_c", [((w - .004, g - .001, .0016), (0, s * (d / 2 - g / 2), h)) for s in (-1, 1)] + [((g - .001, d - .012, .0016), (s * (w / 2 - g / 2), 0, h)) for s in (-1, 1)], canto, r)
    pantalla_plana(n + "_r", w - .006, h - .006, imagen_mat(n + "_rot", imagen, "#B98A57", .9), Matrix.Translation((0, -d / 2 - .0006, h / 2)), r)
    for s in (-1, 1):                                       # asas: el hueco oscuro de los lados
        caja(f"{n}_a{s}", (.0016, .100, .030), (s * (w / 2 + .0003), .01, h - .062), mat("cj_hueco", "#2A1B10", 1.0), r, bisel=.0006)
    if solapa:                                              # la solapa de atrás, abierta y caída hacia fuera: de pie tapaba la boca del jefe. Las otras, metidas por dentro
        q = vacio(n + "_s", (0, d / 2 - .002, h), r, (G(-104), 0, 0))
        caja(n + "_s1", (w - .010, g * .8, .115), (0, 0, .057), ca, q, bisel=.002)
    return r


def tus_cosas(M, r, nombre="tus"):
    """lo que asoma por arriba, sin tapar el centro: ahí va la cara del jefe"""
    p = pon(nombre + "_planta", planta(M, 1), (-.120, .055, -.030), (0, 0, .7), r); p.scale = (.30,) * 3
    e = vacio(nombre + "_taza", (.112, -.040, CJ_H - .082), r, (0, 0, G(-28))); e.scale = (1.18,) * 3
    taza(M, 0, 0, 0, m="petroleo", rot=0, padre=e, nombre=nombre + "_tz")      # la misma que tienes siempre en la mesa
    # debajo, papeles y libretas: que no se vea el cartón vacío
    cajas(nombre + "_p", [((.200, .180, .020), (.060, .010, .125), Matrix.Rotation(.12, 4, "Z")), ((.190, .170, .014), (.066, .000, .142), Matrix.Rotation(-.10, 4, "Z"))], M["papel"], r, bisel=.002)
    caja(nombre + "_lb", (.180, .150, .010), (.060, .020, .154), M["coral"], r, (0, 0, .25), bisel=.002)
    d = vacio(nombre + "_pato", (.016, -.085, .172), r, (0, 0, G(18))); d.scale = (1.30,) * 3
    o = bpy.data.objects.get("pato")                         # el de tu mesa: se viene contigo
    if o is None: pato(M, 0, 0, 0); o = bpy.data.objects["pato"]
    o.parent, o.location, o.rotation_euler = d, (0, 0, 0), (0, 0, 0)
    return dict(planta=p, taza=e, pato=d)


def carpeta(M, n="papel", imagen="papel-baja.png"):
    """tabla con pinza y la hoja encima"""
    r = vacio(n)
    caja(n + "_t", (CP_W + .022, CP_H + .040, .005), (0, .010, -.0035), mat("cp_tabla", "#5B4028", .6), r, bisel=.002)
    plano(n + "_h", CP_W, CP_H, (0, 0, .0002), imagen_mat(n + "_dib", imagen, "#F6F3EA", .85), r)
    caja(n + "_p", (.095, .020, .008), (0, CP_H / 2 + .012, .004), M["inox2"], r, bisel=.002)
    cilindro(n + "_p2", .0055, .070, (0, CP_H / 2 + .021, .009), M["inox"], r, rot=(0, math.pi / 2, 0), lados=12)
    return r


def boli(M, n="boli"):
    """de los de propaganda: azul, con pulsador"""
    r = vacio(n)
    az, bl = mat("bo_az", "#1F55C9", .35, coat=.3), M["blanco"]
    cilindro(n + "_c0", .0008, .010, (0, 0, .005), M["inox"], r, lados=12, r2=.0036); cilindro(n + "_c1", .0040, .016, (0, 0, .018), M["inox"], r, lados=14, r2=.0062)
    cilindro(n + "_c2", .0066, .062, (0, 0, .057), az, r, lados=16); cilindro(n + "_c3", .0066, .048, (0, 0, .112), bl, r, lados=16); cilindro(n + "_c4", .0030, .014, (0, 0, .143), M["inox"], r, lados=12)
    caja(n + "_cl", (.0035, .0024, .042), (0, .0082, .114), M["inox"], r, bisel=.0008)
    return r


def portatil_corbata(M, m_pant, apertura=104):
    """el nuevo: su cara es la pantalla. La corbata cuelga del borde de delante"""
    r = vacio("nuevo")
    b = vacio("nuevo_tp", (0, .1165, .015), r)
    tp = TPAD.thinkpad(m_pant, b)
    tp["tapa"].rotation_euler.x = -G(apertura)
    for o in [h for e in bpy.data.objects if e.type == "EMPTY" and e.name.split(".")[0] == "logo" for h in e.children_recursive] + [o for o in bpy.data.objects if o.name.startswith("tp_t480")]: o.hide_render = True
    ro, ro2 = mat("nu_corb", "#C22A2A", .6), mat("nu_corb2", "#E9C04A", .6)
    c = vacio("nuevo_corbata", (.006, -.1200, .006), r, (0, G(-5), 0))
    caja("nc_n", (.050, .022, .040), (0, -.004, -.012), ro, c, bisel=.010, seg=3)
    malla("nc_p", [(-.020, -.012, -.028), (.020, -.012, -.028), (.040, -.014, -.215), (0, -.014, -.258), (-.040, -.014, -.215), (-.020, .000, -.028), (.020, .000, -.028), (.040, -.002, -.215), (0, -.002, -.258), (-.040, -.002, -.215)],
          [(0, 1, 2, 3, 4), (9, 8, 7, 6, 5), (0, 5, 6, 1), (1, 6, 7, 2), (2, 7, 8, 3), (3, 8, 9, 4), (4, 9, 5, 0)], ro, c)
    for i in range(3): caja(f"nc_r{i}", (.052 + i * .008, .003, .010), (0, -.0145, -.075 - i * .052), ro2, c, (0, rad_(28), 0))
    cable("nuevo_cable", [(.170, .060, .010), (.215, .070, .012), (.246, .060, -.060), (.240, .060, -.300), (.300, .160, -.590), (.420, .420, -.632), (.300, .800, -.632)], .0042, M["negro"], r)
    return dict(raiz=r, tp=tp, corbata=c)


rad_ = math.radians
