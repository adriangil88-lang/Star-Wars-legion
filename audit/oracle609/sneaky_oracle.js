// ORÁCULO 609: «Sneaky Scouting» (carta de mando Rebelde de Wicket): «Esta Ronda, cada vez que una unidad aliada declara un ataque contra una unidad con ≥1 ficha de Observation, puedes gastar 1 ficha de Observation de esa unidad enemiga. Si lo haces, la Reserva de Ataque gana SURGE: HIT». Atacante Rebel Troopers (4 dados negros, atk_surge anulado en copia local para que el Surge sin conversión no cuente; 0.55 = surge, 0.1 = hit, 0.99 = blank) contra Stormtroopers con fichas de Observation (las respuestas 'obs…' del relanzamiento por Observation se contestan «no» para aislar la carta). La respuesta 'sneaky' va por S.atkAns.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js'),Geo=require(J+'geometry.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const RT=47,ST=103,SS=D.commands.findIndex(c=>c.name==='Sneaky Scouting'),OTH=D.commands.findIndex(c=>c.name==='Ploy'),OT2=D.commands.findIndex(c=>c.name==='Daring Defense');const S0=D.units[RT].atk_surge;
function run(o){D.units[RT].atk_surge=null;const S=E.newGame(D,[{faction:'Rebel',units:[{id:RT}],hand:[]},{faction:'Empire',units:[{id:ST}],hand:[]}],777);
 const[a,b]=Object.keys(S.units);[a,b].forEach(i=>S.units[i].deployed=true);S.terrain=[];S.units[b].minis.forEach((m,i)=>{m.x=30;m.y=30+i*3;m.ang=0});
 const f=x=>S.units[a].minis.forEach((m,i)=>{m.x=30+x;m.y=30+i*0.003;m.ang=Math.PI});let lo=2.5,hi=60;for(let it=0;it<60;it++){const x=(lo+hi)/2;f(x);const gp=Geo.gap(At.miniShape(D,S.units[a],0).shape,At.miniShape(D,S.units[b],0).shape);if(gp<3)lo=x;else hi=x}f(lo);
 S.units[b].cbonus=20;S.units[b].noSurgeDef=true;S.units[a].tokens.aim=0;S.units[b].tokens.observation=o.obs;
 if(o.play!==undefined)S.players[0].played=o.play;if(o.playDef!==undefined)S.players[1].played=o.playDef;
 const asked=new Set();S.atkAns=new Proxy({},{get:(t,k)=>{if(typeof k!=='string')return undefined;if(k.startsWith('sneaky')){asked.add('sneaky');return o.ans||'use'}if(k.startsWith('obs'))return 'no';return undefined}});
 S.round=1;S.cur={uid:a,actions:2,done:[]};
 const po=At.poolOptions(D,S,a,b);if(!po.ok)return{err:po.reason};const W=At.weaponsOf(D,S.units[a]);const ch=[];let na=0;po.eligible.forEach(e=>{const wi=e.weapons.find(i=>W[i].n==='A280 Blaster Rifle');if(wi!==undefined){ch.push({mini:e.mini,weapon:wi});na+=1}});
 let c=0;const rnd=()=>{c++;return c<=na?o.dice[(c-1)%o.dice.length]:0.99};
 const r=At.resolve(D,S,rnd,a,b,ch,{noAsk:true,autoWound:true});if(r.error)return{err:r.error};const sm=r.events.find(e=>e.t==='atkSum');
 return{hits:sm.hits,crits:sm.crits,obs:S.units[b].tokens.observation,asked:asked.has('sneaky'),na}}
const H=0.1,SU=0.55,BL=0.99;
if([SS,OTH,OT2].some(x=>x<0))chk('datos',false);else{
 const cases=[
  ['carta, Observation 2, «use», 4 Surge: Surge→Hit: 4 impactos, queda 1 ficha',{obs:2,play:SS,dice:[SU]},{hits:4,obs:1,asked:true}],
  ['carta, Observation 2, «no»: Surge sin convertir: 0 impactos, 2 fichas',{obs:2,play:SS,ans:'no',dice:[SU]},{hits:0,obs:2,asked:true}],
  ['carta, Observation 1, «use»: queda 0 fichas',{obs:1,play:SS,dice:[SU]},{hits:4,obs:0,asked:true}],
  ['carta, sin fichas de Observation: no se ofrece, 0 impactos',{obs:0,play:SS,dice:[SU]},{hits:0,obs:0,asked:false}],
  ['sin carta, Observation 2: no se ofrece',{obs:2,dice:[SU]},{hits:0,obs:2,asked:false}],
  ['otra carta (Ploy): no se ofrece',{obs:2,play:OTH,dice:[SU]},{hits:0,obs:2,asked:false}],
  ['otra carta (Daring Defense): no se ofrece',{obs:2,play:OT2,dice:[SU]},{hits:0,obs:2,asked:false}],
  ['carta jugada por el RIVAL: no se ofrece',{obs:2,playDef:SS,dice:[SU]},{hits:0,obs:2,asked:false}],
  ['carta, «use», dados [Surge,Blank,Hit,Surge]: 2 Surge→Hit + 1 Hit = 3 impactos, la ficha se gasta',{obs:2,play:SS,dice:[SU,BL,H,SU]},{hits:3,obs:1,asked:true}],
  ['carta, «use», sin ningún Surge [Hit×4]: la ficha se gasta igualmente (se gasta al declarar), 4 impactos',{obs:2,play:SS,dice:[H]},{hits:4,obs:1,asked:true}]];
 for(const[nm,o,ex] of cases){const x=run(o);tick('S');if(x.err){chk(nm+' '+x.err,false);continue}
  chk(nm+': impactos '+ex.hits+', fichas '+ex.obs+', pregunta '+ex.asked+' (motor '+x.hits+'/'+x.obs+'/'+x.asked+')',x.hits===ex.hits&&x.obs===ex.obs&&x.asked===ex.asked)}}
D.units[RT].atk_surge=S0;
chk('cobertura '+JSON.stringify(cnt),cnt.S===10);
console.log('ORÁCULO 609 (Sneaky Scouting): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,330)));
console.log('UNVERIFIED: atacante que ya tiene conversión de Surge (el motor no ofrece la carta), unidad token atacante, fichas de Observation del defensor usadas también para relanzar (Observation) o Aim (Scout/Imperial Probe Droid) en el mismo ataque, la elección entre varios usos de la misma ficha');
