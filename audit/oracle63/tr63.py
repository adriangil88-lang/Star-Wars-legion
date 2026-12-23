import cv2,numpy as np,json,pickle,sys,subprocess,uuid,os
sys.path.insert(0,'../oracle62');import stats62 as s
from concurrent.futures import ThreadPoolExecutor
D=json.load(open(s.P+'data/data.json'))
paths=sorted({u['img'] for u in D['units'] if u.get('img')})
def tess(g,psm):
    t='/tmp/t63_'+uuid.uuid4().hex+'.png';cv2.imwrite(t,g)
    o=subprocess.run(['tesseract',t,'-','--psm',str(psm),'-c','tessedit_char_whitelist=0123456789'],capture_output=True,text=True).stdout.strip();os.remove(t);return o
def one(p):
    im=s.img(p);H,W=im.shape[:2];g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY)
    c=g[:int(.105*H),int(.885*W):int(.998*W)]
    m=(c>190).astype(np.uint8)*255
    n,lab,st,cen=cv2.connectedComponentsWithStats(m)
    comps=sorted([i for i in range(1,n) if st[i][4]>25 and st[i][3]>0.25*c.shape[0]],key=lambda i:st[i][0])
    r={'n':len(comps)}
    if len(comps)>=2:
        ic=comps[0];dg=comps[-1]
        x,y,w,h,a=st[ic];r['icon']=cv2.resize((lab[y:y+h,x:x+w]==ic).astype(np.uint8)*255,(32,32),interpolation=cv2.INTER_AREA)
        x,y,w,h,a=st[dg];dm=(lab[y:y+h,x:x+w]==dg).astype(np.uint8)*255;dm=cv2.copyMakeBorder(dm,8,8,8,8,cv2.BORDER_CONSTANT,value=0)
        dm=cv2.resize(255-dm,None,fx=4,fy=4,interpolation=cv2.INTER_CUBIC);r['ocr']=[tess(dm,10),tess(dm,8)]
        r['digit']=cv2.resize((lab[y:y+h,x:x+w]==dg).astype(np.uint8)*255,(24,36),interpolation=cv2.INTER_AREA)
    return r
with ThreadPoolExecutor(2) as ex:R=dict(zip(paths,ex.map(one,paths)))
pickle.dump(R,open('tr63.pkl','wb'))
print(sum(1 for r in R.values() if 'icon' in r),len(R))
