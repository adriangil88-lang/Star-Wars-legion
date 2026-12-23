import json,subprocess,os,glob
from PIL import Image
R='/home/claude/star-wars-legion/';out={}
for f in sorted(glob.glob(R+'img/dev_*.webp')):
    k=os.path.basename(f)[4:-5];im=Image.open(f).convert('L');w,h=im.size
    if w<1800:im=im.resize((w*3,h*3),Image.LANCZOS)
    im.save('/tmp/dv.png');r=subprocess.run(['tesseract','/tmp/dv.png','-','--psm','3'],capture_output=True,text=True).stdout
    im2=Image.open(f).convert('L');W2,H2=im2.size;c=im2.crop((0,int(.68*H2),W2,int(.95*H2)));c=c.resize((c.width*3,c.height*3),Image.LANCZOS);c.save('/tmp/dv2.png')
    r2=subprocess.run(['tesseract','/tmp/dv2.png','-','--psm','6'],capture_output=True,text=True).stdout
    pc=im2.crop((int(.7*W2),0,W2,int(.1*H2)));pc=pc.resize((pc.width*4,pc.height*4),Image.LANCZOS);import numpy as np
    a=np.array(pc);pc=Image.fromarray(np.where(a>170,0,255).astype('uint8'));pc.save('/tmp/dv3.png')
    r3=subprocess.run(['tesseract','/tmp/dv3.png','-','--psm','7','-c','tessedit_char_whitelist=0123456789'],capture_output=True,text=True).stdout.strip()
    out[k]={'size':[w,h],'txt':r+'\n'+r2,'pts':r3}
json.dump(out,open(R+'audit/oracle45/dev_ocr.json','w'))
print({k:v['size'] for k,v in out.items()})
