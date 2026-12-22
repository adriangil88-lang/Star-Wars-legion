#!/usr/bin/env python3
# Oráculo 2 · Fuerzas de Batalla — compara el PDF oficial (12.01.2026) con data.battleforces. Salida: lista de discrepancias.
# Uso: python3 bf_parse.py DOC61_BattleForces.txt /tmp/bf.json && python3 bf_audit.py /tmp/bf.json
import json,re,sys
P=json.load(open(sys.argv[1]));D={b['id']:b for b in json.load(open(__file__.rsplit('/',2)[0]+'/../data/data.json'))['battleforces']}
TYPO={'te armorer':'the armorer','te darksaber':'the darksaber','viszla':'vizsla','oppress':'opress','chiefain':'chieftain','fluttercraf':'fluttercraft','c-3po':'c-3po','c-3p0':'c-3po'}
def n(x):
    x=x.lower().replace('’',"'");x=re.sub(r'\s+',' ',x)
    for a,b in TYPO.items():x=x.replace(a,b)
    return re.sub(r'[^a-z0-9]','',x)
def clean(x):
    x=re.sub(r'^\d+[-–+]?\d* ','',x.strip());x=re.sub(r' (ARMY BUILDING|If Din|Te chosen).*','',x);return x
out=[]
def rep(i,m):out.append(f'{i}: {m}')
for i,p in P.items():
    d=D[i]
    # rangos
    for mode,dk in (('std','ranks_std'),('recon','ranks_skirmish')):
        a=p[mode];b=d[dk]
        if 'cmdop' in a:
            exp=a['cmdop']
            got=b.get('cmdop')
            if got!=exp and not(i=='501' and mode=='recon'):rep(i,f'{mode} Commander+Operative PDF {exp} datos {got}')
        else:
            for k in ('cmd','op'):
                if a.get(k,[0,0])!=b.get(k,[0,0]) and not(k=='op' and a.get(k) is None):rep(i,f'{mode} {k} PDF {a.get(k)} datos {b.get(k)}')
        for k in ('corps','sf','sup','hv'):
            x=a.get(k);y=b.get(k)
            if x!=y and not(x is None and y in(None,[0,0])):rep(i,f'{mode} {k} PDF {x} datos {y}')
    # unidades permitidas (sin Flier: no hay cartas de Flier en los datos del mod)
    ue=d['units_en']
    for r in set(p['units'])|set(ue):
        if r=='fl':continue
        a=[clean(x) for x in p['units'].get(r,[])];A={n(re.sub(r'\(.*\)','',x)) for x in a}
        B={n(x['name']) for x in ue.get(r,[])}
        for x in sorted(A-B):rep(i,f'unidad {r}: «{x}» está en el PDF y no en los datos')
        for x in sorted(B-A):rep(i,f'unidad {r}: «{x}» está en los datos y no en el PDF')
    pu={n(clean(x)) for x in p['upg']};du={n(x) for x in d['unique_upgrades_en']}
    for x in sorted(pu-du):rep(i,f'mejora única «{x}» PDF y no datos')
    for x in sorted(du-pu):rep(i,f'mejora única «{x}» datos y no PDF')
print('\n'.join(out) or 'sin diferencias');print(len(out),'diferencias')
# ---- topes por unidad («0–2 Stormtroopers», «2+ …») ----
print('--- topes por unidad')
cn=[]
for i,p in P.items():
    ue=D[i]['units_en'];pdf={}
    for r,l in p['units'].items():
        if r=='fl':continue
        for x in l:
            m=re.match(r'(\d+)\s*[-–]\s*(\d+) (.*)',x.strip()) or re.match(r'(\d+)(\+) (.*)',x.strip())
            if m:pdf[n(re.sub(r'\(.*\)','',clean(m.group(3))))]=(int(m.group(1)),None if m.group(2)=='+' else int(m.group(2)))
    dat={}
    for r,l in ue.items():
        for x in l:
            if 'max' in x or 'min' in x:dat.setdefault(n(x['name']),[]).append((x.get('min',0),x.get('max')))
    for k in set(pdf)|set(dat):
        if k in pdf and k in dat and pdf[k] in dat[k]:continue
        cn.append(f'{i}: tope «{k}» PDF {pdf.get(k)} datos {dat.get(k)}')
print('\n'.join(cn) or 'sin diferencias');
