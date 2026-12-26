(function(root){
const G=(typeof require!=='undefined')?require('./geometry.js'):root.Geo;
// Mundo: {terrain:[{id,poly:[[x,y]..],h,type:'scatter'|'area'|'obstacle',blocks:true,cover:'light'|'heavy'|'none'}], blockers:[silueta de vehículos]}
// Silueta: {x,y,shape(base),h,unit,id}. Alturas en pulgadas (A VERIFICAR: plantillas Small/Large; casco de vehículo por tamaño de base).
const SIL_H={small:1.65,large:2.707}; // plantillas Small / Large (valores del mod de TTS: silhouetteHeight small=1.65, notched=2.707); los Vehículos usan la altura de su casco (campo sil, también del mod)
function silHeight(m){ if(m.h)return m.h; return m.large?SIL_H.large:SIL_H.small }
function inPoly(p,P){let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
const TER=()=>(typeof require!=='undefined')?require('./terrain.js'):root.Terrain;
function samples(m,z0,dense){ // puntos 3D de la silueta: centro y perímetro, a 3 alturas (z0 = elevación del terreno sobre el que se apoya)
 z0=z0||0;const h=silHeight(m),out=[],sh=m.shape;
 let ring=[];
 const N=dense===2?32:dense?16:8;
 if(sh.t==='c'){for(let k=0;k<N;k++){const a=k*2*Math.PI/N;ring.push([sh.x+sh.r*Math.cos(a),sh.y+sh.r*Math.sin(a)])}}
 else{ring=sh.pts.slice();if(dense){const M=dense===2?4:1;for(let k=0;k<sh.pts.length;k++){const p=sh.pts[k],q=sh.pts[(k+1)%sh.pts.length];for(let j=1;j<=M;j++){const f=j/(M+1);ring.push([p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f])}}}}
 ring.push([sh.x,sh.y]);
 const ZS=dense===2?[0.05,h*.25,h*.5,h*.75,h]:[0.15,h/2,h];for(const p of ring)for(const z of ZS)out.push([p[0],p[1],z0+z]);
 return out}
function ringOf(m,N,M){const sh=m.shape;let ring=[];
 if(sh.t==='c'){for(let k=0;k<N;k++){const a=k*2*Math.PI/N;ring.push([sh.x+sh.r*Math.cos(a),sh.y+sh.r*Math.sin(a)])}}
 else{for(let k=0;k<sh.pts.length;k++){const p=sh.pts[k],q=sh.pts[(k+1)%sh.pts.length];for(let j=0;j<=M;j++){const f=j/(M+1);ring.push([p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f])}}}
 ring.push([sh.x,sh.y]);return ring}
// Intervalos (t0,t1) del segmento 2D a->b dentro del polígono de tr (independiente de la altura)
function intervals(a,b,P){if(segOut(a,b,P))return [];const dx=b[0]-a[0],dy=b[1]-a[1],ts=[0,1];
 for(let i=0,j=P.length-1;i<P.length;j=i++){const p=P[j],q=P[i],ex=q[0]-p[0],ey=q[1]-p[1],den=dx*ey-dy*ex;if(Math.abs(den)<1e-12)continue;
  const t=((p[0]-a[0])*ey-(p[1]-a[1])*ex)/den,u=((p[0]-a[0])*dy-(p[1]-a[1])*dx)/den;if(t>0&&t<1&&u>=-1e-9&&u<=1+1e-9)ts.push(t)}
 ts.sort((x,y)=>x-y);const out=[];
 for(let k=0;k+1<ts.length;k++){const t0=ts[k],t1=ts[k+1];if(t1-t0<1e-12)continue;if(inPoly([a[0]+dx*(t0+t1)/2,a[1]+dy*(t0+t1)/2],P))out.push([t0,t1])}
 return out}
// ¿Existe algún rayo libre entre las siluetas (muestreo fino: 2D primero, luego alturas)? Sale en cuanto encuentra uno.
function fineFree(A,B,W){W=wp(W);const bl=relevantBlockers(A,B,W).filter(t=>nearSeg(t,A,B));if(!bl.length)return true;
 const Tn=TER();const zA=Tn&&(W.terrain||[]).length?Tn.elev({terrain:W.terrain},A.shape):0,zB=Tn&&(W.terrain||[]).length?Tn.elev({terrain:W.terrain},B.shape):0;
 const hA=silHeight(A),hB=silHeight(B),HA=[0.05,hA*.25,hA*.5,hA*.75,hA].map(v=>zA+v),HB=[0.05,hB*.25,hB*.5,hB*.75,hB].map(v=>zB+v);
 const ck=shK(A.shape)+'|'+shK(B.shape)+'|'+zA+'|'+zB+'|'+bl.map(t=>t.h+':'+t.poly.map(q=>q[0]+','+q[1]).join(' ')).join(';');const cv=FFC.get(ck);if(cv!==undefined)return cv;if(FFC.size>30000)FFC.clear();
 const r=ffCalc(A,B,bl,HA,HB);FFC.set(ck,r);return r}
const FFC=new Map();function shK(sh){return sh.t==='c'?'c'+sh.x+','+sh.y+','+sh.r:'p'+sh.pts.map(q=>q[0]+','+q[1]).join(' ')}
function ffCalc(A,B,bl,HA,HB){
 const RA=ringOf(A,32,4),RB=ringOf(B,32,4);
 for(const pa of RA)for(const pb of RB){const iv=bl.map(t=>[t,intervals(pa,pb,t.poly)]).filter(x=>x[1].length);
  if(!iv.length)return true;
  for(const za of HA)for(const zb of HB){let ok=true;
   for(const [t,L] of iv){for(const [t0,t1] of L){if(Math.min(za+(zb-za)*t0,za+(zb-za)*t1)<t.h){ok=false;break}}if(!ok)break}
   if(ok)return true}}
 return false}
function bbox(P){let b=P._bb;if(!b){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const p of P){if(p[0]<x0)x0=p[0];if(p[0]>x1)x1=p[0];if(p[1]<y0)y0=p[1];if(p[1]>y1)y1=p[1]}b=[x0,y0,x1,y1];try{Object.defineProperty(P,'_bb',{value:b,enumerable:false})}catch(e){}}return b}
function segOut(a,b,P){const B=bbox(P);return (a[0]<B[0]&&b[0]<B[0])||(a[0]>B[2]&&b[0]>B[2])||(a[1]<B[1]&&b[1]<B[1])||(a[1]>B[3]&&b[1]>B[3])}
function insideIv(a,b,P){ // intervalos [t0,t1] del segmento 2D a->b que quedan dentro del polígono (exacto, sin muestreo)
 const dx=b[0]-a[0],dy=b[1]-a[1],ts=[0,1],out=[];
 for(let i=0,j=P.length-1;i<P.length;j=i++){const p=P[j],q=P[i],ex=q[0]-p[0],ey=q[1]-p[1],den=dx*ey-dy*ex;if(Math.abs(den)<1e-12)continue;
  const t=((p[0]-a[0])*ey-(p[1]-a[1])*ex)/den,u=((p[0]-a[0])*dy-(p[1]-a[1])*dx)/den;if(t>0&&t<1&&u>=-1e-9&&u<=1+1e-9)ts.push(t)}
 ts.sort((x,y)=>x-y);
 for(let k=0;k+1<ts.length;k++){const t0=ts[k],t1=ts[k+1];if(t1-t0<1e-12)continue;const tm=(t0+t1)/2;if(inPoly([a[0]+dx*tm,a[1]+dy*tm],P))out.push(t0,t1)}
 return out}
function blockedBy(a,b,tr,memo){if(a[2]>=tr.h&&b[2]>=tr.h)return false;if(segOut(a,b,tr.poly))return false; // ¿el rayo a->b atraviesa el prisma de tr (poly, altura h)? Exacto
 let iv;if(memo){let m=memo.get(tr);if(!m){m=new Map();memo.set(tr,m)}const k=a[0]+','+a[1]+'|'+b[0]+','+b[1];iv=m.get(k);if(iv===undefined){iv=insideIv(a,b,tr.poly);m.set(k,iv)}}else iv=insideIv(a,b,tr.poly);
 const dz=b[2]-a[2];for(let k=0;k<iv.length;k+=2)if(Math.min(a[2]+dz*iv[k],a[2]+dz*iv[k+1])<tr.h)return true;
 return false}
function overlapsTerrain(m,tr){const s=m.shape,P=tr.poly; // reglamento p.13: «overlapping» = cualquier parte de la peana solapa la pieza (no solo el centro)
 if(inPoly([s.x,s.y],P))return true;
 if(s.t==='c'){let d=Infinity;for(let i=0;i<P.length;i++)d=Math.min(d,G.segDist([s.x,s.y],[s.x,s.y],P[i],P[(i+1)%P.length]));return d<s.r-1e-9}
 if(s.pts.some(p=>inPoly(p,P))||P.some(p=>inPoly(p,s.pts)))return true;
 for(let i=0;i<s.pts.length;i++){const a=s.pts[i],b=s.pts[(i+1)%s.pts.length];for(let j=0;j<P.length;j++){if(G.segDist(a,b,P[j],P[(j+1)%P.length])<1e-9)return true}}
 return false}
function touches(m,tr){const s=m.shape;if(overlapsTerrain(m,tr))return true;
 // contacto de base con el borde del terreno
 return distToTerrain(m,tr)<=0.05}
function distToTerrain(m,tr){const s=m.shape;if(overlapsTerrain(m,tr))return 0;const P=tr.poly;let d=Infinity;if(s.t==='c'){for(let i=0;i<P.length;i++)d=Math.min(d,G.segDist([s.x,s.y],[s.x,s.y],P[i],P[(i+1)%P.length]));return Math.max(0,d-s.r)}
 for(let k=0;k<s.pts.length;k++){const A=s.pts[k],B=s.pts[(k+1)%s.pts.length];for(let i=0;i<P.length;i++)d=Math.min(d,G.segDist(A,B,P[i],P[(i+1)%P.length]))}return d}
// bloqueadores aplicables a un par: terreno que bloquea (área ignorada si A o B lo solapan), + vehículos ajenos a ambas unidades
function relevantBlockers(A,B,W){const out=[];
 for(const t of W.terrain||[]){if(t.blocks===false)continue;if(t.type==='area'&&(overlapsTerrain(A,t)||overlapsTerrain(B,t)))continue;out.push(t)}
 for(const v of W.blockers||[]){if(v.unit===A.unit||v.unit===B.unit||v.id===A.id||v.id===B.id)continue;
  out.push({id:'veh'+v.id,h:silHeight(v),poly:v.poly||ringPoly(v.shape),veh:true,cover:'heavy'})}
 return out}
function ringPoly(s){if(s.t==='p')return s.pts;const a=[];for(let k=0;k<16;k++){const t=k*Math.PI/8;a.push([s.x+s.r*Math.cos(t),s.y+s.r*Math.sin(t)])}return a}
function shR(s){if(s.t==='c')return s.r;let r=0;for(const p of s.pts)r=Math.max(r,Math.hypot(p[0]-s.x,p[1]-s.y));return r}
function nearSeg(t,A,B){ // descarte rápido: el obstáculo queda lejos del corredor entre las dos peanas
 if(t._c===undefined){let cx=0,cy=0;for(const p of t.poly){cx+=p[0];cy+=p[1]}cx/=t.poly.length;cy/=t.poly.length;let r=0;for(const p of t.poly)r=Math.max(r,Math.hypot(p[0]-cx,p[1]-cy));Object.defineProperty(t,'_c',{value:[cx,cy,r],enumerable:false})}
 const a=A.shape,b=B.shape,dx=b.x-a.x,dy=b.y-a.y,L2=dx*dx+dy*dy;let u=L2?((t._c[0]-a.x)*dx+(t._c[1]-a.y)*dy)/L2:0;u=Math.max(0,Math.min(1,u));
 return Math.hypot(t._c[0]-(a.x+dx*u),t._c[1]-(a.y+dy*u))<=t._c[2]+Math.max(shR(a),shR(b))+0.01}
// Nov-2026 (legion.takras.net/poi, AMG): la silueta de un POI mide 1" de alto y ancho de la ficha, es área de Cobertura pesada y bloquea LOS en todo momento (como una Barricada)
function wp(W){if(!W||!W.pois||!W.pois.length)return W;return {terrain:(W.terrain||[]).concat(W.pois.map((q,i)=>({id:'poi'+i,h:1,poly:ringPoly({x:q.x,y:q.y,r:q.r||1}),type:'scatter',cover:'heavy',poi:true}))),blockers:W.blockers}}
const RC=typeof WeakMap!=='undefined'?new WeakMap():null;
function poisKey(W){return W&&W.pois&&W.pois.length?W.pois.map(q=>q.x+','+q.y+','+(q.r||1)).join(';'):''}
function rays(A,B,W,dense){const tr=W&&W.terrain;if(!RC||!tr||typeof tr!=='object')return rays0(A,B,W,dense);
 let c=RC.get(tr);if(!c||c.n!==tr.length){c={n:tr.length,m:new Map()};RC.set(tr,c)}
 const k=(dense?'d':'n')+sg(A)+'|'+sg(B)+'|'+poisKey(W)+'|'+(W.blockers||[]).map(v=>v.shape?sg(v):(v.id+':'+JSON.stringify(v.poly))).join(',');
 let r=c.m.get(k);if(r===undefined){r=rays0(A,B,W,dense);if(c.m.size>20000)c.m.clear();c.m.set(k,r)}return r}
function rays0(A,B,W,dense){W=wp(W);const bl=relevantBlockers(A,B,W).filter(t=>nearSeg(t,A,B));const Tn=TER();const zA=Tn&&(W.terrain||[]).length?Tn.elev({terrain:W.terrain},A.shape):0,zB=Tn&&(W.terrain||[]).length?Tn.elev({terrain:W.terrain},B.shape):0;const SA=samples(A,zA,dense),SB=samples(B,zB,dense);const res=[];
 if(!bl.length){res.length=SA.length*SB.length;res.fill(null);return res}
 const memo=new Map(),all=[];for(const a of SA)for(const b of SB){const hits=bl.filter(t=>blockedBy(a,b,t,memo));res.push(hits.find(t=>t.cover==='heavy')||hits[0]||null);all.push(hits)} // un rayo puede cruzar varias piezas: se guardan todas (Obscured/Cobertura no dependen del orden de las piezas; la pesada manda)
 Object.defineProperty(res,'all',{value:all,enumerable:false});return res}
// Bloqueo total EXACTO en la práctica: muestreo normal, denso y fino (64 puntos de borde x 8 alturas); un rayo libre en cualquiera de ellos = hay LOS (rendijas incluidas)
function convex(P){let sg=0;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],c=P[(i+2)%P.length],z=(b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0]);if(Math.abs(z)<1e-12)continue;if(sg&&Math.sign(z)!==sg)return false;sg=Math.sign(z)}return true}
// Refinamiento fino solo cuando un bloqueo total podría ser una rendija: varias piezas distintas, pieza cóncava o pieza más baja que la silueta.
// Una sola pieza alta y convexa que tapa todos los rayos densos no deja rendijas.
const FBC=typeof WeakMap!=='undefined'?new WeakMap():null;
const sg=m=>{const q=m.shape;return (q.t==='c'?'c'+q.x.toFixed(3)+','+q.y.toFixed(3)+','+q.r:'p'+q.pts.map(p=>p[0].toFixed(3)+','+p[1].toFixed(3)).join(';'))+'h'+silHeight(m)+(m.unit||'')+(m.id||'')};
function fullyBlocked(A,B,W){ // con caché: mismo terreno (misma tabla), mismas siluetas y mismos bloqueadores -> mismo resultado
 const tr=W&&W.terrain;if(!FBC||!tr||typeof tr!=='object')return fullyBlocked0(A,B,W);
 let c=FBC.get(tr);if(!c||c.n!==tr.length){c={n:tr.length,m:new Map()};FBC.set(tr,c)}
 const k=sg(A)+'|'+sg(B)+'|'+poisKey(W)+'|'+(W.blockers||[]).map(v=>v.shape?sg(v):(v.id+':'+JSON.stringify(v.poly))).map(x=>x).join(',');
 let r=c.m.get(k);if(r===undefined){r=fullyBlocked0(A,B,W);if(c.m.size>20000)c.m.clear();c.m.set(k,r)}return r}
function fullyBlocked0(A,B,W){if(!rays(A,B,W).every(r=>r!==null))return false;const R=rays(A,B,W,true);if(R.some(r=>r===null))return false;
 const ids=new Set(R.map(t=>t.id));/* exacto: nunca se supone que una sola pieza alta y convexa no deja rendijas (el muestreo denso puede perder un rayo rasante justo por fuera de la pieza); siempre se comprueba el muestreo fino (en caché y con salida temprana) */ return !fineFree(A,B,W)}
function hasLOS(A,B,W){return !fullyBlocked(A,B,W)}
// Obscured (defensor B visto desde líder atacante A): bloqueo total, o algún rayo bloqueado por terreno que A no toca y que está a <= Half-Range de B
function obscured(A,B,W){const R=rays(A,B,W,true);
 if(fullyBlocked(A,B,W))return true;
 return allHits(R).some(t=>!t.veh&&!touches(A,t)&&distToTerrain(B,t)<=G.HALF)||(overlappingArea(B,W))}
function allHits(R){const o=[];const A_=R.all||R.map(t=>t?[t]:[]);for(const h of A_)for(const t of h)if(!o.includes(t))o.push(t);return o}
function overlappingArea(B,W){return (W.terrain||[]).some(t=>t.type==='area'&&overlapsTerrain(B,t))}
// Cobertura de una unidad defensora: obscured >= mitad -> cobertura; heavy si alguna obscured por terreno heavy; si no light
function coverOf(leader,defMinis,W){let n=0,heavy=false;
 W=wp(W);
 for(const m of defMinis){const R=rays(leader,m,W,true);const blockedAll=fullyBlocked(leader,m,W);
  const q=allHits(R).filter(t=>!touches(leader,t)&&distToTerrain(m,t)<=G.HALF);
  const area=(W.terrain||[]).filter(t=>t.type==='area'&&overlapsTerrain(m,t));
  if(blockedAll||q.length||area.length){n++;const ts=q.concat(area);if(ts.some(t=>t.cover==='heavy'))heavy=true}}
 const half=n*2>=defMinis.length&&n>0;
 return {obscured:n,total:defMinis.length,cover:half?(heavy?'heavy':'light'):'none'}}
const API={silHeight,hasLOS,obscured,coverOf,rays,overlapsTerrain,touches,distToTerrain,overlappingArea};
if(typeof module!=='undefined')module.exports=API;else root.Los=API;
})(this);
