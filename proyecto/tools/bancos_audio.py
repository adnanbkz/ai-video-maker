# Pista de voz del reel bancos-bloquean-agentes-ia (2026-11-14). Emilio, multilingual_v2, una toma por bloque, 1.0x.
# Recorta solo el silencio de antes/después de cada toma y acorta pausas internas > 0.36 s a 0.3 s (zonas sin palabras).
import json, subprocess, numpy as np
SR = 44100; D = "voice_src/bancos"
def load(k):
    raw = subprocess.run(["ffmpeg","-v","error","-i",f"{D}/{k}.mp3","-ar",str(SR),"-ac","1","-f","f32le","-"],capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()
P = [("b1",0.0),("b2",0.3),("b3",0.35),("b4",0.35),("b5",0.35)]
out=[]; words=[]; t=0.0; segs=[]
for k, gap in P:
    y = load(k); ws = [w for w in json.load(open(f"{D}/{k}.words.json"))["words"]]
    i0 = max(0, int((ws[0]["start"]-0.10)*SR)); i1 = min(len(y), int((ws[-1]["end"]+0.35)*SR))
    # pausas internas largas
    pieces=[]; shift=[]; cur=i0; removed=0.0
    for a,b in zip(ws, ws[1:]):
        g0, g1 = a["end"], b["start"]
        if g1-g0 > 0.36:
            keep = 0.30
            c0 = int(g0*SR)+int(keep/2*SR); c1 = int(g1*SR)-int(keep/2*SR)
            seg = y[c0-int(0.05*SR):c1+int(0.05*SR)]
            if 20*np.log10(np.abs(seg).max()+1e-9) < -38:  # solo si lo que se quita es silencio de verdad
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
subprocess.run(["ffmpeg","-v","error","-y","-f","s16le","-ar",str(SR),"-ac","1","-i","-","-af","loudnorm=I=-16:TP=-1.5","-ar","44100","public/voice/bancos.wav"], input=pcm, check=True)
json.dump({"words": words}, open("voice_src/bancos.words.json","w"), ensure_ascii=False)
print("dur", round(len(y)/SR,2), segs)
