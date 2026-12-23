import json,sys,glob,os,re,subprocess
from PIL import Image
part=int(sys.argv[1]);N=int(sys.argv[2])
S=json.load(open('../oracle49/scan.json'))
D=json.load(open('/home/claude/star-wars-legion/data/data.json'))
V=set()
for k in ('upgrades','commands'):
    for x in D[k]:V|=set(re.findall(r'[a-z]{4,}',(x.get('txt') or '').lower()))
def ocr(im):
    im.save(f'/tmp/o49/t{part}.png');return subprocess.run(['tesseract',f'/tmp/o49/t{part}.png','-','--psm','3'],capture_output=True,text=True).stdout
sc=lambda t:sum(1 for w in re.findall(r'[a-z]{4,}',t.lower()) if w in V)
items=[x for x in S if x['best'][0]<0.8]
out={}
for i,x in enumerate(items):
    if i%N!=part:continue
    n=f"{x['pdf']}_{x['page']}_{x['xref']}";f=f'/tmp/o49/{n}.png'
    if not os.path.exists(f):continue
    base=Image.open(f).convert('L')  # ya rotada 270 (apaisada)
    best=None
    for r in (0,90):  # apaisada tal cual (carta de mejora/mando vista rotada 270) y girada de vuelta
        im=base.rotate(r,expand=True)
        w,h=im.size;im=im.resize((int(w*1.5),int(h*1.5)),Image.LANCZOS)
        t=ocr(im);s=sc(t)
        if best is None or s>best[0]:best=(s,r,t)
        if s>=12:break
    out[n]={'score':best[0],'rot':best[1],'t':best[2]}
    if i%40==part:json.dump(out,open(f'cards_ocr_{part}.json','w'))
json.dump(out,open(f'cards_ocr_{part}.json','w'));print('listo',part,len(out))
