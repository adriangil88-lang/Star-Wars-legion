import fitz,json,sys
d=fitz.open(sys.argv[1]);rows=[]
for pi in range(1,7):
    sec=''
    items=[]
    for b in d[pi].get_text('dict')['blocks']:
        for l in b.get('lines',[]):
            t=''.join(s['text'] for s in l['spans']).strip()
            if t: items.append((round(l['bbox'][1]),round(l['bbox'][0]),t))
    ys=sorted(set(y for y,x,t in items))
    # agrupa líneas por y (±3)
    groups=[]
    for y,x,t in sorted(items):
        if groups and abs(groups[-1][0]-y)<=3: groups[-1][1].append((x,t))
        else: groups.append([y,[(x,t)]])
    for y,g in groups:
        g.sort()
        if len(g)==1 and g[0][1].isupper() and len(g[0][1])>8 and g[0][0]>=140: sec=g[0][1]; continue
        names=[t for x,t in g if 85<=x<=130 and not t.isdigit()]
        nums=[(x,int(t)) for x,t in g if t.isdigit() and x>=330]
        if names and len(nums)>=2: rows.append({'page':pi+1,'sec':sec,'name':names[0],'nums':[n for x,n in nums],'xs':[x for x,n in nums]})
json.dump(rows,sys.stdout)
