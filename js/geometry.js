(function(root){
// Unidades: pulgadas. Campo estándar 72x36. Range n = hasta 6n"; Half-Range = 3"; Melee = contacto.
const SEG=6, HALF=3, SPEED_LEN=75/25.4; // SPEED_LEN: solo referencia (herramienta de velocidad 1); usar templateLen
const FIELD={standard:[72,36],skirmish:[36,36],recon:[36,36]};
// Bases en pulgadas (ancho,largo). circle si h===undefined. VALORES APROXIMADOS: verificar con tabla de bases oficial.
const MM=1/25.4;
// Bases en pulgadas. FUENTE: tabla del propio mod de TTS (rangeRulers: small 27mm, medium 50mm, large 70mm, huge 100mm, laat 120mm, epic 150mm, long 100x175mm, snail 100x200mm) y su fórmula de plantilla ((herramienta - muesca + base)/2) que reproduce exactamente aStart de cada tamaño. (Antes: medium 40mm y snail 100x150mm, valores de memoria.)
const BASES={small:[27*MM],medium:[50*MM],medium_vehicle:[50*MM],large:[70*MM],huge:[100*MM],laat:[120*MM],epic:[150*MM],snail:[100*MM,200*MM],long:[100*MM,175*MM]};
function baseKey(unit){const s=unit.size;if(s==='medium'&&/Vehicle$/.test((unit.type||'').trim()))return 'medium_vehicle';return s}
function baseShape(size,x,y,ang){ // devuelve {type,...}
 const b=BASES[size]||BASES.small;
 if(b.length===1)return {t:'c',x,y,r:b[0]/2};
 // b=[ancho,largo]. El frente (rumbo = ang) es el eje X local, así que el LARGO va a lo largo del rumbo y el ANCHO de través (antes iba al revés y la peana salía girada 90° respecto al modelo)
 const [w,h]=b,c=Math.cos(ang||0),s=Math.sin(ang||0),hw=w/2,hh=h/2;
 const pts=[[-hh,-hw],[hh,-hw],[hh,hw],[-hh,hw]].map(([px,py])=>[x+px*c-py*s,y+px*s+py*c]);
 return {t:'p',pts,x,y};}
const dp_=(p,q,r)=>{const vx=r[0]-q[0],vy=r[1]-q[1],L=vx*vx+vy*vy;let t=L?((p[0]-q[0])*vx+(p[1]-q[1])*vy)/L:0;t=Math.max(0,Math.min(1,t));return Math.hypot(p[0]-(q[0]+t*vx),p[1]-(q[1]+t*vy))};
const cr_=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);
function segDist(a,b,c,d){ // distancia mínima entre segmentos ab y cd (funciones auxiliares fuera: no se crean closures en cada llamada, mismo resultado bit a bit)
 const o1=cr_(a,b,c),o2=cr_(a,b,d),o3=cr_(c,d,a),o4=cr_(c,d,b);
 if(o1*o2<0&&o3*o4<0)return 0;
 return Math.min(dp_(a,c,d),dp_(b,c,d),dp_(c,a,b),dp_(d,a,b));}
function inPoly(p,pts){let ins=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){const a=pts[i],b=pts[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])ins=!ins}return ins}
function polyDist(P,Q){let m=Infinity;for(let i=0;i<P.length;i++)for(let j=0;j<Q.length;j++)m=Math.min(m,segDist(P[i],P[(i+1)%P.length],Q[j],Q[(j+1)%Q.length]));
 if(inPoly(P[0],Q)||inPoly(Q[0],P))return 0;return m}
function pointPolyDist(p,P){if(inPoly(p,P))return 0;let m=Infinity;for(let i=0;i<P.length;i++)m=Math.min(m,segDist(p,p,P[i],P[(i+1)%P.length]));return m}
// distancia borde a borde entre dos bases (0 = contacto/solape)
function gap(A,B){
 if(A.t==='c'&&B.t==='c')return Math.max(0,Math.hypot(A.x-B.x,A.y-B.y)-A.r-B.r);
 if(A.t==='c')return Math.max(0,pointPolyDist([A.x,A.y],B.pts)-A.r);
 if(B.t==='c')return gap(B,A);
 return polyDist(A.pts,B.pts);}
const EPS=1e-6;
const inContact=(A,B)=>gap(A,B)<=EPS+0.02;
function rangeBand(d){ // 0 = melee/contacto, 1..5, 6 = más allá de Range 5
 if(d<=0.02)return 0; const n=Math.ceil((d-EPS)/SEG);return n>5?6:n}
const withinRange=(A,B,n)=>gap(A,B)<=n*SEG+EPS;
const withinHalf=(A,B)=>gap(A,B)<=HALF+EPS;
function inField(shape,fmt){const [W,H]=FIELD[fmt||'standard'];
 const pts=shape.t==='c'?[[shape.x-shape.r,shape.y-shape.r],[shape.x+shape.r,shape.y+shape.r]]:shape.pts;
 return pts.every(([x,y])=>x>=-EPS&&y>=-EPS&&x<=W+EPS&&y<=H+EPS)}
// Movimiento estándar (línea recta/articulada): el hueco borde-a-borde entre base inicial y final <= longitud plantilla
// Longitud útil de las herramientas de movimiento (distancia entre bordes de peana inicio-fin en línea recta), de la fórmula del mod de TTS
// ((tool - notch + base)*0.5)/25.4: peana pequeña 75/125/175 mm; peanas con muesca 69/119/169 mm.
const TOOL_MM={small:[75,125,175],notched:[69,119,169]};
function templateLen(speed,notched){const s=Math.max(1,Math.min(3,Math.round(speed)));return TOOL_MM[notched?'notched':'small'][s-1]/25.4}
// Peanas con muesca (p.26): giro previo <=90°, la herramienta sale de la muesca frontal y la peana acaba paralela a su último tramo.
// Herramienta de 2 tramos con codo: rumbo inicial h0, final h0+b, desplazamiento ~h0+b/2. SUPUESTO: codo |b|<=90° (el reglamento no da el límite).
const wrapA=a=>{a=(a+Math.PI)%(2*Math.PI);if(a<0)a+=2*Math.PI;return a-Math.PI};
function notchedOk(ang0,dir,angF,noRot){const E=0.02;return Math.abs(wrapA(angF-dir))<=Math.PI/4+E&&Math.abs(wrapA(2*dir-angF-ang0))<=(noRot?0:Math.PI/2)+E}
function notchedFacing(ang0,dir,noRot){const d=wrapA(dir-ang0);if(noRot)return Math.abs(d)<=Math.PI/4+1e-9?wrapA(2*dir-ang0):null;if(Math.abs(d)<=Math.PI/2)return dir;if(Math.abs(d)>3*Math.PI/4+1e-9)return null;const h0=ang0+Math.sign(d)*Math.PI/2;return wrapA(2*dir-h0)}
function canMoveTo(startShape,endShape,speed,mod,notched){const L=templateLen(Math.max(1,speed+(mod||0)),notched);return gap(startShape,endShape)<=L+EPS}
// Cohesión: cada miniatura a <= Half-Range del líder
function cohesionOk(leader,others){return others.every(o=>withinHalf(leader,o))}
// penetración real (>0.02"): el contacto de bases NO cuenta como solape
function crossSeg(a,b,c,d){const o=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);return o(a,b,c)*o(a,b,d)<0&&o(c,d,a)*o(c,d,b)<0}
function overlap(A,B){const E=0.02;
 if(A.t==='c'&&B.t==='c')return Math.hypot(A.x-B.x,A.y-B.y)<A.r+B.r-E;
 if(A.t==='c')return inPoly([A.x,A.y],B.pts)||pointPolyDist([A.x,A.y],B.pts)<A.r-E;
 if(B.t==='c')return overlap(B,A);
 for(let i=0;i<A.pts.length;i++)for(let j=0;j<B.pts.length;j++)if(crossSeg(A.pts[i],A.pts[(i+1)%A.pts.length],B.pts[j],B.pts[(j+1)%B.pts.length]))return true;
 const deep=(P,Q)=>P.some(p=>inPoly(p,Q)&&pointPolyDist(p,Q)===0&&Math.min(...Q.map((q,k)=>segDist(p,p,q,Q[(k+1)%Q.length])))>E);
 return deep(A.pts,B.pts)||deep(B.pts,A.pts)}
const API={wrapA,notchedOk,notchedFacing,overlap,baseKey,SEG,HALF,SPEED_LEN,FIELD,BASES,baseShape,gap,inContact,rangeBand,withinRange,withinHalf,inField,templateLen,canMoveTo,cohesionOk,segDist,polyDist};
if(typeof module!=='undefined')module.exports=API;else root.Geo=API;
})(this);
