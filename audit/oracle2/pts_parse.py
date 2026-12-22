#!/usr/bin/env python3
# Oráculo 2 · ajustes de puntos: lee con COORDENADAS la tabla del PDF ErrataReference (12.01.2026, págs. 2-7).
import pymupdf,json,sys,re
d=pymupdf.open(sys.argv[1]);out=[];sect=None;last_header=None
for pi in range(1,8):
    pg=d[pi];words=pg.get_text('words')
    # frontera inferior: «CARD ERRATA» (pág. 8 índice 7) → cortar
    ycut=1e9
    for x0,y0,x1,y1,t,*_ in words:
        if t in('CARD',) and any(w[4].startswith('ERR') and abs(w[1]-y0)<3 for w in words):ycut=min(ycut,y0)
    names=[];nums=[]
    byy={}
    for x0,y0,x1,y1,t,*_ in words:
        if y0>=ycut or y0<130 and pi==1:continue
        byy.setdefault(round(y0/3),[]).append((x0,y0,t))
    for k in sorted(byy):
        ws=sorted(byy[k]);y=sum(w[1] for w in ws)/len(ws)
        txt=' '.join(w[2] for w in ws if w[0]<340)
        ns=[(w[0],w[2]) for w in ws if w[0]>=340 and re.fullmatch(r'\d+',w[2])]
        if re.fullmatch(r'(OLD NEW ?)+|errata reference|\d',txt) or 'Permission granted' in txt or 'errata reference' in txt.lower():continue
        if txt and re.fullmatch(r'[A-Z][A-Z ().&]+',txt) and len(txt)>5 and not ns and ws[0][0]>150:sect=txt;continue
        if txt:names.append([y,txt])
        old=[int(n) for x,n in ns if 350<=x<405];new=[int(n) for x,n in ns if 405<=x<470]
        if old and new:nums.append([y,old[0],new[0]])
    # unir líneas de nombre contiguas (continuación) y emparejar con números por cercanía
    used=set()
    for y,o,n in nums:
        j=min(range(len(names)),key=lambda i:abs(names[i][0]-y) if i not in used else 1e9)
        used.add(j);out.append({'page':pi+1,'sect':sect,'name':names[j][1],'old':o,'new':n,'y':names[j][0]})
json.dump(out,open(sys.argv[2],'w'),indent=1,ensure_ascii=False)
print(len(out))
