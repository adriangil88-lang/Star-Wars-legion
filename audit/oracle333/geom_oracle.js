// Oráculo 333: js/geometry.js (gap, overlap, rangeBand, baseShape, templateLen, inField, notchedOk, cohesión/rango) vs cálculo independiente (muestreo de bordes, traslaciones, tablas en mm)
const path=require('path');const J=path.resolve(__dirname,'../../js')+'/';const G=require(J+'geometry.js');
const MUT=process.env.MUT==='a';let N=0;const V=[];let U=0;
function chk(m,ok){N++;if(MUT&&N%67===0)ok=!ok;if(!ok)V.push(m)}
let seed=+process.env.SEED||333;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);
const ar=P=>{let a=0;for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length];a+=p[0]*q[1]-q[0]*p[1]}return a/2};
const ccw=P=>ar(P)<0?P.slice().reverse():P;
function clip(S,C){let out=S;for(let i=0;i<C.length&&out.length;i++){const a=C[i],b=C[(i+1)%C.length],inp=out;out=[];for(let j=0;j<inp.length;j++){const p=inp[j],q=inp[(j+1)%inp.length],sp=cr(a,b,p)>=0,sq=cr(a,b,q)>=0;if(sp)out.push(p);if(sp!==sq){const d1=cr(a,b,p),d2=cr(a,b,q),t=d1/(d1-d2);out.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t])}}}return out}
const interA=(P,Q)=>{const c=clip(ccw(P),ccw(Q));return c.length<3?0:Math.abs(ar(c))};
function pin(p,P){let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
const dseg=(p,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],L=dx*dx+dy*dy;let u=L?((p[0]-a[0])*dx+(p[1]-a[1])*dy)/L:0;u=Math.max(0,Math.min(1,u));return Math.hypot(p[0]-a[0]-dx*u,p[1]-a[1]-dy*u)};
const dPoly=(p,P)=>{let d=1e9;for(let i=0;i<P.length;i++)d=Math.min(d,dseg(p,P[i],P[(i+1)%P.length]));return d};
const edgeSamples=(P,st)=>{const o=[];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/st);for(let k=0;k<n;k++)o.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n])}return o};
const circPoly=(c,n)=>{const o=[];for(let k=0;k<n;k++){const a=2*Math.PI*k/n;o.push([c.x+c.r*Math.cos(a),c.y+c.r*Math.sin(a)])}return o};
const MM=1/25.4;
// 1) baseShape: dimensiones en mm del mod (tabla independiente)
const DIM={small:[27],medium:[50],large:[70],huge:[100],laat:[120],epic:[150],snail:[100,200],long:[100,175]};
for(const k in DIM){const d=DIM[k];for(let t=0;t<6;t++){const x=rnd()*20,y=rnd()*20,a=rnd()*6.283,s=G.baseShape(k,x,y,a);
 if(d.length===1)chk('B1 '+k+': círculo r='+d[0]/2+'mm',s.t==='c'&&Math.abs(s.r-d[0]/2*MM)<1e-9&&s.x===x&&s.y===y);
 else{const L=Math.hypot(s.pts[1][0]-s.pts[0][0],s.pts[1][1]-s.pts[0][1]),Wd=Math.hypot(s.pts[2][0]-s.pts[1][0],s.pts[2][1]-s.pts[1][1]);
  chk('B2 '+k+': largo '+d[1]+'mm / ancho '+d[0]+'mm',Math.abs(L-d[1]*MM)<1e-9&&Math.abs(Wd-d[0]*MM)<1e-9);
  const hd=Math.atan2(s.pts[1][1]-s.pts[0][1],s.pts[1][0]-s.pts[0][0]);chk('B3 '+k+': el largo va a lo largo del rumbo',Math.abs(Math.atan2(Math.sin(hd-a),Math.cos(hd-a)))<1e-9);
  chk('B4 '+k+': centro en (x,y)',Math.abs((s.pts[0][0]+s.pts[2][0])/2-x)<1e-9&&Math.abs((s.pts[0][1]+s.pts[2][1])/2-y)<1e-9)}}}
// 2) templateLen (mm de la tabla del mod)
const TM={small:[75,125,175],notched:[69,119,169]};
for(const nt of [false,true])for(let sp=-1;sp<=5;sp++){const i=Math.max(1,Math.min(3,Math.round(sp)))-1;chk('T1 vel '+sp+(nt?' muesca':''),Math.abs(G.templateLen(sp,nt)-TM[nt?'notched':'small'][i]/25.4)<1e-9)}
// 3) rangeBand
for(let k=0;k<300;k++){const d=rnd()*40,e=G.rangeBand(d);if(Math.abs(d-0.02)<1e-3||[6,12,18,24,30].some(b=>Math.abs(d-b)<1e-3)){U++;continue}
 const x=d<=0.02?0:d<=6?1:d<=12?2:d<=18?3:d<=24?4:d<=30?5:6;chk('R1 rangeBand('+d.toFixed(3)+') = '+x,e===x)}
// 4) gap y overlap
const mk=()=>{const x=rnd()*8,y=rnd()*8;if(rnd()<.5)return {t:'c',x,y,r:.3+rnd()*1.2};const a=rnd()*6.283,w=.4+rnd()*1.1,h=.4+rnd()*1.1,c=Math.cos(a),s=Math.sin(a);return {t:'p',x,y,pts:[[-w,-h],[w,-h],[w,h],[-w,h]].map(p=>[x+p[0]*c-p[1]*s,y+p[0]*s+p[1]*c])}};
const poly=s=>s.t==='c'?circPoly(s,720):s.pts;
for(let w=0;w<500;w++){const A=mk(),B=mk();const PA=poly(A),PB=poly(B);
 // distancia borde-borde independiente
 const ov=interA(PA,PB)>1e-9||pin([A.x,A.y],PB)||pin([B.x,B.y],PA);let g=0;
 if(!ov){g=1e9;const sa=edgeSamples(PA,.02);for(const p of sa)g=Math.min(g,dPoly(p,PB));for(const p of edgeSamples(PB,.02))g=Math.min(g,dPoly(p,PA))}
 const ge=G.gap(A,B);chk('G1 gap w'+w+': motor '+ge.toFixed(3)+' vs '+g.toFixed(3),Math.abs(ge-g)<(A.t==='c'&&B.t==='c'?2e-4:.02));
 chk('G2 gap simétrico w'+w,Math.abs(G.gap(B,A)-ge)<1e-9);
 // overlap (penetración > 0,02"): traslaciones de ±E en 180 direcciones
 const test=E=>{for(let k=0;k<180;k++){const a=Math.PI*2*k/180,dx=E*Math.cos(a),dy=E*Math.sin(a);if(interA(PA.map(p=>[p[0]+dx,p[1]+dy]),PB)<1e-9&&!pin([A.x+dx,A.y+dy],PB)&&!pin([B.x],[PB[0]]))return false}return true};
 const lo=ov&&test(.016),hi=ov&&test(.026);
 if(lo!==hi){U++;continue}
 chk('O1 overlap w'+w+' ('+A.t+B.t+'): motor '+G.overlap(A,B)+' vs '+lo,G.overlap(A,B)===lo);
 chk('H1 withinRange/inContact w'+w,G.inContact(A,B)===(ge<=0.02+1e-6)&&G.withinRange(A,B,1)===(ge<=6+1e-6)&&G.withinHalf(A,B)===(ge<=3+1e-6));
}
// 5) inField
for(let w=0;w<300;w++){const s=mk();s.x*=1.0;const dx=(rnd()*2-.5)*40,dy=(rnd()*2-.5)*40;
 const sh=s.t==='c'?{t:'c',x:s.x+dx,y:s.y+dy,r:s.r}:{t:'p',x:s.x+dx,y:s.y+dy,pts:s.pts.map(p=>[p[0]+dx,p[1]+dy])};
 const fmt=['standard','skirmish'][w%2],[W,H]=fmt==='standard'?[72,36]:[36,36];
 const ext=sh.t==='c'?[sh.x-sh.r,sh.y-sh.r,sh.x+sh.r,sh.y+sh.r]:[Math.min(...sh.pts.map(p=>p[0])),Math.min(...sh.pts.map(p=>p[1])),Math.max(...sh.pts.map(p=>p[0])),Math.max(...sh.pts.map(p=>p[1]))];
 const e=ext[0]>=0&&ext[1]>=0&&ext[2]<=W&&ext[3]<=H;if([ext[0],ext[1],W-ext[2],H-ext[3]].some(v=>Math.abs(v)<1e-4)){U++;continue}chk('F1 inField w'+w,G.inField(sh,fmt)===e)}
// 6) notchedOk en grados
const dg=r=>r*180/Math.PI,wr=d=>{d=((d+180)%360+360)%360-180;return d};
for(let w=0;w<400;w++){const a0=rnd()*6.283-3.14,dir=rnd()*6.283-3.14,aF=rnd()*6.283-3.14,noRot=w%4===0;
 const c1=Math.abs(wr(dg(aF-dir))),c2=Math.abs(wr(dg(2*dir-aF-a0))),lim2=noRot?0:90;
 if([Math.abs(c1-45),Math.abs(c2-lim2)].some(v=>v<1.3)){U++;continue}
 chk('N1 notchedOk w'+w,G.notchedOk(a0,dir,aF,noRot)===(c1<=45&&c2<=lim2))}
console.log('ORÁCULO 333 (geometry.js: bases, plantillas, rango, gap/overlap, campo, muesca): '+N+' comprobaciones');
console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,8).forEach(x=>console.log(' ',x));console.log('UNVERIFIED: '+U+' casos de frontera omitidos');
