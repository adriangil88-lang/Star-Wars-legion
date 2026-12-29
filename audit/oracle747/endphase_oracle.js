// ORÁCULO 747 (Fase Final: quitar fichas, -1 Supresión, preparar nueva ronda, fin de partida por 12 VP / ronda 5 / desempate). Estado real vía E.newGame + E.endPhase3.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const mk=()=>{const S=E.newGame(D,[{faction:'Empire',units:[{id:60,upgrades:[]},{id:65,upgrades:[]}],hand:[]},{faction:'Rebel',units:[{id:47,upgrades:[]},{id:14,upgrades:[]}],hand:[]}],5,{});for(const id of Object.keys(S.units))S.units[id].deployed=true;return S};
const end=(S)=>{const ev=[];E.endPhase3(S,D,ev);return ev};
// 1. fichas que se quitan y Supresión -1
for(const sup of [0,1,3]){const S=mk();const id=Object.keys(S.units)[0],u=S.units[id];Object.assign(u.tokens,{aim:2,dodge:1,surge:1,standby:1,observation:1,patience:1,suppression:sup});u.activated=true;u.actN=2;S.smoke=[{x:1,y:1}];end(S);
 tick('fichas');chk('Supresión '+sup+' → '+Math.max(0,sup-1)+' (da '+u.tokens.suppression+')',u.tokens.suppression===Math.max(0,sup-1));
 if(sup===3){for(const t of ['aim','dodge','surge','standby','observation','patience']){tick('fichas');chk('se quita la ficha '+t,u.tokens[t]===0)}
  tick('fichas');chk('activated se reinicia',u.activated===false);tick('fichas');chk('actN se reinicia',u.actN===0);tick('fichas');chk('las fichas de Humo se retiran',S.smoke.length===0)}}
// 2. todas las unidades (de ambos jugadores) se tratan igual
{const S=mk();for(const id in S.units)S.units[id].tokens.aim=1;end(S);tick('todas');chk('todas las unidades pierden Aim',Object.keys(S.units).every(id=>S.units[id].tokens.aim===0))}
// 3. nueva ronda
for(const r of [1,2,3,4]){const S=mk();S.round=r;end(S);tick('ronda');chk('ronda '+r+' → '+(r+1)+' fase de Mando (round '+S.round+', fase '+S.phase+')',S.round===r+1&&S.phase==='command')}
// 4. fin de partida
const over=(vp,round,pre)=>{const S=mk();S.round=round;S.vp=vp.slice();if(pre)pre(S);end(S);return S};
{let S=over([12,5],1);tick('fin');chk('12 VP y más que el rival: fin inmediato (fase '+S.phase+', ganador '+S.winner+')',S.phase==='over'&&S.winner===0);
 S=over([5,13],2);tick('fin');chk('13 VP del jugador 2: gana 1',S.phase==='over'&&S.winner===1);
 S=over([12,12],2);tick('fin');chk('12-12 antes de la ronda 5: no termina (fase '+S.phase+')',S.phase!=='over');
 S=over([11,3],2);tick('fin');chk('11 VP: no termina antes de ronda 5',S.phase!=='over');
 S=over([6,4],5);tick('fin');chk('ronda 5 con 6-4: gana jugador 1 por VP',S.phase==='over'&&S.winner===0&&S.reason==='ronda 5');
 S=over([4,6],5);tick('fin');chk('ronda 5 con 4-6: gana jugador 2',S.phase==='over'&&S.winner===1);
 // desempate: gana quien perdió menos puntos de unidades derrotadas
 S=over([5,5],5,(S)=>{const id=S.players[0].units[0];S.units[id].defeated=true});tick('fin');chk('empate a VP y el jugador 1 perdió una unidad: gana 2 (winner '+S.winner+')',S.phase==='over'&&S.winner===1);
 S=over([5,5],5,(S)=>{const id=S.players[1].units[0];S.units[id].defeated=true});tick('fin');chk('empate a VP y el jugador 2 perdió una unidad: gana 1 (winner '+S.winner+')',S.phase==='over'&&S.winner===0);
 S=over([5,5],5);tick('fin');chk('empate a VP y a puntos perdidos: empate (draw '+S.draw+')',S.phase==='over'&&S.winner===null&&S.draw===true)}
// 5. cartas de mando: la carta jugada se descarta, se reinicia el estado de la ronda
{const S=mk();const P=S.players[0];P.hand=[0,1];P.played=0;P.issued=true;P.pool=[1];P.pass=2;end(S);
 tick('cartas');chk('played se reinicia',P.played===null);tick('cartas');chk('la carta jugada ya no está en la mano',!P.hand.includes(0)&&P.hand.includes(1));tick('cartas');chk('la carta jugada va al descarte (o a permanentes)',P.discard.includes(0)||(P.perm||[]).includes(0));tick('cartas');chk('issued/pool/pass se reinician',P.issued===false&&P.pool.length===0&&P.pass===0)}
chk('cobertura '+JSON.stringify(cnt),cnt.fichas===3+9&&cnt.todas===1&&cnt.ronda===4&&cnt.fin===9&&cnt.cartas===4);
console.log('ORÁCULO 747 (Fase Final): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,25).forEach(x=>console.log('  '+x));
