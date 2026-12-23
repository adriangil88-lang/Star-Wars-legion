import json,subprocess,os
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
P='/home/claude/star-wars-legion/'
D=json.load(open(P+'data/data.json'))
def job(u):
    t='/tmp/h57_%d.png'%u['id'];im=Image.open(P+u['img']).convert('L');w,h=im.size
    if w<h:im=im.rotate(90,expand=True);w,h=im.size
    outs=[]
    for k,(x1,y1,x0f,y1f,inv,psm) in enumerate([(0,0,0.62,0.14,0,6),(0.10,0,0.62,0.075,0,7),(0.10,0.02,0.62,0.115,0,6),(0.10,0,0.62,0.115,1,6),(0.10,0.04,0.62,0.115,0,7)]):
        c=im.crop((int(w*x1),int(h*y1),int(w*x0f),int(h*y1f)));c=c.resize((c.size[0]*4,c.size[1]*4),Image.LANCZOS)
        if inv:
            from PIL import ImageOps;c=ImageOps.invert(c)
        c.save(t)
        outs.append(subprocess.run(['tesseract',t,'-','--psm',str(psm)],capture_output=True,text=True).stdout)
    os.remove(t);return u['id'],'\n'.join(outs)
out={}
with ThreadPoolExecutor(2) as ex:
    for i,s in ex.map(job,D['units']):out[str(i)]=s
json.dump(out,open('unit_head57.json','w'));print(len(out))
