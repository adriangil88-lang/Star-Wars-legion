import json,subprocess,os,uuid
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
P='/home/claude/star-wars-legion/'
D=json.load(open(P+'data/data.json'))
paths=sorted({u['img'] for u in D['units'] if u.get('img')})
def run(t,psm):return subprocess.run(['tesseract',t,'-','--psm',str(psm)],capture_output=True,text=True).stdout
def job(p):
    t='/tmp/o61_'+uuid.uuid4().hex+'.png'
    im=Image.open(P+p).convert('L');w,h=im.size
    if h>w:im=im.rotate(90,expand=True);w,h=im.size
    im=im.resize((1400,int(1400*h/w)));im.save(t)
    o=run(t,6)+'\n'+run(t,11)
    w0,h0=Image.open(P+p).size
    base=Image.open(P+p).convert('L')
    if h0>w0:base=base.rotate(90,expand=True)
    W,H=base.size
    c=base.crop((0,int(H*.5),int(W*.75),H));c=c.resize((c.size[0]*2,c.size[1]*2))
    for th in (110,140,170):
        c.point(lambda q,th=th:255 if q>th else 0).save(t);o+='\n'+run(t,11)+'\n'+run(t,6)
    os.remove(t);return p,o
with ThreadPoolExecutor(2) as ex:out=list(ex.map(job,paths))
json.dump(out,open('ocr61.json','w'));print(len(out))
