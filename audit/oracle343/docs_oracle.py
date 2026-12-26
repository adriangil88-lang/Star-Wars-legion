# Oráculo 343: visor de documentos (js/docs.js) — cada PDF listado existe, es un PDF íntegro, tiene capa de texto para el buscador; sin duplicados ni huérfanos
import re,os,sys,json,warnings;warnings.filterwarnings('ignore')
import pymupdf
R=os.path.abspath(os.path.join(os.path.dirname(__file__),'../..'))
N=0;V=[];U=[];MUT=os.environ.get('MUT')=='a'
def chk(m,ok):
    global N
    N+=1
    if MUT and N%5==0: ok=not ok
    if not ok: V.append(m)
src=open(R+'/js/docs.js',encoding='utf8').read()
ent=re.findall(r"\['([a-z_0-9]+)','([^']+)','(docs/[^']+)'\]",src)
chk('E0 hay entradas en el visor (%d)'%len(ent),len(ent)>=20)
ids=[e[0] for e in ent];paths=[e[2] for e in ent]
chk('E1 ids únicos',len(set(ids))==len(ids));chk('E2 rutas únicas',len(set(paths))==len(paths))
sw=open(R+'/sw.js',encoding='utf8').read()
chk('E3 sw.js precarga docs.js y el visor pdf.js',('"js/docs.js"' in sw) and ('vendor/pdfjs/pdf.m' in sw))
files={f for f in os.listdir(R+'/docs') if f.endswith('.pdf')}
chk('E4 todo PDF de docs/ está en el visor (huérfanos: %s)'%sorted(files-{os.path.basename(p) for p in paths}),files<= {os.path.basename(p) for p in paths})
tot=0
for i,t,p in ent:
    f=R+'/'+p;ex=os.path.isfile(f);chk('X %s existe'%p,ex)
    if not ex: continue
    b=open(f,'rb').read();tot+=len(b)
    chk('H %s cabecera %%PDF-'%p,b[:5]==b'%PDF-');chk('T %s termina en %%%%EOF'%p,b'%%EOF' in b[-2048:])
    try:
        d=pymupdf.open(f);n=d.page_count;chk('P %s páginas>0 (%d) y sin cifrar'%(p,n),n>0 and not d.is_encrypted)
        chars=0;empty=0
        for k in range(n):
            tx=d[k].get_text();chars+=len(tx.strip())
            if len(tx.strip())<20: empty+=1
        chk('B %s tiene capa de texto para el buscador (%d car., %d/%d páginas sin texto)'%(p,chars,empty,n),chars>200)
        if empty>0: U.append('%s: %d de %d páginas sin capa de texto (el buscador no las encuentra; OCR pendiente)'%(p,empty,n))
        chk('S %s título/ruta coherentes (%s)'%(p,i),os.path.basename(p)[:-4]==i)
    except Exception as e:
        chk('P %s abre con PyMuPDF: %s'%(p,e),False)
U.append('los PDFs no están en la precarga de sw.js: se guardan en la caché «legion-docs» al abrirlos con conexión o con el botón de guardar todo para uso sin conexión (%.1f MB en total); hasta hacerlo, sin conexión no están disponibles'%(tot/1e6))
print('ORÁCULO 343 (visor de documentos: PDFs de docs/): %d comprobaciones'%N)
print('VIOLACIONES %d'%len(V) if V else 'SIN VIOLACIONES')
for v in V[:10]: print(' ',v)
print('UNVERIFIED: %d'%len(U))
if os.environ.get('LIST'):
    for u in U: print('  -',u)
