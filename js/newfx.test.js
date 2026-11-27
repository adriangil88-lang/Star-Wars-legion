// Partidas IA vs IA con las mecánicas nuevas: This Is the Way (Paz Vizsla, The Armorer), Force Lift (Yoda), Nanny+Grogu (IG-11)
const D=require('../data/data.json'),E=require('./state.js'),AI=require('./ai.js');
const ui=n=>D.units.findIndex(u=>u.name===n&&!u.dup_of);const up=n=>D.upgrades.find(u=>u.name===n).i;
const TERR=[{id:'t2',poly:[[20,6],[26,6],[26,12],[20,12]],h:1.2,type:'scatter',mv:'open',cover:'light'}];
let bad=0,twAct=0,flBar=0,flMove=0,steps=0;
for(let g=1;g<=24;g++){const r=AI.mk(g*77);
 const A=g%2?{faction:'Rebel',units:[{id:ui('Bo-Katan Kryze')},{id:ui('Paz Vizsla')},{id:ui('The Armorer')},{id:ui('Clan Wren Veterans')},{id:ui('IG-11'),upgrades:[up('"Nanny" Programming'),up('Grogu the Child')]}]}:{faction:'Rebel',units:[{id:ui('Bo-Katan Kryze')},{id:ui('Clan Kryze Veterans')},{id:ui('Rebel Troopers')},{id:ui('Rebel Troopers')}]};
 const B={faction:'Republic',units:[{id:ui('Yoda'),upgrades:[up('Force Lift')]},{id:ui('Clone Trooper Infantry')},{id:ui('Clone Trooper Infantry')}]};
 [A,B].forEach((s,i)=>s.hand=AI.buildHand(D,s.faction,r));
 let S;try{S=E.newGame(D,[A,B],g,{mission:true,terrain:TERR})}catch(e){bad++;console.log('newGame',g,e.message);continue}
 let n=0,why='';const lvl=g%3?'easy':'hard';
 while(S.phase!=='over'&&n++<6000){let a=null;try{for(const p of[S.turn===null?0:S.turn,1-(S.turn===null?0:S.turn)]){a=AI.choose(D,S,p,lvl,r);if(a)break}}catch(e){why='EXC-AI '+e.message+' '+(e.stack||'').split('\n')[1];break}
  if(!a){why='atascado '+S.phase+'/'+S.sub+' '+JSON.stringify((S.pend||[])[0]||null).slice(0,160);break}
  const pd=(S.pend||[])[0];if(pd){if(pd.eff==='twAct')twAct++;if(pd.eff==='flBar')flBar++;if(pd.eff==='flMove')flMove++}
  let res;try{res=E.apply(D,S,a)}catch(e){why='EXC '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' | ');break}
  if(res.error){why='ERR '+res.error+' '+JSON.stringify(a).slice(0,150);break}S=res.state;steps++}
 if(why||S.phase!=='over'){bad++;console.log('FALLA g',g,lvl,why||'no termina')}}
console.log('newfx: fallos',bad,'pasos',steps,'twAct',twAct,'flBar',flBar,'flMove',flMove);process.exitCode=bad?1:0
