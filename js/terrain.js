(function(root){
const Geo=(typeof require!=='undefined')?require('./geometry.js'):root.Geo;
/* Modelo de terreno (pp.13, 26-28 del reglamento).
   Cada pieza: {id,poly,h (pulgadas),type:'scatter'|'area'|'obstacle', mv:'open'|'difficult'|'impassable', cover, blocks}
   Altura en segmentos de la Range Tool: el segmento donde queda la parte superior (SEG=6").
   - Difícil: reduce 1 la Velocidad (mín. 1) si la unidad empieza/acaba con una miniatura dentro o la plantilla la solapa.
   - Impasable: no se puede atravesar ni terminar encima (Repulsor sí; Jump puede solapar con la plantilla, no terminar).
   - Obstáculo: Standard Move si la altura relativa <= Silueta; si no, Climb (Velocidad 1, hasta altura 1; 2 con Expert Climber/Scale).
   La altura de una miniatura (elevación) es la del obstáculo en el que está completamente apoyada. */
const SEG=6,SIL={small:1.65,large:2.707}; // plantillas Small / Large (mod de TTS); vehículos: altura del casco (def.sil)
const hseg=h=>Math.max(1,Math.ceil((h||0)/SEG-1e-9));
const eps=1e-6;
function inPoly(p,P){let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
function samplePts(s){const out=[[s.x,s.y]];if(s.t==='c'){for(let k=0;k<8;k++){const a=k*Math.PI/4;out.push([s.x+s.r*Math.cos(a),s.y+s.r*Math.sin(a)])}}else for(const p of s.pts)out.push(p);return out}
function distPoly(p,P){if(inPoly(p,P))return 0;let d=Infinity;for(let i=0;i<P.length;i++)d=Math.min(d,Geo.segDist(p,p,P[i],P[(i+1)%P.length]));return d}
// ¿la peana toca/solapa el polígono?
function overlaps(s,P){const pts=samplePts(s);if(pts.some(p=>inPoly(p,P)))return true;if(s.t==='c')return distPoly([s.x,s.y],P)<=s.r+eps;
 for(let i=0;i<s.pts.length;i++)for(let j=0;j<P.length;j++)if(Geo.segDist(s.pts[i],s.pts[(i+1)%s.pts.length],P[j],P[(j+1)%P.length])<=eps)return true;return P.some(q=>inPoly(q,s.pts))}
// ¿la peana está COMPLETAMENTE dentro del polígono (tolerancia de contacto 0.02")? Exacto: círculo = centro dentro y distancia al borde >= r-0.02; polígono convexo = vértices dentro y ningún vértice del terreno dentro de la peana
const inside=(s,P)=>{if(s.t==='c')return (inPoly([s.x,s.y],P)||distPoly([s.x,s.y],P)<=0.02)&&(function(){let m=Infinity;for(let i=0;i<P.length;i++)m=Math.min(m,Geo.segDist([s.x,s.y],[s.x,s.y],P[i],P[(i+1)%P.length]));return m})()>=s.r-0.02-1e-9;
 return s.pts.every(p=>inPoly(p,P)||distPoly(p,P)<=0.02)&&!P.some(q=>inPoly(q,s.pts)&&Geo.gap({t:'c',x:q[0],y:q[1],r:0},s)===0&&(function(){let m=Infinity;for(let i=0;i<s.pts.length;i++)m=Math.min(m,Geo.segDist(q,q,s.pts[i],s.pts[(i+1)%s.pts.length]));return m})()>0.02)};
// ¿el corredor de la plantilla (segmento a-b con semiancho w) solapa el polígono?
function hull(P){P=P.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);const lo=[],up=[];for(const p of P){while(lo.length>=2&&cr(lo[lo.length-2],lo[lo.length-1],p)<=0)lo.pop();lo.push(p)}for(const p of P.slice().reverse()){while(up.length>=2&&cr(up[up.length-2],up[up.length-1],p)<=0)up.pop();up.push(p)}lo.pop();up.pop();return lo.concat(up)}
function toolHits(a,b,w,P){if(inPoly(a,P)||inPoly(b,P))return true;for(let i=0;i<P.length;i++)if(Geo.segDist(a,b,P[i],P[(i+1)%P.length])<=w+eps)return true;return false}
const feats=S=>(S.terrain||[]).filter(t=>t&&t.poly&&!t.barricade);
const mvOf=(t,cls)=>(cls&&t.mvc&&t.mvc[cls])||t.mv||'open'; // cls: 'g' vehículo terrestre, 'r' repulsor (reglas por clase de la descripción de la pieza); Trooper = mv
const isObst=t=>t.type==='obstacle'&&mvOf(t)!=='impassable';
// elevación (pulgadas) de una peana: altura del obstáculo transitable sobre el que está completamente apoyada
function elev(S,s){let z=0;for(const t of feats(S)){if(!isObst(t))continue;if(inside(s,t.poly))z=Math.max(z,t.h||0)}return z}
// altura de la peana para Death From Above: mayor altura de terreno que no sea área que solapa la peana
function overlapHeights(S,s){const o=[];for(const t of feats(S)){if(t.type==='area')continue;if(overlaps(s,t.poly))o.push(t.h||0)}return o}
function silH(D,u){const d=D.units[u.def];const ty=(d.type||'').trim();if(/Vehicle$/.test(ty)&&d.sil)return d.sil;return(/^(Creature|Emplacement|Heavy)( Droid)? Trooper$/.test(ty)||!/Trooper$/.test(ty)||(d.size&&d.size!=='small'))?SIL.large:SIL.small}
/* analiza un Movimiento. Devuelve {error} o {cap,climb,z:[elevaciones finales]}.
   ctx: {key,notched,utype,hasK,start:{x,y,shape}|null,shapes,live,a,jumpX,climbingVeh,ignoreDiff,repulsor,trooper} */
function analyze(D,S,u,ctx){const T=feats(S);const out={cap:null,climb:false};if(!T.length)return out;
 const a=ctx.a,{shapes,live}=ctx;const L=shapes[live[0]];const sil=silH(D,u);
 const start=ctx.start;const z0=start?elev(S,start.shape):0;
 const jx=ctx.jumpX?ctx.jumpX*SEG:0;
 let diff=false,needClimb=false;const lr=L.t==='c'?L.r:Math.max(...L.pts.map(p=>Math.hypot(p[0]-L.x,p[1]-L.y)));
 const A=start?[start.shape.x,start.shape.y]:null,B=[L.x,L.y];
 // Peanas rectangulares (snail/long/laat…): barrido exacto = casco convexo de la peana inicial, la final y la peana orientada según el rumbo en ambos extremos (antes: círculo circunscrito, que bloqueaba pasos por los que la peana sí cabe)
 let sweep=null;if(start&&L.t==='p'&&start.shape.pts){const hd=Math.atan2(B[1]-A[1],B[0]-A[0]);const dim=Math.max(...L.pts.map(p=>Math.hypot(p[0]-L.x,p[1]-L.y)));const sh=start.shape.pts,e=L.pts;
  const ll=Math.hypot(L.pts[1][0]-L.pts[0][0],L.pts[1][1]-L.pts[0][1]),ww=Math.hypot(L.pts[2][0]-L.pts[1][0],L.pts[2][1]-L.pts[1][1]); // largo (a lo largo del rumbo) y ancho
  const rect=(cx,cy,a)=>{const c=Math.cos(a),s2=Math.sin(a),hl=ll/2,hw=ww/2;return [[-hl,-hw],[hl,-hw],[hl,hw],[-hl,hw]].map(([px,py])=>[cx+px*c-py*s2,cy+px*s2+py*c])};
  const heading=Math.hypot(B[0]-A[0],B[1]-A[1])>1e-6?hd:null;const pts=sh.concat(e);if(heading!==null)for(const q of [A,B])pts.push(...rect(q[0],q[1],heading));
  sweep=hull(pts)}
 const pass=ctx.passSeg||0; // FAQ: Speeder X mueve sobre/termina en terreno de altura <= X; Hover: Air X ignora terreno de altura <= X
 for(const t of T){const mv=mvOf(t,ctx.cls);const toolHit=A?(sweep?Geo.polyDist(sweep,t.poly)<=eps:toolHits(A,B,lr,t.poly)):false;if(pass&&hseg(t.h)<=pass&&(ctx.hoverAir||mvOf(t,ctx.cls)!=='difficult')){continue}
  const endIn=live.some(i=>overlaps(shapes[i],t.poly));
  const startIn=start&&start.minis?start.minis.some(s=>overlaps(s,t.poly)):false;
  if(!toolHit&&!endIn&&!startIn)continue;
  if(mv==='difficult'&&(toolHit||endIn||startIn))diff=true;
  if(mv==='impassable'){if(ctx.repulsor&&!(t.mvc&&t.mvc.r==='impassable'))continue;
   if(a.jump){if(endIn)return {error:'Jump: no puede terminar sobre terreno impasable'};if((t.h||0)-z0>jx+eps)return {error:'Jump: el terreno impasable es demasiado alto'};continue}
   if(toolHit||endIn)return {error:'terreno impasable: no se puede atravesar ni terminar encima'};continue}
  if(isObst(t)){const rel=(t.h||0)-z0;
   if(a.jump&&rel<=jx+eps)continue;
   if(rel<=sil+eps){ // Standard Move: se puede solapar / subir si no supera la Silueta
    continue}
   // más alto que la Silueta: hay que hacer un Climb
   if(!toolHit&&!endIn)continue;
   needClimb=true;
   if(!a.climb)return {error:'obstáculo más alto que la Silueta: debe hacer un Climb'};
   const mx=ctx.climbMax*SEG;if(rel>mx+eps)return {error:'el obstáculo es demasiado alto para el Climb (altura máx. '+ctx.climbMax+')'}}}
 // apoyo completo en obstáculos (Trooper): no pueden quedar colgando
 if(ctx.trooper){for(const t of T){if(!isObst(t)||(pass&&hseg(t.h)<=pass))continue;for(const i of live){if(overlaps(shapes[i],t.poly)&&!inside(shapes[i],t.poly)&&(t.h||0)>0.01)return {error:'una miniatura Trooper debe apoyarse completamente en el obstáculo (no puede quedar colgando)'}}}}
 // cambio de elevación y cohesión vertical
 const z=live.map(i=>elev(S,shapes[i]));const zL=z[0];
 const dz=Math.abs(zL-z0);
 if(a.climb){if(ctx.climbMax==null)return {error:'esta unidad no puede hacer Climb'};if(dz>ctx.climbMax*SEG+eps)return {error:'Climb: cambio de altura superior al máximo'}}
 else if(!(a.jump&&dz<=jx+eps)&&!(pass&&dz<=pass*SEG+eps)&&dz>sil+eps)return {error:'cambio de altura mayor que la Silueta: debe hacer un Climb'};
 for(const zz of z)if(!(pass&&Math.abs(zz-zL)<=pass*SEG+eps)&&Math.abs(zz-zL)>sil+eps)return {error:'cohesión: cada miniatura debe estar a una distancia vertical del líder no mayor que su Silueta'};
 if(a.climb)out.climb=true;
 out.diff=diff&&!ctx.ignoreDiff;out.z=z;out.needClimb=needClimb;return out}
const CAT=[{"k":"rock_s1","name":"Roca peque\u00f1a","type":"scatter","mv":"open","cover":"light","h":0.6,"max":3,"model":"S_rock_s1","hull":[[-1.14,0.27],[-1.11,-0.45],[-1.01,-0.93],[-0.26,-1.4],[0.74,-1.14],[1.14,-0.2],[0.89,0.64],[0.05,1.4],[-0.7,1.17]]},{"k":"rock_l3","name":"Pila de rocas grande (A)","type":"obstacle","mv":"open","cover":"heavy","h":2.36,"max":2,"model":"S_rock_l3","hull":[[-5.62,1.75],[-4.81,-1.64],[-3.87,-2.81],[0.77,-5.18],[4.15,-5.44],[5.62,-1.9],[3.26,2.41],[0.11,4.91],[-1.49,5.59],[-4.86,4.55]]},{"k":"rock_l4","name":"Pila de rocas grande (B)","type":"obstacle","mv":"open","cover":"heavy","h":2.27,"max":2,"model":"S_rock_l4","hull":[[-6.86,1.48],[-4.12,-5.06],[-3.07,-6.31],[0.11,-7.78],[5.56,-6.52],[6.86,-3.1],[4.27,7.23],[2.94,7.78],[-0.12,7.29],[-4.46,5.17]]},{"k":"shelf1","name":"Repisa rocosa baja","type":"area","mv":"difficult","cover":"light","h":0.55,"max":2,"model":"S_shelf1","hull":[[-3.63,4.1],[-3.26,-3.45],[-2.78,-4.85],[-1.47,-5.51],[3.1,-4.22],[3.63,-1.82],[3.44,2.54],[2.17,4.87],[-2.98,5.51],[-3.53,5.07]]},{"k":"shelf2","name":"Repisa rocosa alta","type":"obstacle","mv":"open","cover":"heavy","h":2.84,"max":1,"model":"S_shelf2","hull":[[-6.47,-7.44],[-5.65,-9.86],[-0.89,-12.42],[4.03,-10.35],[5.67,-5.35],[6.47,7.0],[4.73,11.6],[-0.46,12.12],[-3.1,10.63],[-4.63,7.89]]},{"k":"container","name":"Contenedor de carga","type":"obstacle","mv":"open","cover":"heavy","h":3.23,"max":3,"model":"S_container","hull":[[-1.61,-2.85],[-1.24,-3.81],[1.24,-3.81],[1.61,-2.85],[1.61,2.85],[1.53,3.43],[1.24,3.81],[-1.24,3.81],[-1.53,3.43],[-1.61,2.85]]},{"k":"bridge","name":"Puente","type":"obstacle","mv":"open","cover":"light","h":1.36,"max":2,"model":"S_bridge","hull":[[-2.09,-2.48],[-1.64,-3.57],[0.49,-3.58],[1.65,-3.57],[2.09,-2.48],[2.09,2.48],[1.65,3.57],[-0.48,3.58],[-1.64,3.57],[-2.09,2.48]]},{"k":"sandbags","name":"Sacos de arena","type":"scatter","mv":"open","cover":"heavy","h":1.64,"max":3,"model":"S_sandbags","hull":[[-4.27,2.7],[-4.21,1.23],[-4.01,-2.16],[-3.83,-2.53],[-0.69,-2.76],[2.19,-2.56],[4.23,-2.33],[4.27,-2.27],[4.2,-1.47],[-3.47,2.76]]},{"k":"pipe1","name":"Tuber\u00eda vertical grande","type":"obstacle","mv":"impassable","cover":"heavy","h":11.82,"max":2,"model":"S_pipe1","hull":[[-1.76,1.1],[-1.71,-1.77],[0.33,-1.77],[0.7,-1.67],[1.41,-1.38],[1.76,-0.27],[1.76,0.96],[0.58,1.73],[0.41,1.77],[-1.76,1.77]]},{"k":"pipe2","name":"Tuber\u00eda grande","type":"obstacle","mv":"impassable","cover":"heavy","h":6.79,"max":2,"model":"S_pipe2","hull":[[-2.39,-0.73],[-2.02,-0.94],[-0.8,-0.94],[2.02,-0.64],[2.39,-0.0],[2.02,0.63],[1.66,0.73],[-0.8,0.94],[-2.02,0.94],[-2.39,0.73]]},{"k":"pit","name":"Foso (sin cobertura)","type":"area","mv":"open","cover":"none","h":0.1,"max":1,"model":"S_pit","hull":[[2.77,1.15],[1.15,2.77],[-1.15,2.77],[-2.77,1.15],[-2.77,-1.15],[-1.15,-2.77],[1.15,-2.77],[2.77,-1.15]]},{"k":"b_wall","name":"Muro alto de piedra de Bespin","type":"obstacle","mv":"impassable","cover":"heavy","h":1.3,"max":0,"hid":true,"model":null,"hull":[[-3.0,-0.35],[3.0,-0.35],[3.0,0.35],[-3.0,0.35]]},{"k":"b_plant","name":"Jardinera divisoria","type":"obstacle","mv":"difficult","cover":"heavy","h":1.3,"max":0,"hid":true,"model":null,"hull":[[-2.0,-0.75],[2.0,-0.75],[2.0,0.75],[-2.0,0.75]]},{"k":"b_bench","name":"Banco","type":"scatter","mv":"difficult","cover":"heavy","h":0.7,"max":0,"hid":true,"model":null,"hull":[[-1.3,-0.5],[1.3,-0.5],[1.3,0.5],[-1.3,0.5]]},{"k":"b_office","name":"Oficina de Bespin","type":"obstacle","mv":"impassable","cover":"heavy","h":1.3,"max":0,"hid":true,"model":null,"hull":[[-2.5,-2.0],[2.5,-2.0],[2.5,2.0],[-2.5,2.0]]},{"k":"b_park","name":"Parque peque\u00f1o","type":"area","mv":"difficult","cover":"light","h":2.4,"max":0,"hid":true,"model":null,"hull":[[2.3,-1.7],[2.83,-1.62],[3.3,-1.38],[3.68,-1.0],[3.92,-0.53],[4.0,0.0],[3.92,0.53],[3.68,1.0],[3.3,1.38],[2.83,1.62],[2.3,1.7],[-2.3,1.7],[-2.83,1.62],[-3.3,1.38],[-3.68,1.0],[-3.92,0.53],[-4.0,0.0],[-3.92,-0.53],[-3.68,-1.0],[-3.3,-1.38],[-2.83,-1.62],[-2.3,-1.7]]}];
/* Declarar y colocar terreno (p.19): cada pieza se declara con sus reglas (tipo, movimiento, cobertura, altura) y se coloca por turnos de forma cooperativa. */
const CAT_BY=Object.fromEntries(CAT.map(c=>[c.k,c]));
const rot=(hull,x,y,ang)=>{const c=Math.cos(ang),s=Math.sin(ang);return hull.map(([px,py])=>[x+px*c-py*s,y+px*s+py*c])};
function convex(P){return P}
function satOverlap(A,B,gap){for(const P of [A,B])for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];const nx=b[1]-a[1],ny=a[0]-b[0],l=Math.hypot(nx,ny)||1;
  let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;for(const p of A){const d=(p[0]*nx+p[1]*ny)/l;a0=Math.min(a0,d);a1=Math.max(a1,d)}for(const p of B){const d=(p[0]*nx+p[1]*ny)/l;b0=Math.min(b0,d);b1=Math.max(b1,d)}
  if(a1+gap<=b0||b1+gap<=a0)return false}return true}
function segD(p,a,b){const dx=b[0]-a[0],dy=b[1]-a[1],l2=dx*dx+dy*dy||1;let t=((p[0]-a[0])*dx+(p[1]-a[1])*dy)/l2;t=Math.max(0,Math.min(1,t));return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy)}
const POI_CLEAR=1.5;
/* crea la pieza de terreno colocada en (x,y) con ángulo ang */
function make(key,x,y,ang,id,owner,ov){const c=CAT_BY[key];return {id:id||('t_'+key+'_'+Math.round(x*10)+'_'+Math.round(y*10)),poly:rot(ov?ov.hull:c.hull,x,y,ov?0:ang).map(p=>[Math.round(p[0]*100)/100,Math.round(p[1]*100)/100]),h:ov?ov.h:c.h,type:c.type,mv:c.mv,cover:c.cover,key:c.model,kind:c.k,name:c.name,cx:x,cy:y,ang,owner}}
/* comprueba si se puede colocar: dentro del campo, sin solapar otro terreno ni (con margen) los POI de la misión (en su posición y en la del borde opuesto) */
function checkPlace(S,key,x,y,ang,W,H,pois){const c=CAT_BY[key];if(!c)return 'pieza desconocida';const P=rot(c.hull,x,y,ang);
 if(P.some(p=>p[0]<0.2||p[1]<0.2||p[0]>W-0.2||p[1]>H-0.2))return 'fuera del campo';
 for(const t of S.terrain||[]){if(t.barricade)continue;if(satOverlap(P,t.poly,0))return 'solapa otra pieza de terreno'}
 for(const q of pois||[]){const pt=[q[0],q[1]];if(inPoly(pt,P))return 'cubre un POI';for(let i=0;i<P.length;i++)if(segD(pt,P[i],P[(i+1)%P.length])<POI_CLEAR)return 'demasiado cerca de un POI (el POI debe quedar en suelo libre)'}
 return null}
const MAX_PIECES=14;
// Ciudad de las Nubes (Bespin): disposición del mod (TS_Save_1.json). Campo = (posX+28, 18-posZ); ang = rotY. Formas aproximadas (mallas .obj no entregadas).
const BESPIN=[["b_office",62.26,8.13,45,[[0.94,-2.98],[2.47,-1.45],[2.76,0.8],[2.65,1.5],[2.37,2.08],[1.85,2.6],[1.12,2.94],[0.54,3.0],[-1.7,2.72],[-3.23,1.19],[-3.51,-0.92],[-3.44,-1.7],[-2.68,-2.82],[-1.59,-3.26]],6.04],["b_plant",5.15,19.61,225,[[0.06,1.13],[-0.82,0.55],[-1.45,-0.31],[-1.46,-0.81],[-1.31,-1.21],[-1.08,-1.38],[-0.77,-1.44],[-0.19,-1.31],[0.4,-0.8],[1.26,0.22],[1.43,0.84],[1.26,1.28],[1.03,1.43],[0.81,1.46]],2.44],["b_plant",35.66,8.21,225,[[0.05,1.13],[-0.82,0.56],[-1.45,-0.3],[-1.46,-0.8],[-1.35,-1.17],[-1.19,-1.32],[-0.78,-1.44],[-0.2,-1.31],[0.39,-0.79],[1.25,0.23],[1.42,0.85],[1.31,1.22],[1.03,1.43],[0.81,1.47]],2.44],["b_plant",38.93,15.32,135,[[-1.44,0.77],[-1.32,0.19],[-0.8,-0.4],[0.22,-1.26],[0.84,-1.43],[1.21,-1.31],[1.38,-1.12],[1.46,-0.81],[1.35,-0.5],[1.12,-0.06],[0.55,0.81],[-0.31,1.45],[-1.03,1.42],[-1.3,1.22]],2.44],["b_plant",41.18,29.43,135,[[-1.44,0.77],[-1.32,0.19],[-0.8,-0.4],[0.22,-1.26],[0.84,-1.43],[1.21,-1.31],[1.42,-1.03],[1.46,-0.81],[1.12,-0.06],[0.55,0.82],[-0.31,1.45],[-0.81,1.46],[-1.17,1.34],[-1.37,1.11]],2.44],["b_plant",54.43,6.88,225,[[0.06,1.13],[-0.81,0.55],[-1.45,-0.31],[-1.45,-0.81],[-1.31,-1.21],[-1.08,-1.38],[-0.77,-1.44],[-0.19,-1.32],[0.4,-0.8],[1.26,0.22],[1.43,0.84],[1.26,1.28],[1.03,1.43],[0.8,1.46]],2.44],["b_plant",67.94,17.16,225,[[0.06,1.12],[-0.81,0.55],[-1.45,-0.31],[-1.45,-0.81],[-1.34,-1.17],[-1.11,-1.37],[-0.77,-1.44],[-0.19,-1.32],[0.4,-0.8],[1.26,0.22],[1.43,0.84],[1.31,1.21],[1.12,1.38],[0.81,1.46]],2.44],["b_park",57.79,21.82,315,[[-2.24,2.95],[-5.75,-0.81],[-6.44,-1.91],[-6.56,-4.06],[-5.3,-5.95],[-3.77,-6.62],[-0.88,-5.81],[2.24,-2.95],[5.74,0.8],[6.4,1.83],[6.5,4.26],[5.65,5.65],[3.33,6.67],[0.99,5.9]],1.28],["b_wall",46.31,10.48,45,[[-4.1,3.21],[-3.42,1.85],[1.85,-3.42],[3.33,-4.13],[3.64,-4.12],[4.05,-3.79],[4.14,-3.4],[4.02,-3.05],[3.41,-1.85],[2.14,-0.51],[-1.85,3.41],[-3.22,4.1],[-3.7,4.09],[-4.14,3.54]],3.82],["b_bench",24.98,21.31,315,[[1.39,-1.67],[1.57,-1.4],[1.59,-1.09],[1.28,-0.45],[1.05,-0.07],[0.3,0.75],[-0.5,1.31],[-1.08,1.58],[-1.5,1.53],[-1.71,1.34],[-1.81,1.06],[-1.69,0.63],[0.58,-1.64],[0.92,-1.82]],0.67],["b_wall",48.94,28.4,315,[[-4.11,-3.64],[-3.79,-4.05],[-3.4,-4.14],[-3.05,-4.02],[-1.85,-3.41],[-0.51,-2.14],[3.42,1.85],[4.1,3.22],[4.09,3.7],[3.54,4.14],[3.21,4.1],[1.85,3.42],[-3.42,-1.85],[-4.07,-3.17]],3.82],["b_wall",26.3,4.95,135,[[1.85,3.42],[0.51,2.14],[-3.42,-1.85],[-4.1,-3.21],[-4.1,-3.69],[-3.89,-3.98],[-3.54,-4.14],[-3.21,-4.1],[-1.85,-3.42],[3.42,1.85],[4.07,3.17],[4.11,3.64],[3.79,4.05],[3.4,4.15]],3.82],["b_office",7.62,31.77,315,[[-2.99,-0.94],[-1.46,-2.47],[0.79,-2.76],[2.07,-2.37],[2.59,-1.86],[2.93,-1.12],[3.0,-0.54],[2.71,1.7],[1.18,3.23],[-0.93,3.51],[-2.19,3.23],[-2.83,2.67],[-3.19,1.95],[-3.28,1.29]],6.04],["b_park",10.01,7.59,45,[[-2.22,-2.92],[-0.18,-4.29],[0.9,-4.52],[2.59,-4.18],[4.34,-2.29],[4.58,-1.04],[4.15,0.65],[0.96,3.97],[-0.18,4.48],[-1.74,4.52],[-3.09,3.92],[-4.18,2.61],[-4.47,0.44],[-3.84,-0.99]],1.27],["b_park",30.23,30.9,315,[[-3.93,0.87],[-4.42,-0.22],[-4.42,-1.93],[-2.88,-4.05],[-1.34,-4.56],[0.31,-4.31],[1.4,-3.59],[3.65,-1.34],[4.58,1.09],[3.91,3.1],[2.61,4.19],[0.73,4.52],[-0.84,3.96],[-2.21,2.93]],1.27],["b_wall",36.09,18.23,135,[[-4.56,-1.89],[-4.15,-2.43],[-2.17,-3.77],[-0.92,-3.95],[0.34,-3.76],[2.31,-2.43],[2.51,-2.23],[3.85,-0.26],[4.03,0.85],[3.86,2.25],[2.51,4.23],[2.19,4.55],[1.32,4.44],[-4.39,-1.28]],3.89],["b_bench",25.04,14.76,225,[[-1.77,-1.24],[-1.39,-1.57],[-1.08,-1.59],[-0.45,-1.28],[-0.07,-1.05],[0.75,-0.3],[1.32,0.5],[1.58,1.08],[1.53,1.5],[1.34,1.71],[1.06,1.82],[0.64,1.69],[-1.7,-0.65],[-1.81,-0.92]],0.67],["b_bench",18.73,14.69,135,[[-1.39,1.66],[-1.57,1.39],[-1.59,1.09],[-1.45,0.77],[-1.05,0.07],[-0.31,-0.75],[0.5,-1.32],[1.08,-1.58],[1.49,-1.53],[1.77,-1.21],[1.81,-0.94],[1.69,-0.64],[-0.65,1.7],[-1.01,1.81]],0.67],["b_wall",12.4,27.97,315,[[-3.85,-2.25],[-2.51,-4.24],[-2.19,-4.55],[-1.6,-4.62],[-1.32,-4.44],[4.39,1.27],[4.56,1.88],[4.15,2.42],[2.18,3.76],[0.93,3.94],[-0.33,3.76],[-2.5,2.23],[-3.85,0.26],[-4.03,-0.86]],3.89],["b_bench",18.65,21.25,45,[[1.77,1.24],[1.4,1.57],[1.09,1.59],[0.77,1.45],[0.07,1.05],[-0.75,0.31],[-1.31,-0.5],[-1.58,-1.08],[-1.53,-1.49],[-1.34,-1.71],[-1.06,-1.81],[-0.63,-1.68],[1.63,0.59],[1.78,0.81]],0.67]];
function makeMap(p,x0,id){const [nm,ty,mv,cv,x,y,ang,hull,h,ex]=p;return {id,mvc:ex&&(ex.g||ex.r)?{g:ex.g,r:ex.r}:undefined,cmax:ex&&ex.cmax,poly:rot(hull,x,y,0).map(q=>[Math.round(q[0]*100)/100,Math.round(q[1]*100)/100]),h,type:ty,mv,cover:cv,key:null,kind:'map',name:nm,cx:x,cy:y,ang,owner:undefined}}
const API={makeMap,BESPIN,CAT,CAT_BY,MAX_PIECES,rot,make,checkPlace,SEG,SIL,hseg,inPoly,overlaps,inside,toolHits,elev,overlapHeights,silH,analyze,feats,mvOf,isObst};
if(typeof module!=='undefined')module.exports=API;else root.Terrain=API;
})(this);
