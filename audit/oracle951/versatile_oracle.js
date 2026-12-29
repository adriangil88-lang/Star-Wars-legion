// ORÁCULO 951: Engaged (p.19: «An Engaged unit cannot make Moves, make Ranged attacks, and cannot be targeted by Ranged attacks») + Versatile (FAQ: «Units can make Ranged attacks with a weapon that has the Versatile keyword even when they are Engaged. A weapon with the Versatile keyword that is both a Ranged weapon and a Melee weapon can be used to make either a Ranged attack or a Melee attack.»). Armas elegibles reales (Attack.poolOptions) y un ataque real de Han Solo.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),A=require(J+'attack.js'),Dice=require(J+'dice.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
Dice.rollPool=(r,k,cs)=>cs.map(c=>({color:c,face:k==='atk'?'hit':'blank'}));Dice.rollDie=(r,k,c)=>({color:c,face:k==='atk'?'hit':'blank'});
const WQ=63,ST=103,HAN=35;
/* atacante en (30,10); enemigo 1 en contacto (y=11) ; enemigo 2 a distancia (y=dy2); si engaged=false el enemigo 1 se pone lejos */
const mk=(atk,afac,def1,def2,engaged,dy2,friend)=>{const S=E.newGame(D,[{faction:afac,units:[{id:atk}].concat(friend?[{id:ST}]:[]),hand:[]},{faction:'Empire',units:[{id:def1},{id:def2}],hand:[]}],3,{});for(const k in S.units)S.units[k].deployed=true;
 const X=S.players[0].units[0],Z1=S.players[1].units[0],Z2=S.players[1].units[1];
 S.units[X].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=10;m.ang=Math.PI/2;m.dead=false});
 S.units[Z1].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=engaged?11:60;m.ang=-Math.PI/2;m.dead=false});
 S.units[Z2].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=dy2;m.ang=-Math.PI/2;m.dead=false});
 if(friend){const F=S.players[0].units[1];S.units[F].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=dy2-1;m.ang=Math.PI/2;m.dead=false})}
 S.phase='activation';S.sub='acting';S.turn=0;S.units[X].order={rank:'Corps',faceup:true};S.cur={uid:X,actions:2,done:[],suppressed:false,needRally:false};return {S,X,Z1,Z2}};
const elig=(c,def)=>{const po=A.poolOptions(D,c.S,c.X,def,false);const w=new Set();if(po.ok)po.eligible.forEach(e=>e.weapons.forEach(x=>w.add(x)));return {ok:po.ok,w:[...w],engaged:po.engaged}};
let c=mk(WQ,'Empire',ST,ST,true,14),e;
/* Weequay: arma 0 (melé), arma 1 (Versatile a distancia 1-2) */
e=elig(c,c.Z2);chk('Weequay Engaged: el arma Versatile (a distancia) sí puede atacar a una unidad no Engaged (armas '+JSON.stringify(e.w)+', engaged '+e.engaged+')',e.ok&&e.w.includes(1));tick('versatile_ranged');
e=elig(c,c.Z1);chk('Unidad Engaged no es objetivo de ataques a distancia: contra el enemigo en Melee solo el arma de melé (armas '+JSON.stringify(e.w)+')',e.ok&&e.w.includes(0)&&!e.w.includes(1));tick('engaged_target');
/* Stormtroopers Engaged: sin Versatile no pueden atacar a distancia */
c=mk(ST,'Empire',ST,ST,true,14);e=elig(c,c.Z2);chk('Stormtroopers Engaged sin Versatile: no pueden hacer ataques a distancia (armas '+JSON.stringify(e.w)+', ok '+e.ok+')',!e.ok||!e.w.includes(1));tick('no_versatile');
/* sin Engaged: ambos pueden */
c=mk(ST,'Empire',ST,ST,false,14);e=elig(c,c.Z2);chk('Stormtroopers sin Engaged: arma a distancia disponible (armas '+JSON.stringify(e.w)+')',e.ok&&e.w.includes(1));tick('free');
c=mk(WQ,'Empire',ST,ST,false,14);e=elig(c,c.Z2);chk('Weequay sin Engaged: Versatile a distancia disponible (armas '+JSON.stringify(e.w)+')',e.ok&&e.w.includes(1));tick('wq_free');
/* Han Solo (melee-2 Versatile): ambas modalidades */
c=mk(HAN,'Rebel',ST,ST,false,11.5);e=elig(c,c.Z2);chk('Han Solo (arma melee-2 Versatile) vs enemigo a distancia: puede atacar con el arma 1 (armas '+JSON.stringify(e.w)+', ok '+e.ok+')',e.ok&&e.w.includes(1));tick('han_ranged');
c=mk(HAN,'Rebel',ST,ST,true,40);e=elig(c,c.Z1);chk('Han Solo en contacto: el arma Versatile también sirve como arma de melé (armas '+JSON.stringify(e.w)+', ok '+e.ok+')',e.ok&&e.w.includes(1));tick('han_melee');
c=mk(HAN,'Rebel',ST,ST,true,14);e=elig(c,c.Z2);chk('Han Solo Engaged: puede disparar a otra unidad con su arma Versatile (armas '+JSON.stringify(e.w)+')',e.ok&&e.w.includes(1));tick('han_engaged');
c=mk(ST,'Empire',ST,ST,false,14,true);e=elig(c,c.Z2);chk('Objetivo Engaged con otra unidad aliada (no con el atacante): no es objetivo de ataques a distancia (armas '+JSON.stringify(e.w)+', ok '+e.ok+')',!e.ok||!e.w.includes(1));tick('target_engaged_other');
c=mk(ST,'Empire',ST,ST,false,14,false);e=elig(c,c.Z2);chk('Control sin unidad aliada en contacto: objetivo válido a distancia',e.ok&&e.w.includes(1));tick('target_ctl');
/* ataque real de Weequay Engaged contra la unidad a distancia */
c=mk(WQ,'Empire',ST,ST,true,14);let r=E.apply(D,c.S,{t:'attack',p:0,uid:c.X,target:c.Z2,choices:[{mini:0,weapon:1}]});let g=0;while(!r.error&&r.state&&r.state.pend&&r.state.pend.length&&g++<30){const pd=r.state.pend[0];r=E.apply(D,r.state,{t:'decide',p:pd.p,choice:pd.opts[0]})}
chk('Ataque real Weequay Engaged con arma Versatile contra no-Engaged: aceptado (err '+r.error+')',!r.error);tick('real_ok');
c=mk(ST,'Empire',ST,ST,true,14);r=E.apply(D,c.S,{t:'attack',p:0,uid:c.X,target:c.Z2,choices:[{mini:0,weapon:1}]});
chk('Ataque real Stormtroopers Engaged a distancia: rechazado (err '+r.error+')',!!r.error);tick('real_rej');
console.log('ORÁCULO 951 (Engaged y Versatile) : '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,20).join('\n'):'SIN VIOLACIONES');
