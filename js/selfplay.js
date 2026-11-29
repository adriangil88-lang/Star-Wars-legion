// Autojuego: IA vs IA con aprendizaje por nivel. Cada jugador usa el cerebro de su nivel (W + tabla de decisiones) y el modelo del rival.
// Uso: node selfplay.js child <json cerebro> <juegos> <semilla> <emparejamientos>   |   node selfplay.js train [rondas] [juegos por proceso] [procesos]
const {fork}=require('child_process'),fs=require('fs'),path=require('path');
const D=require('../data/data.json'),E=require('./state.js'),AI=require('./ai.js'),A2=require('./ai2.js');
const BRAINF=path.join(__dirname,'../data/ai_brain.json'),BRAINJS=path.join(__dirname,'aibrain.js');
const MAPK=null;
function army(f,gg,r){const P=D.units.map((u,i)=>({u,i})).filter(x=>x.u.faction.toUpperCase()===f&&x.u.img&&x.u.dup_of==null&&x.u.rank==='Corps');const c=D.units.map((u,i)=>({u,i})).filter(x=>x.u.faction.toUpperCase()===f&&x.u.img&&x.u.dup_of==null&&x.u.rank==='Commander');
 const x=[c[gg%c.length],P[gg%P.length],P[(gg+3)%P.length],P[(gg+5)%P.length]];return {faction:f==='EMPIRE'?'Empire':'Rebel',units:x.map(q=>({id:q.i})),hand:AI.buildHand(D,f==='EMPIRE'?'Empire':'Rebel',r,x.map(q=>q.i))}}
// una partida; lv = [nivel J0, nivel J1]; devuelve {winner, vp, n, ms}
function game(gg,lv,styles){const r=AI.mk(gg*13+7);const sp=[army('EMPIRE',gg,r),army('REBEL',gg+1,r)];const S0=E.newGame(D,sp,gg,{mission:true});let S=S0;let n=0;A2.startGame();
 const rr=[AI.mk(gg*31+1),AI.mk(gg*31+2)];
 while(S.phase!=='over'&&n++<7000){let ac=null,pp=0;for(const p of[S.turn===null?0:S.turn,1-(S.turn===null?0:S.turn)]){ac=AI.choose(D,S,p,lv[p],rr[p]);if(ac){pp=p;break}}if(!ac)break;
  A2.observe(D,S,ac,pp);const res=E.apply(D,S,ac);if(res.error){const fb=S.sub==='acting'?{t:'endActivation',p:S.turn}:{t:'pass',p:S.turn};const r2=E.apply(D,S,fb);if(r2.error)break;S=r2.state;continue}S=res.state}
 return {winner:S.phase==='over'?S.winner:-1,vp:S.vp,n}}
function pair(i,pairs){return pairs[i%pairs.length]}
if(process.argv[2]==='child'){const B=JSON.parse(fs.readFileSync(process.argv[3],'utf8'));A2.importBrain(B);const G=+process.argv[4],seed=+process.argv[5],pairs=JSON.parse(process.argv[6]);const explore=+process.argv[7]||0;const learn=process.argv[8]!=='0';
 A2.pick.EXPLORE=explore;const res={};const t0=Date.now();
 for(let g=0;g<G;g++){const gg=seed+g,pr=pair(g,pairs);const sw=gg%2;const lv=sw?[pr[1],pr[0]]:pr;const R=game(gg,lv);
  const k=pr.join('>');res[k]=res[k]||[0,0,0];const w=R.winner;if(w<0||w===null||w===undefined)res[k][2]++;else if(lv[w]===pr[0]&&(lv[0]!==lv[1]||w===sw))res[k][0]++;else res[k][1]++;
  if(learn)A2.learnAll(R.winner,0.015);else{A2.pick.rec=[];A2.resetDec();A2.endGameOpp()}}
 process.send({res,brain:A2.exportBrain(),ms:Date.now()-t0});process.exit(0)}
module.exports={game,army};
// ---- entrenamiento: rondas de partidas en paralelo; cada proceso parte del cerebro común y devuelve su cerebro; se fusionan (W promedio, DEC suma de incrementos, OPP promedio)
function merge(base,outs){const B=JSON.parse(JSON.stringify(base));
 for(const l of A2.LEVELS){const bw=base.b[l].W.slice();const n=outs.length;B.b[l].W=bw.map((_,i)=>outs.reduce((s,o)=>s+o.brain.b[l].W[i],0)/n);
  const D0=base.b[l].DEC,DM=B.b[l].DEC;for(const o of outs){const Dc=o.brain.b[l].DEC;for(const k in Dc){const a=Dc[k],b0=D0[k]||[0,0];const e=DM[k]||(DM[k]=[0,0]);if(!D0[k]||o!==outs[0]||true){e[0]+=a[0]-b0[0];e[1]+=a[1]-b0[1]}}}
  for(const k in DM){const e=DM[k];if(D0[k]&&outs.length){/* sumados n incrementos sobre base ya incluida una vez */}}}
 // el bucle anterior suma incrementos a la copia de base: base + Σ(hijo-base)
 const opp={};const keys=new Set();outs.forEach(o=>Object.keys(o.brain.opp||{}).forEach(k=>keys.add(k)));for(const k of keys)opp[k]=Math.round(outs.reduce((s,o)=>s+((o.brain.opp||{})[k]||0),0)/outs.length*100)/100;B.opp=opp;return B}
const tmp=(p,B)=>{fs.writeFileSync(p,JSON.stringify(B))};
function runChild(bf,G,seed,pairs,explore,learn){return new Promise(res=>{const c=fork(__filename,['child',bf,String(G),String(seed),JSON.stringify(pairs),String(explore),learn?'1':'0']);c.on('message',m=>res(m));c.on('exit',()=>res(null))})}
function save(B){const slim=JSON.parse(JSON.stringify(B));for(const l of A2.LEVELS){const D_=slim.b[l].DEC;for(const k in D_){if(D_[k][1]<2)delete D_[k];else D_[k]=[Math.round(D_[k][0]*100)/100,Math.round(D_[k][1]*100)/100]}slim.b[l].W=slim.b[l].W.map(x=>Math.round(x*1e4)/1e4)}for(const k in slim.opp)if(slim.opp[k]<0.5)delete slim.opp[k];
 fs.writeFileSync(BRAINF,JSON.stringify(slim));fs.writeFileSync(BRAINJS,'// Cerebro de la IA (easy/medium/hard) preentrenado por autojuego: selfplay.js train. Se carga en AI2.loadAll().\n(function(r){r.AIBRAIN='+JSON.stringify(slim)+';if(typeof module!=="undefined")module.exports=r.AIBRAIN})(typeof window!=="undefined"?window:this);\n')}
if(process.argv[2]==='train'){(async()=>{const ROUNDS=+process.argv[3]||10,G=+process.argv[4]||12,NP=+process.argv[5]||8;
 let base=fs.existsSync(BRAINF)&&process.argv[6]!=='fresh'?JSON.parse(fs.readFileSync(BRAINF,'utf8')):(A2.importBrain({b:{}}),A2.exportBrain());
 const PAIRS=[['easy','easy'],['easy','medium'],['medium','medium'],['medium','easy'],['medium','hard'],['hard','hard'],['hard','medium'],['hard','easy']];
 for(let rd=0;rd<ROUNDS;rd++){const t0=Date.now();const outs=[];const bf='/tmp/brain_base.json';tmp(bf,base);
  const explore=Math.max(0.04,0.2*(1-rd/ROUNDS));
  const ps=[];for(let k=0;k<NP;k++){const pairs=[PAIRS[(k+rd)%PAIRS.length],PAIRS[(k+rd+3)%PAIRS.length]];ps.push(runChild(bf,G,100000+rd*1000+k*50,pairs,explore,true))}
  for(const m of await Promise.all(ps))if(m)outs.push(m);
  if(!outs.length){console.log('sin resultados');continue}
  base=merge(base,outs);save(base);
  const agg={};outs.forEach(o=>{for(const k in o.res){agg[k]=agg[k]||[0,0,0];o.res[k].forEach((v,i)=>agg[k][i]+=v)}});
  console.log('ronda',rd+1,'/',ROUNDS,((Date.now()-t0)/1000).toFixed(0)+'s',Object.entries(agg).map(([k,v])=>k+':'+v.join('/')).join(' '),'W hard',base.b.hard.W.map(x=>x.toFixed(2)).join(','))}
 console.log('listo')})()}
