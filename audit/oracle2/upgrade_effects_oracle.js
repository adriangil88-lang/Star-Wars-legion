// Oráculo de mejoras (upgrades) con efecto propio: expectativas escritas a mano desde el TEXTO de la carta (D.upgrades[].txt), nunca desde el código del motor.
// Cada caso se prueba por mutación. Los límites sin verificar van en UNVERIFIED (dentro del oráculo). LIST=1 muestra los pendientes.
const J=require('path').resolve(__dirname,'../../js');const fs=require('fs');
const D=JSON.parse(fs.readFileSync(J+'/../data/data.json'));
const E=require(J+'/testprio.js')(require(J+'/state.js')),At=require(J+'/attack.js');
const ui=(n,t)=>D.units.findIndex(u=>u.name===n&&(t===undefined||u.title===t)&&!u.dup_of&&u.img);const upi=n=>{let i=D.upgrades.findIndex(x=>x.name===n&&!x.retired);if(i<0){i=D.upgrades.findIndex(x=>x.name===n);if(i>=0)D.upgrades[i].retired=false} /* cartas retiradas por la Errata 12.2026 (oráculo 27): se prueba su efecto histórico */return i};
const so=D.commands.find(c=>c.name==='Standing Orders').i;
const viol=[];const V=(c,m)=>viol.push('«'+c+'»: '+m);let cases=0;
// Partida: unidad 0 del jugador 0 con la mejora; objetivos del jugador 1 colocados a la distancia pedida (centro a centro en pulgadas, y=10)
function mk(fac,holder,up,foes,opts){opts=opts||{};const S=E.newGame(D,[{faction:fac,units:[{id:ui(holder),upgrades:[upi(up)]}].concat((opts.allies||[]).map(f=>({id:ui(f[0])}))),hand:[so]},{faction:'Rebel',units:foes.map(f=>({id:ui(f[0])})),hand:[so]}],3,{});
 for(const i of Object.keys(S.units))S.units[i].deployed=true;const h=S.players[0].units[0];S.units[h].minis.forEach((m,k)=>{m.x=10+k*1.3;m.y=10;m.ang=0});
 const fo=S.players[1].units;foes.forEach((f,i)=>S.units[fo[i]].minis.forEach((m,k)=>{const a=(f[2]||0)*Math.PI/180;m.x=10+f[1]*Math.cos(a)+k*1.3;m.y=10+f[1]*Math.sin(a);m.ang=0}));
 (opts.allies||[]).forEach((f,i)=>S.units[S.players[0].units[i+1]].minis.forEach((m,k)=>{const a=(f[2]||0)*Math.PI/180;m.x=10+f[1]*Math.cos(a)+k*1.3;m.y=10+f[1]*Math.sin(a);m.ang=0}));
 S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid:h,actions:2,done:[],moved:false,nMoves:0};S.pend=[];S.players[0].played=null;S.players[1].played=null;return [S,h,fo]}
const act=(S,h,up)=>E.apply(D,S,{t:'ucard',p:0,uid:h,name:up});
const pick=(R,ids)=>{const pd=R.state.pend&&R.state.pend[0];if(!pd)return R;return E.apply(D,R.state,{t:'decide',p:pd.p,uids:ids})};
const settle=R=>{let T=R;for(let k=0;k<6&&T.state&&T.state.pend&&T.state.pend.length&&T.state.pend[0].eff==='woundPick';k++)T=E.apply(D,T.state,{t:'decide',p:T.state.pend[0].p,choice:T.state.pend[0].opts[0]});return T};
const lost=(S,i)=>At.woundsOn(S.units[i]);
const tok=(S,i,k)=>(S.units[i].tokens[k]||0);

// ====== LOTE 1: Force Reflexes, Targeting Relay, Sliced Comms, Force Choke, Jedi Mind Trick ======
// Force Reflexes: [agotar][acción gratuita] esta unidad gana 1 ficha de Dodge
{cases++;const [S,h]=mk('Rebel','Luke Skywalker','Force Reflexes',[['Stormtroopers',60]]);const d0=tok(S,h,'dodge'),a0=S.cur.actions;const R=act(S,h,'Force Reflexes');
 if(R.error)V('Force Reflexes','no se puede usar: '+R.error);else{const T=R.state;if(tok(T,h,'dodge')!==d0+1)V('Force Reflexes','gana 1 Dodge ('+d0+' → '+tok(T,h,'dodge')+')');if(T.cur.actions!==a0)V('Force Reflexes','es acción gratuita (no gasta acciones)');if(At.upReady(D,T.units[h],'Force Reflexes'))V('Force Reflexes','queda agotada');
  const R2=act(T,h,'Force Reflexes');if(!R2.error)V('Force Reflexes','agotada: no se puede usar otra vez')}}
// Targeting Relay: cada unidad enemiga a Range 4 y en LOS gana 1 Observation
{cases++;const [S,h,fo]=mk('Separatist','Super Tactical Command Droid','Targeting Relay',[['Stormtroopers',20,0],['Stormtroopers',27,40],['Stormtroopers',70,0]]);const R=act(S,h,'Targeting Relay');
 if(R.error)V('Targeting Relay','no se puede usar: '+R.error);else{const T=R.state;if(tok(T,fo[0],'observation')!==1)V('Targeting Relay','enemigo a Range 4 y LOS gana 1 Observation');if(tok(T,fo[1],'observation')!==0)V('Targeting Relay','enemigo a distancia intermedia (>Range 4) no gana');if(tok(T,fo[2],'observation')!==0)V('Targeting Relay','enemigo lejano no gana');if(At.upReady(D,T.units[h],'Targeting Relay'))V('Targeting Relay','queda agotada')}}

// Sliced Comms: elige una unidad enemiga a Range 2 y en LOS; gana 2 Suppression; si tiene Orden boca arriba, esa Orden vuelve a la reserva de Órdenes del rival (barajada)
{cases++;const [S,h,fo]=mk('Separatist','Super Tactical Command Droid','Sliced Comms',[['Rebel Troopers',12.5,0],['Rebel Troopers',20,60],['Rebel Troopers',60,0]]);S.units[fo[0]].order={rank:'Corps',faceup:true};const pool0=S.players[1].pool.length;const R=act(S,h,'Sliced Comms');
 if(R.error)V('Sliced Comms','no se puede usar: '+R.error);else{const pd=R.state.pend&&R.state.pend[0];if(!pd)V('Sliced Comms','pide elegir enemigo');else{if(!pd.cand.includes(fo[0]))V('Sliced Comms','enemigo a Range 2 y LOS es candidato');if(pd.cand.includes(fo[1]))V('Sliced Comms','enemigo a distancia intermedia (>Range 2) no es candidato');if(pd.cand.includes(fo[2]))V('Sliced Comms','enemigo lejano no es candidato');
  const T=pick(R,[fo[0]]).state;if(!T)V('Sliced Comms','sin estado');else{if(tok(T,fo[0],'suppression')<2)V('Sliced Comms','gana 2 Suppression ('+tok(T,fo[0],'suppression')+')');if(T.units[fo[0]].order)V('Sliced Comms','su Orden boca arriba vuelve a la reserva');if(T.players[1].pool.length!==pool0+1)V('Sliced Comms','la Orden se baraja en la reserva ('+pool0+' → '+T.players[1].pool.length+')');if(At.upReady(D,T.units[h],'Sliced Comms'))V('Sliced Comms','queda agotada')}}}}
// Force Choke (Dark Side): enemigo Trooper no Commander ni Operative a Range 1: 1 Herida
{cases++;const [S,h,fo]=mk('Empire','Darth Vader','Force Choke',[['Rebel Troopers',7,0],['Rebel Officer',7,70],['Luke Skywalker',7,140],['T-47 Airspeeder',7,210],['Rebel Troopers',11,280]]);const R=act(S,h,'Force Choke');
 if(R.error)V('Force Choke','no se puede usar: '+R.error);else{const pd=R.state.pend&&R.state.pend[0];if(!pd)V('Force Choke','pide elegir enemigo');else{const c=pd.cand;if(!c.includes(fo[0]))V('Force Choke','Trooper a Range 1 es candidato');if(c.includes(fo[1]))V('Force Choke','Commander no es candidato');if(c.includes(fo[2]))V('Force Choke','Operative no es candidato');if(c.includes(fo[3]))V('Force Choke','Vehículo no es candidato (solo Trooper)');if(c.includes(fo[4]))V('Force Choke','Trooper a distancia intermedia (>Range 1) no es candidato');
  const w0=lost(S,fo[0]);const T=settle(pick(R,[fo[0]])).state;if(lost(T,fo[0])!==w0+1)V('Force Choke','sufre 1 Herida ('+w0+' → '+lost(T,fo[0])+')');if(At.upReady(D,T.units[h],'Force Choke'))V('Force Choke','queda agotada')}}}
// Jedi Mind Trick (Light Side): enemigo Trooper no Commander ni Operative a Range 2: 2 Suppression
{cases++;const [S,h,fo]=mk('Rebel','Luke Skywalker','Jedi Mind Trick',[['Stormtroopers',12.5,0],['Imperial Officer',12.5,70],['Darth Vader',12.5,140],['Stormtroopers',18,210]]);const R=act(S,h,'Jedi Mind Trick');
 if(R.error)V('Jedi Mind Trick','no se puede usar: '+R.error);else{const pd=R.state.pend&&R.state.pend[0];if(!pd)V('Jedi Mind Trick','pide elegir enemigo');else{const c=pd.cand;if(!c.includes(fo[0]))V('Jedi Mind Trick','Trooper a Range 2 es candidato');if(c.includes(fo[1]))V('Jedi Mind Trick','Commander no es candidato');if(c.includes(fo[2]))V('Jedi Mind Trick','Commander/Operative no es candidato');if(c.includes(fo[3]))V('Jedi Mind Trick','Trooper a distancia intermedia (>Range 2) no es candidato');
  const T=pick(R,[fo[0]]).state;if(tok(T,fo[0],'suppression')<2)V('Jedi Mind Trick','gana 2 Suppression ('+tok(T,fo[0],'suppression')+')');if(At.upReady(D,T.units[h],'Jedi Mind Trick'))V('Jedi Mind Trick','queda agotada')}}}

// ====== LOTE 2: Force Guidance, Force Push, Governor Pryce, Shriv Suurgav, Clone Commander Fox ======
// Force Guidance: [agotar][acción gratuita] elige hasta 2 unidades aliadas a Range 2; cada una gana 1 Surge
{cases++;const [S,h,fo]=mk('Rebel','Luke Skywalker','Force Guidance',[['Stormtroopers',60]],{allies:[['Rebel Troopers',12.5,0],['Rebel Troopers',12.5,60],['Rebel Troopers',12.5,120],['Rebel Troopers',20,200]]});const al=S.players[0].units.slice(1);const R=act(S,h,'Force Guidance');
 if(R.error)V('Force Guidance','no se puede usar: '+R.error);else{const pd=R.state.pend&&R.state.pend[0];if(!pd)V('Force Guidance','pide elegir aliados');else{if(pd.max!==2)V('Force Guidance','hasta 2 unidades (max='+pd.max+')');if(!al.slice(0,3).every(i=>pd.cand.includes(i)))V('Force Guidance','aliados a Range 2 son candidatos');if(pd.cand.includes(al[3]))V('Force Guidance','aliado a distancia intermedia (>Range 2) no es candidato');if(pd.cand.includes(fo[0]))V('Force Guidance','los enemigos no son candidatos');
  const T=pick(R,[al[0],al[1]]).state;if(tok(T,al[0],'surge')!==1||tok(T,al[1],'surge')!==1)V('Force Guidance','cada unidad elegida gana 1 Surge');if(tok(T,al[2],'surge')!==0)V('Force Guidance','la no elegida no gana Surge');if(At.upReady(D,T.units[h],'Force Guidance'))V('Force Guidance','queda agotada')}}}
// Force Push: elige una unidad enemiga Trooper a Range 1; hace un Move de Velocidad 1 aunque esté Engaged; lo resuelves tú
{cases++;const [S,h,fo]=mk('Rebel','Luke Skywalker','Force Push',[['Stormtroopers',7,0],['T-47 Airspeeder',7,90],['Stormtroopers',11,180]]);const R=act(S,h,'Force Push');
 if(R.error)V('Force Push','no se puede usar: '+R.error);else{const pd=R.state.pend&&R.state.pend[0];if(!pd)V('Force Push','pide elegir enemigo');else{if(!pd.cand.includes(fo[0]))V('Force Push','Trooper enemigo a Range 1 es candidato');if(pd.cand.includes(fo[1]))V('Force Push','un Vehículo no es candidato');if(pd.cand.includes(fo[2]))V('Force Push','Trooper a distancia intermedia (>Range 1) no es candidato');
  const T=pick(R,[fo[0]]).state;const mv=T.pend&&T.pend[0];if(!mv)V('Force Push','se ofrece el Move de Velocidad 1');else{if(mv.p!==0)V('Force Push','el Move lo resuelve el jugador de la mejora (p=0), no el dueño de la unidad ('+mv.p+')');if(mv.uid!==fo[0])V('Force Push','mueve a la unidad elegida');if(!mv.data||mv.data.speed!==1)V('Force Push','Velocidad 1')}}}}
// Governor Pryce: [acción gratuita] unidad Trooper aliada a Range 2: 1 Aim y 1 Suppression
{cases++;const [S,h,fo]=mk('Empire','Imperial Officer','Governor Pryce',[['Rebel Troopers',60]],{allies:[['Stormtroopers',12.5,0],['Stormtroopers',20,90],['AT-ST',12.5,180]]});const al=S.players[0].units.slice(1);const R=act(S,h,'Governor Pryce');const a0=S.cur.actions;
 if(R.error)V('Governor Pryce','no se puede usar: '+R.error);else{const pd=R.state.pend&&R.state.pend[0];if(!pd)V('Governor Pryce','pide elegir aliado');else{if(!pd.cand.includes(al[0]))V('Governor Pryce','Trooper aliado a Range 2 es candidato');if(pd.cand.includes(al[1]))V('Governor Pryce','Trooper a distancia intermedia (>Range 2) no es candidato');if(pd.cand.includes(al[2]))V('Governor Pryce','un Vehículo no es candidato');
  const T=pick(R,[al[0]]).state;if(tok(T,al[0],'aim')!==1)V('Governor Pryce','gana 1 Aim');if(tok(T,al[0],'suppression')!==1)V('Governor Pryce','gana 1 Suppression');if(T.cur.actions!==a0)V('Governor Pryce','acción gratuita: no gasta acciones');const R2=act(T,h,'Governor Pryce');if(!R2.error)V('Governor Pryce','no agota la carta: puede repetirse en la misma Activación (no debería, acción una vez por Activación)')}}}
// Shriv Suurgav: [acción gratuita] Trooper aliado a Range 2: 1 Dodge y puede ganar 1 Suppression
{cases++;const [S,h]=mk('Rebel','Rebel Officer','Shriv Suurgav',[['Stormtroopers',60]],{allies:[['Rebel Troopers',12.5,0],['Rebel Troopers',20,90]]});const al=S.players[0].units.slice(1);const R=act(S,h,'Shriv Suurgav');
 if(R.error)V('Shriv Suurgav','no se puede usar: '+R.error);else{const pd=R.state.pend&&R.state.pend[0];if(!pd)V('Shriv Suurgav','pide elegir aliado');else{if(!pd.cand.includes(al[0]))V('Shriv Suurgav','Trooper aliado a Range 2 es candidato');if(pd.cand.includes(al[1]))V('Shriv Suurgav','Trooper a distancia intermedia (>Range 2) no es candidato');
  const T=pick(R,[al[0]]).state;if(tok(T,al[0],'dodge')!==1)V('Shriv Suurgav','gana 1 Dodge');const q=T.pend&&T.pend[0];if(!q||!q.opts.includes('supp'))V('Shriv Suurgav','«puede ganar 1 Suppression»: se ofrece como opción');else{const T2=E.apply(D,T,{t:'decide',p:q.p,choice:'skip'}).state;if(tok(T2,al[0],'suppression')!==0)V('Shriv Suurgav','rechazar la opción no da Suppression');const T3=E.apply(D,T,{t:'decide',p:q.p,choice:'supp'}).state;if(tok(T3,al[0],'suppression')!==1)V('Shriv Suurgav','aceptar da 1 Suppression')}}}}
// Clone Commander Fox: [acción gratuita] Trooper aliado a Range 2: 1 Surge y puede quitar 1 Suppression
{cases++;const [S,h]=mk('Republic','LAAT/LE Patrol Transport','Clone Commander Fox',[['Stormtroopers',60]],{allies:[['Clone Trooper Infantry',12.5,0],['Clone Trooper Infantry',20,90]]});const al=S.players[0].units.slice(1);S.units[al[0]].tokens.suppression=1;const R=act(S,h,'Clone Commander Fox');
 if(R.error)V('Clone Commander Fox','no se puede usar: '+R.error);else{const pd=R.state.pend&&R.state.pend[0];if(!pd)V('Clone Commander Fox','pide elegir aliado');else{if(!pd.cand.includes(al[0]))V('Clone Commander Fox','Trooper aliado a Range 2 es candidato');if(pd.cand.includes(al[1]))V('Clone Commander Fox','Trooper a distancia intermedia (>Range 2) no es candidato');
  const T=pick(R,[al[0]]).state;if(tok(T,al[0],'surge')!==1)V('Clone Commander Fox','gana 1 Surge');const q=T.pend&&T.pend[0];if(!q||!q.opts.includes('unsupp'))V('Clone Commander Fox','«puede quitar 1 Suppression»: se ofrece si tiene');else{const T2=E.apply(D,T,{t:'decide',p:q.p,choice:'unsupp'}).state;if(tok(T2,al[0],'suppression')!==0)V('Clone Commander Fox','quitar 1 Suppression')}}}}

// ====== LOTE 3: Electro Grappling Line, Whipcord Launcher, Agent Kallus, Hunter ======
// Electro Grappling Line (Sabine Wren): [agotar][acción de carta] enemigo Trooper a Range 1 y LOS: 2 Immobilize y 2 Suppression
{cases++;const [S,h,fo]=mk('Rebel','Sabine Wren','Electro Grappling Line',[['Stormtroopers',7,0],['AT-ST',7,90],['Stormtroopers',11,180]]);const a0=S.cur.actions;const R=act(S,h,'Electro Grappling Line');
 if(R.error)V('Electro Grappling Line','no se puede usar: '+R.error);else{const pd=R.state.pend&&R.state.pend[0];if(!pd)V('Electro Grappling Line','pide elegir enemigo');else{if(!pd.cand.includes(fo[0]))V('Electro Grappling Line','Trooper a Range 1 es candidato');if(pd.cand.includes(fo[1]))V('Electro Grappling Line','un Vehículo no es candidato');if(pd.cand.includes(fo[2]))V('Electro Grappling Line','Trooper a distancia intermedia (>Range 1) no es candidato');
  const T=pick(R,[fo[0]]).state;if(tok(T,fo[0],'immobilize')!==2)V('Electro Grappling Line','gana 2 Immobilize ('+tok(T,fo[0],'immobilize')+')');if(tok(T,fo[0],'suppression')!==2)V('Electro Grappling Line','gana 2 Suppression ('+tok(T,fo[0],'suppression')+')');if(T.cur.actions!==a0-1)V('Electro Grappling Line','acción de carta: gasta 1 acción ('+a0+' → '+T.cur.actions+')');if(At.upReady(D,T.units[h],'Electro Grappling Line'))V('Electro Grappling Line','queda agotada')}}}
// Whipcord Launcher: [acción gratuita] enemigo (cualquier unidad) a Range 1 y LOS, y gasta (expend) la carta: 2 Immobilize y 2 Suppression
{cases++;const [S,h,fo]=mk('Mercenary','Din Djarin','Whipcord Launcher',[['Stormtroopers',7,0],['AT-ST',7,90],['Stormtroopers',11,180]]);const a0=S.cur.actions;const R=act(S,h,'Whipcord Launcher');
 if(R.error)V('Whipcord Launcher','no se puede usar: '+R.error);else{const pd=R.state.pend&&R.state.pend[0];if(!pd)V('Whipcord Launcher','pide elegir enemigo');else{if(!pd.cand.includes(fo[0]))V('Whipcord Launcher','Trooper a Range 1 es candidato');if(!pd.cand.includes(fo[1]))V('Whipcord Launcher','«unidad enemiga»: un Vehículo también es candidato');if(pd.cand.includes(fo[2]))V('Whipcord Launcher','enemigo a distancia intermedia (>Range 1) no es candidato');
  const T=pick(R,[fo[0]]).state;if(tok(T,fo[0],'immobilize')!==2||tok(T,fo[0],'suppression')!==2)V('Whipcord Launcher','2 Immobilize y 2 Suppression ('+tok(T,fo[0],'immobilize')+','+tok(T,fo[0],'suppression')+')');if(T.cur.actions!==a0)V('Whipcord Launcher','acción gratuita: no gasta acciones');if(At.upReady(D,T.units[h],'Whipcord Launcher'))V('Whipcord Launcher','se gasta (expend) la carta');if((T.units[h].upx||{})['Whipcord Launcher']!=='X')V('Whipcord Launcher','«expend»: queda gastada (X), no solo agotada ('+JSON.stringify(T.units[h].upx)+')');const R2=act(T,h,'Whipcord Launcher');if(!R2.error)V('Whipcord Launcher','gastada: no se puede usar otra vez')}}}
// Agent Kallus: [agotar][acción gratuita] elige una unidad enemiga Engaged con esta unidad: 2 Immobilize
{cases++;const [S,h,fo]=mk('Empire','Stormtroopers','Agent Kallus',[['Rebel Troopers',1,90],['Rebel Troopers',14,0]]);const R=act(S,h,'Agent Kallus');
 if(R.error)V('Agent Kallus','no se puede usar con un enemigo Engaged: '+R.error);else{const pd=R.state.pend&&R.state.pend[0];if(!pd)V('Agent Kallus','pide elegir enemigo');else{if(!pd.cand.includes(fo[0]))V('Agent Kallus','enemigo Engaged es candidato');if(pd.cand.includes(fo[1]))V('Agent Kallus','enemigo no Engaged no es candidato');
  const T=pick(R,[fo[0]]).state;if(tok(T,fo[0],'immobilize')!==2)V('Agent Kallus','gana 2 Immobilize ('+tok(T,fo[0],'immobilize')+')');if(At.upReady(D,T.units[h],'Agent Kallus'))V('Agent Kallus','queda agotada')}}
 const [S2,h2]=mk('Empire','Stormtroopers','Agent Kallus',[['Rebel Troopers',1.6,90]]);cases++;if(!act(S2,h2,'Agent Kallus').error)V('Agent Kallus','sin enemigo Engaged no se puede usar')}
// Hunter (The Bad Batch): [acción gratuita] elige un enemigo Trooper a Range 1 y LOS (ni Commander ni Operative); tira 1 dado negro: hit/crit → 1 Herida
{cases++;const bb=D.units.findIndex(u=>u.name==='The Bad Batch'&&u.faction==='REBEL'&&!u.dup_of);const S=E.newGame(D,[{faction:'Rebel',units:[{id:bb,upgrades:[upi('Hunter')]}],hand:[so]},{faction:'Empire',units:['Stormtroopers','Imperial Officer','Darth Vader','Stormtroopers'].map(n=>({id:ui(n)})),hand:[so]}],3,{});for(const i of Object.keys(S.units))S.units[i].deployed=true;const h=S.players[0].units[0];S.units[h].minis.forEach((m,k)=>{m.x=10+k*1.3;m.y=10;m.ang=0});const fo=S.players[1].units;[[7,0],[7,70],[7,140],[11,210]].forEach(([d,a],i)=>S.units[fo[i]].minis.forEach((m,k)=>{const r=a*Math.PI/180;m.x=10+d*Math.cos(r)+k*1.3;m.y=10+d*Math.sin(r);m.ang=0}));S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid:h,actions:2,done:[],moved:false,nMoves:0};S.pend=[];const a0=S.cur.actions;const R=act(S,h,'Hunter');
 if(R.error)V('Hunter','no se puede usar: '+R.error);else{const pd=R.state.pend&&R.state.pend[0];if(!pd)V('Hunter','pide elegir enemigo');else{if(!pd.cand.includes(fo[0]))V('Hunter','Trooper a Range 1 es candidato');if(pd.cand.includes(fo[1])||pd.cand.includes(fo[2]))V('Hunter','Commander/Operative no son candidatos');if(pd.cand.includes(fo[3]))V('Hunter','Trooper a distancia intermedia (>Range 1) no es candidato');const T=settle(pick(R,[fo[0]])).state;if(T.cur.actions!==a0)V('Hunter','acción gratuita: no gasta acciones')}}}

// ====== LOTE 4: Offensive Push, Plo Koon, Ascension Cables, Call to Arms, Lok Durd, Overclock, Limiter Override ======
const kws=(S,i)=>At.ukw(D,S.units[i]).map(k=>k.toLowerCase());
// efectos sobre sí mismo ([agotar][acción gratuita])
for(const [fac,hold,up,kw,extra] of [['Empire','Stormtroopers','Offensive Push','tactical 1'],['Republic','Saber-Class Tank','Plo Koon','agile 2'],['Rebel','Rebel Troopers','Ascension Cables','scale'],['Rebel','Ewok Slingers','Call to Arms','charge']]){cases++;
 const [S,h]=mk(fac,hold,up,[['Stormtroopers',60]]);const a0=S.cur.actions,had=kws(S,h).includes(kw),s0=tok(S,h,'suppression');const R=act(S,h,up);
 if(R.error)V(up,'no se puede usar: '+R.error);else{const T=R.state;if(had)V(up,'caso mal planteado: ya tenía '+kw);if(!kws(T,h).includes(kw))V(up,'gana '+kw+' ('+kws(T,h).join(',')+')');if(T.cur.actions!==a0)V(up,'acción gratuita: no gasta acciones');if(At.upReady(D,T.units[h],up))V(up,'queda agotada');if(!act(T,h,up).error)V(up,'agotada: no se puede repetir');
  if(up==='Call to Arms'){if(tok(T,h,'suppression')!==s0+1)V(up,'gana 1 Suppression ('+s0+' → '+tok(T,h,'suppression')+')');if(!(T.units[h].kwRound||[]).includes('Charge'))V(up,'Charge hasta el final de la Ronda (kwRound)')}else if(up==='Offensive Push'||up==='Plo Koon'||up==='Ascension Cables'){if(tok(T,h,'suppression')!==s0)V(up,'no gana Suppression');if(!(T.units[h].kwAct||[]).length)V(up,'hasta el final de su Activación (kwAct)')}}}
// Lok Durd (AAT): pierde AI: Attack; [agotar][acción gratuita] sus armas ganan Suppressive hasta el final de su Activación
{cases++;const [S,h]=mk('Separatist','AAT Battle Tank','Lok Durd',[['Rebel Troopers',60]]);const aiBase=At.ukw(D,S.units[h]).some(k=>/^AI: Attack$/i.test(k));const R=act(S,h,'Lok Durd');
 if(R.error)V('Lok Durd','no se puede usar: '+R.error);else{const T=R.state;if(!(T.cur.wkw||[]).includes('Suppressive'))V('Lok Durd','las armas ganan Suppressive esta Activación ('+JSON.stringify(T.cur.wkw)+')');if(At.upReady(D,T.units[h],'Lok Durd'))V('Lok Durd','queda agotada');if(At.ukw(D,T.units[h]).some(k=>/^AI: Attack$/i.test(k)))V('Lok Durd','pierde AI: Attack (aún lo tiene)');if(!aiBase&&false)V('Lok Durd','x')}}
// Overclock (Super Tactical Command Droid): otra unidad aliada con AI a Range 2: Move de Velocidad 2 y luego 1 Immobilize
{cases++;const [S,h]=mk('Separatist','Super Tactical Command Droid','Overclock',[['Rebel Troopers',60]],{allies:[['B1 Battle Droids',12.5,0],['B1 Battle Droids',20,90],['Stormtroopers',12.5,180]]});const al=S.players[0].units.slice(1);const R=act(S,h,'Overclock');
 if(R.error)V('Overclock','no se puede usar: '+R.error);else{const pd=R.state.pend&&R.state.pend[0];if(!pd)V('Overclock','pide elegir aliado');else{if(!pd.cand.includes(al[0]))V('Overclock','aliado con AI a Range 2 es candidato');if(pd.cand.includes(al[1]))V('Overclock','aliado con AI a distancia intermedia (>Range 2) no es candidato');if(pd.cand.includes(h))V('Overclock','«otra unidad»: no puede elegirse a sí misma');
  const T=pick(R,[al[0]]).state;const mv=T.pend&&T.pend[0];if(!mv)V('Overclock','se ofrece el Move de Velocidad 2');else{if(!mv.data||mv.data.speed!==2)V('Overclock','Velocidad 2');if(mv.uid!==al[0])V('Overclock','mueve a la unidad elegida')}}}
 {cases++;const [S2,h2]=mk('Separatist','Super Tactical Command Droid','Overclock',[['Rebel Troopers',60]],{allies:[['Stormtroopers',12.5,180]]});if(!act(S2,h2,'Overclock').error)V('Overclock','sin aliado con AI a Range 2 no se puede usar')}}
// Limiter Override: otra unidad aliada con AI a Range 2: elige 1 efecto (quitar Suppression/Immobilize, ganar Aim o Dodge, o preparar mejora)
{cases++;const [S,h]=mk('Separatist','Super Tactical Command Droid','Limiter Override',[['Rebel Troopers',60]],{allies:[['B1 Battle Droids',12.5,0],['B1 Battle Droids',20,90],['Stormtroopers',12.5,180]]});const al=S.players[0].units.slice(1);S.units[al[0]].tokens.suppression=3;S.units[al[0]].tokens.immobilize=1;const R=act(S,h,'Limiter Override');
 if(R.error)V('Limiter Override','no se puede usar: '+R.error);else{const pd=R.state.pend&&R.state.pend[0];if(!pd)V('Limiter Override','pide elegir aliado');else{if(!pd.cand.includes(al[0]))V('Limiter Override','aliado con AI a Range 2 es candidato');if(pd.cand.includes(al[1]))V('Limiter Override','aliado con AI a distancia intermedia no es candidato');if(pd.cand.includes(al[2]))V('Limiter Override','aliado sin AI no es candidato');
  const T=pick(R,[al[0]]).state;const q=T.pend&&T.pend[0];if(!q)V('Limiter Override','ofrece elegir efecto');else{const o=q.opts;if(!o.includes('supp')||!o.includes('immob')||!o.includes('aim')||!o.includes('dodge'))V('Limiter Override','opciones: quitar Supresión, quitar Inmovilización, Aim, Dodge ('+o.join(',')+')');
   let A=E.apply(D,T,{t:'decide',p:q.p,choice:'supp'}).state;{const qn=A.pend&&A.pend.find(x=>x.eff==='limN');if(!qn)V('Limiter Override','«hasta 3»: el jugador elige cuántas fichas quita (popup limN)');else A=E.apply(D,A,{t:'decide',p:qn.p,choice:'3'}).state}if(tok(A,al[0],'suppression')!==0)V('Limiter Override','quita hasta 3 Supresión ('+tok(A,al[0],'suppression')+')');const B=E.apply(D,T,{t:'decide',p:q.p,choice:'immob'}).state;if(tok(B,al[0],'immobilize')!==0)V('Limiter Override','quita 1 Inmovilización');const C=E.apply(D,T,{t:'decide',p:q.p,choice:'aim'}).state;if(tok(C,al[0],'aim')!==1)V('Limiter Override','gana 1 Aim');const Dd=E.apply(D,T,{t:'decide',p:q.p,choice:'dodge'}).state;if(tok(Dd,al[0],'dodge')!==1)V('Limiter Override','gana 1 Dodge')}}}}

// ====== LOTE 5: Clone/Stormtrooper/Rebel Trooper Specialist, Ki-Adi-Mundi, Pirate Captain, Onward to Victory, Herbal Medicine, Rebel Marksman, Stormtrooper Marksman ======
// Specialists: [agotar][acción gratuita] gana 1 ficha entre las opciones de la carta
for(const [fac,hold,up,opts] of [['Republic','Clone Trooper Infantry','Clone Specialist',['aim','dodge','surge']],['Empire','Stormtroopers','Stormtrooper Specialist',['aim','surge']],['Rebel','Rebel Troopers','Rebel Trooper Specialist',['dodge','surge']]]){cases++;
 const [S,h]=mk(fac,hold,up,[['Stormtroopers',60]]);const a0=S.cur.actions;const R=act(S,h,up);
 if(R.error)V(up,'no se puede usar: '+R.error);else{const q=R.state.pend&&R.state.pend[0];if(!q)V(up,'ofrece elegir ficha');else{if(q.opts.slice().sort().join()!==opts.slice().sort().join())V(up,'opciones exactas: '+opts.join(', ')+' (hay '+q.opts.join(', ')+')');
  for(const o of opts){const T=E.apply(D,R.state,{t:'decide',p:q.p,choice:o}).state;if(!T){V(up,'elegir '+o+' no es válido');continue}const base=tok(S,h,o);if(tok(T,h,o)!==base+1)V(up,'elegir '+o+' da 1 ficha de '+o+' ('+base+' → '+tok(T,h,o)+')');const otros=['aim','dodge','surge'].filter(k=>k!==o).reduce((a,k)=>a+tok(T,h,k)-tok(S,h,k),0);if(otros!==0)V(up,'solo 1 ficha en total ('+o+')')}
  if(R.state.cur.actions!==a0)V(up,'acción gratuita: no gasta acciones');if(At.upReady(D,R.state.units[h],up))V(up,'queda agotada')}}}
// Ki-Adi-Mundi: [agotar][acción gratuita] otra unidad aliada a Range 1: ambas pueden quitar hasta 1 Suppression; por cada ficha quitada, esta unidad gana 1 Surge
{cases++;const [S,h]=mk('Republic','Clone Trooper Infantry','Ki-Adi-Mundi',[['Stormtroopers',60]],{allies:[['Clone Trooper Marksmen',7,0],['Clone Trooper Marksmen',11,90]]});const al=S.players[0].units.slice(1);S.units[h].tokens.suppression=2;S.units[al[0]].tokens.suppression=2;const R=act(S,h,'Ki-Adi-Mundi');
 if(R.error)V('Ki-Adi-Mundi','no se puede usar: '+R.error);else{const pd=R.state.pend&&R.state.pend[0];if(!pd)V('Ki-Adi-Mundi','pide elegir aliado');else{if(!pd.cand.includes(al[0]))V('Ki-Adi-Mundi','aliado a Range 1 es candidato');if(pd.cand.includes(al[1]))V('Ki-Adi-Mundi','aliado a distancia intermedia (>Range 1) no es candidato');
  let T=pick(R,[al[0]]).state;{const qk=T.pend&&T.pend.find(x=>x.eff==='kiN');if(!qk)V('Ki-Adi-Mundi','«may»: el jugador elige qué unidades quitan (popup kiN)');else T=E.apply(D,T,{t:'decide',p:qk.p,choice:'both'}).state}if(tok(T,h,'suppression')!==1)V('Ki-Adi-Mundi','esta unidad quita hasta 1 Suppression (2 → '+tok(T,h,'suppression')+')');if(tok(T,al[0],'suppression')!==1)V('Ki-Adi-Mundi','la unidad elegida quita hasta 1 Suppression');if(tok(T,h,'surge')!==2)V('Ki-Adi-Mundi','1 Surge por cada ficha quitada (2) ('+tok(T,h,'surge')+')');if(At.upReady(D,T.units[h],'Ki-Adi-Mundi'))V('Ki-Adi-Mundi','queda agotada')}}
 {cases++;const [S2,h2]=mk('Republic','Clone Trooper Infantry','Ki-Adi-Mundi',[['Stormtroopers',60]],{allies:[['Clone Trooper Marksmen',7,0]]});const a2=S2.players[0].units[1];const T2=pick(act(S2,h2,'Ki-Adi-Mundi'),[a2]).state;if(tok(T2,h2,'surge')!==0)V('Ki-Adi-Mundi','sin Suppression que quitar no gana Surge ('+tok(T2,h2,'surge')+')')}}
// Pirate Captain (WLO-5): [acción gratuita] 1 unidad Pyke Syndicate a Range 1: quita 1 Suppression o gana 1 Dodge
{cases++;const [S,h]=mk('Rebel','WLO-5 Speeder Tank','Pirate Captain',[['Stormtroopers',60]],{allies:[['Pyke Syndicate Foot Soldiers',7,0],['Pyke Syndicate Foot Soldiers',11,90],['Rebel Troopers',7,180]]});const al=S.players[0].units.slice(1);S.units[al[0]].tokens.suppression=1;const R=act(S,h,'Pirate Captain');
 if(R.error)V('Pirate Captain','no se puede usar: '+R.error);else{const pd=R.state.pend&&R.state.pend[0];if(!pd)V('Pirate Captain','pide elegir aliado');else{if(!pd.cand.includes(al[0]))V('Pirate Captain','Pyke Syndicate a Range 1 es candidato');if(pd.cand.includes(al[1]))V('Pirate Captain','Pyke a distancia intermedia (>Range 1) no es candidato');if(pd.cand.includes(al[2]))V('Pirate Captain','solo unidades Pyke Syndicate (no Rebel Troopers)');
  const T=pick(R,[al[0]]).state;const q=T.pend&&T.pend[0];if(!q)V('Pirate Captain','ofrece quitar Suppression o ganar Dodge');else{const A=E.apply(D,T,{t:'decide',p:q.p,choice:'unsupp'}).state;if(tok(A,al[0],'suppression')!==0)V('Pirate Captain','quita 1 Suppression');if(tok(A,al[0],'dodge')!==0)V('Pirate Captain','«o»: quitar Suppression no da Dodge');const B=E.apply(D,T,{t:'decide',p:q.p,choice:'dodge'}).state;if(tok(B,al[0],'dodge')!==1)V('Pirate Captain','gana 1 Dodge');if(tok(B,al[0],'suppression')!==1)V('Pirate Captain','«o»: ganar Dodge no quita Suppression')}}}}
// Onward to Victory / Herbal Medicine (Logray): [agotar][acción gratuita] unidad aliada Ewok Trooper a Range 1 y LOS: quita 1 Herida o restaura 1 miniatura derrotada
for(const up of ['Herbal Medicine']){cases++;const [S,h]=mk('Rebel','Logray',up,[['Stormtroopers',60]],{allies:[['Ewok Slingers',5,0],['Ewok Slingers',10,90],['Rebel Troopers',5,180]]});const al=S.players[0].units.slice(1);S.units[al[0]].minis[0].dead=true;const R=act(S,h,up);
 if(R.error)V(up,'no se puede usar: '+R.error);else{const pd=R.state.pend&&R.state.pend[0];if(!pd)V(up,'pide elegir aliado');else{if(!pd.cand.includes(al[0]))V(up,'Ewok a Range 1 y LOS es candidato');if(pd.cand.includes(al[1]))V(up,'Ewok a distancia intermedia (>Range 1) no es candidato');if(pd.cand.includes(al[2]))V(up,'solo Ewok Trooper (no Rebel Troopers)');
  const T=pick(R,[al[0]]).state;const q=T.pend&&T.pend[0];const T2R=q?(q.eff==='restPlace'?E.apply(D,T,{t:"decide",p:q.p,x:q.data.cand[0],y:q.data.cand[1]}):E.apply(D,T,{t:"decide",p:q.p,choice:"restore"})):{state:T};const T2=T2R.state||T;if(T2.units[al[0]].minis.some(m=>m.dead))V(up,'restaura 1 miniatura derrotada');if(At.upReady(D,T2.units[h],up))V(up,'queda agotada')}}}
// Rebel Marksman / Stormtrooper Marksman: [acción de carta] si no está Engaged, elige un Trooper enemigo no Engaged en LOS (dado aleatorio)
for(const [fac,hold,up] of [['Rebel','Rebel Sleeper Cell','Rebel Marksman'],['Empire','Stormtrooper Riot Squad','Stormtrooper Marksman']]){cases++;const [S,h,fo]=mk(fac,hold,up,[['Rebel Troopers',40,0],['AT-RT',40,90]].map(f=>fac==='Rebel'?[f[0]==='Rebel Troopers'?'Stormtroopers':'AT-ST',f[1],f[2]]:f));const R=act(S,h,up);
 if(R.error)V(up,'no se puede usar: '+R.error);else{const pd=R.state.pend&&R.state.pend[0];if(!pd)V(up,'pide elegir enemigo');else{if(!pd.cand.includes(fo[0]))V(up,'Trooper enemigo en LOS (cualquier distancia) es candidato');if(pd.cand.includes(fo[1]))V(up,'un Vehículo no es candidato')}}
 cases++;const [S2,h2]=mk(fac,hold,up,[[fac==='Rebel'?'Stormtroopers':'Rebel Troopers',1,90],[fac==='Rebel'?'Stormtroopers':'Rebel Troopers',40,0]]);if(!act(S2,h2,up).error)V(up,'Engaged: no puede usarse');}

// ====== LOTE 6: Caught in a Web, Wedge Antilles, Hatred ======
// Caught in a Web (Admiral Trench): [acción de carta x1] hasta 2 unidades enemigas a Range 5 y LOS: 1 Ploy cada una; puede hacer la acción 2 veces por Activación
{cases++;const [S,h,fo]=mk('Separatist','Admiral Trench','Caught in a Web',[['Stormtroopers',30,0],['Stormtroopers',30,60],['Stormtroopers',30,120],['Stormtroopers',45,200]]);const a0=S.cur.actions;const R=act(S,h,'Caught in a Web');
 if(R.error)V('Caught in a Web','no se puede usar: '+R.error);else{const pd=R.state.pend&&R.state.pend[0];if(!pd)V('Caught in a Web','pide elegir enemigos');else{if(pd.max!==2)V('Caught in a Web','hasta 2 unidades (max='+pd.max+')');if(!fo.slice(0,3).every(i=>pd.cand.includes(i)))V('Caught in a Web','enemigos a Range 5 y LOS son candidatos');if(pd.cand.includes(fo[3]))V('Caught in a Web','enemigo a distancia intermedia (>Range 5) no es candidato');
  const T=pick(R,[fo[0],fo[1]]).state;if(tok(T,fo[0],'ploy')!==1||tok(T,fo[1],'ploy')!==1)V('Caught in a Web','cada unidad elegida gana 1 Ploy');if(tok(T,fo[2],'ploy')!==0)V('Caught in a Web','la no elegida no gana Ploy');if(T.cur.actions!==a0-1)V('Caught in a Web','acción de carta x1: gasta 1 acción ('+a0+' → '+T.cur.actions+')');
  const R2=act(T,h,'Caught in a Web');if(R2.error)V('Caught in a Web','puede hacer la acción 2 veces por Activación: '+R2.error);else{const T2=pick(R2,[fo[2]]).state;const R3=act(T2,h,'Caught in a Web');if(!R3.error)V('Caught in a Web','una tercera vez en la misma Activación no es posible')}}}}
// Wedge Antilles: [agotar][acción gratuita] esta unidad hace un Pivot (giro de 45° o 90° a cualquier lado)
{cases++;const [S,h]=mk('Rebel','T-47 Airspeeder','Wedge Antilles',[['Stormtroopers',60]]);const a0=S.cur.actions;const ang0=S.units[h].minis.find(m=>!m.dead).ang||0;const R=act(S,h,'Wedge Antilles');
 if(R.error)V('Wedge Antilles','no se puede usar: '+R.error);else{const q=R.state.pend&&R.state.pend[0];if(!q)V('Wedge Antilles','ofrece elegir el giro');else{const o=q.opts;for(const k of ['pv-90','pv-45','pv45','pv90'])if(!o.includes(k))V('Wedge Antilles','opción de giro '+k);const dA=c=>{const T=E.apply(D,R.state,{t:'decide',p:q.p,choice:c}).state;const a=T.units[h].minis.find(m=>!m.dead).ang||0;return Math.round((a-ang0)*180/Math.PI*10)/10};
  const d45=dA('pv45'),dm45=dA('pv-45'),d90=dA('pv90'),dm90=dA('pv-90');if(Math.abs(d45)!==45||Math.abs(dm45)!==45||d45!==-dm45)V('Wedge Antilles','giro de 45° a cada lado ('+d45+', '+dm45+')');if(Math.abs(d90)!==90||d90!==-dm90)V('Wedge Antilles','giro de 90° a cada lado ('+d90+', '+dm90+')');if(R.state.cur.actions!==a0)V('Wedge Antilles','acción gratuita: no gasta acciones');if(At.upReady(D,R.state.units[h],'Wedge Antilles'))V('Wedge Antilles','queda agotada')}}}
// Hatred (Dark Side): [acción gratuita] esta unidad puede sufrir hasta 3 Heridas
{cases++;const [S,h]=mk('Empire','Darth Vader','Hatred',[['Rebel Troopers',60]]);const a0=S.cur.actions;const R=act(S,h,'Hatred');
 if(R.error)V('Hatred','no se puede usar: '+R.error);else{const q=R.state.pend&&R.state.pend[0];if(!q)V('Hatred','ofrece elegir cuántas Heridas');else{for(const k of ['w1','w2','w3','skip'])if(!q.opts.includes(k))V('Hatred','opción '+k);if(q.opts.length!==4)V('Hatred','«hasta 3 Heridas»: solo 0,1,2,3 ('+q.opts.join(',')+')');
  for(const [c,n] of [['w1',1],['w2',2],['w3',3]]){const T=settle(E.apply(D,R.state,{t:'decide',p:q.p,choice:c}));const t=T.state;if(!t)V('Hatred','elegir '+c);else if(lost(t,h)!==lost(S,h)+n&&(t.units[h].tokens.wound||0)!==n)V('Hatred','sufre '+n+' Herida(s) ('+lost(S,h)+' → '+lost(t,h)+')')}
  const T0=E.apply(D,R.state,{t:'decide',p:q.p,choice:'skip'}).state;if(lost(T0,h)!==lost(S,h))V('Hatred','«puede»: ninguna Herida si no quiere');if(R.state.cur.actions!==a0)V('Hatred','acción gratuita: no gasta acciones');if(!At.upReady(D,R.state.units[h],'Hatred'))V('Hatred','[acción gratuita] sin [agotar]: no queda agotada')}}}

// ====== LOTE 7: Clone Medic, FX-9 Medical Droid, 2-1B Medical Droid, EV-Series Medical Droid, PK-Series Worker Droid (Treat/Repair X: Capacity N) ======
// Treat 1: Capacity N [acción gratuita]: Trooper aliado no Droid a Range 1 y LOS con Herida/Veneno/miniatura derrotada; hasta N usos por partida. Repair 1: Droid Trooper o Vehículo aliado.
const capAct=(S,h,nm)=>E.apply(D,S,{t:'ucard',p:0,uid:h,name:nm});
for(const [fac,hold,up,kind,cap,al] of [['Republic','Clone Trooper Infantry','Clone Medic','Treat',1,['Clone Trooper Marksmen','B1 Battle Droids']],['Empire','Stormtroopers','FX-9 Medical Droid','Treat',2,['Stormtroopers','B1 Battle Droids']],['Rebel','Rebel Troopers','2-1B Medical Droid','Treat',2,['Rebel Troopers','B1 Battle Droids']],['Separatist','B1 Battle Droids','EV-Series Medical Droid','Treat',2,['Stormtroopers','B1 Battle Droids']],['Separatist','B1 Battle Droids','PK-Series Worker Droid','Repair',2,['B1 Battle Droids','Rebel Troopers']],['Empire','Stormtroopers','R4 Astromech','Repair',2,['B1 Battle Droids','Rebel Troopers']],['Rebel','Rebel Troopers','Astromech Droid','Repair',2,['B1 Battle Droids','Stormtroopers']],['Republic','Clone Trooper Infantry','Clone Engineer','Repair',1,['B1 Battle Droids','Stormtroopers']],['Empire','Imperial Special Forces','Del Meeko','Repair',1,['B1 Battle Droids','Stormtroopers']]]){cases++;
 const [S,h]=mk(fac,hold,up,[['Stormtroopers',60]],{allies:[[al[0],5,0],[al[0],10,90],[al[1],5,180],[al[0],5,270]]});const a=S.players[0].units.slice(1);
 const heal=(i)=>S.units[i].minis[0].dead=true;[a[0],a[1],a[2]].forEach(heal);const nm=kind+' '+(up==='Del Meeko'?2:1)+' ('+up+')';const a0=S.cur.actions;const R=capAct(S,h,nm);
 if(R.error)V(up,'no se puede usar '+nm+': '+R.error);else{const pd=R.state.pend&&R.state.pend[0];if(!pd)V(up,'pide elegir unidad');else{const ok1=a[0],bad=a[2];
  if(!pd.cand.includes(ok1))V(up,'unidad aliada a Range 1 con miniatura derrotada es candidata');if(pd.cand.includes(bad))V(up,kind==='Treat'?'un Droid no es candidato de Treat':'un Trooper no Droid no es candidato de Repair');if(pd.cand.includes(a[3]))V(up,'unidad sin nada que curar no es candidata');if(pd.cand.includes(kind==='Treat'?a[1]:a[1])&&kind==='Treat')V(up,'unidad a distancia intermedia (>Range 1) no es candidata');
  if(R.state.cur.actions!==a0)V(up,'acción gratuita: no gasta acciones')}}
 // capacidad: tras N usos no se ofrece más
 {let T=S,n=0;for(let k=0;k<cap+1;k++){const r=capAct(T,h,nm);if(r.error)break;n++;let q=r;for(let j=0;j<4&&q.state&&q.state.pend&&q.state.pend.length;j++){const pd=q.state.pend[0];q=pd.k==='place'?E.apply(D,q.state,{t:'decide',p:pd.p,x:pd.data.cand[0],y:pd.data.cand[1]}):pd.cand?E.apply(D,q.state,{t:'decide',p:pd.p,uids:[pd.cand[0]]}):E.apply(D,q.state,{t:'decide',p:pd.p,choice:(pd.opts||[])[(pd.opts||[]).includes('restore')?(pd.opts||[]).indexOf('restore'):0]})}T=q.state||T;if(T.cur)T.cur.done=[];[a[0],a[1],a[2],a[3]].forEach(i=>{if(T.units[i]&&!T.units[i].minis.some(m=>m.dead))T.units[i].minis[T.units[i].minis.length-1].dead=true})}
  if(n!==cap)V(up,'Capacity '+cap+': exactamente '+cap+' uso(s) por partida ('+n+')')}}

// ====== LOTE 8: Burst Of Speed, Force Agility, Force Enhanced Defense (al inicio de la Activación de esta unidad) ======
const startAct=(S,h)=>{S.phase='activation';S.sub='choose';S.turn=0;S.cur=null;S.pend=[];S.lastPass=[false,false];S.passed=[false,false];S.units[h].order={rank:'Corps',faceup:true};S.units[h].activated=false;return E.apply(D,S,{t:'activate',p:0,uid:h})};
const upStartPend=R=>R.state&&(R.state.pend||[]).find(p=>p.eff==='upStart'&&p.data.up);
// Burst Of Speed: al inicio de su Activación puedes gastar (expend) esta carta: Velocidad máxima 3 hasta el final de la Ronda; en la Fase Final gana 1 Immobilize
{cases++;const [S,h]=mk('Rebel','Rebel Troopers','Burst Of Speed',[['Stormtroopers',60]]);const R=startAct(S,h);
 if(R.error)V('Burst Of Speed','no se puede activar: '+R.error);else{const q=upStartPend(R);if(!q||q.data.up!=='Burst Of Speed')V('Burst Of Speed','ofrece gastar la carta al inicio de la Activación');else{const T=E.apply(D,R.state,{t:'decide',p:q.p,choice:'use'}).state;if(T.units[h].speedRound!==3)V('Burst Of Speed','Velocidad máxima 3 hasta el final de la Ronda ('+T.units[h].speedRound+')');if((T.units[h].upx||{})['Burst Of Speed']!=='X')V('Burst Of Speed','«expend»: queda gastada (X) ('+JSON.stringify(T.units[h].upx)+')');if(!T.units[h].burst)V('Burst Of Speed','marca para ganar 1 Immobilize en la Fase Final');
  const T0=E.apply(D,R.state,{t:'decide',p:q.p,choice:'skip'}).state;if(T0.units[h].speedRound===3||At.upReady(D,T0.units[h],'Burst Of Speed')===false)V('Burst Of Speed','«puedes»: si no la usa no pasa nada y sigue lista')}}}
// Force Agility: al inicio de su Activación puedes gastar esta carta: gana Disengage esta Ronda
{cases++;const [S,h]=mk('Rebel','Rebel Troopers','Force Agility',[['Stormtroopers',60]]);const R=startAct(S,h);
 if(R.error)V('Force Agility','no se puede activar: '+R.error);else{const q=upStartPend(R);if(!q||q.data.up!=='Force Agility')V('Force Agility','ofrece gastar la carta al inicio de la Activación');else{const T=E.apply(D,R.state,{t:'decide',p:q.p,choice:'use'}).state;if(!At.ukw(D,T.units[h]).some(k=>/^Disengage$/i.test(k)))V('Force Agility','gana Disengage');if(!(T.units[h].kwRound||[]).includes('Disengage'))V('Force Agility','hasta el final de la Ronda (kwRound)');if((T.units[h].upx||{})['Force Agility']!=='X')V('Force Agility','«expend»: queda gastada')}}}
// Force Enhanced Defense: Shielded 1; al inicio de su Activación puede voltear hasta 1 de sus fichas de Escudo inactivas
{cases++;const [S,h]=mk('Rebel','Rebel Troopers','Force Enhanced Defense',[['Stormtroopers',60]]);if(!At.ukw(D,S.units[h]).some(k=>/^Shielded 1$/i.test(k)))V('Force Enhanced Defense','gana Shielded 1');S.units[h].sh=0;const R=startAct(S,h);
 if(R.error)V('Force Enhanced Defense','no se puede activar: '+R.error);else{const q=upStartPend(R);if(!q||q.data.up!=='Force Enhanced Defense')V('Force Enhanced Defense','ofrece voltear 1 Escudo inactivo');else{const T=E.apply(D,R.state,{t:'decide',p:q.p,choice:'use'}).state;if(T.units[h].sh!==1)V('Force Enhanced Defense','voltea 1 ficha de Escudo (0 → '+T.units[h].sh+')');const T0=E.apply(D,R.state,{t:'decide',p:q.p,choice:'skip'}).state;if(T0.units[h].sh!==0)V('Force Enhanced Defense','«puede»: si no quiere no voltea')}}}

// ====== LOTE 9: Command and Control Uplink (Fase de Mando) ======
// Tras revelar las cartas de mando y antes de determinar la Prioridad, puedes gastar la carta: tu carta revelada cuenta 1 pip menos hasta el final de la Ronda
{cases++;const two=D.commands.filter(c=>c.pip===2&&!E.parseOrders(c.units).named.length&&!E.cardNeed(D,c)&&c.i!==so).slice(0,2);
 const mkU=(sel)=>{let S=E.newGame(D,[{faction:'Empire',units:[{id:ui('Darth Vader')},{id:ui('Imperial Officer'),upgrades:[upi('Command and Control Uplink')]}],hand:[two[0].i,so]},{faction:'Rebel',units:[{id:ui('Luke Skywalker')}],hand:[two[1].i,so]}],5,{});
  const R1=E.apply(D,S,{t:'selectCard',p:1,card:two[1].i});S=R1.state;if(sel){const mid=S.pend&&S.pend.length;if(mid)V('Command and Control Uplink','no se ofrece antes de revelar las cartas')}
  return E.apply(D,S,{t:'selectCard',p:0,card:two[0].i})};
 const R=mkU(true);if(R.error)V('Command and Control Uplink','selectCard: '+R.error);else{let S=R.state;const pd=S.pend&&S.pend[0];
  if(!pd||pd.eff!=='uplink'||pd.p!==0)V('Command and Control Uplink','se ofrece al revelar, antes de la Prioridad, al dueño de la carta');else{
   const off=pd.opts.slice().sort().join();if(off!=='skip,use')V('Command and Control Uplink','«puedes»: opciones usar/omitir ('+off+')');
   const T=E.apply(D,S,{t:'decide',p:0,choice:'use'}).state;const up=Object.values(T.units).find(u=>u.upgrades&&u.upgrades.includes&&0);
   const hold=T.players[0].units[1];if(At.upReady(D,T.units[hold],'Command and Control Uplink'))V('Command and Control Uplink','«expend»: la carta queda gastada');if((T.units[hold].upx||{})['Command and Control Uplink']!=='X')V('Command and Control Uplink','«expend»: queda gastada (X), no solo agotada ('+JSON.stringify(T.units[hold].upx)+')');
   if(T.priority!==0)V('Command and Control Uplink','2 pips −1 = 1 contra 2: gana la Prioridad el jugador 0 ('+T.priority+')');
   const U=E.apply(D,S,{t:'decide',p:0,choice:'skip'}).state;const h2=U.players[0].units[1];if(!At.upReady(D,U.units[h2],'Command and Control Uplink'))V('Command and Control Uplink','si no se usa, la carta sigue lista');if(U.pipAdj&&U.pipAdj[0])V('Command and Control Uplink','si no se usa, los pips no cambian')}}}

// ====== LOTE 10: Helping Hand (Move de un Trooper aliado a Range 1) ======
// Cuando otro Trooper aliado a Range 1 vaya a hacer un Move, puedes agotar la carta: hace un Jump 1 [acción de carta] y gana 1 Dodge. Al final de la Activación de ESTA unidad, se prepara.
{cases++;const AI_=require(J+'/ai.js');const [S,h]=mk('Rebel','Luke Skywalker','Helping Hand',[['Stormtroopers',60,0]],{allies:[['Rebel Commandos',6.5,0],['Rebel Commandos',10.5,90],['T-47 Airspeeder',6.5,180]]});
 const al=S.players[0].units.slice(1);const tryHH=(id,hid)=>{const T=JSON.parse(JSON.stringify(S));T.cur={uid:id,actions:2,done:[],moved:false,nMoves:0};const m=T.units[id].minis[0];const a=AI_.moveTo(D,T,0,id,m.x,m.y+3,{});if(!a)return null;a.helpHand=hid;a.jump=true;return [T,E.apply(D,T,a)]};
 const ok1=tryHH(al[0],h);if(!ok1)V('Helping Hand','no se pudo preparar el Move de prueba');else{const [T0,R]=ok1;if(R.error)V('Helping Hand','Trooper aliado a Range 1: debe poder usarla ('+R.error+')');else{const T=R.state;
   if(At.upReady(D,T.units[h],'Helping Hand'))V('Helping Hand','«exhaust»: la carta queda agotada');if((T.units[h].upx||{})['Helping Hand']!=='x')V('Helping Hand','se agota (x), no se gasta (X)');
   if(tok(T,al[0],'dodge')!==tok(S,al[0],'dodge')+1)V('Helping Hand','la unidad gana 1 Dodge ('+tok(S,al[0],'dodge')+' → '+tok(T,al[0],'dodge')+')');if((T.units[al[0]].kwAdd||[]).includes('Jump 1'))V('Helping Hand','el Jump 1 no persiste tras el Move')}}
 const far=tryHH(al[1],h);if(far&&!far[1].error)V('Helping Hand','un Trooper fuera de Range 1 no puede usarla');
 const veh=tryHH(al[2],h);if(veh&&!veh[1].error)V('Helping Hand','solo un Trooper (no un vehículo) puede usarla');
 const self=tryHH(h,h);if(self&&!self[1].error)V('Helping Hand','«otro» Trooper: la unidad con la carta no puede usarla sobre sí misma');
 if(ok1&&!ok1[1].error){const r2=(()=>{const U=JSON.parse(JSON.stringify(S));U.units[h].upx={'Helping Hand':'x'};U.cur={uid:al[0],actions:2,done:[],moved:false,nMoves:0};const m=U.units[al[0]].minis[0];const a=AI_.moveTo(D,U,0,al[0],m.x,m.y+3,{});if(!a)return null;a.helpHand=h;a.jump=true;return E.apply(D,U,a)})();if(!r2)V('Helping Hand','caso de control sin Move');else if(!r2.error||!/Helping Hand/.test(r2.error))V('Helping Hand','agotada: no puede usarse otra vez ('+(r2.error||'sin error')+')')}}

// ====== LOTE 11: Force Lift ======
// [acción gratuita] Elige una barricada a Range 1 y muévela a Range 1 de su posición actual (altura 1). Agota.
{cases++;const [S,h]=mk('Rebel','Luke Skywalker','Force Lift',[['Stormtroopers',60,0]]);
 const bar=(id,x,y)=>({id,poly:[[x-1.5,y-.5],[x+1.5,y-.5],[x+1.5,y+.5],[x-1.5,y+.5]],h:1,type:'scatter',cover:'heavy',barricade:true,cx:x,cy:y,ang:0,owner:0});
 S.terrain=[bar('b1',10,13)];const a0=S.cur.actions;const R=act(S,h,'Force Lift');
 if(R.error)V('Force Lift','barricada a Range 1: debe poder usarse ('+R.error+')');else{const pd=R.state.pend&&R.state.pend[0];
  if(R.state.cur.actions!==a0)V('Force Lift','[free action]: no gasta acciones');
  if(!pd||pd.p!==0)V('Force Lift','pide colocar la barricada al jugador de la mejora');
  else{const bad=E.apply(D,R.state,{t:'decide',p:0,x:10,y:19.5,ang:0});if(!bad.error)V('Force Lift','mover a más de Range 1 (6.5") de su posición actual se rechaza');
   const bad2=E.apply(D,R.state,{t:'decide',p:0,x:10,y:19.2,ang:0});if(!bad2.error)V('Force Lift','Range 1 es 6" desde la posición actual (6.2" se rechaza)');
   const good=E.apply(D,R.state,{t:'decide',p:0,x:10,y:18.5,ang:0.3});if(good.error)V('Force Lift','mover a 5.5" es válido ('+good.error+')');else{const t=good.state.terrain.find(q=>q.id==='b1');
    if(!t||Math.abs(t.cx-10)>1e-6||Math.abs(t.cy-18.5)>1e-6)V('Force Lift','la barricada queda en la nueva posición');if(t&&t.h!==1)V('Force Lift','sigue siendo altura 1');
    if(good.state.terrain.length!==1)V('Force Lift','se mueve la barricada, no se crea otra');
    if(At.upReady(D,good.state.units[h],'Force Lift'))V('Force Lift','«exhaust»: queda agotada');
    const again=E.apply(D,good.state,{t:'ucard',p:0,uid:h,name:'Force Lift'});if(!again.error)V('Force Lift','agotada: no se repite')}}}
 // barricada fuera de Range 1: no hay acción
 const [S2,h2]=mk('Rebel','Luke Skywalker','Force Lift',[['Stormtroopers',60,0]]);S2.terrain=[bar('b2',10,19)];const R2=act(S2,h2,'Force Lift');if(!R2.error)V('Force Lift','barricada a más de Range 1 (≈7.5" de hueco): no hay acción');
 // dos barricadas, una a Range 1 y otra lejos: solo mueve la cercana
 const [S3,h3]=mk('Rebel','Luke Skywalker','Force Lift',[['Stormtroopers',60,0]]);S3.terrain=[bar('lejos',10,25),bar('cerca',10,13)];const R3=act(S3,h3,'Force Lift');
 if(R3.error)V('Force Lift','con 2 barricadas, la cercana basta ('+R3.error+')');else{const pd=R3.state.pend&&R3.state.pend[0];if(!pd||(pd.data&&pd.data.bar!=='cerca'))V('Force Lift','solo la barricada a Range 1 es candidata')}}

// ====== LOTE 12: Insatiable Curiosity ======
// [acción gratuita] Esta unidad puede gastar la carta: elige una unidad enemiga Trooper en contacto de peana con el líder de esta unidad. Si tiene 1+ mejoras Heavy Weapon o Personnel, descarta 1 de ellas. Después esta unidad sufre 1 Herida.
{cases++;const [S,h,fo]=mk('Rebel','Ewok Slingers','Insatiable Curiosity',[['Rebel Troopers',1.0,270],['Rebel Troopers',3.5,90],['Rebel Troopers',1.0,0],['AT-RT',1.0,180]]);
 const hv=upi('Z-6 Trooper'),pe=upi('Rebel Trooper Squad');S.units[fo[0]].upgrades=[hv,pe];S.units[fo[1]].upgrades=[hv];S.units[fo[2]].upgrades=[];S.units[fo[3]].upgrades=[hv];
 const a0=S.cur.actions;const R=act(S,h,'Insatiable Curiosity');
 if(R.error)V('Insatiable Curiosity','no se puede usar: '+R.error);else{const pd=R.state.pend&&R.state.pend[0];if(R.state.cur.actions!==a0)V('Insatiable Curiosity','[free action]: no gasta acciones');
  if(!pd)V('Insatiable Curiosity','pide elegir enemigo');else{const c=pd.cand||pd.c||[];if(!c.includes(fo[0]))V('Insatiable Curiosity','Trooper enemigo en contacto de peana con mejora Heavy/Personnel es candidato');if(c.includes(fo[1]))V('Insatiable Curiosity','un Trooper fuera de contacto de peana no es candidato');if(c.includes(fo[3]))V('Insatiable Curiosity','solo unidades Trooper');
   const w0=lost(S,h);const T0=pick(R,[fo[0]]);const q=T0.state.pend&&T0.state.pend[0];
   if(!q)V('Insatiable Curiosity','pide elegir qué mejora se descarta');else{const nm=D.upgrades[hv].name,np=D.upgrades[pe].name;if(!(q.opts.includes(nm)&&q.opts.includes(np)))V('Insatiable Curiosity','pueden descartarse Heavy Weapon y Personnel ('+q.opts+')');if(q.opts.length!==2)V('Insatiable Curiosity','solo esas mejoras');
    const T=settle(E.apply(D,T0.state,{t:'decide',p:q.p,choice:nm})).state;const U=T.units[fo[0]];
    if((U.upx||{})[nm]!=='D')V('Insatiable Curiosity','descarta la mejora elegida');if((U.upx||{})[np]==='D')V('Insatiable Curiosity','descarta solo 1 mejora (no ambas)');
    if(lost(T,h)!==w0+1)V('Insatiable Curiosity','después esta unidad sufre 1 Herida ('+w0+' → '+lost(T,h)+')');if((T.units[h].upx||{})['Insatiable Curiosity']!=='X')V('Insatiable Curiosity','«expend»: queda gastada (X)')}}}}

// ====== LOTE 13: Force Drain (dados negros; el resultado se lee de los dados que sacó el motor) ======
// [agotar][acción gratuita] Elige una unidad enemiga Engaged: tira 3 dados de ataque negros; por cada impacto gana 1 Suppression. Después: si está Panicked gana 1 Poison y esta unidad quita 1 Herida; si está Suppressed y no Panicked, gana 1 Immobilize.
{let seen={hit:0,blank:0,panic:0,sup:0,sup1:0};const nseed=60;const fc={hit:0,crit:0,surge:0,blank:0};
 for(let sd=1;sd<=nseed;sd++)for(const s0 of [0,1,2]){cases+=0;const [S,h,fo]=mk('Empire','Darth Vader','Force Drain',[['Stormtroopers',1.0,270],['Stormtroopers',3.5,90]]);S.rng=sd*7919+s0;const hm=S.units[h].minis.find(m=>!m.dead);hm.wounds=2;S.units[fo[0]].tokens.suppression=s0;const a0=S.cur.actions;
  const R=act(S,h,'Force Drain');if(R.error){V('Force Drain','no se puede usar: '+R.error);break}
  let pd=R.state.pend&&R.state.pend[0];if(!pd){V('Force Drain','pide elegir enemigo');break}
  if(sd===1&&s0===0){if(!pd.cand.includes(fo[0]))V('Force Drain','enemigo Engaged es candidato');if(pd.cand.includes(fo[1]))V('Force Drain','enemigo no Engaged no es candidato');if(R.state.cur.actions!==a0)V('Force Drain','[free action]: no gasta acciones')}
  const T=pick(R,[fo[0]]);if(T.error){V('Force Drain','elegir objetivo: '+T.error);break}const St=T.state;const ev=(T.events||[]).find(e=>e.up==='Force Drain'&&/dados/.test(e.txt||''));
  if(!ev){V('Force Drain','el motor no informa de los dados');break}
  const faces=(ev.txt.match(/dados ([^:]*):/)||[,''])[1].split(',').map(x=>x.trim());if(faces.length!==3||faces.some(f=>!['hit','crit','surge','blank'].includes(f))){V('Force Drain','tira exactamente 3 dados negros ('+faces.join('|')+')');break}
  faces.forEach(f=>fc[f]++);const hits=faces.filter(f=>f==='hit').length,supp=s0+hits,pan=supp>=2,sp=supp>=1&&!pan; // Stormtroopers: Coraje 1
  if(tok(St,fo[0],'suppression')!==supp)V('Force Drain','Suppression = previa + impactos ('+s0+'+'+hits+' ≠ '+tok(St,fo[0],'suppression')+') dados '+faces);
  if(tok(St,fo[0],'poison')!==(pan?1:0))V('Force Drain','Poison solo si Panicked (supp '+supp+', poison '+tok(St,fo[0],'poison')+')');
  if(tok(St,fo[0],'immobilize')!==(sp?1:0))V('Force Drain','Immobilize solo si Suppressed y no Panicked (supp '+supp+', imm '+tok(St,fo[0],'immobilize')+')');
  const w1=St.units[h].minis.find(m=>!m.dead).wounds;if(w1!==2-(pan?1:0))V('Force Drain','esta unidad quita 1 Herida solo si el enemigo está Panicked ('+w1+')');
  if(At.upReady(D,St.units[h],'Force Drain'))V('Force Drain','«exhaust»: queda agotada');
  seen.hit+=hits>0?1:0;seen.blank+=hits===0?1:0;seen.panic+=pan?1:0;seen.sup1+=sp?1:0}
 {const n=fc.hit+fc.crit+fc.surge+fc.blank;const ex={hit:3/8,crit:1/8,surge:1/8,blank:3/8};for(const k in ex){const e=n*ex[k],sd_=Math.sqrt(n*ex[k]*(1-ex[k]));if(Math.abs(fc[k]-e)>5*sd_)V('Force Drain','dado negro: '+k+' debe salir '+ex[k]*8+'/8 de las veces ('+fc[k]+'/'+n+')')}}
 cases++;if(!(seen.panic>5&&seen.sup1>5&&seen.hit>5&&seen.blank>5))V('Force Drain','cobertura de la prueba insuficiente: '+JSON.stringify(seen))}

// ====== LOTE 14: Backworld Medic (A-A5 Speeder Truck; dados blancos de defensa) ======
// [acción gratuita] Elige una unidad Trooper aliada no Droid a Range 1 y en LOS: quita 1 Herida o Poison, o restaura 1 miniatura derrotada. Después tira 2 dados blancos de defensa: gana 1 Suppression por cada block y surge.
{let cov={bs:0,none:0};let first=true;
 for(let sd=1;sd<=50;sd++){const [S,h]=mk('Rebel','A-A5 Speeder Truck','Backworld Medic',[['Stormtroopers',60,0]],{allies:[['Rebel Commandos',6,0],['Rebel Commandos',10.5,90],['B1 Battle Droids',6,180],['AT-RT',6,270]]});S.rng=sd*104729;const al=S.players[0].units.slice(1);
  const U=S.units[al[0]];U.minis[0].wounds=1;U.tokens.poison=1;const a0=S.cur.actions;const R=act(S,h,'Backworld Medic');
  if(R.error){V('Backworld Medic','no se puede usar: '+R.error);break}const pd=R.state.pend&&R.state.pend[0];if(!pd){V('Backworld Medic','pide elegir aliado');break}
  if(first){first=false;if(!pd.cand.includes(al[0]))V('Backworld Medic','Trooper aliado no Droid a Range 1 y LOS es candidato');if(pd.cand.includes(al[1]))V('Backworld Medic','aliado fuera de Range 1 no es candidato');if(pd.cand.includes(al[2]))V('Backworld Medic','un Droid no es candidato');if(pd.cand.includes(al[3]))V('Backworld Medic','solo unidades Trooper');
   if(R.state.cur.actions!==a0)V('Backworld Medic','[free action]: no gasta acciones ('+a0+' → '+R.state.cur.actions+')')}
  let T=pick(R,[al[0]]);if(T.error){V('Backworld Medic','elegir aliado: '+T.error);break}
  let q=T.state.pend&&T.state.pend[0];const evPre=(T.events||[]).slice();while(q&&q.opts){T=E.apply(D,T.state,{t:'decide',p:q.p,choice:q.opts.includes('heal')?'heal':q.opts[0]});evPre.push(...(T.events||[]));q=T.state&&T.state.pend&&T.state.pend[0]} /* los dados se tiran al elegir objetivo y los popups de reparto (capPk) vienen después */T={state:T.state,events:evPre};
  const ev=(T.events||[]).find(e=>e.up==='Backworld Medic'&&/dados/.test(e.txt||''));if(!ev){V('Backworld Medic','el motor no informa de los dados');break}
  const faces=(ev.txt.match(/dados ([^:]*):/)||[,''])[1].split(',').map(x=>x.trim());if(faces.length!==2||faces.some(f=>!['block','surge','blank'].includes(f))){V('Backworld Medic','tira exactamente 2 dados blancos de defensa ('+faces.join('|')+')');break}
  const n=faces.filter(f=>f==='block'||f==='surge').length;const St=T.state;
  if(tok(St,al[0],'suppression')!==n)V('Backworld Medic','1 Suppression por cada block y surge ('+n+' ≠ '+tok(St,al[0],'suppression')+') '+faces);
  if(St.units[al[0]].minis[0].wounds+tok(St,al[0],'poison')!==1)V('Backworld Medic','quita exactamente 1 Herida o Poison (heridas '+St.units[al[0]].minis[0].wounds+', poison '+tok(St,al[0],'poison')+')');
  cov[n>0?'bs':'none']++;(cov.f=cov.f||{})[faces.join()]=1}
 cases++;if(!(cov.bs>5&&cov.none>5))V('Backworld Medic','cobertura de dados insuficiente '+JSON.stringify(cov));}

// ====== LOTE 15: Unstable Astromech (fin de Activación; dados negros) ======
// Al final de la Activación de esta unidad puedes gastar la carta: la unidad puede hacer un ataque o un Move. Después tira 3 dados negros de ataque: sufre 1 Herida por cada crit y hit.
{const fc={hit:0,crit:0,surge:0,blank:0};let cov={w0:0,w1p:0};let okAll=true;
 for(let sd=1;sd<=50&&okAll;sd++){const [S,h]=mk('Rebel','X-34 Landspeeder','Unstable Astromech',[['Stormtroopers',60,0]]);S.rng=sd*65537;
  const R=E.apply(D,S,{t:'endActivation',p:0});if(R.error){V('Unstable Astromech','fin de Activación: '+R.error);okAll=false;break}
  const pd=R.state.pend&&R.state.pend[0];if(!pd||pd.eff!=='upAstro'){V('Unstable Astromech','al final de la Activación ofrece gastar la carta');okAll=false;break}
  if(sd===1){if(!pd.opts.includes('skip'))V('Unstable Astromech','«puedes»: se puede omitir');if(!pd.opts.includes('move'))V('Unstable Astromech','puede hacer un Move');
   const Sk=E.apply(D,R.state,{t:'decide',p:pd.p,choice:'skip'});const hs=Sk.state.units[h];if(!At.upReady(D,hs,'Unstable Astromech'))V('Unstable Astromech','omitir: la carta sigue lista');if(lost(Sk.state,h)!==0)V('Unstable Astromech','omitir: no se tiran dados ni hay Heridas');
   if(Sk.state.pend&&Sk.state.pend.length)V('Unstable Astromech','omitir: no queda nada pendiente')}
  let T=E.apply(D,R.state,{t:'decide',p:pd.p,choice:'move'});if(T.error){V('Unstable Astromech','gastar y Move: '+T.error);okAll=false;break}
  if((T.state.units[h].upx||{})['Unstable Astromech']!=='X')V('Unstable Astromech','«expend»: queda gastada (X)');
  for(let k=0;k<3&&T.state.pend&&T.state.pend.length&&T.state.pend[0].k==='place';k++)T=E.apply(D,T.state,{t:'decide',p:T.state.pend[0].p,skip:true});
  const q=T.state.pend&&T.state.pend[0];if(!q||q.eff!=='upAstroRoll'){V('Unstable Astromech','después del efecto se tiran los dados');okAll=false;break}
  const w0=lost(T.state,h);const U=settle(E.apply(D,T.state,{t:'decide',p:q.p,choice:'ok'}));const ev=(U.events||[]).find(e=>e.up==='Unstable Astromech'&&/tira/.test(e.txt||''));
  if(!ev){V('Unstable Astromech','el motor no informa de los dados');okAll=false;break}
  const faces=(ev.txt.match(/tira ([^:]*):/)||[,''])[1].split(',').map(x=>x.trim());if(faces.length!==3||faces.some(f=>!(f in fc))){V('Unstable Astromech','tira exactamente 3 dados negros ('+faces.join('|')+')');okAll=false;break}
  faces.forEach(f=>fc[f]++);const n=faces.filter(f=>f==='hit'||f==='crit').length;const dw=lost(U.state,h)-w0;
  if(dw!==n)V('Unstable Astromech','1 Herida por cada crit y hit ('+n+' ≠ '+dw+') dados '+faces);cov[n?'w1p':'w0']++}
 {const n=fc.hit+fc.crit+fc.surge+fc.blank;const ex={hit:3/8,crit:1/8,surge:1/8,blank:3/8};for(const k in ex){const e=n*ex[k],sd_=Math.sqrt(n*ex[k]*(1-ex[k]));if(Math.abs(fc[k]-e)>5*sd_)V('Unstable Astromech','dado negro: '+k+' '+ex[k]*8+'/8 ('+fc[k]+'/'+n+')')}}
 cases++;if(!(cov.w0>3&&cov.w1p>3))V('Unstable Astromech','cobertura de dados insuficiente '+JSON.stringify(cov))}

// ====== LOTE 16: Improvised Orders (Fase de Activación, tras sacar una ficha de Orden) ======
// Tras sacar una ficha de tu reserva de Órdenes puedes agotar la carta: saca una segunda ficha y elige 1 de las 2 para usar; la otra vuelve (barajada) a la reserva.
{const mkO=(pool,sd)=>{const [S,h]=mk('Rebel','Rebel Troopers','Improvised Orders',[['Stormtroopers',60,0]],{allies:[['Rebel Commandos',20,0]]});S.sub='choose';S.turn=0;S.cur=null;S.lastPass=[false,false];S.passed=[false,false];S.players[0].pool=pool.slice();S.rng=sd*31337;return [S,h]};
 let seen={imp:0,same:0,diff:0};
 for(let sd=1;sd<=40;sd++){const [S,h]=mkO(['Corps','Corps','Special Forces'],sd);const R=E.apply(D,S,{t:'drawToken',p:0});if(R.error){V('Improvised Orders','sacar ficha: '+R.error);break}
  const pd=R.state.pend&&R.state.pend[0];if(!pd||pd.eff!=='impOrd'){V('Improvised Orders','tras sacar la ficha se ofrece agotar la carta');break}
  const r1=R.state.drawn,tot=R.state.players[0].pool.length+1;if(tot!==3)V('Improvised Orders','antes de usarla la reserva tiene 2 fichas restantes ('+tot+')');
  if(sd===1){if(pd.opts.slice().sort().join()!=='skip,use')V('Improvised Orders','«puedes»: usar u omitir');const Sk=E.apply(D,R.state,{t:'decide',p:0,choice:'skip'}).state;if(!At.upReady(D,Sk.units[h],'Improvised Orders'))V('Improvised Orders','omitir: la carta sigue lista');if(Sk.players[0].pool.length!==2||Sk.drawn!==r1)V('Improvised Orders','omitir: sigue la ficha sacada y la reserva intacta')}
  const U=E.apply(D,R.state,{t:'decide',p:0,choice:'use'});if(U.error){V('Improvised Orders','usar: '+U.error);break}seen.imp++;
  if((U.state.units[h].upx||{})['Improvised Orders']!=='x')V('Improvised Orders','«exhaust»: se agota (x), no se gasta');
  const q=U.state.pend&&U.state.pend[0];let F;
  if(q&&q.eff==='impPick'){seen.diff++;const [a,b]=q.opts;if(a!==r1&&b!==r1)V('Improvised Orders','las dos fichas son la sacada y la nueva');if(a===b)V('Improvised Orders','si salen fichas distintas se ofrece elegir');
   for(const pick_ of q.opts){const W=E.apply(D,U.state,{t:'decide',p:0,choice:pick_}).state;const rest=q.opts.find((x,i)=>i!==q.opts.indexOf(pick_));
    if(W.drawn!==pick_)V('Improvised Orders','se usa la ficha elegida ('+pick_+' ≠ '+W.drawn+')');if(W.players[0].pool.length!==2)V('Improvised Orders','la otra ficha vuelve a la reserva (2 fichas)');
    const cnt=x=>W.players[0].pool.filter(y=>y===x).length;if(cnt('Special Forces')+(W.drawn==='Special Forces'?1:0)!==1||cnt('Corps')+(W.drawn==='Corps'?1:0)!==2)V('Improvised Orders','las fichas se conservan (no se pierde ni crea ninguna)')}}
  else{seen.same++;if(U.state.players[0].pool.length!==2)V('Improvised Orders','si salen 2 fichas iguales vuelve una a la reserva')}}
 if(!(seen.diff>5&&seen.same>5))V('Improvised Orders','cobertura insuficiente '+JSON.stringify(seen));
 // reserva vacía tras la 1ª ficha: no hay segunda ficha que sacar
 {const [S]=mkO(['Corps'],1);const R=E.apply(D,S,{t:'drawToken',p:0});if(R.error)V('Improvised Orders','sacar ficha (reserva de 1): '+R.error);else if(R.state.pend&&R.state.pend[0]&&R.state.pend[0].eff==='impOrd')V('Improvised Orders','con la reserva vacía no se ofrece (no hay 2ª ficha)')}
 // agotada: no se ofrece de nuevo
 {const [S,h]=mkO(['Corps','Corps','Special Forces'],5);S.units[h].upx={'Improvised Orders':'x'};const R=E.apply(D,S,{t:'drawToken',p:0});if(!R.error&&R.state.pend&&R.state.pend[0]&&R.state.pend[0].eff==='impOrd')V('Improvised Orders','agotada: no se ofrece')}
 cases++}

// ====== LOTE 17: Tranquility (tras el Rally de otra unidad aliada a Range 2; dados blancos o rojos de defensa = Coraje) ======
// Agotar: tira tantos dados blancos de defensa como el Coraje de esta unidad; cada block y surge quita 1 Suppression a esta unidad y a la aliada. Puede gastarla en su lugar: dados rojos.
{const mkT=(sd,dist)=>{const [S,h]=mk('Rebel','Han Solo','Tranquility',[['Stormtroopers',60,0]],{allies:[['Rebel Troopers',dist,0],['Rebel Troopers',10.5,90]]});S.rng=sd*7727;const al=S.players[0].units.slice(1);S.units[al[0]].tokens.suppression=3;S.units[h].tokens.suppression=3;S.units[al[1]].tokens.suppression=3;return [S,h,al]};
 const fc={white:{block:0,surge:0,blank:0},red:{block:0,surge:0,blank:0}};let nW=0,nR=0,cov={ok0:0,ok2:0};let first=true;
 for(let sd=1;sd<=60;sd++)for(const mode of ['exhaust','expend']){const [S,h,al]=mkT(sd,10.5);const R=startAct(S,al[0]);if(R.error){V('Tranquility','activar aliado: '+R.error);break}
  const pd=(R.state.pend||[]).find(q=>q.eff==='tranq');if(!pd){V('Tranquility','tras el Rally de un aliado a Range 2 se ofrece');break}
  if(first){first=false;if(pd.data.uid!==h)V('Tranquility','la ofrece la unidad con la carta');if(pd.opts.slice().sort().join()!=='exhaust,expend,skip')V('Tranquility','opciones agotar/gastar/omitir ('+pd.opts+')');
   const Sk=E.apply(D,R.state,{t:'decide',p:0,choice:'skip'});if(!At.upReady(D,Sk.state.units[h],'Tranquility'))V('Tranquility','omitir: sigue lista');
   // la unidad con la carta no se la ofrece a sí misma; un aliado a más de Range 2 tampoco
   const [S2,h2,al2]=mkT(1,10.5);const R2=startAct(S2,h2);if((R2.state.pend||[]).some(q=>q.eff==='tranq'))V('Tranquility','«another allied unit»: no se ofrece cuando se activa la propia unidad');
   const [S3,h3,al3]=mkT(1,20);const R3=startAct(S3,al3[0]);if((R3.state.pend||[]).some(q=>q.eff==='tranq'))V('Tranquility','aliado a más de Range 2: no se ofrece')}
  const sH=R.state.units[h].tokens.suppression,sA=R.state.units[al[0]].tokens.suppression;
  const T=E.apply(D,R.state,{t:'decide',p:0,choice:mode});if(T.error){V('Tranquility','decidir: '+T.error);break}
  const ev=(T.events||[]).find(e=>e.up==='Tranquility'&&/dados/.test(e.txt||''));if(!ev){V('Tranquility','el motor no informa de los dados');break}
  const col=/rojos/.test(ev.txt)?'red':'white';if(col!==(mode==='expend'?'red':'white'))V('Tranquility','agotar = dados blancos, gastar = dados rojos ('+mode+' → '+col+')');
  const faces=((ev.txt.match(/\[([^\]]*)\]/)||[,''])[1]).split(',').map(x=>x.trim()).filter(Boolean);if(faces.length!==2)V('Tranquility','tira tantos dados como el Coraje de Han Solo (2) ('+faces.length+')');
  faces.forEach(f=>{if(fc[col][f]!==undefined)fc[col][f]++});if(col==='white')nW+=faces.length;else nR+=faces.length;
  const ok=faces.filter(f=>f==='block'||f==='surge').length;
  const eH=Math.max(0,sH-ok),eA=Math.max(0,sA-ok);const St=T.state;if(St.units[h].tokens.suppression!==eH)V('Tranquility','esta unidad quita 1 Suppression por éxito ('+sH+'−'+ok+'≠'+St.units[h].tokens.suppression+')');if(St.units[al[0]].tokens.suppression!==eA)V('Tranquility','la aliada quita 1 Suppression por éxito ('+sA+'−'+ok+'≠'+St.units[al[0]].tokens.suppression+')');
  const u=(St.units[h].upx||{})['Tranquility'];if(u!==(mode==='expend'?'X':'x'))V('Tranquility','«exhaust»→x / «expend»→X ('+mode+' → '+u+')');
  cov[ok?'ok2':'ok0']++}
 const chk=(col,n,ex)=>{for(const k in ex){const e=n*ex[k],sd_=Math.sqrt(n*ex[k]*(1-ex[k]));if(Math.abs(fc[col][k]-e)>5*sd_)V('Tranquility','dado '+col+': '+k+' ('+fc[col][k]+'/'+n+')')}};
 chk('white',nW,{block:1/6,surge:1/6,blank:4/6});chk('red',nR,{block:3/6,surge:1/6,blank:2/6});cases++;if(!(cov.ok0>3&&cov.ok2>3))V('Tranquility','cobertura insuficiente '+JSON.stringify(cov))}

// ====== LOTE 18: Extra Supplies (fin de Activación) ======
// Al final de la Activación de esta unidad puedes gastar la carta: prepara 1 de las mejoras NO de la Fuerza de esta unidad.
{const mkX=()=>{const [S,h]=mk('Rebel','Rebel Troopers','Extra Supplies',[['Stormtroopers',60,0]]);S.units[h].upgrades=(S.units[h].upgrades||[]).concat([upi('Improvised Orders'),upi('Force Reflexes'),upi('Insatiable Curiosity'),upi('Command and Control Uplink')]);S.units[h].upx={'Improvised Orders':'x','Force Reflexes':'x','Insatiable Curiosity':'X'};return [S,h]};
 const [S,h]=mkX();const R=E.apply(D,S,{t:'endActivation',p:0});if(R.error)V('Extra Supplies','fin de Activación: '+R.error);else{const pd=R.state.pend&&R.state.pend[0];
  if(!pd||pd.eff!=='upSupplies')V('Extra Supplies','al final de la Activación se ofrece gastar la carta');else{
   if(!pd.opts.includes('Improvised Orders'))V('Extra Supplies','una mejora no de la Fuerza agotada es candidata');if(pd.opts.includes('Force Reflexes'))V('Extra Supplies','una mejora de la Fuerza no es candidata');
   if(pd.opts.includes('Insatiable Curiosity'))V('Extra Supplies','una mejora ya gastada (boca abajo) no puede prepararse');if(pd.opts.includes('Command and Control Uplink'))V('Extra Supplies','una mejora ya preparada no es candidata');if(pd.opts.includes('Extra Supplies'))V('Extra Supplies','no se prepara a sí misma');
   if(!pd.opts.includes('skip'))V('Extra Supplies','«puedes»: se puede omitir');
   const Sk=E.apply(D,R.state,{t:'decide',p:0,choice:'skip'}).state;if((Sk.units[h].upx||{})['Improvised Orders']!=='x'||(Sk.units[h].upx||{})['Extra Supplies'])V('Extra Supplies','omitir: nada cambia y la carta sigue lista');
   const T=E.apply(D,R.state,{t:'decide',p:0,choice:'Improvised Orders'});if(T.error)V('Extra Supplies','elegir mejora: '+T.error);else{const ux=T.state.units[h].upx||{};
    if(ux['Improvised Orders'])V('Extra Supplies','la mejora elegida queda preparada ('+ux['Improvised Orders']+')');if(ux['Extra Supplies']!=='X')V('Extra Supplies','«expend»: la carta queda gastada (X)');if(ux['Force Reflexes']!=='x'||ux['Insatiable Curiosity']!=='X')V('Extra Supplies','solo prepara 1 mejora (las demás siguen igual)')}}}
 // sin mejora agotada no se ofrece
 {const [S2,h2]=mkX();S2.units[h2].upx={'Force Reflexes':'x'};const R2=E.apply(D,S2,{t:'endActivation',p:0});if(!R2.error&&R2.state.pend&&R2.state.pend[0]&&R2.state.pend[0].eff==='upSupplies')V('Extra Supplies','sin mejoras no de la Fuerza agotadas no se ofrece')}
 // al inicio de la Activación no se ofrece (solo al final)
 {const [S3,h3]=mkX();const R3=startAct(S3,h3);if((R3.state.pend||[]).some(q=>q.eff==='upSupplies'))V('Extra Supplies','solo al FINAL de la Activación')}
 cases++}

// ====== LOTE 19: Emergency Transponder (al inicio de la Activación con ficha de la reserva) ======
// Al inicio de su Activación, si se activó con una ficha de Orden de la reserva, puedes gastar la carta: gana 1 Aim, gana 1 Dodge o quita 1 Suppression.
{const mkE=(supp)=>{const [S,h]=mk('Rebel','Rebel Troopers','Emergency Transponder',[['Stormtroopers',60,0]]);S.phase='activation';S.sub='drawn';S.turn=0;S.cur=null;S.pend=[];S.lastPass=[false,false];S.passed=[false,false];S.drawn='Corps';S.units[h].order=null;S.units[h].activated=false;S.units[h].tokens.suppression=supp;return [S,h]};
 const go=(S,h)=>E.apply(D,S,{t:'activate',p:0,uid:h});
 {const [S,h]=mkE(0);const R=go(S,h);if(R.error)V('Emergency Transponder','activar con ficha de la reserva: '+R.error);else{const q=upStartPend(R);
   if(!q||q.data.up!=='Emergency Transponder')V('Emergency Transponder','activada con ficha de la reserva: se ofrece al inicio');else{
    if(q.opts.includes('unsupp'))V('Emergency Transponder','sin Suppression no se ofrece quitar Suppression');if(!(q.opts.includes('aim')&&q.opts.includes('dodge')&&q.opts.includes('skip')))V('Emergency Transponder','opciones: Aim, Dodge u omitir ('+q.opts+')');
    const sk=E.apply(D,R.state,{t:'decide',p:q.p,choice:'skip'}).state;if(!At.upReady(D,sk.units[h],'Emergency Transponder')||tok(sk,h,'aim')||tok(sk,h,'dodge'))V('Emergency Transponder','omitir: nada cambia y la carta sigue lista');
    for(const [ch,k] of [['aim','aim'],['dodge','dodge']]){const T=E.apply(D,R.state,{t:'decide',p:q.p,choice:ch}).state;const a0=tok(S,h,'aim'),d0=tok(S,h,'dodge');
     if(tok(T,h,'aim')!==a0+(ch==='aim'?1:0)||tok(T,h,'dodge')!==d0+(ch==='dodge'?1:0))V('Emergency Transponder','gana exactamente 1 '+ch+' (aim '+tok(T,h,'aim')+', dodge '+tok(T,h,'dodge')+')');if((T.units[h].upx||{})['Emergency Transponder']!=='X')V('Emergency Transponder','«expend»: queda gastada (X)')}}}}
 {const [S,h]=mkE(3);const R=go(S,h);const q=upStartPend(R);if(!q)V('Emergency Transponder','con Suppression también se ofrece');else{if(!q.opts.includes('unsupp'))V('Emergency Transponder','con Suppression se ofrece quitar 1 Suppression');
   else{const s0=R.state.units[h].tokens.suppression;const T=E.apply(D,R.state,{t:'decide',p:q.p,choice:'unsupp'}).state;const base=tok(E.apply(D,R.state,{t:'decide',p:q.p,choice:'skip'}).state,h,'suppression');if(tok(T,h,'suppression')!==base-1)V('Emergency Transponder','quita exactamente 1 Suppression (sin usarla '+base+', usándola '+tok(T,h,'suppression')+')');if(tok(T,h,'aim')||tok(T,h,'dodge'))V('Emergency Transponder','solo uno de los tres beneficios')}}}
 // activada con una ficha boca arriba (no de la reserva): no se ofrece
 {const [S,h]=mkE(0);const R=startAct(S,h);if(upStartPend(R)&&upStartPend(R).data.up==='Emergency Transponder')V('Emergency Transponder','«from the Order Pool»: no se ofrece con una Orden boca arriba')}
 cases++}

// ====== LOTE 20: Smoke Grenades ======
// Durante la Activación de esta unidad puedes gastar la carta: hace una acción gratuita Smoke 1 (1 ficha de Humo completamente a Range 1 y en LOS del líder).
{const mkS=()=>mk('Rebel','Rebel Commandos','Smoke Grenades',[['Stormtroopers',60,0]],{allies:[['Rebel Troopers',20,0]]});
 const sm=(S,h,pts,up)=>E.apply(D,S,{t:'smoke',p:0,uid:h,up:up===undefined?'Smoke Grenades':up,pts});
 const [S,h]=mkS();const a0=S.cur.actions;const x0=S.units[h].minis[0].x,y0=S.units[h].minis[0].y;
 const near=(S_)=>[{x:x0,y:y0+3}];
 const R=sm(S,h,near(S));if(R.error)V('Smoke Grenades','1 ficha a Range 1 y LOS: debe poder ('+R.error+')');else{const T=R.state;
  if((T.smoke||[]).length!==1)V('Smoke Grenades','coloca exactamente 1 ficha de Humo (Smoke 1)');if(T.cur.actions!==a0)V('Smoke Grenades','es acción gratuita: no gasta acciones ('+a0+' → '+T.cur.actions+')');
  if((T.units[h].upx||{})['Smoke Grenades']!=='X')V('Smoke Grenades','«expend»: queda gastada (X)');
  const again=sm(T,h,[{x:x0+3,y:y0+3}]);if(!again.error)V('Smoke Grenades','gastada: no se puede usar otra vez')}
 {const [S1,h1]=mkS();if(!sm(S1,h1,[{x:x0,y:y0+9}]).error)V('Smoke Grenades','la ficha debe estar completamente a Range 1 del líder (9" se rechaza)');
  const [S2,h2]=mkS();if(!sm(S2,h2,[{x:x0,y:y0+6.2}]).error)V('Smoke Grenades','ficha que sobrepasa Range 1 (6.2" + radio) se rechaza');
  const [S3,h3]=mkS();if(!sm(S3,h3,[{x:x0,y:y0+3},{x:x0+3,y:y0+3}]).error)V('Smoke Grenades','Smoke 1: solo 1 ficha (2 se rechazan)');
  const [S4,h4]=mkS();if(!sm(S4,h4,[]).error)V('Smoke Grenades','hay que colocar la ficha');
  const [S5,h5]=mkS();const al=S5.players[0].units[1];S5.cur={uid:al,actions:2,done:[],moved:false,nMoves:0};const r5=E.apply(D,S5,{t:'smoke',p:0,uid:h5,up:'Smoke Grenades',pts:[{x:x0,y:y0+3}]});if(!r5.error)V('Smoke Grenades','«durante la Activación de ESTA unidad»: no se puede usar durante la de otra');
  const [S6,h6]=mkS();S6.smoke=[{x:x0,y:y0+3,r:0.5,owner:0}];if(!sm(S6,h6,[{x:x0+0.5,y:y0+3}]).error)V('Smoke Grenades','las fichas de Humo no se solapan')}
 cases++}

// ====== LOTE 21: Seize The Initiative y Trusted Agent (paso Issue Orders de la Fase de Mando) ======
// Seize The Initiative (Commander u Operative): en Issue Orders puedes gastar la carta: esta unidad se emite una Orden a sí misma.
// Trusted Agent: en Issue Orders puedes gastar la carta: elige una unidad Commander aliada; esta unidad puede emitirle una Orden.
{const CF=require(J+'/cardfx.js');const issue=S=>{S.phase='command';S.sub='issue';S.pend=[];S.lastPass=[false,false];S.passed=[false,false];CF.issueStep(D,S,null,0,[])};
 // --- Seize The Initiative
 {const [S,h]=mk('Rebel','Leia Organa','Seize The Initiative',[['Stormtroopers',60,0]]);S.units[h].order=null;issue(S);const pd=S.pend&&S.pend.find(q=>q.eff==='upSelfOrder'&&q.data.up==='Seize The Initiative');
  if(!pd)V('Seize The Initiative','en Issue Orders se ofrece emitirse una Orden');else{
   const sk=JSON.parse(JSON.stringify(S));sk.phase='activation';sk.sub='choose';sk.turn=0;const Sk=E.apply(D,sk,{t:'decide',p:0,choice:'skip'});if(Sk.error)V('Seize The Initiative','omitir: '+Sk.error);else if(Sk.state.units[h].order||(Sk.state.units[h].upx||{})['Seize The Initiative'])V('Seize The Initiative','omitir: sin Orden y la carta sigue lista');
   const us=JSON.parse(JSON.stringify(S));us.phase='activation';us.sub='choose';us.turn=0;const R=E.apply(D,us,{t:'decide',p:0,choice:'use'});if(R.error)V('Seize The Initiative','usar: '+R.error);else{const U=R.state.units[h];
    if(!U.order||U.order.rank!=='Commander'||!U.order.faceup)V('Seize The Initiative','recibe una Orden boca arriba de su rango (Commander) '+JSON.stringify(U.order));if((U.upx||{})['Seize The Initiative']!=='X')V('Seize The Initiative','«expend»: queda gastada (X)')}}
  // ya tiene Orden: no se ofrece
  const [S2,h2]=mk('Rebel','Leia Organa','Seize The Initiative',[['Stormtroopers',60,0]]);S2.units[h2].order={rank:'Commander',faceup:true};issue(S2);if((S2.pend||[]).some(q=>q.eff==='upSelfOrder'))V('Seize The Initiative','con una Orden ya recibida no se ofrece');
  // gastada: no se ofrece
  const [S3,h3]=mk('Rebel','Leia Organa','Seize The Initiative',[['Stormtroopers',60,0]]);S3.units[h3].order=null;S3.units[h3].upx={'Seize The Initiative':'X'};issue(S3);if((S3.pend||[]).some(q=>q.eff==='upSelfOrder'&&q.data.up==='Seize The Initiative'))V('Seize The Initiative','gastada: no se ofrece')}
 // --- Trusted Agent
 {const mkTA=()=>{const [S,h]=mk('Rebel','Rebel Troopers','Trusted Agent',[['Stormtroopers',60,0]],{allies:[['Leia Organa',10,0],['Cassian Andor',10,60],['Rebel Troopers',10,120]]});const al=S.players[0].units.slice(1);S.units[h].order={rank:'Corps',faceup:true};for(const a of al)S.units[a].order=null;return [S,h,al]};
  const [S,h,al]=mkTA();issue(S);const pd=S.pend&&S.pend.find(q=>q.eff==='upTrusted');
  if(!pd)V('Trusted Agent','en Issue Orders se ofrece elegir un Commander aliado');else{
   if(!pd.opts.includes(al[0]))V('Trusted Agent','un Commander aliado sin Orden es candidato');if(pd.opts.includes(al[1]))V('Trusted Agent','un Operative no es Commander');if(pd.opts.includes(al[2]))V('Trusted Agent','un Corps no es Commander');if(!pd.opts.includes('skip'))V('Trusted Agent','«puedes»: se puede omitir');
   const us=JSON.parse(JSON.stringify(S));us.phase='activation';us.sub='choose';us.turn=0;const R=E.apply(D,us,{t:'decide',p:0,choice:al[0]});if(R.error)V('Trusted Agent','elegir Commander: '+R.error);else{const T=R.state;
    if(!T.units[al[0]].order||T.units[al[0]].order.rank!=='Commander')V('Trusted Agent','el Commander elegido recibe una Orden');if((T.units[h].upx||{})['Trusted Agent']!=='X')V('Trusted Agent','«expend»: queda gastada (X)');if(T.units[al[1]].order||T.units[al[2]].order)V('Trusted Agent','solo recibe Orden el elegido')}
   const sk=JSON.parse(JSON.stringify(S));sk.phase='activation';sk.sub='choose';sk.turn=0;const K=E.apply(D,sk,{t:'decide',p:0,choice:'skip'});if(!K.error&&(K.state.units[al[0]].order||(K.state.units[h].upx||{})['Trusted Agent']))V('Trusted Agent','omitir: nada cambia y la carta sigue lista')}
  // el Commander ya tiene Orden: no hay candidato y no se ofrece
  const [S2,h2,al2]=mkTA();S2.units[al2[0]].order={rank:'Commander',faceup:true};issue(S2);if((S2.pend||[]).some(q=>q.eff==='upTrusted'))V('Trusted Agent','sin Commander aliado sin Orden no se ofrece');
  const [S3,h3,al3]=mkTA();S3.units[h3].upx={'Trusted Agent':'X'};issue(S3);if((S3.pend||[]).some(q=>q.eff==='upTrusted'))V('Trusted Agent','gastada: no se ofrece')}
 cases++}

// ====== LOTE 22: Seeker Droid (Observe 1 libre), Portable Scanner (Take Cover 1), Electrobinoculars (Spotter 1): acciones por palabra clave ======
// Observe X: como acción de carta, elige 1 unidad enemiga a Range 3 y en LOS: gana X Observation. Spotter X: elige hasta X unidades aliadas a Range 2: cada una gana 1 Aim. Take Cover X: hasta X aliadas a Range 2: cada una gana 1 Dodge.
{const run=(fac,holder,up,foes,allies,name,expectFree,chk)=>{const [S,h,fo]=mk(fac,holder,up,foes,{allies});const al=S.players[0].units.slice(1);const a0=S.cur.actions;const R=E.apply(D,S,{t:'ucard',p:0,uid:h,name});
  if(R.error){V(up,'«'+name+'» debe estar disponible: '+R.error);return}if(R.state.cur.actions!==a0-(expectFree?0:1))V(up,(expectFree?'[free action]: no gasta acciones':'[card action]: gasta 1 acción')+' ('+a0+' → '+R.state.cur.actions+')');
  try{chk(S,h,fo,al,R)}catch(e){V(up,'la prueba falló: '+e.message)}};
 // Seeker Droid
 run('Empire','Imperial Officer','Seeker Droid',[['Rebel Troopers',16,0],['Rebel Troopers',22,60],['Rebel Troopers',16,120]],[],'Observe',true,(S,h,fo,al,R)=>{const pd=R.state.pend&&R.state.pend[0];if(!pd){V('Seeker Droid','Observe: pide elegir enemigo');return}
  if(!pd.cand.includes(fo[0]))V('Seeker Droid','enemigo a Range 3 es candidato');if(pd.cand.includes(fo[1]))V('Seeker Droid','enemigo a más de Range 3 no es candidato');
  const T=pick(R,[fo[0]]).state;if(tok(T,fo[0],'observation')!==1)V('Seeker Droid','Observe 1: gana 1 Observation ('+tok(T,fo[0],'observation')+')');if(tok(T,fo[2],'observation')||tok(T,fo[1],'observation'))V('Seeker Droid','solo el elegido gana Observation')});
 {const [S,h]=mk('Empire','Imperial Officer','Seeker Droid',[['Rebel Troopers',60,0]]);const k=At.ukw(D,S.units[h]);if(!k.some(x=>/^Recharge 1/.test(x)))V('Seeker Droid','gana Recharge 1');if(!k.some(x=>/^Shielded 1/.test(x)))V('Seeker Droid','gana Shielded 1')}
 // Portable Scanner: Take Cover 1
 run('Rebel','Rebel Troopers','Portable Scanner',[['Stormtroopers',60,0]],[['Rebel Troopers',12.5,0],['Rebel Troopers',8,120],['Rebel Troopers',20,200]],'Take Cover',false,(S,h,fo,al,R)=>{const pd=R.state.pend&&R.state.pend[0];if(!pd){V('Portable Scanner','Take Cover: pide elegir aliadas');return}
  if(pd.max!==1)V('Portable Scanner','Take Cover 1: hasta 1 unidad (max='+pd.max+')');if(!pd.cand.includes(al[0]))V('Portable Scanner','aliada a Range 2 es candidata');if(pd.cand.includes(al[2]))V('Portable Scanner','aliada a más de Range 2 no es candidata');
  const d0=tok(S,al[0],'dodge');const T=pick(R,[al[0]]).state;if(tok(T,al[0],'dodge')!==d0+1)V('Portable Scanner','la elegida gana 1 Dodge');if(tok(T,al[1],'dodge')!==tok(S,al[1],'dodge'))V('Portable Scanner','solo la elegida')});
 // Electrobinoculars: Spotter 1
 run('Rebel','Rebel Troopers','Electrobinoculars',[['Stormtroopers',60,0]],[['Rebel Troopers',12.5,0],['Rebel Troopers',8,120],['Rebel Troopers',20,200]],'Spotter',false,(S,h,fo,al,R)=>{const pd=R.state.pend&&R.state.pend[0];if(!pd){V('Electrobinoculars','Spotter: pide elegir aliadas');return}
  if(pd.max!==1)V('Electrobinoculars','Spotter 1: hasta 1 unidad (max='+pd.max+')');if(!pd.cand.includes(al[0]))V('Electrobinoculars','aliada a Range 2 es candidata');if(pd.cand.includes(al[2]))V('Electrobinoculars','aliada a más de Range 2 no es candidata');
  const a0=tok(S,al[0],'aim');const T=pick(R,[al[0]]).state;if(tok(T,al[0],'aim')!==a0+1)V('Electrobinoculars','la elegida gana 1 Aim');if(tok(T,al[1],'aim')!==tok(S,al[1],'aim'))V('Electrobinoculars','solo la elegida')});
 cases++}

// ====== LOTE 23: Din's Amban Rifle (acción de carta x2; dado rojo) ======
// [card action x2] Si no está Engaged puede hacer un Move de Velocidad 1. Después elige una unidad enemiga en LOS y tira 1 dado rojo de ataque: si sale crit o hit, la elegida sufre 1 Herida y gana 1 Suppression.
{const NM="Din's Amban Rifle";const mkA=(sd,engaged)=>{const [S,h,fo]=mk('Rebel','Din Djarin',NM,[['Stormtroopers',engaged?1.0:30,engaged?270:0],['Stormtroopers',45,90]]);S.rng=sd*40009;return [S,h,fo]};
 const fc={hit:0,crit:0,surge:0,blank:0};let n=0,cov={w:0,nw:0},okAll=true;
 for(let sd=1;sd<=60&&okAll;sd++){const [S,h,fo]=mkA(sd,false);const a0=S.cur.actions;const R=act(S,h,NM);if(R.error){V(NM,'no se puede usar: '+R.error);okAll=false;break}
  if(sd===1){if(R.state.cur.actions!==a0-2)V(NM,'[card action x2]: gasta 2 acciones ('+a0+' → '+R.state.cur.actions+')');
   const [S1]=mkA(1,false);S1.cur.actions=1;if(!act(S1,S1.players[0].units[0],NM).error)V(NM,'con 1 sola acción no puede usarse (cuesta 2)')}
  let q=R.state.pend&&R.state.pend[0];if(!q||q.eff!=='upActMove'){V(NM,'si no está Engaged ofrece un Move de Velocidad 1 ('+(q&&q.eff)+')');okAll=false;break}
  if(sd===1&&q.data.speed!==1)V(NM,'Move de Velocidad 1 ('+q.data.speed+')');
  let T=E.apply(D,R.state,{t:'decide',p:q.p,skip:true});if(T.error){V(NM,'omitir el Move: '+T.error);okAll=false;break}
  q=T.state.pend&&T.state.pend[0];if(!q||!q.cand){V(NM,'después elige una unidad enemiga en LOS');okAll=false;break}
  if(sd===1){if(!q.cand.includes(fo[0]))V(NM,'enemigo en LOS (a cualquier distancia) es candidato');if(q.max!==1)V(NM,'elige 1 unidad enemiga')}
  const w0=lost(R.state,fo[0]),s0=tok(R.state,fo[0],'suppression');const P1=pick(T,[fo[0]]);const U=settle(P1);const ev=((P1.events||[]).concat(U.events||[])).find(e=>e.up===NM&&/dado/.test(e.txt||''));
  if(!ev){V(NM,'el motor no informa del dado');okAll=false;break}const face=(ev.txt.match(/dado red: (\w+)/)||[])[1];if(!(face in fc)){V(NM,'tira 1 dado rojo ('+face+')');okAll=false;break}
  fc[face]++;n++;const hitc=face==='hit'||face==='crit';const dw=lost(U.state,fo[0])-w0,ds=tok(U.state,fo[0],'suppression')-s0;
  if(dw!==(hitc?1:0))V(NM,'crit/hit: 1 Herida, otro resultado: ninguna ('+face+', Heridas '+dw+')');if(ds!==(hitc?1:0))V(NM,'crit/hit: 1 Suppression, otro resultado: ninguna ('+face+', Supp '+ds+')');cov[hitc?'w':'nw']++}
 {const ex={hit:5/8,crit:1/8,surge:1/8,blank:1/8};for(const k in ex){const e=n*ex[k],sd_=Math.sqrt(n*ex[k]*(1-ex[k]));if(Math.abs(fc[k]-e)>5*sd_)V(NM,'dado rojo: '+k+' debe salir '+ex[k]*8+'/8 ('+fc[k]+'/'+n+')')}}
 if(!(cov.w>10&&cov.nw>3))V(NM,'cobertura de dados insuficiente '+JSON.stringify(cov));
 // Engaged: sin Move; va directo a elegir enemigo
 {const [S,h,fo]=mkA(3,true);const R=act(S,h,NM);const q=R.state&&R.state.pend&&R.state.pend[0];if(!q)V(NM,'Engaged: pide elegir enemigo');else if(q.eff==='upActMove')V(NM,'«if this unit is not Engaged»: Engaged no puede hacer el Move')}
 cases++}

// ====== LOTE 24: Defend in Depth (Fase Final: una unidad Trooper aliada a Range 1 conserva 1 Aim) ======
{const NM='Defend in Depth';const CF=require(J+'/cardfx.js');
 const run=(alls,aimOn)=>{const [S,h]=mk('Imperial','Imperial Officer',NM,[['Stormtroopers',60,0]],{allies:alls});aimOn.forEach(i=>{S.units[S.players[0].units[i]].tokens.aim=1});S.players[0].units.forEach(i=>{S.units[i].tokens.aim=S.units[i].tokens.aim||0});S.pend=[];try{CF.keepTokens(D,S,null,[])}catch(e){V(NM,'excepción '+e.message)}return [S,h]};
 const cand=(S)=>{const q=(S.pend||[]).find(x=>x.eff==='upKeep'&&x.data&&x.data.up===NM);return q?q.cand.slice().sort():null};
 // aliados: [0]=Trooper a Range 1 (centro 4), [1]=Trooper lejano (centro 12: gap entre Range 1 y 2), [2]=vehículo a Range 1 (no Trooper)
 {const [S,h]=run([['Stormtroopers',4,90],['Stormtroopers',12,180],['AT-ST',4,270]],[1,2,3]);const c=cand(S),ids=S.players[0].units;const ok1=c&&c.includes(ids[1]),ok2=c&&c.includes(ids[2]),ok3=c&&c.includes(ids[3]);
  if(!c)V(NM,'ofrece elegir un Trooper aliado a Range 1 que conserva Aim');else{if(!ok1)V(NM,'Trooper aliado a Range 1 con Aim es candidato');if(ok2)V(NM,'Trooper a más de Range 1 NO es candidato');if(ok3)V(NM,'una unidad que no es Trooper NO es candidato');
   const q=S.pend.find(x=>x.eff==='upKeep'&&x.data.up===NM);if(q.max!==1)V(NM,'elige 1 unidad ('+q.max+')');if(q.data.tok!=='aim')V(NM,'conserva Aim ('+q.data.tok+')');
   const R=E.apply(D,S,{t:'decide',p:q.p,uids:[ids[1]]});if(R.error)V(NM,'elegir: '+R.error);else{const k=R.state.units[ids[1]].keepTok;if(!k||k.aim!==1)V(NM,'la unidad elegida conserva 1 Aim ('+JSON.stringify(k)+')');if(R.state.units[ids[2]].keepTok&&R.state.units[ids[2]].keepTok.aim)V(NM,'solo la elegida conserva')}}}
 // sin aliados con Aim: no ofrece nada
 {const [S]=run([['Stormtroopers',4,90]],[]);if(cand(S))V(NM,'sin Trooper aliado con Aim no hay elección')}
 cases++}

// ====== LOTE 25: Turbo-Charge (al hacer un Move puede gastar la carta: Velocidad 3 durante ese Move) ======
{const NM='Turbo-Charge';
 const mv=(up,turbo,dx,pre,extra)=>{const [S,h]=mk('Separatist','TSMEU-6 Wheel Bikes',up,[['Stormtroopers',60,0]]);const u=S.units[h];if(NM==='Turbo-Charge'){const y0=u.minis[0].y;u.minis.forEach((m,j)=>{m.y=y0+j*3.6})}if(pre)pre(u);const a0=S.cur.actions;const r=E.apply(D,S,Object.assign({t:'move',p:0,uid:h,speed:turbo?3:2,turbo:turbo||undefined,pos:u.minis.map(m=>({x:m.x+dx,y:m.y,ang:0}))},extra||{}));return {r,S,h,a0}};
 const base=mv(NM,false,8);if(!base.r.error)V(NM,'control: sin la carta, un Move de 8 pulgadas con Velocidad 2 no es posible');
 const ok=mv(NM,true,8);if(ok.r.error)V(NM,'gastando la carta el Move llega a Velocidad 3: '+ok.r.error);
 else{const u=ok.r.state.units[ok.h];if(u.upx&&u.upx[NM]!=='X')V(NM,'se gasta (expend, permanente) la carta ('+JSON.stringify(u.upx)+')');if(!u.upx||!u.upx[NM])V(NM,'la carta queda gastada');if(ok.r.state.cur.actions!==ok.a0-1)V(NM,'el Move gasta 1 acción ('+ok.a0+' → '+ok.r.state.cur.actions+')')}
 {const cheat=mv(NM,false,8,null,{speed:3});if(!cheat.r.error)V(NM,'una unidad de Velocidad 2 no puede pedir un Move de Velocidad 3 sin la carta (motor: la comprobación speed>maxSpeed estaba dentro de un comentario)')}
 {const f4=mv(NM,true,8,null,{speed:4});if(!f4.r.error)V(NM,'con la carta la Velocidad es 3, no 4: un Move pedido a Velocidad 4 no es posible')}
 const far=mv(NM,true,10);if(!far.r.error)V(NM,'Velocidad 3 es el máximo: 10 pulgadas no son posibles');
 const used=mv(NM,true,8,u=>{u.upx={[NM]:'X'}});if(!used.r.error)V(NM,'una vez gastada no puede usarse otra vez');
 const none=mv('Force Reflexes',true,8);if(!none.r.error)V(NM,'sin la carta equipada no puede usarse');
 const slow=mv(NM,false,6);if(slow.r.error)V(NM,'control: Move normal de 6 pulgadas sí es posible ('+slow.r.error+')');else if(slow.r.state.units[slow.h].upx&&slow.r.state.units[slow.h].upx[NM])V(NM,'«may expend»: sin pedirlo no se gasta');
 cases++}

// ====== LOTE 26: Strategic Programming (Strategize 1: [card action]; gana 1 Supresión; elige X aliadas a Range 2, cada una gana 1 Aim y 1 Dodge) ======
{const NM='Strategic Programming';
 {const [S,h]=mk('Separatist','Super Tactical Command Droid',NM,[['Stormtroopers',60,0]],{allies:[['B1 Battle Droids',12.5,0],['B1 Battle Droids',8,120],['B1 Battle Droids',20,200]]});const al=S.players[0].units.slice(1);
  const a0=S.cur.actions,s0=tok(S,h,'suppression');const R=E.apply(D,S,{t:'ucard',p:0,uid:h,name:'Strategize'});
  if(R.error)V(NM,'«Strategize» debe estar disponible: '+R.error);else{
   if(R.state.cur.actions!==a0-1)V(NM,'[card action]: gasta 1 acción ('+a0+' → '+R.state.cur.actions+')');
   const pd=R.state.pend&&R.state.pend[0];if(!pd)V(NM,'pide elegir unidades aliadas');else{
    if(pd.max!==1)V(NM,'Strategize 1: elige 1 unidad aliada (max='+pd.max+')');if(!pd.cand.includes(al[0]))V(NM,'aliada a Range 2 es candidata');if(!pd.cand.includes(al[1]))V(NM,'aliada a Range 1 es candidata');if(pd.cand.includes(al[2]))V(NM,'aliada a más de Range 2 no es candidata');
    const a1=tok(S,al[0],'aim'),d1=tok(S,al[0],'dodge');const T=pick(R,[al[0]]).state;
    if(tok(T,al[0],'aim')!==a1+1)V(NM,'la elegida gana 1 Aim');if(tok(T,al[0],'dodge')!==d1+1)V(NM,'la elegida gana 1 Dodge');
    if(tok(T,al[1],'aim')!==tok(S,al[1],'aim')||tok(T,al[1],'dodge')!==tok(S,al[1],'dodge'))V(NM,'solo la elegida gana fichas');
    if(tok(T,h,'suppression')!==s0+1)V(NM,'«gains 1 Suppression token»: la unidad que hace Strategize gana 1 Supresión ('+s0+' → '+tok(T,h,'suppression')+')')}}}
 {const [S,h]=mk('Separatist','Super Tactical Command Droid','Targeting Relay',[['Stormtroopers',60,0]],{allies:[['B1 Battle Droids',8,0]]});const R=E.apply(D,S,{t:'ucard',p:0,uid:h,name:'Strategize'});if(!R.error)V(NM,'sin la carta la unidad no tiene Strategize')}
 cases++}

// ====== LOTE 27: Din's Jetpack (+1 Velocidad; gana [card action] Jump 2) ======
{const NM="Din's Jetpack";
 const mv=(up,dx,ex)=>{const [S,h]=mk('Rebel','Din Djarin',up,[['Stormtroopers',60,0]]);const u=S.units[h];const a0=S.cur.actions;const r=E.apply(D,S,Object.assign({t:'move',p:0,uid:h,speed:2,pos:u.minis.map(m=>({x:m.x+dx,y:m.y,ang:0}))},ex||{}));return {r,a0,h}};
 // +1 Velocidad: Din (Vel. 2) pasa a Vel. 3 (plantilla larga); sin la carta no
 {const no=mv('Force Reflexes',7,{speed:3});if(!no.r.error)V(NM,'control: sin la carta Din (Velocidad 2) no hace un Move de Velocidad 3');const no2=mv('Force Reflexes',7);if(!no2.r.error)V(NM,'control: 7 pulgadas no caben en Velocidad 2');
  const sp=mv(NM,7,{speed:3});if(sp.r.error)V(NM,'«Increase this unit\'s Speed by 1»: Velocidad 3 ('+sp.r.error+')');const sp4=mv(NM,11,{speed:3});const sp5=mv(NM,7,{speed:4});if(!sp5.r.error)V(NM,'+1 Velocidad: Din (2) llega a 3, no a 4 (Move pedido a Velocidad 4 imposible)');if(!sp4.r.error)V(NM,'Velocidad máxima 3 (no 4): 11 pulgadas no son posibles')}
 // Jump 2: [card action]; con la carta hace un Jump; sin la carta no
 {const j=mv(NM,6,{jump:true,speed:2});if(j.r.error)V(NM,'gana [card action] Jump 2: puede hacer Jump ('+j.r.error+')');else if(j.r.state.cur.actions!==j.a0-1)V(NM,'[card action]: Jump gasta 1 acción ('+j.a0+' → '+j.r.state.cur.actions+')');
  const jf=mv(NM,11,{jump:true,speed:2});if(!jf.r.error)V(NM,'el Jump es un Move con la Velocidad de la unidad (2): 11 pulgadas no son posibles');
  const nj=mv('Force Reflexes',6,{jump:true,speed:2});if(!nj.r.error)V(NM,'sin la carta Din no tiene Jump')}
 cases++}

// ====== LOTE 28: Jedi Training, Force Adept / Master Duelist ======
{const NA='Jedi Training, Force Adept',NMD='Jedi Training, Master Duelist';
 const mvJ=(fac,hold,up,dx,ex)=>{const [S,h]=mk(fac,hold,up,[['Stormtroopers',60,0]]);const u=S.units[h];const a0=S.cur.actions;const r=E.apply(D,S,Object.assign({t:'move',p:0,uid:h,speed:2,jump:true,pos:u.minis.map(m=>({x:m.x+dx,y:m.y,ang:0}))},ex||{}));return {r,a0,S,h}};
 // Force Adept: [card action] Jump 2
 {const j=mvJ('Rebel','Jedi Knight',NA,6);if(j.r.error)V(NA,'gana [card action] Jump 2 ('+j.r.error+')');else if(j.r.state.cur.actions!==j.a0-1)V(NA,'[card action]: Jump gasta 1 acción');
  const jf=mvJ('Rebel','Jedi Knight',NA,11);if(!jf.r.error)V(NA,'el Jump es un Move de Velocidad normal: 11 pulgadas no son posibles');
  const nj=mvJ('Rebel','Jedi Knight','Force Reflexes',6);if(!nj.r.error)V(NA,'sin la carta no hay Jump')}
 // Force Adept: al gastar (expend) mejoras de Fuerza las agota
 {const mkF=(withAdept)=>{const S=E.newGame(D,[{faction:'Rebel',units:[{id:ui('Jedi Knight'),upgrades:(withAdept?[upi(NA)]:[]).concat([upi('Force Lift')])}],hand:[so]},{faction:'Rebel',units:[{id:ui('Stormtroopers')}],hand:[so]}],3,{});return [S,S.players[0].units[0]]};
  {const [S,h]=mkF(true);const u=S.units[h];if(!(u.forceUps||[]).includes('Force Lift'))V(NA,'control: Force Lift es mejora de Fuerza equipada');At.upExhaust(u,'Force Lift',true);if(u.upx['Force Lift']!=='x')V(NA,'«would expend 1 or more Force upgrades, exhaust those instead»: se agota (x), no se gasta (X) ('+u.upx['Force Lift']+')');
   At.upExhaust(u,NA,true);if(u.upx[NA]!=='X')V(NA,'solo las mejoras de FUERZA se agotan en vez de gastarse; la propia carta (Training) se gasta normal ('+u.upx[NA]+')')}
  {const [S,h]=mkF(false);const u=S.units[h];At.upExhaust(u,'Force Lift',true);if(u.upx['Force Lift']!=='X')V(NA,'control: sin la carta, expend gasta (X)')}}
 // Master Duelist: sin Block gana Block; con Block gana Outmaneuver; armas cuerpo a cuerpo +Critical 1; [card action] Jump 1
 {const [S,h]=mk('Rebel','Jedi Knight',NMD,[['Stormtroopers',60,0]]);const k=At.ukw(D,S.units[h]);if(!k.includes('Block'))V(NMD,'sin Block gana Block ('+k.join(',')+')');if(k.includes('Outmaneuver'))V(NMD,'sin Block no gana Outmaneuver')}
 {const [S,h]=mk('Rebel','Seventh Sister',NMD,[['Stormtroopers',60,0]]);const k=At.ukw(D,S.units[h]);if(!k.includes('Outmaneuver'))V(NMD,'con Block gana Outmaneuver ('+k.join(',')+')');if(k.filter(x=>x==='Block').length!==1)V(NMD,'con Block no gana otro Block')}
 {const j=mvJ('Rebel','Jedi Knight',NMD,3);if(j.r.error)V(NMD,'gana [card action] Jump 1 ('+j.r.error+')');else if(j.r.state.cur.actions!==j.a0-1)V(NMD,'[card action]: Jump gasta 1 acción');}
 cases++}

// ====== LOTE 29: Jedi Training, Tactical Acumen (gana [card action] Guidance: Trooper) ======
// Guidance: acción de carta; elige OTRA unidad aliada del tipo indicado a Range 2; esa unidad hace una acción gratuita que no sea Ataque.
{const NM='Jedi Training, Tactical Acumen';
 const [S,h]=mk('Rebel','Jedi Knight',NM,[['Stormtroopers',60,0]],{allies:[['Rebel Troopers',12.5,0],['Rebel Troopers',8,120],['Rebel Troopers',20,200],['AT-ST',8,300]]});const al=S.players[0].units.slice(1);const a0=S.cur.actions;
 const R=E.apply(D,S,{t:'ucard',p:0,uid:h,name:'Guidance'});
 if(R.error)V(NM,'«Guidance» debe estar disponible: '+R.error);else{
  if(R.state.cur.actions!==a0-1)V(NM,'[card action]: gasta 1 acción ('+a0+' → '+R.state.cur.actions+')');
  const pd=R.state.pend&&R.state.pend[0];if(!pd)V(NM,'pide elegir una unidad aliada');else{
   if(pd.max!==1)V(NM,'elige 1 unidad ('+pd.max+')');if(!pd.cand.includes(al[0]))V(NM,'Trooper aliado a Range 2 es candidato');if(!pd.cand.includes(al[1]))V(NM,'Trooper aliado a Range 1 es candidato');if(pd.cand.includes(al[2]))V(NM,'Trooper a más de Range 2 no es candidato');if(pd.cand.includes(al[3]))V(NM,'un vehículo no es «Trooper»: no es candidato');if(pd.cand.includes(h))V(NM,'«another allied unit»: no puede elegirse a sí misma');
   const T=pick(R,[al[0]]);const q=T.state&&T.state.pend&&T.state.pend[0];if(!q||q.eff!=='guidAct')V(NM,'la elegida hace una acción gratuita (elección)');else{
    if(q.opts.some(o=>/attack|ataque/i.test(o)))V(NM,'ninguna opción puede ser un Ataque ('+q.opts+')');
    if(q.data.uid!==al[0])V(NM,'la acción la hace la unidad ELEGIDA, no el portador');
    const a1=tok(T.state,al[0],'aim');const U2=E.apply(D,T.state,{t:'decide',p:q.p,choice:'aim'});if(U2.error)V(NM,'elegir Aim: '+U2.error);else{if(tok(U2.state,al[0],'aim')!==a1+1)V(NM,'acción gratuita Aim: la elegida gana 1 Aim');if(U2.state.cur.actions!==R.state.cur.actions)V(NM,'la acción de la elegida es gratuita: no gasta acciones del portador');if(tok(U2.state,h,'aim')!==tok(S,h,'aim'))V(NM,'el portador no gana la ficha')}}}}
 {const [S2,h2]=mk('Rebel','Jedi Knight','Force Reflexes',[['Stormtroopers',60,0]],{allies:[['Rebel Troopers',8,0]]});const r=E.apply(D,S2,{t:'ucard',p:0,uid:h2,name:'Guidance'});if(!r.error)V(NM,'sin la carta no hay Guidance')}
 cases++}

// ====== LOTE 30: Overcharged Blaster Packs, Tank Hunting Munitions (al formar la reserva de ataque pueden gastarse) ======
// OBP: la reserva gana Anti-Personnel 2 y Overwhelm. THM: la reserva gana Anti-Materiel 2 e Impact 2 (en el motor: 2 dados mejoran contra Trooper / vehículo).
var At_=require(J+'/attack.js');var atkRun;var Mission=require(J+'/mission.js');
{ atkRun=(seed,aUnit,aUp,dUnit,dUp,answer,pre)=>{const mkp=(f,id,ups)=>({faction:f,units:[{id,upgrades:ups||[]}],hand:[so]});
  const S=E.newGame(D,[mkp('Empire',ui(aUnit),aUp?[upi(aUp)]:[]),mkp('Rebel',ui(dUnit),dUp?[upi(dUp)]:[])],seed,{});const a=S.units[S.players[0].units[0]],d=S.units[S.players[1].units[0]];
  a.deployed=d.deployed=true;a.minis.forEach((m,i)=>{m.x=20+i*1.3;m.y=10;m.ang=Math.PI/2});d.minis.forEach((m,i)=>{m.x=20+i*1.3;m.y=18;m.ang=Math.PI/2});
  S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid:a.uid,actions:2,done:[],moved:false};S.pend=[];if(pre)pre(S,a,d);
  const ch=At_.autoChoices(D,S,a.uid,d.uid);if(!ch)return null;let R=E.apply(D,S,{t:'attack',p:0,uid:a.uid,target:d.uid,choices:ch});const asks=[],EV=(R.events||[]).slice();let n=0;
  while(!R.error&&R.state.pend[0]&&n++<40){const q=R.state.pend[0];const kind=q.data&&q.data.kind;asks.push(kind||q.eff);const c=answer?answer(kind,q):undefined;R=E.apply(D,R.state,{t:'decide',p:q.p,choice:c!==undefined?c:q.opts[0]});(R.events||[]).forEach(e=>EV.push(e))}
  return {R,asks,EV,a:a.uid,d:d.uid}};
 const blacks=r=>{const e=r&&r.EV.find(e=>e.t==='roll');return e?e.col.filter(c=>c==='black').length:-1};
 const use=k=>/^upExp/.test(k||'')?'use':undefined,no=k=>/^upExp/.test(k||'')?'no':undefined;
 for(const [NM,good,bad,letter] of [['Overcharged Blaster Packs','Rebel Troopers','AT-ST','O'],['Tank Hunting Munitions','AT-ST','Rebel Troopers','T']]){
  const base=atkRun(1,'Stormtroopers',NM,good,null,no);if(!base){V(NM,'control: no se pudo montar el ataque');continue}
  if(!base.asks.some(k=>k==='upExp'+letter))V(NM,'al formar la reserva se ofrece gastar la carta');if(blacks(base)!==0)V(NM,'control: sin gastar la carta la reserva base no tiene dados negros ('+blacks(base)+')');
  {const u=base.R.state.units[base.a].upx;if(u&&u[NM])V(NM,'«may expend»: rechazar no la gasta')}
  const ru=atkRun(1,'Stormtroopers',NM,good,null,use);if(blacks(ru)!==2)V(NM,'contra '+good+': 2 dados mejoran a negro ('+blacks(ru)+')');
  {const u=ru.R.state.units[ru.a].upx;if(!u||u[NM]!=='X')V(NM,'se gasta (expend, permanente) ('+JSON.stringify(u)+')');if(!ru.EV.some(e=>e.up===NM&&/Anti-/.test(e.txt||'')))V(NM,'anuncia la ganancia de palabras clave de la reserva')}
  const rb=atkRun(1,'Stormtroopers',NM,bad,null,use);if(blacks(rb)!==0)V(NM,'contra '+bad+' no mejora dados ('+blacks(rb)+')');
  const pre1=atkRun(1,'Stormtroopers',NM,good,null,use,(S,a)=>{a.upx={[NM]:'X'}});if(pre1.asks.some(k=>k==='upExp'+letter))V(NM,'ya gastada: no se ofrece');
  const pre2=atkRun(1,'Stormtroopers',NM,good,null,use,(S,a)=>{a.upx={[NM]:'x'}});if(pre2.asks.some(k=>k==='upExp'+letter))V(NM,'agotada: no se ofrece');
  const df=atkRun(1,'Stormtroopers',null,good,NM,use);if(df.asks.some(k=>k==='upExp'+letter))V(NM,'«When this unit attacks»: el defensor con la carta no la usa');
  const none=atkRun(1,'Stormtroopers','Force Reflexes',good,null,use);if(none.asks.some(k=>k==='upExp'+letter))V(NM,'sin la carta no se ofrece')}
 cases++}

// ====== LOTE 31: Hit the Dirt (al defender contra un ataque a distancia, en Apply Dodge and Cover, gasta la carta: dados ROJOS en la reserva de Cobertura) ======
{const NM='Hit the Dirt';
 const terr=c=>S=>{S.terrain=[{id:'t1',poly:[[17,15],[26,15],[26,21],[17,21]],h:1,type:'obstacle',mv:'open',cover:c}]};
 const use=k=>/^upHtD/.test(k||'')?'use':undefined,no=k=>/^upHtD/.test(k||'')?'no':undefined;
 const rate=(ans)=>{let h=0,c=0,asked=0,spent=0;for(let sd=1;sd<=160;sd++){const r=atkRun(sd,'Stormtroopers',null,'Rebel Troopers',NM,ans,terr('light'));if(!r)continue;const af=r.EV.find(e=>e.t==='afterSurge');if(!af)continue;if(r.asks.includes('upHtD')){asked++;if(af.hits===0)V(NM,'sin impactos que cubrir no hay nada que tirar: no se ofrece (seed '+sd+')')}const cc=r.EV.find(e=>e.t==='coverCancel');h+=af.hits;c+=cc?cc.n:0;const u=r.R.state.units[r.d].upx;if(u&&u[NM]==='X')spent++}return {h,c,asked,spent,rt:c/h}};
 const ru=rate(use),rn=rate(no);
 if(!(ru.asked>20))V(NM,'se ofrece al defender con Cobertura ('+ru.asked+' veces)');
 if(ru.spent!==ru.asked)V(NM,'al usarla se gasta (expend, X) ('+ru.spent+'/'+ru.asked+')');if(rn.spent!==0)V(NM,'rechazar no la gasta ('+rn.spent+')');
 if(!(rn.rt>0.08&&rn.rt<0.26))V(NM,'control: Cobertura con dados blancos bloquea ~1/6 de los impactos ('+rn.rt.toFixed(2)+')');
 if(!(ru.rt>0.40&&ru.rt<0.60))V(NM,'con la carta la Cobertura tira dados ROJOS (bloquean ~3/6): '+ru.rt.toFixed(2));
 {let any=0;for(let sd=1;sd<=25;sd++){const r=atkRun(sd,'Stormtroopers',null,'Rebel Troopers',NM,use);if(r&&r.asks.includes('upHtD'))any++}if(any)V(NM,'sin Cobertura la carta no se ofrece ('+any+')')}
 const cnt=(pre,aUp,dUp)=>{let n=0;for(let sd=1;sd<=25;sd++){const r=atkRun(sd,'Stormtroopers',aUp,'Rebel Troopers',dUp,use,(S,a,d)=>{terr('light')(S);if(pre)pre(S,a,d)});if(r&&r.asks.includes('upHtD'))n++}return n};
 if(cnt(null,null,NM)<3)V(NM,'control: con Cobertura y la carta se ofrece');
 if(cnt((S,a,d)=>{d.tokens.jink=1},null,NM))V(NM,'con Jink la Cobertura ya es roja: no se ofrece');
 if(cnt((S,a,d)=>{d.upx={[NM]:'X'}},null,NM))V(NM,'gastada: no se ofrece');if(cnt((S,a,d)=>{d.upx={[NM]:'x'}},null,NM))V(NM,'agotada: no se ofrece');
 if(cnt(null,NM,null))V(NM,'solo la usa el DEFENSOR');if(cnt(null,null,'Force Reflexes'))V(NM,'sin la carta no se ofrece');
 cases++}

// ====== LOTE 32: Katarn Pattern Armor (si esta unidad fuera a sufrir 1 o más Heridas de un ataque que no es cuerpo a cuerpo, puede gastar la carta: sufre 1 Herida en su lugar) ======
{const NM='Katarn Pattern Armor';
 const use=k=>k==='upKat'?'use':undefined,no=k=>k==='upKat'?'no':undefined;
 let seen=0,okUse=0,okNo=0,two=0;const bad=[];
 for(let sd=1;sd<=120;sd++){
  const r0=atkRun(sd,'Stormtroopers',null,'Clone Commandos',NM,no);if(!r0)continue;
  const sm=r0.EV.find(e=>e.t==='atkSum');const asked=r0.asks.includes('upKat');
  if(sm&&sm.wounds>=2&&!asked)bad.push('seed '+sd+': ≥2 Heridas y no se ofrece');
  if(sm&&sm.wounds<2&&asked)bad.push('seed '+sd+': '+sm.wounds+' Heridas y se ofrece');
  if(!asked)continue;seen++;
  const u0=r0.R.state.units[r0.d].upx;if(u0&&u0[NM])bad.push('rechazar no gasta la carta');
  const w0=At.woundsOn(r0.R.state.units[r0.d]);
  const r1=atkRun(sd,'Stormtroopers',null,'Clone Commandos',NM,use);const w1=At.woundsOn(r1.R.state.units[r1.d]);const u1=r1.R.state.units[r1.d].upx;
  if(w1>=1&&w1<=1&&u1&&u1[NM]==='X')okUse++;else bad.push('seed '+sd+': al usarla sufre 1 Herida y la carta se gasta (heridas '+w1+', upx '+JSON.stringify(u1)+')');
  if(w0>=2)okNo++;else bad.push('seed '+sd+': sin usarla sufre todas ('+w0+')');
  if(!r1.EV.some(e=>e.up===NM&&/se gasta/.test(e.txt||'')))bad.push('anuncia el efecto')}
 if(seen<4)V(NM,'control: se alcanzan ≥2 Heridas en suficientes semillas ('+seen+')');bad.slice(0,4).forEach(m=>V(NM,m));
 // solo si la lleva el defensor; gastada/agotada no; sin la carta no
 const cnt=(pre,aUp,dUp)=>{let n=0;for(let sd=1;sd<=60;sd++){const r=atkRun(sd,'Stormtroopers',aUp,'Clone Commandos',dUp,no,pre);if(r&&r.asks.includes('upKat'))n++}return n};
 if(cnt(null,null,NM)<1)V(NM,'control: se ofrece');
 if(cnt((S,a,d)=>{d.upx={[NM]:'X'}},null,NM))V(NM,'gastada: no se ofrece');if(cnt((S,a,d)=>{d.upx={[NM]:'x'}},null,NM))V(NM,'agotada: no se ofrece');
 if(cnt(null,NM,null))V(NM,'solo la usa el DEFENSOR');if(cnt(null,null,'Force Reflexes'))V(NM,'sin la carta no se ofrece');
 cases++}

// ====== LOTE 33: Clairvoyance (al atacar o defender, en Reroll Dice puede gastar la carta: relanza TODOS sus dados; no puede modificar más la tirada) ======
{const NM='Clairvoyance';
 const FACES=['blank','hit','crit','surge','block'];
 // --- atacante ---
 {let n=0,same=0,tot=0,aimKept=0,aimN=0,xs=0,evOk=0;
  for(let sd=1;sd<=70;sd++){const r=atkRun(sd,'Stormtroopers',NM,'Rebel Troopers',null,k=>k==='upClair'?'use':undefined,(S,a)=>{a.tokens.aim=1});if(!r)continue;
   if(!r.asks.includes('upClair')){V(NM,'atacando se ofrece gastar la carta (seed '+sd+')');break}
   n++;const rolls=r.EV.filter(e=>e.t==='roll');const o=rolls[0],re=rolls.find(e=>e.re);
   if(!re){V(NM,'tras gastarla se relanzan los dados');break}
   if(re.dice.length!==o.dice.length)V(NM,'relanza TODOS los dados ('+re.dice.length+' de '+o.dice.length+')');
   if(!re.dice.every(f=>FACES.includes(f)))V(NM,'caras válidas');
   o.dice.forEach((f,i)=>{tot++;if(re.dice[i]===f)same++});
   const u=r.R.state.units[r.a].upx;if(u&&u[NM]==='X')xs++;
   aimN++;if(r.R.state.units[r.a].tokens.aim===1)aimKept++;
   if(r.EV.some(e=>e.up===NM&&/relanza/.test(e.txt||'')))evOk++}
  if(!(n>=60))V(NM,'control: ataques montados ('+n+')');
  if(xs!==n)V(NM,'se gasta (expend, X) ('+xs+'/'+n+')');if(evOk!==n)V(NM,'anuncia el relanzamiento');
  const rt=same/tot;if(!(rt>0.28&&rt<0.62))V(NM,'se relanzan todos los dados: la fracción de caras repetidas debe ser ~0.4 con dados blancos ('+rt.toFixed(2)+')');
  if(aimKept!==aimN)V(NM,'«no puede modificar más la tirada»: tras Clairvoyance no se gasta Aim ('+aimKept+'/'+aimN+')')}
 // --- rechazar no la gasta; solo la propia unidad; gastada/agotada no ---
 const cnt=(pre,aUp,dUp,kind)=>{let c=0;for(let sd=1;sd<=15;sd++){const r=atkRun(sd,'Stormtroopers',aUp,'Rebel Troopers',dUp,k=>k===kind?'no':undefined,pre);if(r&&r.asks.includes(kind))c++}return c};
 if(cnt(null,NM,null,'upClair')<10)V(NM,'control: atacando se ofrece');
 if(cnt((S,a)=>{a.upx={[NM]:'X'}},NM,null,'upClair'))V(NM,'gastada: no se ofrece');if(cnt((S,a)=>{a.upx={[NM]:'x'}},NM,null,'upClair'))V(NM,'agotada: no se ofrece');
 if(cnt(null,null,NM,'upClair'))V(NM,'el defensor no usa la oferta de atacante');if(cnt(null,'Force Reflexes',null,'upClair'))V(NM,'sin la carta no se ofrece');
 {const r=atkRun(1,'Stormtroopers',NM,'Rebel Troopers',null,k=>k==='upClair'?'no':undefined);const u=r.R.state.units[r.a].upx;if(u&&u[NM])V(NM,'rechazar no la gasta')}
 // --- defensor ---
 {let n=0,xs=0,evOk=0,same=0,tot=0;for(let sd=1;sd<=40;sd++){let orig=null;const r=atkRun(sd,'Stormtroopers',null,'Rebel Troopers',NM,(k,q)=>{if(k==='upClairD'){orig=((q.data&&q.data.txt||'').match(/sacado ([^.]*)\./)||[])[1];return 'use'}});if(!r)continue;if(!r.asks.includes('upClairD'))continue;n++;const u=r.R.state.units[r.d].upx;if(u&&u[NM]==='X')xs++;if(r.EV.some(e=>e.up===NM&&/defensa/.test(e.txt||'')))evOk++;const dd=r.EV.filter(e=>e.t==='defense');if(!dd.length)V(NM,'hay tirada de defensa');else if(orig){const o=orig.split(',').map(x=>x.trim()),nw=dd[dd.length-1].dice;if(o.length!==nw.length)V(NM,'relanza TODOS los dados de defensa ('+o.length+' → '+nw.length+')');o.forEach((f,i)=>{tot++;if(nw[i]===f)same++})}}
  if(tot>=20){const rt=same/tot;if(!(rt>0.3&&rt<0.75))V(NM,'defensa: relanzar todos los dados (blancos de defensa repiten cara ~0.5); fracción '+rt.toFixed(2)+' ('+tot+' dados)')}else V(NM,'control: pocos dados de defensa comparables ('+tot+')')
  if(n<8)V(NM,'defendiendo se ofrece gastar la carta ('+n+')');if(xs!==n)V(NM,'defensor: se gasta (X) ('+xs+'/'+n+')');if(evOk!==n)V(NM,'defensor: anuncia el relanzamiento de dados de defensa')}
 if(cnt(null,null,NM,'upClairD')<8)V(NM,'control: defendiendo se ofrece');
 if(cnt((S,a,d)=>{d.upx={[NM]:'X'}},null,NM,'upClairD'))V(NM,'defensor gastada: no se ofrece');
 if(cnt(null,NM,null,'upClairD'))V(NM,'el atacante no usa la oferta de defensor');
 cases++}

// ====== LOTE 34: Academy Trained, Proven Tactician, General of the Republic (Doctrine) ======
{const Mi=require(J+'/mission.js');
 const kv=(S,h,n)=>At.kwVal(At.ukw(D,S.units[h]),n);
 const panic=(S,h,sup)=>{S.units[h].tokens.suppression=sup;return Mi.panicked(D,S.units[h],S)};
 // Academy Trained: +1 Coraje; gana Exemplar, Inspire 1 y [card action] Strategize 1
 {const NM='Academy Trained';const [S,h]=mk('Empire','Imperial Officer',NM,[['Stormtroopers',60,0]],{allies:[['Stormtroopers',8,0],['Stormtroopers',20,90]]});const [S0,h0]=mk('Empire','Imperial Officer','Force Reflexes',[['Stormtroopers',60,0]]);
  if(panic(S,h,5)||!panic(S,h,6))V(NM,'+1 Coraje: Coraje 3 → Pánico con 6 Supresión, no con 5 (base 2: 4)');if(!panic(S0,h0,4)||panic(S0,h0,3))V(NM,'control: sin la carta Coraje 2 → Pánico con 4');
  const k=At.ukw(D,S.units[h]);if(!k.includes('Exemplar'))V(NM,'gana Exemplar');if(kv(S,h,'Inspire')!==kv(S0,h0,'Inspire')+1)V(NM,'gana Inspire 1 (suma a la que ya tiene): '+kv(S0,h0,'Inspire')+' → '+kv(S,h,'Inspire'));
  S.units[h].tokens.suppression=0;const a0=S.cur.actions;const R=E.apply(D,S,{t:'ucard',p:0,uid:h,name:'Strategize'});if(R.error)V(NM,'«Strategize» disponible: '+R.error);else{if(R.state.cur.actions!==a0-1)V(NM,'[card action]: gasta 1 acción');const pd=R.state.pend&&R.state.pend[0];if(!pd||pd.max!==1)V(NM,'Strategize 1: elige 1 aliada');else{const al=S.players[0].units.slice(1);if(!pd.cand.includes(al[0])||pd.cand.includes(al[1]))V(NM,'aliada a Range 2 sí, a más de Range 2 no');const T=pick(R,[al[0]]).state;if(tok(T,al[0],'aim')!==1||tok(T,al[0],'dodge')!==1)V(NM,'la elegida gana Aim y Dodge')}}
  if(!E.apply(D,S0,{t:'ucard',p:0,uid:h0,name:'Strategize'}).error)V(NM,'sin la carta no hay Strategize')}
 // Proven Tactician: +1 Coraje; gana [card action] Quick Thinking y Exemplar
 {const NM='Proven Tactician';const [S,h]=mk('Rebel','Rebel Officer',NM,[['Stormtroopers',60,0]]);const [S0,h0]=mk('Rebel','Rebel Officer','Force Reflexes',[['Stormtroopers',60,0]]);
  if(panic(S,h,5)||!panic(S,h,6))V(NM,'+1 Coraje: Coraje 3 → Pánico con 6 Supresión, no con 5');if(!panic(S0,h0,4)||panic(S0,h0,3))V(NM,'control: sin la carta Coraje 2 → Pánico con 4');
  if(!At.ukw(D,S.units[h]).includes('Exemplar'))V(NM,'gana Exemplar');
  S.units[h].tokens.suppression=0;const a0=S.cur.actions,a1=tok(S,h,'aim'),d1=tok(S,h,'dodge');const R=E.apply(D,S,{t:'ucard',p:0,uid:h,name:'Quick Thinking'});if(R.error)V(NM,'«Quick Thinking» disponible: '+R.error);else{if(R.state.cur.actions!==a0-1)V(NM,'[card action]: gasta 1 acción ('+a0+' → '+R.state.cur.actions+')');if(tok(R.state,h,'aim')!==a1+1||tok(R.state,h,'dodge')!==d1+1)V(NM,'Quick Thinking: la unidad gana 1 Aim y 1 Dodge')}
  if(!E.apply(D,S0,{t:'ucard',p:0,uid:h0,name:'Quick Thinking'}).error)V(NM,'sin la carta no hay Quick Thinking')}
 // General of the Republic: gana [card action] Bolster 2, Direct: Clone Trooper e Inspire 1
 {const NM='General of the Republic';const [S,h]=mk('Republic','Jedi Knight General',NM,[['Stormtroopers',60,0]],{allies:[['Rebel Troopers',8,0],['Rebel Troopers',8,120],['Rebel Troopers',8,240],['Rebel Troopers',20,300]]});const al=S.players[0].units.slice(1);const [S0,h0]=mk('Republic','Jedi Knight General','Force Reflexes',[['Stormtroopers',60,0]]);
  const k=At.ukw(D,S.units[h]);if(!k.includes('Direct: Clone Trooper'))V(NM,'gana Direct: Clone Trooper ('+k.join(',')+')');if(kv(S,h,'Inspire')!==(kv(S0,h0,'Inspire')||0)+1)V(NM,'gana Inspire 1 ('+kv(S,h,'Inspire')+')');
  const a0=S.cur.actions;const R=E.apply(D,S,{t:'ucard',p:0,uid:h,name:'Bolster'});if(R.error)V(NM,'«Bolster» disponible: '+R.error);else{if(R.state.cur.actions!==a0-1)V(NM,'[card action]: gasta 1 acción');const pd=R.state.pend&&R.state.pend[0];if(!pd)V(NM,'pide elegir aliadas');else{if(pd.max!==2)V(NM,'Bolster 2: hasta 2 unidades ('+pd.max+')');if(pd.cand.includes(al[3]))V(NM,'a más de Range 2 no es candidata');const T=pick(R,[al[0],al[1]]).state;if(tok(T,al[0],'surge')!==1||tok(T,al[1],'surge')!==1)V(NM,'cada elegida gana 1 Surge');if(tok(T,al[2],'surge')!==0)V(NM,'solo las elegidas')}}
  if(!E.apply(D,S0,{t:'ucard',p:0,uid:h0,name:'Bolster'}).error)V(NM,'sin la carta no hay Bolster')}
 cases++}

// ====== LOTE 35: Imperial March (2º Move de la Activación: +1 Velocidad; al hacer un Move puede gastar la carta: gana Charge hasta el final de su Activación) ======
{const NM='Imperial March';
 const mv=(up,dx,ex,pre)=>{const [S,h]=mk('Empire','Stormtroopers',up,[['Rebel Troopers',60,0]]);const u=S.units[h];if(pre)pre(S,u);const a0=S.cur.actions;const r=E.apply(D,S,Object.assign({t:'move',p:0,uid:h,speed:2,pos:u.minis.map(m=>({x:m.x+dx,y:m.y,ang:0}))},ex||{}));return {r,S,h,a0}};
 const second=(S,u)=>{S.cur.nMoves=1;S.cur.done=['move']};
 // +1 Velocidad en el segundo Move
 {const c1=mv(NM,7,{speed:3});if(!c1.r.error)V(NM,'el PRIMER Move no recibe +1 Velocidad');
  const c2=mv(NM,7,{speed:3},second);if(c2.r.error)V(NM,'el segundo Move tiene Velocidad 3: '+c2.r.error);
  const c3=mv('Force Reflexes',7,{speed:3},second);if(!c3.r.error)V(NM,'control: sin la carta el segundo Move no llega a Velocidad 3');
  const c4=mv(NM,7,{speed:4},second);if(!c4.r.error)V(NM,'+1 (no +2): Velocidad 4 imposible')}
 // gastar la carta: Charge hasta el final de la Activación, carta gastada (expend)
 {const m=mv(NM,4,{march:true,speed:2});if(m.r.error)V(NM,'gastar la carta en un Move: '+m.r.error);else{const u=m.r.state.units[m.h];if(!u.upx||u.upx[NM]!=='X')V(NM,'se gasta (expend, X) ('+JSON.stringify(u.upx)+')');if(!At.ukw(D,u).includes('Charge'))V(NM,'gana Charge');if(m.r.state.cur.actions!==m.a0-1)V(NM,'el Move gasta 1 acción')}
  const u2=mv(NM,4,{speed:2});const uu=u2.r.state&&u2.r.state.units[u2.h];if(uu&&(uu.upx&&uu.upx[NM]))V(NM,'«you may expend»: sin pedirlo no se gasta');if(uu&&At.ukw(D,uu).includes('Charge'))V(NM,'sin gastar no hay Charge');
  const sp=mv(NM,4,{march:true,speed:2},(S,u)=>{u.upx={[NM]:'X'}});if(!sp.r.error)V(NM,'gastada: no se puede usar otra vez');
  const nc=mv('Force Reflexes',4,{march:true,speed:2});if(!nc.r.error)V(NM,'sin la carta no se puede gastar');
  const pv=mv(NM,0,{march:true,pivot:true,ang:0});if(!pv.r.error)V(NM,'«Move action»: no aplica a un Pivot')}
 cases++}

// ====== LOTE 36: Viper Recon Droid (gana [card action] Observe 2) ======
{const NM='Viper Recon Droid';
 const [S,h,fo]=mk('Separatist','B1 Battle Droids',NM,[['Rebel Troopers',16,0],['Rebel Troopers',16,120],['Rebel Troopers',16,240],['Rebel Troopers',24,60]]);const a0=S.cur.actions;
 const R=E.apply(D,S,{t:'ucard',p:0,uid:h,name:'Observe'});
 if(R.error)V(NM,'«Observe» disponible: '+R.error);else{
  if(R.state.cur.actions!==a0-1)V(NM,'[card action]: gasta 1 acción ('+a0+' → '+R.state.cur.actions+')');
  const pd=R.state.pend&&R.state.pend[0];if(!pd)V(NM,'pide elegir enemigos');else{
   if(pd.max!==1)V(NM,'Observe X: elige UNA unidad enemiga (max='+pd.max+'); la elegida gana X fichas');if(!pd.cand.includes(fo[0]))V(NM,'enemigo a Range 3 es candidato');if(pd.cand.includes(fo[3]))V(NM,'enemigo a más de Range 3 no es candidato');
   const T=pick(R,[fo[0]]).state;if(tok(T,fo[0],'observation')!==2)V(NM,'Observe 2: la elegida gana 2 Observation ('+tok(T,fo[0],'observation')+')');if(tok(T,fo[1],'observation')+tok(T,fo[2],'observation')+tok(T,fo[3],'observation')!==0)V(NM,'solo la elegida')}}
 const [S0,h0]=mk('Separatist','B1 Battle Droids','Force Reflexes',[['Rebel Troopers',16,0]]);if(!E.apply(D,S0,{t:'ucard',p:0,uid:h0,name:'Observe'}).error)V(NM,'sin la carta no hay Observe');
 cases++}

// ====== LOTE 37: Imperial Probe Droid (al declarar un ataque contra un enemigo con Observation: gasta 1 y agota la carta → gana 1 Aim; [free action] Observe 1) ======
{const NM='Imperial Probe Droid';
 const use=k=>k==='probeDroid'?'use':undefined,no=k=>k==='probeDroid'?'no':undefined;
 const obs=n=>(S,a,d)=>{d.tokens.observation=n};
 let seen=0;
 for(let sd=1;sd<=12;sd++){
  const r=atkRun(sd,'Stormtroopers',NM,'Rebel Troopers',null,use,obs(2));if(!r)continue;
  if(!r.asks.includes('probeDroid')){V(NM,'defensor con Observation: se ofrece (seed '+sd+')');break}seen++;
  const ev=r.EV.find(e=>e.up===NM);if(!ev)V(NM,'anuncia el efecto');
  const u=r.R.state.units[r.a].upx;if(!u||u[NM]!=='x')V(NM,'«exhaust this card»: se AGOTA (x), no se gasta ('+JSON.stringify(u)+')');
    const r0=atkRun(sd,'Stormtroopers',NM,'Rebel Troopers',null,no,obs(2));const u0=r0.R.state.units[r0.a].upx;if(u0&&u0[NM])V(NM,'rechazar no agota la carta');}
 if(!seen)V(NM,'control: pruebas ejecutadas');
 // Aim ganado: comparar con el mismo ataque sin la carta (misma semilla): el atacante gana exactamente 1 Aim más (si no se gasta) → comprobar la ficha tras ofrecer: se mide con un atacante que no pueda gastarlo
 {const r=atkRun(1,'Stormtroopers',NM,'Rebel Troopers',null,use,obs(1));const rr=atkRun(1,'Stormtroopers','Force Reflexes','Rebel Troopers',null,null,obs(1));const g=r.R.state.units[r.a].tokens.aim||0,g0=rr.R.state.units[rr.a].tokens.aim||0;if(g<g0)V(NM,'el atacante gana 1 Aim ('+g0+' → '+g+')')}
 const cnt=(pre,aUp,dUp,kind)=>{let n=0;for(let sd=1;sd<=8;sd++){const r=atkRun(sd,'Stormtroopers',aUp,'Rebel Troopers',dUp,no,pre);if(r&&r.asks.includes(kind||'probeDroid'))n++}return n};
 if(cnt(obs(0),NM,null))V(NM,'sin Observation en el defensor no se ofrece');
 if(cnt((S,a,d)=>{d.tokens.observation=1;a.upx={[NM]:'x'}},NM,null))V(NM,'agotada: no se ofrece');
 if(cnt(obs(1),null,NM))V(NM,'solo el ATACANTE con la carta');if(cnt(obs(1),'Force Reflexes',null))V(NM,'sin la carta no se ofrece');
 // [free action] Observe 1
 {const [S,h,fo]=mk('Empire','Stormtroopers',NM,[['Rebel Troopers',16,0],['Rebel Troopers',24,90]]);const a0=S.cur.actions;const R=E.apply(D,S,{t:'ucard',p:0,uid:h,name:'Observe'});
  if(R.error)V(NM,'«Observe» disponible: '+R.error);else{if(R.state.cur.actions!==a0)V(NM,'[free action]: no gasta acciones');const pd=R.state.pend&&R.state.pend[0];if(!pd)V(NM,'pide elegir enemigo');else{if(!pd.cand.includes(fo[0])||pd.cand.includes(fo[1]))V(NM,'enemigo a Range 3 sí, más lejos no');const T=pick(R,[fo[0]]).state;if(tok(T,fo[0],'observation')!==1)V(NM,'Observe 1: 1 Observation')}}}
 cases++}

// ====== LOTE 38: Hound & Grizzer (gana [card action] Observe 4), Iden's ID10 Seeker Droid (Counterpart: [card action] Observe 1) ======
for(const [NM,fac,unit,X] of [['Hound & Grizzer','Republic','LAAT/LE Patrol Transport',4],["Iden's ID10 Seeker Droid",'Empire','Iden Versio',1]]){
 const [S,h,fo]=mk(fac,unit,NM,[['Rebel Troopers',16,0],['Rebel Troopers',16,120],['Rebel Troopers',16,240],['Rebel Troopers',24,60]]);const a0=S.cur.actions;
 const R=E.apply(D,S,{t:'ucard',p:0,uid:h,name:'Observe'});
 if(R.error)V(NM,'«Observe» disponible: '+R.error);else{
  if(R.state.cur.actions!==a0-1)V(NM,'[card action]: gasta 1 acción ('+a0+' → '+R.state.cur.actions+')');
  const pd=R.state.pend&&R.state.pend[0];if(!pd)V(NM,'pide elegir enemigos');else{
   if(pd.max!==1)V(NM,'Observe X: elige UNA unidad enemiga (max='+pd.max+')');if(!pd.cand.includes(fo[0]))V(NM,'enemigo a Range 3 es candidato');if(pd.cand.includes(fo[3]))V(NM,'enemigo a más de Range 3 no es candidato');
   const T=pick(R,[fo[0]]).state;if(tok(T,fo[0],'observation')!==X)V(NM,'Observe '+X+': la elegida gana '+X+' Observation ('+tok(T,fo[0],'observation')+')');if(tok(T,fo[1],'observation')+tok(T,fo[2],'observation')+tok(T,fo[3],'observation')!==0)V(NM,'solo la elegida')}}
 const [S0,h0]=mk(fac,unit,'Force Reflexes',[['Rebel Troopers',16,0]]);if(!E.apply(D,S0,{t:'ucard',p:0,uid:h0,name:'Observe'}).error)V(NM,'sin la carta no hay Observe');
 cases++}

// ====== LOTE 39: C-3PO (Counterpart de R2-D2; [card action] Calculate Odds, [free action] Distract) ======
for(const NM of ['C-3PO','C-3PO Human Cyborg Relations','C-3PO Human Cyborg Relations (GAR)']){const fac=NM.includes('GAR')?'Republic':'Rebel';
 {const [S,h,fo]=mk(fac,'R2-D2',NM,[['Stormtroopers',60]],{allies:[['Rebel Troopers',9,0],['Rebel Troopers',9,120],['Swoop Bike Riders',9,240],['Rebel Troopers',20,300]]});const al=S.players[0].units.slice(1);const a0=S.cur.actions;
  const R=act(S,h,'Calculate Odds');
  if(R.error)V(NM,'«Calculate Odds» disponible: '+R.error);else{
   if(R.state.cur.actions!==a0-1)V(NM,'[card action]: gasta 1 acción ('+a0+' → '+R.state.cur.actions+')');
   const pd=R.state.pend&&R.state.pend[0];if(!pd)V(NM,'pide elegir unidad aliada');else{
    if(pd.max!==1)V(NM,'elige UNA unidad (max='+pd.max+')');
    if(!pd.cand.includes(al[0])||!pd.cand.includes(al[1]))V(NM,'Trooper aliado a Range 2 es candidato');
    if(pd.cand.includes(al[2]))V(NM,'una unidad que no es Trooper (vehículo) no es candidata');
    if(pd.cand.includes(al[3]))V(NM,'Trooper aliado a más de Range 2 no es candidato');
    if(pd.cand.includes(fo[0]))V(NM,'un enemigo no es candidato');
    const T=pick(R,[al[0]]).state;
    if(tok(T,al[0],'aim')!==1||tok(T,al[0],'dodge')!==1||tok(T,al[0],'suppression')!==1)V(NM,'la elegida gana 1 Aim, 1 Dodge y 1 Supresión ('+tok(T,al[0],'aim')+','+tok(T,al[0],'dodge')+','+tok(T,al[0],'suppression')+')');
    if(tok(T,al[1],'aim')+tok(T,al[1],'dodge')+tok(T,al[1],'suppression')!==0)V(NM,'solo la elegida')}}
  cases++}
 {const [S,h,fo]=mk(fac,'R2-D2',NM,[['Stormtroopers',9],['Stormtroopers',20,120]]);const a0=S.cur.actions;
  const R=act(S,h,'Distract');
  if(R.error)V(NM,'«Distract» disponible: '+R.error);else{
   if(R.state.cur.actions!==a0)V(NM,'[free action]: no gasta acción ('+a0+' → '+R.state.cur.actions+')');
   const pd=R.state.pend&&R.state.pend[0];if(!pd)V(NM,'Distract pide elegir enemigo');else{
    if(!pd.cand.includes(fo[0]))V(NM,'enemigo Trooper a Range 2 es candidato');if(pd.cand.includes(fo[1]))V(NM,'enemigo a más de Range 2 no es candidato');
    const T=pick(R,[fo[0]]).state;if(!(T.distract||[]).some(d=>d.src===h&&d.tgt===fo[0]))V(NM,'Distract: el enemigo elegido debe atacar a la unidad que la usó')}}
  const [S0,h0]=mk(fac,'R2-D2','Force Reflexes',[['Stormtroopers',9]]);if(!act(S0,h0,'Calculate Odds').error)V(NM,'sin la carta no hay Calculate Odds');
  cases++}}

// ====== LOTE 40: Sabine Wren (mejora): [free action] si no hay fichas Graffiti aliadas, coloca 1 a Range 1, en LOS y tocando terreno que no sea de área ======
{const NM='Sabine Wren';
 const mkS=(up)=>{const [S,h]=mk('Rebel','Clan Wren Veterans',up,[['Stormtroopers',40,0]]);S.terrain=[{id:'t1',poly:[[13,8],[15,8],[15,12],[13,12]],h:2,type:'obstacle',mv:'open',cover:'heavy'},{id:'t2',poly:[[8,17],[12,17],[12,19],[8,19]],h:2,type:'obstacle',mv:'open',cover:'heavy'}];return [S,h]};
 const gr=(S,h,x,y)=>E.apply(D,S,{t:'graffiti',p:0,uid:h,pos:{x,y}});
 {const [S,h]=mkS(NM);const a0=S.cur.actions;
  const ok=gr(S,h,13.4,10);
  if(ok.error)V(NM,'colocar Graffiti a Range 1, en LOS, tocando terreno: '+ok.error);else{
   if(ok.state.cur.actions!==a0)V(NM,'[free action]: no gasta acción ('+a0+' → '+ok.state.cur.actions+')');
   if(!(ok.state.objs||[]).some(o=>o.gr&&o.owner===0))V(NM,'queda 1 ficha Graffiti aliada en el campo');
   if(!gr(ok.state,h,13.4,11.2).error)V(NM,'con una ficha Graffiti aliada ya en el campo no se puede colocar otra')}
  if(!gr(S,h,30,10).error)V(NM,'a más de Range 1 se rechaza');if(!gr(S,h,10,17.4).error)V(NM,'tocando terreno pero a más de Range 1 (≈7) se rechaza');
  if(!gr(S,h,10,14).error)V(NM,'sin tocar terreno se rechaza');
  const S2=JSON.parse(JSON.stringify(S));(S2.objs=S2.objs||[]).push({id:'grx',gr:true,owner:0,x:30,y:30,r:0.5});if(!gr(S2,h,13.4,10).error)V(NM,'si ya hay una ficha Graffiti aliada (en cualquier punto) no se puede colocar otra');
  const S3=JSON.parse(JSON.stringify(S));S3.objs=[{id:'gre',gr:true,owner:1,x:30,y:30,r:0.5}];if(gr(S3,h,13.4,10).error)V(NM,'una ficha Graffiti ENEMIGA no impide colocarla');
  const [S0,h0]=mk('Rebel','Clan Wren Veterans','Force Reflexes',[['Stormtroopers',40,0]]);S0.terrain=S.terrain;if(!gr(S0,h0,13.4,10).error)V(NM,'sin la carta no hay Graffiti')}
 cases++}

// ====== LOTE 41: Force Pike Warrior / (Attack) (al hacer un Move / Attack se puede voltear la carta antes de colocar la Herramienta / antes de Declarar Defensores) ======
{const hasUp=(S,h,n)=>(S.units[h].upgrades||[]).some(i=>D.upgrades[i].name===n);
 const mv=(up,flip)=>{const [S,h]=mk('Separatist','Geonosian Warriors',up,[['Stormtroopers',60,0]]);const u=S.units[h];u.minis.forEach((m,k)=>{m.x=10+(k%3)*1.2;m.y=10+Math.floor(k/3)*1.2});const r=E.apply(D,S,{t:'move',p:0,uid:h,speed:2,pos:u.minis.map(m=>({x:m.x+3,y:m.y,ang:0})),flip});return {r,S,h}};
 const at=(up,flip)=>{const [S,h,fo]=mk('Separatist','Geonosian Warriors',up,[['Stormtroopers',12,0]]);const ch=At.autoChoices(D,S,h,fo[0]);let r=E.apply(D,S,{t:'attack',p:0,uid:h,target:fo[0],choices:ch,flip});let nn=0;while(!r.error&&r.state.pend&&r.state.pend[0]&&nn++<30){const pd=r.state.pend[0];r=E.apply(D,r.state,{t:'decide',p:pd.p,choice:pd.opts?pd.opts[0]:undefined,uids:pd.cand?[pd.cand[0]]:undefined})}return {r,S,h}};
 {const NM='Force Pike Warrior';
  let o=mv(NM,[NM]);if(o.r.error)V(NM,'Move con voltear: '+o.r.error);else{if(!hasUp(o.r.state,o.h,'Force Pike Warrior (Attack)')||hasUp(o.r.state,o.h,'Force Pike Warrior'))V(NM,'al voltear en un Move la carta pasa a su cara «(Attack)»')}
  o=mv(NM,undefined);if(o.r.error)V(NM,'Move sin voltear: '+o.r.error);else if(!hasUp(o.r.state,o.h,'Force Pike Warrior')||hasUp(o.r.state,o.h,'Force Pike Warrior (Attack)'))V(NM,'sin decidir voltear la carta no cambia (es opcional)');
  o=at(NM,[NM]);if(!o.r.error)V(NM,'esta cara solo se voltea al hacer un Move, no un Attack')}
 {const NM='Force Pike Warrior (Attack)';
  let o=at(NM,[NM]);if(o.r.error)V(NM,'Attack con voltear: '+o.r.error);else{if(!hasUp(o.r.state,o.h,'Force Pike Warrior')||hasUp(o.r.state,o.h,'Force Pike Warrior (Attack)'))V(NM,'al voltear en un Attack la carta pasa a la cara «Force Pike Warrior»')}
  o=at(NM,undefined);if(o.r.error)V(NM,'Attack sin voltear: '+o.r.error);else if(!hasUp(o.r.state,o.h,'Force Pike Warrior (Attack)'))V(NM,'sin decidir voltear la carta no cambia');
  o=mv(NM,[NM]);if(!o.r.error)V(NM,'esta cara solo se voltea al hacer un Attack, no un Move')}
 cases+=2}

// ====== LOTE 42: Battle Shield Wookiee (Defensive/Offensive), DC-17m ICWS (Config/Sniper Config): «al inicio de la Activación puedes voltear esta carta» ======
{const nameOf=i=>D.upgrades[i].name;
 const ups=(S,h)=>(S.units[h].upgrades||[]).map(nameOf);
 const pairs=[['Battle Shield Wookiee (Defensive)','Battle Shield Wookiee (Offensive)','Rebel','Wookiee Warriors'],['Battle Shield Wookiee (Offensive)','Battle Shield Wookiee (Defensive)','Rebel','Wookiee Warriors'],['DC-17m ICWS Config','DC-17m ICWS Sniper Config','Republic','Clone Commandos'],['DC-17m ICWS Sniper Config','DC-17m ICWS Config','Republic','Clone Commandos']];
 for(const [NM,OTH,fac,unit] of pairs){
  for(const ch of ['flip','skip']){
   const [S,h]=mk(fac,unit,NM,[['Stormtroopers',60,0]]);const R=startAct(S,h);
   if(R.error){V(NM,'activar: '+R.error);continue}
   const pd=R.state.pend&&R.state.pend.find(p=>p.opts&&p.opts.includes('flip'));
   if(!pd){V(NM,'al inicio de la Activación se ofrece voltear la carta');continue}
   const T=E.apply(D,R.state,{t:'decide',p:pd.p,choice:ch});if(T.error){V(NM,'decidir: '+T.error);continue}
   const L=ups(T.state,h);
   if(ch==='flip'&&(!L.includes(OTH)||L.includes(NM)))V(NM,'voltear: la carta pasa a «'+OTH+'» ('+L.join(',')+')');
   if(ch==='skip'&&(!L.includes(NM)||L.includes(OTH)))V(NM,'no voltear: la carta no cambia ('+L.join(',')+')');
   if(ch==='flip'&&/Battle Shield/.test(NM)){const TS=JSON.parse(JSON.stringify(T.state));TS.cur.needRally=false;TS.pend=[];const uu=TS.units[h];const mr=E.apply(D,TS,{t:'move',p:0,uid:h,speed:2,pos:uu.minis.map(m=>({x:m.x+3,y:m.y,ang:0}))});const defNow2=/Defensive/.test(OTH);if(defNow2&&!mr.error)V(NM,'tras voltear a Defensive la Velocidad máxima baja 1 (Speed 2 rechazado)');if(!defNow2&&mr.error)V(NM,'tras voltear a Offensive recupera la Velocidad 2 ('+mr.error+')');const kw=At.ukw(D,T.state.units[h]);const defNow=/Defensive/.test(OTH);if(defNow!==kw.some(k=>/^Armor 1$/i.test(k)))V(NM,'la cara Defensive concede Armor 1 y la Offensive no ('+OTH+': '+kw.join(',')+')')}}
  cases++}
 // Defensive: reduce su Velocidad máxima en 1; Offensive no
 for(const [NM,expectErr] of [['Battle Shield Wookiee (Defensive)',true],['Battle Shield Wookiee (Offensive)',false]]){
  const [S,h]=mk('Rebel','Wookiee Warriors',NM,[['Stormtroopers',60,0]]);const u=S.units[h];const base=D.units[u.def].speed;
  const r=E.apply(D,S,{t:'move',p:0,uid:h,speed:base,pos:u.minis.map(m=>({x:m.x+(base===1?1.5:3),y:m.y,ang:0}))});
  if(expectErr&&!r.error)V(NM,'Defensive: Velocidad máxima −1 (Speed '+base+' debe rechazarse)');
  if(!expectErr&&r.error)V(NM,'Offensive: Speed '+base+' permitida ('+r.error+')')}
}

// ====== LOTE 43: J-19 Bo-Rifle Staff/Blaster (Reconfigure al recuperar; Staff: Charge), Cassian Andor Sniper Config/Black Ops (voltear al ser derrotadas miniaturas; Courage, Low Profile, Secret Mission, Uncanny Luck) ======
{const nameOf=i=>D.upgrades[i].name;const ups=(S,h)=>(S.units[h].upgrades||[]).map(nameOf);
 for(const [NM,OTH] of [['J-19 Bo-Rifle Staff','J-19 Bo-Rifle Blaster'],['J-19 Bo-Rifle Blaster','J-19 Bo-Rifle Staff']]){
  for(const ch of ['flip','skip']){
   const [S,h]=mk('Empire','Agent Kallus',NM,[['Rebel Troopers',60,0]]);
   const R=E.apply(D,S,{t:'recover',p:0,uid:h});if(R.error){V(NM,'Recover: '+R.error);continue}
   const pd=R.state.pend&&R.state.pend.find(p=>p.opts&&p.opts.includes('flip'));if(!pd){V(NM,'Reconfigure: al recuperar se ofrece voltear la carta');continue}
   const T=E.apply(D,R.state,{t:'decide',p:pd.p,choice:ch});const L=ups(T.state,h);
   if(ch==='flip'&&(!L.includes(OTH)||L.includes(NM)))V(NM,'voltear: la carta pasa a «'+OTH+'» ('+L.join(',')+')');
   if(ch==='skip'&&(!L.includes(NM)||L.includes(OTH)))V(NM,'no voltear: no cambia ('+L.join(',')+')')}
  cases++}
 // Recover sin la carta no ofrece volteo
 {const [S,h]=mk('Empire','Agent Kallus','Force Reflexes',[['Rebel Troopers',60,0]]);const R=E.apply(D,S,{t:'recover',p:0,uid:h});if(!R.error&&R.state.pend&&R.state.pend.some(p=>p.opts&&p.opts.includes('flip')))V('J-19 Bo-Rifle','sin la carta no se ofrece Reconfigure')}
 // Cassian Andor: volteo al ser derrotada(s) miniatura(s) (solo la cara Sniper Config)
 for(const [NM,OTH,hasClause] of [['Cassian Andor (Sniper Config)','Cassian Andor (Black Ops)',true],['Cassian Andor (Black Ops)','Cassian Andor (Sniper Config)',false]]){
  for(const ch of ['flip','skip']){let found=0,askedNoDown=0;
   for(let seed=1;seed<=40&&found<1;seed++){
    const r=atkRun(seed,'Stormtroopers',null,'Rebel Troopers',NM,(k,q)=>q.eff==='upFlip'?ch:undefined);if(!r)continue;
    const down=r.EV.some(e=>e.t==='down'&&e.unit===r.d);const asked=r.asks.includes('upFlip');
    if(asked&&!down)askedNoDown++;
    if(down){found++;
     if(hasClause&&!asked)V(NM,'al ser derrotada(s) miniatura(s) se ofrece voltear (seed '+seed+')');
     if(!hasClause&&asked)V(NM,'esta cara no tiene la cláusula de volteo y no debe ofrecerlo');
     const L=ups(r.R.state,r.d);
     if(hasClause&&asked){if(ch==='flip'&&(!L.includes(OTH)||L.includes(NM)))V(NM,'voltear: pasa a «'+OTH+'» ('+L.join(',')+')');if(ch==='skip'&&!L.includes(NM))V(NM,'no voltear: no cambia')}}}
   if(!found)V(NM,'control: ningún ataque derrotó miniaturas en 40 semillas');if(askedNoDown)V(NM,'se ofreció voltear sin miniaturas derrotadas')}
  cases++}
 {const [S,h]=mk('Rebel','Rebel Troopers','Cassian Andor (Sniper Config)',[['Stormtroopers',60,0]]);const kw=At.ukw(D,S.units[h]);
  if(!kw.some(k=>/^Low Profile$/i.test(k)))V('Cassian Andor (Sniper Config)','Low Profile');if(!kw.some(k=>/^Secret Mission$/i.test(k)))V('Cassian Andor (Sniper Config)','Secret Mission');
  if((S.units[h].cbonus||0)!==1)V('Cassian Andor (Sniper Config)','Courage +1 (cbonus='+S.units[h].cbonus+')');
  const [S2,h2]=mk('Rebel','Rebel Troopers','Cassian Andor (Black Ops)',[['Stormtroopers',60,0]]);if(!At.ukw(D,S2.units[h2]).some(k=>/^Uncanny Luck 1$/i.test(k)))V('Cassian Andor (Black Ops)','Uncanny Luck 1');
  S2.units[h2].tokens.suppression=9;if(Mission.panicked(D,S2.units[h2],S2))V('Cassian Andor (Black Ops)','Courage "-": nunca se entra en Pánico por Supresión')}
}

// ====== LÍMITES / SIN VERIFICAR ======
const UNVERIFIED=[["J-19 Bo-Rifle Staff","solo se prueba el volteo (Reconfigure al recuperar; Cassian al ser derrotadas miniaturas, solo la cara Sniper Config), Charge de la cara Staff (Agent Kallus ya tiene Charge de serie: no verificable), y Courage/Low Profile/Secret Mission/Uncanny Luck 1/Courage «-»; Immune: Pierce en melee, Lethal 1, las armas de cada cara, los dados blancos extra de Black Ops («una vez por Turno», por miniaturas derrotadas), A280 Long Shot y la miniatura de Cassian no se prueban: sin verificar."],["Battle Shield Wookiee (Defensive)","solo se prueba el volteo al inicio de la Activación (ofrecido, elegir/omitir) y en Battle Shield: Armor 1 y Speed máx −1 de la cara Defensive; las armas de cada cara (Battle Shield cuerpo a cuerpo, Launcher Impact 1/Scatter, Sniper High Velocity), Lethal 1 de la cara Sniper en la reserva y la miniatura extra no se prueban: sin verificar."],["Force Pike Warrior","mutación equivalente: quitar flipPartner<0 de la comprobación de state.js ~397 sobrevive porque flipUp ya devuelve null; el volteo de un Attack se aplica al resolverse la acción (tras las preguntas pendientes del defensor), no se verifica el instante exacto; solo se prueba la oferta/resultado del volteo al declarar Move/Attack (a.flip); que el volteo ocurra «antes de colocar la Herramienta» / «antes de Declarar Defensores» (momento exacto), las armas de cada cara (Overrun 1, Suppressive) y la miniatura extra no se prueban: sin verificar."],["Sabine Wren","la LOS de la ficha y el solape con otras fichas no se prueban; Leader y la miniatura extra tampoco; solo se prueba con Clan Wren Veterans: sin verificar."],["C-3PO (3 versiones)","solo se prueba Calculate Odds (coste, candidatos Trooper a Range 2, fichas) y Distract (gratuita, candidatos, registro del señuelo); que el enemigo señuelo ataque de verdad a C-3PO, la LOS, y la restricción «Counterpart: R2-D2» no se prueban: sin verificar."],["Hound & Grizzer / Iden's ID10 Seeker Droid","mutación sin detectar: permitir elegir unidades ALIADAS en Observe (state.js ~867) sobrevive porque no hay caso con un aliado a Range 3; solo se prueba la acción Observe X de carta (coste, 1 enemigo a Range 3, X fichas); restricción «LAAT/le Patrol Transport Only», Recharge 1, Shielded 1, Small, Counterpart y el arma Electro-Shock de Iden's ID10 no se prueban: sin verificar."],["Imperial Probe Droid","mutación sin detectar: quitar la ficha de Aim ganada al usar la carta (attack.js ~232) sobrevive porque la oráculo no lee la ficha tras la tirada (el Aim se gasta en el mismo ataque); el nº exacto de Observation del defensor tampoco se compara (los rerolls del atacante también las gastan); End Phase ready, hueco extra de Heavy Weapon y Noncombatant no se prueban; no se prueba que la carta pueda equiparse sin ranura de Training, ni que Charge dure «hasta el final de su Activación» (no se avanza a otra Activación), ni el Move gratuito/Withdraw/Jump/Climb (rechazados por el motor): sin verificar."],["Viper Recon Droid","no se prueba que la carta pueda equiparse sin ranura de Training, ni que Charge dure «hasta el final de su Activación» (no se avanza a otra Activación), ni el Move gratuito/Withdraw/Jump/Climb (rechazados por el motor): sin verificar."],["Imperial March","mutación equivalente: quitar a.pivot de la comprobación de la carta sobrevive porque el Pivot ya se rechaza antes; no se prueba que la carta pueda equiparse sin ranura de Training, ni que Charge dure «hasta el final de su Activación» (no se avanza a otra Activación), ni el Move gratuito/Withdraw/Jump/Climb (rechazados por el motor): sin verificar."],["Academy Trained / Proven Tactician / General of the Republic","no se prueba: Reinforcements para unidades Corps a Range 1 (Proven Tactician, función startEnd), ranura de Comms extra (General), Direct: Clone Trooper en la práctica, ni Inspire/Exemplar en el cálculo de Supresión; sin verificar."],["Clairvoyance","que el defensor tampoco puede modificar tras Clairvoyance (Dodge, Cover ya resueltos), ni las interacciones con Reroll de otras fuentes: sin verificar; solo con dados blancos de Stormtroopers."],["Katarn Pattern Armor","solo se prueba contra ataque a distancia (po.melee=false) con Stormtroopers; que un ataque cuerpo a cuerpo NO ofrezca la carta, y la interacción con Emergency Stims/Armor, no se prueba: sin verificar."],["Hit the Dirt","mutación equivalente: quitar n>0 (sin impactos que cubrir) sobrevive porque con 0 impactos el motor no llega a ese punto; solo se prueba con Cobertura ligera de terreno; contra ataques cuerpo a cuerpo (la carta solo vale contra Ranged) y con Cobertura pesada o dados de Cobertura de otras fuentes (Dug In, Strongpoint) no se prueba: sin verificar."],["Overcharged Blaster Packs / Tank Hunting Munitions","solo se verifica la mejora de 2 dados contra Trooper / vehículo y el gasto de la carta; el efecto de Overwhelm (+1 Supresión al gastar Aim), Impact 2 (contra Armor) y el que Anti-Personnel/Anti-Materiel mejore dados BLANCOS o «hasta 2» no se prueban en el resultado de dados: sin verificar."],["Jedi Training, Tactical Acumen","Guidance: ¿«Trooper» incluye subtipos (Droid Trooper, Mandalorian Trooper…)? El motor los incluye (endsWith ' trooper'); el reglamento no lo aclara y no se prueba. Mutación equivalente: quitar la exclusión del portador (id!==uid) en ucardCands sobrevive porque Attack.standbyOk ya rechaza a la propia unidad. Tampoco se prueba la acción Move gratuita de la elegida ni qué otras acciones gratuitas (Dash, acciones de carta) permite la regla: sin verificar."],["Jedi Training, Force Adept / Master Duelist","Jump X (ignorar terreno de altura ≤ X) no se prueba contra terreno real; Critical 1 en armas cuerpo a cuerpo (attack.js:207) y la ranura de Fuerza extra tampoco; sin verificar."],["Din's Jetpack","mutación equivalente: quitar el rechazo «la unidad no tiene Jump X» de state.js no cambia el resultado porque otra comprobación previa ya rechaza el Jump sin la carta. Tampoco se prueba que el Jump ignore terreno/unidades ni su alcance real de Jump 2 sobre obstáculos: sin verificar."],["Turbo-Charge","interacción con Immobilize (3 − Immobilize), Move gratuito/Reverse/Withdraw/Jump/Climb (el motor los rechaza) y la restricción de portadores (Grievous Wheel Bike Warlord / TSMEU-6) no se prueban: sin verificar."],["Defend in Depth","¿cuenta el propio portador como «allied Trooper unit within Range 1 of this unit»? El motor lo incluye (x===id) y el reglamento no lo dice: sin verificar. Tampoco se prueba la ficha conservada en la retirada real de fichas, ni Aid: Emplacement/Prepared Position/Spotter 1 (glosario)."],["Din's Amban Rifle","«enemy unit in LOS»: el oráculo prueba que un enemigo lejano en LOS es candidato, pero no hay caso con un enemigo SIN LOS (mutar los:false sobrevive); sin verificar."],['Seeker Droid / Portable Scanner / Electrobinoculars','Las tres conceden acciones por palabra clave (Observe 1 libre, Take Cover 1 y Spotter 1 de carta): se prueba coste, rango, candidatos y ficha ganada con 1 objetivo; «hasta X» con X>1 y la regla de LOS no se ejercitan aquí; que B1 Battle Droids puedan equipar Gear sin ranura (override) no se verifica'],['Seize The Initiative / Trusted Agent','Se prueba la oferta de Issue Orders (CardFx.issueStep) y el resultado de la decisión; no el flujo completo de la Fase de Mando (selectCard → prioridad → emitir). «Regardless of Affiliation» de Trusted Agent no se ejercita (el ejército de prueba es de una sola facción); omitir Trusted Agent es una mutación equivalente (\'skip\' no es una unidad)'],['Smoke Grenades','No se prueba aquí que la ficha deba estar en LOS del líder, sobre superficie plana, dentro del campo ni sin solaparse con Objetivos/Ventajas (reglas de Smoke X, core p.55; las comprueba rules.test.js solo en parte)'],['Extra Supplies','mutación equivalente: omitir (skip) ya no hace nada porque «skip» no es una mejora agotada; se comprueba el resultado, no la rama interna'],['Tranquility','«Light Side Only»: la restricción de alineamiento no se prueba aquí; «before its Make Actions step»: se comprueba que la oferta aparece tras el Rally (con la Supresión previa leída del estado) y que el resultado se aplica antes de evaluar Suprimido/Pánico solo de forma indirecta'],['Improvised Orders','«shuffle the other Order token back»: se comprueba que la otra ficha vuelve a la reserva (conteo por rango), no que se baraje; la ficha extra de Unstoppable y las fichas de carta (ctok) no se ejercitan'],['Unstable Astromech','La opción «atacar» (ataque libre del final de Activación a un enemigo, hasta 6 objetivos) no se ejercita; solo omitir y Move + los 3 dados negros (leídos del evento del motor) y su efecto en Heridas'],['UPACT (todas)','Auditoría de coherencia texto↔tabla UPACT (state.js): las 40 entradas se revisaron contra el texto ([free action] vs free:false, [exhaust] vs exhaust:false, expend, cost x2): sin más discrepancias que Backworld Medic (corregida)'],['Backworld Medic','La rama «restaurar 1 miniatura derrotada» (requiere colocar la miniatura) no se ejercita aquí; solo quitar 1 Herida/Poison + los 2 dados blancos; el motor la trata ahora como acción gratuita (corregido en este lote)'],['Force Drain','Los dados negros se leen del evento del motor (caras informadas) y se comprueba su distribución estadística (3 hit,1 crit,1 surge,3 blank) y el efecto; que el evento coincida con el dado realmente usado no se puede verificar desde fuera'],['Insatiable Curiosity','«non-unique or limited»: los datos de mejoras no marcan únicas/limitadas, no se puede comprobar; y un Trooper en contacto SIN mejoras Heavy/Personnel el texto lo permite elegir (la unidad sufriría la Herida sin descartar) mientras el motor no lo ofrece como candidato'],['Force Lift','«height 1»: el motor no mueve la barricada en vertical (h fijo = 1); el oráculo solo comprueba que h sigue siendo 1; el choque/solape con otras miniaturas al colocarla no se prueba aquí'],['Helping Hand','Se prepara al final de la Activación de la unidad con la carta (state.js ~368): solo comprobado el agotado (x) y los filtros de uso; el ready al fin de Activación no se ejercita aquí'],
 ['Burst Of Speed','la ficha de Immobilize en la Fase Final solo se verifica como marca (burst); la Fase Final no se ejecuta aquí'],
 ['Force Agility / Force Enhanced Defense','Disengage solo se comprueba como palabra clave de Ronda; que el escudo volteado sea máximo = Shielded 1 y el límite de fichas no se verifican más allá del caso'],
 ['Clone Medic / FX-9 / 2-1B / EV-Series / PK-Series','la cantidad quitada por Treat 1/Repair 1 (1 Herida/Veneno o 1 miniatura; Repair: Ion/daño de Vehículo) y la miniatura añadida/Noncombatant no se verifican aquí; mutación equivalente: «free» de la acción de capacidad (la rama cap de doUcard nunca gasta acciones)'],
 ['Caught in a Web','la segunda parte (gastar un Ploy cuando un Trooper enemigo a Range 5 ataca → 2 Suppression tras el ataque) no se verifica aquí'],
 ['Wedge Antilles','Field Commander y la restricción Rebel Repulsor Vehicle no se verifican aquí'],
 ['Hatred','la segunda parte (al hacer un ataque cuerpo a cuerpo mejora 1 dado por ficha de Herida) no se verifica aquí; las Heridas voluntarias se comprueban como Heridas o fichas'],
 ['Rebel Marksman / Stormtrooper Marksman','el resultado del dado rojo (crit/surge o hit/surge → 1 Herida y 1 Suppression) es aleatorio y no se verifica; «enemigo no Engaged» se verifica solo en el lado del atacante'],
 ['Onward to Victory / Herbal Medicine','la opción «quitar 1 Herida» frente a «restaurar 1 miniatura» solo se verifica en la rama de restaurar (las miniaturas Ewok tienen 1 Herida)'],
 ['Specialists / Ki-Adi-Mundi','la miniatura añadida, el icono de Gear y Leader / Immune: Melee Pierce no se verifican aquí'],
 ['Offensive Push / Plo Koon / Ascension Cables','«hasta el final de su Activación» se comprueba como kwAct (se retira al terminar la Activación); el cierre de la Activación no se ejecuta aquí; Offensive Push: «durante su próxima acción de Movimiento» se aplica a toda la Activación'],
 ['Overclock','el desplazamiento del Move de Velocidad 2 y la ficha de Immobilize posterior no se ejecutan aquí (solo la oferta del Move)'],
 ['Limiter Override','la opción «preparar 1 mejora agotada» no se verifica aquí'],
 ['Agent Kallus','mutación equivalente: el alcance d de la tabla UPACT no importa porque el filtro engagedPair exige contacto de peana'],
 ['Hunter','el resultado del dado negro (hit/crit → 1 Herida) no se verifica (aleatorio); el texto dice «non-Commander or non-Operative» (probable errata de «nor»), se verifica la lectura estricta: ni Commander ni Operative'],
 ['Agent Kallus','Courage +1, Demoralize 1, Leader y el icono de Heavy Weapon no se verifican aquí'],
 ['Force Push','el Move de Velocidad 1 «aunque esté Engaged» y que lo resuelva el jugador de la mejora se verifican hasta la oferta del Move (jugador y Velocidad); el desplazamiento resultante no se ejecuta aquí'],
 ['Governor Pryce / Shriv Suurgav / Clone Commander Fox','«This unit gains Field Commander» y las restricciones de facción/icono Pilot no se verifican aquí (el caso equipa la mejora sin pasar por el constructor de ejércitos)']];
// ====== Registro de cobertura ======
const COVERED=['Force Reflexes','Targeting Relay','Sliced Comms','Force Choke','Jedi Mind Trick','Force Guidance','Force Push','Governor Pryce','Shriv Suurgav','Clone Commander Fox','Electro Grappling Line','Whipcord Launcher','Agent Kallus','Hunter','Offensive Push','Plo Koon','Ascension Cables','Call to Arms','Lok Durd','Overclock','Limiter Override','Clone Specialist','Stormtrooper Specialist','Rebel Trooper Specialist','Ki-Adi-Mundi','Pirate Captain','Onward to Victory','Herbal Medicine','Rebel Marksman','Stormtrooper Marksman','Caught in a Web','Wedge Antilles','Hatred','Clone Medic','FX-9 Medical Droid','2-1B Medical Droid','EV-Series Medical Droid','PK-Series Worker Droid','Burst Of Speed','Force Agility','Force Enhanced Defense','Command and Control Uplink','Helping Hand','Force Lift','Insatiable Curiosity','Force Drain','Backworld Medic','Unstable Astromech','Improvised Orders','Tranquility','Extra Supplies','Emergency Transponder','Smoke Grenades','Seize The Initiative','Trusted Agent','Seeker Droid','Portable Scanner','Electrobinoculars',"Din's Amban Rifle","Defend in Depth","Turbo-Charge","Strategic Programming","Din's Jetpack","Jedi Training, Force Adept","Jedi Training, Master Duelist","Jedi Training, Tactical Acumen","Overcharged Blaster Packs","Tank Hunting Munitions","Hit the Dirt","Katarn Pattern Armor","Clairvoyance","Academy Trained","Proven Tactician","General of the Republic","Imperial March","R4 Astromech","Astromech Droid","Clone Engineer","Del Meeko","Viper Recon Droid","Imperial Probe Droid","Hound & Grizzer","Iden's ID10 Seeker Droid","Hound & Grizzer","Iden's ID10 Seeker Droid","C-3PO","C-3PO Human Cyborg Relations","C-3PO Human Cyborg Relations (GAR)","Sabine Wren","Force Pike Warrior","Force Pike Warrior (Attack)","Battle Shield Wookiee (Defensive)","Battle Shield Wookiee (Offensive)","DC-17m ICWS Config","DC-17m ICWS Sniper Config","J-19 Bo-Rifle Staff","J-19 Bo-Rifle Blaster","Cassian Andor (Sniper Config)","Cassian Andor (Black Ops)"];
const OWN=D.upgrades.filter(x=>!x.retired&&!x.dup_of&&x.txt&&/\[(card )?action|\[exhaust\]|\[free action\]|expend this card|you may flip this card/i.test(x.txt));
const names=[...new Set(OWN.map(x=>x.name))];const PEND=names.filter(n=>!COVERED.includes(n));
console.log('LÍMITES declarados sin verificar: '+UNVERIFIED.length);if(process.env.LIST)UNVERIFIED.forEach(x=>console.log('  · '+x[0]+': '+x[1]));
console.log('mejoras con acción/efecto propio:',names.length,'| con caso escrito:',COVERED.length,'| SIN caso escrito:',PEND.length);if(process.env.LIST)console.log(PEND.join('; '));
console.log('casos',cases);console.log(viol.length?'VIOLACIONES '+viol.length+'\n  '+viol.slice(0,25).join('\n  '):'SIN VIOLACIONES');
