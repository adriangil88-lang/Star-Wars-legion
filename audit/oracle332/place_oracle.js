// Oráculo 332: Terrain.checkPlace (colocación de terreno: campo, solape, POI) y overlapHeights vs cálculo independiente (recorte de polígonos, distancia punto-arista)
const path=require('path');const J=path.resolve(__dirname,'../../js')+'/';const T=require(J+'terrain.js');
const MUT=process.env.MUT==='a';let N=0;const V=[];let U=0;
function chk(m,ok){N++;if(MUT&&N%61===0)ok=!ok;if(!ok)V.push(m)}
let seed=+process.env.SEED||332;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);
const area=P=>{let a=0;for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length];a+=p[0]*q[1]-q[0]*p[1]}return a/2};
function clip(S,C){ // Sutherland-Hodgman: S recortado por el convexo C (orientación antihoraria)
 let out=S;for(let i=0;i<C.length&&out.length;i++){const a=C[i],b=C[(i+1)%C.length],inp=out;out=[];
  for(let j=0;j<inp.length;j++){const p=inp[j],q=inp[(j+1)%inp.length],sp=cr(a,b,p)>=0,sq=cr(a,b,q)>=0;
   if(sp)out.push(p);if(sp!==sq){const d1=cr(a,b,p),d2=cr(a,b,q),t=d1/(d1-d2);out.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t])}}}return out}
const ccw=P=>area(P)<0?P.slice().reverse():P;
const interArea=(P,Q)=>{const c=clip(ccw(P),ccw(Q));return c.length<3?0:Math.abs(area(c))};
function pin(p,P){let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
const dseg=(p,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],L=dx*dx+dy*dy;let u=L?((p[0]-a[0])*dx+(p[1]-a[1])*dy)/L:0;u=Math.max(0,Math.min(1,u));return Math.hypot(p[0]-a[0]-dx*u,p[1]-a[1]-dy*u)};
const keys=T.CAT.map(c=>c.k);const convexHull=P=>{let s=0;for(let i=0;i<P.length;i++){const z=cr(P[i],P[(i+1)%P.length],P[(i+2)%P.length]);if(Math.abs(z)<1e-9)continue;if(s&&Math.sign(z)!==s)return false;s=Math.sign(z)}return true};
const nonconv=T.CAT.filter(c=>!convexHull(c.hull)).length;
const W=72,H=48;let cases=0;
for(let w=0;w<900;w++){
 const S={terrain:[]};const n0=Math.floor(rnd()*4);
 for(let k=0;k<n0;k++){const key=keys[Math.floor(rnd()*keys.length)];S.terrain.push(T.make(key,4+rnd()*(W-8),4+rnd()*(H-8),rnd()*6.283,'p'+k))}
 const pois=[];for(let k=0;k<Math.floor(rnd()*3);k++)pois.push([rnd()*W,rnd()*H]);
 const key=keys[Math.floor(rnd()*keys.length)],c=T.CAT_BY[key];
 const x=(rnd()<.3?rnd()*W:4+rnd()*(W-8)),y=(rnd()<.3?rnd()*H:4+rnd()*(H-8)),ang=rnd()*6.283;
 if(!convexHull(c.hull)||S.terrain.some(t=>!convexHull(T.CAT_BY[t.kind].hull))){U++;continue}
 const cs=Math.cos(ang),sn=Math.sin(ang),P=c.hull.map(([px,py])=>[x+px*cs-py*sn,y+px*sn+py*cs]);
 // esperado en el orden de comprobación de las reglas: campo → solape → POI
 let exp=null,dec=true;
 const minX=Math.min(...P.map(p=>p[0])),minY=Math.min(...P.map(p=>p[1])),maxX=Math.max(...P.map(p=>p[0])),maxY=Math.max(...P.map(p=>p[1]));
 const eds=[minX-.2,minY-.2,W-.2-maxX,H-.2-maxY];
 if(eds.some(d=>Math.abs(d)<1e-6))dec=false;
 if(eds.some(d=>d<0))exp='fuera del campo';
 if(!exp){for(const t of S.terrain){const a=interArea(P,t.poly);if(a>1e-6){exp='solapa otra pieza de terreno';break}if(a>0)dec=false}}
 if(!exp){for(const q of pois){if(pin(q,P)){exp='cubre un POI';break}let d=1e9;for(let i=0;i<P.length;i++)d=Math.min(d,dseg(q,P[i],P[(i+1)%P.length]));if(Math.abs(d-1.5)<1e-6)dec=false;if(d<1.5){exp='demasiado cerca de un POI (el POI debe quedar en suelo libre)';break}}}
 if(!dec){U++;continue}
 const r=T.checkPlace(S,key,x,y,ang,W,H,pois);cases++;(global.DIST=global.DIST||{})[r||'libre']=(global.DIST[r||'libre']||0)+1;
 chk('P1 w'+w+' '+key+': esperado '+exp+' vs motor '+r,r===exp);
 // overlapHeights: alturas de piezas NO-área que solapa una peana circular aleatoria
 const sh={t:'c',x:rnd()*W,y:rnd()*H,r:.53};if(S.terrain.length){
  const e=[];for(const t of S.terrain){if(t.type==='area')continue;let mn=1e9;const inside=pin([sh.x,sh.y],t.poly);for(let i=0;i<t.poly.length;i++)mn=Math.min(mn,dseg([sh.x,sh.y],t.poly[i],t.poly[(i+1)%t.poly.length]));if(!inside&&Math.abs(mn-sh.r)<.03)continue;if(inside||mn<sh.r)e.push(t.h||0)}
  const m=T.overlapHeights(S,sh).slice().sort((a,b)=>a-b),ee=e.sort((a,b)=>a-b);
  if(!S.terrain.some(t=>{if(t.type==='area')return false;let mn=1e9;for(let i=0;i<t.poly.length;i++)mn=Math.min(mn,dseg([sh.x,sh.y],t.poly[i],t.poly[(i+1)%t.poly.length]));return !pin([sh.x,sh.y],t.poly)&&Math.abs(mn-sh.r)<.03}))chk('P2 w'+w+': overlapHeights '+JSON.stringify(m)+' vs '+JSON.stringify(ee),JSON.stringify(m)===JSON.stringify(ee))}
}
console.log('ORÁCULO 332 (Terrain.checkPlace / overlapHeights): '+N+' comprobaciones ('+cases+' colocaciones; '+nonconv+' piezas del catálogo no convexas)');
console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,8).forEach(x=>console.log(' ',x));console.log('UNVERIFIED: '+U+' mundos omitidos (casco no convexo o frontera)');
console.log('Distribución: '+JSON.stringify(global.DIST));
