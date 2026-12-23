import json,os,sys,numpy as np
from PIL import Image
R=os.environ.get('IMGDIR','/home/claude/star-wars-legion');D=json.load(open(os.environ.get('DATA',R+'/data/data.json')))
S=json.load(open(os.path.dirname(os.path.abspath(__file__))+'/pdfsig49.json'));o={}
for i,c in S.items():
    u=D['units'][int(i)];b=np.array(Image.open(os.path.join(R,u['img'])).convert('L').resize((130,91))).astype(float)
    o[i]=float(np.corrcoef(np.array(c['sig']).ravel(),b.ravel())[0,1])
print(json.dumps(o))
