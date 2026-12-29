// ORÁCULO 751 (inicio de activación: Rally con dados blancos/rojos, Suprimida y Pánico por Coraje, Vehículos/Droides sin Coraje, Indomitable).
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
// jugador 0 = unidad X (u1); jugador 1 = rival
const run=(id,sup,seed,o)=>{o=o||{};const S=E.newGame(D,[{faction:'Empire',units:[{id,upgrades:[]},{id:83,upgrades:[]}],hand:[]},{faction:'Rebel',units:[{id:47,upgrades:[]},{id:15,upgrades:[]}],hand:[]}],seed,{});for(const k in S.units)S.units[k].deployed=true;
 S.phase='activation';S.lastPass=[false,false];S.passed=[false,false];S.turn=0;S.sub='choose';const U=S.units.u1;U.order={faceup:true,rank:D.units[id].rank};U.tokens.suppression=sup;if(o.mod)o.mod(S);
 const r=E.apply(D,S,{t:'activate',p:0,uid:'u1'});if(r.error)return {error:r.error};return {S:r.state,ev:r.events}};
const expAct=(cou,after,droid)=>{if(typeof cou!=='number')return 2;if(after>=2*cou)return 0;if(after>=cou&&!droid)return 1;return 2};
// 1. Rally: nunca quita más que las que hay; sup=0 → 0; acciones según Coraje tras el Rally
for(const id of [60,47,79,155]){const cou=D.units[id].courage;const seen={};
 for(const sup of [0,1,2,3,4,5,6]){for(let seed=1;seed<=40;seed++){const r=run(id,sup,seed);if(r.error){tick('err');chk('activar '+id+' sup '+sup+': '+r.error,false);continue}
  const S=r.S,U=S.units.u1;const rem=r.ev.filter(e=>e.t==='rally').map(e=>e.removed)[0];const after=U.tokens.suppression;
  tick('rally');chk(id+' sup '+sup+': evento rally existe',rem!==undefined);
  tick('rally');chk(id+' sup '+sup+' seed '+seed+': quitadas '+rem+' entre 0 y '+sup,rem>=0&&rem<=sup);
  tick('rally');chk(id+' sup '+sup+': tokens finales = sup - quitadas ('+after+')',after===sup-rem);
  if(id!==155){const want=expAct(cou,after,false);tick('act');chk(id+' (Coraje '+cou+') supresión tras Rally '+after+': acciones '+want+' (da '+S.cur.actions+')',S.cur.actions===want);
   tick('panic');chk(id+' supresión '+after+': panicked '+(want===0)+' (da '+!!S.cur.panicked+')',!!S.cur.panicked===(want===0))}
  (seen[sup]=seen[sup]||new Set()).add(rem)}}
 tick('dist');chk(id+': con sup 0 nunca quita',[...seen[0]].join()==='0');
 tick('dist');chk(id+': con sup 6 se ven valores distintos de dados ('+[...seen[6]]+')',seen[6].size>=3);
 tick('dist');chk(id+': con sup 1 se ve 0 y 1',seen[1].has(0)&&seen[1].has(1))}
// 1b. Droid Trooper con Coraje numérico: Suprimido no pierde acción (p.39); Pánico sí
for(const id of [93]){const cou=D.units[id].courage;for(const sup of [0,1,2,3,4,6]){for(let seed=1;seed<=20;seed++){const r=run(id,sup,seed);if(r.error)continue;const after=r.S.units.u1.tokens.suppression;const want=expAct(cou,after,true);tick('droid');chk('Droid '+id+' (Coraje '+cou+') tras Rally '+after+': acciones '+want+' (da '+r.S.cur.actions+')',r.S.cur.actions===want)}}}
// 1c. bonificador de Coraje (cbonus) cuenta para Suprimida/Pánico
for(const [cb,sup] of [[1,2],[1,3],[1,5],[2,5]]){for(let seed=1;seed<=15;seed++){const r=run(60,sup,seed,{mod:S=>{S.units.u1.cbonus=cb}});if(r.error)continue;const after=r.S.units.u1.tokens.suppression;const c=2+cb;const want=after>=2*c?0:after>=c?1:2;tick('cbonus');chk('cbonus '+cb+' sup '+after+': acciones '+want+' (da '+r.S.cur.actions+')',r.S.cur.actions===want)}}
// 2. Vehículo (sin Coraje): nunca Suprimido ni en Pánico, aunque tenga fichas
{for(const sup of [0,3,8]){const S=(()=>{const S=E.newGame(D,[{faction:'Empire',units:[{id:83,upgrades:[]},{id:67,upgrades:[]}],hand:[]},{faction:'Rebel',units:[{id:15,upgrades:[]},{id:16,upgrades:[]}],hand:[]}],4,{});for(const k in S.units)S.units[k].deployed=true;S.phase='activation';S.lastPass=[false,false];S.passed=[false,false];S.turn=0;S.sub='choose';S.units.u1.order={faceup:true,rank:'Heavy'};S.units.u1.tokens.suppression=sup;const r=E.apply(D,S,{t:'activate',p:0,uid:'u1'});return r.state})();
 tick('veh');chk('Vehículo con '+sup+' fichas: 2 acciones, sin Pánico',S.cur.actions===2&&!S.cur.panicked)}}
// 3. Indomitable usa dado rojo: más fichas quitadas en media que los demás (Wookiee Warriors 40 vs Troopers 47)
{const avg=id=>{let t=0,n=0;for(let seed=1;seed<=120;seed++){const r=run(id,4,seed);if(r.error)continue;t+=r.ev.find(e=>e.t==='rally').removed;n++}return t/n};const a=avg(40),b=avg(60);tick('indom');chk('Indomitable (rojo) quita más que dado blanco en media ('+a.toFixed(2)+' vs '+b.toFixed(2)+')',a>b+0.8);
 tick('indom');chk('dado blanco con 4 fichas quita ≈ 4/3 (obtenido '+b.toFixed(2)+')',b>0.9&&b<1.8);tick('indom');chk('dado rojo con 4 fichas quita ≈ 4·(4/6) ('+a.toFixed(2)+')',a>2.2&&a<3.2)}
// 4. el Rally ocurre una sola vez por activación y no se repite al terminar
{const r=run(60,3,2);const rl=r.ev.filter(e=>e.t==='rally').length;tick('once');chk('un único evento rally al activar ('+rl+')',rl===1)}
// 5. unidad no activada no hace Rally (sólo al activarse)
{const S=E.newGame(D,[{faction:'Empire',units:[{id:60,upgrades:[]}],hand:[]},{faction:'Rebel',units:[{id:15,upgrades:[]}],hand:[]}],2,{});S.units.u1.tokens.suppression=3;tick('once');chk('sin activar conserva su Supresión',S.units.u1.tokens.suppression===3)}
for(const k of ['rally','act','panic','dist','veh','indom','once','droid','cbonus'])chk('cobertura '+k,(cnt[k]||0)>0);
console.log('ORÁCULO 751 (Rally/Suprimida/Pánico): '+nchk+' comprobaciones '+JSON.stringify(cnt));
console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,25).join('\n'):'SIN VIOLACIONES');
