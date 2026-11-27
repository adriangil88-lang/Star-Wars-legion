// Caught in a Web (Ploy) y Despair (supresión tras cuerpo a cuerpo): partidas IA vs IA con ambas cartas
const D=require('../data/data.json'),E=require('./state.js'),AI=require('./ai.js');
const ui=(n,f)=>D.units.findIndex(u=>u.name===n&&!u.dup_of&&(!f||u.faction===f));const up=n=>D.upgrades.find(u=>u.name===n).i;
const TERR=[{id:'t2',poly:[[20,6],[26,6],[26,12],[20,12]],h:1.2,type:'scatter',mv:'open',cover:'light'}];
let bad=0,ploy=0,spend=0,desp=0,steps=0;
const cnt=(S,r)=>{};
for(let g=1;g<=30;g++){const r=AI.mk(g*91);
 const A={faction:'Separatist',units:[{id:ui('Admiral Trench','SEPARATIST'),upgrades:[up('Caught in a Web')]},{id:ui('B1 Battle Droids')},{id:ui('B1 Battle Droids')}]};
 const B={faction:'Empire',units:[{id:ui('Darth Vader','EMPIRE'),upgrades:[up('Despair')]},{id:ui('Stormtroopers')},{id:ui('Stormtroopers')},{id:ui('Stormtroopers')}]};
 [A,B].forEach((s,i)=>s.hand=AI.buildHand(D,s.faction,r));
 let S;try{S=E.newGame(D,[A,B],g,{mission:true,terrain:TERR})}catch(e){bad++;console.log('newGame',g,e.message);continue}
 for(const id in S.units)if(S.units[id].owner===1)S.units[id].tokens.ploy=3;
 let n=0,why='';const lvl=g%3?'easy':'hard';
 while(S.phase!=='over'&&n++<6000){let a=null;try{for(const p of[S.turn===null?0:S.turn,1-(S.turn===null?0:S.turn)]){a=AI.choose(D,S,p,lvl,r);if(a)break}}catch(e){why='EXC-AI '+e.message+' '+(e.stack||'').split('\n')[1];break}
  if(!a){why='atascado '+S.phase+'/'+S.sub;break}
  for(const q of (S.pend||[]))if(q.eff==='ploySpend')spend++;const pd=(S.pend||[])[0];if(pd){if(pd.eff==='upAct'&&pd.data&&pd.data.ef==='ploy')ploy++}
  let res;try{res=E.apply(D,S,a)}catch(e){why='EXC '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' | ');break}
  if(res.error){why='ERR '+res.error+' '+JSON.stringify(a).slice(0,150);break}
  for(const e of res.events||[])if(e.t==='upfx'&&e.up==='Despair')desp++;S=res.state;steps++}
 if(why||S.phase!=='over'){bad++;console.log('FALLA g',g,lvl,why||'no termina')}}
console.log('caught: fallos',bad,'pasos',steps,'ploy',ploy,'ploySpend',spend,'despair',desp);process.exitCode=bad?1:0
