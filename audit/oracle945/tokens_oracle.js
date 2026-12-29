// ORÁCULO 945: Immobilize X, Poison X e Ion X (FAQ) con ataques reales y dados forzados.
// Immobilize: «A unit that suffers 1 or more Wounds from an attack with Immobilize X in the Attack Pool gains X Immobilize tokens ... At the end of a unit's Activation, it removes any Immobilize tokens.»
// Poison: «A non-Droid Trooper unit that suffers 1 or more Wounds caused by an Attack Pool with Poison X gains X Poison tokens. When a unit with Poison tokens ends its Activation, it suffers 1 Wound for each Poison token, then removes all of them.»
// Ion: «When a Vehicle or Droid Trooper unit suffers 1 or more Wounds from an attack with Ion X, after the attack is resolved, it gains X Ion tokens ... At the end of a unit's Activation, it removes any Ion tokens.»
// Windu #117 Force Crush (Immobilize 1), Savage Opress #185 Dark Fury (Poison 1), Persuader #172 Ion Cannons (Ion 1) contra Stormtroopers #103, B1 Battle Droids #182 (Droid Trooper) y AAT #179 (Vehículo).
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),Dice=require(J+'dice.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let DFc='blank';Dice.rollDie=(r,k,c)=>({color:c,face:k==='atk'?'hit':DFc});Dice.rollPool=(r,k,cs)=>cs.map(c=>Dice.rollDie(r,k,c));
const ST=103,WI=117,SO=185,PE=172,B1=182,AAT=179;
const mk=(atk,afac,def,dfac,dy0)=>{const S=E.newGame(D,[{faction:afac,units:[{id:atk}],hand:[]},{faction:dfac,units:[{id:def}],hand:[]}],3,{});for(const k in S.units)S.units[k].deployed=true;
 const X=S.players[0].units[0],Z=S.players[1].units[0];S.units[X].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=10;m.ang=Math.PI/2;m.dead=false});S.units[Z].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=10+(dy0||4);m.ang=-Math.PI/2;m.dead=false});
 S.phase='activation';S.sub='acting';S.turn=0;S.units[X].order={rank:'Corps',faceup:true};S.cur={uid:X,actions:2,done:[],suppressed:false,needRally:false};return {S,X,Z}};
const go=(atk,afac,w,def,dfac,face,dy0)=>{DFc=face;const c=mk(atk,afac,def,dfac,dy0);let r=E.apply(D,c.S,{t:'attack',p:0,uid:c.X,target:c.Z,choices:[{mini:0,weapon:w}]});let g=0;while(!r.error&&r.state&&r.state.pend&&r.state.pend.length&&g++<40){const pd=r.state.pend[0];r=E.apply(D,r.state,{t:'decide',p:pd.p,choice:pd.opts[0]})}
 if(r.error)return {err:r.error};const B=r.state.units[c.Z];const t=B.tokens;return {err:null,imm:t.immobilize||0,poi:t.poison||0,ion:t.ion||0,defeated:!!B.defeated}};
/* Immobilize */
let a=go(WI,'Republic',1,B1,'Separatist','blank');chk('Immobilize 1: el defensor sufre Heridas → 1 ficha (imm '+a.imm+', err '+a.err+')',!a.err&&a.imm===1);tick('imm');
a=go(WI,'Republic',1,B1,'Separatist','block');chk('Immobilize 1: sin Heridas (todo bloqueado) → ninguna ficha (imm '+a.imm+')',!a.err&&a.imm===0);tick('immNo');
/* Poison */
a=go(SO,'Separatist',1,ST,'Empire','blank');chk('Poison 1 vs Trooper no droide con Heridas → 1 ficha (poi '+a.poi+', err '+a.err+')',!a.err&&a.poi===1);tick('poi');
a=go(SO,'Separatist',1,ST,'Empire','block');chk('Poison sin Heridas → ninguna (poi '+a.poi+')',!a.err&&a.poi===0);tick('poiNo');
a=go(SO,'Separatist',1,B1,'Separatist','blank');chk('Poison vs Droid Trooper → ninguna ficha (poi '+a.poi+', err '+a.err+')',!a.err&&a.poi===0);tick('poiDroid');
a=go(SO,'Separatist',1,AAT,'Separatist','blank',8);chk('Poison vs Vehículo → ninguna ficha (poi '+a.poi+', err '+a.err+')',!a.err&&a.poi===0);tick('poiVeh');
/* Ion */
a=go(PE,'Separatist',0,AAT,'Separatist','blank',8);chk('Ion 1 vs Vehículo con Heridas → 1 ficha Ion (ion '+a.ion+', err '+a.err+')',!a.err&&a.ion===1);tick('ionVeh');
a=go(PE,'Separatist',0,B1,'Separatist','blank',8);chk('Ion 1 vs Droid Trooper con Heridas → 1 ficha Ion (ion '+a.ion+', err '+a.err+')',!a.err&&a.ion===1);tick('ionDroid');
a=go(PE,'Separatist',0,ST,'Empire','blank',8);chk('Ion vs Trooper no droide → ninguna (ion '+a.ion+', err '+a.err+')',!a.err&&a.ion===0);tick('ionNo');
a=go(PE,'Separatist',0,AAT,'Separatist','block',8);chk('Ion sin Heridas → ninguna (ion '+a.ion+')',!a.err&&a.ion===0);tick('ionNoW');
/* Fin de Activación: Poison hiere por ficha y se quitan todas; Ion e Immobilize se quitan */
{const c=mk(ST,'Empire',ST,'Empire');const U=c.S.units[c.X];U.tokens.poison=2;U.tokens.ion=1;U.tokens.immobilize=1;const w0=U.minis.reduce((s,m)=>s+(m.wounds||0),0);let r=E.apply(D,c.S,{t:'endActivation',p:0,uid:c.X});let g=0;while(!r.error&&r.state&&r.state.pend&&r.state.pend.length&&g++<20){const pd=r.state.pend[0];r=E.apply(D,r.state,{t:'decide',p:pd.p,choice:pd.opts[0]})}
 if(r.error)chk('fin de Activación (err '+r.error+')',false);else{const V=r.state.units[c.X];const live=V.minis.filter(m=>!m.dead);const wa=4-live.length+live.reduce((s,m)=>s+(m.wounds||0),0);chk('fin de Activación: 2 Poison → 2 Heridas (wa '+wa+')',wa===2);tick('endPoison');chk('fin de Activación: se quitan Poison, Ion e Immobilize (poi '+(V.tokens.poison||0)+', ion '+(V.tokens.ion||0)+', imm '+(V.tokens.immobilize||0)+')',!V.tokens.poison&&!V.tokens.ion&&!V.tokens.immobilize);tick('endClear')}}
console.log('ORÁCULO 945 (Immobilize, Poison e Ion) : '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,20).join('\n'):'SIN VIOLACIONES');
