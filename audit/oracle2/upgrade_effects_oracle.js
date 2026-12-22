// Oráculo de mejoras (upgrades) con efecto propio: expectativas escritas a mano desde el TEXTO de la carta (D.upgrades[].txt), nunca desde el código del motor.
// Cada caso se prueba por mutación. Los límites sin verificar van en UNVERIFIED (dentro del oráculo). LIST=1 muestra los pendientes.
const J=require('path').resolve(__dirname,'../../js');const fs=require('fs');
const D=JSON.parse(fs.readFileSync(J+'/../data/data.json'));
const E=require(J+'/testprio.js')(require(J+'/state.js')),At=require(J+'/attack.js');
const ui=(n,t)=>D.units.findIndex(u=>u.name===n&&(t===undefined||u.title===t)&&!u.dup_of&&u.img);const upi=n=>D.upgrades.findIndex(x=>x.name===n&&!x.retired);
const so=D.commands.find(c=>c.name==='Standing Orders').i;
const viol=[];const V=(c,m)=>viol.push('«'+c+'»: '+m);let cases=0;
// Partida: unidad 0 del jugador 0 con la mejora; objetivos del jugador 1 colocados a la distancia pedida (centro a centro en pulgadas, y=10)
function mk(fac,holder,up,foes,opts){opts=opts||{};const S=E.newGame(D,[{faction:fac,units:[{id:ui(holder),upgrades:[upi(up)]}],hand:[so]},{faction:'Rebel',units:foes.map(f=>({id:ui(f[0])})),hand:[so]}],3,{});
 for(const i of Object.keys(S.units))S.units[i].deployed=true;const h=S.players[0].units[0];S.units[h].minis.forEach((m,k)=>{m.x=10+k*1.3;m.y=10;m.ang=0});
 const fo=S.players[1].units;foes.forEach((f,i)=>S.units[fo[i]].minis.forEach((m,k)=>{const a=(f[2]||0)*Math.PI/180;m.x=10+f[1]*Math.cos(a)+k*1.3;m.y=10+f[1]*Math.sin(a);m.ang=0}));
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

// ====== LÍMITES / SIN VERIFICAR ======
const UNVERIFIED=[];
// ====== Registro de cobertura ======
const COVERED=['Force Reflexes','Targeting Relay','Sliced Comms','Force Choke','Jedi Mind Trick'];
const OWN=D.upgrades.filter(x=>!x.retired&&!x.dup_of&&x.txt&&/\[(card )?action|\[exhaust\]|\[free action\]|expend this card|you may flip this card/i.test(x.txt));
const names=[...new Set(OWN.map(x=>x.name))];const PEND=names.filter(n=>!COVERED.includes(n));
console.log('LÍMITES declarados sin verificar: '+UNVERIFIED.length);if(process.env.LIST)UNVERIFIED.forEach(x=>console.log('  · '+x[0]+': '+x[1]));
console.log('mejoras con acción/efecto propio:',names.length,'| con caso escrito:',COVERED.length,'| SIN caso escrito:',PEND.length);if(process.env.LIST)console.log(PEND.join('; '));
console.log('casos',cases);console.log(viol.length?'VIOLACIONES '+viol.length+'\n  '+viol.slice(0,25).join('\n  '):'SIN VIOLACIONES');
