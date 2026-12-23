import json,subprocess,os,sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image,ImageOps
P='/home/claude/star-wars-legion/'
D=json.load(open(P+'data/data.json'))
jobs=[]
for x in D['commands']:
    if not x.get('retired') and x.get('img'):jobs.append(('c',x['i'],x['img']))
for x in D['upgrades']:
    if x.get('retired'):continue
    for f in ('img','imgEn'):
        p=x.get(f)
        if p and not os.path.basename(p).startswith('s'):jobs.append(('u',x['i'],p))
def run(t,psm):return subprocess.run(['tesseract',t,'-','--psm',str(psm)],capture_output=True,text=True).stdout
def job(j):
    k,i,p=j;import uuid;t='/tmp/o58_'+uuid.uuid4().hex+'.png'
    im=Image.open(P+p).convert('L');w,h=im.size
    if w>h:im=im.rotate(90,expand=True);w,h=im.size
    outs=[]
    if k=='c':
        c=im.crop((int(w*0.15),0,w,int(h*0.13)));c=c.resize((c.size[0]*3,c.size[1]*3));c.save(t);outs.append(run(t,7));outs.append(run(t,6))
        ImageOps.invert(c).save(t);outs.append(run(t,6))
    else:
        c=im.resize((1090,int(1090*h/w)));c.save(t);outs.append(run(t,6));outs.append(run(t,11))
    os.remove(t);return k,i,p,'\n'.join(outs)
out=[]
with ThreadPoolExecutor(2) as ex:
    for r in ex.map(job,jobs):out.append(r)
json.dump(out,open('ocr58.json','w'));print(len(out))
