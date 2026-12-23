import sys,cv2,numpy as np,json,collections,pickle
sys.path.insert(0,'../oracle62');import stats62 as s
D=json.load(open(s.P+'data/data.json'));paths=sorted({u['img'] for u in D['units'] if u.get('img')})
def one(p):
    im=s.img(p);H,W=im.shape[:2];x0,y0=int(.78*W),int(.76*H);w=im[y0:int(.96*H),x0:int(.88*W)]
    hsv=cv2.cvtColor(w,cv2.COLOR_BGR2HSV)
    redm=(((hsv[...,0]<9)|(hsv[...,0]>168))&(hsv[...,1]>110)&(hsv[...,2]>45)&(hsv[...,2]<200))
    whm=(hsv[...,1]<50)&(hsv[...,2]>200)
    m=(redm|whm).astype(np.uint8)*255;m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((7,7),np.uint8))
    n,lab,st,cen=cv2.connectedComponentsWithStats(m);best=None
    for i in range(1,n):
        x,y,ww,hh,a=st[i]
        if 0.025*W<ww<0.08*W and 0.025*W<hh<0.09*W and 0.75<ww/hh<1.3 and a>0.4*ww*hh:
            if best is None or a>best[0]:best=(a,i)
    if best is None:return None
    x,y,ww,hh,a=st[best[1]];blob=lab==best[1];r=int((redm&blob).sum());wt=int((whm&blob).sum())
    cx=x0+x+ww//2;cy=y0+y+hh//2
    g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY)
    def slot(xa,xb):
        c=g[cy-int(.55*hh):cy+int(.55*hh),max(0,xa):min(W,xb)];return c
    L=slot(cx-int(.20*W),cx-int(.045*W));Rr=slot(cx+int(.045*W),cx+int(.20*W))
    return {'d':(r-wt)/a,'L':cv2.resize(L,(160,60),interpolation=cv2.INTER_CUBIC),'R':cv2.resize(Rr,(160,60),interpolation=cv2.INTER_CUBIC)}
from concurrent.futures import ThreadPoolExecutor
with ThreadPoolExecutor(2) as ex:F=dict(zip(paths,ex.map(one,paths)))
pickle.dump(F,open('cube64.pkl','wb'));print(sum(1 for v in F.values() if v),len(F))
