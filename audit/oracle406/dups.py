import re,glob,collections,sys
files=[f for f in sorted(glob.glob('js/*.js')) if not f.endswith('test.js') and f[3:] not in('board.js','view3d.js','hud.js','play.js','gallery3d.js','specops3d.js','uiplus.js','basefix.js','specops.js')]
st=collections.defaultdict(list)
for f in files:
    for i,l in enumerate(open(f,encoding='utf8').read().split('\n'),1):
        for part in re.split(r';(?![^()]*\))',l):
            p=part.strip()
            if len(p)>=70 and not p.startswith('//') and '=>' not in p[:6]:
                st[re.sub(r'\s+','',p)].append((f[3:],i))
n=0
for k,v in sorted(st.items(),key=lambda x:-len(x[1])):
    if len(v)>=2 and len({a for a,b in v})>=1 and len(set(v))>=2:
        n+=1
        if n<=40: print(len(v),k[:140],v[:4])
print('total grupos',n)
