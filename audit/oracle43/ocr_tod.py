# OCR de las páginas de cartas de Tours of Duty (img/tod_pNN.webp, tod_pcN.webp) -> tod_ocr.json
# Las páginas de misión de giro (Turning Point) y de arco llevan la mitad inferior girada 90°: se hace OCR de la mitad superior,
# de la inferior girada a la derecha y de la página completa.
import json,subprocess,os,glob
from PIL import Image
R=os.path.join(os.path.dirname(__file__),'../..');out={}
def ocr(im,psm='3'):
    im.save('/tmp/tod.png')
    return subprocess.run(['tesseract','/tmp/tod.png','-','--psm',psm,'-l','eng'],capture_output=True,text=True).stdout
for f in sorted(glob.glob(R+'/img/tod_p*.webp')):
    k=os.path.basename(f)[5:-5]
    im=Image.open(f).convert('L');w,h=im.size
    if w<1800:im=im.resize((w*2,h*2));w,h=im.size
    out[k]=ocr(im)
    out[k+'_top']=ocr(im.crop((0,0,w,int(h*0.53))))
    out[k+'_bot']=ocr(im.crop((0,int(h*0.5),w,h)).rotate(-90,expand=True))
json.dump(out,open(os.path.dirname(__file__)+'/tod_ocr.json','w'),ensure_ascii=False)
print(len(out))
