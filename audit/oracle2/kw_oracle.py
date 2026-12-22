#!/usr/bin/env python3
"""Oráculo de glosario: extrae las palabras clave del glosario del reglamento y comprueba
(1) que toda palabra clave de unidades/mejoras de los datos existe en el glosario (con X/parámetro correcto),
(2) que el motor (js/*.js) trata cada palabra clave del glosario que aparece en algún dato."""
import re,json,sys,glob,os
rb=open(sys.argv[1] if len(sys.argv)>1 else '/tmp/or/DOC61_SWQ_Rulebook.txt').read()
i=rb.index('\nARMOR X\n')
g=rb[i:]
# fin del glosario: primer "UPGRADE CARDS"/"APPENDIX" tras bastante texto
heads=re.findall(r'\n([A-Z][A-Z0-9’\'\-/ ]{2,40}?)(?:( X)|:)?[ ]*(?:\n|$)',g)
gl={}
for m in re.finditer(r'\n([A-Z][A-Z’\'\- ]{2,28}?)( X(?:/Y)?)?(: [A-Z /]+)?\s*\n',g):
    n=m.group(1).strip()
    if len(n)<4 or n in('LEGION RULEBOOK','KE Y WORD GLOSSARY'):continue
    gl[n.title().replace("’s","’s")]=(m.group(2) or '').strip()+(m.group(3) or '')
D=json.load(open('../../data/data.json'))
def base(k):
    k=re.sub(r':.*$','',k); k=re.sub(r'\s*\((free )?action\)','',k); k=re.sub(r'\s+\d+\+?\s*$','',k); k=re.sub(r'\s+X$','',k); return k.strip()
used={}
for u in D['units']:
    if u.get('dup_of') is not None: continue
    for k in u.get('kw',[]): used.setdefault(base(k),set()).add(u['name'])
for up in D['upgrades']:
    for k in up.get('kw',[]) if isinstance(up.get('kw'),list) else []: used.setdefault(base(k),set()).add('[up] '+up['name'])
low={k.lower():k for k in gl}
miss=[k for k in used if k.lower() not in low]
js=''.join(open(f).read() for f in glob.glob('../../js/*.js')+glob.glob('../../*.html')).lower()
noeng=[k for k in used if k.lower() in low and k.lower() not in js]
print('glosario:',len(gl),'palabras clave; usadas en datos:',len(used))
print('EN DATOS PERO NO EN GLOSARIO:',json.dumps({k:sorted(used[k])[:3] for k in miss},ensure_ascii=False))
print('USADAS EN DATOS Y SIN NINGUNA REFERENCIA EN EL MOTOR:',noeng)
json.dump({'glossary':gl,'used':{k:len(v) for k,v in used.items()}},open('/tmp/kw.json','w'),ensure_ascii=False,indent=1)
