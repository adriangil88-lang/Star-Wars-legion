import json,subprocess,os,uuid
from concurrent.futures import ThreadPoolExecutor
from PIL import Image,ImageOps
P='/home/claude/star-wars-legion/'
OC=json.load(open('ocr61.json'))
def run(t,psm):return subprocess.run(['tesseract',t,'-','--psm',str(psm)],capture_output=True,text=True).stdout
def job(r):
    p=r[0];t='/tmp/o61b_'+uuid.uuid4().hex+'.png'
    b=Image.open(P+p).convert('L')
    if b.size[1]>b.size[0]:b=b.rotate(90,expand=True)
    W,H=b.size;o=''
    for box,sc,psm in (((0,0,int(W*.62),int(H*.13)),3,6),((0,int(H*.1),int(W*.62),int(H*.55)),2,6),((0,int(H*.1),int(W*.62),int(H*.55)),2,4)):
        c=b.crop(box);c=c.resize((c.size[0]*sc,c.size[1]*sc))
        c.save(t);o+='\n'+run(t,psm)
        ImageOps.autocontrast(c,cutoff=2).point(lambda q:255 if q>150 else 0).save(t);o+='\n'+run(t,psm)
        ImageOps.invert(c).save(t);o+='\n'+run(t,psm)
    os.remove(t);return [p,r[1]+'\n'+o]
with ThreadPoolExecutor(2) as ex:out=list(ex.map(job,OC))
json.dump(out,open('ocr61.json','w'));print(len(out))
