# Empaquetado binario (sin base64): miniaturas, imágenes completas y modelos 3D agrupados por facción.
# pack/idx2.json: ruta -> [archivo, offset, longitud]. Uso: python3 build_pack2.py  (luego publicar pub_files.json)
import json,os,re,glob,io
from PIL import Image
A='/home/claude/x/app/'
for f in glob.glob(A+'pack/*'):os.remove(f)
D=json.load(open(A+'data/data.json'));M=json.load(open(A+'models3d/map.json'))
idx={};packs=[]
import time;TAG=format(int(time.time())%(36**4),'x')
class P:
    def __init__(s,pre,lim):s.pre=pre;s.lim=lim;s.n=0;s.buf=bytearray();s.name=None;s.start()
    def start(s):s.name='%s%d.%s.wasm'%(s.pre,s.n,TAG);s.n+=1;s.buf=bytearray()
    def add(s,key,b):
        if s.buf and len(s.buf)+len(b)>s.lim:s.flush();s.start()
        idx[key]=[s.name,len(s.buf),len(b)];s.buf+=b
    def flush(s):
        if s.buf:open(A+'pack/'+s.name,'wb').write(s.buf);packs.append(s.name)
# 1) miniaturas (260 px de ancho) y completas, agrupadas por prefijo
imgs=sorted([f for f in os.listdir(A+'img') if os.path.isfile(A+'img/'+f)],key=lambda f:(f.split('_')[0] if '_' in f else f[:2],f))
T=P('t',600_000);F=P('f',1_200_000)
for f in imgs:
    im=Image.open(A+'img/'+f)
    if f.endswith('.png'):im=im.convert('RGBA')
    elif 'A' in im.getbands():
        bg=Image.new('RGB',im.size,(10,12,18));im=im.convert('RGBA');bg.paste(im,mask=im.split()[-1]);im=bg
    else:im=im.convert('RGB')
    w=260;h=max(1,round(im.height*w/im.width)) if im.width>w else im.height
    th=im.resize((w,h),Image.LANCZOS) if im.width>w else im;b=io.BytesIO();th.save(b,'WEBP',quality=55,method=4)
    T.add('th/img/'+f,b.getvalue());F.add('img/'+f,open(A+'img/'+f,'rb').read())
T.flush();F.flush()
# 2) modelos 3D: ordenados por facción -> unidad -> miniatura; sus texturas justo después
order=[];seen=set()
def addm(i):
    if i in seen or i not in M['m']:return
    seen.add(i);order.append(i)
fac={}
for u in D['units']:fac.setdefault(u.get('key'),(u.get('faction') or '',u.get('name') or ''))
for k in sorted(M['u'],key=lambda k:(fac.get(k,('~',k))[0],k)):
    for ids in M['u'][k]:
        for i in ids:addm(i)
for k in sorted(M['up']):
    for i in M['up'][k]:addm(i)
for i in sorted(M['m']):addm(i)
Mp=P('m',450_000);tdone=set()
for i in order:
    p=A+'models3d/g/%s.glb'%i
    if os.path.exists(p):Mp.add('models3d/g/%s.glb'%i,open(p,'rb').read())
    for t in M['t'].get(i,[]):
        if t and t not in tdone and os.path.exists(A+'models3d/t/%s.jpg'%t):
            tdone.add(t);Mp.add('models3d/t/%s.jpg'%t,open(A+'models3d/t/%s.jpg'%t,'rb').read())
Mp.flush()
Gp=P('g',10)
for f in sorted(glob.glob(A+'models3d/t/G_*.jpg')):Gp.add('models3d/t/'+os.path.basename(f),open(f,'rb').read())
Gp.flush()
Bp=P('b',3_000_000)
for f in sorted(glob.glob(A+'models3d/bespin/*')+glob.glob(A+'models3d/hangar/*')):Bp.add(f[len(A):],open(f,'rb').read())
Bp.flush()
Hp=P('h',900_000)
for f in sorted(glob.glob(A+'models3d/mt/*.webp')):Hp.add('models3d/mt/'+os.path.basename(f),open(f,'rb').read())
Hp.flush()
# 4) mapas del mod (mallas+texturas+suelos), deduplicados por contenido
import hashlib
Ap=P('a',2_500_000);seen={}
for f in sorted(glob.glob(A+'models3d/maps/*/*.glb')+glob.glob(A+'models3d/maps/*/t_*.jpg')):
    b=open(f,'rb').read();h=hashlib.md5(b).hexdigest();key=f[len(A):]
    if h in seen:idx[key]=idx[seen[h]];continue
    seen[h]=key;Ap.add(key,b)
Ap.flush()
json.dump(idx,open(A+'pack/idx2.json','w'),separators=(',',':'))
# 3) service worker + lista a publicar
s=open(A+'sw.js').read();m=re.search(r'FILES=(\[.*?\]);',s,re.S);Fl=json.loads(m.group(1))
Fl=[f for f in Fl if not f.startswith('pack/')]+['pack/idx2.json']+[p for p in packs if p.startswith('t')]
Fl=[f if not f.endswith('.wasm') or f.startswith('pack/') else 'pack/'+f for f in Fl]
Fl=['pack/'+f if f.endswith('.wasm') and not f.startswith('pack/') else f for f in Fl]
v=int(re.search(r'legion-v(\d+)',s).group(1))+1
s=s[:m.start(1)]+json.dumps(Fl)+s[m.end(1):];s=re.sub(r'legion-v\d+','legion-v%d'%v,s);open(A+'sw.js','w').write(s)
pub=[f for f in Fl if f!='./']+['sw.js']+['pack/'+p for p in packs if not p.startswith('t')]
pub=list(dict.fromkeys(pub))
json.dump(pub,open('/home/claude/x/pub_files.json','w'))
tot=sum(os.path.getsize(A+'pack/'+p) for p in packs)
print('packs',len(packs),'MB',round(tot/1e6,1),'miniaturas',sum(1 for p in packs if p.startswith('t')),'publicar',len(pub),'cache v',v)
print('thumbs MB',round(sum(os.path.getsize(A+'pack/'+p) for p in packs if p.startswith('t'))/1e6,1),'full',round(sum(os.path.getsize(A+'pack/'+p) for p in packs if p.startswith('f'))/1e6,1),'modelos',round(sum(os.path.getsize(A+'pack/'+p) for p in packs if p.startswith('m'))/1e6,1))
