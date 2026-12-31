"""Esqueleto común de José y Carlos: una postura por segundo → todas las piezas clavadas.

    Cu = Cuerpo(P)                          P = jose.jose(...) o carlos.carlos(...)
    Cu.anima(pose, cara, silla=objeto)      pose(t) → dict como base(); cara(t) → dict como CARA
Ejes de una postura: mira a +Y, su derecha es +X; (x, y) es el sitio de la silla y rz hacia dónde mira. Las manos y los pies van en esos ejes, con la
altura desde el suelo. Las piezas de jose.py y carlos.py miran a -Y: aquí se giran media vuelta.
Orientación de cada mano (oi, od): seis números, hacia dónde van los dedos y hacia dónde mira el dorso, y un séptimo, 0 = sigue al antebrazo, 1 = manda.
"""
import oficina_actual as O
from oficina_actual import *

MEDIA = Matrix.Rotation(math.pi, 4, "Z")
C_FLOJA = ((-.34, -.42, .05), (-.28, -.40, .02), (-.32, -.44, -.02), (-.42, -.50, -.07))
C_ABIERTA = ((-.08, -.16, .20), (-.03, -.12, .06), (-.05, -.14, -.08), (-.12, -.20, -.24))
C_LATA = ((-.86, -.92, .05), (-.90, -.98, .015), (-.94, -1.00, -.02), (-.98, -1.02, -.06))
C_PULGAR = ((-1.00, -1.28, .03), (-1.10, -1.34, .0), (-1.18, -1.36, -.02), (-1.26, -1.34, -.04))
G_0 = (0.0, 0.0, 0.0, 0.0)


def base(x=0.0, y=0.0, rz=0.0, **k):
    """sentado, con las manos en el regazo"""
    q = dict(x=x, y=y, rz=rz, h=.545, hy=-.05, lean=.03, tw=0.0, rol=0.0, cp=.05, cy=0.0, cr=0.0, sub=0.0,
             mi=(-.14, .25, .70), md=(.14, .25, .70), oi=(.2, 1, 0, 0, 0, 1, 0), od=(-.2, 1, 0, 0, 0, 1, 0), ci=C_FLOJA, cd=C_FLOJA, gi=G_0, gd=G_0,
             pi=(-.13, .40, .11), pd=(.13, .37, .11), ai=0.0, ad=0.0, gp=.10, poi=(-.45, -.6, -.5), pod=(.45, -.6, -.5), est=0.0, esd=0.0, casco=0.0, sil=None, gyi=None, gyd=None)      # gyi, gyd: guiñada de cada pie, si no vale la de gp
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
        elif c == "rz": r[c] = mezcla(a[c], b[c], k)
        else: r[c] = _mix(a[c], b[c], k)
    return r


def cadena(t, primera, *pasos):
    """pasos = (desde, hasta, postura): cada una releva a la anterior; la llegada se pasa un pelo"""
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


def m_cabeza(q):
    """ejes de la postura: la cara a +Y"""
    return m_torso(q) @ Matrix.Translation((0, .005, .575)) @ (rz(q["cy"]) @ rx(-q["cp"] + q["lean"]) @ ry(q["cr"] - q["rol"])).to_matrix().to_4x4()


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
    r["tw"], r["cy"] = q["tw"] + a * reparto, a * (1 - reparto) - q["tw"] * .0
    r["cp"] = max(-.6, min(.6, -math.atan2(d.z, math.hypot(d.x, d.y)))) if cp is None else cp
    return r


CARA = dict(parp=.18, parpi=.05, ojo_z=1.0, ojo_x=1.0, iris=1.0, mir_x=0.0, mir_z=0.0, ceja_d=0.0, ceja_i=0.0, ceja_rd=0.0, ceja_ri=0.0, sonrisa=0.0, feliz=0.0, mueca=0.0, gaf_z=0.0, gaf_r=0.0)


def cara(**k): return {**CARA, **k}


def visemas(toma):
    """(centro, media anchura, forma, fuerza) por vocal"""
    out = []
    forma = dict(a=("a", 1.0), á=("a", 1.0), e=("e", .85), é=("e", .9), i=("e", .55), í=("e", .75), o=("o", .95), ó=("o", .95), u=("o", .55), ú=("o", .6))
    for p in PALABRAS:
        if p["toma"] != toma: continue
        vo = [c for c in p["w"].lower() if c in forma]
        if not vo: continue
        d = (p["e"] - p["s"]) / len(vo)
        for i, c in enumerate(vo):
            out.append((p["s"] + d * (i + .5), max(d * .62, .05), *forma[c]))
    return out


class Cuerpo:
    def __init__(s, P, sem=0):
        s.P, s.sem = P, sem
        s.L = P.get("L", (.25, .285, .40, .34))
        s.Z, s.Y = .178, -.120

    def fk(s, q):
        """todas las matrices (mundo). Las manos y los pies ya en sus ejes: +Y hacia los dedos o la punta"""
        r, B, Tt = {}, m_base(q), m_torso(q)
        r["torso"], r["cabeza"] = Tt @ MEDIA, m_cabeza(q) @ MEDIA
        b3 = B.to_3x3()
        for k, sg, m, o, p, es in (("izq", -1, "mi", "oi", "poi", "est"), ("der", 1, "md", "od", "pod", "esd")):
            hom = Tt @ V3((sg * .222, 0, .455 + q["sub"]))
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
            hip = B @ Matrix.Translation((0, q["hy"], q["h"])) @ rz(q["tw"] * .25).to_matrix().to_4x4() @ V3((sg * .088, 0, 0))
            rod, to = O._dos(hip, B @ V3(q[p]), s.L[2], s.L[3], b3 @ V3((sg * .16, .5, 1)))
            r["muslo_" + k] = (hip, O._orienta(hip, rod, b3 @ V3((0, .3, 1))), (1, 1, 1))
            r["espin_" + k] = (rod, O._orienta(rod, to, b3 @ V3((0, 1, .3))), (1, 1, 1))
            r["pie_" + k] = Matrix.Translation(to) @ (b3 @ (rz(-sg * q["gp"] if q[y] is None else q[y]) @ rx(q[a])).to_matrix()).to_4x4()
        return r

    def anima(s, pose, cara_, voz=(), silla=None, parpadeos=(), f0=0, f1=None):
        P, f1 = s.P, FFIN if f1 is None else f1
        ch = {}

        def pon(o, path, v): ch.setdefault((o.name if hasattr(o, "name") else str(o), path), (o, path, []))[2].append(v)

        def matriz(o, m):
            l, q, e = m.decompose() if isinstance(m, Matrix) else m
            o.rotation_mode = "QUATERNION"
            pon(o, "location", tuple(l)); pon(o, "rotation_quaternion", q)
            if e != (1, 1, 1) and not isinstance(m, Matrix) or (o.name, "scale") in ch: pon(o, "scale", tuple(e))
        s.q = {}
        est = any(pose(f / FPS)["est"] or pose(f / FPS)["esd"] for f in range(f0, f1 + 1, 6))
        for f in range(f0, f1 + 1):
            t = f / FPS
            q = pose(t); r = s.fk(q)
            matriz(P["torso"], r["torso"]); matriz(P["cabeza"], r["cabeza"])
            for k in ("izq", "der"):
                for n in ("brazo", "ante", "muslo", "espin"):
                    l, c, e = r[f"{n}_{k}"]
                    o = P[n][k]; o.rotation_mode = "QUATERNION"
                    pon(o, "location", tuple(l)); pon(o, "rotation_quaternion", c)
                    if est and n in ("brazo", "ante"): pon(o, "scale", e)
                matriz(P["pie"][k], r["pie_" + k])
                h = P["mano"][k]
                l, c, _ = r["mano_" + k].decompose()
                h["raiz"].rotation_mode = "QUATERNION"
                pon(h["raiz"], "location", tuple(l)); pon(h["raiz"], "rotation_quaternion", c)
                lado = -1 if k == "izq" else 1
                cs, g = (q["ci"], q["gi"]) if k == "izq" else (q["cd"], q["gd"])
                for i, (n, p) in enumerate(h["dedos"]):
                    pon(n, "rotation_euler", (cs[i][0], 0, lado * cs[i][2])); pon(p, "rotation_euler", (cs[i][1], 0, 0))
                p0, p1 = h["pulgar"]
                pon(p0, "rotation_euler", (g[0], 0, lado * (.75 + g[1]))); pon(p1, "rotation_euler", (g[2], 0, -lado * (.35 + g[3])))
            if silla is not None:
                a = q["sil"] or (q["x"], q["y"], q["rz"])
                pon(silla, "location", (a[0], a[1], 0)); pon(silla, "rotation_euler", (0, 0, a[2]))
            s.cara(cara_(t), t, voz, parpadeos, pon)
            for i, c in enumerate(P.get("cordones", ())):       # cuelgan a plomo
                pon(c, "rotation_euler", (q["lean"] * .9 - .05 + .05 * ruido(t, 70 + i, 1.2), 0, 0))
            if "casco_piv" in P:
                pon(P["casco_piv"][1], "rotation_euler", (0, -q["casco"], 0))
        for (n, path), (o, _, v) in ch.items():
            if path == "rotation_quaternion":
                out = [v[0]]
                for c in v[1:]: out.append(-c if c.dot(out[-1]) < 0 else c)
                v = [tuple(c) for c in out]
            if len(set(v)) == 1: v = v[:1]
            curva(o, path, v, f0)

    def cara(s, v, t, voz, parpadeos, pon):
        P, Z, Y = s.P, s.Z, s.Y
        mo, zc = P.get("medida_ojo", .028), P.get("z_ceja", .230)
        par = max([0.0] + [1 - abs(t - c) / .075 for c in parpadeos if abs(t - c) < .075])
        pl = lambda k: min(1, max(.02, k * 10))
        for i, sg in enumerate((-1, 1)):                        # i = 0 es su derecha (-X de la pieza)
            pon(P["ojos"][i], "scale", (v["ojo_x"], 1, v["ojo_z"]))
            pon(P["iris"][i], "location", (sg * .062 + v["mir_x"], Y - .008, Z + v["mir_z"])); pon(P["iris"][i], "scale", (v["iris"], 1, v["iris"]))
            for q, z, sz, tope in (("parp", v["parp"], 1, 1.0), ("parpi", v["parpi"], -1, .3)):
                k = mezcla(z, max(tope, z), par)
                pon(P[q][i], "location", (sg * .062, Y - .006, Z + sz * mo * v["ojo_z"])); pon(P[q][i], "scale", (v["ojo_x"], pl(k), max(.01, k * v["ojo_z"])))
            cz, cr = (v["ceja_d"], v["ceja_rd"]) if i == 0 else (v["ceja_i"], v["ceja_ri"])
            pon(P["cejas"][i], "location", (sg * .062, Y - .007, zc + cz)); pon(P["cejas"][i], "rotation_euler", (0, G(sg * cr), 0))
        val = dict(a=0.0, e=0.0, o=0.0)
        for c, h, k, a in voz:
            if abs(t - c) < h: val[k] = max(val[k], a * (.5 + .5 * math.cos(math.pi * (t - c) / h)))
        tot = min(1, sum(val.values()))
        for k in ("sonrisa", "feliz", "mueca"): val[k] = v[k] * (1 - tot * .85)
        for o in P["boca"]:
            for kb in o.data.shape_keys.key_blocks[1:]:             # las bocas que aquí no se usan (Carlos trae más), a cero
                if kb.name not in val: kb.value = 0.0
            for k, x in val.items():
                pon(o.data.shape_keys, f'key_blocks["{k}"].value', x)
        ca = min(1.1, val["feliz"] * .25 + val["a"] * .35)
        pon(P["mandibula"], "location", (0, 0, .040 - .024 * ca)); pon(P["boca_e"], "location", (.003, Y - .0005, .060 - .012 * ca))
        if "gafas" in P:
            pon(P["gafas"], "location", (0, -.151, Z + v["gaf_z"])); pon(P["gafas"], "rotation_euler", (0, G(v["gaf_r"]), 0))
