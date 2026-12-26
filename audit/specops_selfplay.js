// Autojuego + árbitro de reglas Spec-Ops. Uso: node specops_selfplay.js [partidas] [generaciones]
const R=require('../js/specops.js'),D=require('../data/specops.json'),Dice=require('../js/dice.js'),fs=require('fs');
let seed=+process.env.SEED||12345;const rng=()=>{seed=(seed+0x6D2B79F5)|0;let t=Math.imul(seed^(seed>>>15),1|seed);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}; // mulberry32 (el LCG anterior perdía precisión en doubles y sesgaba el autojuego)
const V={}; // violaciones: id -> {n,ej}
const RULE={ // frase del reglamento → id
 REPEAT:'Actions: a unit cannot perform the same action twice in an activation (incl. move/dash)',
 DASH:'Dash: speed-1 move, no climbing',
 MOVE:'Movement: no más que la herramienta de velocidad',
 BOARD:'Battlefield 36"x36": unidades dentro del tablero',
 SUPPDICE:'Suppression: unidad suprimida quita 1 dado rojo→negro→blanco antes de tirar',
 PANIC:'Courage: tras el pánico las fichas quedan = Valor (nunca más)',
 DROIDSUPP:'Droid Trooper no puede estar suprimido',
 COVER:'Cover: solo convierte Surge de defensa en Block (ligera 1, pesada 2)',
 ACT1:'Cada unidad se activa una vez por ronda',
 ALT:'Los jugadores alternan activaciones',
 ROUNDS:'Cuatro rondas (+1 solo en empate)',
 VP:'Shifting Priorities: gana con ≥7 PV; si no, más PV tras ronda 4',
 DEAD:'Unidad con 0 heridas se retira; no actúa',
 SURGE:'Fichas de Surge se gastan (no negativas)',
 TOKENS:'Fichas no negativas',
 RANGE:'Arma: no se puede atacar fuera de alcance',
 ATK2:'Una acción de ataque por activación (salvo que el arma lo diga)',
 VEHWIN:'Disabled Vehicle: vehículo destruido ⇒ gana el emboscador; fin de la ronda 4 ⇒ gana el defensor',
 VEHORD:'El Immobilized Vehicle no recibe órdenes (Last Stand)',
 CODWIN:'Transmit the Codes!: Códigos (ficha 1) en contacto con un Transmisor reclamado al inicio de la Fase Final ⇒ gana la Crack Squad; fin de la ronda 4 ⇒ gana el defensor',
 CODTOK:'Cada unidad ≤1 ficha de ventaja; las fichas 1,2,3 son únicas (en unidades vivas o en el campo)',
 CODACT:'Halt!/Secure the Package/Objective Action solo en las condiciones del texto (3", bando correcto, sin repetir)',
 CARDRANK:'Órdenes de cartas con restricción de icono de rango: solo a unidades del grupo indicado en el encabezado de la carta',
 COVERT:'Despliegue Encubierto: ficha boca abajo en vez de la unidad; sin órdenes hasta estar en el campo; se revela en la Fase Final y se despliega a ≤10" de la ficha',
 LDSTART:'Cargas: Dug In (ronda 1: +1 esquiva a cada unidad), Desperation (última ronda: se recuperan), Priority Target (2 enemigos distintos ganan observación)',
 LDCOND:'Cargas que ignoran Cover of Darkness / Inclement Weather / Comms Disruption',
 TOKENS:'Fichas de apuntar/esquiva/surge/observación: enteros ≥0; todas se retiran en la Fase Final (Remove Tokens); apuntar se gasta solo con dados en blanco y esquiva cancela 1 impacto por ficha',
 GUIDE:'Guidance: acción gratuita no de ataque a droid trooper amigo a 12\"',CTH:'Call the Hunt: solo Ewok Hunter amigos a ≤6", cada uno mueve ≤ velocidad 1 y no gasta sus acciones',GETTHEM:'Get Them!: solo Stormtrooper amigo a ≤8", movimiento + ataque solo cuerpo a cuerpo, sin gastar sus acciones',MANDT:'Mandalorian Training: tras atacar solo UNA unidad amiga (≠ atacante) a ≤6" puede ganar 1 aim',AIATK:'AI: Attack / AI: Dash (+Mobility Programming): sin ficha de orden boca arriba, la primera acción es esa si puede',STRAFE:'Backpack Power Supply — Strafe: Clone Trooper Z-6, 2 acciones, 2º ataque a OTRA unidad enemiga a 4" del 1er objetivo',AID:'Aid: Clone Trooper: la ficha la gana la unidad o, en su lugar, otra amiga a 6" (y la original gana 1 supresión)',TRICKY:'Tricky: tras un ataque contra la unidad puede gastar 1 esquiva y hacer un movimiento de velocidad 1',OBSPEND:'Observación: el atacante gasta fichas del defensor (1 dado repetido c/u); nunca más de las que hay ni sin dado en blanco',STANDBY:'Standby (core p.36): ficha única en Trooper; reacción solo contra el enemigo disparador a ≤12", se pierde al mover/atacar/actuar/ganar supresión y se retira al final de la ronda; no Attack y Standby en la misma activación',DIRECT:'Directive: Critical 1 solo con portador amigo a ≤12" con ficha de orden boca arriba',CMDNODE:'Command Node: orden extra solo a unidad ▲ a 6\" de un portador',FDASH:'Fire and Displace: dash gratis tras ataque a distancia (una vez, speed 1)',CARDACT:'acciones de carta (Heal, Medical Aid, Resupply, Spotter, Take Cover, Pulse Scan)',KWMOVE:'Agile X / Tactical X: tras una acción de movimiento (no Dash) +X fichas',KWATK:'ARC Training: tras atacar +1 esquiva',KWSTART:'Reliable X: +X surge al inicio de la Fase de Activación',DODGE:'Esquiva: cada ficha anula 1 impacto (1 Crítico si Agility Training)',WFIRE:'Withering Fire: ataque a distancia de unidad ⬡alas contra unidad sin ficha boca abajo gana Suppressive 1',INDEP:'INDEPENDENT: solo sin ficha de orden al inicio de la activación',REARM:'Rearm: solo ⬡ a ≤3" de otra ⬡ amiga, máx. 1 Detonador',REPAIR:'Repair Vehicle: solo ⬡ defensor en contacto, retira 1 herida',
 SHIELD:'Bring Down the Shields: acciones de consola/transmisor sin requisito de contacto (texto literal p.5; interruptor R.SH_CONTACT_REQ); Transmitter Action solo con ≥6 ranuras y da 1 PV; 3 PV = victoria inmediata del atacante; ronda 4 = victoria del defensor; Refuerzos despliegan ≥1 unidad por Fase Final',
 VEHSTAT:'Stationary: el vehículo no mueve',
 NETTGT:'La unidad en la Red de Emboscada no se puede medir ni atacar',
 DET:'Detonator: requiere ficha, máx. 1, excluyente con atacar, 10 dados blancos −1 por pulgada',
 NOMOVE:'Al salir de la Red no puede mover (sí correr)',
 HEAVY:'Heavy Armor: arma sin Impact no se añade desde los arcos frontal/laterales',
 ARC:'Fixed X: el defensor debe estar parcialmente en el arco indicado',
 ENGAGED:'Trabada: sin ataques a distancia salvo Versatile',
 SUPPCAP:'Supresión no acumula tras pánico por encima del Valor al final de ronda',
};
const viol=(id,ej)=>{const v=V[id]||(V[id]={n:0,ej:ej});v.n++};
const checks=(S)=>{for(const u of Object.values(S.units)){for(const k of ['aim','dodge','surge','obs','sup'])if(u[k]!==undefined&&(!Number.isInteger(u[k])||u[k]<0))viol('TOKENS',k+'='+u[k]);if(!u.net&&(u.x<-1e-6||u.y<-1e-6||u.x>36+1e-6||u.y>36+1e-6))viol('BOARD',u.id);if(u.sup<0||(u.surge||0)<0||(u.dodge||0)<0)viol('TOKENS',u.id);if(u.w<=0&&!u.dead)viol('DEAD','vivo con 0 heridas');const un=R.unit(D,u.key);if(typeof un.courage==='number'&&u.sup>un.courage&&!u.dead)viol('PANIC','supresión por encima del Valor sin pánico inmediato')}};
// -------- IA con pesos aprendibles --------
const W0=Object.assign({},R.AI.W0);
function distTo(a,b){return R.dist(a,b)}
function cands(S,u,p,W){return R.AI.cands(D,S,u,p,W)}
const CARDKW=(D,k)=>{let x=D.units[k],g=0;while(x&&x.dup&&g++<5)x=D.units[x.dup];return(x&&x.kw)||{}};
function chooseAct(S,u,p,W,rnd){return R.AI.choose(D,S,u,p,W,rnd)}
// Oráculo independiente de cargas (lee el texto de las cartas por título; no usa R.has)
const LDI=(S,p)=>[1,2,3].map(sl=>{const c=D.loadoutCards.find(c=>c.squad===S.sq[p]&&c.slot===sl&&c.side===S.lo[p][sl-1]);return c&&c.title}).filter(Boolean);
const effI=(S,u,r)=>{if(typeof r!=='number')return r;const dark=S.cond&&S.cond.type==='dark'&&S.cond.rounds.includes(S.round);const ign=LDI(S,u.owner).some(t=>t==='Low-Vis Equipment'||t==='Home Territory');return dark&&!ign?Math.min(r,Math.max(6,r-4)):r};
// -------- partida con árbitro --------
function play(sq,lo,Ws,rnd,audit=true,mission){if(!audit&&Ws)lo=[0,1].map(p=>R.AI.pickLoadout(Ws[p],sq[p],rnd));const S=R.newGame(D,sq,lo,rnd,mission,Ws&&Ws[1]);if(Ws)S.W=Ws;let guard=0;
 if(Ws){R.deployStart(S);let g2=0;while(S.depTurn!==null&&S.depTurn!==undefined&&g2++<80){const pp=S.depTurn;const r=R.deployAI(S,pp,rnd,Ws[pp]);if(!r){viol('DEPLOY','la IA no pudo desplegar');break}}Object.values(S.units).forEach(u=>{if(u.dep===true)viol('DEPLOY','unidad sin desplegar: '+u.id)})}
 const cardPick=(p)=>R.AI.pickCard(D,S,p,Ws[p],rnd);
 if(audit&&rnd()<.6)R.rollCondition(S,rnd); // condición de clima en parte de las partidas (para auditar las cargas que la ignoran)
 while(!S.over&&guard++<12){
  // fase de mando
  for(let p=0;p<2;p++){const i=cardPick(p);R.playCard(D,S,p,i,[]);const m=R.maxOrders(D,S,p);const al=R.AI.pickOrders(D,S,p,S.played[p].idx,R.alive(S,p).filter(u=>!u.vehicle&&!u.cov),m,Ws[p],rnd);S.played[p].units=al}
  if(audit)for(let p=0;p<2;p++)if(S.played[p].units.some(i=>S.units[i].cov))viol('COVERT','orden a unidad con Despliegue Encubierto');
  if(audit)for(let p=0;p<2;p++){const c=D.commandCards[S.played[p].idx];if(c.og){const gs=S.played[p].units.map(i=>S.units[i].ic);const ok=c.og.some(alt=>{const cnt=alt.map(()=>0);let bad=false;const tot=alt.reduce((t,x)=>t+x.n,0);if(gs.length>tot)return false;const spec=gs.filter(g=>alt.some(x=>x.g&&x.g.includes(g)));const anyCap=alt.filter(x=>!x.g).reduce((t,x)=>t+x.n,0);const byGrp={};gs.forEach(g=>byGrp[g]=(byGrp[g]||0)+1);let used=0;for(const x of alt.filter(x=>x.g)){let k=x.n;for(const g of x.g){const t=Math.min(k,byGrp[g]||0);if(byGrp[g])byGrp[g]-=t;k-=t}}const rest=Object.values(byGrp).reduce((t,v)=>t+v,0);return rest<=anyCap});if(!ok)viol('CARDRANK',c.title+' grupos '+gs.join(','))}}
  const mp=S.played.map((pl,p)=>R.maxOrders(D,S,p));const preSup=Object.values(S.units).map(u=>[u.id,u.dodge||0,u.sup,u.obs||0]);const ordSnap=S.played.map(pl=>pl.units.slice());const out=R.resolveAll(D,S,rnd);S.turn=R.firstPlayer(D,S,rnd);
  if(audit)for(let p=0;p<2;p++){const L=LDI(S,p);const mine=Object.values(S.units).filter(u=>u.owner===p&&!u.dead&&!u.vehicle&&!u.cov);
   if(S.round===1&&L.includes('Dug In')&&mine.some(u=>(u.dodge||0)<1))viol('LDSTART','Dug In no dio esquiva');
   {const ind=(t,k,f)=>{if(!L.includes(t))return;for(const u of mine.filter(f||(()=>true))){if(!u.ord&&(u[k]||0)<1)viol('INDEP',t+': unidad sin ficha de orden no ganó '+k);if(u.ord&&k==='aim'&&(u.aim||0)>0&&t!=='Fan Out')viol('INDEP',t+': unidad CON ficha de orden ganó aim')}};ind('Offensive Calibration','aim');ind('Mobility Calibration','dodge');ind('Advanced AI','aim',u=>u.name==='B2 Super Battle Droid')}
   for(const u of mine){const k=CARDKW(D,u.key).Reliable;if(k!==undefined&&(u.surge||0)<(k||1))viol('KWSTART','Reliable: la unidad no tiene sus fichas de surge al empezar la activación')}
   if(audit){const sbU=R.alive(S,p).filter(x=>x.sb);const ch=Object.values(S.units).filter(h=>h.owner===p&&!h.vehicle&&ordSnap[p].includes(h.id)&&CARDKW(D,h.key)['Chain of Command']!==undefined),ca=R.alive(S,p).filter(v=>v.vehicle&&CARDKW(D,v.key)['Combined Arms']!==undefined);
    if(sbU.length>2*ch.length+ca.length)viol('STANDBY','demasiadas fichas al inicio de la ronda ('+sbU.length+' > '+(2*ch.length+ca.length)+')');
    for(const x of sbU){const okC=x.name==='Stormtrooper'&&ch.some(h=>h!==x&&distTo(h,x)<=8+1e-6),okV=!x.vehicle&&ca.some(v=>distTo(v,x)<=6+1e-6);if(!okC&&!okV)viol('STANDBY','ficha inicial de Standby no justificada: '+x.name+' ('+x.id+')')}}
   if(S.round===S.max&&L.includes('Desperation')&&mine.some(u=>u.sup>0))viol('LDSTART','Desperation no recuperó');
   if(L.includes('Priority Target')){const gained=Object.values(S.units).filter(u=>u.owner!==p&&!u.dead&&(u.obs||0)>(preSup.find(x=>x[0]===u.id)||[0,0,0,0])[3]).length;if(gained<Math.min(2,Object.values(S.units).filter(u=>u.owner!==p&&!u.dead&&!u.vehicle&&!u.net).length))viol('LDSTART','Priority Target eligió '+gained)}}
  if(audit){if(S.played.some((pl,p)=>pl.units.length>mp[p]))viol('ORDERS','órdenes>n')}
  if(audit){for(const u of Object.values(S.units)){if(!u.ord||u.vehicle||u.dead)continue;const pl=S.played[u.owner];if(ordSnap[u.owner].includes(u.id))continue;const ok=Object.values(S.units).filter(v=>v.owner===u.owner).some(v=>v!==u&&CARDKW(D,v.key)['Command Node']!==undefined&&(v.dead||R.dist(v,u)<=6+1e-6))&&u.ic===1;if(!ok)viol('CMDNODE','orden sin carta ni Command Node válido: '+u.name+' ('+u.id+') carta '+D.commandCards[pl.idx].name+' played '+pl.units.join(',')+' ronda '+S.round+' ord='+String(u.ord)+' cov='+u.cov+' fx '+Object.keys(S.fx[u.owner]||{}).join('/')+' tit '+(D.commandCards[pl.idx].title||D.commandCards[pl.idx].name||Object.keys(D.commandCards[pl.idx]).join('/')))}}
  Object.values(S.units).forEach(u=>u.act=false);let acts=[0,0];
  for(let step=0;step<200;step++){
   if(S.over)break;
   const left=[0,1].map(p=>R.alive(S,p).filter(u=>!u.act));if(!left[0].length&&!left[1].length)break;
   let p=S.turn;if(!left[p].length)p=1-p;S.turn=1-p;const pool=left[p];
   // IA elige la unidad: la de más valor (ordenadas primero)
   const u=R.AI.nextUnit(D,S,p,Ws[p],pool,rnd);
   if(audit&&u.act)viol('ACT1',u.id);u.act=true;acts[p]++;
   const sup0=u.sup;const un=R.unit(D,u.key);R.rally(S,u.id,rnd);if(audit&&u.sup>sup0)viol('SUPPCAP','rally subió sup');const aiK=audit?(()=>{if(u.ord||u.net||u.vehicle)return null;const kw=CARDKW(D,u.key);if(kw['AI: Attack']!==undefined)return(LDI(S,p).includes('Mobility Programming')&&/^B1 Battle Droid/.test(u.name))?'AM':'A';if(kw['AI: Dash']!==undefined)return'D';return null})():null;const aiCanF=()=>(aiK==='A'||aiK==='AM')?(aiK==='AM'&&!u.noMove)||R.alive(S,1-p).filter(f=>!f.net).some(f=>un.weapons.some(w=>distTo(u,f)<=(w.range==='melee'?R.MELEE:effI(S,u,w.range))&&!(w.range!=='melee'&&R.alive(S,1-p).some(e=>!e.net&&distTo(u,e)<=R.MELEE)&&!(w.kw&&w.kw.Versatile!==undefined)))):!!aiK;let aiFirst=true;
   if(audit&&rnd()<.35){ // sondeo de acciones ilegales: el motor debe rechazarlas sin cambiar el estado
     const snap=JSON.stringify([u.x,u.y,u.done,u.w,u.sup]);const foes=R.alive(S,1-p);
     // mover más que la herramienta
     const bad=R.move(S,u.id,Math.min(36,u.x+R.moveLen(3)+2),u.y,un.move,false);if(!bad.error&&Math.hypot(u.x-JSON.parse(snap)[0],0)>R.moveLen(Math.max(un.move,u.spd3?3:0))+1e-6)viol('MOVE','el motor aceptó mover más que la herramienta');
     if(!bad.error){u.x=JSON.parse(snap)[0];u.y=JSON.parse(snap)[1];u.done=JSON.parse(snap)[2]}
     // dash dos veces
     const d1=R.move(S,u.id,u.x,u.y,un.move,true);const d2=R.move(S,u.id,u.x,u.y,un.move,true);if(!d1.error&&!d2.error)viol('REPEAT','dash repetido aceptado');u.done=JSON.parse(snap)[2];
     // atacar dos veces (si hay objetivo en alcance)
     const w0=un.weapons.findIndex(w=>foes.some(f=>distTo(u,f)<=(w.range==='melee'?R.MELEE:effI(S,u,w.range))));
     if(w0>=0){const f=foes.find(f=>distTo(u,f)<=(un.weapons[w0].range==='melee'?R.MELEE:effI(S,u,un.weapons[w0].range)));const rapidI=((function(k){let x=D.units[k],g=0;while(x&&x.dup&&g++<5)x=D.units[x.dup];return x||{}})(u.key).kw||{})['Rapid Fire']!==undefined;const a1=R.attack(D,S,u.id,f.id,w0,rnd);const a2=R.attack(D,S,u.id,f.id,w0,rnd);const a3=R.attack(D,S,u.id,f.id,w0,rnd);if(!a1.error&&!a2.error&&!rapidI)viol('ATK2','segundo ataque en la misma activación aceptado por el motor');if(!a1.error&&a2.error&&/repetida/.test(a2.error)&&rapidI)viol('ATK2','Rapid Fire: segundo ataque rechazado');if(!a1.error&&!a2.error&&!a3.error)viol('ATK2','tercer ataque aceptado');u.done=[]}
     // Fixed: objetivo en el arco contrario debe rechazarse
     {const wi=un.weapons.findIndex(w=>w.kw&&w.kw.Fixed&&String(w.kw.Fixed).toLowerCase().includes('front')&&!String(w.kw.Fixed).toLowerCase().includes('rear'));const f0=foes[0];
      if(wi>=0&&f0){const sv={x:f0.x,y:f0.y,face:u.face};f0.x=u.x-Math.cos(u.face)*4;f0.y=u.y-Math.sin(u.face)*4;const r=R.attack(D,S,u.id,f0.id,wi,rnd);if(!r.error)viol('ARC','arma Fixed Front acepta objetivo en el arco trasero');f0.x=sv.x;f0.y=sv.y;u.done=JSON.parse(snap)[2]}}
     // trabada: arma a distancia sin Versatile con un enemigo a 1"
     {const wi=un.weapons.findIndex(w=>w.range!=='melee'&&!(w.kw&&w.kw.Versatile!==undefined)&&!(w.kw&&w.kw.Fixed));const f0=foes[0];
      if(wi>=0&&f0){const sv={x:f0.x,y:f0.y};f0.x=u.x+1;f0.y=u.y;const r=R.attack(D,S,u.id,f0.id,wi,rnd);if(!r.error)viol('ENGAGED','ataque a distancia aceptado estando trabada');f0.x=sv.x;f0.y=sv.y;u.done=JSON.parse(snap)[2]}}
     if(audit&&S.mission==='shields'&&!u.net){const far=R.SH_CONTACT_REQ&&!S.cons.some(c=>Math.hypot(u.x-c.x,u.y-c.y)<3)&&Math.hypot(u.x-S.stx.x,u.y-S.stx.y)>3;if(far){const snap2=JSON.stringify(u.done);const r1=u.owner===0?R.shConsole(D,S,u.id,rnd):R.shDefConsole(D,S,u.id,'backup',rnd);if(!r1.error)viol('SHIELD','acción de consola aceptada lejos de toda consola');const r2=R.shTransmit(S,u.id);if(!r2.error)viol('SHIELD','Transmitter Action aceptada lejos del transmisor');u.done=JSON.parse(snap2)}}
     if(S.mission==='vehicle'){const v=S.units[S.vehicleId];
      // Stationary
      if(v&&!v.dead){const sv=[v.x,v.y];const r=R.move(S,v.id,v.x+1,v.y,1,false);if(!r.error){viol('VEHSTAT','el vehículo se movió');v.x=sv[0];v.y=sv[1];v.done=[]}}
      // unidad en la Red de Emboscada: no atacable
      const nu=Object.values(S.units).find(x=>x.net&&!x.dead);if(nu&&u.owner===0&&un.weapons.length){const r=R.attack(D,S,u.id,nu.id,0,rnd);if(!r.error)viol('NETTGT','se atacó a una unidad en la Red de Emboscada');u.done=JSON.parse(snap)[2]}
      // Detonator sin ficha / tras atacar
      if(u.owner===1&&!(u.det>0)){const r=R.detonate(D,S,u.id,rnd);if(!r.error)viol('DET','Detonator sin ficha aceptado')}
      if(u.owner===1&&u.det>1)viol('DET','más de 1 ficha de Detonador');
      // NOMOVE
      if(u.noMove){const r=R.move(S,u.id,u.x,u.y,un.move,false);if(!r.error)viol('NOMOVE','movió tras salir de la Red');u.done=JSON.parse(snap)[2]}
      // Heavy Armor: atacar desde el arco frontal con arma sin Impact
      if(u.owner===1&&v&&!v.dead){const wi=un.weapons.findIndex(w=>w.range!=='melee'&&!(w.kw&&w.kw.Impact!==undefined)&&!(w.kw&&w.kw.Fixed));
       if(wi>=0){const sv={x:u.x,y:u.y};u.x=v.x+Math.cos(v.face)*5;u.y=v.y+Math.sin(v.face)*5;const r=R.attack(D,S,u.id,v.id,wi,rnd);if(!r.error)viol('HEAVY','Heavy Armor no impidió el ataque desde el arco frontal');u.x=sv.x;u.y=sv.y;u.done=JSON.parse(snap)[2]}}}
     // atacar fuera de alcance
     const far=foes.find(f=>distTo(u,f)>40-0);const fr=foes.sort((a,b)=>distTo(u,b)-distTo(u,a))[0];if(fr){const maxr=Math.max(...un.weapons.map(w=>w.range==='melee'?R.MELEE:effI(S,u,w.range)));if(distTo(u,fr)>maxr+.01){const rr=R.attack(D,S,u.id,fr.id,un.weapons.length-1,rnd);if(!rr.error)viol('RANGE','ataque fuera de alcance aceptado');u.done=[]}}
   }
   if(audit&&aiK)u._aiM=aiK; // los sondeos ilegales anteriores pueden haber consumido la marca
   if(audit&&aiK&&aiCanF()){const _sv=[u.aim,u.dodge,u.done.slice(),u.acted,u._aiM];const bp=R.aim(S,u.id);if(!bp.error)viol('AIATK','el motor aceptó Aim como primera acción con AI '+aiK+' ('+u.name+')');u.aim=_sv[0];u.dodge=_sv[1];u.done=_sv[2];u.acted=_sv[3];u._aiM=_sv[4]}
   const startPos={x:u.x,y:u.y};
   for(let a=0;a<2&&!u.dead;a++){
     if(u.fdPending){const pre={x:u.x,y:u.y},hadDash=u.done.includes('dash');const out=[];R.aiFd(D,S,u,p,Ws[p],out);if(out.length&&audit){if(hadDash)viol('FDASH','Fire and Displace: dash repetido');if(distTo(pre,u)>R.moveLen(1)+1e-6)viol('FDASH','Fire and Displace: más de speed 1 ('+distTo(pre,u).toFixed(2)+')');if(!u.done.includes('dash'))viol('FDASH','Fire and Displace: no registrado como dash');if(u.fdPending)viol('FDASH','Fire and Displace: sigue pendiente tras usarlo')}u.fdPending=false}
     if(u.dead)break;const act=chooseAct(S,u,p,Ws[p],rnd);if(audit&&aiK&&aiFirst&&a===0&&aiCanF()){const okT={A:['attack'],AM:['attack','move'],D:['dash']}[aiK];if(!act||!okT.includes(act.t))viol('AIATK','AI '+aiK+': primera acción '+(act?act.t:'ninguna')+' ('+u.name+') done='+JSON.stringify(u.done)+' mis foes '+R.alive(S,1-p).map(f=>f.name+':'+distTo(u,f).toFixed(1)+(f.net?'N':'')).join(',')+' W '+un.weapons.map(w=>w.range).join('/')+' aiM '+u._aiM)}aiFirst=false;if(!act)break;let r;const sbPre=u.sb,sbLogN=(S.sbLog||[]).length,hadAtk=u.done.includes('attack');const sbH=()=>(S.sbLog||[]).slice(sbLogN).some(e=>e.t==='attack'&&e.vs===u.id); // un ataque de Standby contra la unidad puede gastarle fichas (esquiva, aim) en la misma acción
     if(act.t==='attack'){
       if(audit&&u.done.filter(x=>x==='attack').length>=((((function(k){let x=D.units[k],g=0;while(x&&x.dup&&g++<5)x=D.units[x.dup];return x||{}})(u.key).kw||{})['Rapid Fire']!==undefined)?2:1))viol('ATK2','ataque por encima del máximo permitido');
       const w=R.weaponsOf(D,S,u)[act.wi],suppressed=R.suppressed(u.sup,un.courage)&&un.type!=='Droid Trooper';const dice0=w.dice.length+((w.range==='melee'&&u.name==='FX-9 Medical Droid'&&LDI(S,p).includes('Interrogation Protocols'))?4:0);
       const dist=distTo(u,act.f);if(audit&&w.range!=='melee'&&dist>effI(S,u,w.range)+1e-6)viol('RANGE','intento fuera de alcance');
       const obsPre=audit?act.f.obs||0:0;const aimPre=audit?Object.values(S.units).filter(x=>x.owner===u.owner&&x!==u).map(x=>[x.id,x.aim||0]):[];const dodBefore=act.f.dodge||0,aDod0=u.dodge||0,supBefore=act.f.sup,panBefore=act.f.panics||0,wfExp=audit&&LDI(S,p).includes('Withering Fire')&&((function(k){let x=D.units[k],g=0;while(x&&x.dup&&g++<5)x=D.units[x.dup];return x||{}})(u.key).ic===4)&&w.range!=='melee'&&!act.f.act;if(audit){const ex=R.alive(S,u.owner).some(x=>x!==u&&CARDKW(D,x.key).Directive!==undefined&&x.ord&&!x.act&&R.dist(x,u)<=12+1e-6);if(ex!==R.directive(S,u))viol('DIRECT','Directive: esperado '+ex+' obtenido '+R.directive(S,u)+' para '+u.name)}const fP0={x:act.f.x,y:act.f.y};r=R.attack(D,S,u.id,act.f.id,act.wi,rnd);const cardF=(function(k){let x=D.units[k],g=0;while(x&&x.dup&&g++<5)x=D.units[x.dup];return x||{}})(act.f.key);if(audit&&!r.error){const sp=r.obsSpent||0;if(sp<0||sp>obsPre||(act.f.obs||0)!==obsPre-sp+((LDI(S,p).includes('Fire on my Target!')&&(u.name==='Rebel Pathfinder'||(u.name==='Rebel Trooper'&&!/DLT/.test(u.sub||'')))&&!act.f.dead)?2:0)+((S.fx&&S.fx[u.owner]&&S.fx[u.owner].target&&w.range!=='melee')?1:0))viol('OBSPEND','obs '+obsPre+'→'+(act.f.obs||0)+' gastadas '+sp)}if(audit&&!r.error&&CARDKW(D,u.key)['Mandalorian Training']!==undefined){let tot=0;for(const [id,a0] of aimPre){const x=S.units[id];const dlt=(x.aim||0)-a0;if(dlt>0){tot+=dlt;if(x.dead||distTo(u,x)>6+1e-6)viol('MANDT','aim a '+x.name+' a '+distTo(u,x).toFixed(1)+'"')}}if(tot>1)viol('MANDT','más de 1 aim concedido ('+tot+')')}if(audit&&!r.error&&CARDKW(D,u.key)['ARC Training']!==undefined&&!u.dead&&!sbH()&&u.dodge<aDod0-(r.aimSpent||0)+1)viol('KWATK','ARC Training: no ganó 1 ficha de esquiva tras atacar (dodge '+aDod0+'→'+u.dodge+', gastadas '+(r.aimSpent||0)+')');
       if(audit&&!r.error){const spent=dodBefore-(act.f.dodge||0);const mvd=Math.hypot(act.f.x-fP0.x,act.f.y-fP0.y),trk=LDI(S,1-p).includes('Tricky')&&!act.f.dead;if(mvd>1e-9&&!(trk&&!sbH())&&!(act.f.net)&&!(sbH()&&LDI(S,1-p).includes("I'm with you Brother")))viol('TRICKY','la unidad defensora se movió sin Tricky ('+act.f.name+')');if(trk&&mvd>R.moveLen(1)+0.01+1e-6)viol('TRICKY','Tricky movió '+mvd.toFixed(2)+'"');if(trk&&mvd>1e-9&&spent<1)viol('TRICKY','Tricky movió sin gastar esquiva');if(spent>r.hits+(LDI(S,1-p).includes('Agility Training')?r.crits:0)+(trk?1:0)+1e-9)viol('DODGE','esquiva: se gastaron más fichas que impactos anulables ('+spent+' > hits '+r.hits+(LDI(S,1-p).includes('Agility Training')?'+crits '+r.crits:'')+')')}
       if(wfExp&&!r.error&&!act.f.dead&&!act.f.net&&!LDI(S,1-p).includes('Push them Back!')&&act.f.sup<supBefore+2&&(act.f.panics||0)===panBefore&&!(typeof cardF.courage==='number'&&act.f.sup>=cardF.courage))viol('WFIRE','Withering Fire sin Suppressive 1 (sup '+supBefore+'→'+act.f.sup+', '+act.f.name+' courage '+cardF.courage+' '+JSON.stringify(cardF.kw||{})+')');
       if(!r.error&&audit){if(r.hits+r.crits>dice0)viol('SUPPDICE','más dados que el pool');if(suppressed&&r.hits+r.crits>dice0-1)viol('SUPPDICE','pool no reducido');const dun=R.unit(D,act.f.key);if(act.f.sup>supBefore+3+((w.range!=='melee'&&CARDKW(D,u.key)['Concentrated Fire']!==undefined)?w.dice.length:0))viol('SUPPCAP','salto de supresión >3')}
     } else if(act.t==='shcon'){const pre=S.card.map(c=>c.tok);r=R.shConsole(D,S,u.id,rnd);if(audit){if(r.error)viol('ACTERR:'+r.error,'shcon');else{const nw=S.card.filter((c,i)=>c.tok&&!pre[i]).map(c=>c.face),d=r.dice.slice();for(const f of nw){const j=d.indexOf(f);if(j<0)viol('SHIELD','ranura llenada sin dado coincidente');else d.splice(j,1)}}}
     } else if(act.t==='shtx'){const f0=S.card.filter(c=>c.tok).length,vp0=S.score[0];r=R.shTransmit(S,u.id);if(audit){if(r.error)viol('ACTERR:'+r.error,'shtx');else{if(f0<6)viol('SHIELD','Transmitter Action con <6 ranuras');if(S.score[0]!==vp0+1||S.card.some(c=>c.tok))viol('SHIELD','Transmitter Action no dio 1 PV o no retiró fichas')}}
     } else if(act.t==='shdef'){r=R.shDefConsole(D,S,u.id,act.mode,rnd,{target:act.f&&act.f.id});if(audit&&r.error)viol('ACTERR:'+r.error,'shdef')
     } else if(act.t==='secure'){r=R.securePackage(S,u.id);if(audit&&r.error)viol('ACTERR:'+r.error,'secure')
     } else if(act.t==='rearm'){const hadTok=u.det>0,mate=Object.values(S.units).some(o=>o.owner===u.owner&&o.id!==u.id&&!o.dead&&!o.net&&o.ic===2&&Math.max(0,Math.hypot(o.x-u.x,o.y-u.y)-0.49*2)<=3.01);r=R.rearm(S,u.id);if(audit){if(r.error)viol('ACTERR:'+r.error,'rearm');else{if(u.ic!==2)viol('REARM','Rearm de unidad no hexágono');if(hadTok)viol('REARM','Rearm con Detonador previo (máx. 1)');if(!mate)viol('REARM','Rearm sin unidad ⬡ amiga a 3"');if(u.det!==1)viol('REARM','Rearm no dio exactamente 1 Detonador')}}
     } else if(act.t==='repair'){const v0=S.units[S.vehicleId],w0=v0.w,cont=Math.max(0,Math.hypot(u.x-v0.x,u.y-v0.y)-R.VEH_R-0.49)<=0.6;r=R.repairVehicle(S,u.id);if(audit){if(r.error)viol('ACTERR:'+r.error,'repair');else{if(u.ic!==2)viol('REPAIR','Repair de unidad no hexágono');if(!cont)viol('REPAIR','Repair sin contacto de peana');if(v0.w!==w0+1)viol('REPAIR','Repair no retiró exactamente 1 herida');if(v0.w>v0.max)viol('REPAIR','vehículo por encima de sus heridas máximas')}}
     } else if(act.t==='cth'){const pre=S.alive?null:null;const hs=R.alive(S,u.owner).filter(x=>x!==u&&x.name==='Ewok Hunter'&&distTo(u,x)<=6+1e-6&&!x.net);const snap=Object.values(S.units).filter(x=>x.owner===u.owner).map(x=>({id:x.id,x:x.x,y:x.y,d:JSON.stringify(x.done)}));const out2=[];r={ok:R.aiCth(D,S,u,u.owner,Ws[p],out2)};
       if(audit){for(const q of snap){const x=S.units[q.id];const moved=Math.hypot(x.x-q.x,x.y-q.y);const isH=hs.includes(x);if(moved>0.001&&(!isH||moved>R.moveLen(1)+0.001))viol('CTH','movió '+x.name+' ('+(isH?'cazador':'no cazador/fuera de 6"')+') '+moved.toFixed(2)+'"');if(x.id!==u.id&&JSON.stringify(x.done)!==q.d)viol('CTH','gastó acciones de '+x.name)}if(r.ok&&!u.done.includes('card:Call the Hunt'))viol('CTH','el líder no gastó la acción')}
     } else if(act.t==='gtc'){const T=R.alive(S,u.owner).filter(x=>x!==u&&x.name==='Stormtrooper'&&distTo(u,x)<=8+1e-6&&!x.net);const snap=Object.values(S.units).filter(x=>x.owner===u.owner).map(x=>({id:x.id,x:x.x,y:x.y,d:JSON.stringify(x.done)}));const out2=[];r={ok:R.aiGt(D,S,u,u.owner,Ws[p],rnd,out2)};
       if(audit){for(const q of snap){const x=S.units[q.id];if(Math.hypot(x.x-q.x,x.y-q.y)>0.001&&!T.includes(x))viol('GETTHEM','movió '+x.name+' no válido');if(x.id!==u.id&&JSON.stringify(x.done)!==q.d)viol('GETTHEM','gastó acciones de '+x.name)}if(out2.some(o=>o.t==='gt')&&!u.done.includes('card:Get Them!'))viol('GETTHEM','el líder no gastó la acción')}
     } else if(act.t==='gd'){const t=S.units[act.tid],pa=t.aim||0,pd=t.dodge||0,pdone=JSON.stringify(t.done),dd=distTo(u,t),isDroid=t.ut==='Droid Trooper';r=R.gdAct(D,S,u.id,act.tid,act.kind);
       if(audit&&!r.error){if(dd>12+1e-6)viol('GUIDE','objetivo a >12"');if(!isDroid)viol('GUIDE','objetivo no es droid trooper');if(act.kind==='aim'&&t.aim!==pa+1&&(S.sbLog||[]).length===sbLogN)viol('GUIDE','aim no concedido');if(act.kind==='dodge'&&t.dodge!==pd+1&&(S.sbLog||[]).length===sbLogN)viol('GUIDE','dodge no concedido');if(JSON.stringify(t.done)!==pdone)viol('GUIDE','la acción gratuita consumió una acción del droid');if(act.kind!=='aim'&&act.kind!=='dodge'&&act.kind!=='move'&&act.kind!=='dash')viol('GUIDE','acción de ataque permitida')}
     } else if(act.t==='card'){const ids=act.ids,pre=ids.map(i=>({ord:S.units[i].ord,act:S.units[i].act,w:S.units[i].w,aim:S.units[i].aim||0,dod:S.units[i].dodge||0,sup:S.units[i].sup,sg:S.units[i].surge||0,obs:S.units[i].obs||0,d:distTo(u,S.units[i])})),isEnemy=ids.some(i=>S.units[i].owner!==u.owner);r=R.cardAct(S,u.id,act.n,ids,act.opt);
       if(audit&&!r.error){const lim={Heal:1,'Medical Aid':1,Resupply:1,Spotter:CARDKW(D,u.key).Spotter||1,'Take Cover':CARDKW(D,u.key)['Take Cover']||1,'Pulse Scan':2,Observe:1,Incapacitate:1}[act.n],rng={Heal:3,'Medical Aid':3,Resupply:6,Spotter:6,'Take Cover':6,'Pulse Scan':10,Observe:999,Incapacitate:0.5+1e-6}[act.n];
        if(ids.length>lim)viol('CARDACT',act.n+': demasiados objetivos');
        ids.forEach((i,k)=>{const t=S.units[i],p0=pre[k];if(p0.d>rng+1e-6)viol('CARDACT',act.n+': objetivo fuera de alcance');
         if(act.n==='Pulse Scan'){if(!isEnemy||t.dodge!==0||(t.obs||0)!==p0.obs+1)viol('CARDACT','Pulse Scan: efecto incorrecto')}
         else if(act.n==='Observe'){const kx=CARDKW(D,u.key).Observe,X=typeof kx==='number'?kx:1;if(!isEnemy||(t.obs||0)!==p0.obs+X)viol('CARDACT','Observe: efecto incorrecto (obs '+p0.obs+'→'+(t.obs||0)+', X='+X+')')}
         else if(act.n==='Incapacitate'){if(!isEnemy||p0.act||!t.act||!t.ord||(p0.ord===false&&p0.act!==false&&false))viol('CARDACT','Incapacitate: efecto incorrecto');if(u.done.filter(x=>x!=='card:Incapacitate').length)viol('CARDACT','Incapacitate (acción doble) con otra acción ya hecha')}
         else if(isEnemy)viol('CARDACT',act.n+': objetivo enemigo');
         if(act.n==='Spotter'&&!LDI(S,u.owner).includes('Part of Something Larger')&&t.aim!==p0.aim+1)viol('CARDACT','Spotter: aim');
         if(act.n==='Take Cover'&&!LDI(S,u.owner).includes('Part of Something Larger')&&t.dodge!==p0.dod+1)viol('CARDACT','Take Cover: dodge');
         if((act.n==='Heal'||act.n==='Medical Aid')&&(t.w!==Math.min(t.max,p0.w+2)||/Droid/.test(t.ut||'')))viol('CARDACT',act.n+': curación incorrecta');
         if(act.n==='Resupply'&&!LDI(S,u.owner).includes('Part of Something Larger')&&!((t.surge||0)===p0.sg+1&&t.sup===p0.sup||t.sup===p0.sup-1&&(t.surge||0)===p0.sg))viol('CARDACT','Resupply: efecto incorrecto')})}
     } else if(act.t==='strafe'){const okS=R.canStrafe(S,u)&&LDI(S,p).includes('Backpack Power Supply')&&u.name==='Clone Trooper'&&/Z-?6/.test(R.unit(D,u.key).sub||'')&&u.done.length===0;if(audit&&!okS)viol('STRAFE','Strafe ofrecido a una unidad no elegible');if(audit&&(act.f===act.g||distTo(act.f,act.g)>4+1e-6))viol('STRAFE','segundo objetivo no válido');const gP=audit?{x:act.f.x,y:act.f.y}:null;r=R.strafe(D,S,u.id,act.f.id,act.wi,act.g.id,act.wi,rnd);if(audit){if(r.error)viol('ACTERR:'+r.error,'strafe');else{if(u.done.length!==2||u.done[0]!=='strafe'||u.done[1]!=='strafe')viol('STRAFE','Strafe no consume las 2 acciones');if(r.r1.error||(r.r2&&r.r2.error))viol('STRAFE','ataque de Strafe rechazado: '+(r.r1.error||(r.r2&&r.r2.error)))}}a=9
     } else if(act.t==='standby'){const _sp={x:u.x,y:u.y},_sa=u.aim||0;r=R.standbyAction(S,u.id);if(audit){if(r.error)viol('ACTERR:'+r.error,'standby');else{const sen=LDI(S,p).includes('Sentry Mode')&&/^B1 Battle Droid/.test(u.name),mv=Math.hypot(u.x-_sp.x,u.y-_sp.y)>1e-9;if(sen&&mv){if(u.sb||Math.hypot(u.x-_sp.x,u.y-_sp.y)>R.moveLen(1)+1e-6)viol('SENTRY','dash de Sentry Mode inválido')}else if(sen){if((u.aim||0)!==_sa+1)viol('SENTRY','Sentry Mode: ni apuntar ni dash')}else if(mv||(u.aim||0)!==_sa)viol('SENTRY','efecto de Sentry Mode sin la carga');if(!(sen&&mv)&&!u.sb||!u.done.includes('standby'))viol('STANDBY','la acción no dio la ficha');if(hadAtk||u.vehicle)viol('STANDBY','Standby tras Attack o por un vehículo')}}
     } else if(act.t==='detonate'){const v0=S.units[S.vehicleId],full=Math.floor(distTo(u,v0)+1e-9),hadTok=u.det>0;r=R.detonate(D,S,u.id,rnd);if(audit&&!r.error){if(!hadTok)viol('DET','Detonator sin ficha');if(r.dice!==Math.max(0,10-full))viol('DET','dados != 10 − pulgadas completas');if(u.det!==0)viol('DET','ficha no retirada')}}else if(act.t==='ambushpt'){r=R.ambushPoint(S,u.id);if(audit&&!r.error&&!u.net)viol('NETTGT','Ambush Point no coloca en la Red')}else if(act.t==='aim'||act.t==='dodge'){const k=act.t,snp=audit?Object.values(S.units).filter(x=>x.owner===p&&!x.dead).map(x=>[x.id,x[k]||0,x.sup,x.panics||0]):[];r=k==='aim'?R.aim(S,u.id):R.dodge(S,u.id);if(audit&&!r.error){const aid=LDI(S,p).includes('Part of Something Larger'),gn=snp.filter(o=>(S.units[o[0]][k]||0)>o[1]);if(gn.length!==1&&(S.sbLog||[]).length===sbLogN&&!['Follow my Lead','Pack Hunters','Linked Learned'].some(t=>LDI(S,p).includes(t)))viol('AID','la acción '+k+' dio la ficha a '+gn.length+' unidades: '+gn.map(o=>S.units[o[0]].name+o[0]+':'+o[1]+'→'+S.units[o[0]][k]).join(',')+' actor '+u.name+u.id+' LD '+LDI(S,p).join('|')+' ord '+u.ord+' done '+JSON.stringify(u.done)+' sbLog '+JSON.stringify((S.sbLog||[]).slice(-2)));else if(gn.length===1&&(S.sbLog||[]).length===sbLogN){const g=gn[0][0],o=snp.find(x=>x[0]===u.id);if(g!==u.id){if(!aid)viol('AID','ficha redirigida sin Aid');else{if(distTo(S.units[g],u)>6+1e-6)viol('AID','Aid: receptor a >6"');const dsup=u.sup-o[2],pan=(u.panics||0)>o[3];if(!(dsup===1||pan||u.dead))viol('AID','Aid: la unidad original no ganó 1 supresión (Δ'+dsup+')')}}}}}
     else{const before={x:u.x,y:u.y};const kI=CARDKW(D,u.key),aim0=u.aim||0,dod0=u.dodge||0;r=R.move(S,u.id,act.x,act.y,un.move,act.t==='dash');if(audit&&!r.error){const isMove=act.t!=='dash';const eA=isMove&&kI.Tactical!==undefined?(kI.Tactical||1):0,eD=isMove&&kI.Agile!==undefined?(kI.Agile||1):0;if(!sbH()&&!LDI(S,p).includes('Part of Something Larger')&&(u.aim||0)!==aim0+eA)viol('KWMOVE','Tactical: aim '+aim0+'→'+(u.aim||0)+' esperado +'+eA+' ('+act.t+')');if(!sbH()&&!LDI(S,p).includes('Part of Something Larger')&&(u.dodge||0)!==dod0+eD)viol('KWMOVE','Agile: dodge '+dod0+'→'+(u.dodge||0)+' esperado +'+eD+' ('+act.t+')')};if(audit&&!r.error){const dd=distTo(before,u);const lim=R.moveLen(act.t==='dash'?1:(u.spd3?3:un.move))+1e-6;if(act.t==='dash'&&dd>R.moveLen(1)+1e-6)viol('DASH','dash excede 1');if(dd>lim+1e-6)viol('MOVE','mov excede')}}
     if(r&&r.error&&audit&&act.t!=='attack')viol('ACTERR:'+r.error,act.t);
     if(audit&&r&&!r.error&&act.t!=='standby'&&!(act.t==='gtc'&&!r.ok)&&sbPre&&!u.dead&&u.sb)viol('STANDBY','la unidad conserva Standby tras actuar ('+act.t+')');
     if(audit){for(const e of (S.sbLog||[]).slice(sbLogN)){const rx=S.units[e.id],ac=S.units[e.vs];if(rx.owner===ac.owner)viol('STANDBY','reacción contra aliado');if(e.d>(LDI(S,rx.owner).includes('High Alert')?18:12)+1e-6)viol('STANDBY','reacción a '+e.d.toFixed(1)+'"');if(rx.sb)viol('STANDBY','ficha no gastada tras reaccionar');if(rx.vehicle||rx.net)viol('STANDBY','reactor no válido');if(rx===u)viol('STANDBY','reacción en su propia activación')}}
   }
   R.endActivation(S,u.id,D,rnd);checks(S);
  }
  if(audit&&(acts[0]===0&&acts[1]===0))viol('ALT','ronda sin activaciones');
  // pánico: comprobar antes/después
  const pre=Object.values(S.units).filter(x=>!x.dead).map(x=>({id:x.id,sup:x.sup,w:x.w}));
  if(audit&&S.mission==='codes'&&S.round===2&&rnd()<0.3){const c=Object.values(S.units).find(x=>!x.dead&&x.owner===0&&x.adv===1);if(c){c.x=S.tx[1].x+1.05;c.y=S.tx[1].y;S.tx[1].claimed=true}} // inyección: Códigos en contacto
  if(S.tokens){for(let p=0;p<2;p++){const before=S.tokens[p].map(t=>({ic:t.ic,x:t.x,y:t.y}));const rv=R.covertAI(D,S,p,Ws[p],rnd);if(audit)for(const o of rv){const ic=S.units[o.uid].ic;if(!before.some(t=>t.ic===ic&&Math.hypot(S.units[o.uid].x-t.x,S.units[o.uid].y-t.y)<=10+1e-6))viol('COVERT','unidad desplegada a más de 10" de su ficha');const u=S.units[o.uid];if(u.cov||u.net)viol('COVERT','unidad revelada sigue fuera del campo')}}}
  const expC=S.mission==='codes'?(R.sweep(D,S),(()=>{const u=Object.values(S.units).find(x=>!x.dead&&x.owner===0&&x.adv===1);return !!u&&S.tx.some(t=>t.claimed&&Math.hypot(u.x-t.x,u.y-t.y)-0.49-0.5<=0.15)})()):null,rBefore=S.round;
  if(audit&&S.mission==='codes'){const hold=Object.values(S.units).filter(x=>!x.dead&&x.adv),ids=hold.map(x=>x.adv).concat(S.advTokens.map(t=>t.n));if(new Set(ids).size!==ids.length||hold.some(x=>![1,2,3].includes(x.adv)))viol('CODTOK','fichas de ventaja duplicadas o inválidas');
   const cs=Object.values(S.units).filter(x=>x.owner===0&&!x.dead),dfd=Object.values(S.units).find(x=>x.owner===1&&!x.dead);
   if(dfd&&cs.length){const t=cs[0],h=dfd;const sx=[h.x,h.y,h.done.slice()];t.adv=t.adv||0;h.x=t.x+(t.adv?8:1);h.y=t.y;h.done=[];const r=R.halt(S,h.id,t.id);if(t.adv&&!r.error)viol('CODACT','Halt! aceptado a 8"');if(!t.adv&&!r.error)viol('CODACT','Halt! sobre unidad sin ficha');h.x=sx[0];h.y=sx[1];h.done=sx[2]}
   if(cs.length){const u0=cs[0];const dh=Object.values(S.units).find(x=>x.owner===1&&!x.dead);if(dh){const r=R.securePackage(S,dh.id);if(!r.error)viol('CODACT','Secure the Package aceptado al defensor')}}}
  const _sbH=audit?Object.values(S.units).filter(x=>!x.dead&&x.sb).map(x=>x.id):[],_dodH=audit?Object.values(S.units).filter(x=>!x.dead&&(x.dodge||0)>0&&R.unit(D,x.key).type==='Trooper').map(x=>x.id):[];
  R.endRound(D,S,rnd);if(audit&&Object.values(S.units).some(x=>x.sb&&!x.dead))viol('STANDBY','ficha de Standby tras el fin de ronda: '+Object.values(S.units).filter(x=>x.sb&&!x.dead).map(x=>x.name+' '+x.id+' net='+x.net+' dead='+x.dead+' ld='+LDI(S,x.owner).join('/')).join(';'));
  if(audit){const kept=[0,0];let bad=null;for(const u of Object.values(S.units)){if(u.dead)continue;const L=LDI(S,u.owner);const okAim=(L.includes('Guard Duty')&&u.name==='Stormtrooper'&&_sbH.includes(u.id))?1:0;if((u.aim||0)!==okAim||(u.surge||0)||(u.obs||0))bad='ficha sin retirar en '+u.name+' (aim '+u.aim+', surge '+u.surge+', obs '+u.obs+')';if(u.dodge){if(L.includes('Vigilant')&&R.unit(D,u.key).type==='Trooper'&&_dodH.includes(u.id)&&u.dodge===1)kept[u.owner]++;else bad='esquiva sin retirar en '+u.name}}
   for(let q=0;q<2;q++)if(LDI(S,q).includes('Vigilant')){const av=_dodH.filter(id=>S.units[id].owner===q).length;if(kept[q]!==Math.min(3,av))bad='Vigilant: conservadas '+kept[q]+' de '+Math.min(3,av)}else if(kept[q])bad='esquiva conservada sin Vigilant';if(bad)viol('TOKENS','fichas sin retirar en la Fase Final: '+bad)}
  if(audit&&S.mission==='codes'){if(expC&&!(S.over&&S.win===0))viol('CODWIN','Códigos en contacto y la Crack Squad no gana');if(!expC&&rBefore>=S.max&&!(S.over&&S.win===1))viol('CODWIN','fin de ronda 4 y el defensor no gana');if(!expC&&rBefore<S.max&&S.over&&!(S.units&&0))viol('CODWIN','partida terminada antes de tiempo sin victoria de los Códigos')}
  if(audit){for(const x of Object.values(S.units)){if(x.dead)continue;const un=R.unit(D,x.key);if(typeof un.courage==='number'&&x.sup>un.courage)viol('PANIC','sup>valor tras fin de ronda');}
   if(S.round-1>5)viol('ROUNDS','>5 rondas');const wn=R.winner(S);if(wn!==undefined&&wn!==null&&!S.over)viol('VP','≥7 PV y partida sigue');if(S.score.some(v=>v>=7)&&!S.over)viol('VP','7PV sin terminar')}
 }
 if(audit&&S.mission==='shields'){if(S.over&&S.win===0&&S.score[0]<3)viol('SHIELD','atacante gana sin 3 PV');if(S.over&&S.win===1&&S.score[0]>=3)viol('SHIELD','defensor gana con 3 PV del atacante');if(S.over&&S.win===1&&S.round-1<S.max)viol('SHIELD','defensor gana antes de la ronda 4')}
 if(audit&&S.mission==='vehicle'){const v=S.units[S.vehicleId];if(S.over&&v.dead&&S.win!==1)viol('VEHWIN','vehículo destruido y no gana el emboscador');if(S.over&&!v.dead&&S.win!==0)viol('VEHWIN','vehículo vivo al final y no gana el defensor');if(S.over&&!v.dead&&S.round-1>S.max)viol('ROUNDS','más de 4 rondas en Disabled Vehicle');if(S.played.some(pl=>pl&&pl.units.includes(S.vehicleId)))viol('VEHORD','orden al vehículo')}
 if(audit&&S.mission!=='vehicle'&&(S.round-1>5)&&!(S.score&&S.score[0]>=7&&S.score[1]>=7&&S.score[0]===S.score[1]))viol('ROUNDS','rondas jugadas '+(S.round-1));
 return S}
module.exports={play,W0,viol,V,RULE,rng,D,R};
if(require.main===module){
 const N=+process.argv[2]||500,G=+process.argv[3]||0;let rnd=rng;
 let best=Object.assign({},W0),log=[];
 if(process.argv[4]==='vehicle'||process.argv[4]==='codes'||process.argv[4]==='shields'){const MIS=process.argv[4]; // aprendizaje por rol (seat0 = defensor, seat1 = emboscador)
  let W=[Object.assign({},W0),Object.assign({},W0)],log=[];
  const rate=(Ws,role,n,shaped)=>{let w=0,g=0,sh=0;for(let i=0;i<n;i++){const sa=[Math.floor(rnd()*10),Math.floor(rnd()*10)],lo=[[0,0,0].map(()=>rnd()<.5?'A':'B'),[0,0,0].map(()=>rnd()<.5?'A':'B')];const S=play(sa,lo,Ws,rnd,false,MIS);if(S.win===0||S.win===1){g++;if(S.win===role)w++}
   if(shaped&&MIS==='shields')sh+=(S.win===role?1:0)+0.5*(role===0?1:-1)*Math.min(3,S.score[0])/3+0.1*(role===0?1:-1)*(S.card?S.card.filter(c=>c.tok).length:0)/8}
  if(shaped&&MIS==='shields')return sh/n;return g?w/g:.5};
  const mut=b=>{const c=Object.assign({},b);const ks=Object.keys(c).filter(k=>k!=='eps');for(let i=0;i<6;i++){const k=ks[Math.floor(rnd()*ks.length)];c[k]=+(c[k]+(rnd()-.5)*.8).toFixed(3)}c.net=Math.min(1,Math.max(0,c.net));return c};
  for(let gen=0;gen<G;gen++){const role=gen%2,cand=mut(W[role]);const Ws=role===0?[cand,W[1]]:[W[0],cand];const base=role===0?[W[0],W[1]]:[W[0],W[1]];
   const wr=rate(Ws,role,300,true),b0=rate(base,role,300,true);if(wr>b0+(MIS==='shields'?.03:.05)&&(wr>.5||MIS==='shields')){W[role]=cand;log.push({gen,role,wr,b0})}}
  const fin=rate(W,0,N),fin0=rate([W0,W0],0,N);
  console.log((MIS==='shields'?'Bring Down the Shields (seat0=atacante, seat1=defensor)':MIS==='codes'?'Transmit the Codes! (seat0=Crack Squad, seat1=defensor)':'Disabled Vehicle')+': pesos seat0',JSON.stringify(W[0]),'\n pesos emboscador',JSON.stringify(W[1]),'mejoras',log.length);
  console.log((MIS==='vehicle'?'victorias del DEFENSOR (seat0)':MIS==='codes'?'victorias de Crack Squad (atacante, seat0)':'victorias del ATACANTE (seat0)')+': aprendido vs aprendido',fin.toFixed(3),'| base vs base',fin0.toFixed(3));
  if(G>0)fs.writeFileSync(__dirname+'/../data/specops_ai_'+MIS+'.json',JSON.stringify({seat0:W[0],seat1:W[1],defender:W[MIS==='codes'?1:0],ambusher:W[1],gens:G,improvements:log}));
  let viol0=0;for(let i=0;i<N;i++){const sa=[Math.floor(rnd()*10),Math.floor(rnd()*10)],lo=[[0,0,0].map(()=>rnd()<.5?'A':'B'),[0,0,0].map(()=>rnd()<.5?'A':'B')];play(sa,lo,W,rnd,true,MIS)}
  console.log('VIOLACIONES por regla:');for(const [k,v] of Object.entries(V))console.log(' ',k,v.n,'|',RULE[k.split(':')[0]]||'',v.ej||'');if(!Object.keys(V).length)console.log('  ninguna');return}

 const evalW=(A,B,n)=>{let wa=0,g=0;for(let i=0;i<n;i++){const sa=[Math.floor(rnd()*10),Math.floor(rnd()*10)],lo=[[0,0,0].map(()=>rnd()<.5?'A':'B'),[0,0,0].map(()=>rnd()<.5?'A':'B')];const swap=i%2;const Ws=swap?[B,A]:[A,B];const S=play(sa,lo,Ws,rnd,false);const w=S.win;if(w===null||w===undefined)continue;g++;if((swap?1-w:w)===0)wa++}return g?wa/g:.5};
 // aprendizaje por estrategias evolutivas (autojuego)
 for(let gen=0;gen<G;gen++){const cand=Object.assign({},best);{const ks=Object.keys(cand).filter(k=>k!=='eps');for(let i=0;i<6;i++){const k=ks[Math.floor(rnd()*ks.length)];cand[k]=+(cand[k]+(rnd()-.5)*.8).toFixed(3)}cand.net=Math.min(1,Math.max(0,cand.net))}
  const wr=evalW(cand,best,300);if(wr>.56){best=cand;log.push({gen,wr});} }
 console.log('pesos aprendidos',JSON.stringify(best),'mejoras',log.length);
 if(G>0)fs.writeFileSync(__dirname+'/../data/specops_ai.json',JSON.stringify({weights:best,gens:G,improvements:log},null,0));
 // auditoría
 let wins=[0,0],ties=0,tot=0,t0=Date.now(),rounds=0,seat0=0,seatT=0;
 for(let i=0;i<N;i++){const sq=[Math.floor(rnd()*10),Math.floor(rnd()*10)],lo=[[0,0,0].map(()=>rnd()<.5?'A':'B'),[0,0,0].map(()=>rnd()<.5?'A':'B')];
  const sw=i%2;const S=play(sq,lo,sw?[Object.assign({},W0),best]:[best,Object.assign({},W0)],rnd,true);tot++;rounds+=S.round-1;
  const L=sw?1:0;if(S.win===L)wins[0]++;else if(S.win===1-L)wins[1]++;else ties++;if(S.win===0)seat0++;if(S.win===1)seatT++}
 // ventaja de asiento medida con pesos idénticos
 let s0=0,s1=0,st=0;const M=Math.min(N,2000);for(let i=0;i<M;i++){const sq=[Math.floor(rnd()*10),Math.floor(rnd()*10)],lo=[[0,0,0].map(()=>rnd()<.5?'A':'B'),[0,0,0].map(()=>rnd()<.5?'A':'B')];const S=play(sq,lo,[W0,W0],rnd,false);if(S.win===0)s0++;else if(S.win===1)s1++;else st++}
 console.log('ventaja de asiento (pesos idénticos, '+M+' partidas): asiento0',s0,'asiento1',s1,'tablas',st);
 console.log('partidas',tot,'victorias IA aprendida/base (asientos alternados)',wins,'tablas',ties,'rondas medias',(rounds/tot).toFixed(2),'ms',Date.now()-t0);
 console.log('VIOLACIONES por regla:');for(const [k,v] of Object.entries(V))console.log(' ',k,v.n,'|',RULE[k.split(':')[0]]||'',v.ej||'');
 if(!Object.keys(V).length)console.log('  ninguna');
 fs.writeFileSync(__dirname+'/specops_audit_report.json',JSON.stringify({V,RULE,wins,ties,tot,seat:{s0,s1,st}},null,1));
}
