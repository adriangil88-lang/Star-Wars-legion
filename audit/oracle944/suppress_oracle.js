// ORÁCULO 944: Assign Suppression Token to Defender (reglamento p.36) + Suppressive (FAQ). «After resolving steps 1–9, if there were any Hit or Crit results in the Attack Pool during the Roll Attack Dice step and the attack was a Ranged attack, if the defending unit was not defeated, it gains 1 Suppression token.» Suppressive: «gains 1 additional Suppression token.» Vehículos no sufren Supresión (p.15). Ataques reales con dados forzados: Stormtroopers #103 (E-11) y Dooku #165 (Force Lightning, Suppressive) contra Stormtroopers #103, Shaak Ti #152 con 1 Herida restante y AAT Battle Tank #179.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),Dice=require(J+'dice.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let AF='hit',DFc='blank';Dice.rollDie=(r,k,c)=>({color:c,face:k==='atk'?AF:DFc});Dice.rollPool=(r,k,cs)=>cs.map(c=>Dice.rollDie(r,k,c));
const ST=103,DO=165,SH=152,AAT=179;
const mk=(atk,afac,def,dfac,melee,dy0,wDef)=>{const S=E.newGame(D,[{faction:afac,units:[{id:atk}],hand:[]},{faction:dfac,units:[{id:def}],hand:[]}],3,{});for(const k in S.units)S.units[k].deployed=true;
 const X=S.players[0].units[0],Z=S.players[1].units[0];const dy=melee?1:(dy0||4);S.units[X].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=10;m.ang=Math.PI/2;m.dead=false});S.units[Z].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=10+dy;m.ang=-Math.PI/2;m.dead=false;if(wDef!==undefined)m.wounds=wDef});
 S.phase='activation';S.sub='acting';S.turn=0;S.units[X].order={rank:'Corps',faceup:true};S.cur={uid:X,actions:2,done:[],suppressed:false,needRally:false};return {S,X,Z}};
const go=(atk,afac,def,dfac,melee,w,dy0,wDef)=>{const c=mk(atk,afac,def,dfac,melee,dy0,wDef);const ch=melee?[{mini:0,weapon:w}]:[{mini:0,weapon:w}];let r=E.apply(D,c.S,{t:'attack',p:0,uid:c.X,target:c.Z,choices:ch});let g=0;while(!r.error&&r.state&&r.state.pend&&r.state.pend.length&&g++<40){const pd=r.state.pend[0];r=E.apply(D,r.state,{t:'decide',p:pd.p,choice:pd.opts[0]})}
 if(r.error)return {err:r.error};const B=r.state.units[c.Z];return {err:null,sup:B.tokens.suppression||0,def:!!B.defeated}};
AF='hit';DFc='blank';let a=go(ST,'Empire',ST,'Empire',false,1);chk('Ataque a distancia con impactos: el defensor gana 1 Supresión (sup '+a.sup+', err '+a.err+')',!a.err&&a.sup===1);tick('base');
DFc='block';a=go(ST,'Empire',ST,'Empire',false,1);chk('impactos bloqueados por completo: igualmente 1 Supresión (sup '+a.sup+')',!a.err&&a.sup===1);tick('blocked');
DFc='blank';AF='crit';a=go(ST,'Empire',ST,'Empire',false,1);chk('solo Crit en la tirada de ataque cuenta como resultado: 1 Supresión (sup '+a.sup+')',!a.err&&a.sup===1);tick('crit');
AF='blank';a=go(ST,'Empire',ST,'Empire',false,1);chk('sin Hit/Crit en la tirada de ataque: sin Supresión (sup '+a.sup+')',!a.err&&a.sup===0);tick('none');
AF='surge';a=go(ST,'Empire',ST,'Empire',false,1);chk('Surge que se convierte en Hit (Stormtroopers: Surge→Hit) en el paso Roll Attack Dice (4.d): cuenta → 1 Supresión (sup '+a.sup+')',!a.err&&a.sup===1);tick('surgeConv');
a=go(6,'Rebel',ST,'Empire',false,1);chk('Surge sin conversión (Weequay Pirates, sin gráfico de Surge): no hay Hit/Crit → sin Supresión (sup '+a.sup+', err '+a.err+')',!a.err&&a.sup===0);tick('surgeNone');
AF='hit';a=go(ST,'Empire',ST,'Empire',true,0);chk('ataque melé: sin Supresión (sup '+a.sup+', err '+a.err+')',!a.err&&a.sup===0);tick('melee');
DFc='block';a=go(DO,'Separatist',ST,'Empire',false,1);chk('Suppressive (Dooku Force Lightning): 1 + 1 adicional = 2 Supresión (sup '+a.sup+', err '+a.err+')',!a.err&&a.sup===2);tick('suppressive');
AF='blank';DFc='block';a=go(DO,'Separatist',ST,'Empire',false,1);chk('Suppressive sin Hit/Crit: sigue sin Supresión (sup '+a.sup+')',!a.err&&a.sup===0);tick('suppNone');
AF='hit';DFc='blank';a=go(DO,'Separatist',SH,'Republic',false,1,4,D.units[SH].w-1);chk('defensor derrotado por el ataque: no gana Supresión (derrotado '+a.def+', sup '+a.sup+')',!a.err&&a.def===true&&a.sup===0);tick('defeated');
DFc='blank';a=go(ST,'Empire',AAT,'Separatist',false,1,4);chk('Vehículo defensor: no sufre Supresión (sup '+a.sup+', err '+a.err+')',!a.err&&a.sup===0);tick('vehicle');
console.log('ORÁCULO 944 (Supresión al defensor y Suppressive) : '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,20).join('\n'):'SIN VIOLACIONES');
