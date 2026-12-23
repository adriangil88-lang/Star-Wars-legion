# OCR de las imágenes de cartas de batalla (img/bN.webp) -> cards_ocr.json (fuente independiente del texto de data.json)
import json,subprocess,os,sys
from PIL import Image
R=os.path.join(os.path.dirname(__file__),'../..');out={}
for i in range(43):
    p=f'{R}/img/b{i}.webp'
    if not os.path.exists(p):continue
    im=Image.open(p).convert('L');w,h=im.size;im=im.resize((w*2,h*2))
    t='/tmp/b_ocr.png';im.save(t)
    r=subprocess.run(['tesseract',t,'-','--psm','6','-l','eng'],capture_output=True,text=True).stdout
    out[i]=r
json.dump(out,open(os.path.dirname(__file__)+'/cards_ocr.json','w'),ensure_ascii=False)
print(len(out))
