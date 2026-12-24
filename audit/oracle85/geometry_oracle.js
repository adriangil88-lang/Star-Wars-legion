// ORÁCULO 85 — geometría metamórfica (independiente: referencia analítica propia, SAT, sin reutilizar código de geometry.js)
// G1 solape/hueco/contacto contra referencia analítica (círculo-círculo, círculo-rectángulo, rectángulo-rectángulo SAT) en colocaciones aleatorias
// G2 contacto EXACTO construido (bases tangentes / borde con borde) girado a ángulo aleatorio: nunca solape, hueco ≈ 0, inContact
// G3 penetración construida: 0.01" (≤ tolerancia 0.02") no es solape; 0.06" sí lo es
// G4 invariancia bajo traslación, giro y reflexión de AMBAS bases; G5 simetría overlap(A,B)=overlap(B,A), gap(A,B)=gap(B,A)
// G6 monotonía: alejar una base nunca disminuye el hueco ni crea solape; G7 rangeBand coherente con el hueco (0 contacto; n=ceil(gap/6); 6 más allá de 5)
const G=require('../../js/geometry.js');
let viol=[];const v=(r,m)=>{if(viol.length<40)viol.push(r+': '+m);viol.n=(viol.n||0)+1};
let seed=+process.env.SEED||85;const R=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
const E=0.02,N=+process.env.N||6000,TOL=1e-6;
const MM=1/25.4,SIZES=Object.keys(G.BASES);
const info=k=>{const b=G.BASES[k];return b.length===1?{circ:true,r:b[0]/2}:{circ:false,w:b[0],h:b[1]}};
// referencia
const rectPts=(x,y,ang,w,h)=>{const c=Math.cos(ang),s=Math.sin(ang);return [[-h/2,-w/2],[h/2,-w/2],[h/2,w/2],[-h/2,w/2]].map(([a,b])=>[x+a*c-b*s,y+a*s+b*c])};
function satDepth(P,Q){let m=Infinity;for(const poly of [P,Q])for(let i=0;i<4;i++){const a=poly[i],b=poly[(i+1)%4];let nx=-(b[1]-a[1]),ny=b[0]-a[0];const L=Math.hypot(nx,ny);nx/=L;ny/=L;
 const pr=pp=>{let lo=1e9,hi=-1e9;for(const p of pp){const d=p[0]*nx+p[1]*ny;lo=Math.min(lo,d);hi=Math.max(hi,d)}return[lo,hi]};
 const [a1,a2]=pr(P),[b1,b2]=pr(Q);const o=Math.min(a2,b2)-Math.max(a1,b1);if(o<m)m=o}
 return m} // >0 solapan, <0 separados (valor = -separación mínima por eje)
function refPtRect(px,py,x,y,ang,w,h){const c=Math.cos(ang),s=Math.sin(ang);const dx=px-x,dy=py-y;const lx=dx*c+dy*s,ly=-dx*s+dy*c;const qx=Math.max(-h/2,Math.min(h/2,lx)),qy=Math.max(-w/2,Math.min(w/2,ly));const inside=Math.abs(lx)<=h/2&&Math.abs(ly)<=w/2;
 const d=Math.hypot(lx-qx,ly-qy);if(!inside)return d;return -Math.min(h/2-Math.abs(lx),w/2-Math.abs(ly))} // negativo = profundidad dentro
function mk(k,x,y,ang){return G.baseShape(k,x,y,ang)}
// distancia/penetración de referencia entre dos bases; devuelve {pen,gap}: pen>0 profundidad de solape, gap>=0 separación (aprox. para rect-rect = SAT si separadas por eje; sólo se usa pen)
function ref(ka,xa,ya,aa,kb,xb,yb,ab){const A=info(ka),B=info(kb);
 if(A.circ&&B.circ){const d=Math.hypot(xa-xb,ya-yb)-A.r-B.r;return d<0?{pen:-d,gap:0}:{pen:0,gap:d}}
 if(A.circ||B.circ){const[c,r,k,x,y,ang,o]=A.circ?[[xa,ya],A.r,kb,xb,yb,ab,B]:[[xb,yb],B.r,ka,xa,ya,aa,A];const d=refPtRect(c[0],c[1],x,y,ang,o.w,o.h)-r;return d<0?{pen:-d,gap:0}:{pen:0,gap:d}}
 const P=rectPts(xa,ya,aa,A.w,A.h),Q=rectPts(xb,yb,ab,B.w,B.h);const s=satDepth(P,Q);if(s>0)return{pen:s,gap:0};let m=Infinity;const ve=(X,Y)=>{for(const p of X)for(let i=0;i<4;i++){const a=Y[i],b=Y[(i+1)%4];const dx=b[0]-a[0],dy=b[1]-a[1];let t=((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy);t=Math.max(0,Math.min(1,t));m=Math.min(m,Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy))}};ve(P,Q);ve(Q,P);return{pen:0,gap:m}}
let cnt={g1:0,g2:0,g3:0,g4:0,g5:0,g6:0,g7:0},band=0,gapSkip=0;
// G1
for(let i=0;i<N;i++){const ka=SIZES[R()*SIZES.length|0],kb=SIZES[R()*SIZES.length|0];const xa=10+R()*8,ya=10+R()*8,aa=R()*6.2832;const rr=R()*(R()<.5?3:8),th=R()*6.2832;const xb=xa+rr*Math.cos(th),yb=ya+rr*Math.sin(th),ab=R()*6.2832;
 const A=mk(ka,xa,ya,aa),B=mk(kb,xb,yb,ab);const r=ref(ka,xa,ya,aa,kb,xb,yb,ab);cnt.g1++;
 const ov=G.overlap(A,B);
 if(r.pen>2*E&&!ov)v('G1','penetración '+r.pen.toFixed(3)+' ('+ka+'/'+kb+') no detectada como solape');
 else if(r.pen>0&&r.pen<E/2&&ov)v('G1','penetración '+r.pen.toFixed(4)+' (≤ tolerancia) detectada como solape ('+ka+'/'+kb+')');
 else if(r.pen>=E/2&&r.pen<=2*E)band++;
 if(r.pen===0&&ov)v('G1','bases separadas ('+ka+'/'+kb+') marcadas como solape');
 if(r.gap!==null&&r.gap>0){const g=G.gap(A,B);if(Math.abs(g-r.gap)>1e-6)v('G1','hueco motor '+g.toFixed(5)+' vs referencia '+r.gap.toFixed(5)+' ('+ka+'/'+kb+')')}else if(r.gap===null)gapSkip++;
 if(G.gap(A,B)<=TOL&&!(r.pen>0||(r.gap!==null&&r.gap<=TOL))&&r.gap!==null)v('G1','hueco 0 sin contacto real')}
// G2/G3 construcciones
function place(ka,kb,sepAlong,off,theta){ // A en el origen girada theta; B pegada a lo largo del eje local de A a distancia sepAlong del borde (negativo = penetra)
 const A=info(ka),B=info(kb);const aa=theta,kk=R()*3|0,ab=theta+kk*Math.PI/2;
 // dirección de contacto: eje local X de A (frente). Para rect-rect con ab alineado a 0/90/180 el borde con borde se construye por semiextensiones
 const dir=aa;const ea=A.circ?A.r:A.h/2;
 let eb;if(B.circ)eb=B.r;else eb=(kk===1)?B.w/2:B.h/2
 const dist=ea+eb+sepAlong;const cx=50,cy=20;
 const xa=cx,ya=cy,xb=cx+dist*Math.cos(dir)+off*Math.cos(dir+Math.PI/2),yb=cy+dist*Math.sin(dir)+off*Math.sin(dir+Math.PI/2);
 return{A:mk(ka,xa,ya,aa),B:mk(kb,xb,yb,ab)}}
for(let i=0;i<N;i++){const ka=SIZES[R()*SIZES.length|0],kb=SIZES[R()*SIZES.length|0];const th=R()*6.2832;const a=info(ka),b=info(kb);
 // para rect-rect sólo contacto en eje: off=0 centrado (círculos: cualquier off no hace falta)
 for(const [sep,expect] of [[0,'contact'],[-0.01,'contact'],[-0.06,'overlap'],[0.5,'free']]){
  const {A,B}=place(ka,kb,sep,0,th);const ov=G.overlap(A,B),g=G.gap(A,B);
  if(expect==='contact'){cnt.g2++;if(ov)v(sep===0?'G2':'G3',(sep===0?'contacto exacto':'penetración 0.01"')+' '+ka+'/'+kb+' ang '+th.toFixed(4)+' marcado como solape');
   if(sep===0&&(g>1e-6))v('G2','contacto exacto con hueco '+g+' ('+ka+'/'+kb+')');
   if(sep===0&&!G.inContact(A,B))v('G2','contacto exacto no es inContact ('+ka+'/'+kb+')')}
  else if(expect==='overlap'){cnt.g3++;if(!ov)v('G3','penetración 0.06" no detectada '+ka+'/'+kb+' ang '+th.toFixed(4))}
  else{cnt.g3++;if(ov||Math.abs(g-0.5)>1e-6)v('G3','separación 0.5" mal medida (hueco '+g+', solape '+ov+') '+ka+'/'+kb)}}}
// G4 invariancias, G5 simetría, G6 monotonía, G7 rangeBand
const rot=(s,c0,sn0,tx,ty,fl)=>{const f=(x,y)=>{if(fl)y=-y;return[x*c0-y*sn0+tx,x*sn0+y*c0+ty]};if(s.t==='c'){const p=f(s.x,s.y);return{t:'c',x:p[0],y:p[1],r:s.r}}return{t:'p',pts:s.pts.map(p=>f(p[0],p[1])),x:f(s.x,s.y)[0],y:f(s.x,s.y)[1]}};
for(let i=0;i<N/2;i++){const ka=SIZES[R()*SIZES.length|0],kb=SIZES[R()*SIZES.length|0];const xa=20+R()*10,ya=10+R()*10;const rr=R()*5,th=R()*6.2832;
 const A=mk(ka,xa,ya,R()*6.28),B=mk(kb,xa+rr*Math.cos(th),ya+rr*Math.sin(th),R()*6.28);
 const ov=G.overlap(A,B),g=G.gap(A,B),ic=G.inContact(A,B),rb=G.rangeBand(g);cnt.g4++;cnt.g5++;
 const ang=R()*6.28,c0=Math.cos(ang),s0=Math.sin(ang),fl=R()<.5,tx=R()*20-10,ty=R()*20-10;
 const A2=rot(A,c0,s0,tx,ty,fl),B2=rot(B,c0,s0,tx,ty,fl);
 const g2=G.gap(A2,B2);if(Math.abs(g2-g)>1e-6)v('G4','hueco no invariante bajo transformación rígida/reflexión: '+g+' vs '+g2+' ('+ka+'/'+kb+')');
 const ov2=G.overlap(A2,B2);if(ov2!==ov&&!(Math.abs(g)<0.1))v('G4','solape no invariante ('+ka+'/'+kb+') '+ov+' vs '+ov2);
 if(G.overlap(B,A)!==ov)v('G5','overlap no simétrico ('+ka+'/'+kb+')');
 if(Math.abs(G.gap(B,A)-g)>1e-9)v('G5','gap no simétrico ('+ka+'/'+kb+')');
 // G6 alejar B a lo largo de la línea de centros
 const ux=B.x-A.x,uy=B.y-A.y,L=Math.hypot(ux,uy)||1;const d=R()*2+0.01;const B3=rot(B,1,0,ux/L*d,uy/L*d,false);
 const g3=G.gap(A,B3);if(g3<g-1e-6)v('G6','alejar una base disminuyó el hueco '+g+' → '+g3+' ('+ka+'/'+kb+')');cnt.g6++;
 if(ov===false&&G.overlap(A,B3)&&g<=0)v('G6','alejar una base creó solape ('+ka+'/'+kb+')');
 // G7
 const expRB=g<=0.02?0:Math.min(6,Math.ceil((g-1e-6)/6)>5?6:Math.ceil((g-1e-6)/6));if(rb!==expRB)v('G7','rangeBand('+g.toFixed(4)+')='+rb+' esperado '+expRB);cnt.g7++;
 if(ic!==(g<=1e-6+0.02))v('G7','inContact incoherente con hueco '+g)}
// bordes de rangeBand
for(const [d,e] of [[0,0],[0.02,0],[0.0201,1],[6,1],[6.0000005,1],[6.01,2],[30,5],[30.01,6],[100,6]])if(G.rangeBand(d)!==e)v('G7','rangeBand('+d+')='+G.rangeBand(d)+' esperado '+e);
// mutación: la referencia debe distinguir (autoprueba) — penetración 0.06 con círculos
{const A=G.baseShape('small',0,0,0),B=G.baseShape('small',2*G.BASES.small[0]/2-0.06,0,0);if(!G.overlap(A,B))v('MUT','autoprueba: penetración 0.06" no detectada')}
const tot=Object.values(cnt).reduce((a,b)=>a+b,0);
console.log('ORÁCULO 85 (geometría metamórfica): '+tot+' comprobaciones ('+Object.entries(cnt).map(e=>e.join(' ')).join(', ')+')');
console.log(viol.length?'VIOLACIONES: '+(viol.n)+'\n  '+viol.join('\n  '):'SIN VIOLACIONES');
console.log('UNVERIFIED: 3');
if(process.env.LIST){console.log('  - '+band+' casos con penetración entre 0.01" y 0.04" (banda de tolerancia 0.02") no se exigen en ningún sentido');
 console.log('  - '+'');
 console.log('  - solo bases de peana circular y rectangular del juego; terreno y obstáculos de movimiento (poligonales arbitrarios) no se cubren aquí (oráculo de terreno aparte)');
 console.log('  - los contactos rect-rect CONSTRUIDOS son borde con borde paralelos; el contacto vértice-borde en ángulo se cubre solo por G1 aleatorio (hueco medido contra referencia vértice-arista)')}
process.exit(viol.length?1:0);
