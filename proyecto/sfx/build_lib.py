"""Clasifica los packs CC0 descargados y crea public/sfx/lib/<categoria>/<categoria>_NN.wav + catalogo.json"""
import json, os, re, subprocess, sys, wave
import numpy as np
DL, LIB, OLD = sys.argv[1], sys.argv[2], sys.argv[3]
SR = 44100
RULES = [  # (categoria, regex sobre "pack/ruta/archivo" en minúsculas). El primero que encaje gana.
 ("skip",    r"/\._|preview|demo|montageaudio|loop|footstep|ambient|engine|thruster|forcefield|human_vel|soundpack01|dice|door|dishes|wood_squeak|tools|keys_|rock_falling|_falling|stones|water|spring|weird"),
 ("camera",  r"camera|photo"),
 ("typing",  r"keyboard.*generated|typewriter"),
 ("tap",     r"keypress|10-clicks|51-ui.*(click|mouse|switch)|ui-click-sounds|botton|ui-sounds/.*(button|on|off)|ui-sounds-0|/(click|select|tick|toggle|switch|back)_?\d|button-clicks.*click"),
 ("whoosh",  r"swish|whoosh|wind-hit|swhosh|bamboo|/(maximize|minimize)_?\d"),
 ("swipe",   r"card-slide|card-shove|card-place|cards-pack|paper|/(scroll|scratch|open|close)_?\d|rollover"),
 ("pop",     r"pop|/(drop|pluck)_?\d|chip-lay"),
 ("cash",    r"coin|chips-"),
 ("success", r"complete|win|correct|confirmation|killconfirmed|threetone|powerup|power-up|recharge|ringtone|kalimba"),
 ("ding",    r"ding|bell|chime|clink|bing|bong|glass_?\d|/glass|alert"),
 ("error",   r"error|negative|dum|powerdown|phaserdown|/question"),
 ("riser",   r"phaserup|turbo|teleport|phasejump|zapthreetoneup|mystery"),
 ("laser",   r"laser|zap|pepsound|twotone"),
 ("glitch",  r"glitch|static|buzz|spacetrash|snap"),
 ("alarm",   r"alarm"),
 ("boom",    r"explosion|boom|nenadsimic"),
 ("stamp",   r"slam|stamp|hammer|wood_hit|chips-stack"),
 ("impact",  r"hit|punch|thud|impact|bfh1|metal|wood|shield|crack|break|glass|misc|other|sfx100v2"),
]
MAXD = {"whoosh":1.6,"pop":0.6,"tap":0.4,"ding":2.0,"impact":1.5,"boom":3.0,"stamp":0.8,"riser":3.0,"glitch":1.2,
        "typing":3.0,"success":2.2,"error":1.5,"swipe":0.9,"camera":1.0,"cash":1.5,"laser":1.0,"alarm":3.0}
REF = {"error": "alarm", "swipe": "flip", "camera": "tap", "cash": "ding", "laser": "glitch"}
def dec(f):
    p = subprocess.run(["ffmpeg","-v","error","-i",f,"-ac","1","-ar",str(SR),"-f","s16le","-"],capture_output=True)
    return np.frombuffer(p.stdout,dtype=np.int16).astype(np.float64)/32768
def rms_db(x): return 20*np.log10(np.sqrt(np.mean(x**2))+1e-12)
refcache = {}
def ref_db(cat):
    c = REF.get(cat, cat)
    if c not in refcache:
        f = os.path.join(OLD, c+".wav")
        if os.path.exists(f):
            x = dec(f); refcache[c] = rms_db(x[np.abs(x) > np.abs(x).max()*0.05])
        else: refcache[c] = -16.0
    return refcache[c]
files = []
for root, _, fs in os.walk(DL):
    for f in fs:
        if f.lower().endswith((".wav",".ogg",".mp3")):
            files.append(os.path.join(root,f))
files.sort()
out, count, seenhash = [], {}, set()
for f in files:
    rel = os.path.relpath(f, DL).lower()
    cat = next((c for c, rx in RULES if re.search(rx, rel)), None)
    if cat in (None, "skip"): continue
    x = dec(f)
    if len(x) < SR*0.03 or np.abs(x).max() < 1e-3: continue
    env = np.abs(x); thr = env.max()*0.03
    idx = np.nonzero(env > thr)[0]
    x = x[max(0, idx[0]-int(0.004*SR)) : idx[-1]+int(0.05*SR)]
    if len(x) > MAXD[cat]*SR*2.2: continue          # demasiado largo para ser un efecto de ese tipo
    x = x[: int(MAXD[cat]*SR)]
    x = x - x.mean()
    h = hash(np.round(x[:2000], 3).tobytes())
    if h in seenhash: continue                       # duplicados (mismo sonido en wav y ogg)
    seenhash.add(h)
    fi, fo = int(0.003*SR), max(1, min(int(0.08*SR), len(x)//3))
    x[:fi] *= np.linspace(0,1,fi); x[-fo:] *= np.linspace(1,0,fo)
    act = x[np.abs(x) > np.abs(x).max()*0.05]
    x = x * 10**((ref_db(cat) - rms_db(act))/20)      # mismo volumen que el sonido de Python equivalente
    pk = np.abs(x).max(); lim = 10**(-1.9/20)
    if pk > lim: x = x/pk*lim
    n = count.get(cat,0)+1; count[cat] = n
    name = f"{cat}_{n:03d}.wav"
    os.makedirs(os.path.join(LIB,cat),exist_ok=True)
    with wave.open(os.path.join(LIB,cat,name),"w") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x*32767).astype(np.int16).tobytes())
    pack = rel.split("/")[0]
    out.append({"file": f"{cat}/{name}", "pack": pack, "origen": os.path.basename(f),
                "fuente": f"https://opengameart.org/content/{pack}", "licencia": "CC0", "segundos": round(len(x)/SR,2)})
json.dump(out, open(os.path.join(LIB,"catalogo.json"),"w"), ensure_ascii=False, indent=1)
print(dict(sorted(count.items())), len(out))
