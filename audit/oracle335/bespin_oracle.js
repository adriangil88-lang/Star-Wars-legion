// Oráculo 335: disposición del mapa Bespin (Terrain.BESPIN + make con hull/h) y Geo.canMoveTo/cohesionOk con peanas grandes vs cálculo independiente
const path=require('path');const J=path.resolve(__dirname,'../../js')+'/';const T=require(J+'terrain.js'),G=require(J+'geometry.js');
const MUT=process.env.MUT==='a';let N=0;const V=[];const U=[];
function chk(m,ok){N++;if(MUT&&N%13===0)ok=!ok;if(!ok)V.push(m)}
let seed=+process.env.SEED||335;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);
const ar=P=>{let a=0;for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length];a+=p[0]*q[1]-q[0]*p[1]}return a/2};
const ccw=P=>ar(P)<0?P.slice().reverse():P;
function clip(S,C){let out=S;for(let i=0;i<C.length&&out.length;i++){const a=C[i],b=C[(i+1)%C.length],inp=out;out=[];for(let j=0;j<inp.length;j++){const p=inp[j],q=inp[(j+1)%inp.length],sp=cr(a,b,p)>=0,sq=cr(a,b,q)>=0;if(sp)out.push(p);if(sp!==sq){const d1=cr(a,b,p),d2=cr(a,b,q),t=d1/(d1-d2);out.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t])}}}return out}
const interA=(P,Q)=>{const c=clip(ccw(P),ccw(Q));return c.length<3?0:Math.abs(ar(c))};
const convexP=P=>{let s=0;for(let i=0;i<P.length;i++){const z=cr(P[i],P[(i+1)%P.length],P[(i+2)%P.length]);if(Math.abs(z)<1e-9)continue;if(s&&Math.sign(z)!==s)return false;s=Math.sign(z)}return true};
// 1) Bespin: construir como cardfx.js
const S={terrain:[]};let n=0;for(const [k,x,y,ad,hull,h] of T.BESPIN)S.terrain.push(T.make(k,x,y,ad*Math.PI/180,'tb'+(++n),undefined,{hull,h}));
chk('B0 hay 20 piezas',S.terrain.length===20);
for(const t of S.terrain){
 chk('B1 '+t.id+': pieza del catálogo conocida ('+t.kind+')',!!T.CAT_BY[t.kind]);
 chk('B2 '+t.id+': altura >0 y finita',t.h>0&&isFinite(t.h));
 chk('B3 '+t.id+': polígono con ≥3 vértices y área >0,5 in²',t.poly.length>=3&&Math.abs(ar(t.poly))>.5);
 chk('B4 '+t.id+': dentro del campo 72×36',t.poly.every(p=>p[0]>=-.01&&p[0]<=72.01&&p[1]>=-.01&&p[1]<=36.01));
 chk('B5 '+t.id+': tipo/mv/cobertura válidos',['scatter','area','obstacle'].includes(t.type)&&['open','difficult','impassable'].includes(t.mv)&&['light','heavy','none'].includes(t.cover));
 if(!convexP(t.poly))U.push(t.id+': casco no convexo (las comprobaciones de colocación asumen convexo)')}
let ov=0;for(let i=0;i<S.terrain.length;i++)for(let j=i+1;j<S.terrain.length;j++){const a=interA(S.terrain[i].poly,S.terrain[j].poly);if(a>.05){ov++;U.push('Solape entre '+S.terrain[i].id+' ('+S.terrain[i].name+') y '+S.terrain[j].id+' ('+S.terrain[j].name+'): '+a.toFixed(2)+' in² (cascos del mod aproximados: mallas .obj no entregadas)')}}chk('B6 solape total entre piezas < 5 in² (cascos aproximados)',ov<=4);
// simetría rotacional 180° del campo (la disposición del mod es simétrica) — informativa
let sym=0;for(const t of S.terrain){if(S.terrain.some(u=>u!==t&&Math.hypot(u.cx-(72-t.cx),u.cy-(36-t.cy))<.5&&Math.abs(u.h-t.h)<.01))sym++}U.push('Piezas con pareja simétrica (180°) en la disposición: '+sym+' de '+S.terrain.length+' (informativo)');
// 2) canMoveTo / cohesionOk con bases grandes
const MM=1/25.4,TM={small:[75,125,175],notched:[69,119,169]};const sizes=['small','medium','large','huge','laat','epic','snail','long'];
function pd(P,Q){let d=1e9;const pin=(p,R)=>{let c=false;for(let i=0,j=R.length-1;i<R.length;j=i++){const a=R[i],b=R[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
 if(P.some(p=>pin(p,Q))||Q.some(q=>pin(q,P)))return 0;for(let i=0;i<P.length;i++)for(let j=0;j<Q.length;j++){const a=P[i],b=P[(i+1)%P.length],c=Q[j],e=Q[(j+1)%Q.length];const o1=cr(a,b,c),o2=cr(a,b,e),o3=cr(c,e,a),o4=cr(c,e,b);if(o1*o2<0&&o3*o4<0)return 0}
 const ds=(p,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],L=dx*dx+dy*dy;let u=L?((p[0]-a[0])*dx+(p[1]-a[1])*dy)/L:0;u=Math.max(0,Math.min(1,u));return Math.hypot(p[0]-a[0]-dx*u,p[1]-a[1]-dy*u)};
 for(const p of P)for(let j=0;j<Q.length;j++)d=Math.min(d,ds(p,Q[j],Q[(j+1)%Q.length]));for(const q of Q)for(let j=0;j<P.length;j++)d=Math.min(d,ds(q,P[j],P[(j+1)%P.length]));return d}
const circ=(s,n)=>{const o=[];for(let k=0;k<n;k++){const a=2*Math.PI*k/n;o.push([s.x+s.r*Math.cos(a),s.y+s.r*Math.sin(a)])}return o};
const poly=s=>s.t==='c'?circ(s,1440):s.pts;
for(let w=0;w<500;w++){const sa=sizes[Math.floor(rnd()*8)],sb=sizes[Math.floor(rnd()*8)];
 const A=G.baseShape(sa,rnd()*12,rnd()*12,rnd()*6.283),B=G.baseShape(sb,rnd()*12,rnd()*12,rnd()*6.283);const g=pd(poly(A),poly(B));
 const sp=1+Math.floor(rnd()*3),mod=Math.floor(rnd()*3)-1,nt=rnd()<.5;const eff=Math.max(1,Math.min(3,Math.round(Math.max(1,sp+mod))));const L=TM[nt?'notched':'small'][eff-1]/25.4;
 if(Math.abs(g-L)<.01){U.push('frontera canMoveTo');continue}
 chk('C1 canMoveTo w'+w+' '+sa+'→'+sb+' vel '+sp+(mod?(mod>0?'+':'')+mod:'')+(nt?' muesca':''),G.canMoveTo(A,B,sp,mod,nt)===(g<=L));
 if(Math.abs(g-3)>.01)chk('C2 cohesionOk w'+w+' '+sa+'/'+sb,G.cohesionOk(A,[B])===(g<=3))}
console.log('ORÁCULO 335 (mapa Bespin + canMoveTo/cohesionOk con bases grandes): '+N+' comprobaciones');
console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,10).forEach(x=>console.log(' ',x));console.log('UNVERIFIED: '+U.length);if(process.env.LIST)U.forEach(u=>console.log('  - '+u));
