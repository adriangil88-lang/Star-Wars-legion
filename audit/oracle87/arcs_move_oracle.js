// ORÁCULO 87 — arcos de fuego, alcances, plantillas de movimiento y terreno bajo transformaciones (metamórfico + referencia angular propia)
// A1 inArc contra una referencia angular propia (Front |θ|≤45°, Sides 45°–135°, Rear ≥135°) lejos de los bordes; en los bordes cubren ambos arcos
// A2 inArc invariante bajo giro/traslación del mundo (con el rumbo) y bajo reflexión (rumbo → −rumbo); todo objetivo está en algún arco
// A3 parseRange: toda cadena de alcance de los datos tiene min≤max y significado conforme a la tabla del reglamento (melee=0, N=1..N, a-b, inf)
// A4 movimiento: templateLen monótona y con valores de las plantillas; canMoveTo coherente con gap; notchedFacing ↔ notchedOk consistentes e invariantes al giro
// A5 terreno: toolHits/overlaps/inside/elev invariantes bajo transformación rígida; toolHits monótona en el ancho; inside ⇒ overlaps; hseg monótona
const fs=require('fs');const J=require('path').resolve(__dirname,'../../js/');
const D=JSON.parse(fs.readFileSync(J+'/../data/data.json'));
const Geo=require(J+'/geometry.js'),AT=require(J+'/attack.js'),T=require(J+'/terrain.js');
let viol=[],nv=0;const V=(r,m)=>{nv++;if(viol.length<40)viol.push(r+': '+m)};
let seed=+process.env.SEED||87;const R=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
const N=+process.env.N||4000,cnt={};const C=k=>cnt[k]=(cnt[k]||0)+1;let edge=0;
const wrap=a=>{a=(a+Math.PI)%(2*Math.PI);if(a<0)a+=2*Math.PI;return a-Math.PI};
const tx=(p,M)=>{let[x,y]=p;if(M.fl)y=-y;return[x*M.c-y*M.s+M.tx,x*M.s+y*M.c+M.ty]};
const mkM=()=>{const a=R()*6.28;return{c:Math.cos(a),s:Math.sin(a),tx:R()*20-10,ty:R()*20-10,fl:R()<.5,a}};

// referencia exacta: el disco (cx,cy,r) toca la cuña [lo,hi] (radianes, ancho <= 90 grados) con vértice en (ax,ay)
function discWedge(ax,ay,cx,cy,r,lo,hi){const dx=cx-ax,dy=cy-ay;const th=Math.atan2(dy,dx);const inW=a=>{let d=wrap(a-lo);return d>=-1e-12&&d<=(hi-lo)+1e-12};
 if(inW(th)||Math.hypot(dx,dy)<=r)return true;
 for(const e of [lo,hi]){const ux=Math.cos(e),uy=Math.sin(e);const t=dx*ux+dy*uy;if(t<0)continue;if(Math.hypot(dx-t*ux,dy-t*uy)<=r)return true}return false}
const WEDGES={Front:[[-Math.PI/4,Math.PI/4]],Sides:[[Math.PI/4,3*Math.PI/4],[-3*Math.PI/4,-Math.PI/4]],Rear:[[3*Math.PI/4,5*Math.PI/4]]};
let sliver=0;
// ---------- A1/A2 arcos
for(let i=0;i<N;i++){
 const am={x:30+R()*6,y:15+R()*6},ang=R()*6.28-3.14,tr=R()<.5?0:0.5;const r=2+R()*12,th=R()*6.28-3.14;
 const tgt=[{shape:{t:'c',x:am.x+r*Math.cos(th),y:am.y+r*Math.sin(th),r:tr}}];
 const rel=Math.abs(wrap(th-ang)),deg=rel*180/Math.PI; // ángulo del centro del objetivo respecto al rumbo
 for(const k of ['Front','Sides','Rear']){const got=AT.inArc(am,tgt,k,ang);C('A1');
  // con peana de radio > 0 el motor mira también el perímetro: solo se exige exactitud con objetivo puntual y fuera de ±1° de los bordes
  if(tr===0){const exp=k==='Front'?deg<44:k==='Rear'?deg>136:(deg>46&&deg<134);const inEdge=Math.abs(deg-45)<1||Math.abs(deg-135)<1;
   if(inEdge){edge++;continue}
   if(k==='Front'&&deg<44&&!got)V('A1','Front debía incluir θ='+deg.toFixed(1)+'°');if(k==='Front'&&deg>46&&got)V('A1','Front no debía incluir θ='+deg.toFixed(1)+'°');
   if(k==='Rear'&&deg>136&&!got)V('A1','Rear debía incluir θ='+deg.toFixed(1)+'°');if(k==='Rear'&&deg<134&&got)V('A1','Rear no debía incluir θ='+deg.toFixed(1)+'°');
   if(k==='Sides'&&deg>46&&deg<134&&!got)V('A1','Sides debía incluir θ='+deg.toFixed(1)+'°');if(k==='Sides'&&(deg<44||deg>136)&&got)V('A1','Sides no debía incluir θ='+deg.toFixed(1)+'°')}
  // A2 invariancia
  const M=mkM();const am2={x:tx([am.x,am.y],M)[0],y:tx([am.x,am.y],M)[1]};const c2=tx([tgt[0].shape.x,tgt[0].shape.y],M);
  const ang2=M.fl?-ang+M.a*0+0:ang; // reflexión: rumbo → −rumbo; luego giro M.a
  const angT=(M.fl?-ang:ang)+M.a;
  const got2=AT.inArc(am2,[{shape:{t:'c',x:c2[0],y:c2[1],r:tr}}],k,angT);C('A2');
  if(got2!==got&&tr===0&&!(Math.abs(deg-45)<0.5||Math.abs(deg-135)<0.5))V('A2','inArc '+k+' cambia bajo transformación rígida/reflexión (θ='+deg.toFixed(1)+'°)')}
 if(!['Front','Sides','Rear'].some(k=>AT.inArc(am,tgt,k,ang)))V('A2','un objetivo no está en ningún arco (θ='+deg.toFixed(1)+'°)')}

// A1b disco con radio: el motor muestrea 9 puntos del perímetro; no puede dar falsos positivos, y los falsos negativos solo se admiten en rendijas < 0,12 pulgadas
for(let i=0;i<N;i++){const am={x:30+R()*6,y:15+R()*6},ang=R()*6.28-3.14,r=0.3+R()*1.2,d=1+R()*10,th=R()*6.28;const cx=am.x+d*Math.cos(th),cy=am.y+d*Math.sin(th);
 for(const k of ['Front','Sides','Rear']){C('A1b');const got=AT.inArc(am,[{shape:{t:'c',x:cx,y:cy,r}}],k,ang);
  const ex=r2=>WEDGES[k].some(([lo,hi])=>discWedge(am.x,am.y,cx,cy,r2,lo+ang,hi+ang));const full=ex(r),shrunk=ex(Math.max(0,r-0.12));
  if(got&&!ex(r+0.001))V('A1b','inArc '+k+' acepta un disco que no toca el arco (falso positivo)');
  if(!got&&ex(r-1e-6))V('A1b','inArc '+k+' rechaza un disco que entra en el arco (r='+r.toFixed(2)+', exacto desde dic-2026)')}}
// A1c peanas poligonales: referencia por muestreo denso del contorno (2000 puntos): si un punto del contorno está a más de 0,6 grados dentro del arco, el motor debe aceptarlo; si el motor acepta, algún punto denso o el vértice de la cuña debe estar a menos de 0,6 grados de la cuña
for(let i=0;i<N/2;i++){const am={x:30+R()*6,y:15+R()*6},ang=R()*6.28-3.14,d=1.5+R()*10,th=R()*6.28;const sh=Geo.baseShape(['long','snail'][R()*2|0],am.x+d*Math.cos(th),am.y+d*Math.sin(th),R()*6.28);
 for(const k of ['Front','Sides','Rear']){C('A1c');const got=AT.inArc(am,[{shape:sh}],k,ang);let minIn=-1;const q=Math.PI/4;const marg=a=>{const r=Math.abs(wrap(a-ang));return k==='Front'?q-r:k==='Rear'?r-3*q:Math.min(r-q,3*q-r)};
  let best=-9;if(sh.t==='c'){}else{for(let e=0;e<sh.pts.length;e++){const p0=sh.pts[e],p1=sh.pts[(e+1)%sh.pts.length];for(let j=0;j<500;j++){const f=j/500,x=p0[0]+(p1[0]-p0[0])*f,y=p0[1]+(p1[1]-p0[1])*f;best=Math.max(best,marg(Math.atan2(y-am.y,x-am.x)))}}}
  const inside=best>0.6*Math.PI/180,outside=best<-0.6*Math.PI/180;if(inside&&!got)V('A1c','inArc '+k+' rechaza una peana poligonal con un punto del contorno dentro del arco');if(outside&&got)V('A1c','inArc '+k+' acepta una peana poligonal totalmente fuera del arco')}}

// ---------- A3 alcances de los datos
{const seen=new Set();const walk=o=>{if(!o||typeof o!=='object')return;if(Array.isArray(o)){o.forEach(walk);return}if(typeof o.range==='string')seen.add(o.range);if(typeof o.rng==='string')seen.add(o.rng);for(const k in o)if(typeof o[k]==='object')walk(o[k])};walk(D.units);walk(D.upgrades||{});
 for(const s of seen){C('A3');const p=AT.parseRange(s);const t=s.replace('?','');let exp=null;
  if(t==='melee')exp={min:0,max:0};else{let m;if((m=/^melee-(\d+|inf)$/.exec(t)))exp={min:0,max:m[1]==='inf'?99:+m[1]};else if((m=/^(\d+)-(\d+|inf)$/.exec(t)))exp={min:+m[1],max:m[2]==='inf'?99:+m[2]};else if((m=/^(\d+)$/.exec(t)))exp={min:1,max:+m[1]}}
  if(!exp){V('A3','cadena de alcance sin significado en el reglamento: «'+s+'» (parseRange la trata como 1-1)');continue}
  if(p.min!==exp.min||p.max!==exp.max)V('A3','parseRange(«'+s+'»)='+JSON.stringify(p)+' esperado '+JSON.stringify(exp));if(p.min>p.max)V('A3','min>max en «'+s+'»')}
 cnt.A3_cadenas_distintas=seen.size}
// ---------- A4 movimiento
{const prev=[0,0];for(const notched of [false,true]){let last=0;for(let s=1;s<=3;s++){C('A4');const L=Geo.templateLen(s,notched);if(!(L>last))V('A4','templateLen no creciente con la velocidad ('+s+',notched='+notched+')');last=L}
  for(const [s,mm] of [[1,notched?69:75],[2,notched?119:125],[3,notched?169:175]]){C('A4');if(Math.abs(Geo.templateLen(s,notched)-mm/25.4)>1e-9)V('A4','templateLen('+s+') ≠ '+mm+' mm')}
  C('A4');if(Geo.templateLen(0,notched)!==Geo.templateLen(1,notched)||Geo.templateLen(9,notched)!==Geo.templateLen(3,notched))V('A4','templateLen no se limita a velocidad 1–3')}
 for(let i=0;i<N;i++){const a0=R()*6.28-3.14,dir=R()*6.28-3.14,noRot=R()<.5;C('A4');const f=Geo.notchedFacing(a0,dir,noRot);
  if(f!==null&&!Geo.notchedOk(a0,dir,f,noRot))V('A4','notchedFacing da un rumbo que notchedOk rechaza (a0='+a0.toFixed(3)+', dir='+dir.toFixed(3)+', noRot='+noRot+')');
  const aF=R()*6.28-3.14;if(Geo.notchedOk(a0,dir,aF,noRot)&&f===null&&Math.abs(Math.abs(wrap(dir-a0))-3*Math.PI/4)>0.05)V('A4','notchedOk acepta un rumbo pero notchedFacing dice imposible');
  const dd=R()*6.28,f2=Geo.notchedFacing(a0+dd,dir+dd,noRot);if((f===null)!==(f2===null)&&Math.abs(Math.abs(wrap(dir-a0))-3*Math.PI/4)>1e-6&&Math.abs(Math.abs(wrap(dir-a0))-Math.PI/4)>1e-6)V('A4','notchedFacing no invariante al giro global');
  else if(f!==null&&f2!==null&&Math.abs(wrap(f2-dd-f))>1e-6)V('A4','notchedFacing rumbo no invariante al giro global')}
 for(let i=0;i<N/2;i++){const k=['small','medium','large','snail'][R()*4|0];const a=Geo.baseShape(k,10,10,R()*6),th=R()*6.28,d=R()*6;const b=Geo.baseShape(k,10+d*Math.cos(th),10+d*Math.sin(th),R()*6);const s=1+(R()*3|0);C('A4');
  const can=Geo.canMoveTo(a,b,s,0,false);if(can!==(Geo.gap(a,b)<=Geo.templateLen(s,false)+1e-6))V('A4','canMoveTo incoherente con gap');
  if(s<3&&Geo.canMoveTo(a,b,s,0,false)&&!Geo.canMoveTo(a,b,s+1,0,false))V('A4','más velocidad no puede quitar alcance de movimiento')}}
// ---------- A5 terreno
const rp=(cx,cy,w,h,ang)=>{const c=Math.cos(ang),s=Math.sin(ang);return[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]].map(([a,b])=>[cx+a*c-b*s,cy+a*s+b*c])};
for(let i=0;i<N;i++){const P=rp(30+R()*6,15+R()*6,1+R()*6,1+R()*4,R()*6.28);const sh=R()<.5?{t:'c',x:30+R()*8-1,y:15+R()*8-1,r:0.5+R()*1.5}:Geo.baseShape('long',30+R()*8,15+R()*8,R()*6.28);
 const M=mkM(),P2=P.map(p=>tx(p,M));const c=tx([sh.x,sh.y],M);const sh2=sh.t==='c'?{t:'c',x:c[0],y:c[1],r:sh.r}:{t:'p',x:c[0],y:c[1],pts:sh.pts.map(p=>tx(p,M))};C('A5');
 const o1=T.overlaps(sh,P),o2=T.overlaps(sh2,P2);const g=sh.t==='c'?Geo.gap(sh,{t:'p',pts:P,x:P[0][0],y:P[0][1]}):null;
 if(o1!==o2&&!(g!==null&&Math.abs(g)<1e-4))V('A5','overlaps cambia bajo transformación rígida/reflexión');
 const i1=T.inside(sh,P),i2=T.inside(sh2,P2);if(i1!==i2)V('A5','inside cambia bajo transformación rígida/reflexión');if(i1&&!o1)V('A5','inside sin overlaps');
 const a=[30+R()*6,15+R()*6],b=[a[0]+R()*10-5,a[1]+R()*10-5],w=R()*1.5;const h1=T.toolHits(a,b,w,P),h2=T.toolHits(tx(a,M),tx(b,M),w,P2);if(h1!==h2&&!(Math.abs(w)<1e-9))V('A5','toolHits cambia bajo transformación rígida/reflexión');
 if(h1&&!T.toolHits(a,b,w+0.5,P))V('A5','toolHits no monótona en el ancho de la plantilla');
 const e1=T.elev({terrain:[{poly:P,h:3,type:'obstacle',mv:'open'}]},sh),e2=T.elev({terrain:[{poly:P2,h:3,type:'obstacle',mv:'open'}]},sh2);if(e1!==e2)V('A5','elev cambia bajo transformación rígida/reflexión')}
for(let h=0;h<30;h+=0.37){C('A5');if(T.hseg(h+0.37)<T.hseg(h))V('A5','hseg no monótona en '+h)}
for(const [h,e] of [[0,1],[1,1],[6,1],[6.0001,2],[12,2],[12.5,3]])if(T.hseg(h)!==e)V('A5','hseg('+h+')='+T.hseg(h)+' esperado '+e);
const tot=Object.entries(cnt).filter(e=>/^A\d$/.test(e[0])).reduce((a,e)=>a+e[1],0);
console.log('ORÁCULO 87 (arcos, alcances, plantillas y terreno): '+tot+' comprobaciones ('+Object.entries(cnt).map(e=>e.join(' ')).join(', ')+')');
console.log(nv?'VIOLACIONES: '+nv+'\n  '+viol.join('\n  '):'SIN VIOLACIONES');
console.log('UNVERIFIED: 2');
if(process.env.LIST){console.log('  - '+edge+' objetivos a ±1° de los bordes de arco (45°/135°) no se exigen en ningún sentido: los arcos comparten la línea del borde');
  console.log('  - las longitudes de plantilla son las del mod de TTS (75/125/175 mm y 69/119/169 mm con muesca): el reglamento no da la medida')}
process.exit(nv?1:0);
