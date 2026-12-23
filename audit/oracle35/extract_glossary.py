# Extrae el Glosario de palabras clave del reglamento (PDF) bloque a bloque (respeta columnas). Salida: glossary_rulebook.json {ENCABEZADO: texto}
import pymupdf,glob,json,re,sys
f=sys.argv[1] if len(sys.argv)>1 else glob.glob('/mnt/user-data/uploads/*DOC61_SWQ_Rulebook.pdf')[0]
d=pymupdf.open(f)
lig=lambda s:s.replace('ﬁ','fi').replace('ﬂ','fl').replace('ﬀ','ff').replace('ﬃ','ffi').replace('ﬄ','ffl')
start=next(i for i,p in enumerate(d) if re.search(r'^ARMOR X',p.get_text(),re.M) and i>40)
# el glosario empieza en la página anterior a la de ARMOR X si contiene «KEYWORD GLOSSARY»
for i in range(start-3,start+1):
    if 'KEYWORD GLOSSARY' in d[i].get_text().upper():start=i;break
ent={};cur=None;order=[]
HEAD=re.compile(r"^[A-Z0-9][A-Z0-9'’ :/\-,\.]{1,70}$")
for pi in range(start,len(d)):
    p=d[pi];bl=[b for b in p.get_text('blocks') if b[6]==0]
    # columnas: izquierda (x<300) y derecha, de arriba abajo
    bl.sort(key=lambda b:(0 if b[0]<297 else 1,b[1]))
    txt=p.get_text()
    if re.search(r'APPENDIX|CHANGE LOG|ERRATA',txt) and pi>start+3 and not re.search(r'KEYWORD GLOSSARY',txt.upper()) and 'ARMOR' not in txt: 
        pass
    for b in bl:
        t=lig(b[4]).strip()
        if not t or re.fullmatch(r'\d+',t) or t.replace('\n',' ')=='LEGION RULEBOOK' or t in('KEYWORD GLOSSARY','KE Y WORD GLOSSARY','UNIT KEYWORDS','WEAPON KEYWORDS','LEGION\nRULEBOOK'):continue
        one=re.sub(r'\s+',' ',t)
        if HEAD.match(one) and len(one)<70 and one==one.upper():
            # encabezado (puede continuar en el bloque siguiente si termina en '/' o ':'): se fusiona después
            if cur and cur[1]==pi and not ent[cur[0]] and (cur[0].endswith('/') or cur[0].endswith(':') or cur[0].endswith('ARE') ):
                ent.pop(cur[0]);cur=(cur[0]+' '+one,pi);ent[cur[0]]=''
            else:
                cur=(one,pi);ent[one]='';order.append(one)
        elif cur:
            ent[cur[0]]=(ent[cur[0]]+' '+re.sub(r'\s+',' ',t)).strip()
out={k:v for k,v in ent.items() if v}
json.dump(out,open(__file__.replace('extract_glossary.py','glossary_rulebook.json'),'w'),ensure_ascii=False,indent=0)
print(len(out),'entradas desde la página',start+1)
