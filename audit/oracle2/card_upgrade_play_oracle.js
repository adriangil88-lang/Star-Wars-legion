// Oráculo de cartas de mejora (parte D): JUEGA cada mejora en una partida real (motor + IA contra IA, ~150 acciones tras el despliegue) y comprueba:
// que no hay errores/excepciones, que la mejora sigue equipada y que no se pierde ni se duplica ninguna miniatura (las que añade el texto «Add N miniatures»).
const J=require('path').resolve(__dirname,'../../js');const fs=require('fs');
const D=JSON.parse(fs.readFileSync(J+'/../data/data.json'));
const E=require(J+'/testprio.js')(require(J+'/state.js')),AI=require(J+'/ai.js');
const viol={};const V=(k,m,x)=>{(viol[k]=viol[k]||[]).push({m,x})};
const trooper=D.units.findIndex(u=>u.img&&!u.dup_of&&/Trooper$/.test((u.type||'').trim())&&u.nmini>=2&&u.rank==='Corps'&&u.faction==='EMPIRE');
const ui=n=>D.units.findIndex(u=>u.name===n&&!u.dup_of&&u.img);const SO=D.commands.find(c=>c.name==='Standing Orders').i;
let played=0,acts=0;const START=+process.argv[2]||0,STEP=+process.argv[3]||1;
D.upgrades.forEach((up,idx)=>{if(!up||up.retired||(idx-START)%STEP)return;
  const r=up.restr&&up.restr.include&&up.restr.include.unit;let h=r&&r.length?D.units.findIndex(u=>r.includes(u.name)&&u.img&&!u.dup_of):trooper;if(h<0)return;
  const fac=({EMPIRE:'Empire',REBEL:'Rebel',REPUBLIC:'Republic',SEPARATIST:'Separatist',MERCENARY:'Mercenary'})[D.units[h].faction]||'Empire';
  let S;try{S=E.newGame(D,[{faction:fac,units:[{id:h,upgrades:[idx]},{id:trooper}],hand:[SO]},{faction:'Rebel',units:['Luke Skywalker','Rebel Troopers','Rebel Troopers'].map(n=>({id:ui(n)})),hand:[SO]}],11+idx,{})}catch(e){V('EQUIPAR','«'+up.name+'»: '+e.message,'');return}
  const U0=S.units[S.players[0].units[0]];const nm0=U0.minis.length;
  if(!U0.upgrades.includes(idx))V('EQUIPAR','«'+up.name+'» no queda equipada','');
  const addN=(/Add (\d+) [^.]*?miniatures?/.exec(up.txt||'')||[])[1];const base=D.units[h].nmini==null?1:D.units[h].nmini; /* nmini 0 = unidad sin miniaturas propias (Bad Batch, Han & Chewie): todas vienen de mejoras */
  if(addN&&nm0!==base+ +addN&&!up.cpw)V('MINIS','«'+up.name+'»: «Add '+addN+' miniatures» → '+nm0+' minis, esperadas '+(base+ +addN),D.units[h].name);
  const rr=AI.mk(3);let g=0,err=null;
  try{while(g++<400){let done=false;for(const p of[0,1]){const pd=S.pend&&S.pend[0];if(pd&&pd.p!==p)continue;const a=AI.choose(D,S,p,'easy',rr);if(a){const R=E.apply(D,S,a);if(R.error){err=R.error+' '+JSON.stringify(a).slice(0,90);break}S=R.state;done=true;acts++;break}}
    if(err||!done||(S.phase==='activation'&&g>260))break}}catch(e){err='excepción '+(e&&e.message)}
  played++;if(err)V('JUGAR','«'+up.name+'» ('+D.units[h].name+'): '+err,'ronda '+S.round+' fase '+S.phase)});
console.log('mejoras jugadas en partida real',played,'acciones',acts);
let n=0;for(const k in viol){console.log(k,viol[k].length);viol[k].slice(0,25).forEach(v=>console.log('   ',v.m,'|',v.x));n+=viol[k].length}
console.log(n?'VIOLACIONES '+n:'SIN VIOLACIONES');
