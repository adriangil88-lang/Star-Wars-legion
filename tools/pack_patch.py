#!/usr/bin/env python3
"""Parche INCREMENTAL del paquete offline: añade a pack/ las imágenes que faltan o están desfasadas respecto a img/
(sin regenerar los 879 MB). Crea un paquete f.<tag>.wasm (completas) y t.<tag>.wasm (miniaturas 260 px), actualiza
pack/idx2.json y deja que mk_sw.py suba la versión. Uso: python3 tools/pack_patch.py && python3 tools/mk_sw.py"""
import json,os,io,sys,time
from PIL import Image
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));os.chdir(root)
ix=json.load(open('pack/idx2.json'));D=json.load(open('data/data.json'))
import re
refs=set()
def walk(o):
    if isinstance(o,dict):[walk(v) for v in o.values()]
    elif isinstance(o,list):[walk(v) for v in o]
    elif isinstance(o,str) and re.match(r'^img/[^ ]+\.(webp|png|jpg)$',o):refs.add(o)
walk(D)
cache={}
def rd(f):
    if f not in cache:cache[f]=open('pack/'+f,'rb').read()
    return cache[f]
need=[]
for p in sorted(refs):
    if p not in ix:need.append(p)
    else:
        f,o,l=ix[p]
        if rd(f)[o:o+l]!=open(p,'rb').read():need.append(p)
tho=[p for p in sorted(refs) if p not in need and 'th/'+p not in ix]
if not need and not tho:print('paquete al día');sys.exit()
tag=format(int(time.time())%(36**4),'x')
def thumb(p):
    im=Image.open(p)
    if p.endswith('.png'):im=im.convert('RGBA')
    elif 'A' in im.getbands():
        bg=Image.new('RGB',im.size,(10,12,18));im=im.convert('RGBA');bg.paste(im,mask=im.split()[-1]);im=bg
    else:im=im.convert('RGB')
    w=260;h=max(1,round(im.height*w/im.width)) if im.width>w else im.height
    t=im.resize((w,h),Image.LANCZOS) if im.width>w else im;b=io.BytesIO();t.save(b,'WEBP',quality=55,method=4);return b.getvalue()
class P:
    def __init__(s,pre,lim):s.pre=pre;s.lim=lim;s.n=0;s.buf=bytearray();s.name='%s%d.%s.wasm'%(pre,900+s.n,tag)
    def add(s,key,b):
        if s.buf and len(s.buf)+len(b)>s.lim:s.flush();s.n+=1;s.name='%s%d.%s.wasm'%(s.pre,900+s.n,tag);s.buf=bytearray()
        ix[key]=[s.name,len(s.buf),len(b)];s.buf+=b
    def flush(s):
        if s.buf:open('pack/'+s.name,'wb').write(s.buf)
T=P('t',600_000);F=P('f',1_200_000)
for p in need:
    T.add('th/'+p,thumb(p));F.add(p,open(p,'rb').read())
for p in tho:T.add('th/'+p,thumb(p))
T.flush();F.flush()
json.dump(ix,open('pack/idx2.json','w'),separators=(',',':'))
print('añadidas/actualizadas',len(need),'solo miniatura',len(tho))
