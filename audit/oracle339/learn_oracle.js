// Oráculo 339: autoaprendizaje de la IA (js/ai2.js): clsPick (UCB + exploración por nivel), learnDec (victorias/partidas por clave única) y exportBrain/importBrain
const path=require('path');const J=path.resolve(__dirname,'../../js')+'/';
global.window=global;const A=require(J+'ai2.js');
const MUT=process.env.MUT==='a';let N=0;const V=[];const U=[];
function chk(m,ok){N++;if(MUT&&N%53===0)ok=!ok;if(!ok)V.push(m)}
let seed=+process.env.SEED||339;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
const EPS={easy:.35,medium:.12,hard:.04};
const S={round:1,units:{}};const CTX='r1|-';
const score=(DEC,base,c,ctx,tot)=>{const g=DEC[base+'|'+c]||[0,0],x=DEC[base+'|'+ctx+'|'+c]||[0,0];const gm=(g[0]+1)/(g[1]+2);const m=(x[0]+2*gm)/(x[1]+2);return m+0.5*Math.sqrt(Math.log(tot+1)/(x[1]+1))};
// 1) clsPick codicioso (r()=0.999 ≥ eps): elige la clase de máxima puntuación UCB recalculada con la fórmula independiente
for(let w=0;w<400;w++){const lv=['easy','medium','hard'][w%3],base='b'+(w%7),n=2+Math.floor(rnd()*4),cls=[];for(let i=0;i<n;i++)cls.push('c'+i);
 const DEC={};for(const c of cls){if(rnd()<.8){const g=Math.floor(rnd()*40);DEC[base+'|'+c]=[Math.floor(rnd()*(g+1)),g]}if(rnd()<.8){const g=Math.floor(rnd()*30);DEC[base+'|'+CTX+'|'+c]=[Math.floor(rnd()*(g+1)),g]}}
 A.use(lv);A.setDec(DEC);A.resetDec();
 let tot=1;for(const c of cls){const e=DEC[base+'|'+CTX+'|'+c];if(e)tot+=e[1]}
 let best=null,bs=-1e9,tie=false;for(const c of cls){const s=score(DEC,base,c,CTX,tot);if(s>bs+1e-12){bs=s;best=c;tie=false}else if(Math.abs(s-bs)<=1e-12)tie=true}
 if(tie){U.push('empate exacto en w'+w);continue}
 const got=A.clsPick(S,0,lv,()=>0.999,base,cls);chk('P1 w'+w+' ('+lv+'): clase codiciosa '+got+' vs '+best,got===best);
 // exploración: r()=0 → classes[0] (la primera), siempre una clase válida
 const ex=A.clsPick(S,0,lv,()=>0,base,cls);chk('P2 w'+w+': con r()=0 explora la primera clase',ex===cls[0]);
 chk('P3 w'+w+': clase devuelta pertenece a la lista',cls.includes(got)&&cls.includes(ex))}
// 2) frecuencia de exploración por nivel: con DEC vacío y 2 clases, la elegida codiciosa es 'c0' (desempate por orden); P(c1)=eps/2
for(const lv of ['easy','medium','hard']){A.use(lv);A.setDec({});A.resetDec();let c1=0,n=40000;for(let i=0;i<n;i++)if(A.clsPick(S,0,lv,rnd,'z',['c0','c1'])==='c1')c1++;
 const p=c1/n,e=EPS[lv]/2,sd=Math.sqrt(e*(1-e)/n);chk('F1 '+lv+': P(clase no codiciosa)='+p.toFixed(4)+' ≈ eps/2='+e.toFixed(4),Math.abs(p-e)<5*sd)}
// 3) learnDec: cada clave (jugador, nivel, clave) cuenta UNA vez por partida; el ganador suma victoria
for(let g=0;g<200;g++){const lv='medium';A.use(lv);A.setDec({});A.resetDec();const winner=rnd()<.5?0:1;
 const n=1+Math.floor(rnd()*8),log=[];const uniq={0:new Set(),1:new Set()};
 for(let i=0;i<n;i++){const p=rnd()<.5?0:1,base='q'+Math.floor(rnd()*4);A.clsPick(S,p,lv,()=>0.999,base,['a','b']); // DEC vacío: gana la primera clase 'a' del desempate por orden
  uniq[p].add(base+'|a');uniq[p].add(base+'|'+CTX+'|a')}
 A.learnDec(winner);const DEC=A.brain(lv).DEC;
 // esperado: clave → [victorias, partidas] sumando, por jugador, UNA vez cada clave distinta
 const E={};for(const p of [0,1])for(const k of uniq[p]){E[k]=E[k]||[0,0];E[k][1]++;if(winner===p)E[k][0]++}
 const ks=Object.keys(DEC);chk('L1 g'+g+': claves aprendidas = claves esperadas ('+ks.length+' vs '+Object.keys(E).length+')',ks.length===Object.keys(E).length);
 chk('L2 g'+g+': [victorias,partidas] por clave = esperado',Object.keys(E).every(k=>DEC[k]&&DEC[k][0]===E[k][0]&&DEC[k][1]===E[k][1]));
 chk('L3 g'+g+': tras learnDec los registros pendientes se vacían (no se cuenta dos veces)',(()=>{A.learnDec(winner);return Object.keys(E).every(k=>DEC[k][1]===E[k][1])})())}
// 4) exportBrain/importBrain ida y vuelta
{A.use('hard');const D4={};for(let i=0;i<50;i++)D4['k'+i+'|r1|-|c']=[Math.floor(rnd()*10),10+Math.floor(rnd()*10)];A.setDec(D4);const ex=A.exportBrain();const s=JSON.stringify(ex);A.use('hard');A.setDec({});A.importBrain(JSON.parse(s));
 const back=A.brain('hard').DEC;chk('E1 exportBrain→importBrain conserva la tabla DEC (50 claves)',Object.keys(D4).every(k=>back[k]&&back[k][0]===D4[k][0]&&back[k][1]===D4[k][1]));chk('E2 el cerebro exportado es JSON con versión 2',ex.v===2)}
console.log('ORÁCULO 339 (autoaprendizaje IA: clsPick/learnDec/export): '+N+' comprobaciones');
console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,10).forEach(x=>console.log(' ',x));console.log('UNVERIFIED: '+U.length);
