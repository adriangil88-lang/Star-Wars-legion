import json,os,re,glob
import numpy as np
from PIL import Image
P='/home/claude/star-wars-legion/'
D=json.load(open(P+'data/data.json'))
O=json.load(open('../oracle50/cards_ocr50.json'))
def sig(im):
    g=im.convert('L').resize((91,130),Image.BILINEAR);a=np.asarray(g,dtype=float).ravel();a-=a.mean();return a/(np.linalg.norm(a)+1e-9)
U={}
for u in D['upgrades']:
    for k in ('img','imgEn'):
        f=u.get(k)
        if f and os.path.exists(P+f):U[(u['i'],k)]=sig(Image.open(P+f).convert('RGB'))
keys=list(U);M=np.stack([U[k] for k in keys])
res=[]
for n,t in O.items():
    f=f'/tmp/o49/{n}.png'
    if not os.path.exists(f):continue
    s=sig(Image.open(f).rotate(90,expand=True))
    c=M@s;j=int(c.argmax());res.append((float(c[j]),n,keys[j]))
import collections
print(len(res),collections.Counter(round(r[0],2) for r in res if r[0]>0.9))
json.dump(res,open('upimg_probe.json','w'))
