// Oráculo 308: js/geometry.js (peanas, distancias borde a borde, rangos, plantillas, campo) contra cálculo independiente por muestreo y tablas del mod/reglamento.
const path=require('path');const R=path.resolve(__dirname,'../../')+'/';const MUT=process.env.MUT==='a';
let N=0;const V=[],U=[];function chk(m,ok){N++;if(MUT&&N%61===0)ok=!ok;if(!ok)V.push(m)}
const G=require(R+'js/geometry.js');
let sd=11;const rnd=()=>{sd=(sd+0x6D2B79F5)|0;let t=Math.imul(sd^(sd>>>15),1|sd);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296};
const MM=1/25.4;
// tabla oficial de bases (mm) del mod
const T={small:[27],medium:[50],medium_vehicle:[50],large:[70],huge:[100],laat:[120],epic:[150],snail:[100,200],long:[100,175]};
for(const k in T){const b=G.BASES[k];chk('A1 base '+k+' existe',!!b&&b.length===T[k].length);if(b)T[k].forEach((mm,i)=>chk('A2 base '+k+'['+i+'] = '+mm+' mm',Math.abs(b[i]-mm*MM)<1e-9))}
chk('A3 sin bases extra no documentadas',Object.keys(G.BASES).length===Object.keys(T).length);
chk('A4 baseKey: medium + Vehicle → medium_vehicle',G.baseKey({size:'medium',type:'Ground Vehicle'})==='medium_vehicle'&&G.baseKey({size:'medium',type:'Trooper'})==='medium'&&G.baseKey({size:'large',type:'Repulsor Vehicle'})==='large');
chk('A5 constantes: SEG 6, HALF 3',G.SEG===6&&G.HALF===3);chk('A6 campos 72×36 / 36×36',G.FIELD.standard.join()==='72,36'&&G.FIELD.skirmish.join()==='36,36'&&G.FIELD.recon.join()==='36,36');
// baseShape
const c1=G.baseShape('small',5,6,0);chk('B1 peana circular: t=c y radio = mitad',c1.t==='c'&&Math.abs(c1.r-27*MM/2)<1e-9&&c1.x===5&&c1.y===6);
const p1=G.baseShape('long',10,10,0);chk('B2 peana larga: 4 vértices, LARGO a lo largo del rumbo',p1.t==='p'&&p1.pts.length===4&&(Math.max(...p1.pts.map(p=>p[0]))-Math.min(...p1.pts.map(p=>p[0]))).toFixed(4)===(175*MM).toFixed(4)&&(Math.max(...p1.pts.map(p=>p[1]))-Math.min(...p1.pts.map(p=>p[1]))).toFixed(4)===(100*MM).toFixed(4));
const p2=G.baseShape('snail',10,10,Math.PI/2);chk('B3 rumbo 90°: el largo va en Y',(Math.max(...p2.pts.map(p=>p[1]))-Math.min(...p2.pts.map(p=>p[1]))).toFixed(4)===(200*MM).toFixed(4));
chk('B4 tamaño desconocido → pequeño',G.baseShape('zzz',0,0,0).r===27*MM/2);
// muestreo independiente
function ring(S,step){const out=[];if(S.t==='c'){const n=Math.max(16,Math.ceil(2*Math.PI*S.r/step));for(let i=0;i<n;i++){const a=i/n*2*Math.PI;out.push([S.x+S.r*Math.cos(a),S.y+S.r*Math.sin(a)])}}else{const P=S.pts;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(L/step));for(let k=0;k<n;k++)out.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n])}}return out}
function inside(p,S){if(S.t==='c')return Math.hypot(p[0]-S.x,p[1]-S.y)<S.r;let w=false;const P=S.pts;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])w=!w}return w}
function bf(A,B){const a=ring(A,0.04),b=ring(B,0.04);if(a.some(p=>inside(p,B))||b.some(p=>inside(p,A)))return 0;let m=1e9;for(const p of a)for(const q of b){const d=Math.hypot(p[0]-q[0],p[1]-q[1]);if(d<m)m=d}return m}
const kinds=Object.keys(G.BASES);let dmax=0,t=0,zero=0;
for(let i=0;i<260;i++){const ka=kinds[Math.floor(rnd()*kinds.length)],kb=kinds[Math.floor(rnd()*kinds.length)];const A=G.baseShape(ka,10+rnd()*8,10+rnd()*8,rnd()*6.283),B=G.baseShape(kb,10+rnd()*16,10+rnd()*16,rnd()*6.283);
 const g=G.gap(A,B),e=bf(A,B);t++;if(g===0)zero++;dmax=Math.max(dmax,Math.abs(g-e));chk('C1 gap simétrico',Math.abs(g-G.gap(B,A))<1e-9);chk('C2 gap≥0',g>=0)}
chk('C3 gap = muestreo denso (tolerancia 0,06"; máx dif '+dmax.toFixed(3)+', '+zero+' en contacto/solape de '+t+')',dmax<0.06&&zero>5&&zero<t-30);
// overlap/contacto
const cA=G.baseShape('small',10,10,0);const cB=G.baseShape('small',10+27*MM,10,0);const cC=G.baseShape('small',10+27*MM-0.2,10,0);const cD=G.baseShape('small',10+27*MM+0.5,10,0);
chk('D1 círculos tangentes: contacto sin solape',G.inContact(cA,cB)&&!G.overlap(cA,cB));chk('D2 penetración 0,2": solape',G.overlap(cA,cC));chk('D3 separados 0,5": ni contacto ni solape',!G.inContact(cA,cD)&&!G.overlap(cA,cD));
chk('D4 tolerancia de contacto 0,02" (0,015 contacto, 0,03 no)',G.inContact(cA,G.baseShape('small',10+27*MM+0.015,10,0))&&!G.inContact(cA,G.baseShape('small',10+27*MM+0.03,10,0)));
let od=0,ot=0;for(let i=0;i<400;i++){const A=G.baseShape(kinds[Math.floor(rnd()*kinds.length)],10+rnd()*6,10+rnd()*6,rnd()*6.283),B=G.baseShape(kinds[Math.floor(rnd()*kinds.length)],10+rnd()*10,10+rnd()*10,rnd()*6.283);const e=bf(A,B);const o=G.overlap(A,B);ot++;
 // claro: separadas (gap>0.1) → sin solape; penetración clara (centro de A dentro de B y viceversa) → solape
 if(e>0.1&&o)od++;if(e===0&&inside([A.x,A.y],B)&&inside([B.x,B.y],A)&&!o)od++}
chk('D5 overlap coherente con el muestreo en casos claros ('+ot+' pares, '+od+' discrepancias)',od===0);
// rangos
const bands=[[0,0],[0.02,0],[0.021,1],[3,1],[6,1],[6.0000001,1],[6.01,2],[12,2],[12.01,3],[24,4],[24.01,5],[30,5],[30.01,6],[100,6]];
for(const [d,e] of bands)chk('E1 rangeBand('+d+')='+e,G.rangeBand(d)===e);
const cs=(x)=>G.baseShape('small',x,10,0),r0=27*MM;
for(const n of [1,2,3,4,5]){chk('E2 withinRange '+n+': justo en el límite',G.withinRange(cs(10),cs(10+r0+n*6),n));chk('E3 withinRange '+n+': 0,01" fuera',!G.withinRange(cs(10),cs(10+r0+n*6+0.01),n))}
chk('E4 withinHalf 3"',G.withinHalf(cs(10),cs(10+r0+3))&&!G.withinHalf(cs(10),cs(10+r0+3.01)));
chk('E5 cohesión: todos a ≤3" del líder',G.cohesionOk(cs(10),[cs(12),cs(10+r0+3)])&&!G.cohesionOk(cs(10),[cs(12),cs(10+r0+3.2)])&&G.cohesionOk(cs(10),[]));
// plantillas
for(const [sp,mm] of [[1,75],[2,125],[3,175]]){chk('F1 templateLen('+sp+')='+mm+' mm',Math.abs(G.templateLen(sp,false)-mm*MM)<1e-9)}
for(const [sp,mm] of [[1,69],[2,119],[3,169]])chk('F2 templateLen('+sp+',muesca)='+mm+' mm',Math.abs(G.templateLen(sp,true)-mm*MM)<1e-9);
chk('F3 velocidad fuera de 1..3 se acota',G.templateLen(0,false)===G.templateLen(1,false)&&G.templateLen(9,false)===G.templateLen(3,false)&&G.templateLen(2.4,false)===G.templateLen(2,false));
const L2=G.templateLen(2,false);chk('F4 canMoveTo: justo en el límite sí, +0,05 no',G.canMoveTo(cs(10),cs(10+r0+L2),2)&&!G.canMoveTo(cs(10),cs(10+r0+L2+0.05),2));
chk('F5 canMoveTo con modificador de velocidad (+1 → plantilla 3)',G.canMoveTo(cs(10),cs(10+r0+G.templateLen(3,false)),2,1)&&!G.canMoveTo(cs(10),cs(10+r0+G.templateLen(3,false)),2,0));
// giros
for(let i=0;i<80;i++){const a=(rnd()-.5)*40;const w=G.wrapA(a);chk('G1 wrapA en (−π,π] y congruente',w>-Math.PI-1e-9&&w<=Math.PI+1e-9&&Math.abs(Math.sin(w)-Math.sin(a))<1e-9&&Math.abs(Math.cos(w)-Math.cos(a))<1e-9)}
chk('G2 notchedFacing sin límite: dirección dentro de ±90° → mira a la dirección',G.notchedFacing(0,0.5,false)===0.5);
chk('G3 notchedFacing: más de 135° → imposible',G.notchedFacing(0,Math.PI*0.8,false)===null);
chk('G4 notchedFacing sin rotación: ≤45° válido, >45° nulo',G.notchedFacing(0,0.3,true)!==null&&G.notchedFacing(0,0.9,true)===null);
chk('G5 notchedOk: recto siempre válido',G.notchedOk(0,0,0,false)===true);chk('G6 notchedOk: giro de >45° entre dirección y rumbo final inválido',G.notchedOk(0,0,1.0,false)===false);
// campo
const f=(x,y,fm,k)=>G.inField(G.baseShape(k||'small',x,y,0),fm);
chk('H1 dentro del campo estándar',f(36,18));chk('H2 pegado al borde (peana dentro)',f(27*MM/2,18)&&f(72-27*MM/2,18));chk('H3 un poco fuera',!f(0.3,18)&&!f(72.1,18));
chk('H4 escaramuza 36×36 corta el campo',f(30,18,'skirmish')&&!f(40,18,'skirmish')&&!f(18,37,'recon'));
chk('H5 peana poligonal: todas las esquinas dentro',f(10,10,'standard','long')&&!f(0.5,10,'standard','long'));
U.push('Distancias comprobadas por muestreo (paso 0,04") y tolerancia 0,06"; solape poligonal en casos claros solo; límite de codo 90° de la herramienta articulada es un SUPUESTO del propio código (el reglamento no lo da)');
const out=['ORÁCULO 308 (geometry.js): '+N+' comprobaciones',V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES'];V.slice(0,40).forEach(v=>out.push('  '+v));
out.push('UNVERIFIED: '+U.length);if(process.env.LIST)U.forEach(u=>out.push('  - '+u));console.log(out.join('\n'));
