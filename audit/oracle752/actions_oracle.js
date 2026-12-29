// ORÁCULO 752 (acciones de la unidad: Aim/Dodge/Standby/Recover, acciones máximas, no repetir acciones no-Move, Attack+Standby, tipos válidos).
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const start=(id,o)=>{o=o||{};let S=E.newGame(D,[{faction:o.fac||'Empire',units:[{id,upgrades:o.up||[]},{id:83,upgrades:[]}],hand:[]},{faction:'Rebel',units:[{id:47,upgrades:[]},{id:15,upgrades:[]}],hand:[]}],o.seed||5,{});for(const k in S.units)S.units[k].deployed=true;
 S.phase='activation';S.lastPass=[false,false];S.passed=[false,false];S.turn=0;S.sub='choose';S.players.forEach(q=>q.pool=['Heavy','Heavy']);const U=S.units.u1;U.order={faceup:true,rank:D.units[id].rank};
 const r=E.apply(D,S,{t:'activate',p:0,uid:'u1'});if(r.error)throw new Error(r.error);S=r.state;for(let g=0;g<5&&S.pend&&S.pend.length;g++){const q=S.pend[0];const r2=E.apply(D,S,{t:'decide',p:q.p,choice:q.opts.includes('skip')?'skip':q.opts[0],uids:[]});if(r2.error)break;S=r2.state}return {get S(){return S},ap(x){const r=E.apply(D,S,x);if(r.error)return r.error;S=r.state;return null}}};
// 1. Aim / Dodge: +1 ficha y -1 acción; segunda vez → error; tercera acción → sin acciones
for(const id of [60,47,79]){const w=start(id);const t=()=>w.S.units.u1.tokens;
 tick('aim');chk(id+' empieza con 2 acciones y sin Aim',w.S.cur.actions===2&&t().aim===0);
 tick('aim');chk(id+' aim ok',w.ap({t:'aim',p:0,uid:'u1'})===null);
 tick('aim');chk(id+' aim: +1 ficha y -1 acción',t().aim===1&&w.S.cur.actions===1);
 tick('aim');chk(id+' aim repetido → error "ya se hizo"',/ya se hizo/.test(w.ap({t:'aim',p:0,uid:'u1'})||''));
 tick('aim');chk(id+' el error no cambia fichas ni acciones',t().aim===1&&w.S.cur.actions===1);
 tick('dodge');chk(id+' dodge ok',w.ap({t:'dodge',p:0,uid:'u1'})===null&&t().dodge===1&&w.S.cur.actions===0);
 tick('dodge');chk(id+' sin acciones → error',/sin acciones/.test(w.ap({t:'recover',p:0,uid:'u1'})||''));
 tick('dodge');chk(id+' done = [aim,dodge]',w.S.cur.done.join()==='aim,dodge')}
// 2. dueño y turno
{const w=start(60);tick('own');chk('el rival no puede actuar con mi unidad',!!w.ap({t:'aim',p:1,uid:'u1'}));tick('own');chk('no puedo actuar con la unidad del rival',!!w.ap({t:'aim',p:0,uid:'u3'}));
 const w2=start(60);tick('own');chk('aim de una unidad que no es la activa → error',!!w2.ap({t:'aim',p:0,uid:'u2'}))}
// 3. Standby: Trooper/Ground Vehicle; fija 1 ficha; no con Attack; tras Standby no Attack
for(const [id,ok] of [[60,true],[47,true],[83,true],[19,false],[7,true]]){const w=start(id);const ty=D.units[id].type.trim();const exp=/Trooper$|Ground Vehicle$/.test(ty);if(exp!==ok&&id!==19&&id!==7){}
 const e=w.ap({t:'standby',p:0,uid:'u1'});tick('sb');chk('Standby '+id+' ('+ty+'): '+(exp?'permitido':'prohibido')+' (da '+e+')',(e===null)===exp);
 if(exp){tick('sb');chk('Standby '+id+': 1 ficha y -1 acción',w.S.units.u1.tokens.standby===1&&w.S.cur.actions===1);
  tick('sb');chk('Standby '+id+': después Attack → error',/Standby/.test(w.ap({t:'attack',p:0,uid:'u1',target:'u3',choices:[{mini:0,weapon:0}]})||''));
  tick('sb');chk('Standby repetido → error',/ya se hizo/.test(w.ap({t:'standby',p:0,uid:'u1'})||''))}}
{const w=start(60);w.S.cur.done.push('attack');tick('sb');chk('tras Attack, Standby → error',/Standby/.test(w.ap({t:'standby',p:0,uid:'u1'})||''));const w2=start(60);tick('sb');chk('sin Attack previo, Standby ok',w2.ap({t:'standby',p:0,uid:'u1'})===null)}
// 4. Recover: quita cualquier número de Supresión a elegir; endereza mejoras
for(const [sup,rm] of [[3,0],[3,1],[3,3],[2,2],[1,1]]){const w=start(60);w.S.units.u1.tokens.suppression=sup;const e=w.ap({t:'recover',p:0,uid:'u1'});tick('rec');chk('recover sup '+sup+' ok',e===null);
 tick('rec');chk('recover pide elegir cuántas quitar (opciones 0..'+sup+')',(w.S.pend||[]).some(q=>q.eff==='recoverN'&&q.opts.length===sup+1));
 const e2=w.ap({t:'decide',p:0,choice:'sup'+rm});tick('rec');chk('recover elegir quitar '+rm+' ('+e2+')',e2===null&&w.S.units.u1.tokens.suppression===sup-rm);
 tick('rec');chk('recover consume 1 acción',w.S.cur.actions===1)}
{const w=start(60);tick('rec');chk('recover sin Supresión no pide elección',w.ap({t:'recover',p:0,uid:'u1'})===null&&!(w.S.pend||[]).some(q=>q.eff==='recoverN'))}
// 5. Offensive/Defensive Stance: 2 fichas en vez de 1
{const oi=D.upgrades.findIndex(u=>u.name==='Offensive Stance'),di=D.upgrades.findIndex(u=>u.name==='Defensive Stance');
 if(oi>=0){const w=start(130,{fac:'Republic',up:[oi]});if(w){const e=w.ap({t:'aim',p:0,uid:'u1'});tick('stance');chk('Offensive Stance: aim da 2 fichas ('+e+')',e===null&&w.S.units.u1.tokens.aim===2)}}
 if(di>=0){const w=start(130,{fac:'Republic',up:[di]});const e=w.ap({t:'dodge',p:0,uid:'u1'});tick('stance');chk('Defensive Stance: dodge da 2 fichas ('+e+')',e===null&&w.S.units.u1.tokens.dodge===2)}}
// 6. Ready X (keyword) al hacer Standby
{const id=D.units.findIndex(u=>u&&u.dup_of==null&&(u.kw||[]).some(k=>/^Ready \d/.test(k))&&/Trooper$/.test(u.type));if(id>=0){const x=parseInt((D.units[id].kw.find(k=>/^Ready \d/.test(k))||'').match(/\d+/)[0]);const w=start(id,{fac:D.units[id].faction[0]+D.units[id].faction.slice(1).toLowerCase()});const e=w.ap({t:'standby',p:0,uid:'u1'});tick('ready');chk('Ready '+x+' ('+D.units[id].name+'): Standby da '+x+' Aim ('+e+', aim '+w.S.units.u1.tokens.aim+')',e===null&&w.S.units.u1.tokens.aim===x)}}
// 7. fin de activación: acciones sin gastar no importan; activated y turno
{const w=start(60);w.ap({t:'aim',p:0,uid:'u1'});tick('fin');chk('endActivation con 1 acción sin gastar ok',w.ap({t:'endActivation',p:0})===null&&w.S.units.u1.activated===true);tick('fin');chk('tras terminar no hay unidad activa',w.S.cur===null&&w.S.sub==='choose')}
for(const k of ['aim','dodge','own','sb','rec','fin'])chk('cobertura '+k,(cnt[k]||0)>0);
console.log('ORÁCULO 752 (Aim/Dodge/Standby/Recover/límites): '+nchk+' comprobaciones '+JSON.stringify(cnt));
console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,25).join('\n'):'SIN VIOLACIONES');
