import re
src=open('rsa/RsaReel.tsx').read()
i0=src.index('// ======================= HACKEO DE SAP'); i1=src.index('// tarjeta con la foto de Anthropic')
head=src[:i0]; tail=src[i1:]; sap=src[i0:i1]; keep=''
for name in ['const passField','const cracks']:
    s=sap.index(name); e=sap.index('\n};\n',s)+4; keep+=sap[s:e]+'\n'
common=open('alerta/common.ts.txt').read()
files=['p_alj_rare','p_alj_deck','p_record_disc','p_record_eight','p_record_noimm','p_fort_unrel','p_block_safe','p_ten_noeffect','p_ten_strong','p_bar_btig','p_qw_73','p_cf_runtime','p_cf_safe','p_cf_73','p_cf_2027','p_sig','f_musk','f_nsa','f_fortune','f_cloudflare','f_lock','f_record','cfsafe']
logos=['amazon','anthropic','apple','bitcoin','chrome','cloudflare','google','microsoft','openai','oracle','safari','signal','x']
imgs='const IMG_FILES = {\n'+''.join(f'  {k}: "alerta/{k}{".jpg" if k.startswith("f_") else ".png"}",\n' for k in files)+''.join(f'  l_{k}: "alerta/l_{k}.png",\n' for k in logos)+'};'
KEYS='const KEYS = new Set(["alerta", "roja", "nsa", "ia", "cifrado", "roto", "nadie", "claude", "anthropic", "teoria", "futuro", "gigantes", "8", "peligro", "bitcoin", "musk", "ahora", "clave", "miedo", "marketing", "seguridad", "wall", "street", "imposible", "postcuantico", "usando", "chrome", "safari", "signal", "70", "cloudflare", "losdos", "apocalipsis", "campana", "opinas", "contrasenas", "chats", "banco", "nunca", "magnates", "tecnologia", "parte", "2", "comentarios"]);'
for part,tema in [('A','alerta-roja-a'),('B','alerta-roja-b')]:
    h=head.replace('import WORDS from "./rsa_words.json";',f'import WORDS from "./words_{part.lower()}.json";')
    h=re.sub(r'const IMG_FILES = \{.*?\n\};',lambda m: imgs,h,flags=re.S)
    h=re.sub(r'const KEYS = new Set\(\[.*?\]\);',lambda m: KEYS,h,flags=re.S)
    h=h.replace('// Reel "¿La IA ha roto RSA-2048?"',f'// Reel "Alerta roja: cifrado post-cuántico" parte {part} (2026-12-03), base RsaReel. Antes: Reel "¿La IA ha roto RSA-2048?"',1)
    t=tail.replace('loadRsaImgs','loadAlerta'+part+'Imgs').replace('RsaReel','Alerta'+part+'Reel').replace('mix/rsa-2048.wav',f'mix/{tema}.wav')
    t=re.sub(r'export \{ IMGS as RSA_IMGS.*?\};',f'export {{ IMGS as ALERTA{part}_IMGS }};',t,flags=re.S)
    s=t.index('// tarjeta con la foto de Anthropic'); e=t.index('void sceneA;'); t=t[:s]+t[e+len('void sceneA;'):]
    open(f'alerta/Alerta{part}.tsx','w').write(h+keep+common+open(f'alerta/draw{part}.ts.txt').read()+t)
