import pymupdf,glob,json,re,sys
d=pymupdf.open(glob.glob('/mnt/user-data/uploads/*DOC61_SWQ_Rulebook.pdf')[0])
out={};icons={}
for i in range(len(d)):
    bl=[];c={};seen=set()
    for b in d[i].get_text('dict')['blocks']:
        txt=[]
        for l in b.get('lines',[]):
            for sp in l['spans']:
                if sp['font']=='SWQLegionIconsRegular':
                    key=tuple(round(x) for x in sp['bbox'])
                    for ch in sp['text']:
                        if not ch.isspace() and key not in seen:c[ch]=c.get(ch,0)+1
                    seen.add(key);txt.append(' ')
                else:txt.append(sp['text'])
            txt.append(' ')
        bl.append(re.sub(r'\s+',' ',''.join(txt)).strip())
    out[str(i+1)]=bl;icons[str(i+1)]=c
out['icons']=icons
json.dump(out,open(sys.argv[1] if len(sys.argv)>1 else 'rules_pdf.json','w'),ensure_ascii=False)
