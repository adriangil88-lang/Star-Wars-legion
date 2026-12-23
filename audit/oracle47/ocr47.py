import json,subprocess,sys,os
from PIL import Image
R='/home/claude/star-wars-legion/img/'
IDS=[10,66,80,100,106,177,190,222,229,237,238,239,240,241]
import pymupdf,io,numpy as np
def sm(i):return np.array(i.convert('L').resize((130,91))).astype(float)
PDF='/mnt/user-data/uploads/7f9b034f-DOC61_MercenaryCards.pdf'
SIG='pdfsig.json'
if os.path.exists(PDF):
    d=pymupdf.open(PDF);sigs=[]
    for im in d[0].get_images(full=True):
        pix=pymupdf.Pixmap(d,im[0])
        if pix.n>=4:pix=pymupdf.Pixmap(pymupdf.csRGB,pix)
        e=Image.open(io.BytesIO(pix.tobytes('png'))).convert('RGB').rotate(-90,expand=True);sigs.append(sm(e).tolist())
    json.dump(sigs,open(SIG,'w'))
sigs=[np.array(x) for x in json.load(open(SIG))]
out={}
def ocr(im,psm):
    im.save('/tmp/o47/t.png');return subprocess.run(['tesseract','/tmp/o47/t.png','-','--psm',str(psm)],capture_output=True,text=True).stdout
for i in IDS:
    im=Image.open(R+f'u{i}.webp').convert('L');w,h=im.size
    big=im.resize((w*2,h*2),Image.LANCZOS)
    a=sm(Image.open(R+f'u{i}.webp'));cs=[float(np.corrcoef(a.ravel(),x.ravel())[0,1]) for x in sigs]
    out[str(i)]={'corr':max(cs),'size':[w,h],'p3':ocr(big,3),'p6':ocr(big,6),'p11':ocr(big,11)}
    # esquina superior derecha: puntos
    c=im.crop((int(w*0.8),0,w,int(h*0.2))).resize((int(w*0.2*3),int(h*0.2*3)),Image.LANCZOS)
    c.save('/tmp/o47/t.png')
    out[str(i)]['pts']=subprocess.run(['tesseract','/tmp/o47/t.png','-','--psm','7','-c','tessedit_char_whitelist=0123456789'],capture_output=True,text=True).stdout.strip()
json.dump(out,open('units_ocr.json','w'),indent=1)
for k,v in out.items(): print(k,v['size'],v['pts'],'|',v['p3'][:150].replace('\n',' / '))
