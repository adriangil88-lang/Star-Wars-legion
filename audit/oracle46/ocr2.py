import json,subprocess,os,glob,numpy as np
from PIL import Image
R='/home/claude/star-wars-legion/';out={}
def tess(im,psm,extra=()):
    im.save('/tmp/o46.png');return subprocess.run(['tesseract','/tmp/o46.png','-','--psm',str(psm),*extra],capture_output=True,text=True).stdout
for f in sorted(glob.glob(R+'img/dev[0-9]*.webp')+glob.glob(R+'img/devc_*.webp')):
    k=os.path.basename(f)[:-5];im=Image.open(f).convert('L');w,h=im.size
    big=im.resize((w*3,h*3),Image.LANCZOS) if w<1800 else im
    full=tess(big,3);wp=tess(im.crop((0,int(.62*h),w,int(.97*h))).resize((w*3,int(.35*h)*3),Image.LANCZOS),6)
    pc=im.crop((int(.7*w),0,w,int(.1*h)));pc=pc.resize((pc.width*4,pc.height*4),Image.LANCZOS);a=np.array(pc);pc=Image.fromarray(np.where(a>170,0,255).astype('uint8'))
    pts=tess(pc,7,('-c','tessedit_char_whitelist=0123456789')).strip()
    out[k]={'size':[w,h],'txt':full+'\n'+wp,'pts':pts}
json.dump(out,open(R+'audit/oracle46/dev2_ocr.json','w'))
print({k:v['pts'] for k,v in out.items()})
