// La IA no hace siempre lo mismo: en partidas IA vs IA se usan variantes distintas de objetivo de ataque y de destino de movimiento/retirada; todas las acciones son válidas (el motor no las rechaza).
const D=require('../data/data.json'),E=require('./state.js'),AI=require('./ai.js'),A2=require('./ai2.js'),SP=require('./selfplay.js');
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FALLO',m)}};
const tags={},rej={n:0},tot={n:0};
// Bucle de partida propio (copia de selfplay.game): solo se auditan las acciones REALMENTE aplicadas a la partida, no las anticipaciones de la IA sobre copias
function play(gg,lv,onApply){const r=AI.mk(gg*13+7);const sp=[SP.army('EMPIRE',gg,r),SP.army('REBEL',gg+1,r)];let S=E.newGame(D,sp,gg,{mission:true});let n=0;A2.startGame();
 const rr=[AI.mk(gg*31+1),AI.mk(gg*31+2)];
 while(S.phase!=='over'&&n++<7000){let ac=null,pp=0;for(const p of[S.turn===null?0:S.turn,1-(S.turn===null?0:S.turn)]){ac=AI.choose(D,S,p,lv[p],rr[p]);if(ac){pp=p;break}}if(!ac)break;
  A2.observe(D,S,ac,pp);const pre=(ac.v||ac.tl)?JSON.parse(JSON.stringify(S)):null;const res=E.apply(D,S,ac);onApply&&onApply(ac,pre,res);
  if(res.error){const fb=S.sub==='acting'?{t:'endActivation',p:S.turn}:{t:'pass',p:S.turn};const r2=E.apply(D,S,fb);if(r2.error)break;S=r2.state;continue}S=res.state}
 return {winner:S.phase==='over'?S.winner:-1,vp:S.vp,n}}

const lv=process.env.LV||'hard';let done=0;
const onApply=(a,pre,r)=>{if(!(a.v||a.tl))return;tot.n++;const k=a.v?'mv:'+a.v:'tgt:'+a.tl;tags[k]=(tags[k]||0)+1;if(r.error){rej.n++;console.log('rechazada',k,r.error)}};
for(let g=1;g<=6;g++){const r=play(g*17,[lv,lv],onApply);if(r.winner>=0||r.n>50)done++}
const ks=Object.keys(tags);console.log('variantes usadas',ks.length,JSON.stringify(tags).slice(0,400));
ok(done===6,'las partidas terminan');ok(rej.n===0,'variantes rechazadas por el motor en la partida real: '+rej.n+' de '+tot.n);
ok(ks.filter(k=>k.startsWith('mv:')).length>=4,'al menos 4 destinos de movimiento distintos');ok(ks.filter(k=>k.startsWith('tgt:')).length>=4,'al menos 4 tipos de objetivo de ataque distintos');
console.log(fails?'FALLO':'ok');process.exit(fails?1:0)
