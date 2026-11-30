import sys,json,subprocess;sys.path.insert(0,'/tmp/fp')
from ext import *
from shapely.strtree import STRtree
from shapely.geometry import Polygon,box
from shapely.ops import unary_union
def split_holes(g):
    """polígono con huecos -> lista de polígonos simples (corta por el centro de cada hueco)"""
    if g.geom_type=='MultiPolygon':
        o=[]
        for h in g.geoms:o+=split_holes(h)
        return o
    if g.geom_type!='Polygon' or g.is_empty:return []
    if not g.interiors:return [g]
    hole=Polygon(g.interiors[0]);cx=(hole.bounds[0]+hole.bounds[2])/2
    b=g.bounds;L=g.intersection(box(b[0]-1,b[1]-1,cx,b[3]+1));R=g.intersection(box(cx,b[1]-1,b[2]+1,b[3]+1))
    o=[]
    for h in (L,R):o+=split_holes(h)
    return o
def clean(g):
    g=make_valid(g)
    polys=[]
    for p in (g.geoms if hasattr(g,'geoms') else [g]):
        if p.geom_type!='Polygon':continue
        ints=[i for i in p.interiors if Polygon(i).area>=0.1]
        polys.append(Polygon(p.exterior,ints))
    return polys
mapid=sys.argv[1]
js=subprocess.check_output(['node','-e',"console.log(JSON.stringify(require('/home/claude/x/app/js/maps.js').MAPS['%s'].p))"%mapid]);P=json.loads(js)
C=components(mapid)
hulls=[make_valid(Polygon([(x+q[0],y+q[1]) for q in h])) for n,t,m,c,x,y,a,h,*r in P for x,y in [(x,y)]]
tree=STRtree([c['poly'] for c in C])
assign={}
for ci,c in enumerate(C):
    if c['poly'].area>400:continue
    best=None
    for pi,H in enumerate(hulls):
        if not H.intersects(c['poly']):continue
        f=c['poly'].intersection(make_valid(H.buffer(0.25))).area/max(c['poly'].area,1e-9)
        key=(round(f,3),-H.area)
        if best is None or key>best[0]:best=(key,pi)
    if best and best[0][0]>0.5:assign.setdefault(best[1],[]).append(ci)
res={};rep=[]
for pi,(n,t,m,c,x,y,a,h,*r) in enumerate(P):
    cs=assign.get(pi)
    if not cs:res[pi]=None;rep.append((pi,n,'sin malla'));continue
    U=unary_union([C[i]['poly'].buffer(0.004,join_style=2) for i in cs]).buffer(-0.004,join_style=2)
    U=U.simplify(0.01)
    parts=[]
    for p in clean(U):
        for s in split_holes(p):
            if s.area<0.05:continue
            s=s.simplify(0.01)
            if s.geom_type!='Polygon' or s.is_empty or len(s.exterior.coords)<4:continue
            ring=[[round(q[0]-x,3),round(q[1]-y,3)] for q in list(s.exterior.coords)[:-1]]
            parts.append(ring)
    ratio=sum(Polygon(p).area for p in parts)/max(hulls[pi].area,1e-6)
    res[pi]=parts;rep.append((pi,n,round(ratio,2),len(parts),sum(len(p) for p in parts)))
json.dump({'res':res,'rep':rep},open('/tmp/fp/out_%s.json'%mapid,'w'))
bad=[r for r in rep if len(r)==3 or r[2]<0.6 or r[2]>1.6]
print(mapid,len(P),'sin/ratio raro',len(bad),bad[:6])
