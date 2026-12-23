import json,os,re
import numpy as np
from PIL import Image
P='/home/claude/star-wars-legion/'
IMGDIR=os.environ.get('IMGDIR',P);D=json.load(open(os.environ.get('DATA',P+'data/data.json')));O=json.load(open(os.environ.get('OCR','../oracle50/cards_ocr50.json')))
def sig(im):
    g=im.convert('L').resize((91,130),Image.BILINEAR);a=np.asarray(g,dtype=float).ravel();a-=a.mean();return a/(np.linalg.norm(a)+1e-9)
def lev(a,b):
    if abs(len(a)-len(b))>1:return 9
    m=[[i]+[0]*len(b) for i in range(len(a)+1)];m[0]=list(range(len(b)+1))
    for i in range(1,len(a)+1):
        for j in range(1,len(b)+1):m[i][j]=min(m[i-1][j]+1,m[i][j-1]+1,m[i-1][j-1]+(a[i-1]!=b[j-1]))
    return m[len(a)][len(b)]
W=lambda t:set(re.findall(r'[a-z]{4,}',t.lower()))
OW={n:re.findall(r'[a-z]{3,}',t.lower()) for n,t in O.items()}
OS={n:W(t) for n,t in O.items()}
def has(ow,w):return any(o==w or (len(w)>=5 and lev(o,w)<=1) for o in ow)
cache={}
def psig(n):
    if n not in cache:cache[n]=sig(Image.open(f'/tmp/o49/{n}.png').rotate(90,expand=True))
    return cache[n]
out={}
for u in D['upgrades']:
    if u.get('retired'):continue
    nw=re.findall(r'[a-z]{3,}',u['name'].lower());xw=W(u.get('txt') or '')
    if not nw or len(xw)<4:continue
    cand=[]
    for n,t in O.items():
        if re.search('©|LFL',t) or not os.path.exists(f'/tmp/o49/{n}.png'):continue
        if re.sub(r'[^a-z0-9]','',u['name'].lower()) in re.sub(r'[^a-z0-9]','',O[n].lower()) and len(xw&OS[n])/len(xw)>=0.6:cand.append(n)
    if not cand:out[u['i']]={'name':u['name'],'pdf':None};continue
    r={'name':u['name'],'pdf':None,'corr':0}
    for k in ('img','imgEn'):
        f=u.get(k)
        if not f or not os.path.exists(IMGDIR+f):continue
        s=sig(Image.open(IMGDIR+f).convert('RGB'))
        for n in cand:
            c=float(s@psig(n))
            if c>r['corr']:r.update(corr=round(c,4),pdf=n,which=k)
    out[u['i']]=r
json.dump(out,open('/tmp/corr53_out_%s.json'%os.environ.get('TAG','x'),'w'))
