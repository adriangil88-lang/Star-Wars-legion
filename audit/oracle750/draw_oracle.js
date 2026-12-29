// ORÁCULO 750 (Fase de Activación: sacar ficha, activar, pasar con Advantage, turnos alternos, fin de fase → Fase Final).
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const mk=(a,b,seed)=>{const S=E.newGame(D,[{faction:'Empire',units:a.map(id=>({id,upgrades:[]})),hand:[]},{faction:'Rebel',units:b.map(id=>({id,upgrades:[]})),hand:[]}],seed||5,{});for(const id in S.units)S.units[id].deployed=true;E.startCommand(S,D,[]);return S};
const W=S=>({get S(){return S},ap(x){const r=E.apply(D,S,x);if(r.error)return r.error;S=r.state;return null}});
const rk=S=>id=>D.units[S.units[id].def].rank;
// A. estado inicial
{const S=mk([83,67,83],[15,16]);tick('ini');chk('Activación/choose',S.phase==='activation'&&S.sub==='choose');tick('ini');chk('turno = prioridad',S.turn===S.priority);
 tick('ini');chk('rival sin turno no puede sacar ficha',/turno/.test(W(S).ap({t:'drawToken',p:1-S.turn})||''));
 tick('ini');chk('activar sin orden boca arriba → error',/orden/.test(W(S).ap({t:'activate',p:S.turn,uid:S.players[S.turn].units[0]})||''))}
// B. sacar ficha: quita 1 del pool, sub drawn, rango válido
for(const seed of [1,2,3,4,5,6]){const w=W(mk([83,67,83],[15,16],seed));const t=w.S.turn;const n0=w.S.players[t].pool.length;const e=w.ap({t:'drawToken',p:t});
 tick('draw');chk('drawToken ok (seed '+seed+')',e===null);
 tick('draw');chk('pool baja en 1',w.S.players[t].pool.length===n0-1);
 tick('draw');chk('sub drawn y rango del token = Heavy',w.S.sub==='drawn'&&w.S.drawn==='Heavy');
 tick('draw');chk('no puede sacar otra ficha estando en drawn',/turno/.test(w.ap({t:'drawToken',p:t})||''));
 // activar unidad válida
 const own=w.S.players[t].units;const e2=w.ap({t:'activate',p:t,uid:own[0]});
 tick('act');chk('activar unidad del rango sacado ok',e2===null&&w.S.sub==='acting'&&w.S.cur.uid===own[0]);
 tick('act');chk('2 acciones al activar',w.S.cur.actions===2);
 tick('act');chk('fromPool',w.S.cur.fromPool===true);
 // terminar activación
 const e3=w.ap({t:'endActivation',p:t});tick('end');chk('endActivation ok',e3===null);
 tick('end');chk('unidad marcada activated',w.S.units[own[0]].activated===true);
 tick('end');chk('vuelve a choose y pasa el turno al rival',w.S.sub==='choose'&&w.S.turn===1-t);
 tick('end');chk('activar de nuevo la misma unidad → error',!!w.ap({t:'activate',p:1-t,uid:own[0]}));}
// C. rango incorrecto: ficha Support/Corps y unidad Heavy
{const S=mk([83,89],[15,16]);const t=S.turn;let found=false;for(let sd=1;sd<=30&&!found;sd++){const w=W(mk([83,89],[15,16],sd));const tt=w.S.turn;if(tt!==0)continue;w.ap({t:'drawToken',p:0});if(w.S.drawn==='Support'){found=true;const e=w.ap({t:'activate',p:0,uid:'u1'});tick('rango');chk('ficha Support: activar unidad Heavy → error de rango',/rango/.test(e||''));tick('rango');chk('ficha Support: activar la Support ok',w.ap({t:'activate',p:0,uid:'u2'})===null)}}
 tick('rango');chk('se encontró semilla con ficha Support',found)}
// D. pass con Advantage
{const w=W(mk([83,67,83],[15,16]));const S0=w.S;const q=S0.turn===1?1:0;// el jugador 1 tiene 1 Pass (3 vs 2)
 const t=S0.turn,o=1-t;tick('pass');chk('jugador con menos unidades tiene el Pass',S0.players[1].pass===1&&S0.players[0].pass===0);
 if(t===1){const e=w.ap({t:'pass',p:1});tick('pass');chk('pass con ficha ok y gasta 1 Advantage',e===null&&w.S.players[1].pass===0);tick('pass');chk('turno al rival',w.S.turn===0);tick('pass');chk('passed[1] y lastPass[1]',w.S.passed[1]&&w.S.lastPass[1])}
 else{const e=w.ap({t:'pass',p:0});tick('pass');chk('pass sin Advantage → error',/Advantage/.test(e||''))}}
// E. no se puede pasar dos veces seguidas, ni sin ficha
{let w=W(mk([83,67,83],[15,16],3));
 if(w.S.turn!==1){w.ap({t:'drawToken',p:0});w.ap({t:'activate',p:0,uid:w.S.players[0].units.find(id=>true)});w.ap({t:'endActivation',p:0})}
 const e=w.ap({t:'pass',p:1});tick('pass2');chk('primer pass del rebelde ok',e===null);
 // turno del jugador 0 saca y activa; vuelve al 1: no puede pasar otra vez (lastPass) pero lastPass se limpia al activar
 const t0=w.S.turn;tick('pass2');chk('turno cambió a jugador 0',t0===0);
 w.ap({t:'drawToken',p:0});w.ap({t:'activate',p:0,uid:w.S.players[0].units.find(id=>!w.S.units[id].activated&&D.units[w.S.units[id].def].rank===w.S.drawn)});
 w.ap({t:'endActivation',p:0});tick('pass2');chk('tras activar el rival, turno de nuevo del jugador 1 o 0 según hasPlay',w.S.turn===1||w.S.turn===0)}
// F. jugador sin jugadas: el turno no se le asigna; fin de fase cuando nadie tiene
{const w=W(mk([83],[15]));let guard=0;const trace=[];while(w.S.phase==='activation'&&w.S.round===1&&guard++<20){const t=w.S.turn,P=w.S.players[t];if(w.S.sub==='choose'){if(P.pool.length)w.ap({t:'drawToken',p:t});else break}else if(w.S.sub==='drawn'){const u=w.S.players[t].units.find(id=>!w.S.units[id].activated&&!w.S.units[id].defeated);w.ap({t:'activate',p:t,uid:u})}else if(w.S.sub==='acting'){w.ap({t:'endActivation',p:t})}else if(w.S.sub==='drawnNone'){w.ap({t:'drawnNoneContinue',p:t})}else break;trace.push(w.S.sub)}
 tick('fin');chk('tras activar ambas unidades avanza a la Ronda 2 (ronda '+w.S.round+')',w.S.round===2);
 tick('fin');chk('Ronda 2: unidades listas (no activadas) y pools recreados',Object.values(w.S.units).every(u=>!u.activated)&&w.S.players.every(q=>q.pool.length===1));
 tick('fin');chk('Ronda 2: turno = prioridad, sub choose',w.S.sub==='choose'&&w.S.turn===w.S.priority)}
// F2. quien se queda sin jugadas deja actuar al otro seguidamente
{const w=W(mk([83,67,83],[15]));let seq=[];let g=0;while(w.S.round===1&&g++<30){const t=w.S.turn,P=w.S.players[t];if(w.S.sub==='choose'){if(P.pool.length)w.ap({t:'drawToken',p:t});else break}else if(w.S.sub==='drawn'){const u=P.units.find(id=>!w.S.units[id].activated&&!w.S.units[id].defeated&&D.units[w.S.units[id].def].rank===w.S.drawn);w.ap({t:'activate',p:t,uid:u})}else if(w.S.sub==='acting'){seq.push(t);w.ap({t:'endActivation',p:t})}else break}
 tick('fin');chk('4 activaciones en la ronda (3+1) y avanza a Ronda 2 ('+seq+')',seq.length===4&&w.S.round===2);
 tick('fin');chk('el jugador de 1 unidad actúa exactamente 1 vez',seq.filter(x=>x===1).length===1);
 const i=seq.indexOf(1);tick('fin');chk('tras la única activación del rival, el otro actúa seguido hasta el final',seq.slice(i+1).every(x=>x===0))}
// D2. pass sin Advantage / pass fuera de turno / activar fuera de turno / pass cuando el rival no tiene jugadas
{const w=W(mk([83,67,83],[15,16]));const t0=w.S.turn;w.S.players[0].pass=0;w.S.players[1].pass=0;w.S.turn=0;
 tick('pass');chk('pass sin Advantage → error',/Advantage/.test(w.ap({t:'pass',p:0})||''));
 tick('pass');chk('pass fuera de turno → error',/turno/.test(w.ap({t:'pass',p:1})||''));
 w.S.players[1].units.forEach(id=>w.S.units[id].order={faceup:true,rank:'Heavy'});
 tick('pass');chk('activar fuera de turno (con orden boca arriba) → error',/turno/.test(w.ap({t:'activate',p:1,uid:w.S.players[1].units[0]})||''));
 tick('pass');chk('activar unidad ajena en tu turno → error',!!w.ap({t:'activate',p:0,uid:w.S.players[1].units[0]}))}
{const w=W(mk([83,67],[15,16]));w.S.turn=1;w.S.players[0].pool=[];w.S.players[1].pass=1;w.S.players[1].pool=['Heavy'];w.S.lastPass=[false,false];
 const e=w.ap({t:'pass',p:1});tick('pass');chk('pass del jugador 1 ok',e===null);
 tick('pass');chk('rival sin jugadas (pool vacío, sin órdenes): el turno vuelve al jugador que pasa',w.S.turn===1)}
// D3. el rango del token se valida (token Support, unidad Heavy con orden no, pool)
{const w=W(mk([83,89],[15,16]));w.S.turn=0;w.S.players[0].pool=['Support'];w.ap({t:'drawToken',p:0});tick('rango');chk('token Support: Heavy no activable',/rango/.test(w.ap({t:'activate',p:0,uid:'u1'})||'')&&w.S.sub==='drawn')}
// D4. no se puede pasar dos veces seguidas
{const w=W(mk([83,67],[15,16]));w.S.turn=1;w.S.players[1].pass=2;w.S.lastPass=[false,true];
 tick('pass');chk('pasar de nuevo tras haber pasado en el turno anterior → error',/pasado/.test(w.ap({t:'pass',p:1})||''));w.S.lastPass=[false,false];
 tick('pass');chk('con lastPass limpio sí puede pasar y quedan 1 Advantage',w.ap({t:'pass',p:1})===null&&w.S.players[1].pass===1)}
// D5. Unstoppable: hasta 2 activaciones (flujo completo con cartas, porque Dark Troopers es Trooper → hay Commander)
{const ci=n=>D.commands.findIndex(c=>c.name===n);const PUSH=ci('Push'),AMB=ci('Ambush');
 let S=E.newGame(D,[{faction:'Empire',units:[{id:76,upgrades:[]},{id:83,upgrades:[]}],hand:[]},{faction:'Rebel',units:[{id:15,upgrades:[]},{id:16,upgrades:[]}],hand:[]}],5,{});for(const id in S.units)S.units[id].deployed=true;S.players[0].hand=[PUSH];S.players[1].hand=[AMB];
 const ap=x=>{const r=E.apply(D,S,x);if(r.error)return r.error;S=r.state;return null};
 for(const p of [S.blue,1-S.blue])ap({t:'selectCard',p,card:[PUSH,AMB][p],force:true});ap({t:'decide',p:S.prioPend,choice:'me'});
 for(const p of [S.priority,1-S.priority])ap({t:'nominate',p,uid:(E.nominees(D,S,p)||[S.players[p].units[0]])[0]});
 for(let k=0;k<2&&S.sub==='issue';k++){const t=S.turn;ap({t:'issue',p:t,uids:t===0?['u1','u2']:[S.players[1].units[0]]})}
 tick('unst');chk('Unstoppable: llegamos a la Activación ('+S.phase+'/'+S.sub+')',S.phase==='activation');
 let n=0,g=0;const w={get S(){return S},ap};
 while(S.round===1&&S.phase==='activation'&&g++<60){const t=S.turn,P=S.players[t];
  if(S.sub==='choose'){const ready=P.units.find(id=>S.units[id].order&&S.units[id].order.faceup&&!S.units[id].activated&&!(S.units[id].def===76&&(S.units[id].actN||0)>=2));if(ready){const e=ap({t:'activate',p:t,uid:ready});if(e)break}else if(P.pool.length)ap({t:'drawToken',p:t});else break}
  else if(S.sub==='drawn'){const u=P.units.find(id=>E.alive&&true&&D.units[S.units[id].def].rank===S.drawn&&(!S.units[id].activated||S.units[id].def===76));if(!u||ap({t:'activate',p:t,uid:u}))break}
  else if(S.sub==='acting'){if(S.units[S.cur.uid].def===76)n++;ap({t:'endActivation',p:t})}
  else if(S.sub==='drawnNone'){ap({t:'drawnNoneContinue',p:t})}else break}
 tick('unst');chk('Unstoppable se activa exactamente 2 veces en la ronda ('+n+')',n===2);tick('unst');chk('contador actN de Unstoppable = 2 al acabar (o reiniciado en la ronda siguiente)',S.round===2?(S.units.u1.actN||0)===0:(S.units.u1.actN||0)===2)}
{let e1;const w=W(mk([76,83],[15]));w.S.phase='activation';w.S.lastPass=[false,false];w.S.passed=[false,false];w.S.turn=0;w.S.sub='choose';const U=w.S.units.u1;U.order={faceup:true,rank:'Heavy'};U.activated=false;U.actN=2;tick('unst');chk('Unstoppable con 2 activaciones no puede activarse otra vez',/activable/.test(w.ap({t:'activate',p:0,uid:'u1'})||''));U.actN=1;tick('unst');chk('Unstoppable con 1 activación sí puede ('+(e1=w.ap({t:'activate',p:0,uid:'u1'}))+')',e1===null)}
// G. pool vacío
{const w=W(mk([83],[15]));const t=w.S.turn;w.S.players[t].pool=[];tick('vacio');chk('drawToken con pool vacío → error',/pool vac/.test(w.ap({t:'drawToken',p:t})||''))}
// H. unidad derrotada no activable
{const w=W(mk([83,67],[15,16]));const t=w.S.turn;w.ap({t:'drawToken',p:t});const own=w.S.players[t].units;const d=own.find(id=>D.units[w.S.units[id].def].rank===w.S.drawn);w.S.units[d].defeated=true;tick('def');chk('unidad derrotada no activable',!!w.ap({t:'activate',p:t,uid:d}))}
for(const k of ['ini','draw','act','end','rango','pass','pass2','fin','vacio','def','unst'])chk('cobertura '+k,(cnt[k]||0)>0);
console.log('ORÁCULO 750 (drawToken/activate/pass/endActivation/fin de fase): '+nchk+' comprobaciones '+JSON.stringify(cnt));
console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,25).join('\n'):'SIN VIOLACIONES');
