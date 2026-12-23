import pickle,json,numpy as np,collections
R=pickle.load(open('tr63.pkl','rb'))
# --- iconos: clústeres por forma (umbral 0.12); etiquetas puestas a ojo sobre la hoja de contacto
cl=[]
for p,r in R.items():
    if 'icon' not in r:continue
    x=r['icon'].astype(np.float32)/255
    for c in cl:
        if np.mean(np.abs(x-c[0][1]))<0.12:c.append((p,x));break
    else:cl.append([(p,x)])
cl.sort(key=lambda c:-len(c))
LAB={0:'chevron',1:'triangle',2:'crown',3:'hexagon',4:'hexagon',5:'chevron'}  # forma: chevron=Operative, crown=Commander, triangle=Corps/SF, hexagon=Support/Heavy
TI=[(LAB[j],c[0][1]) for j,c in enumerate(cl[:6])]
# --- dígitos: clústeres por forma; etiqueta = moda del OCR del clúster y confirmada a ojo en hoja de contacto
T=collections.defaultdict(list)
dcl=[]
for p,r in R.items():
    if 'digit' not in r:continue
    x=r['digit'].astype(np.float32)/255
    for c in dcl:
        if np.mean(np.abs(x-c[0][1]))<0.12:c.append((p,x));break
    else:dcl.append([(p,x)])
dcl.sort(key=lambda c:-len(c))
DLAB=['1','1','4','3','2','1','4','6','5','0','1']
for j,c in enumerate(dcl[:11]):
    for p,x in c:T[DLAB[j]].append(x)
def nn(x,tl):
    return min((float(np.mean(np.abs(x-t))),l) for l,ts in tl for t in ts)
out={}
for p,r in R.items():
    o={}
    if 'icon' in r:
        d,l=nn(r['icon'].astype(np.float32)/255,[(l,[t]) for l,t in TI]);o['icon']=l if d<0.14 else None
        d,l=nn(r['digit'].astype(np.float32)/255,list(T.items()));o['n']=l if d<0.2 else None
    out[p]=o
json.dump(out,open('reads63.json','w'));print({k:len(v) for k,v in T.items()},sum(1 for o in out.values() if o.get('icon')),sum(1 for o in out.values() if o.get('n')),len(out))
