import pickle,json,numpy as np,collections
G=pickle.load(open('glyphs62.pkl','rb'));S=json.load(open('stats62_raw.json'))
T=collections.defaultdict(list)
for p,g in G.items():
    for k,gl in g.items():
        r=S[p].get(k)
        if len(gl)==1 and r and len(r)>=2 and len(set(r))==1 and len(r[0])==1:T[r[0]].append(gl[0])
# etiqueta '4' por inspección visual del clúster más numeroso de glifos sin plantilla (hoja de contacto)
import os
if os.path.exists('/tmp/cl.pkl') or True:
    cl=pickle.load(open('tmpl4.pkl','rb'));T['4']=cl
    G9=[G['img/u%d.webp'%i]['green'][0] for i in (145,155,179)];T['9']=G9 # '9' etiquetado a ojo (hoja de contacto)
print({d:len(v) for d,v in sorted(T.items())})
def cls(x):
    best=None
    for d,v in T.items():
        for t in v:
            dist=float(np.mean(np.abs(x-t)))
            if best is None or dist<best[0]:best=(dist,d)
    return best
out={}
for p,g in G.items():
    out[p]={}
    for k,gl in g.items():
        cs=[cls(x) for x in gl]
        if cs and all(c[0]<0.16 for c in cs):out[p][k]=''.join(c[1] for c in cs)
        else:out[p][k]=None
json.dump(out,open('reads62.json','w'));print(sum(1 for p in out for k in out[p] if out[p][k]),'/',sum(len(v) for v in out.values()))

raw=json.load(open('stats62_raw.json'));m={}
for p in out:
    m[p]={}
    for k in ('green','yellow','orange'):
        v=out[p].get(k)
        m[p][k]=[v] if v else (raw[p].get(k) or [])
json.dump(m,open('stats62.json','w'))
