// Oráculo 330: Terrain.analyze con vehículos de peana rectangular (barrido = casco convexo de la peana inicial, la final y la peana orientada al rumbo en ambos extremos (modelo del motor, recalculado con otro algoritmo de casco; es una aproximación conservadora del barrido real de un vehículo)
const path=require('path');const J=path.resolve(__dirname,'../../js')+'/';const T=require(J+'terrain.js');
const MUT=process.env.MUT==='a';let N=0;const V=[];let U=0;
function chk(m,ok){N++;if(MUT&&N%53===0)ok=!ok;if(!ok)V.push(m)}
let seed=+process.env.SEED||330;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
const cross=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);
function segX(a,b,c,d){const d1=cross(a,b,c),d2=cross(a,b,d),d3=cross(c,d,a),d4=cross(c,d,b);return ((d1>0)!==(d2>0)&&(d3>0)!==(d4>0))}
const dseg=(p,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],L=dx*dx+dy*dy;let u=L?((p[0]-a[0])*dx+(p[1]-a[1])*dy)/L:0;u=Math.max(0,Math.min(1,u));return Math.hypot(p[0]-a[0]-dx*u,p[1]-a[1]-dy*u)};
function pin(p,P){let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
// distancia entre dos polígonos convexos/simples (0 si se tocan o se solapan)
function pd(P,Q){if(P.some(p=>pin(p,Q))||Q.some(q=>pin(q,P)))return 0;let d=1e9;
 for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];for(let j=0;j<Q.length;j++){const c=Q[j],e=Q[(j+1)%Q.length];if(segX(a,b,c,e))return 0;d=Math.min(d,dseg(a,c,e),dseg(b,c,e),dseg(c,a,b),dseg(e,a,b))}}return d}
const rect=(cx,cy,a,hl,hw)=>{const c=Math.cos(a),s=Math.sin(a);return [[-hl,-hw],[hl,-hw],[hl,hw],[-hl,hw]].map(([px,py])=>[cx+px*c-py*s,cy+px*s+py*c])};
function gift(P){let st=P.reduce((m,p)=>p[0]<m[0]||(p[0]===m[0]&&p[1]<m[1])?p:m,P[0]),H=[],cur=st;do{H.push(cur);let nx=P[0]===cur?P[1]:P[0];for(const q of P){if(q===cur)continue;const c=cross(cur,nx,q);if(c<0||(c===0&&Math.hypot(q[0]-cur[0],q[1]-cur[1])>Math.hypot(nx[0]-cur[0],nx[1]-cur[1])))nx=q}cur=nx}while(cur!==st&&H.length<40);return H}
const SIL=2.2;const D={units:{v:{type:'Ground Vehicle',sil:SIL}}};const u={def:'v'};let cases=0;
for(let w=0;w<700;w++){
 const A=[rnd()*10,rnd()*10],hd=rnd()*6.283,len=.5+rnd()*5,B=[A[0]+len*Math.cos(hd),A[1]+len*Math.sin(hd)];
 const hl=.6+rnd()*1.2,hw=.4+rnd()*.7,aS=rnd()*6.283,aE=rnd()*6.283;
 const sP=rect(A[0],A[1],aS,hl,hw),eP=rect(B[0],B[1],aE,hl,hw);
 // convención del motor: lado pts[0]→pts[1] = largo (ll)
 const sS={t:'p',x:A[0],y:A[1],pts:sP},eS={t:'p',x:B[0],y:B[1],pts:eP};
 const np=1+Math.floor(rnd()*2),terr=[];
 for(let k=0;k<np;k++){const x0=rnd()*14-2,y0=rnd()*14-2,W=.6+rnd()*3,H=.6+rnd()*3;const bb=[x0,y0,x0+W,y0+H];
  if(terr.some(t=>{const c=t._bb;return !(bb[2]<c[0]||c[2]<bb[0]||bb[3]<c[1]||c[3]<bb[1])}))continue;
  const t={id:'t'+k,poly:[[x0,y0],[x0+W,y0],[x0+W,y0+H],[x0,y0+H]],h:[.5,1.65,2,3.5,6][Math.floor(rnd()*5)],type:['obstacle','obstacle','scatter'][Math.floor(rnd()*3)],mv:['open','difficult','impassable'][Math.floor(rnd()*3)]};Object.defineProperty(t,'_bb',{value:bb,enumerable:false});terr.push(t)}
 let skip=false,expErr=false,expDiff=false;
 for(const t of terr){
  const dS=pd(sP,t.poly);if(dS<.05){skip=true;break}
  // barrido independiente: rectángulo orientado al rumbo trasladado + peanas inicial y final
  const hp=gift([].concat(sP,eP,rect(A[0],A[1],hd,hl,hw),rect(B[0],B[1],hd,hl,hw)));let dm=pd(hp,t.poly);
  const dE=pd(eP,t.poly);
  if((dm>0&&dm<.03)||(dE>0&&dE<.03)){skip=true;break}
  const tool=dm===0,endIn=dE===0;
  if(t.mv==='difficult'&&(tool||endIn))expDiff=true;
  if(t.mv==='impassable'&&(tool||endIn))expErr=true;
  if(t.type==='obstacle'&&t.mv!=='impassable'&&t.h>SIL+1e-6&&(tool||endIn))expErr=true}
 if(skip){U++;continue}
 const r=T.analyze(D,{terrain:terr},u,{a:{},shapes:[eS],live:[0],start:{x:A[0],y:A[1],shape:sS},climbMax:null});cases++;
 chk('V1 w'+w+': error esperado '+expErr+' vs motor '+(r.error?'sí ('+r.error.slice(0,40)+')':'no'),!!r.error===expErr);
 if(!r.error&&!expErr)chk('V2 w'+w+': Difícil esperado '+expDiff+' vs motor '+!!r.diff,!!r.diff===expDiff);
}
console.log('ORÁCULO 330 (Terrain.analyze vehículo de peana rectangular, barrido de casco): '+N+' comprobaciones ('+cases+' mundos)');
console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,8).forEach(x=>console.log(' ',x));console.log('UNVERIFIED: '+U+' mundos omitidos (peana inicial sobre terreno o frontera ±0,03")');
