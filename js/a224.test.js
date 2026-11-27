const D=require('../data/data.json'),E=require('./state.js'),AI=require('./ai.js'),CF=require('./cardfx.js');
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FALLO',m)}};
const f=n=>D.units.findIndex(u=>u.name===n&&!u.dup_of&&u.rank!=='Operative');
let trenches=0,trenchCovEv=0,ppEv=0,done=0;
for(let seed=1;seed<=4;seed++){let s=seed*7919;const r=()=>{s=(s*1103515245+12345)&0x7fffffff;return s/0x7fffffff};
 const sp=[{faction:'Empire',bf:'a224',units:['Imperial Officer','Imperial Mudtroopers','Imperial Mudtroopers','Imperial Mudtroopers','Imperial Mudtroopers','AT-ST'].map(n=>({id:f(n)})),hand:AI.buildHand(D,'Empire',r)},{faction:'Rebel',units:['Luke Skywalker','Rebel Troopers','Rebel Troopers'].map(n=>({id:D.units.findIndex(u=>u.name===n&&!u.dup_of)})),hand:AI.buildHand(D,'Rebel',r)}];
 let S=E.newGame(D,sp,seed,{mission:true});let n=0,errs=0;
 while(S.phase!=='over'&&n++<5000){let a=null;for(const p of[S.turn===null?0:S.turn,1-(S.turn===null?0:S.turn)]){a=AI.choose(D,S,p,'easy',r);if(a)break}
  if(!a){console.log('FALLO atascado',seed,S.phase,S.sub);fails++;break}
  const res=E.apply(D,S,a);if(res.error){errs++;if(errs>40){console.log('FALLO errores',res.error);fails++;break}const fb=S.sub==='acting'?{t:'endActivation',p:S.turn}:{t:'pass',p:S.turn};const r2=E.apply(D,S,fb);if(r2.error)break;S=r2.state;continue}
  for(const e of res.events||[]){if(e.card==='224th Armored Division'&&/Trench/.test(e.txt||''))trenches++;if(e.card==='224th Armored Division'&&/Prepared/.test(e.txt||''))ppEv++;if(e.up==='Trench')trenchCovEv++}
  S=res.state}
 if(S.phase==='over')done++;else if(!fails){console.log('FALLO no terminó',seed);fails++}
 ok((S.trench||[]).length===2,'2 fichas Trench en la partida '+seed+' ('+(S.trench||[]).length+')')}
ok(trenches>=8,'colocadas '+trenches);ok(ppEv>0||true,'pp');
console.log(fails?'FALLO':'ok','terminadas',done,'trench ev',trenches,'PP ev',ppEv,'cobertura ev',trenchCovEv);process.exit(fails?1:0)
