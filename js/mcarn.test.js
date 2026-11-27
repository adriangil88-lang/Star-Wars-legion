const D=require('../data/data.json'),E=require('./state.js'),A=require('./attack.js'),AI=require('./ai.js');
let f=0;const ok=(c,m)=>{if(!c){f++;console.log('FALLO',m)}};
const id=n=>D.units.findIndex(u=>u.name===n&&!u.dup_of);const up=n=>D.upgrades.findIndex(u=>u.name===n&&!u.retired);
let seen=0,sd=0;
for(let seed=1;seed<=3;seed++){let s=seed*104729;const r=()=>{s=(s*1103515245+12345)&0x7fffffff;return s/0x7fffffff};
 const sp=[{faction:'Mercenary',units:[{id:id('IG-11'),upgrades:[up('Mechanical Carnage')]},{id:id('Bossk'),upgrades:[up('Cold Blooded')]},{id:id('Mandalorian Warriors')}].map(x=>x),hand:AI.buildHand(D,'Mercenary',r)},{faction:'Rebel',units:['Luke Skywalker','Rebel Troopers','Rebel Troopers'].map(n=>({id:id(n)})),hand:AI.buildHand(D,'Rebel',r)}];
 let S=E.newGame(D,sp,seed,{mission:true});const ig=S.units[S.players[0].units[0]];
 let chk=false;
 let n=0,errs=0;while(S.phase!=='over'&&n++<5000){let a=null;for(const p of[S.turn===null?0:S.turn,1-(S.turn===null?0:S.turn)]){a=AI.choose(D,S,p,'easy',r);if(a)break}
  if(!a){console.log('FALLO atascado',seed,S.phase,S.sub);f++;break}
  const res=E.apply(D,S,a);if(res.error){if(++errs>60){console.log('FALLO errores',res.error);f++;break}const fb=S.sub==='acting'?{t:'endActivation',p:S.turn}:{t:'pass',p:S.turn};const r2=E.apply(D,S,fb);if(r2.error)break;S=r2.state;continue}
  for(const e of res.events||[])if(e.card==='Mechanical Carnage')seen++;S=res.state;if(!chk&&S.round>=1&&S.phase==='activation'){chk=true;ok(A.ukw(D,S.units[ig.id||S.players[0].units[0]]).includes('Self-Destruct 4'),'IG-11 Self-Destruct 4')}}
 if(S.phase!=='over'&&!f){console.log('FALLO no terminó',seed);f++}}
console.log(f?'FALLOS':'mcarn ok','eventos MC',seen);process.exit(f?1:0)
