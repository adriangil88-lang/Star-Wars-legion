// ORÁCULO 958: Juyo Mastery (FAQ: «While a unit with the Juyo Mastery keyword has 1 or more Wound tokens, it can make 1 additional action during its Make Actions step. A unit with Juyo Mastery may only make 2 Move actions during its Activation, including free actions.»). Maul #180: Activación real con/sin Heridas, Suppressed, y Moves reales hasta el límite.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),CardFx=require(J+'cardfx.js'),Geo=require(J+'geometry.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const mk=(id,fac,vd)=>{const S=E.newGame(D,[{faction:fac,units:[{id}],hand:[]},{faction:'Empire',units:[{id:103}],hand:[]}],3,{});S.adv=[null,null];S.pend=[];S.objs=[];for(const k in S.units)S.units[k].deployed=true;
 const X=S.players[0].units[0],Z=S.players[1].units[0];S.units[X].minis.forEach(m=>{m.x=30;m.y=10;m.ang=Math.PI/2;m.dead=false});S.units[Z].minis.forEach((m,i)=>{m.x=60+i*1.2;m.y=80;m.ang=-Math.PI/2;m.dead=false});
 if(vd)S.units[X].tokens.vdmg=1;S.phase='activation';S.sub='choose';S.turn=0;S.lastPass=[false,false];S.units[X].order={rank:'Corps',faceup:true};return {S,X}};
/* Vehicle Damage (Resiliency): un Vehículo SIN AI con ficha de Vehicle Damage tira 1 dado blanco de defensa al iniciar su Activación; en Blank hace 1 acción menos. Sin ficha, o con AI, no tira. */
const run=(id,fac,vd,seed)=>{const c=mk(id,fac,vd);c.S.rng=seed*5273;let r=E.apply(D,c.S,{t:'activate',p:0,uid:c.X});let evs=(r.events||[]).slice();let g=0;while(!r.error&&r.state&&r.state.pend&&r.state.pend.length&&g++<20){const pd=r.state.pend[0];r=E.apply(D,r.state,{t:'decide',p:pd.p,choice:pd.opts[0]});evs=evs.concat(r.events||[])}
 if(r.error)return null;return {act:r.state.cur.actions,roll:evs.find(e=>e.t==='vdmgRoll')}};
const seen={};
for(let seed=1;seed<=60;seed++){
 let o=run(25,'Rebel',1,seed);if(o){const blank=o.roll&&o.roll.face==='blank';chk('X-34 con ficha, semilla '+seed+': tira el dado (roll '+(o.roll&&o.roll.face)+')',!!o.roll);chk('X-34 con ficha, semilla '+seed+': acciones '+o.act+' (esperado '+(blank?1:2)+')',o.act===(blank?1:2));seen[blank?'blank':'noblank']=(seen[blank?'blank':'noblank']||0)+1;tick('vd')}
 o=run(25,'Rebel',0,seed);if(o){chk('X-34 sin ficha: no tira dado y hace 2 acciones (act '+o.act+')',!o.roll&&o.act===2);tick('novd')}
 o=run(179,'Separatist',1,seed);if(o){chk('AAT con AI y ficha: no tira el dado de Vehicle Damage (roll '+(o.roll&&o.roll.face)+')',!o.roll);tick('ai')}}
chk('cubre Blank',(seen.blank||0)>0);chk('cubre no Blank',(seen.noblank||0)>0);
console.log('ORÁCULO 962 (Vehicle Damage / Resiliency) : '+nchk+' comprobaciones '+JSON.stringify(cnt)+' '+JSON.stringify(seen));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,12).join('\n'):'SIN VIOLACIONES');
