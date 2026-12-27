from PIL import Image, ImageDraw, ImageFont
import random, os
import glob
B=(glob.glob("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf")+glob.glob("/usr/share/fonts/**/*Bold*.ttf",recursive=True))[0]
def f(p,s): return ImageFont.truetype(p,s)
ads=[("NOVA 9","El móvil más fino",(20,20,60),(255,80,160)),("BURGER BLOQ","2 x 5 €",(255,190,30),(200,30,30)),
("EL MUSICAL","Esta noche · 21:00",(90,10,40),(255,215,120)),("STREAM+","Nueva temporada",(10,10,10),(60,220,255)),
("REBAJAS","-50 %",(230,30,60),(255,255,255)),("SKYLINE","El musical",(20,40,120),(255,200,60)),
("CAFÉ 24H","Abierto siempre",(30,90,60),(250,240,200)),("PULSE","Auriculares",(120,20,200),(80,255,220))]
for i,(t,s,bg,fg) in enumerate(ads):
    im=Image.new("RGB",(512,768),bg); d=ImageDraw.Draw(im)
    for k in range(6): d.rectangle([20+k*6,20+k*6,492-k*6,748-k*6],outline=tuple(min(255,c+30*k) for c in bg))
    ft=f(B,92 if len(t)<8 else 64); w=d.textlength(t,font=ft); d.text(((512-w)/2,250),t,font=ft,fill=fg)
    fs=f(B,40); w=d.textlength(s,font=fs); d.text(((512-w)/2,400),s,font=fs,fill=(255,255,255))
    d.ellipse([196,520,316,640],fill=fg)
    im.save(f"tex/ad{i}.png")
# caras
random.seed(3)
skins=[(232,190,160),(201,142,107),(150,100,70),(110,70,45),(240,205,175)]
for i,sk in enumerate(skins):
    for e in range(2):
        im=Image.new("RGB",(128,128),sk); d=ImageDraw.Draw(im)
        d.rectangle([30,48,44,64],fill=(30,20,15)); d.rectangle([84,48,98,64],fill=(30,20,15))
        d.rectangle([26,38,48,42],fill=(50,30,20)); d.rectangle([80,38,102,42],fill=(50,30,20))
        if e==0: d.rectangle([48,90,80,95],fill=(120,55,45))
        else: d.ellipse([54,84,74,100],fill=(90,30,30))
        im.save(f"tex/face{i}_{e}.png")
# pantalla del móvil: app de mapas y "sin conexión"
im=Image.new("RGB",(360,720),(240,240,235)); d=ImageDraw.Draw(im)
for k in range(0,720,60): d.line([0,k,360,k+80],fill=(255,255,255),width=14)
for k in range(0,360,70): d.line([k,0,k-60,720],fill=(255,255,255),width=10)
d.rectangle([150,0,175,720],fill=(255,210,90)); d.ellipse([160,330,200,370],fill=(40,120,255),outline=(255,255,255),width=5)
d.rectangle([0,0,360,70],fill=(255,255,255)); d.text((20,18),"20:14",font=f(B,30),fill=(0,0,0))
im.save("tex/phone_on.png")
im=Image.new("RGB",(360,720),(18,18,22)); d=ImageDraw.Draw(im)
d.text((20,18),"20:14",font=f(B,30),fill=(255,255,255))
d.arc([110,240,250,380],200,340,fill=(255,255,255),width=10); d.arc([140,275,220,355],200,340,fill=(255,255,255),width=10)
d.ellipse([170,320,190,340],fill=(255,255,255)); d.line([110,250,250,390],fill=(255,80,80),width=10)
ft=f(B,40); t="Sin conexión"; d.text(((360-d.textlength(t,font=ft))/2,430),t,font=ft,fill=(255,255,255))
im.save("tex/phone_off.png")
print("ok")
