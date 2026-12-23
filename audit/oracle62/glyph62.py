import cv2,numpy as np,json,pickle,collections
import stats62 as s
D=json.load(open(s.P+'data/data.json'))
paths=sorted({u['img'] for u in D['units'] if u.get('img')})
def glyphs(p):
    im=s.img(p);H,W=im.shape[:2];hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV);res={}
    for k,(lo,hi) in s.RANGES.items():
        m=cv2.inRange(hsv,np.array(lo),np.array(hi));m[:int(H*.62)]=0;m[int(H*.93):]=0;m[:,:int(W*.58)]=0
        n,lab,st,cen=cv2.connectedComponentsWithStats(m)
        comps=[i for i in range(1,n) if st[i][4]>40]
        if not comps:continue
        icon=max(comps,key=lambda i:st[i][2]*st[i][3]);ix,iy,iw,ih=st[icon][:4]
        if iw<0.03*W or iw>0.12*W:continue
        ds=[i for i in comps if st[i][0]>ix+iw*0.7 and abs(cen[i][1]-cen[icon][1])<ih*0.5 and 0.03*H<st[i][3]<0.1*H and st[i][0]<ix+iw*3.2]
        ds.sort(key=lambda i:st[i][0]);out=[]
        for i in ds:
            x,y,w,h,a=st[i];g=(lab[y:y+h,x:x+w]==i).astype(np.uint8)*255
            out.append(cv2.resize(g,(24,36),interpolation=cv2.INTER_AREA).astype(np.float32)/255)
        res[k]=out
    return res
G={p:glyphs(p) for p in paths}
pickle.dump(G,open('glyphs62.pkl','wb'))
print(sum(len(v) for g in G.values() for v in g.values()),'glifos')
