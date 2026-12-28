# Texturas del reel "hackeo de pagos en China": pantallas (ilustración), hojas de orden, billetes y ventanas.
# Uso: python3 texturas.py CARPETA_SALIDA
import os, random, sys
from PIL import Image, ImageDraw, ImageFont

OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)
I = "/usr/share/fonts/opentype/inter/Inter-%s.otf"
MONO = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../../public/fonts/JetBrainsMono-Bold.ttf")
if not os.path.exists(MONO):
    MONO = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf"
f = lambda w, s: ImageFont.truetype(I % w, s)
m = lambda s: ImageFont.truetype(MONO, s)
RED, GREEN, CYAN, AMBER = "#FF4D5E", "#3DDC97", "#5CC8E8", "#FFB547"
W, H = 1200, 1020  # proporción de la pantalla del monitor


def base(titulo, col=CYAN):
    im = Image.new("RGB", (W, H), "#0B1D28")
    d = ImageDraw.Draw(im)
    d.rectangle((0, 0, W, 104), fill="#123140")
    d.text((44, 26), titulo, font=f("Bold", 44), fill="#EAF4F8")
    d.ellipse((W - 84, 36, W - 52, 68), fill=col)
    return im, d


def tabla(n_rojas=0, titulo="Contabilidad · Pagos"):
    im, d = base(titulo, RED if n_rojas else GREEN)
    filas = [("Alquiler oficina", "18.400"), ("Proveedor de papel", "6.250"), ("Nóminas", "212.900"), ("Luz y agua", "3.180"), ("Transporte", "9.700"), ("Impuestos", "74.300")]
    y = 140
    for i, (a, b) in enumerate(filas):
        roja = i < n_rojas
        d.rounded_rectangle((36, y, W - 36, y + 112), 16, fill="#4A1822" if roja else "#12303E")
        d.text((68, y + 30), "Cuenta desconocida" if roja else a, font=f("SemiBold", 44), fill="#FFD9DD" if roja else "#DCEBF1")
        t = "¥ " + (["980.000", "1.200.000", "870.000", "1.450.000", "990.000", "1.310.000"][i] if roja else b)
        w = d.textlength(t, font=f("Bold", 46))
        d.text((W - 68 - w, y + 28), t, font=f("Bold", 46), fill="#FFFFFF" if roja else "#A9D8E8")
        y += 128
    d.rounded_rectangle((36, y + 6, W - 36, H - 22), 16, fill=RED if n_rojas else "#1E7FA0")
    t = "Enviando al banco" if n_rojas else "Enviar al banco"
    w = d.textlength(t, font=f("Bold", 42))
    d.text(((W - w) / 2, y + 27), t, font=f("Bold", 42), fill="#fff")
    return im


def codigo(k):
    im = Image.new("RGB", (W, H), "#08151D")
    d = ImageDraw.Draw(im)
    L = [("def pagar(factura):", "#8FD3E8"), ("  importe = factura.total", "#B9CBD3"), ("  destino =", "#B9CBD3"), None, ("  banco.enviar(", "#8FD3E8"), ("    importe, destino)", "#B9CBD3")]
    y = 120
    for i, l in enumerate(L):
        d.text((40, y + 14), str(i + 1), font=m(40), fill="#3F5B68")
        if l is None:
            if k == 0:
                d.text((116, y), "    proveedor.cuenta", font=m(62), fill=GREEN)
            else:
                s = '    "OTRA CUENTA"'[: 4 + (15 if k > 1 else 7)]
                d.rectangle((96, y - 14, W - 30, y + 92), fill="#4A1420")
                d.text((116, y), s, font=m(62), fill="#FF8A95")
        else:
            d.text((116, y), l[0], font=m(62), fill=l[1])
        y += 136
    return im


def aviso():
    im, d = base("Aviso urgente · 25 dic", AMBER)
    y = 170
    d.text((60, y), "Kingdee pide a sus", font=f("SemiBold", 60), fill="#DCEBF1")
    d.text((60, y + 78), "clientes:", font=f("SemiBold", 60), fill="#DCEBF1")
    for i, t in enumerate(["Parar el pago directo", "Límites y horarios", "Doble revisión"]):
        yy = 400 + i * 185
        d.rounded_rectangle((50, yy, W - 50, yy + 155), 22, fill="#143746")
        d.ellipse((86, yy + 55, 131, yy + 100), fill=AMBER)
        d.text((170, yy + 40), t, font=f("Bold", 64), fill="#fff")
    return im


def incognita():
    im = Image.new("RGB", (W, H), "#0A1A24")
    d = ImageDraw.Draw(im)
    w = d.textlength("?", font=f("Black", 860))
    d.text(((W - w) / 2, -40), "?", font=f("Black", 860), fill=CYAN)
    return im


def solo():
    im, d = base("Contabilidad · Pagos", AMBER)
    d.text((60, 190), "Pago automático", font=f("Bold", 96), fill="#fff")
    d.text((60, 330), "Enviado a las 03:12", font=f("SemiBold", 66), fill="#A9D8E8")
    d.rounded_rectangle((60, 520, W - 60, 880), 34, fill="#4A3512")
    d.text((110, 570), "Revisado por", font=f("SemiBold", 64), fill="#FFE1B0")
    d.text((110, 680), "nadie", font=f("Black", 130), fill=AMBER)
    return im


def orden(k):  # hoja de orden de pago: k = nº de comprobaciones
    im = Image.new("RGB", (900, 1200), "#EEF1EC")
    d = ImageDraw.Draw(im)
    d.rectangle((0, 0, 900, 150), fill="#1B4C61")
    d.text((56, 38), "ORDEN DE PAGO", font=f("Black", 68), fill="#fff")
    filas = [("Formato", "normal"), ("Cliente", "de siempre"), ("Firma", "válida")]
    for i, (a, b) in enumerate(filas):
        y = 230 + i * 210
        d.text((60, y), a, font=f("SemiBold", 46), fill="#6B7A80")
        d.text((60, y + 58), b, font=f("Bold", 78), fill="#14262E")
        d.line((60, y + 172, 840, y + 172), fill="#C6CFCC", width=4)
        if i < k:
            d.ellipse((700, y + 20, 830, y + 150), fill="#1FA66A")
            d.line([(733, y + 88), (757, y + 114), (800, y + 60)], fill="#fff", width=16, joint="curve")
    d.text((60, 900), "Importe", font=f("SemiBold", 46), fill="#6B7A80")
    d.text((60, 960), "¥ 1.200.000", font=f("Black", 116), fill="#14262E")
    return im


def revisar(ok):
    im = Image.new("RGB", (900, 1200), "#F1EFE6")
    d = ImageDraw.Draw(im)
    d.text((60, 60), "PAGO 0412", font=f("Black", 84), fill="#14262E")
    for i in range(5):
        d.rounded_rectangle((60, 220 + i * 90, 840 - (i * 97) % 260, 254 + i * 90), 10, fill="#C9CDC6")
    if ok:
        s = Image.new("RGBA", (820, 300), (0, 0, 0, 0))
        e = ImageDraw.Draw(s)
        e.rounded_rectangle((12, 12, 808, 288), 30, outline="#12894F", width=20)
        w = e.textlength("REVISADO", font=f("Black", 136))
        e.text(((820 - w) / 2, 62), "REVISADO", font=f("Black", 136), fill="#12894F")
        s = s.rotate(8, expand=True, resample=Image.BICUBIC)
        im.paste(s, (30, 730), s)
    return im


def billete():
    im = Image.new("RGB", (800, 400), "#C9414B")
    d = ImageDraw.Draw(im)
    for r in range(0, 360, 14):
        d.ellipse((560 - r, 200 - r, 560 + r, 200 + r), outline="#D75C64", width=3)
    d.rectangle((16, 16, 783, 383), outline="#F6D9CF", width=6)
    d.text((44, 30), "100", font=f("Black", 130), fill="#FBE9E0")
    d.text((500, 120), "¥", font=f("Black", 200), fill="#FBE9E0")
    d.text((44, 290), "Ilustración", font=f("SemiBold", 40), fill="#F6D9CF")
    return im


def canto():
    im = Image.new("RGB", (400, 100), "#E9D3CC")
    d = ImageDraw.Draw(im)
    for y in range(0, 100, 5):
        d.line((0, y, 400, y), fill="#C98A88" if y % 10 else "#D9B0AA", width=1)
    d.rectangle((160, 0, 240, 100), fill="#F4F1E6")
    return im


def ventanas():
    random.seed(4)
    im = Image.new("RGB", (512, 1024), "#05090C")
    d = ImageDraw.Draw(im)
    for x in range(12, 500, 42):
        for y in range(10, 1010, 40):
            if random.random() < 0.34:
                c = random.choice(["#E8C98A", "#CFE4EA", "#8FB8C6", "#F0B867"])
                d.rectangle((x, y, x + 22, y + 26), fill=c)
    return im


S = {
    "s_cuentas": tabla(), "s_c0": codigo(0), "s_c1": codigo(1), "s_c2": codigo(2),
    "s_t1": tabla(1), "s_t2": tabla(3), "s_t3": tabla(6), "s_duda": incognita(), "s_aviso": aviso(), "s_solo": solo(),
    "o0": orden(0), "o1": orden(1), "o2": orden(2), "o3": orden(3), "r0": revisar(False), "r1": revisar(True),
    "billete": billete(), "canto": canto(), "ventanas": ventanas(),
}
for k, v in S.items():
    v.save(os.path.join(OUT, k + ".png"))
