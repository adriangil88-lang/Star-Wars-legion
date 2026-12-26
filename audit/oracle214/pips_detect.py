# Cuenta los círculos de pips de la esquina superior izquierda de cada carta de mando (OpenCV) y los imprime como JSON {i: n}.
import json,sys,os
import cv2,numpy as np
from PIL import Image
R0=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..')
def count(path):
    im=cv2.cvtColor(np.array(Image.open(path).convert('RGB')),cv2.COLOR_RGB2BGR);h,w=im.shape[:2]
    roi=im[0:int(h*0.12),0:int(w*0.22)];g=cv2.cvtColor(roi,cv2.COLOR_BGR2GRAY)
    _,b=cv2.threshold(g,190,255,cv2.THRESH_BINARY);b=cv2.morphologyEx(b,cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
    n,lab,st,cen=cv2.connectedComponentsWithStats(b);k=0
    for i in range(1,n):
        x,y,ww,hh,a=st[i]
        if a>0.0010*w*w and 0.55<ww/hh<1.8 and a/(ww*hh)>0.55 and 0.03*w<hh<0.13*w:k+=1
    return k
d=json.load(open(os.path.join(R0,'data','data.json')));out={}
for c in d['commands']:
    if c.get('img'):
        try:out[c['i']]=count(os.path.join(R0,c['img']))
        except Exception:out[c['i']]=-1
print(json.dumps(out))
