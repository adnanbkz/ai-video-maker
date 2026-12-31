"""Las cinco casillas de la videollamada, en dos capas: el cuerpo con la cabeza LISA (jpg, con su fondo) y la cara SUELTA (png transparente).

  blender-turno.sh -b --factory-startup -P casillas.py --          todo: 16 posturas de media cabezada (0 arriba, 15 abajo; la vuelta es la misma al revés)
  SOLO=jefe,marta   solo esos         ANCHO=1080 (bueno) o 540      MUESTRAS=16      CAPA=cuerpo|cara      SALTA=1 no repite lo que ya está
Salen en W/pantallas/casillas/<quien>/: cuerpo_NN.jpg · cara_NN.png (el jefe, cara_mM_NN.png, con M = cuánto abre la boca, 0-4) · cara_mira.png y
cara_baja.png: se quedan serios y te miran, o miran el botón de colgar. La caída la hace Remotion moviendo la cara (pantallas/Llamada.tsx), así el fallo se ajusta sin volver aquí.
También escribe src/reels/videollamada-falsa/casillas.json: dónde está el centro de la cara de cada uno, en tanto por uno de su casilla.
El fondo es EL MISMO en las cinco (misma planta, mismo cuadro torcido): es una pista.
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
sys.dont_write_bytecode = True
import comun
import personas as PE
from personas import *
import oficina_actual as O
from bpy_extras.object_utils import world_to_camera_view

MEDIA = 16                                                   # media cabezada: 0 arriba … 15 abajo (una entera, 30 fotogramas, 1 s)
ABRE = (0.0, .30, .55, .80, 1.0)                             # las cinco bocas del jefe falso; cuál toca lo dice la voz (tiempos.json, «boca»)
S = nueva()
M = O.materiales()
SOLO = [q for q in os.environ.get("SOLO", ",".join(PE.ORDEN)).split(",") if q]
CAPAS = [c for c in os.environ.get("CAPA", "cuerpo,cara").split(",") if c]
SAL = os.path.join(PANT, "casillas")
# tamaño de cada casilla en el móvil de 900×1800, y cuánto más grande se saca
TAM = {q: (900, 690) if q == "jefe" else (446, 262) for q in PE.ORDEN}
ESC = {q: (1.2 if q == "jefe" else 2.0) * ANCHO / 1080 for q in PE.ORDEN}
Z0 = 1.0                                                     # altura de la cadera
VE = {"jefe": (.590, (.105, .102)), **{q: (.500, (0.0, .150)) for q in PE.ORDEN[1:]}}      # metros que se ven de alto, y centro del cuadro respecto a la nuca
D_CAM = 1.35


# ---------------------------------------------------------------- el fondo, el mismo para todos
def fondo():
    PARED, Y = mat("vc_pared", "#A8C6CF", .95), .95
    caja("vc_p", (6, .10, 4), (0, Y + .05, 1.6), PARED)
    caja("vc_z", (6, .03, .10), (0, Y - .015, .60), mat("vc_zoc", "#D9E4E4", .8))
    # el cuadro torcido: un monte y un sol
    q = vacio("vc_cuadro", (.46, Y - .03, 1.92), rot=(0, G(-11), 0))
    caja("vc_m", (.46, .035, .36), (0, 0, 0), M["negro2"], q, bisel=.008); caja("vc_l", (.40, .010, .30), (0, -.016, 0), mat("vc_cielo", "#F2E6C8", .8), q)
    malla("vc_mo", [(-.20, -.023, -.15), (.20, -.023, -.15), (.20, -.023, -.06), (.07, -.023, .06), (-.02, -.023, -.03), (-.10, -.023, .02), (-.20, -.023, -.08)], [tuple(range(7))], mat("vc_monte", "#2F7F78", .8), q)
    cilindro("vc_sol", .040, .004, (.115, -.024, .080), mat("vc_sol", "#F0603A", .7), q, (math.pi / 2, 0, 0), 28)
    p = pon("vc_planta", O.planta(M, 0), (-.66, Y - .32, .62)); p.scale = (.95,) * 3
    # estantería baja con libros, asoma a la derecha
    caja("vc_b", (.90, .24, .03), (.95, Y - .13, 1.38), M["roble"], bisel=.005)
    cajas("vc_li", [((.045, .16, h), (.62 + i * .052, Y - .13, 1.395 + h / 2)) for i, h in enumerate((.22, .25, .20, .24, .21))], M["petroleo"], bisel=.004)
    cajas("vc_li2", [((.045, .16, h), (.90 + i * .052, Y - .13, 1.395 + h / 2)) for i, h in enumerate((.24, .20, .23))], M["coral"], bisel=.004)


def luces_cam():
    """de oficina: una ventana grande delante a su derecha, relleno al otro lado y un filo por detrás"""
    a = lambda n, p, h, col, e, s, sombra=True: luz(n, "AREA", p, e, col, tuple(mira(p, h).to_euler()), size=s, sombra=sombra)
    a("vc_key", (-.95, -1.25, 2.55), (0, 0, 1.70), "#FFF4E6", 32, .8)
    a("vc_rel", (1.15, -1.15, 1.75), (0, 0, 1.65), "#DCE9FF", 11, 1.0, False)
    a("vc_filo", (.75, .75, 2.45), (0, 0, 1.75), "#FFFFFF", 16, .5)
    a("vc_par", (0, -.30, 3.0), (0, .95, 1.6), "#FFFFFF", 22, 1.4, False)
    W_ = bpy.data.worlds.new("vc_mundo"); S.world = W_
    b = next(x for x in W_.node_tree.nodes if x.type == "BACKGROUND"); b.inputs["Color"].default_value, b.inputs["Strength"].default_value = (.62, .72, .80, 1), .42


# ---------------------------------------------------------------- movimiento: el mismo para los cinco, exacto
def cabezada(i): return .5 - .5 * math.cos(2 * math.pi * i / 30)      # 0 arriba, 1 abajo; una por segundo


def postura(quien, P, i, gesto_=0):
    """gesto_: 0-4, cuánto abre la boca el jefe (los demás sonríen); «mira», serio y mirándote; «baja», mirando el botón de colgar"""
    k = cabezada(i)
    P["torso"].location = (0, 0, Z0); P["torso"].rotation_euler = (G(1.5 + 1.5 * k), 0, 0)
    P["cabeza"].rotation_mode = "XYZ"; P["cabeza"].rotation_euler = (G(-2 + 11 * k), 0, 0)      # +X baja la barbilla (miran a -Y)
    if quien == "jefe": P["corbata"].rotation_euler = (0, G(-6), 0)
    if isinstance(gesto_, str): gesto(P, {}, ceja=.014, ceja_r=0, parp=.0, parpi=.0, iris=.80, mira=(0, 0) if gesto_ == "mira" else (.006, -.0115))
    elif quien == "jefe":
        ab = ABRE[gesto_]
        gesto(P, dict(grito=.78 * ab, sonrisa=.55 * (1 - ab)), ceja=.012, ceja_r=9, parp=.02, iris=.86, abre=.25 + .95 * ab)
    else:
        gesto(P, dict(sonrisa=1.0), ceja=.008, ceja_r=-8, parp=.05, parpi=.04, iris=.92, abre=.2)


def hazlo(frames):
    G_ = gente(M)
    fondo(); luces_cam()
    c = camara("vc_cam", 30, D_CAM, 5.6)
    c.data.sensor_fit = "VERTICAL"
    prepara_render(exposicion=0.0, bloom=.0, dispersion=0.0, motion_blur=False)
    S.view_settings.view_transform = "Standard"; S.view_settings.look = "None"      # la pantalla vuelve a pasar por el revelado de Blender en la escena: aquí, color limpio
    S.render.use_compositing = False
    de_todos = {o for P in G_.values() for o in P["todo"]}
    resto = [o for o in S.objects if o.type in ("MESH", "CURVE", "FONT") and o not in de_todos]
    datos = {}
    for quien in PE.ORDEN:
        P = G_[quien]
        w, h = TAM[quien]
        S.render.resolution_x, S.render.resolution_y = round(w * ESC[quien]), round(h * ESC[quien])
        alto, (cx, cz) = VE[quien]
        n = V3((0, -.12, Z0 + P["ncuello"]))
        c.data.lens = 12 / (alto / 2 / D_CAM)
        c.location = (n.x + cx, n.y - D_CAM, n.z + cz); c.rotation_euler = (math.pi / 2, 0, 0)
        c.data.dof.focus_distance = D_CAM
        postura(quien, P, 0); bpy.context.view_layer.update()
        a, b = (world_to_camera_view(S, c, P["cabeza"].matrix_world @ V3(q)) for q in ((-.118, -.12, .286), (.118, -.12, .004)))
        datos[quien] = dict(cx=round((a.x + b.x) / 2, 4), cy=round(1 - (a.y + b.y) / 2, 4), w=round(abs(b.x - a.x), 4), h=round(abs(a.y - b.y), 4))
        if quien not in SOLO: continue
        os.makedirs(os.path.join(SAL, quien), exist_ok=True)
        su = set(P["suelta"])
        for o in de_todos: o.hide_render = True
        tomas = [("cuerpo", i, 0, f"cuerpo_{i:02d}.jpg") for i in frames]
        tomas += [("cara", i, m, f"cara_m{m}_{i:02d}.png") for m in range(len(ABRE)) for i in frames] if quien == "jefe" else [("cara", i, 0, f"cara_{i:02d}.png") for i in frames]
        tomas += [("cara", 0, m, f"cara_{m}.png") for m in ("mira", "baja")]
        for capa, i, m, nombre in tomas:
            ruta = os.path.join(SAL, quien, nombre)
            if capa not in CAPAS or (os.environ.get("SALTA") and os.path.exists(ruta)): continue
            postura(quien, P, i, m)
            cara = capa == "cara"
            for o in P["todo"]:
                o.hide_render = P["oculto"][o] or (not cara and o in su); o.visible_camera = not cara or o in su
            for o in resto: o.visible_camera = not cara
            S.render.film_transparent = cara
            S.render.image_settings.file_format = "PNG" if cara else "JPEG"
            S.render.image_settings.color_mode = "RGBA" if cara else "RGB"
            S.render.filepath = ruta
            bpy.ops.render.render(write_still=True)
        print(f"CASILLA {quien}: {len(tomas)} imágenes", flush=True)
    json.dump(datos, open(os.path.join(ROOT, "src/reels/videollamada-falsa/casillas.json"), "w"), indent=1)


hazlo(lista_frames(range(MEDIA)))
