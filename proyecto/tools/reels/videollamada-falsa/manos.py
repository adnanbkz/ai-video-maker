"""Tus manos en videollamada-falsa: cómo se coge el móvil con la derecha (de factura-aws/escena_dormitorio.py) y el pulgar que llega a los botones.

Todo en el espacio del móvil: x derecha, y arriba, z hacia ti; cara de delante en z = FR_MOV.
    agarre(yema)          Pose de la mano derecha con la palma detrás, los cuatro dedos en el canto izquierdo y la yema del pulgar en `yema`
    REPOSO, EN_EL_AIRE, COLGAR_, LLAMAR_    sitios de la yema; con ENCIMA sumado, justo antes de tocar
    palmada(fuera)        la izquierda, con los dedos sobre la esquina de arriba (como a una tele vieja); fuera = cuánto le falta para tocar, en metros
    IZQ_LEJOS             la izquierda fuera de cuadro
"""
from piezas import *
from objetos import FR_MOV, MOV_H, PAN_W, PAN_H


def boton(px, py, z=.0095): return V3(((px - 450) / 900 * PAN_W, (900 - py) / 1800 * PAN_H, FR_MOV + z))      # píxel de la pantalla de 900×1800 → sitio de la yema


REPOSO = V3((.0350, -.058, FR_MOV + .0125))                  # apoyado abajo, en el canto: no tapa nada

COLGAR_, LLAMAR_ = boton(690, 1384), boton(705, 1176)        # los dos en el lado del pulgar, que no llega más allá
ENCIMA = V3((.004, -.004, .012))
EN_EL_AIRE = boton(772, 1545, .0115)                          # las opciones: duda justo debajo del botón, sin tocarlo ni tapar la palabra


def pulgar_a(lado, codo, fin):
    """giros del pulgar (g de Pose) para que vaya de su base hacia codo y de ahí a fin (espacio de la mano)"""
    b0 = V3((-lado * .036, .022, -.004))
    d1 = (V3(codo) - b0).normalized()
    x1, z1 = math.asin(max(-1, min(1, d1.z))), math.atan2(-d1.x, d1.y)
    r = Matrix.Rotation(z1, 3, "Z") @ Matrix.Rotation(x1, 3, "X")
    d2 = r.transposed() @ (V3(fin) - (b0 + d1 * .040)).normalized()
    x2, z2 = math.asin(max(-1, min(1, d2.z))), math.atan2(-d2.x, d2.y)
    return (x1, z1 - lado * .75, x2, z2 + lado * .35)


def pulgar_ik(lado, fin, hacia):
    """lo mismo, con la yema en fin y el nudillo doblado hacia el lado que se le diga"""
    b0 = V3((-lado * .036, .022, -.004))
    l1, l2 = .040, .026
    v = V3(fin) - b0
    d = max(.016, min(v.length, (l1 + l2) * .995))
    v.normalize()
    a = (l1 * l1 - l2 * l2 + d * d) / (2 * d)
    p = V3(hacia); p = (p - v * p.dot(v)).normalized()
    return pulgar_a(lado, b0 + v * a + p * math.sqrt(max(0, l1 * l1 - a * a)), fin)


def agarre(yema=REPOSO, e=-.10):
    a = G(50)
    q = ejes((-math.sin(a), math.cos(a), .05), (.05, 0, -1.0))
    p, qi = V3((.0675, -.078, -.0250)), q.inverted()
    cs = [ik(1, i, qi @ (V3(o) - p)) for i, o in enumerate(((-.0500, .052, -.0085), (-.0508, .031, -.0010), (-.0508, .0085, .0), (-.0503, -.0135, .0)))]
    return Pose(p, q, cs, pulgar_ik(1, qi @ (V3(yema) - p), qi @ V3((.75, .25, .62))), e)


# --- la izquierda. Los dedos van hacia la derecha y al fondo, y la palma mira hacia abajo: así pasa por encima de los dedos de la derecha
Q_IZQ = ejes((.74, .30, -.56), (-.36, .92, .10))
C_IZQ = [(-.16, -.30, -.06), (-.12, -.28, -.02), (-.14, -.32, .02), (-.20, -.38, .08)]
TOCA = V3((-.030, MOV_H / 2 + .0095, .002))                  # yema del corazón, apoyada en el canto de arriba, cerca de la esquina
SUBE = V3((-.42, .86, .22)).normalized()


def palmada(fuera=0.0, giro=0.0):
    q = ejes(Q_IZQ @ (rx(giro) @ V3((0, 1, 0))), Q_IZQ @ (rx(giro) @ V3((0, 0, 1))))
    o = Q_IZQ @ V3((0, .128, -.012))                         # gira desde la muñeca: lo que toca son los dedos
    return Pose(TOCA + SUBE * fuera - o, q, C_IZQ, (-.12, .10, -.20, 0), .10)


IZQ_LEJOS = Pose(palmada(0).p + V3((-.20, .02, .06)), Q_IZQ, C_IZQ, (-.12, .10, -.20, 0), .10)
