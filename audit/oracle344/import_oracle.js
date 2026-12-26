// Oráculo 344: robustez de ai2.importBrain/loadAll ante cerebros corruptos (localStorage 'legion_brain2' o AIBRAIN alterado)
const path=require('path');const J=path.resolve(__dirname,'../../js/');global.window=global;
const A=require(J+'/ai2.js');const MUT=process.env.MUT==='a';let N=0;const V=[],U=[];
function chk(m,ok){N++;if(MUT&&N%61===0)ok=!ok;if(!ok)V.push(m)}
let seed=+process.env.SEED||344;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
const pickv=()=>{const c=[null,undefined,NaN,Infinity,-Infinity,-1,0,1,0.5,'x','',[],{},[1],[1,2,3],true,()=>1];return c[Math.floor(rnd()*c.length)]};
const good=()=>({W:Array.from({length:16},()=>+(rnd()*4-1).toFixed(3)),DEC:{'a|r1|-|c':[3,9],'b|d':[0,0]}});
const fin=x=>typeof x==='number'&&isFinite(x);
const snap=l=>JSON.stringify([A.brain(l).W,A.brain(l).DEC]);
for(let i=0;i<1500;i++){
 // estado previo conocido
 for(const l of['easy','medium','hard']){const g=good();A.brain(l).W=g.W.slice();A.brain(l).DEC=JSON.parse(JSON.stringify(g.DEC))}
 A.use('medium');
 const L=['easy','medium','hard'];const o={v:2,b:{},opp:{}};
 const before={};for(const l of L)before[l]=snap(l);
 const mode=Math.floor(rnd()*6);let exp={};
 if(mode===0){const r=pickv();let thrown=false;try{A.importBrain(r)}catch(e){thrown=true}chk('I0 #'+i+': importBrain(valor corrupto) no lanza',!thrown);chk('I0b #'+i+': y no modifica nada',L.every(l=>snap(l)===before[l]));continue}
 for(const l of L){if(rnd()<.7){const g=good();const x={};
   if(rnd()<.7)x.W=g.W;else x.W=rnd()<.5?g.W.slice(0,Math.floor(rnd()*16)):pickv();
   if(rnd()<.2&&Array.isArray(x.W))x.W=x.W.slice(),x.W[Math.floor(rnd()*x.W.length)]=pickv();
   x.DEC={};for(let k=0;k<6;k++)x.DEC['k'+k]=rnd()<.6?[Math.floor(rnd()*20),Math.floor(rnd()*30)]:rnd()<.5?[pickv(),pickv()]:pickv();
   if(rnd()<.1)x.DEC=pickv();o.b[l]=x}else if(rnd()<.5)o.b[l]=pickv()}
 for(let k=0;k<4;k++)o.opp['o'+k]=pickv()===1?1:(rnd()<.5?Math.floor(rnd()*9):pickv());
 let thrown=false;try{A.importBrain(JSON.parse(JSON.stringify(o,(k,v)=>v===undefined?null:(typeof v==='number'&&!isFinite(v)?null:(typeof v==='function'?null:v)))))}catch(e){thrown=true}
 chk('I1 #'+i+': no lanza',!thrown);
 for(const l of L){const b=A.brain(l);chk('I2 #'+i+' '+l+': W siempre 16 números finitos',Array.isArray(b.W)&&b.W.length===16&&b.W.every(fin));
  chk('I3 #'+i+' '+l+': DEC solo entradas [n≥0,n≥0] finitas',Object.values(b.DEC).every(e=>Array.isArray(e)&&e.length===2&&fin(e[0])&&fin(e[1])&&e[0]>=0&&e[1]>=0))}
 const ex=A.exportBrain();chk('I4 #'+i+': el cerebro importado se exporta como JSON válido v2',(()=>{try{const s=JSON.parse(JSON.stringify(ex));return s.v===2&&L.every(l=>s.b[l]&&s.b[l].W.length===16)}catch(e){return false}})());
 chk('I5 #'+i+': OPP solo con valores finitos ≥0',Object.values(A.OPP).every(v=>fin(v)&&v>=0))}
// decide/clsPick con cerebro importado siguen devolviendo una clase válida
{A.use('hard');A.importBrain({v:2,b:{hard:{W:Array(16).fill(0),DEC:{'z|r1|-|a':[5,1],'z|a':[9,2]}}}});const S={round:1,units:{}};for(let i=0;i<200;i++){const c=A.clsPick(S,0,'hard',rnd,'z',['a','b']);chk('C1 clase válida con wins>games en la tabla',c==='a'||c==='b')}}
U.push('cleanDec acepta victorias > partidas (p. ej. [5,1]): no daña el cálculo (la media solo sube) pero no se normaliza; solo ocurriría con un localStorage manipulado a mano');
console.log('ORÁCULO 344 (ai2.importBrain ante cerebros corruptos): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,10).forEach(x=>console.log(' ',x));console.log('UNVERIFIED: '+U.length);
