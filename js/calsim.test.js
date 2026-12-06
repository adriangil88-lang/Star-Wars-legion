const D=require('../data/data.json'),E=require('./state.js'),AI=require('./ai.js');
const f=n=>D.units.findIndex(u=>u.name===n&&u.img&&!u.dup_of);
function play(seed,cal){const r=AI.mk(seed);
 const sp=[{faction:'Empire',units:['Darth Vader','Stormtroopers','Stormtroopers','Snowtroopers'].map(n=>({id:f(n)})),hand:AI.buildHand(D,'Empire',r)},
           {faction:'Rebel',units:['Luke Skywalker','Rebel Troopers','Rebel Troopers','Rebel Commandos'].map(n=>({id:f(n)})),hand:AI.buildHand(D,'Rebel',r)}];
 let S=E.newGame(D,sp,seed,{mission:true,calamity:cal});let n=0,errs=0;const eff={};
 while(S.phase!=='over'&&n++<6000){let a=null;for(const p of[S.turn===null?0:S.turn,1-(S.turn===null?0:S.turn)]){a=AI.choose(D,S,p,'easy',r);if(a)break}
  if(!a)return {stuck:true,phase:S.phase,sub:S.sub,pend:(S.pend||[]).map(p=>p.eff+':'+p.p),n,eff};
  const res=E.apply(D,S,a);if(res.error){errs++;if(errs<4&&process.env.V)console.log('ERR',JSON.stringify(a).slice(0,160),res.error,(S.pend||[]).map(p=>p.eff+':'+p.p));if(errs>40)return {errs,a:JSON.stringify(a).slice(0,150),err:res.error,n,pend:(S.pend||[]).map(p=>p.eff)};continue}
  S=res.state;(res.events||[]).forEach(e=>{if(e.t==='calamity')eff[e.eff]=(eff[e.eff]||0)+1})}
 return {over:S.phase==='over',round:S.round,errs,n,eff}}
for(const c of [undefined,'weather','fusion','fauna','base'])console.log(c,JSON.stringify(play(11,c)));
