# Pista de voz del reel repos-seguridad-ia (2026-11-17). Marcos The Agent, multilingual_v2, una toma por bloque, 1.0x.
# Recorta solo el silencio de antes/después de cada toma y acorta pausas internas > 0.36 s a 0.3 s (zonas sin palabras).
import json, subprocess, numpy as np
SR = 44100; D = "voice_src/repos"
def load(k):
    raw = subprocess.run(["ffmpeg","-v","error","-i",f"{D}/{k}.mp3","-ar",str(SR),"-ac","1","-f","f32le","-"],capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()
END={"b1":3.42,"b2":10.28,"b3":26.84,"b4":21.76,"b5":14.26}
P = [("b1",0.0),("b2",0.25),("b3",0.3),("b4",0.3),("b5",0.3)]
out=[]; words=[]; t=0.0; segs=[]
for k, gap in P:
    y = load(k); ws = [w for w in json.load(open(f"{D}/{k}.words.json"))["words"]]
    i0 = max(0, int((ws[0]["start"]-0.10)*SR)); i1 = min(len(y), int((max(ws[-1]["end"], END[k])+0.18)*SR))
    # pausas internas largas
    pieces=[]; shift=[]; cur=i0; removed=0.0
    for a,b in zip(ws, ws[1:]):
        g0, g1 = a["end"], b["start"]
        if g1-g0 > 0.55:
            keep = 0.35
            c0 = int(g0*SR)+int(keep/2*SR); c1 = int(g1*SR)-int(keep/2*SR)
            seg = y[c0-int(0.05*SR):c1+int(0.05*SR)]
            if 20*np.log10(np.abs(seg).max()+1e-9) < -34:  # solo si lo que se quita es silencio de verdad
                pieces.append(y[cur:c0]); cur = c1; removed += (c1-c0)/SR
            else: print("no corto", k, a["text"], b["text"], round(20*np.log10(np.abs(seg).max()+1e-9),1))
        shift.append(removed)
    pieces.append(y[cur:i1]); clip = np.concatenate(pieces)
    f = int(0.01*SR); clip[:f] *= np.linspace(0,1,f); clip[-f:] *= np.linspace(1,0,f)
    t += gap; out += [np.zeros(int(gap*SR), np.float32), clip]
    a0 = i0/SR
    for j,w in enumerate(ws):
        sh = shift[j-1] if j>0 else 0.0
        words.append({"text": w["text"], "type":"word", "start": round(t+w["start"]-a0-sh,3), "end": round(t+w["end"]-a0-sh,3)})
    segs.append((k, round(t,2), round(t+len(clip)/SR,2))); t += len(clip)/SR
out.append(np.zeros(int(0.6*SR), np.float32)); y = np.concatenate(out)
pcm = (np.clip(y,-1,1)*32767).astype(np.int16).tobytes()
subprocess.run(["ffmpeg","-v","error","-y","-f","s16le","-ar",str(SR),"-ac","1","-i","-","-af","loudnorm=I=-16:TP=-1.5","-ar","44100","public/voice/repos.wav"], input=pcm, check=True)
json.dump({"words": words}, open("voice_src/repos.words.json","w"), ensure_ascii=False)
print("dur", round(len(y)/SR,2), segs)
