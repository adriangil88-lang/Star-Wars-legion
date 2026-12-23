import json,numpy as np,sys
from PIL import Image
D=json.load(open('data/data.json'))
def sm(i):
    w,h=i.size
    return np.array(i.convert('L').resize((130,91) if w>h else (91,130))).astype(float)
CARDS={'err_10_53':('Sabine Wren','Explosive Artist'),'err_10_55':('General Grievous','Wheel Bike Warlord'),'err_10_57':('Han & Chewie','Notorious Scoundrels'),
'err_11_68':('Mandalorian Super Commandos',None),'err_11_70':('Gar Saxon','Militant Commander'),'err_19_124':('Rebel Commandos','Strike Team'),'err_20_130':('Scout Troopers','Strike Team'),
'err_21_136':('Arc Troopers','Strike Team'),'err_22_142':('BX-Series Droid Commandos','Strike Team'),'err_23_148':('Droidekas',None),'err_23_150':('Aqua Droids',None),
'err_24_159':('Axe Woves','Cunning Warrior'),'err_24_161':('Din Djarin','The Mandalorian'),'err_30_215':('Wookiee Chieftain','Clan Leader'),'err_30_217':('Raddaugh Gnasp Fluttercraft','Attack Craft'),
'err_9_284':('STAP Riders',None),'err_9_38':('Boba Fett','Infamous Bounty Hunter'),'err_9_40':('Boba Fett','Daimyo of Mos Espa'),'err_9_42':('DF-90 Mortar Trooper',None),
'err_29_194':('IG-11','Nurse and Protect'),'err_29_196':('IG-88',None),'err_29_198':('Bossk',None),'err_29_200':('Cad Bane',None)}
import glob
out={}
for k,(n,t) in CARDS.items():
    f=glob.glob(f'/tmp/o47/{k}.png')[0];a=Image.open(f).convert('RGB').rotate(270,expand=True);sa=sm(a)
    for u in D['units']:
        if u['name']!=n or (t and (u.get('title') or '')!=t) or not u.get('img'):continue
        if u.get('retired'):continue
        b=Image.open(u['img']);c=float(np.corrcoef(sa.ravel(),sm(b).ravel())[0,1])
        out[f"{k}:{u['id']}"]=round(c,4)
        if c<0.995 and '--fix' in sys.argv:
            a.save(u['img'],quality=92);print('REEMPLAZADA',u['id'],u['name'],u['img'],round(c,4))
json.dump(out,open('audit/oracle48/errata_unit_corr2.json','w'),indent=1)
for k,v in out.items():
    if v<0.995:print(k,v)
