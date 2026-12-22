#!/usr/bin/env python3
# Oráculo 2 · compara la tabla de puntos del PDF (pts_parse.py) con data.json: el valor NUEVO debe estar en alguna carta homónima.
import json,re,sys,os
R=json.load(open(sys.argv[1]));d=json.load(open(os.path.join(os.path.dirname(__file__),'../../data/data.json')))
n=lambda x:re.sub(r'[^a-z0-9]','',x.lower().replace('’',"'"))
ALIAS={'twinmisslepods':'twinmissilepods','asajjventressseperatistassassin':'asajjventressseparatistassassin','raditationcannonb1battledroid':'radiationcannonb1battledroid','heavylaser':'heavylaserretrofit','rebelveteranssquad':'rebelveteransquad','cloneinfantrysquad':'clonetrooperinfantrysquad','cmo93trooper':'cm093trooper','quadlaser':'ag2gquadlaser','mertalizerdarktrooper':'mertalizer','sm9fraglauncherdarktrooper':'sm9fraglauncher','xsivassaultcannondarktrooper':'xsivassaultcannon'}
cards=[]
for u in d['units']:cards.append((n(u['name']+(u.get('title') and ', '+u['title'] or '')),n(u['name']),u['points']))
for g in d['upgrades']:cards.append((n(g['name']),n(g['name']),g['points']))
bad=0
for r in R:
    k=n(re.sub(r'^(errata|reference|errata reference) ','',r['name']));k=ALIAS.get(k,k)
    c=[p for a,b,p in cards if a==k or b==k or a.startswith(k)]
    if r['new'] in c:continue
    bad+=1;print('PUNTOS',r['name'],'PDF nuevo',r['new'],'datos',sorted(set(c)) or 'sin carta')
print(len(R),'filas de la tabla;',bad,'discrepancias')
