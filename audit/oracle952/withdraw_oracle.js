// ORÁCULO 952: Engaged y Withdraw (p.19/29): «An Engaged unit cannot make Moves… An Engaged unit may Withdraw during its Activation to leave Melee. To Withdraw, a unit must make a Move action. The unit's Speed becomes 1 during this Move action, before applying effects that increase or reduce speed. A unit with a Speed of 0 cannot Withdraw. A unit cannot Move into Melee during an Activation that it Withdraws. A unit cannot make a Standby action or an attack and Withdraw during the same Activation.» (Creature y Heavy Troopers sí pueden atacar y Withdraw). Moves reales.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),CardFx=require(J+'cardfx.js'),Geo=require(J+'geometry.js'),Dice=require(J+'dice.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
Dice.rollPool=(r,k,cs)=>cs.map(c=>({color:c,face:k==='atk'?'blank':'blank'}));Dice.rollDie=(r,k,c)=>({color:c,face:'blank'});
const ST=103,TAUN=30,DK=181,FACT={103:'Empire',30:'Rebel',181:'Separatist'};
const mk=(atk,imm)=>{const S=E.newGame(D,[{faction:FACT[atk],units:[{id:atk}],hand:[]},{faction:'Empire',units:[{id:ST}],hand:[]}],3,{});for(const k in S.units)S.units[k].deployed=true;
 const X=S.players[0].units[0],Z=S.players[1].units[0];S.units[X].minis.forEach((m,i)=>{m.x=30+i*(atk===TAUN?4:1.2);m.y=10;m.ang=-Math.PI/2;m.dead=false});S.units[Z].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=(atk===TAUN?11.4:11);m.ang=-Math.PI/2;m.dead=false});
 S.phase='activation';S.sub='acting';S.turn=0;S.units[X].order={rank:'Corps',faceup:true};S.cur={uid:X,actions:2,done:[],suppressed:false,needRally:false};if(imm)S.units[X].tokens.immobilize=imm;return {S,X,Z}};
/* movimiento hacia atrás (el atacante mira a -y; el enemigo está en +y): dir=-1 → alejarse */
const mv=(c,opts)=>{const u=c.S.units[c.X],m0=u.minis[0];const L=Geo.templateLen(opts.speed||1,true);const a0=-Math.PI/2;const pos=CardFx.formation(D,u,m0.x,m0.y-L*(opts.frac||0.9),a0);const act=Object.assign({t:'move',p:0,uid:c.X,speed:opts.speed||1,pos},opts.w?{withdraw:true}:{});return E.apply(D,c.S,act)};
let c,r;
c=mk(ST,0);r=mv(c,{speed:1});chk('Engaged: Move estándar (sin Withdraw) rechazado (err '+r.error+')',!!r.error);tick('std_rej');
c=mk(ST,0);r=mv(c,{speed:1,w:true});chk('Engaged: Withdraw de Velocidad 1 aceptado (err '+r.error+')',!r.error);tick('wd_ok');
c=mk(ST,0);r=mv(c,{speed:2,w:true,frac:0.9});chk('Withdraw: la Velocidad es 1, un Move de Velocidad 2 se rechaza (err '+r.error+')',!!r.error);tick('wd_spd2');
c=mk(ST,1);r=mv(c,{speed:1,w:true});chk('Immobilize 1: Velocidad 1 − 1 = 0 → no puede hacer Withdraw (err '+r.error+')',!!r.error);tick('wd_imm');
c=mk(ST,0);{const u=c.S.units[c.X];u.tokens.immobilize=0}
/* sin enemigo en contacto: Withdraw inválido */
c=mk(ST,0);c.S.units[c.Z].minis.forEach((m,i)=>{m.y=60});r=mv(c,{speed:1,w:true});chk('Sin Melee: Withdraw rechazado (err '+r.error+')',!!r.error);tick('wd_noeng');
/* Withdraw y ataque en la misma activación */
c=mk(ST,0);c.S.cur.done=['attack'];r=mv(c,{speed:1,w:true});chk('Stormtroopers: no puede Withdraw tras atacar en la misma activación (err '+r.error+')',!!r.error);tick('atk_then_wd');
c=mk(ST,0);r=mv(c,{speed:1,w:true});let r2=r.error?r:E.apply(D,r.state,{t:'attack',p:0,uid:c.X,target:c.Z,choices:[{mini:0,weapon:1}]});chk('Stormtroopers: tras Withdraw no puede atacar (err '+r2.error+')',!r.error&&!!r2.error);tick('wd_then_atk');
c=mk(ST,0);c.S.cur.done=['standby'];r=mv(c,{speed:1,w:true});chk('No puede Withdraw tras Standby (err '+r.error+')',!!r.error);tick('standby_wd');
/* Creature Trooper (Tauntaun Riders): sí puede atacar y Withdraw */
c=mk(TAUN,0);c.S.cur.done=['attack'];r=mv(c,{speed:1,w:true});chk('Creature Trooper: puede Withdraw tras atacar (err '+r.error+')',!r.error);tick('creature_ok');
console.log('ORÁCULO 952 (Engaged y Withdraw) : '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,20).join('\n'):'SIN VIOLACIONES');
