# Restaura los iconos del PDF (dados, alcances, rangos, facciones, mejoras) y las versalitas en data/rules.json.
# Uso: python3 -I fix_icons.py [entrada.json] [salida.json]
import pymupdf,glob,json,re,sys,collections
RIN=sys.argv[1] if len(sys.argv)>1 else '../../data/rules.json'
ROUT=sys.argv[2] if len(sys.argv)>2 else RIN
d=pymupdf.open(glob.glob('/mnt/user-data/uploads/*DOC61_SWQ_Rulebook.pdf')[0])
R=json.load(open(RIN,encoding='utf8'))
TOK={'a':'Hit','b':'Crit','c':'Atk Surge','d':'Block','e':'Def Surge',
 '1':'Range 1','2':'Range 2','3':'Range 3','4':'Range 4','5':'Range 5','6':'Beyond Range 5','7':'Half-Range','9':'Melee',
 'h':'Free Card Action','i':'Card Action','k':'Free Card Action (exhaust)','l':'Card Action (exhaust)',
 'p':'Commander','o':'Operative','m':'Corps','n':'Special Forces','r':'Support','q':'Heavy',
 't':'Empire','s':'Rebel','v':'Separatist','u':'Republic',
 '\ue900':'Comms','\ue901':'Pilot','\ue902':'Gear','\ue903':'Hardpoint','\ue904':'Command','\ue905':'Grenades','\ue906':'Force','\ue907':'Heavy Weapon','\ue908':'Personnel','\ue909':'Training','\ue90a':'Crew','\ue90b':'Armament','\ue90c':'Generator','\ue90d':'Ordnance','\ue90e':'Programming','\ue90f':'Squad Leader','\ue910':'Courage'}
def sm(c):return chr(ord(c)-0xf700) if 0xf761<=ord(c)<=0xf77a else c
lig=lambda s:s.replace('ﬁ','fi').replace('ﬂ','fl').replace('ﬀ','ff').replace('ﬃ','ffi').replace('ﬄ','ffl')
norm=lambda s:re.sub(r'\s+','',lig(s)).lower()
stats=collections.Counter();unres=[]
for k in sorted(R['pages'],key=int):
    t=R['pages'][k]
    # 1) versalitas privadas f7xx -> letras
    t=''.join(sm(c) for c in t)
    # 2) iconos privados e9xx -> [nombre]
    t=''.join('['+TOK[c]+']' if c in TOK and ord(c)>=0xe000 else c for c in t)
    # 3) iconos con letra/dígito normal: alineación por contexto con el PDF
    stream=[]  # (char,isicon)
    for b in d[int(k)-1].get_text('dict')['blocks']:
        for l in b.get('lines',[]):
            for s in l['spans']:
                ic=s['font']=='SWQLegionIconsRegular'
                for c in s['text']:
                    if c.isspace():continue
                    for cc in lig(sm(c)):
                        stream.append((cc.lower(),ic and ord(c)<0xe000))
    # texto de la app sin espacios, ignorando ya los corchetes de iconos privados
    idx=[];flat=[]
    for i,c in enumerate(t):
        if c.isspace():continue
        flat.append(c.lower());idx.append(i)
    # los tokens [Nombre] ya insertados rompen el contexto: marcamos como un carácter comodín
    f=''.join(flat);fs=f
    pos=[];used=set()
    N=len(stream);chars=''.join(c for c,_ in stream)
    ins=[];last={}
    for j,(c,ic) in enumerate(stream):
        if not ic or c not in '0123456789abcdehiklmnopqrstuv':continue
        cand=None
        for (a,b) in ((10,8),(7,6),(5,5),(10,0),(0,10),(4,4)):
            L=chars[max(0,j-a):j] if a else '';Rr=chars[j+1:j+1+b] if b else ''
            pat=L+c+Rr
            hits=[m.start()+len(L) for m in re.finditer('(?='+re.escape(pat)+')',f)]
            hits=[h for h in hits if h not in used]
            if len(hits)==1:cand=hits[0];break
            if len(hits)>1 and (a,b)==(10,8):
                lastp=last.get(pat,-1);h2=[h for h in hits if h>lastp]
                if h2:cand=h2[0];last[pat]=cand;break
        if cand is None:
            stats['sin_resolver']+=1;unres.append((k,chars[max(0,j-12):j]+'['+c+']'+chars[j+1:j+8]));continue
        used.add(cand);ins.append(idx[cand])
    for i in sorted(ins,reverse=True):
        c=t[i];t=t[:i]+'['+TOK[c]+']'+t[i+1:]
    stats['iconos']+=len(ins)
    R['pages'][k]=t
json.dump(R,open(ROUT,'w',encoding='utf8'),ensure_ascii=False,indent=None,separators=(',',':'))
print(dict(stats))
for u in unres[:30]:print(u)
