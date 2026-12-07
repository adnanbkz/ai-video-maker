import json,sys
def load(t): return json.load(open(f"{t}.words.json"))
def save(t,w): json.dump(w,open(f"{t}.words.json","w"),ensure_ascii=False)
def merge_dots(w):
    o=[]
    for x in w:
        if o and (x["w"].startswith(".") ) :
            o[-1]={"w":o[-1]["w"]+x["w"],"s":o[-1]["s"],"e":x["e"]}
        else: o.append(dict(x))
    return o
def seq(w, old, new):
    """replace first occurrence of token sequence old (list) by new (list); timings spread"""
    n=len(old)
    for i in range(len(w)-n+1):
        if [x["w"] for x in w[i:i+n]]==old:
            s,e=w[i]["s"],w[i+n-1]["e"]
            if len(new)==n: rep=[{"w":new[k],"s":w[i+k]["s"],"e":w[i+k]["e"]} for k in range(n)]
            else:
                d=(e-s)/len(new); rep=[{"w":new[k],"s":round(s+k*d,3),"e":round(s+(k+1)*d,3)} for k in range(len(new))]
            return w[:i]+rep+w[i+n:]
    raise SystemExit(f"no encontrado {old}")
F={
"artex-ia-hacker":[(["hakea"],["hackea"]),(["El","golpe"],["¿El","golpe"]),(["La","CIA","de","Hacking"],["¿Las","IA","de","hacking"]),(["públicas."],["públicas?"])],
"meta-ia-moderadores":[(["IAA"],["IA"]),(["meta"],["Meta"]),(["de","Guardian."],["The","Guardian."]),(["meta."],["Meta."]),(["Y","si","a","pelas,"],["¿Y","si","apelas?"]),(["meta?"],["Meta?"]),(["IAA"],["IA"])],
"china-ia-satelite":[(["empresa","China"],["empresa","china"]),(["Quen3,"],["Qwen3,"]),(["I","a"],["IA"]),(["la","I","al"],["la","IA","al"]),(["es","tan","solos."],["están","solos."]),(["El","problema?"],["¿El","problema?"]),(["arreglarlo."],["a","arreglarlo."]),(["El","futuro","de","la","I","a"],["¿El","futuro","de","la","IA"]),(["espacio,","sígueme"],["espacio?","Sígueme"])],
"microsoft-caidas-ia":[(["Antropiq"],["Anthropic"]),(["comprisas"],["con","prisas"]),(["NS,"],["NSA"]),(["tumba"],["tumbe"])],
}
for t,ops in F.items():
    w=merge_dots(load(t))
    for o,n in ops: w=seq(w,o,n)
    save(t,w); print(t," ".join(x["w"] for x in w)[-200:])
