// Oráculo 349: ai2.learnAll/learn (regresión logística en línea sobre los rasgos) recalculada de forma independiente
const path=require('path');const J=path.resolve(__dirname,'../../js/');global.window=global;
const A=require(J+'/ai2.js');const MUT=process.env.MUT==='a';let N=0;const V=[],U=[];function chk(m,ok){N++;if(MUT&&N%101===0)ok=!ok;if(!ok)V.push(m)}
let seed=+process.env.SEED||349;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};const ri=(a,b)=>a+Math.floor(rnd()*(b-a+1));
const DEF=[2,1,0.3,0,1,0,3,0,0,0,0,0,0,0,0,0];const L=['easy','medium','hard'];
chk('D0 DEF del motor = pesos por defecto esperados',JSON.stringify(A.DEF)===JSON.stringify(DEF));
for(let i=0;i<400;i++){
 const W0={};for(const l of L){W0[l]=Array.from({length:16},(_,k)=>+(DEF[k]+rnd()*2-1).toFixed(4));A.use(l);A.setW(W0[l])}A.use('medium');
 const R=[];const n=ri(0,25);for(let k=0;k<n;k++)R.push({p:ri(0,1),l:L[ri(0,2)],f:Array.from({length:16},(_,j)=>j===15?0:+(rnd()*2-1).toFixed(3))});
 A.pick.rec.length=0;for(const e of R)A.pick.rec.push({p:e.p,l:e.l,f:e.f.slice()});
 const winner=ri(0,1),lr=rnd()<.3?undefined:+(rnd()*.2).toFixed(3),lre=lr||0.05;
 // esperado: copia de pesos, actualización secuencial por registro
 const E={};for(const l of L)E[l]=W0[l].slice();const cnt={};for(const e of R)cnt[e.p+e.l]=(cnt[e.p+e.l]||0)+1;
 for(const e of R){const w=E[e.l];let d=0;for(let k=0;k<16;k++)d+=w[k]*e.f[k];const pr=1/(1+Math.exp(-d*3)),g=(e.p===winner?1:0)-pr;for(let k=0;k<16;k++)w[k]+=lre*g*e.f[k]/cnt[e.p+e.l]*60+0.004*(DEF[k]-w[k])}
 A.learnAll(winner,lr);
 for(const l of L){const got=A.brain(l).W;chk('W1 #'+i+' '+l+': pesos tras learnAll = esperados',got.length===16&&got.every((x,k)=>Math.abs(x-E[l][k])<1e-9));chk('W2 #'+i+' '+l+': pesos finitos',got.every(Number.isFinite))}
 chk('W3 #'+i+': pick.rec vacío tras aprender',A.pick.rec.length===0);
 // sin registros: los pesos no cambian (ni siquiera la regularización)
 if(n===0)chk('W4 #'+i+': sin registros, los pesos no cambian',L.every(l=>A.brain(l).W.every((x,k)=>x===W0[l][k])));
 // learn(won): jugador 1 gana si won
 for(const l of L)A.brain(l).W=W0[l].slice();A.use('medium');const e0={p:1,l:'medium',f:Array.from({length:16},()=>+(rnd()*2-1).toFixed(3))};
 for(const won of[true,false]){A.brain('medium').W=W0.medium.slice();A.pick.rec.length=0;A.pick.rec.push({...e0});A.learn(won);const w=W0.medium.slice();let d=0;for(let k=0;k<16;k++)d+=w[k]*e0.f[k];const pr=1/(1+Math.exp(-d*3)),g=(won?1:0)-pr;for(let k=0;k<16;k++)w[k]+=0.05*g*e0.f[k]/1*60+0.004*(DEF[k]-w[k]);chk('W5 #'+i+': learn('+won+') = learnAll('+(won?1:0)+') con lr 0.05',A.brain('medium').W.every((x,k)=>Math.abs(x-w[k])<1e-9))}}
// efecto cualitativo: ganar con rasgos positivos sube los pesos de esos rasgos; perder los baja (por encima de la regularización)
{A.use('hard');const w=DEF.slice();A.setW(w);const f=Array(16).fill(0);f[0]=1;f[7]=-1;A.pick.rec.push({p:0,l:'hard',f:f.slice()});A.learnAll(0);const g=A.brain('hard').W;chk('Q1 ganar sube el peso de un rasgo positivo y baja el de uno negativo',g[0]>DEF[0]&&g[7]<DEF[7]);
 A.setW(DEF.slice());A.pick.rec.push({p:0,l:'hard',f:f.slice()});A.learnAll(1);const h=A.brain('hard').W;chk('Q2 perder baja el peso de un rasgo positivo y sube el de uno negativo',h[0]<DEF[0]&&h[7]>DEF[7])}
U.push('no se verifica que los pesos aprendidos mejoren el juego (eso lo mide el autojuego); solo la regla de actualización');
console.log('ORÁCULO 349 (ai2.learnAll: regresión logística de los pesos W): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,10).forEach(x=>console.log(' ',x));console.log('UNVERIFIED: '+U.length);
