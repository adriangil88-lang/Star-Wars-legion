#!/usr/bin/env python3
"""Añade a data.json las cartas de mando personales de comandante/operativo que faltaban (tools/personal_cmds_data.py)
y copia sus imágenes oficiales a img/. Idempotente. Uso: python3 tools/add_personal_cmds.py <carpeta con imagenes/>"""
import json,os,re,sys,shutil
sys.path.insert(0,os.path.dirname(__file__))
import personal_cmds_data as P
from PIL import Image
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));os.chdir(root)
src=sys.argv[1] if len(sys.argv)>1 else '/tmp/cc67/imagenes'
D=json.load(open('data/data.json'));have={c['name'].lower() for c in D['commands']}
TAK={'Force of Will','Honor and Strength',"I Don't Believe in Chance","I Go Where I'm Needed",'No Escape',"This Party's Over",'Unity Wins Wars','Revenge Is Not the Jedi Way','You Are Beaten'}
for (name,f,pip,hp,units,req,reqU,mode,facs,txt,es,weapons,_) in P.C:
    if name.lower() in have:continue
    slug=re.sub(r'[^a-z0-9]+','_',name.lower()).strip('_')
    img='img/cmdp_%s.webp'%slug
    im=Image.open(os.path.join(src,f));im.save(img,'WEBP',quality=90,method=6)
    c={'i':len(D['commands']),'name':name,'faction':facs[0] if len(facs)<5 else 'Generic','factions':facs,'pip':pip,'units':units,'txt':txt,'req':req,'weapons':weapons,
       'note':'Carta de mando personal: imagen oficial del catálogo AMG leída a mano frase a frase (2026-12-24)'+(' | imagen renderizada por legion.takras.net (marca de agua)' if name in TAK else ''),
       'img':img,'retired':False,'official':True,'amg':True,'amgSrc':'Legion_2_0_Catalogo_e_Imagenes/'+f,'amgChk':'texto leído a mano de la imagen','txt_es':es,'reqU':reqU,'reqMode':mode}
    if hp:c['handPip']=hp
    D['commands'].append(c)
# unidad #53 (Boba Fett): su lista cmds mezclaba 3 mejoras con sus 3 cartas de mando
for u in D['units']:
    if u['id']==53 and u.get('cmds'):u['cmds']=[x for x in u['cmds'] if x not in('Whipcord Launcher','ZX Flame Projector','Z-6 Jetpack Rocket')]
open('data/data.json','w').write(json.dumps(D,indent=1,ensure_ascii=False))
print(len(D['commands']))
