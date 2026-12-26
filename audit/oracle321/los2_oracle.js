// Oráculo 321: LOS (js/los.js) con piezas cóncavas (L = 2 cajas), bloqueadores de vehículo (poly rectangular, se ignoran los de A/B), terreno tipo 'area' (se ignora si A o B lo solapan) y POI (1" de alto, circular) contra rayos 3D independientes.
// Si con las cajas AGRANDADAS ε existe un rayo libre → debe haber LOS; si con las cajas ENCOGIDAS ε no existe ninguno → no debe haber LOS; entre medias = frontera (UNVERIFIED).
const path=require('path');const J=path.resolve(__dirname,'../../js')+'/';
const G=require(J+'geometry.js'),L=require(J+'los.js');const MUT=process.env.MUT==='a';
let N=0;const V=[],U=[];function chk(m,ok){N++;if(MUT&&N%67===0)ok=!ok;if(!ok)V.push(m)}
let seed=+process.env.SEED||311;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
function segBox(a,b,bx,e){ // segmento a→b (3D) contra caja [x0-e,x1+e]x[y0-e,y1+e]x[0,h+e]
 let t0=0,t1=1;const lo=[bx[0]-e,bx[1]-e,-1e9],hi=[bx[2]+e,bx[3]+e,bx[4]+e];
 for(let k=0;k<3;k++){const d=b[k]-a[k];if(Math.abs(d)<1e-12){if(a[k]<lo[k]||a[k]>hi[k])return false}else{let u=(lo[k]-a[k])/d,v=(hi[k]-a[k])/d;if(u>v){const w=u;u=v;v=w}t0=Math.max(t0,u);t1=Math.min(t1,v);if(t0>t1)return false}}
 return true}
function pts(sh,h,NR){const out=[];const ring=[];for(let k=0;k<NR;k++){const a=k*2*Math.PI/NR;ring.push([sh.x+sh.r*Math.cos(a),sh.y+sh.r*Math.sin(a)])}ring.push([sh.x,sh.y]);
 for(const p of ring)for(const f of [0.03,.25,.5,.75,1])out.push([p[0],p[1],Math.max(0.03,h*f)]);return out}
function freeRay(A,B,boxes,e,NR){const PA=pts(A.shape,L.silHeight(A),NR),PB=pts(B.shape,L.silHeight(B),NR);
 for(const a of PA)for(const b of PB){let free=true;for(const bx of boxes)if(segBox(a,b,bx,e)){free=false;break}if(free)return true}return false}
const base=G.baseShape('small',0,0,0);const R0=base.t==='c'?base.r:0.5;
const mini=(x,y,u,id)=>({id,unit:u,x,y,shape:{t:'c',x,y,r:R0}});
let borderline=0,agree=0;
// mundos aleatorios con piezas variadas
let cases=0,skipped=0;
const rect=(x0,y0,w,h)=>[[x0,y0],[x0+w,y0],[x0+w,y0+h],[x0,y0+h]];
for(let it=0;it<500;it++){
 const A=mini(2+rnd()*8,2+rnd()*16,'ua','a'),B=mini(12+rnd()*8,2+rnd()*16,'ub','b');
 const terr=[],blockers=[],pois=[];const outer=[],inner=[]; // outer: cajas que SEGURO contienen la pieza; inner: cajas que SEGURO están dentro de la pieza
 const kind=Math.floor(rnd()*4);
 const x0=6+rnd()*8,y0=rnd()*14,h=[0.5,1.2,2.2,4,6][Math.floor(rnd()*5)];
 if(kind===0){ // L cóncava = 2 cajas
  const w=0.2+rnd()*1.5,L1=2+rnd()*6,L2=2+rnd()*5;
  const poly=[[x0,y0],[x0+w,y0],[x0+w,y0+L1-w],[x0+L2,y0+L1-w],[x0+L2,y0+L1],[x0,y0+L1]];
  terr.push({id:'L',poly,h,type:'obstacle',blocks:true,cover:'heavy'});
  for(const set of [outer,inner])set.push([x0,y0,x0+w,y0+L1-w,h],[x0,y0+L1-w,x0+L2,y0+L1,h])}
 else if(kind===1){ // vehículo ajeno (bloquea) o propio (ignorado)
  const own=rnd()<.4,hh=[2,2.7,3.5][Math.floor(rnd()*3)],w=1+rnd()*3,l=1+rnd()*4;
  blockers.push({id:'v1',unit:own?'ua':'uz',poly:rect(x0,y0,w,l),shape:{t:'p',x:x0+w/2,y:y0+l/2,pts:rect(x0,y0,w,l)},h:hh});
  if(!own)for(const set of [outer,inner])set.push([x0,y0,x0+w,y0+l,hh])}
 else if(kind===2){ // terreno 'area' (cobertura): si A o B lo solapan se ignora; si no, bloquea como pieza
  const w=0.5+rnd()*2,l=1+rnd()*5;terr.push({id:'ar',poly:rect(x0,y0,w,l),h,type:'area',blocks:true,cover:'light'});
  const ov=m=>m.shape.x>x0-R0&&m.shape.x<x0+w+R0&&m.shape.y>y0-R0&&m.shape.y<y0+l+R0;
  if(!ov(A)&&!ov(B))for(const set of [outer,inner])set.push([x0,y0,x0+w,y0+l,h])}
 else { // POI: cilindro de 1" de alto y radio r (el motor lo trata como pieza circular heavy)
  const r=0.5+rnd()*1,cx=x0+1,cy=y0+3;pois.push({x:cx,y:cy,r});
  outer.push([cx-r-0.05,cy-r-0.05,cx+r+0.05,cy+r+0.05,1]);inner.push([cx-r*0.68,cy-r*0.68,cx+r*0.68,cy+r*0.68,1])}
 const near=(m,bx)=>m.shape.x>bx[0]-R0-0.1&&m.shape.x<bx[2]+R0+0.1&&m.shape.y>bx[1]-R0-0.1&&m.shape.y<bx[3]+R0+0.1;
 if(outer.some(bx=>[A,B].some(m=>near(m,bx)))){skipped++;continue}
 const eng=L.hasLOS(A,B,{terrain:terr,blockers,pois});
 const sure=freeRay(A,B,outer,0.03,16);const nope=!freeRay(A,B,inner,-0.03,48);
 cases++;
 if(sure){chk('R1 caso '+it+' (tipo '+kind+'): rayo libre con margen → el motor da LOS',eng===true);agree++}
 else if(nope){chk('R2 caso '+it+' (tipo '+kind+'): ningún rayo libre ni con margen → el motor da sin LOS',eng===false);agree++}
 else borderline++;
 chk('R3 caso '+it+': LOS simétrica',L.hasLOS(B,A,{terrain:terr,blockers,pois})===eng)}
U.push('Casos con una peana tocando/dentro de una caja (apoyo en terreno, no comparados): '+skipped);U.push('Casos frontera (ni libre con margen ni bloqueado con margen) no comparados: '+borderline+' de '+cases);
U.push('Piezas alineadas a ejes (L = 2 cajas) y POI circular aproximado por cajas interior/exterior; sin elevación ni peanas grandes');
const out=['ORÁCULO 321 (LOS: cóncavas, vehículos, área y POI contra rayos 3D): '+N+' comprobaciones ('+agree+' casos decisivos)',V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES'];V.slice(0,40).forEach(v=>out.push('  '+v));
out.push('UNVERIFIED: '+U.length);if(process.env.LIST)U.forEach(u=>out.push('  - '+u));console.log(out.join('\n'));
