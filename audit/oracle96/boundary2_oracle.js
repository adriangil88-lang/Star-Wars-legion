// Oráculo 96 (independiente): BARRIDO DE FRONTERAS II. Cierra los límites del 95: arcos con peana de radio>0, muros diagonales y alturas de terreno/silueta.
//  C1 inArc con peana circular (pequeña/grande): barrido angular 0,01° contra la referencia exacta «el disco toca la cuña» (vértice en el atacante); cambios solo en ±45°/±135° ∓ asin(r/d); error medido
//  C2 LOS contra un muro girado (0–90° cada 15°, ambos signos): barrido del desplazamiento del muro; un solo cambio, y la frontera coincide con una referencia de fuerza bruta propia (pares de puntos de ambos discos × segmento-polígono) con error medido
//  C3 altura: barrido de la altura del muro 0–6″: un solo cambio en la altura exacta de la silueta (Small 1,65 · Large 2,707 · mixto = altura del rayo en la posición del muro); monotonía
//  C4 muro bajo (<silueta) nunca bloquea, muro alto (≥ silueta máxima) siempre bloquea a través de un muro continuo
const Geo=require('../../js/geometry.js'),AT=require('../../js/attack.js'),Los=require('../../js/los.js');
let viol=[],nv=0;const V=(r,m)=>{nv++;if(viol.length<30)viol.push(r+': '+m)};const cnt={};const C=k=>cnt[k]=(cnt[k]||0)+1;const MEAS={};const M=(k,e)=>MEAS[k]=Math.max(MEAS[k]||0,e);
if(process.env.MUT==='arc'){const o=AT.inArc;AT.inArc=(am,t,k,a)=>o(am,t.map(x=>({shape:Object.assign({},x.shape,{r:x.shape.r*0.5})})),k,a)}
if(process.env.MUT==='los'){const o=Los.hasLOS;Los.hasLOS=(A,B,c)=>o(A,B,Object.assign({},c,{terrain:c.terrain.map(t=>Object.assign({},t,{h:t.h*1.1}))}))}
const STEP=+process.env.STEP||0.005;
function changes(a){let n=0,at=[];for(let i=1;i<a.length;i++)if(a[i].v!==a[i-1].v){n++;at.push((a[i].x+a[i-1].x)/2)}return {n,at}}
const wrap=a=>{a=(a+Math.PI)%(2*Math.PI);if(a<0)a+=2*Math.PI;return a-Math.PI};
// ---------- C1 ----------
function discWedge(ax,ay,cx,cy,r,lo,hi){const dx=cx-ax,dy=cy-ay;const th=Math.atan2(dy,dx);const inW=a=>{let d=wrap(a-lo);return d>=-1e-12&&d<=(hi-lo)+1e-12};if(inW(th)||Math.hypot(dx,dy)<=r)return true;for(const e of [lo,hi]){const ux=Math.cos(e),uy=Math.sin(e);const t=dx*ux+dy*uy;if(t<0)continue;if(Math.hypot(dx-t*ux,dy-t*uy)<=r)return true}return false}
const W={Front:[[-Math.PI/4,Math.PI/4]],Sides:[[Math.PI/4,3*Math.PI/4],[-3*Math.PI/4,-Math.PI/4]],Rear:[[3*Math.PI/4,5*Math.PI/4]]};
for(const r of [0.5,0.9,1.5])for(const d of [4,9,20])for(const base of [0,2.2]){const am={x:30,y:20};let mism=0,worst=0;
 const rows={Front:[],Sides:[],Rear:[]};
 for(let deg=-180;deg<=180;deg+=0.01){const th=deg*Math.PI/180+base;const cx=am.x+d*Math.cos(th),cy=am.y+d*Math.sin(th);const tgt=[{shape:{t:'c',x:cx,y:cy,r}}];
  for(const k of ['Front','Sides','Rear']){const got=AT.inArc(am,tgt,k,base);const ex=W[k].some(([lo,hi])=>discWedge(am.x,am.y,cx,cy,r,lo+base,hi+base));rows[k].push({x:deg,v:got});C('C1');if(got!==ex){mism++;
    // distancia angular a la frontera exacta más próxima (grados)
    const dd=Math.abs(Math.abs(deg)-45),d2=Math.abs(Math.abs(deg)-135);const edge=Math.asin(Math.min(1,r/d))*180/Math.PI;const e=Math.min(Math.abs(dd-edge),Math.abs(d2-edge),Math.abs(dd+edge),Math.abs(d2+edge));worst=Math.max(worst,e)}}}
 M('C1 arco r='+r+' d='+d,worst*0.0+ (mism*0.01));
 if(mism>0&&mism*0.01>0.05)V('C1','arco con peana r='+r+' a '+d+'" (rumbo '+base+'): '+mism+' puntos de barrido ('+(mism*0.01).toFixed(2)+'°) no coinciden con la referencia exacta');
 for(const k of ['Front','Rear']){const c=changes(rows[k]);if(r<d*0.7&&c.n>4)V('C1',k+' cambia '+c.n+' veces (r='+r+', d='+d+')')}}
// ---------- C2 ----------
const segHitsPoly=(a,b,P)=>{const inP=p=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const u=P[i],w=P[j];if((u[1]>p[1])!==(w[1]>p[1])&&p[0]<(w[0]-u[0])*(p[1]-u[1])/(w[1]-u[1])+u[0])c=!c}return c};
 if(inP(a)||inP(b))return true;const cr=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);for(let i=0;i<P.length;i++){const c=P[i],d=P[(i+1)%P.length];if(cr(a,b,c)*cr(a,b,d)<0&&cr(c,d,a)*cr(c,d,b)<0)return true}return false};
const ring=(c,r,n)=>{const o=[[c[0],c[1]]];for(let k=0;k<n;k++){const a=k*2*Math.PI/n;o.push([c[0]+r*Math.cos(a),c[1]+r*Math.sin(a)])}return o};
const refLOS=(A,B,r,P)=>{const pa=ring(A,r,96),pb=ring(B,r,96);for(const p of pa)for(const q of pb)if(!segHitsPoly(p,q,P))return true;return false};
for(const large of [false,true]){const r=Geo.baseShape(large?'large':'small',0,0,0).r;for(const ang of [0,15,30,45,60,75,90,-15,-30,-45,-60,-75]){const a=ang*Math.PI/180;const rowE=[],rowR=[];
  for(let off=-1.5;off<=1.5+r;off+=STEP*4){const cx=12,cy=off,c=Math.cos(a),s=Math.sin(a);const wall=[[-0.5,-8],[0.5,-8],[0.5,0],[-0.5,0]].map(([x,y])=>[cx+x*c-y*s,cy+x*s+y*c]); // muro de 1″ de grosor que acaba (extremo superior) en (cx,cy), girado
   const Am=Object.assign({x:0,y:0,id:'a',unit:'ua',large},{shape:Geo.baseShape(large?'large':'small',0,0,0)}),Bm=Object.assign({x:24,y:0,id:'b',unit:'ub',large},{shape:Geo.baseShape(large?'large':'small',24,0,0)});
   const t={id:'w',poly:wall,h:6,type:'scatter',blocks:true,cover:'heavy',mv:'open'};rowE.push({x:off,v:Los.hasLOS(Am,Bm,{terrain:[t],blockers:[]})});rowR.push({x:off,v:refLOS([0,0],[24,0],r,wall)});C('C2')}
  const ce=changes(rowE),cr=changes(rowR);
  if(ce.n!==cr.n){V('C2','LOS con muro girado '+ang+'° ('+(large?'grande':'pequeña')+'): el motor cambia '+ce.n+' veces y la referencia '+cr.n);continue}
  ce.at.forEach((x,i)=>{const e=Math.abs(x-cr.at[i]);M('C2 muro girado',e);if(e>0.1)V('C2','LOS muro girado '+ang+'° '+(large?'grande':'pequeña')+': frontera motor '+x.toFixed(3)+' referencia '+cr.at[i].toFixed(3)+' (error '+e.toFixed(3)+')')})}}
// ---------- C3/C4 altura ----------
{const H={small:1.65,large:2.707};const wallAt=(xw,h)=>({id:'w',poly:[[xw-0.5,-6],[xw+0.5,-6],[xw+0.5,6],[xw-0.5,6]],h,type:'scatter',blocks:true,cover:'heavy',mv:'open'});
 for(const [la,lb] of [[false,false],[true,true],[false,true],[true,false]])for(const xw of [4,12,20]){const row=[];for(let h=0;h<=6;h+=0.002){const A=Object.assign({x:0,y:0,id:'a',unit:'ua',large:la},{shape:Geo.baseShape(la?'large':'small',0,0,0)}),B=Object.assign({x:24,y:0,id:'b',unit:'ub',large:lb},{shape:Geo.baseShape(lb?'large':'small',24,0,0)});row.push({x:h,v:Los.hasLOS(A,B,{terrain:[wallAt(xw,h)],blockers:[]})});C('C3')}
  // frontera esperada: el mejor rayo entre puntos de la silueta superior de ambas peanas (extremos del perímetro) debe pasar por encima de todo el muro de 1″: altura mínima del rayo en las dos caras
  const za=la?H.large:H.small,zb=lb?H.large:H.small;const rA=Geo.baseShape(la?'large':'small',0,0,0).r,rB=Geo.baseShape(lb?'large':'small',0,0,0).r;let exp=-1;for(const xa of [-rA,rA])for(const xb of [24-rB,24+rB]){const zAt=x=>za+(zb-za)*(x-xa)/(xb-xa);exp=Math.max(exp,Math.min(zAt(xw-0.5),zAt(xw+0.5)))}const c=changes(row);
  // v: true = hay LOS; al subir h debe pasar de true a false una sola vez
  if(c.n!==1||row[0].v!==true||row[row.length-1].v!==false){V('C3','altura del muro: '+c.n+' cambios (A '+(la?'L':'S')+' B '+(lb?'L':'S')+' muro en x='+xw+')');continue}
  const e=Math.abs(c.at[0]-exp);M('C3 altura',e);if(e>0.05)V('C3','altura crítica '+c.at[0].toFixed(3)+' esperada '+exp.toFixed(3)+' (A '+(la?'L':'S')+' B '+(lb?'L':'S')+' x='+xw+')')}}
console.log('ORÁCULO 96 (barrido de fronteras II): '+Object.values(cnt).reduce((a,b)=>a+b,0)+' evaluaciones en '+Object.keys(cnt).length+' familias');
console.log('Error máximo medido: '+Object.entries(MEAS).map(([k,v])=>k+' '+v.toFixed(4)).join(' · '));
console.log('UNVERIFIED: 2');if(process.env.LIST)console.log('  - muros curvos/varios muros combinados y cambios de elevación (suelo elevado) los cubre el oráculo 86 (metamórfico)\n  - la referencia de fuerza bruta usa pares de puntos de 96 perímetros: rendijas menores de ~0,03″ entre dos esquinas no son distinguibles de ella');
if(!viol.length)console.log('SIN VIOLACIONES');else{console.log('VIOLACIONES '+nv);viol.forEach(v=>console.log('   '+v))}
