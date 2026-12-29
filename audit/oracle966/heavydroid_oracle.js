// ORÁCULO 966: Engaged y Withdraw (p.19/29): «An Engaged unit cannot make Moves… An Engaged unit may Withdraw during its Activation to leave Melee. To Withdraw, a unit must make a Move action. The unit's Speed becomes 1 during this Move action, before applying effects that increase or reduce speed. A unit with a Speed of 0 cannot Withdraw. A unit cannot Move into Melee during an Activation that it Withdraws. A unit cannot make a Standby action or an attack and Withdraw during the same Activation.» (Creature y Heavy Troopers sí pueden atacar y Withdraw). Moves reales.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),CardFx=require(J+'cardfx.js'),Geo=require(J+'geometry.js'),Dice=require(J+'dice.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
Dice.rollPool=(r,k,cs)=>cs.map(c=>({color:c,face:k==='atk'?'blank':'blank'}));Dice.rollDie=(r,k,c)=>({color:c,face:'blank'});
const ST=103,TAUN=30,DK=181,FACT={103:'Empire',30:'Rebel',181:'Separatist'};
const mk=(atk,imm)=>{const S=E.newGame(D,[{faction:FACT[atk],units:[{id:atk}],hand:[]},{faction:'Empire',units:[{id:ST}],hand:[]}],3,{});for(const k in S.units)S.units[k].deployed=true;
 const X=S.players[0].units[0],Z=S.players[1].units[0];S.units[X].minis.forEach((m,i)=>{m.x=30+i*(atk===TAUN?4:1.2);m.y=10;m.ang=-Math.PI/2;m.dead=false});S.units[Z].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=(atk===TAUN?11.4:11);m.ang=-Math.PI/2;m.dead=false});
 S.phase='activation';S.sub='acting';S.turn=0;S.units[X].order={rank:'Corps',faceup:true};S.cur={uid:X,actions:2,done:[],suppressed:false,needRally:false};if(imm)S.units[X].tokens.immobilize=imm;return {S,X,Z}};
/* Heavy Droid Trooper (Droidekas #181, Aqua Droids #183): «both Heavy Troopers and Droid Troopers». Heavy: Reverse Moves, Pivot aun Engaged, atacar y Withdraw en la misma Activación. Droid: no pierde acción por Suppressed. */
const ANG=Math.PI/2;
let c,r;
const piv=(c,deg)=>{const u=c.S.units[c.X];const a=(u.minis[0].ang||0)+deg*Math.PI/180;return E.apply(D,c.S,{t:'move',p:0,uid:c.X,speed:1,pivot:true,ang:a})};
c=mk(DK,0);c.S.units[c.X].minis.forEach((m,i)=>{m.x=30+i*5});c.S.units[c.Z].minis.forEach((m,i)=>{m.x=30+i*5;m.y=11.5});r=piv(c,30);chk('Droidekas Engaged: Pivot permitido (Heavy Droid Trooper) (err '+r.error+')',!r.error);tick('pivot_eng');
c=mk(DK,0);c.S.units[c.X].minis.forEach((m,i)=>{m.x=30+i*5});c.S.units[c.Z].minis.forEach((m,i)=>{m.x=30+i*5;m.y=11.5});{const u=c.S.units[c.X],m0=u.minis[0];const q=E.apply(D,c.S,{t:'move',p:0,uid:c.X,speed:1,pos:CardFx.formation(D,u,m0.x,m0.y-Geo.templateLen(1,true)*0.9,-Math.PI/2)});chk('Control: con esa geometría el Droidekas está Engaged (Move estándar rechazado: '+q.error+')',!!q.error&&/Engaged/.test(q.error));tick('engaged_ctrl')}
c=mk(ST,0);r=piv(c,45);chk('Stormtroopers Engaged: no puede pivotar (err '+r.error+')',!!r.error);tick('pivot_st');
c=mk(DK,0);c.S.units[c.Z].minis.forEach(m=>{m.y=60});r=piv(c,45);chk('Droidekas libre: Pivot permitido (err '+r.error+')',!r.error);tick('pivot_free');
c=mk(DK,0);c.S.units[c.Z].minis.forEach(m=>{m.y=60});r=piv(c,120);chk('Droidekas: Pivot de más de 90° rechazado (err '+r.error+')',!!r.error);tick('pivot_120');
/* Reverse */
const rev=(c,id)=>{const u=c.S.units[c.X],m0=u.minis[0];const L=Geo.templateLen(1,true);const pos=CardFx.formation(D,u,m0.x,m0.y+L*0.9,-Math.PI/2);return E.apply(D,c.S,{t:'move',p:0,uid:c.X,speed:1,reverse:true,pos})};
c=mk(DK,0);c.S.units[c.Z].minis.forEach(m=>{m.y=60});r=rev(c);chk('Droidekas libre: Reverse Move permitido (err '+r.error+')',!r.error||!/Reverse: este tipo/.test(r.error));tick('rev_ok');
c=mk(ST,0);c.S.units[c.Z].minis.forEach(m=>{m.y=60});r=rev(c);chk('Stormtroopers (sin peana con muesca): Reverse rechazado (err '+r.error+')',!!r.error);tick('rev_st');
/* Droid Trooper: Suppressed sin pérdida de acción; Pánico sí */
const run=(sup0,seed)=>{const c=mk(DK,0);c.S.adv=[null,null];c.S.pend=[];c.S.objs=[];c.S.sub='choose';c.S.cur=null;c.S.lastPass=[false,false];c.S.units[c.X].tokens.suppression=sup0;c.S.rng=seed*7727;let r=E.apply(D,c.S,{t:'activate',p:0,uid:c.X});let g=0;while(!r.error&&r.state&&r.state.pend&&r.state.pend.length&&g++<20){const pd=r.state.pend[0];r=E.apply(D,r.state,{t:'decide',p:pd.p,choice:pd.opts[0]})}
 if(r.error)return null;return {sup:r.state.units[c.X].tokens.suppression,act:r.state.cur.actions}};
const seen={};const cou=D.units[DK].courage;
for(let seed=1;seed<=20;seed++)for(const s0 of [2,4,9]){const o=run(s0,seed);if(!o)continue;const cc=typeof cou==='number'?cou:2;const exp=o.sup>=2*cc?0:2;seen[exp?'ok':'panic']=(seen[exp?'ok':'panic']||0)+1;chk('Droidekas sup '+o.sup+' (Coraje '+cou+'): acciones '+o.act+' (esperado '+exp+')',o.act===exp);tick('sup')}
console.log('ORÁCULO 966 (Heavy Droid Trooper) : '+nchk+' comprobaciones '+JSON.stringify(cnt)+' '+JSON.stringify(seen));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,12).join('\n'):'SIN VIOLACIONES');
