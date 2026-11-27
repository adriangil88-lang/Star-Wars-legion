const D=require('../data/data.json'),E=require('./state.js'),AI=require('./ai.js');
const f=n=>D.units.findIndex(u=>u.name===n&&u.img&&!u.dup_of);
let fails=0,aside=0,done=0;
for(let seed=1;seed<=8;seed++){const r=AI.mk(seed);
 const sp=[{faction:'Empire',bf:'tempest',units:['Major Marquand','Stormtroopers','Scout Troopers','Imperial Death Troopers','74-Z Speeder Bikes'].map(n=>({id:f(n)})),hand:AI.buildHand(D,'Empire',r)},{faction:'Rebel',units:['Luke Skywalker','Rebel Troopers','Rebel Troopers'].map(n=>({id:f(n)})),hand:AI.buildHand(D,'Rebel',r)}];
 let S=E.newGame(D,sp,seed,{mission:true});let n=0,errs=0;
 while(S.phase!=='over'&&n++<5000){let a=null;for(const p of[S.turn===null?0:S.turn,1-(S.turn===null?0:S.turn)]){a=AI.choose(D,S,p,'easy',r);if(a)break}
  if(!a){console.log('FALLO atascado seed',seed,S.phase,S.sub);fails++;break}
  const res=E.apply(D,S,a);if(res.error){errs++;if(errs>30){console.log('FALLO errores',res.error);fails++;break}const fb=S.sub==='acting'?{t:'endActivation',p:S.turn}:{t:'pass',p:S.turn};const r2=E.apply(D,S,fb);if(r2.error)break;S=r2.state;continue}
  if((res.events||[]).some(e=>e.card==='Tempest Force'&&/despliega/.test(e.txt||'')))aside++;S=res.state}
 if(S.phase==='over')done++;else if(!fails){console.log('FALLO no terminó',seed);fails++}}
if(!aside){console.log('FALLO: nunca se desplegó una unidad apartada');fails++}
console.log(fails?'FALLO':'ok','terminadas',done,'apartadas desplegadas',aside);process.exit(fails?1:0)
