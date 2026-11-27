import json,os
from PIL import Image
R='/home/claude/x/'
def jl(f): return [json.loads(l) for l in open(R+f)]
U=json.load(open(R+'units_index.json'));S={s['i']:s for s in jl('unit_stats_final.jsonl')}
def img(kind,i,f):
    if not f: return None
    out=f'img/{kind}{i}.webp';p=R+'app/'+out
    if not os.path.exists(p):
        try:
            im=Image.open(R+f).convert('RGB');im.save(p,'WEBP',quality=72,method=4)
        except Exception as e: print('img fail',kind,i,e);return None
    return out
CJ=json.load(open(R+'cards.json'))['units']
AS=json.load(open(R+'atk_surge.json'))
units=[]
for i,u in enumerate(U):
    s=S[i]
    if 'dup_of' in s: s={**S[s['dup_of']],'i':i,'dup_of':s['dup_of']}
    d={k:v for k,v in u.items() if k!='file'}
    cu=CJ.get(u['faction'],{}).get(u['key'],{})
    d.update(atk_surge=AS.get(str(i)),nmini=len(cu.get('minis',[])) or 1,cmds=[c['name'] for c in cu.get('commands',[])],id=i,img=img('u',i,u.get('file')),w=s.get('w'),courage=s.get('c'),res=s.get('res'),defense=s.get('def'),surge_def=s.get('surge_def'),kw=s.get('kw',[]),weapons=s.get('wp',[]),note=s.get('note'),dup_of=s.get('dup_of'))
    units.append(d)
ups=[];
for u in jl('upgrades.jsonl'): u['img']=img('g',u['i'],u.pop('file',None)); ups.append(u)
cmds=[]
for c in jl('commands.jsonl'): c['img']=img('c',c['i'],c.pop('file',None)); cmds.append(c)
bat=[]
for b in jl('battle_cards.jsonl'): b['img']=img('b',b['i'],b.pop('file',None)); bat.append(b)
RET={'A-180 Pistol Config','A-180 Rifle Config','A-300 Rifle Gunner','A-300 Short Range Config','A-300 Long Range Config','Bistan','Pao',"Iden's DLT-20A Rifle","Iden's TL-50 Repeater",'Integrated Comms Antenna','Reckless Driver','Esteemed Leader','Refurbished "Gonk" Droid','Aggressive Tactics','Battle Meditation','Comms Relay','Rebel Officer'}
for u in ups: u['retired']=u['name'] in RET
for c in cmds: c['retired']=c['name'] in {'YHWARGGHHHHHHHHHH!','Grroooogrrraaaawrrrrrrrrmph'}
data=dict(units=units,upgrades=ups,commands=cmds,battle=bat,battleforces=json.load(open(R+'battleforces.json')),tours=json.load(open(R+'tours_spec.json')),maps=json.load(open(R+'maps/maps_all.json')))
json.dump(data,open(R+'app/data/data.json','w'),ensure_ascii=False,separators=(',',':'))
print({k:len(v) for k,v in data.items() if isinstance(v,list)}, os.path.getsize(R+'app/data/data.json'))
