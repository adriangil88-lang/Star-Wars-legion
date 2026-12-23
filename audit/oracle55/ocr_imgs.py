import json,os,subprocess,sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
P='/home/claude/star-wars-legion/'
D=json.load(open(P+'data/data.json'));r=json.load(open('../oracle53/cards_ocr_dummy.json')) if False else None
C=json.load(open('/tmp/corr53_out_now.json'))
out={}
def job(i):
    x=[u for u in D['upgrades'] if u['i']==int(i)][0]
    res={}
    for f in ('img','imgEn'):
        p=x.get(f)
        if not p:continue
        t='/tmp/o55_%s_%s.png'%(i,f);Image.open(P+p).convert('L').resize((1090,1558)).save(t)
        res[p]=subprocess.run(['tesseract',t,'-','--psm','6'],capture_output=True,text=True).stdout
        os.remove(t)
    return i,res
with ThreadPoolExecutor(2) as ex:
    for i,res in ex.map(job,[k for k,v in C.items() if v.get('pdf')]):out[i]=res
json.dump(out,open('img_ocr55.json','w'))
print(len(out))
