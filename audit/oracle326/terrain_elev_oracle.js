// Oráculo 326: Terrain.overlaps / inside / elev (js/terrain.js) vs cálculo independiente por muestreo denso de la peana
const path=require('path');const J=path.resolve(__dirname,'../../js')+'/';const T=require(J+'terrain.js');
const MUT=process.env.MUT==='a';let N=0;const V=[];let U=0;
function chk(m,ok){N++;if(MUT&&N%71===0)ok=!ok;if(!ok)V.push(m)}
let seed=+process.env.SEED||326;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
function pin(p,P){let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
const dseg=(p,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],L=dx*dx+dy*dy;let u=L?((p[0]-a[0])*dx+(p[1]-a[1])*dy)/L:0;u=Math.max(0,Math.min(1,u));return Math.hypot(p[0]-a[0]-dx*u,p[1]-a[1]-dy*u)};
const dPoly=(p,P)=>{let d=1e9;for(let i=0;i<P.length;i++)d=Math.min(d,dseg(p,P[i],P[(i+1)%P.length]));return d};
const sd=(p,P)=>pin(p,P)?-dPoly(p,P):dPoly(p,P); // distancia con signo (negativa dentro)
function baseSamples(s){const o=[];if(s.t==='c'){o.push([s.x,s.y]);for(let r=.05;r<=s.r+1e-9;r+=.05){const n=Math.ceil(2*Math.PI*r/.05);for(let k=0;k<n;k++){const a=2*Math.PI*k/n;o.push([s.x+r*Math.cos(a),s.y+r*Math.sin(a)])}}const n=Math.ceil(2*Math.PI*s.r/.03);for(let k=0;k<n;k++){const a=2*Math.PI*k/n;o.push([s.x+s.r*Math.cos(a),s.y+s.r*Math.sin(a)])}}
 else{const P=s.pts,xs=P.map(p=>p[0]),ys=P.map(p=>p[1]);for(let x=Math.min(...xs);x<=Math.max(...xs);x+=.05)for(let y=Math.min(...ys);y<=Math.max(...ys);y+=.05)if(pin([x,y],P))o.push([x,y]);
  for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.03);for(let k=0;k<=n;k++)o.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n])}}return o}
for(let w=0;w<500;w++){
 const kind=w%2;const cx=rnd()*8,cy=rnd()*8;let s;
 if(kind===0)s={t:'c',x:cx,y:cy,r:.3+rnd()*1.1};
 else{const a=rnd()*3,w2=.4+rnd()*1.1,h2=.4+rnd()*1.1,c=Math.cos(a),sn=Math.sin(a);s={t:'p',x:cx,y:cy,pts:[[-w2,-h2],[w2,-h2],[w2,h2],[-w2,h2]].map(p=>[cx+p[0]*c-p[1]*sn,cy+p[0]*sn+p[1]*c])}}
 const nt=1+Math.floor(rnd()*3),terr=[];
 for(let k=0;k<nt;k++){const x0=rnd()*8,y0=rnd()*8,W=.6+rnd()*4,H=.6+rnd()*4;terr.push({id:'t'+k,poly:[[x0,y0],[x0+W,y0],[x0+W,y0+H],[x0,y0+H]],h:[.5,1,2,3,4][Math.floor(rnd()*5)],type:'obstacle',mv:rnd()<.2?'difficult':'open'})}
 const smp=baseSamples(s);let zExp=0,dec=true;
 for(const t of terr){const sds=smp.map(p=>sd(p,t.poly));const mx=Math.max(...sds),mn=Math.min(...sds);
  // solape: algún punto de la peana dentro o a ≤eps; tolerancia: decisivo si mn<-0.03 (dentro claro) o mn>0.03 (fuera claro)
  const ov=mn<=0;const ovDec=Math.abs(mn)>0.03;
  // dentro completamente (tolerancia de contacto 0,02"): max sd ≤0,02
  const ins=mx<=0.02,insDec=Math.abs(mx-0.02)>0.03;
  if(ovDec){const e=T.overlaps(s,t.poly);chk('overlaps w'+w+' k'+kind+': motor '+e+' vs '+ov,e===ov)}else U++;
  if(insDec){const e=T.inside(s,t.poly);chk('inside w'+w+' k'+kind+': motor '+e+' vs '+ins+' (maxsd '+mx.toFixed(3)+')',e===ins)}else U++;
  if(insDec){if(ins)zExp=Math.max(zExp,t.h)}else dec=false}
 if(dec){const z=T.elev({terrain:terr},s);chk('elev w'+w+': '+z+' vs '+zExp,z===zExp)}
}
console.log('ORÁCULO 326 (Terrain.overlaps/inside/elev vs muestreo): '+N+' comprobaciones');
console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,8).forEach(x=>console.log(' ',x));console.log('UNVERIFIED: '+U+' (comparaciones de frontera ±0,03" omitidas)');
