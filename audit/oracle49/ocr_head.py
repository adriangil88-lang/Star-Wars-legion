import json,subprocess
from PIL import Image
r=json.load(open('scan.json'));out={}
for x in r:
    if x['best'][0]>=0.8:continue
    n=f"{x['pdf']}_{x['page']}_{x['xref']}"
    im=Image.open(f'/tmp/o49/{n}.png').convert('L');w,h=im.size
    c=im.crop((0,0,w,int(h*0.17))).resize((w*2,int(h*0.17)*2),Image.LANCZOS);c.save('/tmp/o49/h.png')
    t=subprocess.run(['tesseract','/tmp/o49/h.png','-','--psm','6'],capture_output=True,text=True).stdout
    p=im.crop((int(w*0.82),0,w,int(h*0.17))).resize((int(w*0.18)*3,int(h*0.17)*3),Image.LANCZOS);p.save('/tmp/o49/p.png')
    pt=subprocess.run(['tesseract','/tmp/o49/p.png','-','--psm','7','-c','tessedit_char_whitelist=0123456789'],capture_output=True,text=True).stdout.strip()
    out[n]={'head':t,'pts':pt}
json.dump(out,open('head_ocr.json','w'),indent=1);print(len(out))
