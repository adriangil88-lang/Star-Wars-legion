import json,os,sys
import numpy as np
from PIL import Image
from scipy import ndimage
P='/home/claude/star-wars-legion/'
D=json.load(open(os.environ.get('DATA',P+'data/data.json')))
out={}
for x in D['commands']:
    if x.get('retired') or not x.get('img'):continue
    im=Image.open(P+x['img']).convert('RGB');w,h=im.size
    if w>h:im=im.rotate(90,expand=True);w,h=im.size
    a=np.asarray(im.crop((0,0,int(w*0.2),int(h*0.14))),dtype=int)
    m=(a[:,:,0]>225)&(a[:,:,1]>190)&(a[:,:,2]>170)
    lab,nl=ndimage.label(m)
    sizes=ndimage.sum(m,lab,range(1,nl+1))
    big=[s for s in sizes if s>0.002*a.shape[0]*a.shape[1]*0+ (0.0035*w*h*0.2*0.14/(0.2*0.14))*0.0+120]
    out[str(x['i'])]=[int(len([s for s in sizes if s>=0.6*max(sizes)])) if len(sizes) else 0,x['pip']]
print(json.dumps(out))
