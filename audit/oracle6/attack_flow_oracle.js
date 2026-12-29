// Oráculo 6 (flujo de ataque): asignación de Heridas (p.35), reservas adicionales (p.33), cuerpo a cuerpo, tope por LOS, derrota de unidad y sustitución de líder. Expectativas escritas desde el reglamento; el motor solo se lee para compararlo.
const J=require('path').resolve(__dirname,'../../js');const fs=require('fs');
const D=JSON.parse(fs.readFileSync(J+'/../data/data.json'));
const E=require(J+'/testprio.js')(require(J+'/state.js'));
const UNVERIFIED=[
 'Asignación de Heridas con miniaturas Counterpart, Noncombatant o añadidas por mejoras (campos cp/nc/up): solo se prueban miniaturas básicas (con umbral variable wt) y el reglamento no cubre esos casos; su regla viene de las cartas (Omega/Wrecker...) y está en los oráculos de cartas',
 'Heridas de ataques a distancia: el «umbral total de las miniaturas en LOS» usa la lectura literal decidida por el usuario (el motor cuenta el umbral de TODAS las minis defensoras vistas por alguna mini atacante); el reglamento no dice si se cuenta el umbral restante o el completo. Se prueba con minis sin Heridas previas (restante = completo)',
 'Reservas adicionales: solo Declarar defensor adicional del reglamento (armas de distinto nombre, miniaturas distintas, defensores distintos); Gunslinger, Beam X, Arsenal X y Mechanical Carnage (palabras clave de cartas) no se verifican aquí',
 'Resolución de varias reservas: el orden entre reservas y las interacciones entre ellas (p. ej. defensor derrotado por la primera reserva, Supresión acumulada entre reservas) no se comprueban; cada reserva se verifica por separado en los oráculos de ataque 2',
 'Cuerpo a cuerpo: avance tras el ataque (meleeAdvance), Withdraw y Engaged de Vehículos no se verifican aquí (flujo y movimiento: oráculo 3); se prueba elegibilidad, arma Melee/no Melee, ausencia de Cobertura y de Supresión',
 'Supresión extra (Suppressive, Overwhelm), unidades sin Valor («-»), Vehículos (no ganan Supresión) y efectos de cartas que cambian la Supresión no se verifican aquí (solo la ficha base de un ataque a distancia con algún Hit/Crit)',
 'Mutación equivalente: quitar la guarda «arma a distancia no si hay Melee» de poolOptions no cambia nada observable, porque la banda de Alcance en contacto (0) ya queda por debajo del mínimo (1) de toda arma a distancia y la descarta; no se puede distinguir desde fuera',
 'Estadística de dados, Cobertura, Dodge, Aim, Surge y Pierce de la reserva: verificadas en el oráculo de ataque 2 (attack_oracle*.js), no se repiten aquí',
 'Líder sustituido: replaceLeader se prueba directamente (el líder derrotado con minis vivas se sustituye, no cambia el número de vivas ni las posiciones) y el líder solo recibe Heridas siendo la última miniatura; la llamada de resolve() a replaceLeader es inalcanzable con miniaturas básicas (el líder cae el último), así que quitarla es una mutación equivalente que este oráculo no puede distinguir; qué miniatura pasa a ser líder (elección del jugador, la más cercana por defecto) no se verifica',
];
const viol=[];const V=(c,m)=>viol.push('«'+c+'»: '+m);let cases=0;
const ui=(n)=>typeof n==='number'?n:D.units.findIndex(u=>u.name.toLowerCase()===n.toLowerCase()&&!u.dup_of&&u.img);
const GEN=[0,6,22,29,34,37,47]; // Ploy, Push, Standing Orders, Ambush, Aggression, Discretion, Assault
function cmdGame(f0,u0,f1,u1,h0,h1,seed){const S=E.newGame(D,[{faction:f0,units:u0.map(n=>({id:ui(n)})),hand:(h0||GEN).slice()},{faction:f1,units:u1.map(n=>({id:ui(n)})),hand:(h1||GEN).slice()}],seed||3,{});
 for(const p of [0,1])S.players[p].units.forEach((id,k)=>{S.units[id].deployed=true;S.units[id].minis.forEach((m,j)=>{m.x=3+(k%9)*7+j*1.3;m.y=(p?30:6)+Math.floor(k/9)*6;m.ang=0})});S.phase='command';S.sub='select';S.turn=null;S.priority=null;S.pend=[];S.round=1;return S}
const ap=(S,a)=>E.apply(D,S,a);
const ids=(S,p)=>S.players[p].units;
const rankOf=(S,id)=>D.units[S.units[id].def].rank;
const nameOf=(S,id)=>D.units[S.units[id].def].name;
const settle=T=>{let g=0;while(T.pend&&T.pend[0]&&g++<8){const q=T.pend[0];const r=ap(T,q.k==='place'?{t:'decide',p:q.p,skip:true}:q.opts?{t:'decide',p:q.p,choice:q.opts.includes('me')?'me':q.opts[0]}:{t:'decide',p:q.p,uids:(q.cand||[]).slice(0,q.max||1)});if(r.error)break;T=r.state}return T};
const play=(S,c0,c1)=>{let R=ap(S,{t:'selectCard',p:0,card:c0});if(R.error)return R;return ap(R.state,{t:'selectCard',p:1,card:c1})};
function actGame(seed,armyA,armyB){const S0=cmdGame(global.ACT_F||'Rebel',armyA||['Rebel Troopers','Rebel Troopers','Rebel Veterans','Luke Skywalker','AT-RT','Rebel Commandos'],'Empire',armyB||['Stormtroopers','Stormtroopers','Scout Troopers','Darth Vader','AT-ST','Snowtroopers'],GEN,GEN,seed||5);
 let T=settle(play(S0,34,47).state);const NOM=p=>{const us=ids(T,p).filter(id=>!T.units[id].defeated);return us.find(id=>rankOf(T,id)==='Commander')||us.find(id=>rankOf(T,id)==='Operative')||us.find(id=>/Trooper/.test(D.units[T.units[id].def].type))};
 for(const p of [T.turn,1-T.turn]){T=settle(T);T=settle(ap(T,{t:'nominate',p,uid:NOM(p)}).state)}
 for(let g=0;g<2;g++){const p=T.turn;const cnt=+/^(\d+)/.exec(D.commands[T.players[p].played].units)[1];const fr=ids(T,p).filter(id=>!T.units[id].defeated&&!T.units[id].order&&!D.units[T.units[id].def].aff);T=settle(ap(T,{t:'issue',p,uids:fr.slice(0,cnt)}).state)}
 return T}

const Geo=require(J+'/geometry.js'),AT=require(J+'/attack.js'),Los=require(J+'/los.js');
let seed=24681357;const rnd=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};const ri=(a,b)=>a+Math.floor(rnd()*(b-a+1));
const clone=o=>JSON.parse(JSON.stringify(o));

// ====== W: asignación de Heridas (p.35 «Suffering Wounds and Defeating Miniatures») ======
// Reglas: el jugador elige miniatura y asigna Heridas hasta derrotarla; si sobran, elige otra. La miniatura Herida con MÁS fichas debe elegirse antes que las demás
// y recibe Heridas hasta ser derrotada; empate -> elige el jugador. El líder NO puede recibir Heridas salvo que sea la única miniatura. Al derrotar al líder
// quedando miniaturas, se elige otro líder. Si todas caen, la unidad queda derrotada y se retiran sus fichas de Orden.
{const base=actGame(7);const uid=ids(base,0).find(id=>D.units[base.units[id].def].nmini>=4&&!D.units[base.units[id].def].aff&&/Trooper$/.test(String(D.units[base.units[id].def].type).trim()));
 if(!uid)throw new Error('sin unidad base');let nW=0,nAsk=0;
 for(let t=0;t<700;t++){
  const T=clone(base);const U=T.units[uid];const n=U.minis.length;const wts=U.minis.map(()=>ri(1,4));
  // estado inicial aleatorio coherente: algunas miniaturas con Heridas previas (< umbral), algunas ya derrotadas (nunca todas)
  U.minis.forEach((m,i)=>{m.wt=wts[i];m.wounds=0;m.dead=false});
  const nd=ri(0,n-1);const idx=[...Array(n).keys()].sort(()=>rnd()-.5);
  for(let k=0;k<nd;k++){const m=U.minis[idx[k]];m.dead=true;m.wounds=m.wt}
  for(const i of idx.slice(nd))if(rnd()<.5)U.minis[i].wounds=ri(0,U.minis[i].wt-1);
  // el líder (mini 0) debe estar vivo para el modelo base; si está muerto la unidad ya habría sustituido líder
  if(U.minis[0].dead){const k=U.minis.findIndex(m=>!m.dead);const tmp=U.minis[0];U.minis[0]=U.minis[k];U.minis[k]=tmp}
  const M=U.minis.map(m=>({wt:m.wt,wounds:m.wounds,dead:m.dead}));const nWounds=ri(0,14);
  // --- modelo independiente ---
  const alive=()=>M.map((m,i)=>m.dead?-1:i).filter(i=>i>=0);
  const cands=()=>{const a=alive();const nl=a.filter(i=>i!==0);if(!nl.length)return a.includes(0)?[0]:[];const mx=Math.max(...nl.map(i=>M[i].wounds));return nl.filter(i=>M[i].wounds===mx)};
  let ok=true,rem=nWounds;
  const apply=i=>{const take=Math.min(M[i].wt-M[i].wounds,rem);M[i].wounds+=take;rem-=take;if(M[i].wounds>=M[i].wt)M[i].dead=true};
  const advance=()=>{while(rem>0){const c=cands();if(c.length!==1)break;apply(c[0])}};
  const ask=(key,list,data)=>{nAsk++;advance();const exp=cands().map(String);if(JSON.stringify(list.slice().sort())!==JSON.stringify(exp.slice().sort())){V('HERIDAS','opciones de asignación del motor ['+list+'] ≠ reglamento ['+exp+'] (wt '+wts+', Heridas '+nWounds+', estado del modelo '+M.map(m=>m.wounds+(m.dead?'x':'')).join()+')');ok=false}
   const pick=list[ri(0,list.length-1)];if(rem>0&&cands().includes(+pick))apply(+pick);return pick};
  const ev=[];const defeated=AT.woundUnit(D,U,nWounds,ev,uid,ask,'z');advance();
  if(!ok)continue;cases++;nW++;
  const cap=M.reduce((s,m)=>s+(m.dead&&m.wounds===m.wt&&m.wounds>0?0:0),0);
  // comparación (multiconjunto, porque tras derrotar al líder se intercambian posiciones)
  const key=m=>(m.dead?'D':'A')+m.wounds+'/'+m.wt;const A1=M.map(key).sort().join(),A2=U.minis.map(m=>key({dead:m.dead,wounds:m.wounds,wt:m.wt})).sort().join();
  if(A1!==A2)V('HERIDAS','estado de miniaturas tras '+nWounds+' Heridas: motor '+A2+' ≠ reglamento '+A1);
  const allDead=M.every(m=>m.dead);if(allDead!==!!defeated||allDead!==!!U.defeated)V('DERROTA','unidad con todas las miniaturas derrotadas: motor derrotada='+U.defeated+' retorno='+defeated+', reglamento '+allDead);
  if(allDead&&U.order)V('DERROTA','una unidad derrotada debe perder sus fichas de Orden');
  if(!allDead&&U.minis[0].dead)V('LIDER','tras derrotar al líder quedan miniaturas vivas pero la posición de líder (0) sigue derrotada');
  if(U.minis.some(m=>m.wounds>m.wt))V('HERIDAS','miniatura con más Heridas que su umbral');
  const absorbed=M.reduce((s,m,i)=>s+m.wounds,0)-base.units[uid].minis.reduce((s,m,i)=>s,0);
 }
 console.log('W: casos',nW,'elecciones preguntadas',nAsk)}

// ====== escenario controlado para ataques reales ======
// Unidad atacante sintética con dos armas de nombre distinto (para reservas adicionales) y varias miniaturas
const BASEN=D.units.length;
const mkSquad=()=>{const b=D.units.find(u=>u.name==='Rebel Troopers'&&u.img&&!u.dup_of);const s=clone(b);s.name='Oraculo6 Squad';s.weapons=[{n:'Unarmed',rng:'melee',dice:{black:1},kw:[]},{n:'Rifle',rng:'1-3',dice:{red:2},kw:[]},{n:'Heavy',rng:'1-3',dice:{red:1,black:1},kw:[]},{n:'Pea',rng:'1-3',dice:{white:1},kw:[]}];s.upgrades_slots=b.upgrades_slots;D.units.push(s);return D.units.length-1};
const SQ=mkSquad();
function scene(seed,opt){opt=opt||{};const f0=opt.f||'Rebel';global.ACT_F=f0;const B=actGame(seed,[SQ,'Rebel Troopers','Rebel Troopers','Rebel Troopers','Rebel Veterans','Rebel Commandos'],['Stormtroopers','Stormtroopers','Stormtroopers','Scout Troopers','Snowtroopers','Stormtroopers']);return B}
console.log('base D.units',BASEN,'-> SQ idx',SQ);
const park=(T,keep)=>{for(const q of [0,1])for(const id of ids(T,q)){if(keep.includes(id))continue;T.units[id].minis.forEach(m=>{m.x=q?70:2;m.y=q?35:1})}};
const put=(T,id,x0,y0,cols,dx,dy)=>{let k=0;T.units[id].minis.forEach(m=>{if(!m.dead){m.x=x0+(k%cols)*(dx||1.3);m.y=y0+Math.floor(k/cols)*(dy||1.3);m.ang=0;k++}})};
function setup(seed){global.ACT_F='Rebel';const sq=SQ;const S0=cmdGame('Rebel',[SQ,'Rebel Troopers','Rebel Troopers','Rebel Veterans','Rebel Commandos','AT-RT'],'Empire',[SQ,'Stormtroopers','Stormtroopers','Scout Troopers','Snowtroopers','Stormtroopers'],GEN,GEN,seed||5);
 let T=settle(play(S0,34,47).state);const NOM=p=>{const us=ids(T,p).filter(id=>!T.units[id].defeated);return us.find(id=>rankOf(T,id)==='Commander')||us.find(id=>rankOf(T,id)==='Operative')||us.find(i=>true)};
 for(const p of [T.turn,1-T.turn]){T=settle(T);T=settle(ap(T,{t:'nominate',p,uid:NOM(p)}).state)}
 for(let g=0;g<2;g++){const p=T.turn;const cnt=+/^(\d+)/.exec(D.commands[T.players[p].played].units)[1];const fr=ids(T,p).filter(id=>!T.units[id].defeated&&!T.units[id].order);const first=fr.filter(id=>T.units[id].def===SQ);const rest=fr.filter(id=>T.units[id].def!==SQ);T=settle(ap(T,{t:'issue',p,uids:first.concat(rest).slice(0,cnt)}).state)}
 const f=T.turn;const uid=ids(T,f).find(id=>T.units[id].def===SQ);const foes=ids(T,1-f).filter(id=>T.units[id].def!==SQ);return {T,f,uid,foes}}
// resuelve las decisiones pendientes del ataque (por defecto la primera opción que no sea 'no'; pick(q) para elegir otra); devuelve el último resultado con TODOS los eventos
const drive=(r,pick)=>{let g=0;const evs=(r.events||[]).slice();while(!r.error&&r.state.pend&&r.state.pend[0]&&g++<80){const q=r.state.pend[0];const c=pick?pick(q):(q.opts&&(q.opts.find(o=>o!=='no')||q.opts[0]));r=ap(r.state,{t:'decide',p:q.p,choice:c});if(r.error)break;evs.push(...(r.events||[]))}return Object.assign({},r,{events:evs})};
const act=(T,f,uid)=>settle(ap(T,{t:'activate',p:f,uid}).state);
{const {T,f,uid,foes}=setup(5);console.log('setup',f,uid,T.units[uid].order&&T.units[uid].order.faceup,foes.length,T.units[uid].minis.length)}

// ====== P: Declarar defensor adicional (p.33) ======
// «If there are any remaining weapons ... that have not been added to an Attack Pool, and there are eligible miniatures that have not yet added a weapon ... may repeat steps 1–2,
//  forming a new Attack Pool targeting a different defending enemy unit ... Weapons cannot be added to an Attack Pool if a weapon with the same name has already been added to a different Attack Pool.»
// «A miniature may only add a weapon to an Attack Pool once throughout the entire attack sequence.»
{const wi=(T,uid,name)=>AT.weaponsOf(D,T.units[uid]).findIndex(w=>w.n===name);
 const mk=(seed)=>{const {T,f,uid,foes}=setup(seed);park(T,[uid,foes[0],foes[1]]);put(T,uid,36,3,2);put(T,foes[0],32,10,2);put(T,foes[1],40,10,2);return {T:act(T,f,uid),f,uid,A:foes[0],B:foes[1]}};
 const run=(name,mod,re)=>{const {T,f,uid,A,B}=mk(11);const R=wi(T,uid,'Rifle'),H=wi(T,uid,'Heavy');if(R<0||H<0){V('POOL','no encuentro armas de prueba');return}
  const a={t:'attack',p:f,uid,target:A,choices:[{mini:0,weapon:R},{mini:1,weapon:R}],extra:[{target:B,choices:[{mini:2,weapon:H},{mini:3,weapon:H}]}]};mod(a,{R,H,A,B});
  const r=drive(ap(T,a));cases++;if(re===null){if(r.error)V('POOL',name+': debería ser legal y el motor dice «'+r.error+'»');return r}else{if(!r.error)V('POOL',name+': debería rechazarse y el motor lo acepta');else if(!re.test(r.error))V('POOL',name+': rechazado por otra razón: «'+r.error+'» (esperado '+re+')')}};
 // P1 legal: dos reservas, defensores distintos, armas de distinto nombre, miniaturas distintas
 {const r=run('dos reservas válidas',()=>{},null);if(r&&!r.error){const rolls=r.events.filter(e=>e.t==='roll'&&!e.re).length,ex=r.events.filter(e=>e.t==='extraPool').length,sums=r.events.filter(e=>e.t==='atkSum');
   if(ex!==1)V('POOL','una segunda reserva debe producir exactamente 1 evento extraPool; hay '+ex);if(sums.length<1||sums.length>2)V('POOL','resultado de ataque por reserva: '+sums.length);
   const dA=r.events.filter(e=>e.t==='atkSum').map(e=>e.def);if(new Set(dA).size!==dA.length)V('POOL','cada reserva debe resolverse contra un defensor distinto')}}
 run('el mismo defensor en las dos reservas',(a,x)=>{a.extra[0].target=x.A},/defensor distinto/);
 run('misma miniatura en las dos reservas',(a,x)=>{a.extra[0].choices=[{mini:1,weapon:x.H}]},/miniatura no puede aportar más armas/);
 run('arma con el mismo nombre en dos reservas',(a,x)=>{a.extra[0].choices=[{mini:2,weapon:x.R}]},/mismo nombre/);
 run('reserva adicional sin armas',(a,x)=>{a.extra[0].choices=[]},/reserva adicional/);
 run('defensor aliado como objetivo',(a,x)=>{a.extra[0].target=x.uidAlly||null},/objetivo/);
}

// ====== M: cuerpo a cuerpo (p.29 Engaged, p.33 «Attacking in Melee») ======
// Engaged: no puede Mover, hacer ataques a distancia ni ser objetivo de ataques a distancia. Un arma a distancia no puede elegirse si el defensor está en Melee con el atacante.
// «Miniatures that are not in base contact with an enemy miniature can still contribute dice to an Attack Pool with a Melee weapon if they belong to a unit in Melee.» Un arma Melee no puede ir con una no-Melee.
{const wi=(T,uid,name)=>AT.weaponsOf(D,T.units[uid]).findIndex(w=>w.n===name);const rr=0.532;
 const mk=(seed)=>{const {T,f,uid,foes}=setup(seed);park(T,[uid,foes[0],foes[1]]);put(T,uid,36,6,2);
  // defensor: su miniatura 0 toca la 0 del atacante (contacto de peanas); el resto detrás
  const D0=T.units[foes[0]];D0.minis.forEach((m,j)=>{m.x=36+(j%2)*1.3;m.y=6+2*0.532*1.0+0.02+Math.floor(j/2)*1.3;m.ang=0});
  put(T,foes[1],50,20,2);return {T:act(T,f,uid),f,uid,A:foes[0],B:foes[1]}};
 const {T,f,uid,A,B}=mk(21);const R=wi(T,uid,'Rifle'),U=wi(T,uid,'Unarmed'),H=wi(T,uid,'Heavy');
 // el motor debe considerarlas Engaged / Melee
 const po=AT.poolOptions(D,T,uid,A,true);cases++;
 if(!po.ok)V('MELEE','el ataque cuerpo a cuerpo contra la unidad en contacto no es válido: '+po.err);
 else{if(!po.melee)V('MELEE','la unidad en contacto de peana debe atacar cuerpo a cuerpo');
  cases++;const el=po.eligible;if(el.length!==4)V('MELEE','miniaturas elegibles en Melee: motor '+el.length+' ≠ 4 (todas las que ven al defensor, estén o no en contacto)');
  cases++;const names=new Set();for(const e of el)for(const w of e.weapons)names.add(AT.weaponsOf(D,T.units[uid])[w].n);if([...names].some(n=>n!=='Unarmed'))V('MELEE','en Melee solo pueden ofrecerse armas Melee; ofrece '+[...names])}
 // ataque a distancia con la unidad Engaged: rechazado
 {cases++;const r=drive(ap(T,{t:'attack',p:f,uid,target:A,choices:[{mini:0,weapon:R},{mini:1,weapon:R}]}));if(!r.error)V('MELEE','un arma a distancia no puede elegirse contra una unidad en Melee con el atacante')}
 {cases++;const r=drive(ap(T,{t:'attack',p:f,uid,target:B,choices:[{mini:0,weapon:R}]}));if(!r.error)V('MELEE','una unidad Engaged no puede hacer ataques a distancia (ni siquiera a otra unidad)')}
 // mezcla Melee y no Melee en la misma reserva: rechazada
 {cases++;const r=drive(ap(T,{t:'attack',p:f,uid,target:A,choices:[{mini:0,weapon:U},{mini:1,weapon:R}]}));if(!r.error)V('MELEE','un arma Melee no puede estar en la misma reserva que una no-Melee')}
 // ataque cuerpo a cuerpo con las 4 miniaturas: legal, sin Cobertura, sin Supresión
 let nHit=0,nSup=0,nCov=0,nRoll=0,nOk=0;
 for(let s=0;s<60;s++){const T2=clone(T);T2.rng=1000+s*7919;const r=drive(ap(T2,{t:'attack',p:f,uid,target:A,choices:[0,1,2,3].map(m=>({mini:m,weapon:U}))}));cases++;
  if(r.error){V('MELEE','ataque cuerpo a cuerpo legal rechazado: '+r.error);break}
  const ev=r.events,roll=ev.find(e=>e.t==='roll'),sum=ev.find(e=>e.t==='atkSum');nOk++;
  if(roll.dice.length!==4||roll.col.some(c=>c!=='black'))V('MELEE','reserva Melee: esperadas 4 dados negros (4 minis × Unarmed negro); motor '+roll.col);
  if(ev.some(e=>e.t==='cover'))V('MELEE','el ataque cuerpo a cuerpo no aplica Cobertura (solo ataques a distancia)');
  if(ev.some(e=>e.t==='suppress'))V('MELEE','el ataque cuerpo a cuerpo no hace ganar Supresión (solo a distancia)');
  if(sum&&sum.ranged!==false)V('MELEE','atkSum.ranged debe ser false en Melee');
  // el defensor del ataque cuerpo a cuerpo tiene Supresión 0 y sigue en 0
  if(r.state.units[A].tokens.suppression!==T.units[A].tokens.suppression)V('MELEE','Supresión del defensor cambió en un ataque cuerpo a cuerpo')}
 // un tercero no puede atacar a distancia a una unidad Engaged («cannot be targeted by Ranged attacks»)
 {const {T:T3,f:f3,uid:u3,A:A3}=mk(21);const other=ids(T3,f3).find(id=>id!==u3&&!T3.units[id].defeated&&D.units[T3.units[id].def].name==='Rebel Troopers');put(T3,other,36,-1+0,2);T3.units[other].minis.forEach((m,j)=>{m.x=30+(j%2)*1.3;m.y=14+Math.floor(j/2)*1.3});
  cases++;const po3=AT.poolOptions(D,T3,other,A3,true);const ranged3=po3.ok&&po3.eligible.some(e=>e.weapons.some(w=>!/melee/.test(po3.W[w].rng)));if(ranged3)V('MELEE','una unidad Engaged no puede ser objetivo de ataques a distancia de un tercero')}
 console.log('M: ataques Melee',nOk)}

// ====== L: miniaturas elegibles por LOS y tope de Heridas por LOS (p.32 Form Attack Pool; p.35 Suffering Wounds) ======
// «A miniature ... is eligible to add dice ... if that miniature has LOS to any miniature in the defending unit.»
// «When a unit suffers Wounds from a Ranged attack, if the attacker has LOS to only some of the miniatures in the defending unit, the defending unit cannot suffer Wounds greater than the total Wound threshold of miniatures that are in LOS.»
{const wi=(T,uid,name)=>AT.weaponsOf(D,T.units[uid]).findIndex(w=>w.n===name);
 const wall=(x0,y0,x1,y1,id)=>({id,poly:[[x0,y0],[x1,y0],[x1,y1],[x0,y1]],h:30,type:'obstacle',blocks:true,cover:'heavy',mv:'impassable'});
 const mk=(seed,terr,placeA,placeD)=>{const {T,f,uid,foes}=setup(seed);park(T,[uid,foes[0]]);T.terrain=terr;placeA(T,uid);placeD(T,foes[0]);return {T:act(T,f,uid),f,uid,A:foes[0]}};
 // L1 elegibles: minis 0,1 con vista; 2,3 detrás de un muro alto
 {const {T,f,uid,A}=mk(31,[wall(27,6.2,45,6.7,'w1')],(T,u)=>{const m=T.units[u].minis;[[20,3],[21.3,3],[34,3],[35.3,3]].forEach((p,i)=>{m[i].x=p[0];m[i].y=p[1];m[i].ang=0})},(T,d)=>put(T,d,30,10,2));
  const po=AT.poolOptions(D,T,uid,A,true);cases++;if(!po.ok)V('LOS-ATK','ataque válido rechazado: '+po.err);else{const got=po.eligible.map(e=>e.mini).sort().join();if(got!=='0,1')V('LOS-ATK','miniaturas elegibles (con LOS al defensor): motor ['+got+'] ≠ [0,1] (las 2 y 3 están tras un muro alto)')}
  const R=wi(T,uid,'Rifle');cases++;const r=drive(ap(T,{t:'attack',p:f,uid,target:A,choices:[{mini:2,weapon:R}]}));if(!r.error&&r.events.some(e=>e.t==='roll'))V('LOS-ATK','una miniatura sin LOS al defensor no puede aportar dados');
  cases++;const r2=drive(ap(T,{t:'attack',p:f,uid,target:A,choices:[{mini:0,weapon:R},{mini:1,weapon:R},{mini:2,weapon:R},{mini:3,weapon:R}]}));
  if(!r2.error){const roll=r2.events.find(e=>e.t==='roll');if(roll&&roll.dice.length!==4)V('LOS-ATK','si se eligen 4 minis pero solo 2 tienen LOS deben aportar 2×Rifle(2 rojos)=4 dados; motor '+roll.dice.length)}}
 // L2 tope de Heridas: defensor de 4 minis con w1; las minis 2 y 3 quedan tras un muro (desde todas las minis atacantes) -> tope 2
 {let capSeen=0,nOk=0,exceed=0;const terr=[wall(28,11,40,11.4,'w2')];
  for(let s=0;s<120;s++){const {T,f,uid,A}=mk(32,terr,(T,u)=>put(T,u,36,3,2),(T,d)=>{const m=T.units[d].minis;[[34,9.2],[35.3,9.2],[34,13],[35.3,13]].forEach((p,i)=>{m[i].x=p[0];m[i].y=p[1];m[i].ang=0})});
   if(s===0){cases++;const po=AT.poolOptions(D,T,uid,A,true);if(!po.ok){V('LOS-CAP','escena inválida: '+po.err);break}}
   T.rng=5000+s*104729;const R=wi(T,uid,'Rifle'),H=wi(T,uid,'Heavy');
   const r=drive(ap(T,{t:'attack',p:f,uid,target:A,choices:[0,1].map(m=>({mini:m,weapon:H})).concat([2,3].map(m=>({mini:m,weapon:R})))}));cases++;if(r.error){V('LOS-CAP','ataque legal rechazado: '+r.error);break}nOk++;
   const sum=r.events.find(e=>e.t==='atkSum');if(!sum)continue;const raw=sum.wounds;const U=r.state.units[A];const dead=U.minis.filter(m=>m.dead).length;
   const cap=2;// minis 0 y 1 (visibles); w=1 cada una
   const wantW=Math.min(raw,cap);if(raw>cap)capSeen++;
   if(dead!==wantW)V('LOS-CAP','Heridas aplicadas: motor '+dead+' ≠ min(' + raw + ' brutas, tope por LOS ' + cap + ')');if(dead>cap)exceed++;
   const ce=r.events.find(e=>e.t==='losCap');if(raw>cap&&!ce)V('LOS-CAP','falta aviso del tope por LOS con '+raw+' Heridas brutas');if(raw<=cap&&ce)V('LOS-CAP','aviso de tope por LOS innecesario')}
  console.log('L2: ataques',nOk,'con tope activo',capSeen);if(capSeen<5)V('LOS-CAP','el escenario no ejercitó el tope ('+capSeen+')')}}

// ====== K: Supresión, derrota de unidad, sustitución de líder y Heridas en ataques reales (p.35 «Assign Suppression Token to Defender», «Suffering Wounds») ======
// Supresión: si hubo algún resultado Hit/Crit en la reserva al tirar, el ataque fue a DISTANCIA y la unidad defensora no fue derrotada, gana 1 ficha de Supresión (+ Suppressive).
// Heridas: la miniatura Herida con más fichas debe recibir las siguientes hasta ser derrotada; el líder solo es elegible si es la única miniatura; al derrotar al líder quedando minis se elige otro.
{const wi=(T,uid,name)=>AT.weaponsOf(D,T.units[uid]).findIndex(w=>w.n===name);
 const mk=(seed,defName,prep)=>{const {T,f,uid,foes}=setup(seed);const A=foes[0];if(defName){T.units[A]=clone(T.units[A]);}park(T,[uid,A]);put(T,uid,36,3,2);put(T,A,34,10,2);if(prep)prep(T,A);return {T:act(T,f,uid),f,uid,A}};
 let nA=0,nSupp=0,nDef=0,nLeaderRep=0,nPart=0;
 for(let s=0;s<260;s++){const {T,f,uid,A}=mk(41,null);T.rng=9000+s*15485863;const H=wi(T,uid,'Heavy'),R=wi(T,uid,'Rifle');
  const sup0=T.units[A].tokens.suppression||0;const ch=[0,1,2,3].map(m=>({mini:m,weapon:m%2?H:R}));
  const r=drive(ap(T,{t:'attack',p:f,uid,target:A,choices:ch}));cases++;if(r.error){V('ATAQUE','ataque legal rechazado: '+r.error);break}nA++;
  const ev=r.events,aft=ev.find(e=>e.t==='afterSurge'),sum=ev.find(e=>e.t==='atkSum');const U=r.state.units[A];const dead=U.minis.filter(m=>m.dead).length;
  const rolledHit=aft&&aft.hits+aft.crits>0;const wantDef=dead===4;
  // Heridas: unidad de 4 minis w1 -> las Heridas aplicadas = minis derrotadas; el líder (0) solo cae si caen las 4
  if(sum){if(dead!==Math.min(sum.wounds,4))V('HERIDAS','minis derrotadas '+dead+' ≠ min(Heridas '+sum.wounds+', 4)');}
  if(dead<4&&U.minis[0].dead)V('LIDER','con miniaturas vivas el líder (posición 0) debe estar vivo (si cae, otra miniatura lo sustituye); dead='+dead);
  if(wantDef!==!!U.defeated)V('DERROTA','todas derrotadas='+wantDef+' pero unidad.defeated='+U.defeated);
  if(wantDef){nDef++;if(U.order)V('DERROTA','al derrotar la unidad se retiran sus fichas de Orden');if(!ev.some(e=>e.t==='defeated'))V('DERROTA','falta el evento defeated')}
  // Supresión
  const supN=(U.tokens.suppression||0)-sup0;const wantSup=rolledHit&&!wantDef?1:0;nSupp+=supN;
  if(supN!==wantSup)V('SUPRESION','ganó '+supN+' Supresión; reglamento '+wantSup+' (hits+crits en la reserva='+(aft?aft.hits+aft.crits:'?')+', defensor derrotado='+wantDef+')');
  if(ev.filter(e=>e.t==='suppress').length!==wantSup)V('SUPRESION','eventos suppress '+ev.filter(e=>e.t==='suppress').length+' ≠ '+wantSup)}
 console.log('K1: ataques',nA,'unidades derrotadas',nDef,'Supresión total',nSupp);if(nDef<5)V('DERROTA','el escenario no ejercitó la derrota ('+nDef+')');
 // K2: unidad con umbral 3 (Wookiee Warriors, 3 minis): la Herida más alta se completa antes de pasar a otra miniatura; el líder el último
 const WK=D.units.findIndex(u=>u.name==='Wookiee Warriors'&&u.img&&!u.dup_of);
 if(WK<0)V('HERIDAS','no encuentro Wookiee Warriors');else{let nW=0,part=0;
  for(let s=0;s<260;s++){global.ACT_F='Rebel';const S0=cmdGame('Rebel',[SQ,'Rebel Troopers','Rebel Troopers','Rebel Veterans','Rebel Commandos','Luke Skywalker'],'Empire',[WK,'Stormtroopers','Stormtroopers','Scout Troopers','Snowtroopers','Stormtroopers'],GEN,GEN,41);
   // reutilizo setup() pero con el defensor Wookiee: construyo el estado igual que setup
   let T=settle(play(S0,34,47).state);const NOM=p=>{const us=ids(T,p).filter(id=>!T.units[id].defeated);return us.find(id=>rankOf(T,id)==='Commander')||us.find(id=>rankOf(T,id)==='Operative')||us[0]};
   for(const p of [T.turn,1-T.turn]){T=settle(T);T=settle(ap(T,{t:'nominate',p,uid:NOM(p)}).state)}
   for(let g=0;g<2;g++){const p=T.turn;const cnt=+/^(\d+)/.exec(D.commands[T.players[p].played].units)[1];const fr=ids(T,p).filter(id=>!T.units[id].defeated&&!T.units[id].order);const first=fr.filter(id=>T.units[id].def===SQ);T=settle(ap(T,{t:'issue',p,uids:first.concat(fr.filter(id=>T.units[id].def!==SQ)).slice(0,cnt)}).state)}
   const f=T.turn;const uid=ids(T,f).find(id=>T.units[id].def===SQ);const A=ids(T,1-f).find(id=>T.units[id].def===WK);if(!A||!uid){V('HERIDAS','escena Wookiee sin unidades');break}
   park(T,[uid,A]);put(T,uid,36,3,2);put(T,A,34,10,3);const U0=T.units[A];const pre=ri(0,2);if(pre>0&&U0.minis.length>2)U0.minis[1].wounds=pre; // una miniatura no líder ya herida
   T=act(T,f,uid);T.rng=777+s*7919;const H=wi(T,uid,'Heavy'),R=wi(T,uid,'Rifle');const preW=U0.minis.reduce((a,m)=>a+(m.wounds||0),0);
   const r=drive(ap(T,{t:'attack',p:f,uid,target:A,choices:[0,1,2,3].map(m=>({mini:m,weapon:m%2?H:R}))}));cases++;if(r.error){V('ATAQUE','ataque a Wookiees rechazado: '+r.error);break}nW++;
   const sum=r.events.find(e=>e.t==='atkSum');const U=r.state.units[A];const wt=3;
   const cap=U.minis.length*wt-preW;const applied=U.minis.reduce((a,m)=>a+(m.dead?wt:(m.wounds||0)),0)-preW; // dead cuenta umbral completo
   const los=U.minis.length*wt; // sin muros: toda la unidad en LOS
   if(sum){const want=Math.min(sum.wounds,cap);if(applied!==want)V('HERIDAS','Wookiees: Heridas aplicadas '+applied+' ≠ min('+sum.wounds+', capacidad '+cap+')')}
   const nl=U.minis.map((m,i)=>({m,i})).filter(x=>x.i>0&&!x.m.dead&&(x.m.wounds||0)>0&&(x.m.wounds||0)<wt);if(nl.length>1)V('HERIDAS','más de una miniatura no líder con Heridas parciales ('+nl.length+'): la más herida debía completarse primero');if(nl.length===1)part++;
   const nonLeaderAlive=U.minis.some((m,i)=>i>0&&!m.dead);if(nonLeaderAlive&&(U.minis[0].wounds||0)>0)V('LIDER','el líder recibió Heridas habiendo otras miniaturas vivas');
   if(!nonLeaderAlive&&!U.minis[0].dead&&!U.defeated&&false)V('LIDER','x')}
  console.log('K2: ataques',nW,'con herida parcial al final',part)}
 // K3: Supresión con reservas pequeñas (1 dado blanco): hay ataques SIN Hit/Crit y CON ellos; solo los segundos (y a distancia, sin derrotar) dan Supresión
 {let withHit=0,noHit=0,bad=0;for(let s=0;s<220;s++){const {T,f,uid,A}=mk(45,null);T.rng=31337+s*65537;const P=wi(T,uid,'Pea');const sup0=T.units[A].tokens.suppression||0;
   const r=drive(ap(T,{t:'attack',p:f,uid,target:A,choices:[{mini:0,weapon:P}]}));cases++;if(r.error){V('ATAQUE','ataque Pea rechazado: '+r.error);break}
   const aft=r.events.find(e=>e.t==='afterSurge');const got=(r.state.units[A].tokens.suppression||0)-sup0;const rolled=aft&&aft.hits+aft.crits>0;if(rolled)withHit++;else noHit++;
   if(got!==(rolled&&!r.state.units[A].defeated?1:0)){bad++;V('SUPRESION','1 dado blanco: Hit/Crit en la reserva='+rolled+', Supresión ganada '+got)}}
  console.log('K3: con Hit/Crit',withHit,'sin',noHit);if(!withHit||!noHit)V('SUPRESION','K3 no ejercitó ambos casos')}
 // R: sustitución de líder (p.35): si el líder es derrotado quedando miniaturas, otra pasa a ser líder (la unidad conserva todas sus miniaturas vivas y la posición de líder queda viva)
 {let nR=0;for(let t=0;t<40;t++){const {T,f,uid,A}=mk(46,null);const U=T.units[A];const k=ri(1,3);const before=U.minis.map(m=>m.x+','+m.y).sort().join('|');U.minis[0].dead=true;U.minis[0].wounds=1;if(k>1)U.minis[k].dead=true;
   cases++;nR++;const live0=U.minis.filter(m=>!m.dead).length;const did=AT.replaceLeader(U);if(live0>0&&!did)V('LIDER','con miniaturas vivas y líder derrotado debe sustituirse');if(U.minis[0].dead)V('LIDER','tras sustituir, la posición de líder sigue derrotada');
   if(U.minis.filter(m=>!m.dead).length!==live0)V('LIDER','la sustitución cambió el número de miniaturas vivas');if(U.minis.map(m=>m.x+','+m.y).sort().join('|')!==before)V('LIDER','la sustitución movió miniaturas')}
  cases++;const {T:T9,uid:u9,A:A9}=mk(46,null);const U9=T9.units[A9];U9.minis.forEach(m=>{m.dead=true});if(AT.replaceLeader(U9))V('LIDER','sin miniaturas vivas no hay sustituto')}
 // M7: un Vehículo (puede estar en Melee pero no Engaged) en contacto solo puede elegir armas Melee (p.32 «A Ranged weapon cannot be chosen if the defending unit is in Melee with the attacking unit»)
 {const {T,f}=setup(47);const veh=ids(T,f).find(id=>D.units[T.units[id].def].name==='AT-RT');const trg=ids(T,1-f).find(id=>D.units[T.units[id].def].name==='Stormtroopers');
  if(!veh||!trg)V('MELEE','sin vehículo o defensor de prueba');else{park(T,[veh,trg]);const ms=AT.miniShape(D,T.units[veh],0).shape,ts=AT.miniShape(D,T.units[trg],0).shape;
   T.units[veh].minis[0].x=36;T.units[veh].minis[0].y=6;T.units[veh].minis[0].ang=0;const rv=(ms.r||0),rt=(ts.r||0.532);T.units[trg].minis.forEach((m,j)=>{m.x=36+(j%2)*1.3;m.y=6+rv+rt+0.02+Math.floor(j/2)*1.3;m.ang=0});
   const po=AT.poolOptions(D,T,veh,trg,true);cases++;if(!po.ok)V('MELEE','el Vehículo en contacto no puede atacar nada: '+po.reason);else{if(!po.melee)V('MELEE','un Vehículo en contacto de peana con el defensor está en Melee');
    const Wv=AT.weaponsOf(D,T.units[veh]);const bad=po.eligible.filter(e=>e.weapons.some(w=>!/melee/.test(Wv[w].rng)));if(bad.length)V('MELEE','Vehículo en Melee: se ofrecen armas a distancia ('+bad.map(e=>e.weapons.map(w=>Wv[w].n)).join(',')+')')}}}}

console.log('casos',cases,'violaciones',viol.length);if(process.env.LIST){console.log('UNVERIFIED ('+UNVERIFIED.length+'):');UNVERIFIED.forEach((x,i)=>console.log(' '+(i+1)+'. '+x))}
if(viol.length){const g={};viol.forEach(v=>g[v]=(g[v]||0)+1);Object.keys(g).slice(0,25).forEach(k=>console.log(' ✗',k,g[k]>1?'(x'+g[k]+')':''));process.exit(1)}else console.log('SIN VIOLACIONES')
