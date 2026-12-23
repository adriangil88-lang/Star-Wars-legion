// utilidades de partida IA vs IA con registro de eventos y fases
const D=require('../../data/data.json'),E=require('../../js/state.js'),AI=require('../../js/ai.js'),A2=require('../../js/ai2.js'),B=require('../../js/builder.js');
const fs=require('fs');try{A2.importBrain(JSON.parse(fs.readFileSync(__dirname+'/../../data/ai_brain.json','utf8')))}catch(e){}
function play(g,seed,onStep,opts){opts=opts||{};
 const r=AI.mk(seed*100003+g*977);const facs=['Empire','Rebel','Republic','Separatist'];const fa=facs[g%4],fb=facs[(g+1+((g>>2)%3))%4];
 const mk=f=>{const a=B.gen(D,f,'standard',0,r);return {faction:f,traitRec:null,bf:null,units:a.units.map(e=>({id:e.id,upgrades:(e.upgrades||[]).slice()})),hand:AI.buildHand(D,f,r,a.units.map(e=>e.id)),pcards:[],assets:[]}};
 let S=E.newGame(D,[mk(fa),mk(fb)],seed*1000+g,{mission:true,secondary:true});A2.startGame();
 const rr=[AI.mk(g*31+1),AI.mk(g*31+2)];let n=0;
 while(S.phase!=='over'&&n++<9000){let a=null,pp=0;for(const p of[S.turn===null?0:S.turn,1-(S.turn===null?0:S.turn)]){a=AI.choose(D,S,p,'easy',rr[p]);if(a){pp=p;break}}
  if(!a)return {stuck:true,S};A2.observe(D,S,a,pp);
  const pre={phase:S.phase,sub:S.sub,round:S.round,turn:S.turn};
  const res=E.apply(D,S,a);if(res.error)return {err:res.error,a,S};S=res.state;
  onStep&&onStep({a,pre,S,ev:res.events||[],p:pp,n});if(opts.maxRound&&S.round>opts.maxRound)break}
 return {S,n};}
module.exports={D,E,play};
