"""Retratos de bloques de whatsapp-madre: foto fija cuadrada de cada cara, para el chat y la llamada (los lee Movil.tsx).

Uso:  blender-turno.sh -b --factory-startup -P retratos.py -- [madre|ladron|disfraz|peluca,…]      LADO=768 (final) · MUESTRAS=32 · SALIDA=carpeta
Salen en 2026-12-29_whatsapp-madre/pantallas/retratos/<nombre>.png
Misma cabeza que el jefe de viernes-1758 (medidas de la cara, ojos y cejas), con otro pelo, otra piel y otra ropa. La cara mira a -Y.
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from piezas import *

rad = math.radians
Z_OJO, Y_CARA, NB = 0.178, -0.120, 13


def boca_sonrisa(padre, m, w=.052, curva_=.017, abre=.026):
    """sonrisa abierta: labio, hueco y dientes de arriba"""
    us = [-1 + 2 * i / (NB - 1) for i in range(NB)]
    sup = [(w * u, curva_ * (u * u - .45) + .003) for u in us]
    inf = [(w * u, curva_ * (u * u - .45) - .003 - abre * (1 - abs(u) ** 2.2) ** .5) for u in us]
    fs = [(i, i + 1, NB + i + 1, NB + i) for i in range(NB - 1)]
    capa = lambda n, a, b, mt, y: malla(n, [(x, y, z) for x, z in a] + [(x, y, z) for x, z in b], fs, mt, padre)
    capa("b_labio", [(x * 1.13, z - .005) for x, z in inf], [(x * 1.13, z + .005) for x, z in sup], m["labio"], -.0010)
    capa("b_hueco", inf, sup, m["boca"], -.0022)
    capa("b_diente", [(x * .94, max(zi, zs - .013)) for (x, zs), (_, zi) in zip(sup, inf)], [(x * .94, z - .0008) for x, z in sup], m["diente"], -.0034)


def cabeza(m, ceja="ceja", cejas=((0, .236, -4), (0, .236, 4)), mira_=(0, 0), parpado=.0):
    """cráneo, orejas, nariz, ojos y cejas; devuelve el vacío de la cabeza (origen en el cuello)"""
    h = vacio("cabeza", (0, 0, 1.55))
    caja("h_cr", (.255, .235, .300), (0, 0, .165), m["piel"], h, bisel=.020, seg=3)
    caja("h_ma", (.236, .225, .060), (0, .002, .030), m["piel"], h, bisel=.020, seg=3)
    caja("h_nariz", (.044, .040, .052), (0, -.134, .122), m["nariz"], h, (.18, 0, 0), bisel=.012, seg=3)
    for i, s in enumerate((-1, 1)):
        caja(f"h_or{s}", (.026, .050, .070), (s * .136, .005, .160), m["piel"], h, bisel=.009)
        caja(f"h_ojo{s}", (.056, .010, .050), (s * .060, Y_CARA - .003, Z_OJO), m["ojo"], h, bisel=.004)
        caja(f"h_iris{s}", (.028, .004, .034), (s * .060 + mira_[0], Y_CARA - .009, Z_OJO + mira_[1]), m["iris"], h, bisel=.002)
        caja(f"h_bri{s}", (.009, .002, .010), (s * .060 + mira_[0] + .006, Y_CARA - .0115, Z_OJO + mira_[1] + .008), m["ojo"], h)
        if parpado:
            caja(f"h_par{s}", (.062, .015, .050 * parpado), (s * .060, Y_CARA - .005, Z_OJO + .027 - .025 * parpado), m["parpado"], h, bisel=.002)
        dx, z, g = cejas[i]
        caja(f"h_ceja{s}", (.066, .016, .015), (s * .060 + dx, Y_CARA - .008, z), m[ceja], h, (0, rad(g), 0), bisel=.005)
    caja("cuello", (.120, .120, .16), (0, .01, 1.50), m["piel"], bisel=.02)
    return h


def rizos(h, m, semilla=5):
    """permanente corta y gris: cubos redondeados, dos tonos, alrededor de la cabeza; la cara queda libre"""
    rnd = random.Random(semilla)
    for a in range(9):                                          # flequillo y coronilla
        u = -1 + a / 4
        for j, (y, z, e) in enumerate(((-.108, .318, .070), (-.045, .352, .078), (.030, .358, .080), (.095, .325, .078))):
            t = .066 + rnd.uniform(-.006, .008)
            caja(f"h_ri{a}{j}", (t, e * .92, t * .95), (u * .138 + rnd.uniform(-.005, .005), y + rnd.uniform(-.006, .006), z - .052 * u * u + rnd.uniform(-.006, .006)),
                 m["pelo2" if (a + j) % 3 == 0 else "pelo"], h, (rnd.uniform(-.3, .3), rnd.uniform(-.35, .35), rnd.uniform(-.4, .4)), bisel=.022, seg=3)
    for s in (-1, 1):                                           # lados, hasta la oreja
        for i in range(4):
            for j in range(3):
                t = .062 + rnd.uniform(-.005, .008)
                caja(f"h_rl{s}{i}{j}", (t, t * 1.1, t), (s * (.150 + .010 * math.sin(i)), -.062 + j * .070 + rnd.uniform(-.006, .006), .300 - i * .048 + rnd.uniform(-.005, .005)),
                     m["pelo2" if (i + j) % 3 == 1 else "pelo"], h, (rnd.uniform(-.4, .4), rnd.uniform(-.4, .4), rnd.uniform(-.4, .4)), bisel=.021, seg=3)


def gafas(h, m):
    """de ver de cerca, con montura roja; los ojos se ven enteros"""
    g = vacio("gafas", (0, -.140, Z_OJO - .004), h)
    for s in (-1, 1):
        cajas(f"g_m{s}", [((.098, .010, .010), (s * .061, 0, .036)), ((.098, .010, .010), (s * .061, 0, -.036)), ((.010, .010, .082), (s * .061 - .045, 0, 0)), ((.010, .010, .082), (s * .061 + .045, 0, 0))], m["gafa"], g, bisel=.003)
        caja(f"g_p{s}", (.008, .14, .010), (s * .113, .072, .020), m["gafa"], g, bisel=.002)
    caja("g_pu", (.030, .010, .009), (0, 0, .016), m["gafa"], g, bisel=.003)


def perlas(h, m):
    for s in (-1, 1):
        cilindro(f"pe_e{s}", .004, .016, (s * .140, -.012, .116), m["oro"], h)
        bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=12, radius=.018)
        o = bpy.context.object; o.name = f"perla{s}"; o.data.materials.append(m["perla"]); o.data.shade_smooth()
        o.parent, o.location = h, (s * .142, -.014, .096)


def hombros(m):
    caja("t_cuerpo", (.42, .24, .40), (0, .02, 1.24), m["ropa"], bisel=.06, seg=4)
    caja("t_hom", (.52, .22, .15), (0, .02, 1.36), m["ropa"], bisel=.055, seg=4)
    for s in (-1, 1):
        caja(f"t_cu{s}", (.10, .030, .050), (s * .055, -.092, 1.432), m["cuello"], None, (0, rad(s * 28), 0), bisel=.010)
    for i in range(3):
        caja(f"t_bo{i}", (.022, .010, .022), (0, -.106, 1.37 - i * .06), m["oro"], bisel=.004)


def materiales(**cambia):
    d = dict(piel=("#D98F6C", .72), nariz=("#CB7455", .7), parpado=("#C97F60", .8), pelo=("#8E929B", .85), pelo2=("#B9BDC6", .85), ceja=("#6E727B", .8), ojo=("#F6F4F0", .35), iris=("#2A1A10", .3),
             boca=("#4A1016", .8), labio=("#B83A3E", .6), diente=("#FBFAF5", .35), gafa=("#B0182A", .3), perla=("#F4EEE2", .18), oro=("#D9A93A", .3), ropa=("#1E9C94", .85), cuello=("#F1EBDD", .85),
             colorete=("#DB7A66", .8), negro=("#14161C", .85), gorro=("#23262F", .95), raya=("#E9E6DC", .9))
    d.update(cambia)
    return {k: mat("r_" + k, c, r) for k, (c, r) in d.items()}


def madre():
    m = materiales()
    h = cabeza(m, cejas=((0, .243, -6), (0, .243, 6)))
    rizos(h, m); gafas(h, m); perlas(h, m); hombros(m)
    boca_sonrisa(vacio("boca", (0, Y_CARA - .0005, .062), h), m)
    for s in (-1, 1):
        caja(f"colorete{s}", (.046, .006, .026), (s * .088, Y_CARA + .0015, .108), m["colorete"], h, bisel=.002)
    h.rotation_euler = (rad(2), rad(3), rad(4))                 # ladea la cabeza: es la foto que pondría una madre
    return "#E3A64A", "#FFF1DC"


def ladron(disfraz=False):
    """antifaz y gorro; con disfraz=True se cambia el gorro por la peluca, las gafas y las perlas de tu madre"""
    m = materiales(piel=("#C98A62", .72), nariz=("#B8684A", .7), ropa=("#23262F", .9), cuello=("#23262F", .9), pelo=("#8E929B", .85), ceja=("#1C1410", .8), gafa=("#B0182A", .3))
    h = cabeza(m, cejas=((0, .240, 14), (0, .240, -14)), mira_=(.008, -.002))
    caja("antifaz", (.262, .012, .078), (0, Y_CARA + .0005, Z_OJO), m["negro"], h, bisel=.004)
    caja("antifaz_l", (.262, .18, .034), (0, -.03, Z_OJO + .004), m["negro"], h, bisel=.004)
    if disfraz:
        rizos(h, m); gafas(h, m); perlas(h, m)
    else:
        caja("gorro", (.272, .252, .110), (0, .004, .325), m["gorro"], h, bisel=.035, seg=4)
        caja("gorro_v", (.282, .262, .045), (0, .004, .276), m["gorro"], h, bisel=.012)
    hombros(m)
    for i in range(3):
        caja(f"t_raya{i}", (.43, .245, .022), (0, .02, 1.355 - i * .055), m["raya"], bisel=.004)
    b = vacio("boca", (.012, Y_CARA - .0005, .058), h, (0, rad(-7), 0))
    boca_sonrisa(b, m, w=.046, curva_=.014, abre=.012)
    h.rotation_euler = (rad(3), rad(-3), rad(-5))
    return "#4C3A7A", "#C9D4FF"


def peluca():
    """la peluca, las gafas y las perlas, sin cabeza y sin fondo: es lo que le cae encima al ladrón con la sexta cifra"""
    m = materiales()
    h = vacio("cabeza", (0, 0, 1.55)); rizos(h, m); gafas(h, m); perlas(h, m)
    h.rotation_euler = (rad(3), rad(-3), rad(-5))               # el mismo ladeo que el ladrón, para que encaje al aterrizar
    return None, "#C9D4FF"


def foto(nombre, fn):
    S = nueva()
    fondo, col = fn()
    if fondo:
        plano("fondo", 6, 6, (0, 1.6, 1.6), mat("r_fondo", fondo, .95, emit=fondo, fuerza=.35), rot=(math.pi / 2, 0, 0))
    hacia = lambda d, h: tuple(mira(d, h).to_euler())
    P = (0, 0, 1.70)
    luz("L_c", "AREA", (-1.1, -1.5, 2.5), 48, col, hacia((-1.1, -1.5, 2.5), P), size=1.0)
    luz("L_f", "AREA", (1.4, -1.3, 1.6), 14, "#CFE2FF", hacia((1.4, -1.3, 1.6), P), size=1.1, sombra=False)
    luz("L_r", "AREA", (1.0, 1.2, 2.5), 40, "#FFF3E0", hacia((1.0, 1.2, 2.5), P), size=.7)
    w = bpy.data.worlds.new("m"); S.world = w
    bg = next(n for n in w.node_tree.nodes if n.type == "BACKGROUND")
    bg.inputs[0].default_value, bg.inputs[1].default_value = (*srgb("#C8DAEC"), 1), .35
    c = camara(fov_v=33, foco=1.0, f=5.6)
    c.location = (.02, -1.02, 1.70); c.rotation_mode = "QUATERNION"; c.rotation_quaternion = mira(c.location, (0, 0, 1.685))
    prepara_render(exposicion=.10, bloom=.10, umbral=1.4, dispersion=.0, motion_blur=False)
    S.render.resolution_x = S.render.resolution_y = int(os.environ.get("LADO", 512))
    S.render.image_settings.file_format = "PNG"
    if not fondo:
        S.render.film_transparent, S.render.use_compositing, S.render.image_settings.color_mode = True, False, "RGBA"
    d = os.environ.get("SALIDA", os.path.join(PANT, "retratos")); os.makedirs(d, exist_ok=True)
    S.render.filepath = os.path.join(d, nombre + ".png")
    bpy.ops.render.render(write_still=True)
    print("RETRATO", S.render.filepath, flush=True)


QUIEN = dict(madre=madre, ladron=ladron, disfraz=lambda: ladron(True), peluca=peluca)
if __name__ == "__main__":
    a = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    for n in (a[0].split(",") if a and a[0] else QUIEN):
        foto(n, QUIEN[n])
