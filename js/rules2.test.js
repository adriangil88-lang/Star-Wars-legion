// Tests dirigidos frase a frase (Rules Reference core2 pp.31-38). Cada bloque cita la frase del libro.
const D=require('../data/data.json'),E=require('./state.js'),At=require('./attack.js'),AI=require('./ai.js'),assert=require('assert');
{const _r=At.resolve;At.resolve=(D_,S_,r_,a_,d_,c_,o_)=>_r(D_,S_,r_,a_,d_,c_,Object.assign({autoWound:true},o_))}
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FALLO',m)}};
const f=n=>D.units.findIndex(u=>u.name===n&&u.img&&!u.dup_of);
function game(aN,bN,terrain){const S=E.newGame(D,[{faction:'Empire',units:[{id:f(aN)}],hand:[]},{faction:'Rebel',units:[{id:f(bN)}],hand:[]}],777);
 const [a,b]=Object.keys(S.units);S.units[a].deployed=S.units[b].deployed=true;S.terrain=terrain||[];
 S.units[a].minis.forEach((m,i)=>{m.x=10;m.y=6+i*1.2});S.units[b].minis.forEach((m,i)=>{m.x=18;m.y=7+i*1.5});return {S,a,b}}
// rnd con cola: primero los valores dados, luego 'rest'
const seq=(vals,rest)=>{let i=0;return()=>i<vals.length?vals[i++]:rest};
const HIT=0,BLOCK=0,SURGE_W=0.25,BLANK=0.99;
const chOf=(S,a,b)=>{const po=At.poolOptions(D,S,a,b);return po.eligible.map(e=>({mini:e.mini,weapon:e.weapons.find(w=>D.units[S.units[a].def].weapons[w].rng==='1-3')})).filter(c=>c.weapon!==undefined)};
const clone=S=>JSON.parse(JSON.stringify(S));
const evT=r=>r.events.map(e=>e.t);

// --- Compare Results: "defending unit suffers Wounds equal to the difference" (p.35)
{const {S,a,b}=game('Stormtroopers','Rebel Troopers');const ch=chOf(S,a,b);
 const n=At.resolve(D,clone(S),seq([],HIT),a,b,ch,{noAsk:true}).events.find(e=>e.t==='roll').dice.length;
 const r=At.resolve(D,clone(S),seq([...Array(n).fill(HIT),BLOCK,BLOCK],BLANK),a,b,ch,{noAsk:true});
 ok(r.wounds===Math.max(0,n-2),'Comparar: '+n+' impactos - 2 bloqueos = '+(n-2)+' heridas (obtuvo '+r.wounds+')')}
// "1 defense die for every hit and crit remaining" (p.34 Gather Defense Dice)
{const {S,a,b}=game('Stormtroopers','Rebel Troopers');const ch=chOf(S,a,b);const r=At.resolve(D,clone(S),seq([],HIT),a,b,ch,{noAsk:true});
 const n=r.events.find(e=>e.t==='roll').dice.length,dd=r.events.find(e=>e.t==='defense');ok(dd&&dd.dice.length===n,'Dados de defensa = impactos restantes ('+(dd&&dd.dice.length)+' vs '+n+')')}
// --- Suppression: gana 1 ficha si había impactos/críticos en la reserva aunque se cancelen (p.36), solo ataque a distancia, no si es derrotada
{const {S,a,b}=game('Stormtroopers','Rebel Troopers');const ch=chOf(S,a,b);
 const S1=clone(S);const r1=At.resolve(D,S1,seq([],BLANK),a,b,ch,{noAsk:true});ok(!evT(r1).includes('suppress')&&(S1.units[b].tokens.suppression||0)===0,'Supresión: sin impactos/críticos en la tirada no se gana');
 const S2=clone(S);S2.units[b].tokens.dodge=9;const r2=At.resolve(D,S2,seq([],HIT),a,b,ch,{noAsk:true});ok(evT(r2).includes('suppress')&&S2.units[b].tokens.suppression===1&&r2.wounds===0,'Supresión: se gana aunque todos los impactos se cancelen con Dodge');
 ok(S2.units[b].tokens.dodge===9-r2.events.find(e=>e.t==='dodge').n+1,'Dodge: se gastan tantas fichas como impactos cancelados (+1 por Nimble)')}
// --- Dodge cancela 1 impacto por ficha, pueden gastarse aunque no haya (p.34)
{const {S,a,b}=game('Stormtroopers','Rebel Troopers');const ch=chOf(S,a,b);
 const S1=clone(S);S1.units[b].tokens.dodge=1;const r=At.resolve(D,S1,seq([],HIT),a,b,ch,{noAsk:true});const n=r.events.find(e=>e.t==='roll').dice.length;
 ok(r.events.find(e=>e.t==='defense').dice.length===n-1,'Dodge: 1 ficha cancela exactamente 1 impacto')}
// --- Cobertura (p.34): terreno obscurece si está a Half-Range del defensor; heavy cancela bloqueo+surge, light solo bloqueo; pool = 1 dado blanco por impacto
{const mk=cv=>[{id:'c',poly:[[14.2,9],[15.2,9],[15.2,13],[14.2,13]],h:2.2,type:'scatter',mv:'open',cover:cv}];
 for(const cv of ['light','heavy']){const {S,a,b}=game('Stormtroopers','Rebel Troopers',mk(cv));const ch=chOf(S,a,b);
  const r=At.resolve(D,clone(S),seq([],HIT),a,b,ch,{noAsk:true});const n=r.events.find(e=>e.t==='roll').dice.length;
  const cvE=r.events.find(e=>e.t==='cover');ok(cvE&&cvE.cover===cv,'Cobertura '+cv+': tipo según el terreno que oscurece ('+(cvE&&cvE.cover)+')');
  // todos los dados de cobertura = SURGE: heavy los cancela todos, light ninguno
  const r2=At.resolve(D,clone(S),seq([...Array(n).fill(HIT),...Array(n).fill(SURGE_W)],BLANK),a,b,ch,{noAsk:true});const cc=r2.events.find(e=>e.t==='coverCancel');
  ok(cc&&cc.n===(cv==='heavy'?n:0),'Cobertura '+cv+': surge '+(cv==='heavy'?'cancela':'no cancela')+' ('+(cc&&cc.n)+'/'+n+')');
  const r3=At.resolve(D,clone(S),seq([...Array(n).fill(HIT),...Array(n).fill(BLOCK)],BLANK),a,b,ch,{noAsk:true});ok(r3.events.find(e=>e.t==='coverCancel').n===n,'Cobertura '+cv+': bloqueos cancelan 1 impacto cada uno')}
 // terreno lejos del defensor (> Half-Range) no oscurece
 const far=[{id:'f',poly:[[13,9],[13.8,9],[13.8,13],[13,13]],h:2.2,type:'scatter',mv:'open',cover:'heavy'}];const {S,a,b}=game('Stormtroopers','Rebel Troopers',far);
 const r=At.resolve(D,clone(S),seq([],HIT),a,b,chOf(S,a,b),{noAsk:true});const c=r.events.find(e=>e.t==='cover');ok(!c||c.cover==='none','Cobertura: terreno a más de Half-Range del defensor no oscurece ('+(c&&c.cover)+')')}
// "While a unit is Suppressed, it improves its Cover by 1" (p.34)
{const {S,a,b}=game('Stormtroopers','Rebel Troopers');const ch=chOf(S,a,b);const S1=clone(S);S1.units[b].tokens.suppression=9;
 const r=At.resolve(D,S1,seq([],HIT),a,b,ch,{noAsk:true});const c=r.events.find(e=>e.t==='cover');ok(c&&c.cover==='light','Suprimido: sin cobertura pasa a ligera ('+(c&&c.cover)+')')}
// --- Heridas (p.35): la miniatura herida con más heridas se elige antes; el líder solo si es la única
{const u=D.units.findIndex(x=>x.name==='Wookiee Warriors'&&!x.dup_of);if(u>=0){const S=E.newGame(D,[{faction:'Rebel',units:[{id:u}],hand:[]},{faction:'Empire',units:[{id:f('Stormtroopers')}],hand:[]}],5);const U=S.units[S.players[0].units[0]];
 const nonLeader=U.minis.map((m,i)=>i).filter(i=>i>0);ok(At.woundOptions(D,U).every(i=>i!==0),'Heridas: el líder no puede recibir Heridas si hay más miniaturas '+JSON.stringify(At.woundOptions(D,U)));
 U.minis[nonLeader[1]].wounds=1;ok(JSON.stringify(At.woundOptions(D,U))===JSON.stringify([nonLeader[1]]),'Heridas: la miniatura con más Heridas debe elegirse antes '+JSON.stringify(At.woundOptions(D,U)));
 U.minis[nonLeader[0]].wounds=1;ok(At.woundOptions(D,U).length===2,'Heridas: empate -> elige el jugador');
 nonLeader.forEach(i=>U.minis[i].dead=true);ok(JSON.stringify(At.woundOptions(D,U))==='[0]','Heridas: el líder si es la única miniatura')}}
// --- Standby (p.37): a Range 2 (Sentinel: Range 3)
{const {S,a,b}=game('Stormtroopers','Rebel Troopers');S.units[b].minis.forEach((m,i)=>{m.x=10+8+i*1.2});
 ok(At.standbyOk(D,S,a,b),'Standby: a ~8" (dentro de Range 2) con LOS');S.units[b].minis.forEach((m,i)=>{m.x=10+16+i*1.2});ok(!At.standbyOk(D,S,a,b),'Standby: a ~16" (fuera de Range 2) no');
 S.units[a].kwAdd=['Sentinel'];S.units[b].minis.forEach((m,i)=>{m.x=10+15+i*1.2});ok(At.standbyOk(D,S,a,b),'Standby: Sentinel amplía a Range 3')}
// --- Fase final (p.38): quitar Aim/Dodge/Observation/Surge/Standby; -1 Supresión; Advantage de la Reserva de Pase; descartar cartas; avanzar ronda
{const r=AI.mk(11);const mkA=(fa)=>({faction:fa,units:(fa==='Empire'?['Darth Vader','Stormtroopers','Stormtroopers']:['Luke Skywalker','Rebel Troopers','Rebel Troopers']).map(n=>({id:f(n)})),hand:AI.buildHand(D,fa,r)});
 let S=E.newGame(D,[mkA('Empire'),mkA('Rebel')],11,{mission:true});let prev=null,checked=0,n=0;
 while(S.phase!=='over'&&n++<4000&&checked<2){let a=null;for(const p of[S.turn===null?0:S.turn,1-(S.turn===null?0:S.turn)]){a=AI.choose(D,S,p,'easy',r);if(a)break}if(!a)break;
  const snap=clone(S);const res=E.apply(D,S,a);if(res.error){const fb=S.sub==='acting'?{t:'endActivation',p:S.turn}:{t:'pass',p:S.turn};const r2=E.apply(D,S,fb);if(r2.error)break;S=r2.state;continue}
  const ns=res.state;
  if(ns.round>snap.round&&ns.phase!=='over'){ // la Fase Final acaba de ocurrir
   // sembrar tokens en la instantánea y rehacer no es posible: comprobamos el estado resultante
   for(const id in ns.units){const u=ns.units[id];if(u.defeated||u.cache||u.keepTok)continue;for(const t of['aim','dodge','surge','standby','observation'])if(!(u.keepTok&&u.keepTok[t]))ok((u.tokens[t]||0)===0,'Fase Final: '+t+' debe quedar a 0 ('+id+' '+u.tokens[t]+')');
    const ps=snap.units[id]&&snap.units[id].tokens.suppression||0;ok((u.tokens.suppression||0)<=Math.max(0,ps),'Fase Final: la Supresión no aumenta');}
   for(const p of[0,1]){ok(ns.players[p].played===null,'Fase Final: carta jugada descartada');ok((ns.players[p].pass||0)===0,'Fase Final: Advantage/fichas de pase retirados')}
   checked++}
  S=ns}
 ok(checked>=1,'Fase Final: se alcanzó al menos 1 vez ('+checked+')')}
// --- Melé (p.35 Removing Miniatures in Melee): los líderes sin contacto se recolocan en base contact con la unidad enemiga
{const S=E.newGame(D,[{faction:'Rebel',units:[{id:f('Wookiee Warriors')}],hand:[]},{faction:'Empire',units:[{id:f('Stormtroopers')}],hand:[]}],5);const Geo=require('./geometry.js');
 const [a,b]=Object.keys(S.units);const A=S.units[a],B=S.units[b];A.deployed=B.deployed=true;
// atacante en x=10, 3 minis en columna; defensor pegado a la derecha
const sh=(U,i)=>At.miniShape(D,U,i).shape;
A.minis.forEach((m,i)=>{m.x=10;m.y=10+i*1.07});B.minis.forEach((m,i)=>{m.x=10+1.063;m.y=10+i*1.07});
S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid:a,actions:2,done:[],moved:false};S.pend=[];
const contact=(U,V)=>U.minis.map((m,i)=>m.dead?null:V.minis.some((n,j)=>!n.dead&&Geo.inContact(sh(U,i),sh(V,j))));

const po=At.poolOptions(D,S,a,b);const ch=po.eligible.map(e=>({mini:e.mini,weapon:e.weapons[0]}));let tested=0,bad=0;
for(let seed=1;seed<=60;seed++){let S2=JSON.parse(JSON.stringify(S));S2.rng=seed*977;let R=E.apply(D,S2,{t:'attack',p:0,uid:a,target:b,choices:ch});let g=0;
 while(!R.error&&R.state.pend&&R.state.pend[0]&&g++<30)R=E.apply(D,R.state,{t:'decide',p:R.state.pend[0].p,choice:(R.state.pend[0].opts||[])[0],uids:[]});
 if(R.error){console.log('err',seed,R.error);continue}
 const A3=R.state.units[a],B3=R.state.units[b];if(A3.defeated||B3.defeated)continue;
 const deadB=B3.minis.filter(m=>m.dead).length;if(!deadB)continue;tested++;
 const lA=A3.minis.findIndex(m=>!m.dead),lB=B3.minis.findIndex(m=>!m.dead);
 const cA=contact(A3,B3),cB=contact(B3,A3);
 if(!cA[lA]||!cB[lB]){bad++;console.log('seed',seed,'líder sin contacto tras bajas',JSON.stringify(cA),JSON.stringify(cB))}
}
ok(tested>=10,'Melé: al menos 10 casos con bajas ('+tested+')');ok(bad===0,'Melé: tras bajas, los líderes que se quedaron sin contacto vuelven a base contact ('+bad+' malos)');
}
console.log(fails?'rules2 FALLOS '+fails:'rules2 ok');process.exit(fails?1:0);
