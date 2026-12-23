import subprocess, numpy as np, random, glob, sys, wave, os
# rutas relativas al proyecto (tres carpetas por encima)
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SR=48000; DUR=12.0
S=[0.15,2.5,5.45,7.75,9.0]
def load(p):
    raw=subprocess.run(["ffmpeg","-v","quiet","-i",p,"-f","f32le","-ac","1","-ar",str(SR),"-"],capture_output=True).stdout
    return np.frombuffer(raw,dtype=np.float32)
def pick(cat,i):
    fs=sorted(glob.glob(f"{ROOT}/sfx/lib/{cat}/*.wav")); random.seed(cat+str(i)); return random.choice(fs)
def build(v):
    out=np.zeros(int(SR*DUR),np.float32)
    def add(cat,t,g,i=0):
        a=load(pick(cat,i))*g; s=int(t*SR); e=min(len(out),s+len(a)); out[s:e]+=a[:e-s]
    # gancho
    add("whoosh",0.0,0.35,1)
    for k in range(3): add("toggle",0.3+k*0.3,0.25,k)        # LEDs
    add("pop",1.0,0.3,1)                                     # etiqueta
    # escena 2
    add("whoosh",S[1]-0.1,0.4,2); add("swipe",S[1]+0.3,0.25,1)
    add("error",S[1]+1.9,0.22,1)                             # sin wifi
    # escena 3
    add("tap",S[2]+0.15,0.35,1); add("tap",S[2]+0.25,0.35,2) # adaptadores encajan
    add("laser",S[2]+0.7,0.18,1)                             # pulso por el cable
    add("success",S[2]+1.6,0.3,1)                            # conectado
    # escena 4
    add("impact",S[3]-0.02,0.35,1)
    if v!="B":
        for k in range(4): add("click",S[3]+0.55+k*0.18,0.3,k)
    else:
        add("stamp",S[3]+0.2,0.35,1)
    # escena 5
    add("riser",S[4]-0.3,0.2,1); add("whoosh",S[4]-0.05,0.35,3)
    add("pop",S[4]+0.45,0.25,2); add("pop",S[4]+1.0,0.25,3)
    # zumbido eléctrico 50 Hz suave
    tt=np.arange(int(SR*(DUR-S[4])))/SR
    hum=(0.03*np.sin(2*np.pi*100*tt)+0.012*np.sin(2*np.pi*150*tt))*np.clip(tt/0.6,0,1)*np.clip((DUR-S[4]-tt)/0.5,0,1)
    out[int(S[4]*SR):int(S[4]*SR)+len(hum)]+=hum.astype(np.float32)
    pk=np.abs(out).max(); out=out/pk*0.8 if pk>0.8 else out
    pcm=(out*32767).astype(np.int16)
    os.makedirs(f"{ROOT}/public/speedy",exist_ok=True)
    with wave.open(f"{ROOT}/public/speedy/sfx_{v}.wav","wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
for v in "ABC": build(v)
print("ok")
