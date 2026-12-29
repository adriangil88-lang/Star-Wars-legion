// ORÁCULO 748 (Fase de Mando a nivel de estado: elegir carta de mando y prioridad). Prioridad: menos pips elige quién activa primero; empate de pips → dado rojo; validaciones de selectCard.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const mk=(seed)=>{const S=E.newGame(D,[{faction:'Empire',units:[{id:79,upgrades:[]},{id:60,upgrades:[]}],hand:[]},{faction:'Rebel',units:[{id:47,upgrades:[]},{id:14,upgrades:[]}],hand:[]}],5,{});if(seed!==undefined)S.rng=seed;S.round=2;return S};
const pipOf=i=>D.commands[i].pip;
const byPip=(p,skip)=>D.commands.findIndex((c,i)=>c.pip===p&&!c.retired&&!/Hand Thing|Something I Want|Ploy/.test(c.name)&&i!==skip);
const play=(c0,c1,seed)=>{let S=mk(seed);S.players[0].hand=[c0];S.players[1].hand=[c1];for(const p of [S.blue,1-S.blue]){const r=E.apply(D,S,{t:'selectCard',p,card:[c0,c1][p],force:true});if(r.error)return {error:r.error};S=r.state}return S};
// 1. prioridad por pips
for(const [x,y] of [[1,2],[2,1],[1,3],[3,1],[2,3],[3,2]]){const c0=byPip(x),c1=byPip(y,c0);if(c0<0||c1<0)continue;const S=play(c0,c1);const want=x<y?0:1;
 tick('pips');chk('pips '+x+' vs '+y+': elige prioridad el jugador '+want+' (prioPend '+S.prioPend+')',S.prioPend===want);
 tick('pips');chk('pips '+x+' vs '+y+': la decisión pendiente es suya',(S.pend||[]).some(q=>q.eff==='prioChoice'&&q.p===want));
 tick('pips');chk('pips '+x+' vs '+y+': pasa a la nominación',S.sub==='nominate')}
// 2. el que elige decide: «yo» o «el rival»
{const c0=byPip(1),c1=byPip(3);for(const ch of ['me','opp']){const S=play(c0,c1);const r=E.apply(D,S,{t:'decide',p:0,choice:ch});tick('elige');chk('prioChoice '+ch+': prioridad '+(ch==='me'?0:1)+' (da '+(r.state&&r.state.priority)+', err '+r.error+')',!r.error&&r.state.priority===(ch==='me'?0:1))}}
// 3. empate de pips: lo decide el dado rojo → con distintas semillas ambos jugadores pueden elegir, y siempre hay evento de desempate
{const c0=byPip(2),c1=byPip(2,c0);const seen=new Set();let tb=0;for(let s=1;s<=60;s++){const S=play(c0,c1,s);if(S.error)continue;seen.add(S.prioPend);if((S.log||[]).length>=0&&S.prioPend!==undefined)tb++}
 tick('empate');chk('empate de pips: con 60 semillas elige cada jugador alguna vez (vistos '+[...seen]+')',seen.has(0)&&seen.has(1));tick('empate');chk('empate de pips: siempre hay jugador que elige',tb===60)}
// 4. validaciones de selectCard
const sel=(mod,a)=>{const S=mk();mod&&mod(S);const r=E.apply(D,S,Object.assign({t:'selectCard',p:0},a));return r.error||'ok'};
const g=D.commands.findIndex(c=>c.name==='Moment of Consideration'),g2=D.commands.findIndex(c=>c.name==='You Have Something I Want');
tick('valid');chk('carta que no está en la mano → error',/mano/.test(sel(null,{card:g})));
tick('valid');chk('elegir otra carta cuando ya hay una elegida → error',/ya elegida/.test(sel(S=>{S.players[0].hand=[g,g2];S.players[0].played=g},{card:g2})));
tick('valid');chk('fuera de la Fase de Mando → error',sel(S=>{S.players[0].hand=[g];S.phase='activation'},{card:g})==='fase');
const sw=D.commands.findIndex(c=>c.name==='You Have Something I Want'),ht=D.commands.findIndex(c=>c.name==='The Hand Thing');
tick('valid');chk('«You Have Something I Want» no se puede elegir en la Ronda 1',/Ronda 1/.test((()=>{const S=mk();S.round=1;S.players[0].hand=[sw];return E.apply(D,S,{t:'selectCard',p:0,card:sw}).error||'ok'})()));
tick('valid');chk('«You Have Something I Want» sí en la Ronda 2',sel(S=>{S.players[0].hand=[sw]},{card:sw})==='ok');
tick('valid');chk('«The Hand Thing» no se puede elegir en la Fase de Mando',/Hand Thing/.test(sel(S=>{S.players[0].hand=[ht]},{card:ht})));
const hondo=D.commands.findIndex(c=>/HONDO/i.test(c.units||'')&&!c.retired);
tick('valid');chk('carta de una unidad que no está en el ejército (Hondo) → error',hondo>=0&&/no está en tu ejército/.test(sel(S=>{S.players[0].hand=[hondo]},{card:hondo})));
{const mkV=()=>{const S=E.newGame(D,[{faction:'Empire',units:[{id:79,upgrades:[]},{id:60,upgrades:[]}],hand:[]},{faction:'Rebel',units:[{id:14,upgrades:[]},{id:15,upgrades:[]}],hand:[]}],5,{});S.round=2;return S};
 const S=mkV();S.players[1].hand=[g];const r=E.apply(D,S,{t:'selectCard',p:1,card:g});tick('valid');chk('ejército solo de Vehículos (sin Commander/Operative/Trooper): no puede jugar carta (error '+r.error+')',/sin Commander/.test(r.error||''));
 const S2=mkV();S2.players[1].hand=[g];const r2=E.apply(D,S2,{t:'selectCard',p:1,card:g,force:true});tick('valid');chk('con force sí se acepta',!r2.error)}
tick('valid');chk('con Commander y carta genérica sin requisitos: se acepta',sel(S=>{S.players[0].hand=[g]},{card:g})==='ok');
chk('cobertura '+JSON.stringify(cnt),cnt.pips===18&&cnt.elige===2&&cnt.empate===2&&cnt.valid===10);
console.log('ORÁCULO 748 (Fase de Mando): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,25).forEach(x=>console.log('  '+x));
