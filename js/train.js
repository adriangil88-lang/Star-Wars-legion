// Entrenamiento por autojuego (estrategia evolutiva): node train.js [generaciones] [partidas por candidato]
// Cada candidato = pesos W perturbados; se mide su % de victorias de la IA 'medium' frente a 'easy' y 'medium' base (en procesos paralelos).
const {fork}=require('child_process'),fs=require('fs'),path=require('path');
if(process.argv[2]==='child'){const W=JSON.parse(process.argv[3]),G=+process.argv[4],seed0=+process.argv[5];
 const D=require('../data/data.json'),E=require('./state.js'),AI=require('./ai.js'),AI2=require('./ai2.js');AI2.setW(W);let w=0;
 for(let g=1;g<=G;g++){const gg=seed0+g;const r=AI.mk(gg*13);const pk=f=>{const P=D.units.map((u,i)=>({u,i})).filter(x=>x.u.faction.toUpperCase()===f&&x.u.img&&x.u.dup_of==null&&x.u.rank==='Corps');const c=D.units.map((u,i)=>({u,i})).filter(x=>x.u.faction.toUpperCase()===f&&x.u.img&&x.u.dup_of==null&&x.u.rank==='Commander');return {faction:f,units:[c[gg%c.length],P[gg%P.length],P[(gg+3)%P.length],P[(gg+5)%P.length]].map(x=>({id:x.i})),hand:AI.buildHand(D,f,r)}};
  const sw=gg%2;let S=E.newGame(D,[pk('EMPIRE'),pk('REBEL')],gg,{mission:true});let n=0;
  while(S.phase!=='over'&&n++<6000){let ac=null;for(const p of[S.turn===null?0:S.turn,1-(S.turn===null?0:S.turn)]){ac=AI.choose(D,S,p,p===sw?'medium':'easy',r);if(ac)break}if(!ac)break;const res=E.apply(D,S,ac);if(res.error)break;S=res.state}
  if(S.winner===sw)w++;AI2.pick.rec=[]}
 process.send({w,G});process.exit(0)}
const AI2=require('./ai2.js');let best=AI2.DEF.slice();const GEN=+process.argv[2]||2,PG=+process.argv[3]||16;let bestScore=-1;
const evalW=(W,seed)=>new Promise(res=>{const c=fork(__filename,['child',JSON.stringify(W),PG,seed]);c.on('message',m=>res(m.w/m.G))});
(async()=>{
 // base
 bestScore=await evalW(best,1000);console.log('base',best.join(','),bestScore.toFixed(2));
 for(let g=0;g<GEN;g++){const cands=[];for(let k=0;k<3;k++)cands.push(best.map(x=>x+(Math.random()-.5)*Math.max(0.6,Math.abs(x))));
  const sc=await Promise.all(cands.map((W,k)=>evalW(W,2000+g*100+k)));
  sc.forEach((s,k)=>console.log('gen',g,'cand',k,cands[k].map(x=>x.toFixed(2)).join(','),s.toFixed(2)));
  const bi=sc.indexOf(Math.max(...sc));if(sc[bi]>bestScore){best=cands[bi];bestScore=sc[bi];console.log('mejora ->',bestScore.toFixed(2))}}
 fs.writeFileSync(path.join(__dirname,'../data/ai_weights.json'),JSON.stringify({W:best,score:bestScore,gens:GEN,games:PG}));console.log('guardado',best.map(x=>x.toFixed(2)).join(','))})();
