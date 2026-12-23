import json,os,re,sys
import numpy as np
from PIL import Image
P='/home/claude/star-wars-legion/'
IMGDIR=os.environ.get('IMGDIR',P);DATA=os.environ.get('DATA',P+'data/data.json')
D=json.load(open(DATA));O=json.load(open(os.environ.get('OCR','cards_ocr50.json')))
N=lambda s:re.sub(r'[^a-z0-9]','',s.lower())
def sig(im):
    g=im.convert('L').resize((91,130),Image.BILINEAR);a=np.asarray(g,dtype=float).ravel();a-=a.mean();return a/(np.linalg.norm(a)+1e-9)
cache={}
def psig(n):
    if n not in cache:cache[n]=sig(Image.open(f'/tmp/o49/{n}.png').rotate(90,expand=True))
    return cache[n]
W=lambda t:set(re.findall(r'[a-z]{4,}',t.lower()))
ALL=[n for n in O if os.path.exists(f'/tmp/o49/{n}.png')]
out={}
for c in D['commands']:
    if c.get('retired') or not c.get('img'):continue
    f=IMGDIR+c['img']
    if not os.path.exists(f):out[c['i']]={'name':c['name'],'err':'sin imagen'};continue
    nm=N(c['name']);xw=W(c['txt'] or '')
    cand=[]
    for n,t in O.items():
        if re.search('©|LFL',t) or len(nm)<8 or nm not in N(t):continue
        tw=W(t);rec=len(xw&tw)/max(1,len(xw))
        if rec>=0.5 and os.path.exists(f'/tmp/o49/{n}.png'):cand.append(n)
    s=sig(Image.open(f))
    if not cand:
        allb=max(((float(s@psig(n)),n) for n in ALL),default=(0,None))
        out[c['i']]={'name':c['name'],'pdf':allb[1] if allb[0]>=0.97 else None,'corr':round(allb[0],4),'by':'imagen','near':allb[1]};continue
    best=max(((float(s@psig(n)),n) for n in cand))
    out[c['i']]={'name':c['name'],'pdf':best[1],'corr':round(best[0],4)}
json.dump(out,open('/tmp/corr51_out_%s.json'%os.environ.get('TAG','x'),'w'))
