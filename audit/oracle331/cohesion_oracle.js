// Oráculo 331: Terrain.analyze con VARIAS miniaturas Trooper: apoyo completo en obstáculos (no pueden quedar colgando) y cohesión vertical (cada miniatura a ≤ Silueta de altura del líder)
const path=require('path');const J=path.resolve(__dirname,'../../js')+'/';const T=require(J+'terrain.js');
const MUT=process.env.MUT==='a';let N=0;const V=[];let U=0;
function chk(m,ok){N++;if(MUT&&N%47===0)ok=!ok;if(!ok)V.push(m)}
let seed=+process.env.SEED||331;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
function pin(p,P){let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
const dseg=(p,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],L=dx*dx+dy*dy;let u=L?((p[0]-a[0])*dx+(p[1]-a[1])*dy)/L:0;u=Math.max(0,Math.min(1,u));return Math.hypot(p[0]-a[0]-dx*u,p[1]-a[1]-dy*u)};
const dPoly=(p,P)=>{let d=1e9;for(let i=0;i<P.length;i++)d=Math.min(d,dseg(p,P[i],P[(i+1)%P.length]));return d};
// peana circular r: distancia con signo del DISCO a la pieza: mn = sd(centro)-r (negativo = solapa); mx = sd(centro)+r (≤0,02 = completamente dentro)
const sdc=(p,P)=>pin(p,P)?-dPoly(p,P):dPoly(p,P);
const SIL=1.65,R=.53;const D={units:{t:{type:'Trooper',size:'small'}}};const u={def:'t'};let cases=0;
for(let w=0;w<900;w++){
 const nm=2+Math.floor(rnd()*3),cx=3+rnd()*6,cy=3+rnd()*6,mini=[];
 for(let k=0;k<nm;k++)mini.push({t:'c',x:cx+(rnd()-.5)*5,y:cy+(rnd()-.5)*5,r:R});
 const np=1+Math.floor(rnd()*3),terr=[];
 for(let k=0;k<np;k++){const x0=cx-4+rnd()*6,y0=cy-4+rnd()*6,W=.8+rnd()*3.5,H=.8+rnd()*3.5;const bb=[x0,y0,x0+W,y0+H];
  if(terr.some(t=>{const c=t._bb;return !(bb[2]<c[0]||c[2]<bb[0]||bb[3]<c[1]||c[3]<bb[1])}))continue;
  const t={id:'t'+k,poly:[[x0,y0],[x0+W,y0],[x0+W,y0+H],[x0,y0+H]],h:[.5,1,1.65,2.5,4,5.5][Math.floor(rnd()*6)],type:'obstacle',mv:'open'};Object.defineProperty(t,'_bb',{value:bb,enumerable:false});terr.push(t)}
 // mundos con las miniaturas no solapadas entre sí no se exige (el análisis de terreno no lo comprueba)
 let skip=false,expErr=false;const z=mini.map(()=>0);
 for(const t of terr)for(let i=0;i<mini.length;i++){const s=sdc([mini[i].x,mini[i].y],t.poly);const mn=s-R,mx=s+R;
  if(Math.abs(mn)<.03||Math.abs(mx-.02)<.03){skip=true;break}
  const ov=mn<0,ins=mx<=.02;
  if(ov&&!ins&&t.h>.01)expErr=true;
  if(ins)z[i]=Math.max(z[i],t.h)}
 if(skip){U++;continue}
 if(!expErr){for(const zz of z)if(Math.abs(zz-z[0])>SIL+1e-6)expErr=true}
 const shapes=mini,live=mini.map((_,i)=>i);
 const r=T.analyze(D,{terrain:terr},u,{a:{climb:true},shapes,live,start:null,climbMax:1,trooper:true});cases++;
 chk('K1 w'+w+' ('+nm+' minis): error esperado '+expErr+' vs motor '+(r.error?'sí ('+r.error.slice(0,45)+')':'no'),!!r.error===expErr);
 if(!r.error&&!expErr)chk('K2 w'+w+': elevaciones',JSON.stringify(r.z)===JSON.stringify(z));
}
console.log('ORÁCULO 331 (Terrain.analyze varias miniaturas: apoyo completo y cohesión vertical): '+N+' comprobaciones ('+cases+' mundos)');
console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,8).forEach(x=>console.log(' ',x));console.log('UNVERIFIED: '+U+' mundos omitidos (frontera ±0,03")');
