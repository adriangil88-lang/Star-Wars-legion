import cv2,numpy as np,json,pickle,sys
sys.path.insert(0,'../oracle62');import stats62 as s
D=json.load(open(s.P+'data/data.json'))
paths=sorted({u['img'] for u in D['units'] if u.get('img')})
def one(p):
    im=s.img(p);H,W=im.shape[:2];hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV)
    x0,x1,y0,y1=int(.62*W),W,int(.78*H),int(.95*H)
    roi=im[y0:y1,x0:x1];h=cv2.cvtColor(roi,cv2.COLOR_BGR2HSV)
    red=((h[...,0]<8)|(h[...,0]>170))&(h[...,1]>110)&(h[...,2]>70)
    m=red.astype(np.uint8)*255;m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8));n,lab,st,cen=cv2.connectedComponentsWithStats(m)
    best=None
    for i in range(1,n):
        x,y,w,hh,a=st[i]
        if 0.025*W<w<0.09*W and 0.75<w/hh<1.35 and a>300:
            if best is None or a>st[best][4]:best=i
    if best is None:return {'cube':None}
    x,y,w,hh,a=st[best];cx=x+w//2;cy=y+hh//2
    inner=cv2.cvtColor(roi[y+hh//4:y+3*hh//4,x+w//4:x+3*w//4],cv2.COLOR_BGR2GRAY)
    br=float(np.mean(inner));cube='white' if br>150 else 'red'
    g=cv2.cvtColor(roi,cv2.COLOR_BGR2GRAY)
    sl=int(0.19*W) # semiancho de cada ranura
    def slot(a,b):
        a=max(0,a);b=min(g.shape[1],b);c=g[max(0,cy-int(.45*hh)):cy+int(.45*hh),a:b];return cv2.resize(c,(48,24),interpolation=cv2.INTER_AREA)
    L=slot(x-int(.30*W),x-int(.02*W));Rr=slot(x+w+int(.02*W),x+w+int(.30*W))
    return {'cube':cube,'br':br,'L':L,'R':Rr}
from concurrent.futures import ThreadPoolExecutor
with ThreadPoolExecutor(2) as ex:R=dict(zip(paths,ex.map(one,paths)))
pickle.dump(R,open('bar64.pkl','wb'));print(sum(1 for r in R.values() if r['cube']),len(R))
import collections
byp=collections.defaultdict(list)
for u in D['units']:byp[u['img']].append(u)
bad=[(u['id'],u['name'],u['defense'],R[p]['cube']) for p,r in R.items() if r['cube'] for u in byp[p] if (u['defense']==r['cube'])==False]
print(len(bad),bad[:20])
