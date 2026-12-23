import json,subprocess,os,uuid
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
P='/home/claude/star-wars-legion/'
D=json.load(open(P+'data/data.json'))
jobs=[(x['i'],x['img']) for x in D['commands'] if not x.get('retired') and x.get('img')]
def run(t,psm):return subprocess.run(['tesseract',t,'-','--psm',str(psm)],capture_output=True,text=True).stdout
def job(j):
    i,p=j;t='/tmp/o60_'+uuid.uuid4().hex+'.png'
    im=Image.open(P+p).convert('L');w,h=im.size
    if w>h:im=im.rotate(90,expand=True);w,h=im.size
    im=im.resize((1100,int(1100*h/w)));im.save(t)
    o=run(t,6)+'\n'+run(t,11);os.remove(t);return i,p,o
with ThreadPoolExecutor(2) as ex:out=list(ex.map(job,jobs))
json.dump(out,open('ocr60.json','w'));print(len(out))
