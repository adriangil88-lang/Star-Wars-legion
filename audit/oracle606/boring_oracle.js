// ORÁCULO 606: «Boring Conversation Anyway» (carta de mando Rebelde): «Esta Ronda, cuando Han & Chewie o un Leia Organa/Luke Skywalker aliado a Alcance 2 (≤12") y en LOS de Han & Chewie hace un ataque, añade 1 resultado Crit a la reserva por cada Surge en la reserva al final de Convertir Surges de Ataque». Se anula la conversión de Surge de la unidad (atk_surge=null en la copia local de datos del oráculo) para que queden Surges sin convertir; dado rojo 0.8 / negro 0.55 = surge, 0.1 = hit, 0.99 = blank. Atacante Leia Organa (Leia's Blaster 3 rojos), Luke (22) y Han & Chewie con la mejora «Han Solo, Reckless Smuggler» (Han's DL-44, 3 negros), defensor Stormtroopers (defensa roja, dados 0.99 = blanco). Se lee atkSum.crits.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js'),Geo=require(J+'geometry.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const LE=42,LU=22,HC=54,TR=47,ST=103,BC=D.commands.findIndex(c=>c.name==='Boring Conversation Anyway'),OTH=D.commands.findIndex(c=>c.name==='Ploy'),HAN=D.upgrades.findIndex(x=>x.name==='Han Solo, Reckless Smuggler');
const SURG0=[LE,LU,HC,TR].map(i=>D.units[i].atk_surge);
function run(o){const mem=o.surgeOn?null:null;[LE,LU,HC,TR].forEach((i,k)=>{D.units[i].atk_surge=o.surgeOn?SURG0[k]:null});
 const army=[{id:o.atk,upgrades:o.upA?[o.upA]:[]}].concat(o.ally!==undefined?[{id:o.ally}]:[]);const S=E.newGame(D,[{faction:'Rebel',units:army,hand:[]},{faction:'Empire',units:[{id:ST}],hand:[]}],777);
 const ids=Object.keys(S.units);const A=ids.filter(k=>S.units[k].owner===0),a=A[0],al=A[1],b=ids.find(k=>S.units[k].owner===1);ids.forEach(i=>S.units[i].deployed=true);S.terrain=[];
 S.units[b].minis.forEach((m,i)=>{m.x=30;m.y=30+i*3;m.ang=0});
 const f=x=>S.units[a].minis.forEach((m,i)=>{m.x=30+x;m.y=30+i*3;m.ang=Math.PI});let lo=2.5,hi=60;for(let it=0;it<60;it++){const x=(lo+hi)/2;f(x);const gp=Geo.gap(At.miniShape(D,S.units[a],0).shape,At.miniShape(D,S.units[b],0).shape);if(gp<3)lo=x;else hi=x}f(lo);
 const am=S.units[a].minis[0];
 if(al){const U=S.units[al];const g=d=>{U.minis.forEach((m,i)=>{m.x=am.x;m.y=am.y-d+(i?3*i:0);m.ang=0});return Geo.gap(At.miniShape(D,S.units[a],0).shape,At.miniShape(D,U,0).shape)};let l=0,h=60;for(let it=0;it<60;it++){const d=(l+h)/2;if(g(d)<o.gap)l=d;else h=d}g((l+h)/2);if(o.dead)U.defeated=true;if(o.undeployed)U.deployed=false;
  if(o.wall)S.terrain.push({id:'w',poly:[[10,am.y-1.3],[50,am.y-1.3],[50,am.y-1.1],[10,am.y-1.1]],h:12,type:'obstacle',mv:'impassable',cover:'none'})}
 S.units[b].cbonus=20;S.units[b].noSurgeDef=true;S.units[a].tokens.aim=0;S.units[a].tokens.surge=o.tok||0;S.smoke=[];
 if(o.play!==undefined)S.players[0].played=o.play;if(o.playDef!==undefined)S.players[1].played=o.playDef;
 S.atkAns=new Proxy({},{get:(t,k)=>typeof k==='string'&&k.startsWith('surge')?String(o.tok||0):undefined});
 S.round=1;S.cur={uid:a,actions:2,done:[]};
 const po=At.poolOptions(D,S,a,b);if(!po.ok)return{err:po.reason};const W=At.weaponsOf(D,S.units[a]);const ch=[];let na=0;po.eligible.forEach(e=>{const wi=e.weapons.find(i=>W[i].n===o.w);if(wi!==undefined&&!ch.length){ch.push({mini:e.mini,weapon:wi});na+=Object.values(W[wi].dice).reduce((s,x)=>s+x,0)}});if(!ch.length)return{err:'sin arma '+o.w+' '+JSON.stringify(W.map(w=>w.n))};
 let c=0;const rnd=()=>{c++;return c<=na?o.dice[(c-1)%o.dice.length]:0.99};
 const r=At.resolve(D,S,rnd,a,b,ch,{noAsk:true,autoWound:true});if(r.error)return{err:r.error};const sm=r.events.find(e=>e.t==='atkSum');
 return{hits:sm.hits,crits:sm.crits,cm:r.events.some(e=>e.t==='cmdfx'&&e.card==='Boring Conversation Anyway'),na}}
if([BC,OTH,HAN].some(x=>x<0))chk('datos '+[BC,OTH,HAN],false);else{
 const LB="Leia's Blaster",LB2="Anakin's Lightsaber",DL="Han's DL-44 Blaster",R3=[0.8,0.8,0.8];
 const cases=[
  ['Leia + carta + H&C a 6" con LOS, 3 Surge sin convertir: +3 Crit',{atk:LE,ally:HC,gap:6,play:BC,w:LB,dice:R3},3],
  ['Leia + carta + H&C a 11.9" (Alcance 2): +3 Crit',{atk:LE,ally:HC,gap:11.9,play:BC,w:LB,dice:R3},3],
  ['Leia + carta + H&C a 12.3": fuera de Alcance 2, nada',{atk:LE,ally:HC,gap:12.3,play:BC,w:LB,dice:R3},0],
  ['sin carta: nada',{atk:LE,ally:HC,gap:6,w:LB,dice:R3},0],
  ['otra carta (Ploy): nada',{atk:LE,ally:HC,gap:6,play:OTH,w:LB,dice:R3},0],
  ['carta del DEFENSOR: nada',{atk:LE,ally:HC,gap:6,playDef:BC,w:LB,dice:R3},0],
  ['Leia + carta pero SIN LOS con H&C (pared): nada',{atk:LE,ally:HC,gap:6,play:BC,wall:true,w:LB,dice:R3},0],
  ['Leia + carta con H&C derrotado: nada',{atk:LE,ally:HC,gap:6,play:BC,dead:true,w:LB,dice:R3},0],
  ['Leia + carta con H&C no desplegado: nada',{atk:LE,ally:HC,gap:6,play:BC,undeployed:true,w:LB,dice:R3},0],
  ['Leia + carta sin H&C en el ejército: nada',{atk:LE,play:BC,w:LB,dice:R3},0],
  ['Rebel Troopers + carta + H&C cerca: no son Leia/Luke/H&C, nada',{atk:TR,ally:HC,gap:6,play:BC,w:'A280 Blaster Rifle',dice:[0.55]},0],
  ['Luke (22) + carta + H&C a 6": +3 Crit (Luke 3 rojos+... solo 1 rojo y 3 negros: surges rojo 0.8, negros 0.55)',{atk:LU,ally:HC,gap:6,play:BC,w:"Luke's Blaster",dice:[0.8,0.55,0.55,0.55]},4],
  ['Leia con 1 Surge y 2 impactos: solo +1 Crit (crits 1, hits 2)',{atk:LE,ally:HC,gap:6,play:BC,w:LB,dice:[0.8,0.1,0.1]},1],
  ['Leia con ficha de Surge gastada (1 de 3 Surge→hit): quedan 2 sin convertir: +2 Crit',{atk:LE,ally:HC,gap:6,play:BC,w:LB,dice:R3,tok:1},2],
  ['Leia con su conversión de Surge normal (crit): 0 Surge sin convertir, solo 3 Crit de la conversión',{atk:LE,ally:HC,gap:6,play:BC,surgeOn:true,w:LB,dice:R3},3],
  ['Han & Chewie atacando él mismo (Han\'s DL-44, 3 negros 0.55): +3 Crit, sin necesidad de aliado',{atk:HC,upA:HAN,play:BC,w:DL,dice:[0.55]},3],
  ['Han & Chewie con carta jugada por el rival: nada',{atk:HC,upA:HAN,playDef:BC,w:DL,dice:[0.55]},0]];
 for(const[nm,o,ec] of cases){const x=run(o);tick('B');if(x.err){chk(nm+' '+x.err,false);continue}
  chk(nm+': Crit '+ec+' (motor '+x.crits+', hits '+x.hits+')',x.crits===ec)}}
[LE,LU,HC,TR].forEach((i,k)=>D.units[i].atk_surge=SURG0[k]);
chk('cobertura '+JSON.stringify(cnt),cnt.B===17);
console.log('ORÁCULO 606 (Boring Conversation Anyway): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,300)));
console.log('UNVERIFIED: ataque cuerpo a cuerpo, orden de este efecto frente a Critical X y Jedi Hunter, Surge de fichas de Standby, carta con la unidad como ally token, que Leia/Luke aliado sea el mismo aliado en dos pools, "Han & Chewie" duplicado');
