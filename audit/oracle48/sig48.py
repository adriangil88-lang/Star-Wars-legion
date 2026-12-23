import pymupdf,io,json,glob,os,numpy as np
from PIL import Image
S=(104,104)
def sg(im):
    w,h=im.size
    return np.array(im.convert('L').resize((130,91) if w>h else (91,130))).astype(float)
proj={}
for f in sorted(glob.glob('/home/claude/star-wars-legion/img/*.webp')):
    try:
        im=Image.open(f)
        if min(im.size)<500:continue
        proj[os.path.basename(f)]=sg(im)
    except Exception as e:pass
print('proyecto',len(proj))
d=pymupdf.open('/mnt/user-data/uploads/4b38fd25-DOC61_ErrataReference.pdf')
res=[];seen=set()
for pn,p in enumerate(d):
    for im in p.get_images(full=True):
        if im[0] in seen or im[2] not in (726,727,1039,1040) and im[3] not in (726,727,1039,1040):continue
        seen.add(im[0]);pix=pymupdf.Pixmap(d,im[0])
        if pix.n>=4:pix=pymupdf.Pixmap(pymupdf.csRGB,pix)
        img=Image.open(io.BytesIO(pix.tobytes('png'))).convert('RGB')
        a=sg(img);same=[(k,v) for k,v in proj.items() if v.shape==a.shape]
        best=sorted(((float(np.corrcoef(a.ravel(),v.ravel())[0,1]),k) for k,v in same),reverse=True)[:2]
        img.save(f'/tmp/o47/err_{pn}_{im[0]}.png')
        res.append({'page':pn,'xref':im[0],'size':img.size,'best':best})
json.dump(res,open('errata_match.json','w'),indent=1)
bad=[r for r in res if r['best'][0][0]<0.995]
print(len(res),'tarjetas errata;',len(bad),'sin copia exacta en el proyecto')
for r in bad:print(r['page'],r['xref'],r['best'])
