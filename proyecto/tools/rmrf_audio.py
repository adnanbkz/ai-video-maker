# Pista de voz del quiz de oficina ep2 (rm -rf, 2026-11-12). Una toma por frase, 1.0x. Narrador y Sofía final en
# eleven_multilingual_v2 (2026-11-13: en v3 Emilio sonaba latino); hacker y Marc en eleven_v3.
# Recorta solo el silencio de antes/después de cada toma (margen 80 ms) y une con huecos naturales.
import json, subprocess, numpy as np
SR = 44100
W = json.load(open("voice_src/rmrf/takes.words.json"))
def load(k):
    raw = subprocess.run(["ffmpeg","-v","error","-i",f"voice_src/rmrf/{k}.mp3","-ar",str(SR),"-ac","1","-f","f32le","-"],capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float32)
def bounds(y):
    win = int(0.02*SR); e = np.array([np.sqrt(np.mean(y[i:i+win]**2)+1e-12) for i in range(0, len(y)-win, win)])
    db = 20*np.log10(e); on = np.where(db > db.max()-30)[0]
    return max(0, on[0]*win - int(0.08*SR)), min(len(y), (on[-1]+1)*win + int(0.12*SR))
P = [  # toma, quién, hueco antes
    ("v2n1","narrador",0.0), ("h1a","hacker",0.35), ("m1b","marc",0.25), ("s1b","sofia",0.12), ("m2a","marc",0.25),
    ("v2n2","narrador",0.35), ("v2n3","narrador",5.2), ("v2n4","narrador",0.3), ("v2n5","narrador",0.3),
    ("v2s2","sofia",0.3), ("m3a","marc",0.3), ("v2n6","narrador",0.45),
]
out=[]; words=[]; segs=[]; t=0.0
for k, who, gap in P:
    y = load(k); i0, i1 = bounds(y); ws = W[k]['words']; i1 = min(i1, int((ws[-1]['end'] + (0.9 if k=='m1b' else 0.3))*SR)); i0 = min(i0, max(0, int((ws[0]['start']-0.12)*SR))) if k!='h1a' else i0; clip = y[i0:i1].copy()
    f = int(0.01*SR); clip[:f] *= np.linspace(0,1,f); clip[-f:] *= np.linspace(1,0,f)
    t += gap; out += [np.zeros(int(gap*SR), np.float32), clip]
    a = i0/SR
    for w in W[k]["words"]:
        words.append({"w": w["w"], "start": round(t + w["start"] - a, 3), "end": round(t + w["end"] - a, 3), "who": who})
    segs.append({"who": who, "take": k, "from": round(t,3), "to": round(t+len(clip)/SR,3)}); t += len(clip)/SR
out.append(np.zeros(int(1.4*SR), np.float32)); y = np.concatenate(out)
pcm = (np.clip(y,-1,1)*32767).astype(np.int16).tobytes()
subprocess.run(["ffmpeg","-v","error","-y","-f","s16le","-ar",str(SR),"-ac","1","-i","-","-af","loudnorm=I=-16:TP=-1.5","-ar","44100","public/voice/rmrf.wav"], input=pcm, check=True)
json.dump({"duration": round(len(y)/SR,3), "words": words, "segs": segs}, open("src/rmrf.timing.json","w"), ensure_ascii=False, indent=1)
print("dur", round(len(y)/SR,2)); [print(s) for s in segs]
