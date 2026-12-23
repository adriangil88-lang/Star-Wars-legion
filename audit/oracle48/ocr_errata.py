import json,glob,subprocess,os,re
from PIL import Image
D=json.load(open('/home/claude/star-wars-legion/data/data.json'))
V=set()
for k in ('units','upgrades','commands'):
    for x in D[k]:
        V|=set(re.findall(r'[a-z]{4,}',(x.get('txt') or '').lower()))
def ocr(im,psm):
    im.save('/tmp/o47/t.png');return subprocess.run(['tesseract','/tmp/o47/t.png','-','--psm',str(psm)],capture_output=True,text=True).stdout
def score(t):return sum(1 for w in re.findall(r'[a-z]{4,}',t.lower()) if w in V)
out={}
for f in sorted(glob.glob('/tmp/o47/err_*.png')):
    im=Image.open(f).convert('L');w,h=im.size;best=None
    rots=[0] if w>h else [0,90,270]
    for r in rots:
        x=im.rotate(r,expand=True);x=x.resize((x.size[0]*2,x.size[1]*2),Image.LANCZOS)
        t=ocr(x,3);s=score(t)
        if best is None or s>best[0]:best=(s,r,t)
    out[os.path.basename(f)]={'size':[w,h],'rot':best[1],'p3':best[2],'score':best[0]}
json.dump(out,open('errata_ocr.json','w'),indent=1)
print(len(out))
for k,v in list(out.items())[:6]:print(k,v['rot'],v['score'],repr(v['p3'][:100]))
