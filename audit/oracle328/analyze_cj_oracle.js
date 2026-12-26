// Oráculo 328: Terrain.analyze con Climb (Velocidad 1, altura máx. 1 segmento = 6") y Jump 1 (6") vs reglas pp.13/26-28 recalculadas por muestreo
const path=require('path');const J=path.resolve(__dirname,'../../js')+'/';const T=require(J+'terrain.js');
const MUT=process.env.MUT==='a';let N=0;const V=[];let U=0;
function chk(m,ok){N++;if(MUT&&N%59===0)ok=!ok;if(!ok)V.push(m)}
let seed=+process.env.SEED||328;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
function pin(p,P){let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
const dseg=(p,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],L=dx*dx+dy*dy;let u=L?((p[0]-a[0])*dx+(p[1]-a[1])*dy)/L:0;u=Math.max(0,Math.min(1,u));return Math.hypot(p[0]-a[0]-dx*u,p[1]-a[1]-dy*u)};
const dPoly=(p,P)=>{let d=1e9;for(let i=0;i<P.length;i++)d=Math.min(d,dseg(p,P[i],P[(i+1)%P.length]));return d};
const sd=(p,P)=>pin(p,P)?-dPoly(p,P):dPoly(p,P);
const SIL=1.65,R=0.53;const D={units:{t:{type:'Trooper',size:'small'}}};const u={def:'t'};
let cases=0;const SEGL=6;
for(let w=0;w<900;w++){const mode=['climb','jump','std'][w%3];
 const A=[rnd()*10,rnd()*10],ang=rnd()*6.283,len=.5+rnd()*5,B=[A[0]+len*Math.cos(ang),A[1]+len*Math.sin(ang)];
 const np=1+Math.floor(rnd()*2),terr=[];
 for(let k=0;k<np;k++){const x0=rnd()*14-2,y0=rnd()*14-2,W=.6+rnd()*3,H=.6+rnd()*3;
  const ty=['obstacle','obstacle','scatter','area'][Math.floor(rnd()*4)],mv=['open','difficult','impassable'][Math.floor(rnd()*3)];
  const bb=[x0,y0,x0+W,y0+H];if(terr.some(t=>{const c=t._bb;return !(bb[2]<c[0]||c[2]<bb[0]||bb[3]<c[1]||c[3]<bb[1])}))continue;
  const t={id:'t'+k,poly:[[x0,y0],[x0+W,y0],[x0+W,y0+H],[x0,y0+H]],h:[.5,1.65,2,3.5,5.5,7,8][Math.floor(rnd()*7)],type:ty,mv};Object.defineProperty(t,'_bb',{value:bb,enumerable:false});terr.push(t)}
 const sS={t:'c',x:A[0],y:A[1],r:R},eS={t:'c',x:B[0],y:B[1],r:R};
 // muestreo independiente
 const along=[];for(let s=0;s<=1.0000001;s+=.02/len)along.push([A[0]+(B[0]-A[0])*s,A[1]+(B[1]-A[1])*s]);
 let skip=false,expErr=false,expDiff=false;
 for(const t of terr){
  const mnA=sd(A,t.poly)-R; // peana inicial vs pieza (con signo aproximado)
  if(Math.abs(mnA)<.05){skip=true;break}
  const startIn=mnA<0;
  const dEnd=sd(B,t.poly)-R,dCor=Math.min(...along.map(p=>sd(p,t.poly)))-R;
  if(Math.abs(dEnd)<.04||Math.abs(dCor)<.04){skip=true;break}
  const endIn=dEnd<0,tool=dCor<0;
  // elevación inicial: si la peana inicial queda completamente apoyada en un obstáculo transitable → z0≠0; se evita
  if(startIn){skip=true;break}
  const isOb=t.type==='obstacle'&&t.mv!=='impassable';
  if(t.mv==='difficult'&&(tool||endIn))expDiff=true;
  if(t.mv==='impassable'&&(tool||endIn)){if(mode==='jump'){if(endIn||t.h>SEGL+1e-6)expErr=true}else expErr=true}
  if(isOb&&(tool||endIn)){
   if(mode==='jump'){if(t.h>SEGL+1e-6)expErr=true} // Jump 1 salva hasta 6"; más alto exige Climb que no tiene
   else if(mode==='climb'){if(t.h>SEGL+1e-6)expErr=true} // Climb 1: hasta 6"
   else if(t.h>SIL+1e-6)expErr=true}
  // cambio de elevación final: peana final completamente dentro de un obstáculo transitable más alto que la Silueta ya implica error arriba
 }
 if(skip||!terr.length){U++;continue}
 const r=T.analyze(D,{terrain:terr},u,{a:mode==='climb'?{climb:true}:mode==='jump'?{jump:true}:{},jumpX:mode==='jump'?1:0,shapes:[eS],live:[0],start:{x:A[0],y:A[1],shape:sS},climbMax:mode==='climb'?1:null});
 cases++;
 chk('E1 w'+w+': error esperado '+expErr+' vs motor '+(r.error?'sí ('+r.error.slice(0,40)+')':'no'),!!r.error===expErr);
 if(!r.error&&!expErr)chk('E2 w'+w+': Difícil esperado '+expDiff+' vs motor '+!!r.diff,!!r.diff===expDiff);
}
console.log('ORÁCULO 328 (Terrain.analyze Climb/Jump/estándar): '+N+' comprobaciones ('+cases+' mundos)');
console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,8).forEach(x=>console.log(' ',x));console.log('UNVERIFIED: '+U+' mundos omitidos (peana inicial sobre terreno o frontera ±0,04")');
