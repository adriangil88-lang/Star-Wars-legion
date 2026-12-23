import cv2,numpy as np,subprocess,json,uuid,os,sys
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
P='/home/claude/star-wars-legion/'
def img(p):
    im=cv2.cvtColor(np.array(Image.open(P+p).convert('RGB')),cv2.COLOR_RGB2BGR)
    if im.shape[0]>im.shape[1]:im=cv2.rotate(im,cv2.ROTATE_90_COUNTERCLOCKWISE)
    return im
def tess(g,psm):
    t='/tmp/s62_'+uuid.uuid4().hex+'.png';cv2.imwrite(t,g)
    o=subprocess.run(['tesseract',t,'-','--psm',str(psm),'-c','tessedit_char_whitelist=0123456789X'],capture_output=True,text=True).stdout.strip();os.remove(t);return o
RANGES={'green':((40,80,80),(85,255,255)),'yellow':((20,90,120),(38,255,255)),'orange':((5,110,120),(19,255,255))}
def stats(p):
    im=img(p);H,W=im.shape[:2];hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV);res={}
    for k,(lo,hi) in RANGES.items():
        m=cv2.inRange(hsv,np.array(lo),np.array(hi));m[:int(H*.62)]=0;m[int(H*.93):]=0;m[:,:int(W*.58)]=0
        n,lab,st,cen=cv2.connectedComponentsWithStats(m)
        comps=[(st[i],cen[i]) for i in range(1,n) if st[i][4]>40]
        if not comps:continue
        icon=max(comps,key=lambda c:c[0][2]*c[0][3])
        ix,iy,iw,ih=icon[0][:4]
        if iw<0.03*W or iw>0.12*W:res[k]=None;continue
        ds=[c for c in comps if c[0][0]>ix+iw*0.7 and abs(c[1][1]-icon[1][1])<ih*0.5 and 0.03*H<c[0][3]<0.1*H and c[0][0]<ix+iw*3.2]
        if not ds:res[k]=None;continue
        x0=min(c[0][0] for c in ds);x1=max(c[0][0]+c[0][2] for c in ds);y0=min(c[0][1] for c in ds);y1=max(c[0][1]+c[0][3] for c in ds)
        g=m[max(0,y0-6):y1+6,max(0,x0-6):x1+6];g=cv2.resize(g,None,fx=4,fy=4,interpolation=cv2.INTER_CUBIC);g=255-g
        outs=[tess(g,7),tess(g,8),tess(g,10 if len(ds)==1 else 7)];res[k]=[o for o in outs if o]
    return res
if __name__=='__main__':
    D=json.load(open(P+'data/data.json'));ids=[int(a) for a in sys.argv[1:]]
    for u in D['units']:
        if u['id'] in ids:print(u['id'],u['name'],'w',u.get('w'),'cour',u.get('courage'),'res',u.get('res'),stats(u['img']))
