"""Portada: un fotograma del vídeo con un título en caja de selección. Necesita Pillow.
Uso, desde la raíz del repo: python3 snacksde-ia/herramientas/portada.py fotograma.png "SIN TÍTULO" portada.png
El fotograma, a 1080x1920: ffmpeg -ss 0 -i video.mp4 -frames:v 1 fotograma.png"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ent, texto, sal = sys.argv[1:4]
AMBAR = (255, 181, 71)
fuente = Path(__file__).resolve().parents[2] / "proyecto/node_modules/@fontsource/inter/files/inter-latin-900-normal.woff"
im = Image.open(ent).convert("RGB")
if im.size != (1080, 1920):
    sys.exit(f"El fotograma tiene que ser de 1080x1920, no de {im.size}")
tam = 150
while (f := ImageFont.truetype(str(fuente), tam)).getlength(texto) > 900:
    tam -= 4
w = f.getlength(texto); x, y = (1080 - w) / 2, 270  # por debajo de lo que tapa Instagram
b = f.getbbox(texto)
X0, Y0, X1, Y1 = x - 26, y + b[1] - 22, x + w + 26, y + b[3] + 22
sombra = Image.new("L", im.size, 0)
ImageDraw.Draw(sombra).text((x, y + 6), texto, font=f, fill=230)
im.paste((0, 0, 0), mask=sombra.filter(ImageFilter.GaussianBlur(12)))
capa = Image.new("RGBA", im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(capa)
d.rectangle((X0, Y0, X1, Y1), fill=AMBAR + (46,), outline=AMBAR + (255,), width=5)
for a in (X0, X1):
    for c in (Y0, Y1):
        d.ellipse((a - 12, c - 12, a + 12, c + 12), fill=(255, 255, 255, 255), outline=AMBAR + (255,), width=5)
d.text((x, y), texto, font=f, fill=(255, 255, 255, 255))
Image.alpha_composite(im.convert("RGBA"), capa).convert("RGB").save(sal)
