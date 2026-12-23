import pymupdf,io,glob,os,json,numpy as np,subprocess
from PIL import Image
def sm(i):return np.array(i.convert('L').resize((130,91))).astype(float)
R='/home/claude/star-wars-legion/'
proj={}
for f in glob.glob(R+'img/*.webp'):
    im=Image.open(f)
    if im.size[0]>im.size[1] and min(im.size)>=500:proj[os.path.basename(f)]=sm(im)
print('proyecto',len(proj))
PD=sorted(glob.glob('/mnt/user-data/uploads/*DOC61_*Cards.pdf'))+sorted(glob.glob('/mnt/user-data/uploads/DOC61_TOD_Cards.pdf'))
res=[];os.makedirs('/tmp/o49',exist_ok=True)
for f in PD:
    if 'Errata' in f or 'DevUpdate' in f or 'TOD' in f or 'BattleDeck' in f:continue
    d=pymupdf.open(f);seen=set();tag=os.path.basename(f)[9:-4]
    for pn,p in enumerate(d):
        for im in p.get_images(full=True):
            if im[0] in seen:continue
            seen.add(im[0])
            if not(im[2] in(726,727) and im[3] in(1039,1040)):continue
            pix=pymupdf.Pixmap(d,im[0])
            if pix.n>=4:pix=pymupdf.Pixmap(pymupdf.csRGB,pix)
            img=Image.open(io.BytesIO(pix.tobytes('png'))).convert('RGB')
            # solo las cartas de unidad: giradas 270 deben dar un apaisado con la banda superior oscura
            r=img.rotate(270,expand=True);a=sm(r)
            b=sorted(((float(np.corrcoef(a.ravel(),v.ravel())[0,1]),k) for k,v in proj.items()),reverse=True)[:1][0]
            name=f'{tag}_{pn}_{im[0]}';r.save(f'/tmp/o49/{name}.png')
            res.append({'pdf':tag,'page':pn,'xref':im[0],'best':b})
json.dump(res,open('scan.json','w'),indent=1)
good=[r for r in res if r['best'][0]>=0.995];print(len(res),'cartas;',len(good),'con copia exacta')
