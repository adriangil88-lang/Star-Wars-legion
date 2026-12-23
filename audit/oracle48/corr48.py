import json,sys,os,numpy as np
from PIL import Image
IMG=os.environ.get('IMGDIR','/home/claude/star-wars-legion')
D=json.load(open(os.environ.get('DATA','/home/claude/star-wars-legion/data/data.json')))
S=json.load(open(os.path.dirname(os.path.abspath(__file__))+'/errata_sig.json'))
out={}
for k,c in S.items():
    a=np.array(c['sig'])
    for u in D['units']:
        if u['name']!=c['name'] or (c['title'] and (u.get('title') or '')!=c['title']) or not u.get('img') or u.get('retired'):continue
        b=np.array(Image.open(os.path.join(IMG,u['img'])).convert('L').resize((130,91))).astype(float)
        out[f"{k}:{u['id']}"]=float(np.corrcoef(a.ravel(),b.ravel())[0,1])
print(json.dumps(out))
