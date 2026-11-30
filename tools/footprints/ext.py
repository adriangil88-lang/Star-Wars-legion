import sys;sys.path.insert(0,'/tmp/fp')
from lib import *
from shapely.geometry import Polygon,MultiPolygon,box
from shapely.ops import unary_union
from shapely import make_valid
def components(mapid,root='/tmp/zz/'):
    tri=[]
    for f in sorted(glob.glob(root+mapid+'/raw_*.glb')):
        for pos,idx in load_glb(f):
            if len(pos)==0: continue
            if (pos.max(0)-pos.min(0)).max()>150: continue
            c=(pos.min(0)+pos.max(0))/2
            if c[0]<-8 or c[0]>80 or c[2]<-8 or c[2]>44: continue
            tri.append((pos,idx))
    V={};T=[]
    for pos,idx in tri:
        for a,b,c in idx:
            ids=[]
            for k in (a,b,c):
                key=tuple(np.round(pos[k],2));
                if key not in V:V[key]=len(V)
                ids.append(V[key])
            if len(set(ids))==3:T.append(ids)
    keys=np.array(list(V.keys()))
    par=list(range(len(V)))
    def find(x):
        while par[x]!=x:par[x]=par[par[x]];x=par[x]
        return x
    for a,b,c in T:
        ra,rb,rc=find(a),find(b),find(c)
        par[rb]=ra;par[find(c)]=find(a)
    comp={}
    for t in T:comp.setdefault(find(t[0]),[]).append(t)
    out=[]
    for r,ts in comp.items():
        polys=[];ymax=-9;ymin=9
        for a,b,c in ts:
            p=[keys[a],keys[b],keys[c]]
            ys=[q[1] for q in p];ymax=max(ymax,max(ys));ymin=min(ymin,min(ys))
            xy=[(q[0],q[2]) for q in p]
            P=Polygon(xy)
            if P.area>1e-6 and max(ys)>0.02:polys.append(P)
        if not polys:continue
        U=unary_union([p.buffer(0.004,join_style=2) for p in polys]).buffer(-0.004,join_style=2)
        U=make_valid(U);out.append(dict(poly=U,ymax=ymax,ymin=ymin,n=len(ts)))
    return out
if __name__=='__main__':
    import time;t=time.time();C=components(sys.argv[1]);print(len(C),time.time()-t)
    info=json.load(open('/home/claude/x/app/models3d/maps/%s/info.json'%sys.argv[1]))
    for p in info['pieces'][:12]:
        H=Polygon(p['hull']);best=None
        for c in C:
            a=c['poly'].intersection(H.buffer(0.3)).area
            if a>0.3*c['poly'].area and (best is None or a>best[0]):best=(a,c)
        print(p['n'],round(H.area,1),best and (round(best[1]['poly'].area,1),best[1]['poly'].geom_type, sum(len(g.interiors) for g in (best[1]['poly'].geoms if best[1]['poly'].geom_type=='MultiPolygon' else [best[1]['poly']]))))
