import json,re,os
P='/home/claude/star-wars-legion/'
D=json.load(open(os.environ.get('DATA',P+'data/data.json')));O=json.load(open('../oracle50/cards_ocr50.json'))
W=lambda t:set(re.findall(r'[a-z]{3,}',t.lower()))
N=lambda s:re.sub(r'[^a-z0-9]','',s.lower())
def sents(t):
    t=re.sub(r'\s+',' ',t);return [s.strip() for s in re.split(r'(?<=[.!?])\s+',t) if len(s.split())>=7]
res=[]
for kind in ('upgrades','commands'):
  for u in D[kind]:
    if u.get('retired'):continue
    xw=W(u.get('txt') or '');nm=N(u['name'])
    if len(nm)<6 or len(xw)<6:continue
    cand=[k for k,t in O.items() if not re.search('©|LFL',t) and nm in N(t) and len(xw&W(t))/len(xw)>=0.6]
    if not cand:continue
    k=max(cand,key=lambda k:len(xw&W(O[k])))
    pw=W(O[k])
    bad=[s for s in sents(u['txt']) if len(W(s)&pw)/max(1,len(W(s)))<0.8]
    xs=u['txt']
    extra=[s for s in sents(O[k]) if len(W(s))>=6 and len(W(s)&xw)/len(W(s))<0.75 and 'Choose' not in s]
    if bad or extra:res.append((kind[0],u['i'],u['name'],k.replace('DOC61_',''),bad[:2],extra[:2]))
print(len(res))
for r in res:print(r)
