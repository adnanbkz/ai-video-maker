"""Reel jefe-chatgpt: el remate. El rellano visto desde dentro de tu puerta (mirilla → fin). EEVEE no tiene lente de ojo de pez: aquí sale en perspectiva,
cuadrado y muy abierto (FOV grados), y mirilla_lente.py lo redondea y lo mete en la puerta.

blender-turno.sh -b --factory-startup -P mirilla.py -- [frames]     → fotogramas/rellano/fNNNNN.png (LADO × LADO)
PUERTA=1 blender-turno.sh -b --factory-startup -P mirilla.py        → fotogramas/puerta/pNN.png (ANCHO de ancho, con el agujero transparente): te acercas a la puerta; el último es el que se queda
Lo que pasa: de espaldas, vigilando el rellano → se gira con su caja y vuelve a llamar → lo cuenta → suelta la caja y pega el ojo a la mirilla (congela).
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
sys.dont_write_bytecode = True
import comun
for _k in ("m_cmd", "m_cd", "m_bandeja", "m_limpia", "m_anda", "m_noche", "m_ultimo", "apaga"): comun.T.setdefault(_k, 1e6)
import piezas
_FS = sorted({f + d for f in (comun.lista_frames([]) or range(comun.FR("mirilla"), comun._J["frames"])) for d in (0, 1)})
piezas.TT = [f / comun.FPS for f in _FS]


def _curva(idb, path, valores, f0=0):
    dim = len(valores[0]) if hasattr(valores[0], "__len__") else 0
    for i in range(max(1, dim)):
        v = [x[i] for x in valores] if dim else list(valores)
        n = 1 if max(v) - min(v) < 1e-9 else len(v)
        fc = piezas._fc(idb, path, i if dim else None)
        fc.keyframe_points.add(n)
        co = [0.0] * (2 * n); co[0::2], co[1::2] = _FS[:n], [float(x) for x in v[:n]]
        fc.keyframe_points.foreach_set("co", co); fc.keyframe_points.foreach_set("interpolation", [1 if n > 1 else 0] * n); fc.update()


piezas.curva = _curva
import oficina_actual as O
from oficina_actual import *
from objetos import *
import actores as AC
from actores import base, cadena, cadena_c, cara, a_base, d_base, m_base, m_cabeza, visemas, C_SENALA

from jefe import canal
import mirilla_lente as LL

S = nueva()
FOV = 112                                                   # grados del cuadrado; mirilla_lente.py lee el mismo número
LADO = int(os.environ.get("LADO", 1000))
Z_MIR = 1.50                                                # altura de la mirilla; tú estás en y = 0, mirando a +Y
M = O.materiales()


def puerta():
    """tu puerta por dentro, con la mirilla enorme: madera, molduras y un aro de latón. El agujero sale transparente"""
    ma, ma2, ma3 = mat("pu_1", "#5A3520", .55), mat("pu_2", "#4A2A19", .6), mat("pu_3", "#6B4229", .5)
    la, la2 = mat("pu_la", "#C99A45", .28, metal=.9), mat("pu_la2", "#7A5A24", .4, metal=.9)
    hu = bpy.data.materials.new("hueco"); nt = hu.node_tree; nt.nodes.clear()
    a, b = nt.nodes.new("ShaderNodeOutputMaterial"), nt.nodes.new("ShaderNodeHoldout"); nt.links.new(b.outputs[0], a.inputs[0])
    # 1 unidad = 1000 px
    for i in range(-5, 11): caja(f"pu_t{i}", (.2145, .06, 4.4), (-.5375 + i * .215, .05, 0), (ma, ma3, ma, ma2, ma3, ma)[i % 6], bisel=.006)
    rnd = random.Random(5)
    cajas("pu_ve", [((rnd.uniform(.002, .004), .004, rnd.uniform(.25, .9)), (rnd.uniform(-.54, .54), .0195, rnd.uniform(-1, 1))) for _ in range(46)], ma2)
    cajas("pu_ve2", [((rnd.uniform(.002, .004), .004, rnd.uniform(.25, .9)), (rnd.choice((-1, 1)) * rnd.uniform(.56, 1.6), .0195, rnd.uniform(-2, 2))) for _ in range(90)] + [((rnd.uniform(.002, .004), .004, rnd.uniform(.25, .9)), (rnd.uniform(-.54, .54), .0195, rnd.choice((-1, 1)) * rnd.uniform(1.45, 1.9))) for _ in range(20)], ma2)
    for z in (.735, -.79): caja(f"pu_m{z}", (3.6, .05, .035), (0, .010, z), ma3, bisel=.012, seg=3); caja(f"pu_n{z}", (3.6, .04, .012), (0, .012, z - .030), ma2, bisel=.004)
    c = V3((0, 0, .172)); r = .500                             # centro en y 788, radio 500
    def aro(n, perfil, m):
        vs, fs, L = [], [], 96
        for q, y in perfil:
            for i in range(L): an = 2 * math.pi * i / L; vs.append((c.x + q * math.cos(an), y, c.z + q * math.sin(an)))
        for j in range(len(perfil) - 1):
            for i in range(L): fs.append((j * L + i, j * L + (i + 1) % L, (j + 1) * L + (i + 1) % L, (j + 1) * L + i))
        malla(n, vs, fs, m, suave=True)
    aro("pu_aro", [(r + .040, .02), (r + .040, -.012), (r + .034, -.024), (r + .022, -.028), (r + .012, -.024), (r + .006, -.012), (r + .001, -.004)], la)
    aro("pu_aro2", [(r + .001, -.004), (r - .003, .010), (r - .004, .016)], la2)
    n = 96
    malla("pu_hu", [(c.x + (r - .002) * math.cos(2 * math.pi * i / n), .014, c.z + (r - .002) * math.sin(2 * math.pi * i / n)) for i in range(n)], [tuple(range(n))], hu)
    w = bpy.data.worlds.new("w"); S.world = w; next(x for x in w.node_tree.nodes if x.type == "BACKGROUND").inputs[0].default_value = (.05, .06, .09, 1)
    for p, e, col, s in (((-.9, -1.6, 1.3), 34, "#FFD9A8", .7), ((.9, -1.4, -.9), 9, "#8FB0FF", .8)):
        o = luz("L", "AREA", p, e, col, tuple(mira(p, (0, 0, .1)).to_euler()), size=s); o.data.specular_factor = 1.2
    # el cerrojo y el pomo: solo se ven al llegar
    caja("pu_ce", (.20, .05, .13), (.86, -.01, -.42), la, bisel=.014, seg=3); caja("pu_ce2", (.26, .035, .040), (.94, -.045, -.42), la2, bisel=.010, seg=3); cilindro("pu_ce3", .020, .05, (.86, -.06, -.42), la, rot=(math.pi / 2, 0, 0), lados=24)
    cilindro("pu_po0", .090, .02, (.86, .0, -1.02), la2, rot=(math.pi / 2, 0, 0), lados=40); bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=.078, location=(.86, -.10, -1.02)); po = bpy.context.object; po.data.materials.append(la); po.data.shade_smooth(); cilindro("pu_po1", .030, .10, (.86, -.04, -1.02), la, rot=(math.pi / 2, 0, 0), lados=24)
    luz("L_po", "AREA", (1.6, -1.9, .2), 16, "#FFD9A8", tuple(mira((1.6, -1.9, .2), (.86, 0, -.8)).to_euler()), size=.6)
    k = camara(fov_v=30, foco=3.5, f=22); k.data.dof.use_dof = False
    prepara_render(exposicion=0, bloom=.15, umbral=1.2, dispersion=0, motion_blur=False)
    S.render.film_transparent = True
    S.render.image_settings.file_format, S.render.image_settings.color_mode = "PNG", "RGBA"
    S.use_nodes = True; S.render.use_compositing = False
    S.render.resolution_x = int(os.environ.get("ANCHO", 1080)); S.render.resolution_y = S.render.resolution_x * 16 // 9
    d = os.environ.get("SALE", os.path.join(W, "fotogramas", "puerta")); os.makedirs(d, exist_ok=True)
    for i in range(LL.N) if not os.environ.get("SOLO_FINAL") else (LL.N - 1,):
        x, z, lejos = LL.acerca(i); k.location, k.rotation_euler = (x, -.96 / math.tan(G(15)) * lejos, z), (math.pi / 2, 0, 0)
        S.render.filepath = os.path.join(d, f"p{i:02d}.png")
        if os.environ.get("SALTA") and os.path.exists(S.render.filepath): continue
        bpy.ops.render.render(write_still=True); print("FRAME puerta", i, flush=True)


def rellano():
    """el descansillo de un bloque de pisos: suelo de terrazo, zócalo verde agua, la puerta de enfrente, un aplique y la escalera"""
    pa, zo, ra = mat("re_pared", "#E6DCC6", .95), mat("re_zocalo", "#7FA79B", .8), mat("re_raya", "#5E857A", .8)
    su, ro, bl = mat("re_suelo", "#A79C8C", .35), mat("re_rodapie", "#6E6257", .6), M["blanco"]
    ma, ma2, la = mat("re_mad", "#7A4A2C", .5), mat("re_mad2", "#5E3720", .55), mat("re_lat", "#C99A45", .3, metal=.85)
    X0, X1, Y1, H = -1.35, 1.55, 2.15, 2.55
    caja("re_s", (X1 - X0 + 2, Y1 + .6, .1), ((X0 + X1) / 2, Y1 / 2, -.05), su)
    rnd = random.Random(2)
    cajas("re_te", [((g := rnd.uniform(.008, .022), g * rnd.uniform(.6, 1.2), .001), (rnd.uniform(X0, X1), rnd.uniform(.1, Y1), .0006), Matrix.Rotation(rnd.uniform(0, 3), 4, "Z")) for _ in range(420)], mat("re_te", "#6F665B", .4)); cajas("re_te2", [((g := rnd.uniform(.006, .016), g, .001), (rnd.uniform(X0, X1), rnd.uniform(.1, Y1), .0007), Matrix.Rotation(rnd.uniform(0, 3), 4, "Z")) for _ in range(300)], mat("re_te3", "#DDD4C4", .4))
    cajas("re_ju", [((.004, Y1, .001), (X0 + .4 * i, Y1 / 2, .0009)) for i in range(8)] + [((X1 - X0, .004, .001), ((X0 + X1) / 2, .4 * i, .0009)) for i in range(6)], mat("re_ju", "#857B6E", .6))
    def muro(n, tam, p, cara):
        """pared con zócalo pintado hasta 1,15 m, su raya y el rodapié. cara = hacia dónde sale"""
        caja(n, tam, p, pa)
        f, eje = V3(cara), 0 if abs(cara[0]) else 1
        for k, z0, z1, g, m in (("z", 0, 1.15, .004, zo), ("r", 1.15, 1.18, .008, ra), ("p", 0, .09, .016, ro)):
            t_ = [tam[0], tam[1], z1 - z0]; t_[eje] = g
            q = V3((p[0], p[1], (z0 + z1) / 2)) + f * (tam[eje] / 2 + g / 2); caja(n + k, t_, tuple(q), m)
    muro("re_f", (X1 - X0 + .2, .1, H), ((X0 + X1) / 2, Y1 + .05, H / 2), (0, -1, 0))
    muro("re_i", (.1, Y1 + .2, H), (X0 - .05, Y1 / 2, H / 2), (1, 0, 0))
    caja("re_t", (X1 - X0 + 2, Y1 + .6, .1), ((X0 + X1) / 2, Y1 / 2, H + .05), pa)
    # la puerta de enfrente, con su felpudo
    x = -.42
    caja("re_mc", (.98, .05, 2.12), (x, Y1 - .02, 1.06), ma2, bisel=.012); caja("re_pu", (.84, .05, 2.02), (x, Y1 - .035, 1.02), ma, bisel=.006)
    for z, h in ((.52, .70), (1.45, .82)): caja("re_pm", (.60, .02, h), (x, Y1 - .065, z), ma2, bisel=.014, seg=3); caja("re_pn", (.52, .02, h - .08), (x, Y1 - .072, z), ma, bisel=.012, seg=3)
    cilindro("re_mi", .020, .02, (x, Y1 - .088, 1.52), la, rot=(math.pi / 2, 0, 0), lados=20); cilindro("re_po", .034, .05, (x + .34, Y1 - .10, 1.02), la, rot=(math.pi / 2, 0, 0), lados=20); caja("re_pl", (.13, .008, .075), (x, Y1 - .088, 1.70), la, bisel=.003)
    texto("re_2b", "2º B", .042, (x, Y1 - .0935, 1.685), M["negro"], None)
    caja("re_fe", (.72, .40, .022), (x, Y1 - .30, .012), mat("re_fel", "#7C5A35", 1.0), bisel=.008); caja("re_fe2", (.60, .28, .004), (x, Y1 - .30, .024), mat("re_fel2", "#5A4026", 1.0))
    # la escalera, a la derecha: sube, con su barandilla
    for i in range(7): caja(f"re_e{i}", (.27, 1.0, .175), (X1 - .52 + i * .27, Y1 - .50, .0875 + i * .175), su, bisel=.006); caja(f"re_eh{i}", (.29, 1.0, .03), (X1 - .53 + i * .27, Y1 - .50, .175 + i * .175 - .012), ro, bisel=.006)
    for i in range(6): caja(f"re_b{i}", (.022, .022, .86), (X1 - .50 + i * .27, Y1 - 1.03, .55 + i * .175), M["negro2"], bisel=.003)
    caja("re_pas", (2.1, .055, .05), (X1 + .25, Y1 - 1.03, 1.47), ma, rot=(0, -math.atan2(.175, .27), 0), bisel=.014, seg=3)
    muro("re_d", (.1, 1.12, H), (X1 + .05, .50, H / 2), (-1, 0, 0))
    caja("re_fd", (2.2, .1, H + 1), (X1 + 1.2, Y1 + .05, H / 2 + .2), pa)
    # aplique, interruptor con su lucecita y una planta de vecina
    ap = mat("re_ap", "#FFF3DC", .5, emit="#FFD9A0", fuerza=5.0)
    caja("re_a1", (.17, .05, .05), (.36, Y1 - .03, 1.93), la, bisel=.008); caja("re_a2", (.15, .11, .19), (.36, Y1 - .10, 2.05), ap, bisel=.03, seg=3)
    caja("re_in", (.075, .012, .075), (.24, Y1 - .006, 1.12 + .13), bl, bisel=.006); caja("re_il", (.014, .004, .008), (.24, Y1 - .014, 1.22 + .05), mat("re_il", "#3A1604", .4, emit="#FF7A1A", fuerza=6))
    p = pon("re_planta", planta(M, 0), (X0 + .26, Y1 - .30, 0), (0, 0, 1.0)); p.scale = (.62, .62, .72)


JX = V3((0, .82, 0))                                        # el jefe, pegado a tu puerta


def m_ref(t):
    """la caja, cuando está de cara a la puerta"""
    p = V3((0, .418, 1.122)) + V3((ruido(t, 41, .6), 0, ruido(t, 43, .7))) * .005
    p.z -= .012 * ss(T["recoge"], T["recoge"] + .35, t)        # en «Recoge» se le caen hasta los brazos
    p.z += .020 * golpe(t, T["gran_idea2"], .08, .5)
    return Matrix.Translation(p) @ (rx(G(-30)) @ ry(G(1.2 * ruido(t, 45, .4)))).to_matrix().to_4x4()


B_REF = m_base(dict(x=JX.x, y=JX.y, rz=math.pi))
GIRA = (T["se_gira"] - .06, T["se_gira"] + .50)             # se da la vuelta con la caja en brazos
O0, O1 = T["ojo"] + .04, T["congela"] - .04                 # se pega a la mirilla
ESP = V3((.02, 1.00, 0))


def rumbo(t): return math.pi * ss(*GIRA, t)


def m_caja(t):
    if t < GIRA[1]:                                         # va con él; de espaldas la lleva más plana
        k = ss(*GIRA, t); p = ESP.lerp(JX, k)
        inc = Matrix.Translation(V3((0, 0, -.06 * (1 - k)))) @ B_REF.inverted() @ m_ref(t)
        return m_base(dict(x=p.x, y=p.y, rz=rumbo(t))) @ inc @ Matrix.Rotation(G(22) * (1 - k), 4, "X")
    m = m_ref(t)
    s = ss(T["timbre2"] - .30, T["timbre2"] - .04, t) * (1 - ss(T["timbre2"] + .22, T["timbre2"] + .55, t))      # con una mano, se le vence un poco
    m = m @ Matrix.Translation(V3((CJ_W / 2, 0, 0))) @ Matrix.Rotation(G(-6 * s), 4, "Y") @ Matrix.Translation(V3((-CJ_W / 2, 0, 0)))
    k = ss(O0 - .06, O0 + .30, t)
    return Matrix.Translation(V3((0, -.12 * k, -.62 * k))) @ m


def manos_caja(q, t, lados=(-1, 1)):
    m = m_caja(t); r = m.to_3x3()
    for s, c, o, d, g, e_ in ((-1, "md", "od", "cd", "gd", "esd"), (1, "mi", "oi", "ci", "gi", "est")):      # las manos, en los costados, desde atrás
        if s not in lados: continue
        q[c] = a_base(q, m @ V3((s * (CJ_W / 2 + .032), .035, .105)))
        q[o] = (*d_base(q, r @ V3((s * -.12, -1, .02))), *d_base(q, r @ V3((s, -.10, .10))), 1)
        q[d], q[g], q[e_] = ((-.16, -.34, .08), (-.18, -.36, .02), (-.20, -.36, -.03), (-.24, -.38, -.09)), (-.3, -.1, -.3, 0), .10
    return q


def j_espalda(t):
    """de espaldas: mira a un lado y a otro, por si le ve alguien"""
    n = lambda s, f=1.0: ruido(t, s, f)
    u = t - T["mirilla"]
    mir = canal((0, -.15), (.18, -.15), (.42, .95), (.80, .85), (1.08, -.95), (1.42, -.85), (1.70, -.2))(u)
    q = base(ESP.x + .015 * math.sin(u * 4), ESP.y, 0, h=.885 + .010 * abs(math.sin(u * 4)), hy=0, lean=.06, rol=.03 * math.sin(u * 4), cp=.10, cy=mir, tw=mir * .22, cr=.04 * n(411, .7), sub=.012,
             pi=(-.10, .02, .088), pd=(.10, -.02, .088), gp=.05, poi=(-.7, -.3, -.8), pod=(.7, -.3, -.8))
    return manos_caja(q, t)


def j_gira(t):
    k = ss(*GIRA, t); p = ESP.lerp(JX, k); b = math.sin(math.pi * k)
    q = base(p.x, p.y, rumbo(t), h=mezcla(.885, .860, k) - .02 * b, hy=-.05 * k, lean=mezcla(.06, .18, k), cp=mezcla(.10, .20, k), cy=.45 * b, sub=mezcla(.012, -.012, k),
             pi=(-.10, .02, .088 + .05 * max(0, math.sin(2 * math.pi * k))), pd=(.10, -.02, .088 + .05 * max(0, -math.sin(2 * math.pi * k))), gp=.05, poi=(-.7, -.3, -.8), pod=(.7, -.3, -.8))
    return manos_caja(q, t)


def j_cuenta(t):
    """de frente, encogido, con su caja; mira al suelo y, en «Recoge», a ti"""
    n = lambda s, f=1.0: ruido(t, s, f)
    k = ss(T["recoge"] - .10, T["recoge"] + .25, t)
    su = T["suspira"]
    in_, out = golpe(t, su + .02, .22, .20), golpe(t, su + .34, .22, .75)      # coge aire y se desinfla
    idea = ss(T["gran_idea2"] - .12, T["gran_idea2"] + .10, t) * (1 - ss(T["recoge"] - .30, T["recoge"] - .02, t))
    cp = mezcla(.34, .16, k) - .14 * in_ + .16 * out
    q = base(JX.x, JX.y, math.pi + .03 * n(401, .4), h=.855 + .010 * in_ - .010 * out, hy=-.06, lean=.20 + .01 * n(402, .5) + .04 * out, cp=mezcla(cp, .10, idea) + .02 * n(403, .6), cy=.05 * n(404, .5) + .10 * math.sin((t - T["vacaciones"]) * 1.9) * (t < su), cr=mezcla(mezcla(-.05, .15, k), -.14, idea) + .02 * n(405, .5) + .03 * math.sin((t - T["gran_idea2"]) * 11) * idea, sub=mezcla(-.022 + .040 * in_ - .016 * out, .022, idea),
             pi=(-.10, .02, .088), pd=(.10, -.02, .088), gp=.05, poi=(-.7, -.3, -.8), pod=(.7, -.3, -.8))
    return manos_caja(q, t)


def j_timbra(t):
    """el timbre está al lado de tu puerta: se estira y vuelve a llamar"""
    q = j_cuenta(t)
    a = golpe(t, T["timbre2"] - .06, .06, .10)
    q.update(tw=-.16, cy=.10, cp=.12, cr=-.10, lean=.24, sub=.006)
    q["x"] -= .03
    manos_caja(q, t)
    w = V3((-.42, .235 - .035 * a, 1.43))
    q["md"] = a_base(q, w); q["od"] = (*d_base(q, V3((-.30, -.95, .12))), *d_base(q, V3((-.3, .1, 1))), 1); q["cd"], q["gd"], q["esd"], q["pod"] = C_SENALA, (-.6, .3, -.6, 0), .20, (.9, -.2, -.3)
    return q


X_OJO = .0535                                               # su ojo izquierdo (a la derecha de la imagen)


def j_ojo(t):
    """suelta la caja y pega el ojo a la mirilla"""
    n = lambda s, f=1.0: ruido(t, s, f)
    q = base(0, .55, math.pi, h=.80, hy=-.10, lean=.62, cp=.0, cy=.0, cr=.02, sub=.01, pi=(-.10, -.02, .088), pd=(.10, -.12, .088), gp=.05, poi=(-.7, -.3, -.8), pod=(.7, -.3, -.8))
    e = m_cabeza(q, CUELLO) @ V3((-X_OJO, .129, .178))
    d = V3((.001 * n(451, 2), D_OJO, Z_MIR + ALZA + .001 * n(452, 2))) - e
    q["x"] += d.x; q["y"] += d.y; q["h"] += d.z
    return manos_caja(q, t)


LUZ_OJO = float(os.environ.get("LUZ_OJO", .030))
D_OJO = float(os.environ.get("D_OJO", .062))                # a cuánto se queda de la lente: que se vea el ojo entero, con su ceja. Más cerca (.036) era un cuadrado negro y no se entendía
ALZA = float(os.environ.get("ALZA", .008))                  # y un poco alto: debajo va «¿Le abres?»
CUELLO = .575
j_pose = lambda t: cadena(t, j_espalda, (GIRA[0] - .02, GIRA[0], j_gira), (GIRA[1] - .02, GIRA[1] + .02, j_cuenta), (T["timbre2"] - .36, T["timbre2"] - .04, j_timbra), (T["timbre2"] + .16, T["timbre2"] + .56, j_cuenta), (O0, O1, j_ojo))


_cuenta = cara(parp=.42, parpi=.10, ceja_d=.006, ceja_i=.006, ceja_rd=14, ceja_ri=14, boca=dict(puchero=.6), mir_z=-.010)
_idea = cara(parp=.02, parpi=.12, ceja_d=.022, ceja_i=.022, ceja_rd=8, ceja_ri=8, boca=dict(orgullo=1.0), brillo=1.4)
_plano = cara(parp=.34, parpi=.16, ceja_d=.010, ceja_i=.010, ceja_rd=19, ceja_ri=19, boca=dict(puchero=1.0), brillo=1.5, ojo_z=1.05, iris=1.06, mir_z=-.003)


_vigila = cara(parp=.05, parpi=.05, ceja_d=.012, ceja_i=.012, ceja_rd=14, ceja_ri=14, boca=dict(puchero=.7), brillo=1.3)
_suspiro = cara(parp=.92, parpi=.10, ceja_d=.012, ceja_i=.012, ceja_rd=20, ceja_ri=20, boca=dict(o=.45, puchero=.3))
_pega = cara(parp=.06, parpi=.03, ceja_d=.012, ceja_i=.022, ceja_rd=6, ceja_ri=2, boca=dict(puchero=.6), brillo=1.5, iris=1.0, mir_z=0)


def monta():
    global CUELLO
    rellano()
    JF = AC.jefe(M, flores="mustias", gafas="caidas")
    CU = AC.Cuerpo(JF); CUELLO = CU.P["cuello"]
    s_ = T["suspira"]
    c_ = lambda t: cadena_c(t, _vigila, (T["timbre2"] + .25, T["timbre2"] + .60, _cuenta), (s_ + .22, s_ + .42, _suspiro), (s_ + .95, s_ + 1.25, _cuenta), (T["gran_idea2"] - .12, T["gran_idea2"] + .08, _idea), (T["recoge"] - .22, T["recoge"] + .12, _plano), (T["ojo"], T["ojo"] + .2, _pega))
    CU.anima(j_pose, c_, voz=visemas("j4"), parpadeos=(T["timbre2"] + .50, T["vacaciones"] + 1.15, T["vacaciones"] + 2.15, T["recoge"] - .55, T["ojo"] + .22), desde=T["mirilla"], hasta=T["congela"])
    CS = caja_carton(M, "suya", "caja-suya.png"); clava(CS, m_caja)
    p = pon("su_planta", planta(M, 2), (-.112, .050, .100), (0, 0, .5), CS); p.scale = (1.7,) * 3
    e = vacio("su_taza", (.115, .040, CJ_H - .085), CS, (0, 0, G(-32))); e.scale = (1.15,) * 3; taza(M, 0, 0, 0, m="coral", rot=0, padre=e, nombre="su_tz")
    cajas("su_p", [((.300, .220, .020), (0, .0, .110), Matrix.Rotation(.06, 4, "Z"))], M["papel"], CS, bisel=.002)
    w = bpy.data.worlds.new("w"); S.world = w
    b = next(x for x in w.node_tree.nodes if x.type == "BACKGROUND"); b.inputs[0].default_value, b.inputs[1].default_value = (*srgb("#8E9BB5"), 1), .10
    def area(n, p, h, col, e, size=.6, sombra=True, spec=.25):
        o = luz(n, "AREA", p, e, col, tuple(mira(p, h).to_euler()), size=size, sombra=sombra); o.data.specular_factor = spec
    area("L_techo", (.1, 1.15, 2.48), (.1, 1.15, 0), "#FFE3BC", 34, .7)
    area("L_ap", (.36, 1.86, 2.02), (.0, .6, 1.4), "#FFCF8E", 9, .22)
    area("L_cara", (-.45, .06, 2.05), (0, .62, 1.55), "#FFEBD4", 11.5, .5)      # la luz que le da de frente: la cara y el rótulo son el chiste
    area("L_caja", (.35, .04, 1.75), (0, .30, 1.15), "#FFF1E2", 3.0, .4, sombra=False)
    area("L_esc", (1.9, 1.5, 2.2), (.9, 1.7, .8), "#BFD2FF", 14, .8, sombra=False)
    lz = luz("L_lente", "POINT", (0, -.02, Z_MIR), .02, "#FFE9CF", sombra=False, shadow_soft_size=.02); lz.data.specular_factor = 0      # el ojo tapa la luz del rellano: un hilo de luz desde tu lado
    curva(lz.data, "energy", [LUZ_OJO * ss(O0 + .15, O1, t) for t in piezas.TT])
    c = camara(fov_v=FOV, foco=.62, f=11); c.data.clip_start = .004
    curva(c.data, "dof.focus_distance", [mezcla(.62, D_OJO + .005, ss(O0, O1, t)) for t in piezas.TT]); curva(c.data, "dof.aperture_fstop", [mezcla(11, 64, ss(O0, O1, t)) for t in piezas.TT])
    c.location, c.rotation_euler = (0, 0, Z_MIR), (math.pi / 2 - G(4), 0, 0)
    prepara_render(exposicion=.25, bloom=.30, umbral=1.0, dispersion=0)
    S.render.resolution_x = S.render.resolution_y = LADO
    S.render.image_settings.file_format = "PNG"
    S.frame_end = FFIN


if os.environ.get("PUERTA"): puerta()
else:
    monta(); renderiza("rellano", range(FR("mirilla"), FR("congela") + 1))
