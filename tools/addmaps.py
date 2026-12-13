#!/usr/bin/env python3
"""Registra en la app los mapas convertidos por ex/mc/mapconv.py (out/<id>/): optimiza mallas (meshopt, prefijo M_),
copia texturas t_*.jpg, suelo G.jpg -> models3d/t/G_<id>.jpg y añade la entrada a js/maps.js (MAPS + ORDER).
Uso: python3 tools/addmaps.py id1 id2 ...   (o prefijos: sm tm)"""
import sys,os,re,json,shutil,subprocess
OUT='/home/claude/ex/mc/out/';A=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
PRE={'sm':'Standard','tm':'Torneo','bc':'Battle Lines Competitive','gl':'Gathering Legions','bl':'Battle Lines Creative','um':'Usuario'}
ids=[]
for a in sys.argv[1:]:
    if a in PRE:ids+=sorted(d for d in os.listdir(OUT) if re.fullmatch(a+r'\d\d',d))
    else:ids.append(a)
s=open(A+'js/maps.js').read()
head,rest=s.split('const MAPS=',1)
body,tail=rest.rsplit(';\nconst API=',1)
MAPS=json.loads(body)
ORDER=json.loads(re.search(r'ORDER:(\[.*?\])',tail).group(1))
for mid in ids:
    d=OUT+mid+'/';info=json.load(open(d+'info.json'))
    if not any(f.startswith('raw_') for f in os.listdir(d)):print('sin mallas',mid);continue
    env=dict(os.environ,DIR=d,PRE='M_')
    subprocess.run(['node','/home/claude/x3d/tools/optb.mjs'],cwd='/home/claude/x3d/tools',env=env,check=True)
    od=A+'models3d/maps/'+mid+'/';os.makedirs(od,exist_ok=True)
    for f in os.listdir(d):
        if f.startswith('M_') and f.endswith('.glb') or f.startswith('t_') and f.endswith('.jpg'):shutil.copy(d+f,od+f)
        if f.startswith('M_'):os.remove(d+f)
    if info.get('ground'):shutil.copy(d+info['ground'],A+'models3d/t/G_%s.jpg'%mid)
    p=[]
    for q in info['pieces']:
        x,y=q['x'],q['y']
        hr=[[round(a-x,2),round(b-y,2)] for a,b in q['hull']]
        p.append([q['n'],q['type'],q['mv'],q['cover'],x,y,q['ang'],hr,q['h']])
    pre=PRE.get(re.match(r'[a-z]+',mid).group(),'')
    MAPS[mid]={'name':(pre+': ' if pre else '')+info['name'],'g':mid,'tex':info['tex'],'real':True,'miss':len(info.get('miss',[])),'p':p,'exact':True}
    if mid not in ORDER:ORDER.append(mid)
    print(mid,MAPS[mid]['name'],len(p),'piezas')
out=head+'const MAPS='+json.dumps(MAPS,separators=(',',':'))+';\nconst API={MAPS,ORDER:'+json.dumps(ORDER)+tail[tail.index('};if(typeof') if False else re.search(r'ORDER:\[.*?\]',tail).end():]
open(A+'js/maps.js','w').write(out)
