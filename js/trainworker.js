/* Worker de autoaprendizaje: la IA juega contra sí misma fuera del hilo principal (la pantalla no se congela).
   Mensajes: {t:'go',brain,total,seed0} -> {t:'prog',done,res} cada partida, {t:'done',brain,res} al terminar; {t:'stop'} para parar. */
self.window=self;
importScripts('army.js','geometry.js','los.js','terrain.js','maps.js','dice.js','attack.js','mission.js','cards.js','cardfx.js','cardsec.js','cardcmd.js','missionbuild.js','calamity.js','specops.js','event.js','tfx.js','state.js','ai.js','aibrain.js','ai2.js');
let STOP=false,D=null;
const E=self.Engine,AI=self.AI,A2=self.AI2;
const PAIRS=[['easy','medium'],['medium','medium'],['medium','hard'],['hard','hard'],['hard','medium'],['easy','hard']];
function armyOf(f,gg,r){const uu=D.units.map((u,i)=>({u,i})),P=uu.filter(x=>x.u.faction.toUpperCase()===f&&x.u.img&&x.u.dup_of==null&&x.u.rank==='Corps'),c=uu.filter(x=>x.u.faction.toUpperCase()===f&&x.u.img&&x.u.dup_of==null&&x.u.rank==='Commander');
 const x=[c[gg%c.length],P[gg%P.length],P[(gg+3)%P.length],P[(gg+5)%P.length]];return {faction:f==='EMPIRE'?'Empire':'Rebel',units:x.map(q=>({id:q.i})),hand:AI.buildHand(D,f==='EMPIRE'?'Empire':'Rebel',r,x.map(q=>q.i))}}
function game(gg,pr,total,done){const sw=gg%2,lv=sw?[pr[1],pr[0]]:pr,r=AI.mk(gg*13+7);const sp=[armyOf('EMPIRE',gg,r),armyOf('REBEL',gg+1,r)];let S=E.newGame(D,sp,gg,{mission:true});const rr=[AI.mk(gg*31+1),AI.mk(gg*31+2)];let n=0;A2.startGame();A2.pick.EXPLORE=Math.max(0.04,0.18*(1-done/Math.max(1,total)));
 while(S.phase!=='over'&&n++<7000){let ac=null,pp=0;const t=S.turn===null?0:S.turn;for(const p of[t,1-t]){ac=AI.choose(D,S,p,lv[p],rr[p]);if(ac){pp=p;break}}if(!ac)break;A2.observe(D,S,ac,pp);const res=E.apply(D,S,ac);
  if(res.error){const fb=S.sub==='acting'?{t:'endActivation',p:S.turn}:{t:'pass',p:S.turn};const r2=E.apply(D,S,fb);if(r2.error)break;S=r2.state;continue}S=res.state}
 const w=S.phase==='over'?S.winner:-1;A2.learnAll(w,0.015);A2.pick.EXPLORE=0;return {w,lv,sw}}
self.onmessage=async e=>{const m=e.data;if(m.t==='stop'){STOP=true;return}
 if(m.t==='go'){STOP=false;try{if(!D)D=await (await fetch('../data/data.json')).json();A2.importBrain(m.brain);const res={};let done=0;
  while(done<m.total&&!STOP){const gg=m.seed0+done,pr=PAIRS[done%PAIRS.length];const R=game(gg,pr,m.total,done);const k=pr.join('>');const rs=res[k]=res[k]||[0,0,0];
   if(R.w<0||R.w===null||R.w===undefined)rs[2]++;else if(R.lv[R.w]===pr[0]&&(R.lv[0]!==R.lv[1]||R.w===R.sw))rs[0]++;else rs[1]++;done++;
   self.postMessage({t:'prog',done,res,brain:done%10===0?A2.exportBrain():null});await new Promise(r=>setTimeout(r,0))}
  self.postMessage({t:'done',done,res,brain:A2.exportBrain()})}catch(err){self.postMessage({t:'err',e:String(err&&err.stack||err)})}}};
