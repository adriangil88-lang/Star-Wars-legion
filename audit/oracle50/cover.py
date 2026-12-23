import json,re
D=json.load(open('/home/claude/star-wars-legion/data/data.json'))
O={**json.load(open('cards_ocr_0.json')),**json.load(open('cards_ocr_1.json'))}
W=lambda t:set(re.findall(r'[a-z]{4,}',t.lower()))
items=[(k,x) for k in('upgrades','commands') for x in D[k]]
out={}
for k,v in O.items():
    ow=W(v['t'])
    if len(ow)<8: continue
    b=None
    for t,x in items:
        tw=W(x.get('txt') or '')
        if len(tw)<4: continue
        inter=len(tw&ow);rec=inter/len(tw);prec=inter/len(ow)
        if not b or rec+prec>b[0]:b=(rec+prec,rec,prec,t,x['i'],x['name'])
    out[k]=b
json.dump(out,open('cover.json','w'))
