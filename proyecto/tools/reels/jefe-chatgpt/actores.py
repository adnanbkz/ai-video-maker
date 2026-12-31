"""El jefe, con esqueleto (de wannacry-2017). Aquí el cuerpo y cómo se dobla; lo que hace está en escena.py y mirilla.py.

    Cu = Cuerpo(P)                          P = jefe(M)
    Cu.anima(pose, cara, voz=visemas("j2"), silla=objeto, desde=0, hasta=46.8)      pose(t) → dict como base(); cara(t) → dict como CARA
Ejes de una postura: mira a +Y, su derecha es +X; (x, y) es su sitio y rz hacia dónde mira (0 = +Y, igual que tú). Manos y pies en esos ejes, con la altura desde
el suelo. Las piezas miran a -Y: aquí se giran media vuelta.  oi, od = seis números (hacia dónde van los dedos y hacia dónde mira el dorso) y un séptimo:
0 = sigue al antebrazo, 1 = manda.   Sale de delete-sin-where/personajes.py y, el andar, de cable-cpd/gente_sala.py.
"""
import oficina_actual as O
from oficina_actual import *
import jefe as JE

rad = math.radians
MEDIA = Matrix.Rotation(math.pi, 4, "Z")
C_FLOJA = ((-.34, -.42, .05), (-.28, -.40, .02), (-.32, -.44, -.02), (-.42, -.50, -.07))
C_ABIERTA = ((-.08, -.16, .20), (-.03, -.12, .06), (-.05, -.14, -.08), (-.12, -.20, -.24))
C_ASA = ((-1.02, -1.18, .02), (-1.06, -1.22, .0), (-1.10, -1.24, -.01), (-1.16, -1.26, -.03))
C_PULGAR = ((-1.10, -1.38, .03), (-1.18, -1.42, .0), (-1.24, -1.42, -.02), (-1.30, -1.40, -.04))
C_SENALA = ((-.04, -.06, .0), (-1.10, -1.40, 0), (-1.18, -1.42, 0), (-1.24, -1.40, 0))
C_ROTU = ((-.62, -.86, .02), (-.70, -.98, .0), (-.92, -1.16, -.02), (-1.04, -1.20, -.04))
C_PINZA = ((-.52, -.62, .02), (-.62, -.70, .0), (-.80, -.90, -.02), (-.95, -1.00, -.05))
G_0 = (0.0, 0.0, 0.0, 0.0)


def base(x=0.0, y=0.0, rz=0.0, **k):
    """sentado, con las manos en el regazo"""
    q = dict(x=x, y=y, rz=rz, h=.545, hy=-.05, lean=.03, tw=0.0, rol=0.0, cp=.05, cy=0.0, cr=0.0, sub=0.0,
             mi=(-.14, .25, .70), md=(.14, .25, .70), oi=(.2, 1, 0, 0, 0, 1, 0), od=(-.2, 1, 0, 0, 0, 1, 0), ci=C_FLOJA, cd=C_FLOJA, gi=G_0, gd=G_0,
             pi=(-.13, .40, .11), pd=(.13, .37, .11), ai=0.0, ad=0.0, gp=.10, poi=(-.45, -.6, -.5), pod=(.45, -.6, -.5), est=0.0, esd=0.0, sil=None, gyi=None, gyd=None)
    q.update(k)
    return q


def _mix(a, b, k):
    if a is None or b is None: return b if k > .5 else a
    if isinstance(a, (tuple, list)): return tuple(_mix(x, y, k) for x, y in zip(a, b))
    return a + (b - a) * k


def mezcla_q(a, b, k):
    r = {}
    for c in a:
        if c in ("oi", "od"):                                   # el que no manda copia la dirección del otro
            x, y = a[c], b[c]
            if x[6] == 0: x = (*y[:6], 0)
            elif y[6] == 0: y = (*x[:6], 0)
            r[c] = _mix(x, y, k)
        else: r[c] = _mix(a[c], b[c], k)
    return r


def cadena(t, primera, *pasos):
    """pasos = (desde, hasta, postura[, cuánto se pasa]): cada una releva a la anterior"""
    q = primera(t)
    for a, b, fn, *p in pasos:
        if t <= a: break
        k = ss(a, b, t)
        if p: k += p[0] * math.sin(math.pi * ss(a + (b - a) * .72, b + (b - a) * .55, t))
        q = mezcla_q(q, fn(t), k) if t < b + (b - a) * .55 else fn(t)
    return q


def m_base(q): return Matrix.Translation((q["x"], q["y"], 0)) @ Matrix.Rotation(q["rz"], 4, "Z")


def m_torso(q):
    return m_base(q) @ Matrix.Translation((0, q["hy"], q["h"])) @ (rz(q["tw"]) @ rx(-q["lean"]) @ ry(q["rol"])).to_matrix().to_4x4()


ALTO_CUELLO = .575


def m_cabeza(q, cuello=ALTO_CUELLO):
    """ejes de la postura: la cara a +Y"""
    return m_torso(q) @ Matrix.Translation((0, .005, cuello)) @ (rz(q["cy"]) @ rx(-q["cp"] + q["lean"]) @ ry(q["cr"] - q["rol"])).to_matrix().to_4x4()


def a_base(q, p):
    """punto del mundo → ejes de la postura"""
    return tuple(m_base(q).inverted() @ V3(p))


def d_base(q, d): return tuple(m_base(q).to_3x3().inverted() @ V3(d))


def mira_a(q, p, limite=1.35, reparto=.30, cp=None):
    """gira cabeza y algo el torso hacia un punto del mundo"""
    r = dict(q)
    d = V3(p) - (m_base(q) @ V3((0, q["hy"], q["h"] + .72)))
    a = O._giro(0, math.atan2(-d.x, d.y) - q["rz"])
    a = max(-limite * 1.3, min(limite * 1.3, a))
    r["tw"], r["cy"] = q["tw"] + a * reparto, a * (1 - reparto)
    r["cp"] = max(-.6, min(.6, -math.atan2(d.z, math.hypot(d.x, d.y)))) if cp is None else cp
    return r


CARA = dict(parp=.18, parpi=.05, ojo_z=1.0, ojo_x=1.0, iris=1.0, brillo=1.0, mir_x=0.0, mir_z=0.0, ceja_d=0.0, ceja_i=0.0, ceja_rd=0.0, ceja_ri=0.0, boca={}, gaf_z=0.0, gaf_r=0.0, mand=0.0)


def cara(**k): return {**CARA, **k}


def mezcla_c(a, b, k):
    r = {c: _mix(a[c], b[c], k) for c in a if c != "boca"}
    r["boca"] = {c: mezcla(a["boca"].get(c, 0.0), b["boca"].get(c, 0.0), k) for c in {*a["boca"], *b["boca"]}}
    return r


def cadena_c(t, primera, *pasos):
    c = primera
    for a, b, d in pasos:
        if t <= a: break
        c = mezcla_c(c, d, ss(a, b, t))
    return c


def visemas(toma):
    """(centro, media anchura, forma, fuerza) por vocal"""
    out = []
    forma = dict(a=("a", 1.0), á=("a", 1.0), e=("e", .85), é=("e", .9), i=("e", .55), í=("e", .75), o=("o", .95), ó=("o", .95), u=("o", .55), ú=("o", .6))
    for p in PALABRAS:
        if p["toma"] != toma: continue
        vo = [c for c in p["w"].lower() if c in forma]
        if not vo: continue
        d = (p["e"] - p["s"]) / len(vo)
        for i, c in enumerate(vo): out.append((p["s"] + d * (i + .5), max(d * .62, .05), *forma[c]))
    return out


class Cuerpo:
    """P trae L (brazo, antebrazo, muslo, espinilla), hom (medio ancho y alto del hombro sobre la cadera), cuello, ox (sitio de los ojos), zc (cejas)"""

    def __init__(s, P):
        s.P, s.L, s.Z, s.Y = P, P["L"], .178, -.120

    def fk(s, q):
        """todas las matrices (mundo). Manos y pies ya en sus ejes: +Y hacia los dedos o la punta"""
        P = s.P
        r, B, Tt = {}, m_base(q), m_torso(q)
        r["torso"], r["cabeza"] = Tt @ MEDIA, m_cabeza(q, P["cuello"]) @ MEDIA
        b3 = B.to_3x3()
        for k, sg, m, o, p, es in (("izq", -1, "mi", "oi", "poi", "est"), ("der", 1, "md", "od", "pod", "esd")):
            hom = Tt @ V3((sg * P["hom"][0], 0, P["hom"][1] + q["sub"]))
            mu, f = B @ V3(q[m]), 1 + q[es]
            codo, mu = O._dos(hom, mu, s.L[0] * f, s.L[1] * f, b3 @ V3(q[p]))
            v = q[o]
            y0 = (mu - codo).normalized()
            auto = O._orienta((0, 0, 0), y0, b3 @ V3((0, -.1, 1)) if abs(y0.z) < .92 else b3 @ V3((0, -1, .2)))
            man = O._orienta((0, 0, 0), b3 @ V3(v[:3]), b3 @ V3(v[3:6])) if v[6] > 0 else auto
            if auto.dot(man) < 0: man = -man
            qm = auto.slerp(man, min(1, v[6]))
            r["brazo_" + k] = (hom, O._orienta(hom, codo, b3 @ V3((sg, 0, .1))), (1, f, 1))
            r["ante_" + k] = (codo, O._orienta(codo, mu, qm @ V3((0, 0, 1))), (1, f, 1))
            r["mano_" + k] = Matrix.Translation(mu) @ qm.to_matrix().to_4x4()
        for k, sg, p, a, y in (("izq", -1, "pi", "ai", "gyi"), ("der", 1, "pd", "ad", "gyd")):
            hip = B @ Matrix.Translation((0, q["hy"], q["h"])) @ rz(q["tw"] * .25).to_matrix().to_4x4() @ V3((sg * .090, 0, 0))
            rod, to = O._dos(hip, B @ V3(q[p]), s.L[2], s.L[3], b3 @ V3((sg * .10, 1, .25)))
            r["muslo_" + k] = (hip, O._orienta(hip, rod, b3 @ V3((0, .3, 1))), (1, 1, 1))
            r["espin_" + k] = (rod, O._orienta(rod, to, b3 @ V3((0, 1, .3))), (1, 1, 1))
            r["pie_" + k] = Matrix.Translation(to) @ (b3 @ (rz(-sg * q["gp"] if q[y] is None else q[y]) @ rx(q[a])).to_matrix()).to_4x4()
        return r

    def anima(s, pose, cara_, voz=(), silla=None, parpadeos=(), desde=0.0, hasta=1e9, extra=None):
        """fuera de [desde, hasta] se queda quieto en el borde. extra(q, r, t) → [(objeto, Matrix)]: lo que lleva en las manos"""
        P, ch, cache = s.P, {}, {}

        def pon(o, path, v): ch.setdefault((id(o), path), (o, path, []))[2].append(v)

        def matriz(o, m):
            l, q, e = m.decompose() if isinstance(m, Matrix) else m
            o.rotation_mode = "QUATERNION"
            pon(o, "location", tuple(l)); pon(o, "rotation_quaternion", q)
            if not isinstance(m, Matrix) and s.est: pon(o, "scale", tuple(e))
        tt = [min(max(t, desde), hasta) for t in TT]
        s.q = {t: pose(t) for t in sorted(set(tt))}
        s.est = any(q["est"] or q["esd"] for q in s.q.values())
        for t in tt:
            q = s.q[t]
            r = cache.get(t) or cache.setdefault(t, s.fk(q))
            matriz(P["torso"], r["torso"]); matriz(P["cabeza"], r["cabeza"])
            for k, lado in (("izq", -1), ("der", 1)):
                for n in ("brazo", "ante", "muslo", "espin"): matriz(P[n][k], r[f"{n}_{k}"])
                matriz(P["pie"][k], r["pie_" + k])
                h = P["mano"][k]
                matriz(h["raiz"], r["mano_" + k])
                cs, g = (q["ci"], q["gi"]) if k == "izq" else (q["cd"], q["gd"])
                for i, (n, p) in enumerate(h["dedos"]):
                    pon(n, "rotation_euler", (cs[i][0], 0, lado * cs[i][2])); pon(p, "rotation_euler", (cs[i][1], 0, 0))
                p0, p1 = h["pulgar"]
                pon(p0, "rotation_euler", (g[0], 0, lado * (.75 + g[1]))); pon(p1, "rotation_euler", (g[2], 0, -lado * (.35 + g[3])))
            if silla is not None:
                a = q["sil"] or (q["x"], q["y"], q["rz"])
                pon(silla, "location", (a[0], a[1], 0)); pon(silla, "rotation_euler", (0, 0, a[2]))
            s.cara(cara_(t), t, voz, parpadeos, pon)
            for i, c in enumerate(P.get("cordones", ())): pon(c, "rotation_euler", (-q["lean"] * .9 - .05 + .05 * ruido(t, 70 + i, 1.2), 0, 0))
            if "corbata" in P: pon(P["corbata"], "rotation_euler", (-q["lean"] * .85 + .05 * ruido(t, 75, 1.6), rad(-6) - q["rol"] + .06 * ruido(t, 76, 1.3), 0))
            if extra:
                for o, m in extra(q, r, t): matriz(o, m)
        for o, path, v in ch.values():
            if path == "rotation_quaternion":
                out = [v[0]]
                for c in v[1:]: out.append(-c if c.dot(out[-1]) < 0 else c)
                v = [tuple(c) for c in out]
            if len(set(v)) == 1: v = v[:1]
            curva(o, path, v)

    def cara(s, v, t, voz, parpadeos, pon):
        P, Z, Y = s.P, s.Z, s.Y
        mo, zc, ox = P["mo"], P["zc"], P["ox"]
        par = max([0.0] + [1 - abs(t - c) / .075 for c in parpadeos if abs(t - c) < .075])
        pl = lambda k: min(1, max(.02, k * 10))
        for i, sg in enumerate((-1, 1)):                        # i = 0 es su derecha (-X de la pieza)
            pon(P["ojos"][i], "scale", (v["ojo_x"], 1, v["ojo_z"]))
            pon(P["iris"][i], "location", (sg * ox + v["mir_x"], Y - .009, Z + v["mir_z"])); pon(P["iris"][i], "scale", (v["iris"], 1, v["iris"]))
            pon(P["brillo"][i], "scale", (v["brillo"],) * 3)
            for q, z, sz, tope in (("parp", v["parp"], 1, 1.0), ("parpi", v["parpi"], -1, .3)):
                k = mezcla(z, max(tope, z), par)
                pon(P[q][i], "location", (sg * ox, Y - .006, Z + sz * mo * v["ojo_z"])); pon(P[q][i], "scale", (v["ojo_x"], pl(k), max(.01, k * v["ojo_z"])))
            cz, cr = (v["ceja_d"], v["ceja_rd"]) if i == 0 else (v["ceja_i"], v["ceja_ri"])
            pon(P["cejas"][i], "location", (sg * ox, Y - .008, zc + cz)); pon(P["cejas"][i], "rotation_euler", (0, G(sg * cr), 0))
        val = dict(a=0.0, e=0.0, o=0.0)
        for c, h, k, a in voz:
            if abs(t - c) < h: val[k] = max(val[k], a * (.5 + .5 * math.cos(math.pi * (t - c) / h)))
        tot = min(1, sum(val.values()))
        for k, x in v["boca"].items(): val[k] = max(val.get(k, 0), x * (1 - tot * .72))
        for kb in P["boca"][0].data.shape_keys.key_blocks[1:]:
            for o in P["boca"]: pon(o.data.shape_keys, f'key_blocks["{kb.name}"].value', val.get(kb.name, 0.0))
        ca = min(1.2, val["a"] * .5 + val["o"] * .5 + val["e"] * .25 + val.get("sonrisa", 0) * .22 + val.get("grito", 0) * 1.2 + v["mand"])
        pon(P["mandibula"], "location", (0, 0, .040 - .024 * ca)); pon(P["boca_e"], "location", (P["bx"], Y - .0005, P["bz"] - .010 * ca))
        if P.get("gafas") and P.get("gafas_ojos"):
            pon(P["gafas"], "location", (0, -.151, Z + v["gaf_z"])); pon(P["gafas"], "rotation_euler", (0, G(v["gaf_r"]), 0))


# ---------------------------------------------------------------- piezas comunes
def hueso(name, largo, ancho, alto, m, bisel=.02):
    e = vacio(name)
    caja(name + "_c", (ancho, largo + min(ancho, alto) * .5, alto), (0, largo / 2, 0), m, e, bisel=bisel, seg=3)
    return e


def _boca(m, padre, formas, base_, pre):
    """cuatro mallas (labio, hueco, lengua, dientes) con las mismas formas"""
    NB = JE.NB

    def tira(name, vsde, mm, y):
        o = malla(pre + name, vsde(base_), [(i, i + 1, NB + i + 1, NB + i) for i in range(NB - 1)], mm, padre, loc=(0, y, 0))
        o.shape_key_add(name="Basis")
        for k, f in formas.items():
            sk = o.shape_key_add(name=k)
            for i, v in enumerate(vsde(f)): sk.data[i].co = v
        return o

    def hueco(f): return [(x, 0, zi) for x, zs, zi in f] + [(x, 0, zs) for x, zs, zi in f]
    def labio(f): return [(x * 1.13, 0, zi - .0045) for x, zs, zi in f] + [(x * 1.13, 0, zs + .0035) for x, zs, zi in f]
    def diente(f): return [(x * .93, 0, zs - min(.013, max(0, (zs - zi) - .004) * .55)) for x, zs, zi in f] + [(x * .93, 0, zs - .0008) for x, zs, zi in f]
    def lengua(f):
        c = f[NB // 2]
        alto = max(0, (c[1] - c[2]) - .012) * .36
        r = [(x * .74, 0, max(zi, c[2]) + .001) for x, zs, zi in f]
        return r + [(x * .74, 0, b[2] + alto * math.sqrt(max(0, 1 - (2 * i / (NB - 1) - 1) ** 2))) for i, ((x, zs, zi), b) in enumerate(zip(f, r))]
    return [tira("labio", labio, m["labio"], -.0008), tira("hueco", hueco, m["boca"], -.0020), tira("lengua", lengua, m["lengua"], -.0028), tira("diente", diente, m["diente"], -.0034)]


def _ojos(P, h, m, pre, ox, mo, zc, m_ceja, ceja=(.074, .016, .018), w=.056, al=.048):
    Z, Y = .178, -.120
    for k in ("ojos", "iris", "brillo", "parp", "parpi", "cejas"): P[k] = []
    for s in (-1, 1):
        o = vacio(f"{pre}ojo{s}", (s * ox, Y - .003, Z), h); caja(f"{pre}ojob{s}", (w, .010, al), (0, 0, 0), m["ojo"], o, bisel=.004)
        ir = vacio(f"{pre}iris{s}", (s * ox, Y - .009, Z), h); caja(f"{pre}irisc{s}", (.026, .004, .030), (0, 0, 0), m["iris"], ir, bisel=.002)
        br = vacio(f"{pre}bri{s}", (.0050, -.0025, .0070), ir); caja(f"{pre}irisb{s}", (.0080, .002, .0090), (0, 0, 0), m["brillo_ojo"], br)
        pa = vacio(f"{pre}parp{s}", (s * ox, Y - .006, Z + mo), h); caja(f"{pre}parpc{s}", (w + .006, .016, 2 * mo), (0, 0, -mo), m["parpado"], pa)
        pi = vacio(f"{pre}parpi{s}", (s * ox, Y - .006, Z - mo), h); caja(f"{pre}parpic{s}", (w + .006, .015, 2 * mo), (0, 0, mo), m["parpado"], pi)
        ce = vacio(f"{pre}ceja{s}", (s * ox, Y - .008, zc), h); caja(f"{pre}cejac{s}", ceja, (0, 0, 0), m_ceja, ce, bisel=.005)
        for k, x in zip(("ojos", "iris", "brillo", "parp", "parpi", "cejas"), (o, ir, br, pa, pi, ce)): P[k].append(x)
    P["ox"], P["mo"], P["zc"] = ox, mo, zc


def _miembros(P, pre, manga, puno, piel, pant, ancho, esc_mano):
    """brazo, antebrazo y mano con dedos; muslo y espinilla"""
    b, a, mu, es = P["L"]
    P["brazo"], P["ante"], P["mano"], P["muslo"], P["espin"], P["pie"] = {}, {}, {}, {}, {}, {}
    for lado, k in ((-1, "izq"), (1, "der")):
        P["brazo"][k] = hueso(f"{pre}brazo_{k}", b, ancho, ancho, manga, .03)
        e = P["ante"][k] = vacio(f"{pre}ante_{k}")
        caja(f"{pre}an{k}", (ancho * .92, a + .02, ancho * .88), (0, a / 2 - .035, 0), manga, e, bisel=.026, seg=3); caja(f"{pre}pu{k}", (ancho * .82, .046, ancho * .72), (0, a - .026, 0), puno, e, bisel=.012)
        q = P["mano"][k] = mano(f"{pre}mano_{k}", lado, piel, manga, largo_manga=.05)
        for x in ("_puno", "_manga"): bpy.data.objects.remove(bpy.data.objects[f"{pre}mano_{k}{x}"])
        q["raiz"].scale = (esc_mano,) * 3
        P["muslo"][k] = hueso(f"{pre}muslo_{k}", mu, .158, .158, pant, .032); P["espin"][k] = hueso(f"{pre}espin_{k}", es, .128, .130, pant, .026)


# ---------------------------------------------------------------- el jefe
def jefe(M, **k):
    """el jefe de ahora: ver jefe.py (flores, gafas)"""
    P = JE.cuerpo(M, **k)
    m = P["m"]
    P.update(L=(.300, .290, .430, .400), hom=(.232, .540), cuello=.640, bx=0.0, bz=.064)
    _miembros(P, "j_", m["traje"], m["camisa"], m["jpiel"], m["pant"], .128, 1.16)
    caja("j_reloj", (.068, .020, .044), (0, -.013, 0), m["oro"], P["mano"]["izq"]["raiz"], bisel=.004)
    mu = P["mano"]["izq"]["raiz"]                             # con esfera: cuando te lo enseña, tiene que verse que es un reloj
    caja("j_reloj1", (.056, .050, .009), (0, -.011, .0245), m["oro"], mu, bisel=.004, seg=3); caja("j_reloj2", (.044, .038, .003), (0, -.011, .0292), M["blanco"], mu, bisel=.0014)
    caja("j_reloj3", (.0040, .0170, .0016), (0, -.0035, .0314), m["gafa"], mu); caja("j_reloj4", (.0130, .0040, .0016), (.0055, -.011, .0314), m["gafa"], mu)
    for k in ("izq", "der"):
        f = P["pie"][k] = vacio("j_pie_" + k)
        caja("jz_a" + k, (.112, .285, .072), (0, .062, -.042), m["zapato"], f, bisel=.024, seg=3); caja("jz_t" + k, (.106, .110, .060), (0, -.010, .004), m["zapato"], f, bisel=.018); caja("jz_s" + k, (.116, .290, .016), (0, .062, -.080), m["gafa"], f, bisel=.005)
    return P


class Andar:
    """camino = [(t, x, y), …]. pos(t) → punto; dirige(t) → dirección; pie(lado, t) → (tobillo, cabeceo, giro). Los pies pisan de verdad: no patinan"""

    def __init__(s, camino, zancada=.60, ancho=.092, tobillo=.088):
        s.c = [(t, V3((x, y, 0))) for t, x, y in camino]
        s.w, s.tob = ancho, tobillo
        P, T_ = [p for _, p in s.c], [t for t, _ in s.c]
        d = [0.0]
        for a, b in zip(P, P[1:]): d.append(d[-1] + (b - a).length)
        s.P, s.T, s.d = P, T_, d
        s.t0, s.t1 = T_[0], T_[-1]
        s.n = max(1, round(d[-1] / zancada)); s.z = d[-1] / s.n
        s.r = min(.30, (s.t1 - s.t0) * .3)
        q = lambda k: min(max(k, 0), s.n) * s.z
        s.ev = []
        for k in range(1, s.n + 2):
            a, b = s.cuando(max(0, k - 1.5) * s.z), s.cuando(min(s.n, k - .5) * s.z)
            if k == s.n + 1: a, b = s.cuando((s.n - .5) * s.z), s.t1 + .16
            s.ev.append((k % 2, a, b, q(k - 2), q(k)))

    def largo(s, t):
        t = min(s.t1, max(s.t0, t)); d, T_ = s.d, s.T
        v1 = (d[-1] - d[-2]) / (T_[-1] - T_[-2])
        x = d[-1]
        for a, b, p, q in zip(T_, T_[1:], d, d[1:]):
            if t <= b: x = p + (q - p) * max(0, (t - a) / (b - a)); break
        if t > s.t1 - s.r: x += v1 * (s.t1 - t) * (1 - ss(0, 1, (s.t1 - t) / s.r))
        return x

    def punto(s, x):
        for a, b, p, q in zip(s.d, s.d[1:], s.P, s.P[1:]):
            if x <= b: return p.lerp(q, max(0, (x - a) / (b - a)))
        return s.P[-1].copy()

    def dir_(s, x):
        a, b = s.punto(max(0, x - .22)), s.punto(min(s.d[-1], x + .22))
        return (b - a).normalized() if (b - a).length > 1e-6 else (s.P[-1] - s.P[-2]).normalized()

    def cuando(s, x):
        a, b = s.t0, s.t1
        for _ in range(30):
            m = (a + b) / 2
            if s.largo(m) < x: a = m
            else: b = m
        return (a + b) / 2

    def pos(s, t): return s.punto(s.largo(t))
    def dirige(s, t): return s.dir_(s.largo(t))
    def fase(s, t): return s.largo(t) / s.z
    def anda(s, t): return ss(s.t0 - .05, s.t0 + .10, t) * (1 - ss(s.t1 - .22, s.t1 + .10, t))

    def pie(s, lado, t, alza=.11):
        """lado 0 = su derecho, 1 = su izquierdo → (punto, cabeceo, dirección en la que apunta)"""
        w = s.w * (1 if lado else -1)
        def planta(x):
            d = s.dir_(x)
            return s.punto(x) + V3((-d.y, d.x, 0)) * w, d
        x, k = 0.0, None
        for p, a, b, de, a_ in s.ev:
            if p != lado: continue
            if t >= b: x = a_
            elif t > a: k = ((t - a) / max(b - a, 1e-4), de, a_); break
        if k is None:
            p, d = planta(x)
            return p + V3((0, 0, s.tob)), 0.0, d
        (p, d), (q, e) = planta(k[1]), planta(k[2])
        u = k[0]
        c = p.lerp(q, ss(0, 1, u))
        z = alza * math.sin(math.pi * u) * min(1, (q - p).length / .4)
        cab = rad(-34 * math.sin(math.pi * min(1, u * 1.6)) * (1 - u) + 16 * ss(.6, .9, u) * (1 - ss(.92, 1, u)))
        baja = max(0, *(s.tob * math.cos(cab) + y * math.sin(cab) - s.tob for y in (-.205, .085)))
        return c + V3((0, 0, s.tob + baja + z)), cab, d.lerp(e, ss(0, 1, u)).normalized()
