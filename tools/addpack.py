#!/usr/bin/env python3
"""Añade archivos nuevos (mapas, suelos) a pack/idx2.json en paquetes extra pack/a<N>.<tag>.wasm (≤5 MB) sin reconstruir
los demás. Uso: python3 tools/addpack.py <tag> ruta1 ruta2 ...  (rutas relativas a la raíz, p. ej. models3d/maps/sm00/M_x.glb)
Luego: python3 tools/mk_sw.py"""
import sys,os,json,re
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));os.chdir(root)
tag=sys.argv[1];files=sys.argv[2:]
ix=json.load(open('pack/idx2.json'))
n=max([int(re.match(r'a(\d+)\.',v[0]).group(1)) for v in ix.values() if re.match(r'a\d+\.',v[0])]+[0])+1
buf=bytearray();name='a%d.%s.wasm'%(n,tag);new=[]
def flush():
    global buf,n,name
    if buf:open('pack/'+name,'wb').write(buf);new.append(name)
    n+=1;name='a%d.%s.wasm'%(n,tag);buf=bytearray()
for f in files:
    b=open(f,'rb').read()
    if buf and len(buf)+len(b)>5_000_000:flush()
    ix[f]=[name,len(buf),len(b)];buf+=b
flush()
json.dump(ix,open('pack/idx2.json','w'),separators=(',',':'))
print(len(files),'archivos en',new)
