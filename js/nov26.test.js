// Actualización de noviembre 2026 (legion.takras.net): prioridad elegida por quien tiene menos pips, Favored (Cunning/Interrogate), Pass Pool con la diferencia completa
const D=require('../data/data.json'),E=require('./state.js');
const ui=n=>D.units.findIndex(u=>u.name===n&&!u.dup_of);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FALLO',m)}};
const pl=(pip)=>D.commands.find(c=>c.pip===pip&&!E.parseOrders(c.units).named.length&&!E.cardNeed(D,c)&&c.name!=='Standing Orders');
const c1=pl(1),c2=pl(2);
const mk=(a,b)=>E.newGame(D,[{faction:'Empire',units:a.map(n=>({id:ui(n)})),hand:[c1.i,c2.i]},{faction:'Rebel',units:b.map(n=>({id:ui(n)})),hand:[c1.i,c2.i]}],5,{});
const play=(S,c0,c1_)=>{for(const [p,c] of [[1,c1_],[0,c0]]){const R=E.apply(D,S,{t:'selectCard',p,card:c});if(R.error)throw new Error(R.error);S=R.state}return S};
// 1) pips distintos: elige el que tiene MENOS pips
let S=play(mk(['Darth Vader','Stormtroopers','Stormtroopers'],['Luke Skywalker','Rebel Troopers']),c1.i,c2.i);
let pd=S.pend&&S.pend[0];ok(pd&&pd.eff==='prioChoice'&&pd.p===0,'elige prioridad quien tiene menos pips ('+JSON.stringify(pd&&[pd.eff,pd.p])+')');
let R=E.apply(D,S,{t:'decide',p:0,choice:'opp'});ok(!R.error&&R.state.priority===1,'puede ceder la prioridad al rival');
R=E.apply(D,S,{t:'decide',p:0,choice:'me'});ok(!R.error&&R.state.priority===0,'o quedársela');
ok(E.apply(D,S,{t:'decide',p:1,choice:'me'}).error,'el rival no puede decidir');
// 2) Pass Pool: diferencia completa de unidades sin derrotar (3 contra 2 → 1 Advantage; antes 0)
const AI=require('./ai.js');S=play(mk(['Darth Vader','Stormtroopers','Stormtroopers'],['Luke Skywalker','Rebel Troopers']),c1.i,c2.i);
{const r=AI.mk(7);for(let g=0;g<200&&S.phase==='command';g++){let a=null;for(const p of [0,1]){a=AI.choose(D,S,p,'easy',r);if(a)break}if(!a)break;const q=E.apply(D,S,a);if(q.error){console.log('err',q.error,JSON.stringify(a));break}S=q.state}}
ok(S.phase==='activation','llega a la Fase de Activación ('+S.phase+'/'+S.sub+')');
ok(S.players[1].pass===1&&S.players[0].pass===0,'Pass Pool: 3 vs 2 unidades → 1 Advantage ('+S.players.map(q=>q.pass)+')');
// 3) Favored: empate de pips con Cunning (Count Dooku) → el rival puede... el Favored puede repetir el dado
const jyn=ui('Count Dooku');if(jyn>=0){let n=0,saw=false;for(let sd=1;sd<40&&!saw;sd++){const G=E.newGame(D,[{faction:'Empire',units:[{id:ui('Darth Vader')},{id:ui('Stormtroopers')}],hand:[c1.i,c2.i]},{faction:'Separatist',units:[{id:jyn},{id:ui('B1 Battle Droids')}],hand:[c1.i,c2.i]}],sd,{});let T=play(G,c1.i,c1.i);const h=T.pend&&T.pend[0];if(h&&h.eff==='favRoll'){saw=true;ok(h.p===1,'el Favored (Cunning) es quien repite');const q=E.apply(D,T,{t:'decide',p:1,choice:'reroll'});ok(!q.error&&q.state.pend[0]&&q.state.pend[0].eff==='prioChoice','tras repetir elige el ganador del dado')}else if(h&&h.eff==='prioChoice')n++}ok(saw,'se ofrece repetir el dado cuando el rival gana el empate ('+n+')')}
// 4) POI: silueta de 1" que bloquea LOS como una Barricada (rayos bajos bloqueados, ya no «solo cobertura»)
{const Los=require('./los.js'),G=require('./geometry.js');const mkm=(x,y)=>({shape:{t:'c',x,y,r:0.5},x,y,id:'m'+x,unit:'u'+x});
 const A=mkm(0,0),B=mkm(6,0);const W={terrain:[],blockers:[],pois:[{x:3,y:0,r:1}]};const R=Los.rays(A,B,W,true);
 ok(R.some(r=>r&&r.poi),'el POI bloquea rayos de LOS (silueta 1")');ok(R.some(r=>r===null),'los rayos por encima de 1" siguen libres (altura 1")');
 const Rh=Los.rays(A,B,{terrain:[],blockers:[]},true);ok(Rh.every(r=>r===null),'sin POI no hay bloqueo');
 ok(Los.coverOf(A,[B],{terrain:[],blockers:[],pois:[{x:5,y:0,r:1}]}).obscured>=0,'coverOf sigue funcionando con POI')}
// 5) Overrun X nuevo: Move con 1 menos de Velocidad y enemigo a Half-Range (3") del líder
{const mkO=()=>{const G=E.newGame(D,[{faction:'Republic',units:[{id:ui('Swoop Bike Riders')}],hand:[]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[]}],3,{});
  const a=G.players[0].units[0],e=G.players[1].units[0];const A=G.units[a],B=G.units[e];A.deployed=true;B.deployed=true;
  A.minis.forEach((m,i)=>{m.x=20+i*1.2;m.y=10;m.ang=Math.PI/2});B.minis.forEach((m,i)=>{m.x=20+i*1;m.y=19.5;m.ang=Math.PI/2});
  G.phase='activation';G.sub='acting';G.turn=0;G.cur={uid:a,actions:2,done:[],nMoves:0};G.pend=[];return {G,a}};
 for(const [sp,exp] of [[2,true],[3,false]]){const {G,a}=mkO();const AI=require('./ai.js');const mv=AI.moveTo(D,G,0,a,20,10+7,{});if(!mv){ok(false,'mov '+sp);continue}mv.speed=sp;const R=E.apply(D,G,mv);
  if(R.error){console.log('mov err',R.error);continue}const pd=R.state.pend&&R.state.pend[0];console.log('speed',sp,pd&&pd.eff);ok(!!(pd&&pd.eff==='overrun')===exp,'Overrun con Velocidad '+sp+': '+(exp?'se ofrece':'no se ofrece'))}}
// 6) Unstoppable (Imperial Dark Troopers): ficha extra en la reserva, cuenta como 2 unidades en la Pass Pool y puede activarse dos veces
{const G=E.newGame(D,[{faction:'Empire',units:[{id:ui('Imperial Dark Troopers')}],hand:[]},{faction:'Rebel',units:[{id:ui('Rebel Troopers')},{id:ui('Rebel Troopers')}],hand:[]}],3,{});
 const u=G.players[0].units[0];ok(E.drawOk(D,G,u,'Heavy')===true,'Unstoppable: sin Orden puede activarse con el token');
 G.units[u].activated=true;G.units[u].order={rank:'Heavy',faceup:false};G.units[u].actN=1;ok(E.drawOk(D,G,u,'Heavy')===true,'Unstoppable: ya activada (ficha boca abajo) puede activarse otra vez');
 G.units[u].actN=2;ok(E.drawOk(D,G,u,'Heavy')===false,'Unstoppable: no más de 2 activaciones');
 const r=G.units[G.players[1].units[0]];ok(E.drawOk(D,G,G.players[1].units[0],'Corps')===true,'unidad normal sin Orden: sí');r.activated=true;r.order={rank:'Corps',faceup:false};ok(E.drawOk(D,G,G.players[1].units[0],'Corps')===false,'unidad normal ya activada: no')}
// 7) Nominar Commander en 3 niveles (sin Promote) y Commander token de Field Commander
{let G=E.newGame(D,[{faction:'Empire',units:[{id:ui('Stormtroopers')},{id:ui('Stormtroopers')}],hand:[c1.i,c2.i]},{faction:'Rebel',units:[{id:ui('Major Marquand')},{id:ui('Rebel Troopers')}],hand:[c1.i,c2.i]}],5,{});
 G.phase='command';G.sub='select';G.pend=[];G.players[0].played=c1.i;G.players[1].played=c1.i;
 const n0=E.nominees(D,G,0),n1=E.nominees(D,G,1);
 ok(n0.length===2&&n0.every(id=>/Trooper/.test(D.units[G.units[id].def].type)),'sin Commander/Operative/Field Commander: se nomina una unidad Trooper ('+n0.length+')');
 ok(n1.length===1&&D.units[G.units[n1[0]].def].name==='Major Marquand','con Field Commander (sin Commander/Operative) se nomina ese ('+n1.map(i=>D.units[G.units[i].def].name)+')');
 ok(E.apply(D,G,{t:'promote',p:0,uid:G.players[0].units[0]}).error,'Promote ya no existe');
 const G2=E.newGame(D,[{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[c1.i,c2.i]},{faction:'Rebel',units:[{id:ui('Major Marquand')},{id:ui('Rebel Troopers')}],hand:[c1.i,c2.i]}],5,{});
 const ev=[];E.startCommand(G2,D,ev);const mq=G2.players[1].units[0];ok(G2.units[mq].cmdTok===1,'Field Commander gana el Commander token al inicio de la Fase de Mando')}
if(fails)process.exit(1);console.log('nov26 ok');
