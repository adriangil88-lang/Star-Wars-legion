const D=require('../data/data.json'),E=require('./state.js'),AI=require('./ai.js');
let f=0;const ok=(c,m)=>{if(!c){f++;console.log('FALLO',m)}};
const uid=(n,r)=>D.units.findIndex(u=>u.name===n&&!u.dup_of&&u.faction==='REPUBLIC'&&(!r||u.rank===r));
const combos=[['Assault','Decisive','Hand Picked'],['Garrison','Patient','Armored Support'],['Scout','Wise','Forward Observers'],['Scout','Wise','Elite Repulsor Crews'],['Assault','Patient','Superior ARC Training']];
const ev={};
combos.forEach((tr,ci)=>{for(let seed=1;seed<=2;seed++){let s=(ci*10+seed)*4421;const rn=()=>{s=(s*1103515245+12345)&0x7fffffff;return s/0x7fffffff};
 const names=[['Jedi Knight General'],['Jedi Knight','Operative'],['Clone Trooper Infantry'],['Clone Trooper Infantry'],['Clone Trooper Infantry'],['ARF Troopers'],['Clone Commandos'],['Arc Troopers'],['BARC Speeder']];
 const sp=[{faction:'Republic',bf:'custclone',traits:{bat:tr[0],jedi:tr[1],vet:tr[2]},units:names.map(n=>({id:uid(...n)})),hand:AI.buildHand(D,'Republic',rn)},{faction:'Empire',units:['Stormtroopers','Stormtroopers','Stormtroopers'].map(n=>({id:D.units.findIndex(u=>u.name===n&&!u.dup_of&&u.faction==='EMPIRE')})),hand:AI.buildHand(D,'Empire',rn)}];
 let S=E.newGame(D,sp,seed,{mission:true}),n=0,errs=0;
 while(S.phase!=='over'&&n++<8000){let a=null;for(const p of[S.turn===null?0:S.turn,1-(S.turn===null?0:S.turn)]){a=AI.choose(D,S,p,'easy',rn);if(a)break}
  if(!a){console.log('FALLO atascado',tr,S.phase,S.sub);f++;break}
  const res=E.apply(D,S,a);if(res.error){if(++errs>80){console.log('FALLO errores',res.error);f++;break}const fb=S.sub==='acting'?{t:'endActivation',p:S.turn}:{t:'pass',p:S.turn};const r2=E.apply(D,S,fb);if(r2.error){console.log('ERR',tr.join('/'),res.error,'|',r2.error,JSON.stringify(a).slice(0,120),S.pend&&S.pend[0]&&S.pend[0].eff);f++;break}S=r2.state;continue}
  for(const e of res.events||[])if(/Custom Clone/.test(e.card||e.up||''))ev[e.card||e.up]=(ev[e.card||e.up]||0)+1;S=res.state}
 if(S.phase!=='over'&&!f){console.log('FALLO no terminó',tr,S.phase,S.sub,n);f++}}});
console.log(f?'FALLOS '+f:'ctgame OK',JSON.stringify(ev));process.exit(f?1:0)
