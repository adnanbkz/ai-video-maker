import sys,struct,hashlib
f=open(sys.argv[1],'rb'); size=f.seek(0,2); i=0; h=hashlib.md5()
while i<size:
    f.seek(i); hd=f.read(16); sz,t=struct.unpack('>I4s',hd[:8]); hl=8
    if sz==1: sz=struct.unpack('>Q',hd[8:16])[0]; hl=16
    if sz==0: sz=size-i
    if t==b'mdat':
        f.seek(i+hl); r=sz-hl
        while r>0:
            c=f.read(min(r,1<<24)); h.update(c); r-=len(c)
    i+=sz
print(h.hexdigest())
