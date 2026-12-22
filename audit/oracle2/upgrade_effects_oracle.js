// Oráculo de mejoras (upgrades) con efecto propio: expectativas escritas a mano desde el TEXTO de la carta (D.upgrades[].txt), nunca desde el código del motor.
// Cada caso se prueba por mutación. Los límites sin verificar van en UNVERIFIED (dentro del oráculo). LIST=1 muestra los pendientes.
const J=require('path').resolve(__dirname,'../../js');const fs=require('fs');
const D=JSON.parse(fs.readFileSync(J+'/../data/data.json'));
const E=require(J+'/testprio.js')(require(J+'/state.js')),At=require(J+'/attack.js');
const ui=(n,t)=>D.units.findIndex(u=>u.name===n&&(t===undefined||u.title===t)&&!u.dup_of&&u.img);const upi=n=>D.upgrades.findIndex(x=>x.name===n&&!x.retired);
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

// ====== LÍMITES / SIN VERIFICAR ======
const UNVERIFIED=[
 ['Force Push','el Move de Velocidad 1 «aunque esté Engaged» y que lo resuelva el jugador de la mejora se verifican hasta la oferta del Move (jugador y Velocidad); el desplazamiento resultante no se ejecuta aquí'],
 ['Governor Pryce / Shriv Suurgav / Clone Commander Fox','«This unit gains Field Commander» y las restricciones de facción/icono Pilot no se verifican aquí (el caso equipa la mejora sin pasar por el constructor de ejércitos)']];
// ====== Registro de cobertura ======
const COVERED=['Force Reflexes','Targeting Relay','Sliced Comms','Force Choke','Jedi Mind Trick','Force Guidance','Force Push','Governor Pryce','Shriv Suurgav','Clone Commander Fox'];
const OWN=D.upgrades.filter(x=>!x.retired&&!x.dup_of&&x.txt&&/\[(card )?action|\[exhaust\]|\[free action\]|expend this card|you may flip this card/i.test(x.txt));
const names=[...new Set(OWN.map(x=>x.name))];const PEND=names.filter(n=>!COVERED.includes(n));
console.log('LÍMITES declarados sin verificar: '+UNVERIFIED.length);if(process.env.LIST)UNVERIFIED.forEach(x=>console.log('  · '+x[0]+': '+x[1]));
console.log('mejoras con acción/efecto propio:',names.length,'| con caso escrito:',COVERED.length,'| SIN caso escrito:',PEND.length);if(process.env.LIST)console.log(PEND.join('; '));
console.log('casos',cases);console.log(viol.length?'VIOLACIONES '+viol.length+'\n  '+viol.slice(0,25).join('\n  '):'SIN VIOLACIONES');
