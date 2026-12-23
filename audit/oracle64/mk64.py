import pickle,cv2,numpy as np,json
F=pickle.load(open('cube64.pkl','rb'))
def comps(sl):
    _,m=cv2.threshold(sl,0,255,cv2.THRESH_BINARY+cv2.THRESH_OTSU)
    n,lab,st,c=cv2.connectedComponentsWithStats(m)
    cs=sorted([i for i in range(1,n) if st[i][4]>60 and st[i][3]>14 and st[i][2]<60],key=lambda i:st[i][0])
    return lab,st,cs
def nc(sl):return len(comps(sl)[2])
def hole(sl):
    lab,st,cs=comps(sl)
    if len(cs)<3:return None
    x,y,w,h,a=st[cs[-1]];g=(lab[y:y+h,x:x+w]==cs[-1]).astype(np.float32)
    c=g[int(.35*h):int(.65*h),int(.35*w):int(.65*w)];return round(float(c.mean()),2)
out={}
for p,v in F.items():
    out[p]=None if not v else {'d':round(float(v['d']),3),'L':nc(v['L']),'R':nc(v['R']),'hl':hole(v['L']),'hr':hole(v['R'])}
json.dump(out,open('reads64.json','w'));print(len(out))
