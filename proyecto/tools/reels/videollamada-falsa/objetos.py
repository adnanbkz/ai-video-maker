"""Objetos sueltos de videollamada-falsa. Solo la forma: lo que hacen lo pone escena.py.

cafetera(M, loc, giro)   de goteo, roja, con jarra (de wannacry-2017/objetos.py); la jarra mira a -X local. dict(raiz, piloto)
mueble_cafe(M, c)        el mueble donde está, con tazas. Devuelve la altura de la encimera
tu_movil(M, m_pant)      negro, el de factura-aws. x derecha, y arriba, z hacia ti; MOV_W × MOV_H × MOV_G      FR_MOV = cara de delante
movil_jefe(M, m_pant)    amarillo y gordo, para que se vea de lejos. Mismos ejes; por detrás, el bulto de la cámara y la LINTERNA. dict(raiz, led, foco)
haz(M)                   el chorro de luz de la linterna: cono que sale del origen hacia +Y, largo 1. Se estira con la escala. dict(raiz, mat)
"""
from piezas import *
import oficina_actual as O
from oficina_actual import MESA

MOV_W, MOV_H, MOV_G = .0780, .1520, .0085
PAN_W, PAN_H = .0725, .1450
FR_MOV = MOV_G / 2
MJ_W, MJ_H, MJ_G = .098, .190, .015                          # el del jefe
LINTERNA = V3((-.024, .062, -MJ_G / 2 - .004))               # sitio de la luz, por detrás y arriba (del revés, abajo)


def cafetera(M, loc, giro=0.0):
    r = vacio("cafetera", loc, rot=(0, 0, giro))
    RO, N, AC = mat("cf_rojo", "#D0341F", .32, coat=.4), M["negro"], M["inox"]
    caja("cf_base", (.30, .27, .055), (0, 0, .028), RO, r, bisel=.014, seg=3); caja("cf_plato", (.17, .19, .010), (-.055, 0, .060), N, r, bisel=.003)
    caja("cf_torre", (.105, .26, .40), (.095, 0, .235), RO, r, bisel=.022, seg=3); caja("cf_cab", (.29, .27, .115), (0, 0, .415), RO, r, bisel=.028, seg=3)
    caja("cf_tapa", (.20, .20, .018), (-.02, 0, .479), N, r, bisel=.006); caja("cf_emb", (.13, .15, .060), (-.055, 0, .335), N, r, bisel=.012)
    v = O._vidrio("cf_vidrio", (.75, .82, .85), .22)
    cilindro("cf_cafe", .0695, .105, (-.055, 0, .120), M["cafe"], r, lados=28, r2=.0650, bisel=.004)      # más estrecho que la jarra, que se cierra hacia arriba: si no, la atraviesa
    cilindro("cf_jarra", .074, .180, (-.055, 0, .160), v, r, lados=32, r2=.066).visible_shadow = False
    cilindro("cf_jt", .060, .018, (-.055, 0, .258), N, r, lados=28, bisel=.004); cajas("cf_asa", [((.016, .024, .130), (-.158, 0, .165)), ((.040, .024, .016), (-.140, 0, .222)), ((.040, .024, .016), (-.140, 0, .108))], N, r, bisel=.005)
    m = mat("cf_pil", "#0A2A10", .4, emit="#46FF6A", fuerza=7)
    cilindro("cf_led", .016, .010, (-.148, -.085, .415), m, r, (0, math.pi / 2, 0), 20); cajas("cf_bot", [((.008, .030, .022), (-.147, -.030 + i * .042, .415)) for i in range(3)], AC, r, bisel=.002)
    return dict(raiz=r, piloto=m)


def mueble_cafe(M, c):
    # a la altura de una barra (1,10 m) para que la cafetera asome por encima del hombro del jefe
    caja("cf_mu", (.50, .95, 1.06), (c.x, c.y, .55), M["roble"], bisel=.008); caja("cf_en", (.54, .99, .030), (c.x, c.y, 1.095), M["blanco"], bisel=.005)
    cajas("cf_pu", [((.014, .455, .94), (c.x - .253, c.y + s * .232, .56)) for s in (-1, 1)], M["fieltro3"], bisel=.004); cajas("cf_ti", [((.016, .012, .12), (c.x - .266, c.y + s * .05, .78)) for s in (-1, 1)], M["inox"], bisel=.003)
    z = 1.1105
    for i, (dy, m) in enumerate(((.33, "taza"), (.40, "mostaza"), (-.36, "petroleo"))): O.taza(M, c.x - .06 + .05 * (i % 2), c.y + dy, z, m, rot=2.6 + i, nombre="cf_taza")
    return z


def tu_movil(M, m_pant):
    r = vacio("TUMOVIL")
    cu = mat("mov_c", "#0b0c10", .35, metal=.4)
    caja("mov_cuerpo", (MOV_W, MOV_H, MOV_G), (0, 0, 0), cu, r, bisel=.0032, seg=4)
    plano("mov_pantalla", PAN_W, PAN_H, (0, 0, MOV_G / 2 + .0002), m_pant, r)
    for s, y, l in ((1, .030, .020), (-1, .040, .012), (-1, .022, .016)): caja("mov_boton", (.0012, l, .003), (s * MOV_W / 2, y, 0), cu, r)
    return r


def movil_jefe(M, m_pant):
    r = vacio("MOVILJEFE")
    FU, N = mat("mj_funda", "#FFC21F", .5, coat=.2), M["negro"]
    caja("mj_f", (MJ_W, MJ_H, MJ_G - .003), (0, 0, -.0015), FU, r, bisel=.006, seg=4)
    caja("mj_b", (MJ_W - .008, MJ_H - .008, .004), (0, 0, MJ_G / 2 - .002), N, r, bisel=.0018, seg=2)
    p = plano("mj_p", MJ_W - .013, MJ_H - .015, (0, 0, MJ_G / 2 + .0004), m_pant, r)
    p.visible_shadow = False
    caja("mj_c", (.046, .046, .006), (-.018, .056, -MJ_G / 2 - .003), N, r, bisel=.003, seg=3)      # bulto de la cámara, por detrás
    cilindro("mj_o", .010, .003, (-.008, .049, -MJ_G / 2 - .0068), M["inox2"], r, lados=24)
    led = mat("mj_led", "#FFFFFF", .4, emit="#FFF6D6", fuerza=0.0)
    cilindro("mj_l", .0085, .004, (LINTERNA.x, LINTERNA.y, -MJ_G / 2 - .0070), led, r, lados=20)
    f = vacio("mj_foco", LINTERNA + V3((0, 0, -.008)), r)
    return dict(raiz=r, led=led, foco=f)


def haz(M, r0=.012, r1=.075):
    """cono de luz que se ve: suma, no tapa. Más fuerte junto al foco"""
    m = bpy.data.materials.new("haz"); nt = m.node_tree; nt.nodes.clear()
    N, L = nt.nodes.new, nt.links.new
    o, a, t, e = N("ShaderNodeOutputMaterial"), N("ShaderNodeAddShader"), N("ShaderNodeBsdfTransparent"), N("ShaderNodeEmission")
    at, mu = N("ShaderNodeAttribute"), N("ShaderNodeMath")
    at.attribute_name = "luz"; mu.operation, mu.name = "MULTIPLY", "fuerza"; mu.inputs[1].default_value = 1.0
    L(at.outputs["Fac"], mu.inputs[0]); L(mu.outputs[0], e.inputs["Strength"]); e.inputs["Color"].default_value = (1, .90, .62, 1)
    L(t.outputs[0], a.inputs[0]); L(e.outputs[0], a.inputs[1]); L(a.outputs[0], o.inputs[0])
    m.surface_render_method = "BLENDED"; m.use_backface_culling = False
    n, k, vs, fs, luz_ = 28, 10, [], [], []
    for j in range(k + 1):
        u = j / k
        for i in range(n):
            w = 2 * math.pi * i / n; q = mezcla(r0, r1, u); vs.append((q * math.cos(w), u, q * math.sin(w))); luz_.append((1 - u) ** 1.3 * .55 + .12 * (1 - u))
    for j in range(k): fs += [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for i in range(n)]
    ob = malla("haz", vs, fs, m, suave=True)
    c = ob.data.attributes.new("luz", "FLOAT", "POINT"); c.data.foreach_set("value", luz_)
    ob.visible_shadow = ob.visible_diffuse = ob.visible_glossy = False
    return dict(raiz=ob, mat=m)
