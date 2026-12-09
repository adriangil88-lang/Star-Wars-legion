# Genera los paquetes de máxima calidad (texturas hasta 4096) y el índice models3d/hq.json
# Uso: python3 tools/build_hq.py <dir_mx_unidades> <dir_out_max_mapas> <dir_salida>
import os,sys,json
from PIL import Image
mx,om,out=sys.argv[1:4];ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));M=ROOT+'/models3d'
os.makedirs(out,exist_ok=True)
items=[]  # (ruta app relativa a models3d, fichero origen)
def dims(f):
    try:return max(Image.open(f).size)
    except:return 0
for f in os.listdir(M+'/t'):
    s=mx+'/'+f
    if f.startswith('G_') or not os.path.exists(s):continue
    if dims(s)>dims(M+'/t/'+f):items.append(('t/'+f,s))
alias={'ImperialHangar':'hangar'}
for d in sorted(os.listdir(om)):
    p=om+'/'+d
    if not os.path.isdir(p):continue
    a=d if d[0] in 'tw' else alias.get(d[2:],d[2:].lower())
    for f in os.listdir(p):
        if not f.endswith('.jpg'):continue
        if f=='G.jpg':
            dst='t/G_'+a+'.jpg'
        else:dst='maps/'+d+'/'+f
        cur=M+'/'+dst
        if os.path.exists(cur) and dims(p+'/'+f)>dims(cur):items.append((dst,p+'/'+f))
idx={};n=0;off=0;fo=None;LIM=90*2**20
for dst,s in items:
    b=open(s,'rb').read()
    if fo is None or off+len(b)>LIM:
        if fo:fo.close()
        n+=1;off=0;fo=open(f'{out}/hq{n}.bin','wb')
    fo.write(b);idx[dst]=[n,off,len(b)];off+=len(b)
fo.close()
json.dump({'v':1,'packs':n,'files':idx},open(M+'/hq.json','w'),separators=(',',':'))
print(len(items),'ficheros',n,'paquetes',sum(v[2] for v in idx.values())>>20,'MB')
