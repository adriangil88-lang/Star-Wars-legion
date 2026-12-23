import cv2,numpy as np,json,subprocess,uuid,os,sys
P='/home/claude/star-wars-legion/'
def load(p):
    im=cv2.imread(P+p) if not p.endswith('.webp') else cv2.cvtColor(np.array(__import__('PIL.Image',fromlist=['x']).open(P+p).convert('RGB')),cv2.COLOR_RGB2BGR)
    if im.shape[0]>im.shape[1]:im=cv2.rotate(im,cv2.ROTATE_90_COUNTERCLOCKWISE)
    return im
def digit(g):
    t='/tmp/d62_'+uuid.uuid4().hex+'.png';g=cv2.resize(g,None,fx=4,fy=4,interpolation=cv2.INTER_CUBIC);cv2.imwrite(t,g)
    o=subprocess.run(['tesseract',t,'-','--psm','10','-c','tessedit_char_whitelist=123456'],capture_output=True,text=True).stdout.strip();os.remove(t);return o
def dice(p):
    im=load(p);H,W=im.shape[:2]
    x1=int(W*.30);x2=int(W*.70);y1=int(H*.45)
    roi=im[y1:H,x1:x2];hsv=cv2.cvtColor(roi,cv2.COLOR_BGR2HSV);gray=cv2.cvtColor(roi,cv2.COLOR_BGR2GRAY)
    m=(gray>200).astype(np.uint8)*255
    cs,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE)
    out=[]
    for c in cs:
        x,y,w,h=cv2.boundingRect(c);a=cv2.contourArea(c)
        if not(0.022*W<w<0.06*W and 0.8<w/h<1.25):continue
        hull=cv2.convexHull(c);ha=cv2.contourArea(hull)
        if ha<=0:continue
        # diamante: área ≈ w*h/2
        if not(0.36<ha/(w*h)<0.62):continue
        cx,cy=x+w//2,y+h//2
        # color: media en 4 puntos a 0.22*w del centro (fuera del dígito)
        pts=[(cx-int(.2*w),cy),(cx+int(.2*w),cy),(cx,cy-int(.2*h)),(cx,cy+int(.2*h))]
        cols=np.array([roi[py,px] for px,py in pts]).astype(float);mean=cols.mean(0)  # BGR
        b,g,r=mean
        if r>110 and g<80 and b<80:col='red'
        elif min(b,g,r)>190:col='white'
        elif max(b,g,r)<90:col='black'
        else:col='?%d,%d,%d'%(r,g,b)
        dg=roi[y+int(.25*h):y+int(.75*h),x+int(.25*w):x+int(.75*w)];dg=cv2.cvtColor(dg,cv2.COLOR_BGR2GRAY)
        if col in('black','red'):dg=255-dg if False else dg
        d=digit(dg if col=='white' else cv2.bitwise_not(dg) if False else dg)
        out.append([x+x1,y+y1,w,h,col,d])
    return out
if __name__=='__main__':
    for p in sys.argv[1:]:print(p,json.dumps(dice(p)))
