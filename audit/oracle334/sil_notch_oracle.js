// Oráculo 334: Terrain.silH (Silueta de las 246 unidades de data.json), Geo.notchedFacing (propiedad frente a notchedOk y búsqueda de fuerza bruta) y Terrain.toolHits
const path=require('path');const J=path.resolve(__dirname,'../../js')+'/';const G=require(J+'geometry.js'),T=require(J+'terrain.js');const D=require(path.resolve(__dirname,'../../data/data.json'));
const MUT=process.env.MUT==='a';let N=0;const V=[];let U=0;
function chk(m,ok){N++;if(MUT&&N%97===0)ok=!ok;if(!ok)V.push(m)}
let seed=+process.env.SEED||334;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
// 1) silueta
for(const k in D.units){const d=D.units[k],ty=(d.type||'').trim();let e;
 if(/Vehicle$/.test(ty)&&d.sil)e=d.sil;else if(d.size==='small'&&/Trooper$/.test(ty)&&!/^(Creature|Emplacement|Heavy)/.test(ty))e=1.65;else e=2.707;
 const got=T.silH(D,{def:k});chk('S1 '+k+' ('+ty+'/'+d.size+'): '+got+' vs '+e,Math.abs(got-e)<1e-9)}
for(const k in D.units){const d=D.units[k];if(/Vehicle$/.test((d.type||'').trim())&&!d.sil){U++}}
// 2) notchedFacing
const wr=a=>Math.atan2(Math.sin(a),Math.cos(a));
for(let w=0;w<600;w++){const a0=rnd()*6.283-3.14,dir=rnd()*6.283-3.14,noRot=w%3===0;
 const f=G.notchedFacing(a0,dir,noRot);
 let exists=false;for(let i=0;i<3600;i++){const aF=-Math.PI+i*Math.PI/1800;if(G.notchedOk(a0,dir,aF,noRot)){exists=true;break}}
 const dd=Math.abs(wr(dir-a0));
 // zonas de frontera (límites de la búsqueda de 0,1°)
 const lim=noRot?Math.PI/4:3*Math.PI/4;if(Math.abs(dd-lim)<.06){U++;continue}
 chk('N1 w'+w+': facing '+(f===null?'null':'ok')+' ⇔ existe un rumbo final válido ('+exists+')',(f!==null)===exists);
 if(f!==null)chk('N2 w'+w+': el rumbo devuelto cumple notchedOk',G.notchedOk(a0,dir,f,noRot))}
// 3) toolHits(a,b,w,P)
const pin=(p,P)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
const dseg=(p,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],L=dx*dx+dy*dy;let u=L?((p[0]-a[0])*dx+(p[1]-a[1])*dy)/L:0;u=Math.max(0,Math.min(1,u));return Math.hypot(p[0]-a[0]-dx*u,p[1]-a[1]-dy*u)};
const dP=(p,P)=>{let d=1e9;for(let i=0;i<P.length;i++)d=Math.min(d,dseg(p,P[i],P[(i+1)%P.length]));return pin(p,P)?-d:d};
for(let w=0;w<500;w++){const A=[rnd()*10,rnd()*10],B=[rnd()*10,rnd()*10],wd=.2+rnd()*.8;const x0=rnd()*10,y0=rnd()*10,W=.5+rnd()*3,H=.5+rnd()*3,P=[[x0,y0],[x0+W,y0],[x0+W,y0+H],[x0,y0+H]];
 let m=1e9;const len=Math.hypot(B[0]-A[0],B[1]-A[1]),n=Math.max(2,Math.ceil(len/.01));for(let k=0;k<=n;k++){const f=k/n;m=Math.min(m,dP([A[0]+(B[0]-A[0])*f,A[1]+(B[1]-A[1])*f],P))}
 if(Math.abs(m-wd)<.03){U++;continue}chk('H1 toolHits w'+w+': motor '+T.toolHits(A,B,wd,P)+' vs '+(m<=wd),T.toolHits(A,B,wd,P)===(m<=wd))}
console.log('ORÁCULO 334 (silH de 246 unidades, notchedFacing, toolHits): '+N+' comprobaciones');
console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,8).forEach(x=>console.log(' ',x));console.log('UNVERIFIED: '+U+' (frontera / vehículos sin campo sil)');
