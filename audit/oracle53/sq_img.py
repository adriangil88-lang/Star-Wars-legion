import json,os,sys
import numpy as np
from PIL import Image
P='/home/claude/star-wars-legion/'
D=json.load(open(os.environ.get('DATA',P+'data/data.json')));IM=os.environ.get('IMGDIR',P+'img')
PD=os.environ.get('PDFDIR','/tmp/o49')
def g(im):return np.asarray(im.convert('L').resize((91,130)),dtype=float).ravel()
out={}
for x in D['upgrades']:
    k=x.get('pdfkey')
    pass
K=json.load(open('squads53.json'))
for i,k in K.items():
    xs=[u for u in D['upgrades'] if u['i']==int(i)]
    if not xs:out[i]=None;continue
    x=xs[0]
    pf=PD+'/DOC61_'+k+'.png'
    if not os.path.exists(pf):out[i]=None;continue
    a=Image.open(pf).convert('RGB').rotate(90,expand=True)
    if a.size[0]>a.size[1]:a=a.rotate(90,expand=True)
    r=[]
    for f in (x.get('img'),x.get('imgEn')):
        if not f:continue
        p=f if f.startswith('/') else os.path.join(IM,os.path.basename(f))
        b=Image.open(p).convert('RGB')
        r.append(float(np.corrcoef(g(a),g(b))[0,1]))
    out[i]=max(r) if r else 0
print(json.dumps(out))
