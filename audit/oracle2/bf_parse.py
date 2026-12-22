#!/usr/bin/env python3
# Oráculo 2 · Fuerzas de Batalla: lee DIRECTAMENTE el texto del PDF oficial DOC61_BattleForces (12.01.2026)
# y lo compara con data.battleforces. No usa código del motor.
import re,sys,json
txt=open(sys.argv[1]).read()
txt=txt.replace('\ufb03','ffi').replace('\ufb01','fi').replace('\ufb00','ff').replace('\ufb02','fl')
txt=re.sub(r'[ \t]+',' ',txt)
# Identidad página→fuerza (leída a mano del PDF; el título impreso sale desordenado al extraer texto).
PAGE={1:'212',2:'a224',3:'501',4:'blizzard',5:'brighttree',7:'custclone',8:'echo',9:'expdroids',10:'remnant',11:'irreg',13:'mando',14:'ohnaka',15:'rrf',16:'sepinv',17:'shadow',18:'stormbn',19:'tempest',20:'wookiee'}
pgs=txt.split('\f')
secs=[]
for n,idn in PAGE.items():
    pg=pgs[n]
    if idn=='mando':pg=pgs[12]+'\n'+pgs[13]
    if idn=='custclone':pg=pgs[6]+'\n'+pgs[7]
    secs.append((idn,pg))
RK={'Commander':'cmd','Operative':'op','Corps':'corps','Special Forces':'sf','Support':'sup','Heavy':'hv','Flier':'fl'}
def ranks(block):
    out={}
    b=re.sub(r'\n(?=[a-z])',' ',block.replace('units \n','units\n'))
    b=re.sub(r'\n(?!(Commander|Operative|Corps|Special|Support|Heavy|Flier|Recon))',' ',b)
    for ln in b.split('\n'):
        m=re.match(r'(Commander/Operative|Commander|Operative|Corps|Special Forces|Support|Heavy|Flier): (.*)',ln.strip())
        if not m:continue
        k,t=m.groups()
        n=re.search(r'(\d+)[–-](\d+)',t)
        if n:lo,hi=int(n.group(1)),int(n.group(2))
        else:
            n=re.search(r'up to (\d+)',t)
            if n:lo,hi=0,int(n.group(1))
            else:
                n=re.search(r'include (\d+)',t)
                lo,hi=(int(n.group(1)),int(n.group(1))) if n else (None,None)
        if 'up to 1–2' in t:lo,hi=1,2
        if k=='Commander/Operative':
            out['cmdop']=[lo,hi]
        else: out[RK[k]]=[lo,hi]
    return out
res={}
for title,s in secs:
    s=s.replace('\n \n','\n')
    a=s.find('Allowed Units');u=s.find('Unique Upgrades Allowed');r=s.find('Rank Requirements')
    rr=s.find('Recon Rank')
    if a<0:continue
    allowed=re.sub(r'\n(?!(Commander|Operative|Corps|Special Forces|Support|Heavy|Flier):)',' ',s[a+len('Allowed Units'):u])
    units={}
    for ln in allowed.strip().split('\n'):
        m=re.match(r'(Commander|Operative|Corps|Special Forces|Support|Heavy|Flier): (.*)',ln.strip())
        if m:units[RK[m.group(1)]]=[x.strip() for x in re.split(r',\s*(?![^()]*\))',m.group(2)) if x.strip()]
    ue=[x for x in (s.find('ARMY BUILDING (CONT)',u),s.find('SUGGESTED',u),s.find('Rank Requirements',u)) if x>0]
    upg=re.sub(r'\s+',' ',s[u+len('Unique Upgrades Allowed:'):min(ue)]).strip()
    res[title]={'units':units,'upg':[x.strip() for x in re.split(r',\s*',upg) if x.strip()],
      'std':ranks(s[r:rr]),'recon':ranks(s[rr:])}
json.dump(res,open(sys.argv[2],'w'),indent=1,ensure_ascii=False)
print(len(res),'fuerzas:',list(res))
