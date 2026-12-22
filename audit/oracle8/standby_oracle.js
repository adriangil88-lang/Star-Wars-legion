// Oráculo 8 (Standby y fichas de acción): quién puede hacer Standby, cuándo se dispara (Range 2 / Sentinel Range 3, tras Move, ataque o acción del enemigo), qué puede hacer la unidad al gastarla (Move o Attack gratuito, solo contra la unidad que lo disparó), cuándo se pierde la ficha (Move, ataque, acción, Supresión) y que solo puede haber una. Expectativas escritas desde el reglamento (p.18, p.38-39 Standby, glosario Sentinel/Hover); el motor solo se lee para compararlo.
const J=require('path').resolve(__dirname,'../../js');const fs=require('fs');
const D=JSON.parse(fs.readFileSync(J+'/../data/data.json'));
const E=require(J+'/testprio.js')(require(J+'/state.js'));
const AT=require(J+'/attack.js');
const UNVERIFIED=[];
const viol=[];const V=(c,m)=>viol.push('«'+c+'»: '+m);let cases=0;
const ui=(n)=>typeof n==='number'?n:D.units.findIndex(u=>u.name.toLowerCase()===n.toLowerCase()&&!u.dup_of&&u.img);
const GEN=[0,6,22,29,34,37,47];
function cmdGame(f0,u0,f1,u1,h0,h1,seed){const S=E.newGame(D,[{faction:f0,units:u0.map(n=>({id:ui(n)})),hand:(h0||GEN).slice()},{faction:f1,units:u1.map(n=>({id:ui(n)})),hand:(h1||GEN).slice()}],seed||3,{});
 for(const p of [0,1])S.players[p].units.forEach((id,k)=>{S.units[id].deployed=true;S.units[id].minis.forEach((m,j)=>{m.x=3+(k%9)*7+j*1.3;m.y=(p?30:6)+Math.floor(k/9)*6;m.ang=0})});S.phase='command';S.sub='select';S.turn=null;S.priority=null;S.pend=[];S.round=1;return S}
const ap=(S,a)=>E.apply(D,S,a);
const ids=(S,p)=>S.players[p].units;
const rankOf=(S,id)=>D.units[S.units[id].def].rank;
const settle=T=>{let g=0;while(T.pend&&T.pend[0]&&g++<8){const q=T.pend[0];const r=ap(T,q.k==='place'?{t:'decide',p:q.p,skip:true}:q.opts?{t:'decide',p:q.p,choice:q.opts.includes('me')?'me':q.opts[0]}:{t:'decide',p:q.p,uids:(q.cand||[]).slice(0,q.max||1)});if(r.error)break;T=r.state}return T};
const play=(S,c0,c1)=>{let R=ap(S,{t:'selectCard',p:0,card:c0});if(R.error)return R;return ap(R.state,{t:'selectCard',p:1,card:c1})};
const clone=o=>JSON.parse(JSON.stringify(o));
const R_SMALL=27/25.4/2;

// ====== escena: X (jugador f, activada, con sus acciones) frente a E (rival, Standby) a distancia exacta ======
function actGame(seed){const S0=cmdGame('Rebel',['Rebel Troopers','Rebel Troopers','Rebel Veterans','Luke Skywalker','AT-RT','Rebel Commandos'],'Empire',['Stormtroopers','Stormtroopers','Scout Troopers','Darth Vader','AT-ST','Snowtroopers'],GEN,GEN,seed||5);
 let T=settle(play(S0,34,47).state);const NOM=p=>{const us=ids(T,p).filter(id=>!T.units[id].defeated);return us.find(id=>rankOf(T,id)==='Commander')||us.find(id=>rankOf(T,id)==='Operative')||us.find(id=>/Trooper/.test(D.units[T.units[id].def].type))};
 for(const p of [T.turn,1-T.turn]){T=settle(T);T=settle(ap(T,{t:'nominate',p,uid:NOM(p)}).state)}
 for(let g=0;g<2;g++){const p=T.turn;const cnt=+/^(\d+)/.exec(D.commands[T.players[p].played].units)[1];const fr=ids(T,p).filter(id=>!T.units[id].defeated&&!T.units[id].order&&!D.units[T.units[id].def].aff);T=settle(ap(T,{t:'issue',p,uids:fr.slice(0,cnt)}).state)}
 return T}
const BASE=[];for(const sd of [5,6,7,8]){const T=actGame(sd);if(T.phase==='activation'&&T.sub==='choose')BASE.push(T)}
if(!BASE.length){console.log('no se pudo construir la partida base');process.exit(2)}
const nm=(S,id)=>D.units[S.units[id].def].name;
// colocación: X con su columna de minis a x=10, E a x=10+dx (centro a centro), el resto lejos
function scene(b,dx,opt){opt=opt||{};const T=clone(BASE[b%BASE.length]);const f=T.turn;
 const X=ids(T,f).find(id=>{const u=T.units[id];const d=D.units[u.def];return u.order&&u.order.faceup&&/Trooper$/.test(String(d.type).trim())&&d.nmini>=3&&!d.aff&&!(d.kw||[]).some(k=>/Ready|Scout|Standby|Sentinel|Tempted|Overwatch|Hover/.test(k))});
 const EN=ids(T,1-f).find(id=>{const d=D.units[T.units[id].def];return /^(Trooper)$/.test(String(d.type).trim())&&d.nmini>=3&&d.rank==='Corps'&&!(d.kw||[]).some(k=>/Sentinel|Hover|Ready/.test(k))});
 if(!X||!EN)return null;T.units[X].tokens.suppression=0;
 let k=0;for(const id in T.units){const u=T.units[id];if(id===X||id===EN)continue;u.minis.forEach((m,j)=>{m.x=40+(k%8)*3.5;m.y=3+Math.floor(k/8)*4+j*1.2;m.ang=0});k++}
 T.units[X].minis.forEach((m,j)=>{m.dead=false;m.x=10;m.y=14+j*1.15;m.ang=0});
 T.units[EN].minis.forEach((m,j)=>{m.dead=false;m.x=10+dx;m.y=14+j*1.15;m.ang=0});
 if(opt.token!==0)T.units[EN].tokens.standby=1;
 const r=ap(T,{t:'activate',p:f,uid:X});if(r.error)return null;return {T:settle(r.state),X,EN,f}}
const sbPend=(S)=>(S.pend||[]).filter(q=>q.eff==='standby');
const mk=(S,id)=>S.units[id].minis.filter(m=>!m.dead);
const gapOf=(S,a,b)=>{let g=1e9;for(const p of mk(S,a))for(const q of mk(S,b))g=Math.min(g,Math.hypot(p.x-q.x,p.y-q.y)-2*R_SMALL);return g};

// resuelve las decisiones pendientes (asignar Heridas, etc.) salvo las de Standby, que se dejan para el ensayo
function untilSb(S){let g=0;while(S.pend&&S.pend.length&&!S.pend.some(q=>q.eff==='standby')&&g++<20){const q=S.pend[0];const r=ap(S,q.k==='place'?{t:'decide',p:q.p,skip:true}:q.opts?{t:'decide',p:q.p,choice:q.opts[0]}:{t:'decide',p:q.p,uids:(q.cand||[]).slice(0,q.max||1)});if(r.error)break;S=r.state}return S}

// responde las decisiones de Heridas/otras (no Standby) acumulando los eventos de toda la cadena
function drive(r){let ev=(r.events||[]).slice();let S=r.state,g=0;while(S&&S.pend&&S.pend.length&&g++<25){const q=S.pend.find(x=>x.eff!=='standby');if(!q)break;const a=q.k==='place'?{t:'decide',p:q.p,skip:true}:q.opts?{t:'decide',p:q.p,choice:q.opts[0]}:{t:'decide',p:q.p,uids:(q.cand||[]).slice(0,q.max||1)};const r2=ap(S,a);if(r2.error)break;ev.push(...(r2.events||[]));S=r2.state}return {state:S,events:ev}}

// ====== S1: disparo del Standby según distancia (Range 2 = 12"), con Aim (acción) de la unidad enemiga ======
{let nT=0;for(const gap of [0.5,3,6,9,11.5,12.5,15,24]){for(let b=0;b<BASE.length;b++){const sc=scene(b,gap+2*R_SMALL);if(!sc){continue}const {T,X,EN,f}=sc;cases++;
 const g=gapOf(T,X,EN);const r=ap(T,{t:'aim',p:f,uid:X});if(r.error){V('Standby disparo','Aim de la unidad activa: '+r.error);continue}
 const pd=sbPend(r.state);const want=g<=12;
 if(want&&!pd.length)V('Standby disparo','enemigo a '+g.toFixed(2)+'" (≤ Range 2) hace una acción: la unidad con Standby puede reaccionar (sin elección pendiente)');
 if(!want&&pd.length)V('Standby disparo','enemigo a '+g.toFixed(2)+'" (> Range 2): no hay Standby (elección pendiente)');
 if(pd.length){nT++;if(pd[0].p!==T.units[EN].owner)V('Standby disparo','decide el jugador de la unidad con Standby ('+T.units[EN].owner+'), decide '+pd[0].p);
  if(pd[0].data.sb!==EN||pd[0].data.trig!==X)V('Standby disparo','la elección referencia unidad con Standby '+EN+'/disparador '+X+', referencia '+pd[0].data.sb+'/'+pd[0].data.trig);
  if(!pd[0].opts.includes('move')||!pd[0].opts.includes('skip'))V('Standby opciones','opciones: Move gratuito y no hacer nada ('+pd[0].opts.join(',')+')');
  if(!pd[0].opts.includes('attack'))V('Standby opciones','unidad con arma a distancia y el enemigo a '+g.toFixed(1)+'": puede hacer Attack gratuito ('+pd[0].opts.join(',')+')')}}}
 if(nT<4)V('Standby disparo','el ensayo apenas disparó el Standby ('+nT+')')}

// ====== S2: qué acciones del enemigo disparan el Standby (Move, ataque o cualquier acción) y dónde se mide (posición FINAL del que actúa) ======
{const mvAct=(T,X,f,dx)=>{const spd=D.units[T.units[X].def].speed;const pos=T.units[X].minis.map(m=>({x:m.x+dx,y:m.y,ang:m.ang||0}));return ap(T,{t:'move',p:f,uid:X,speed:spd,pos})};
 // Move: se mide al terminar. E a distancia g0 antes del Move; X se acerca o se aleja 3"
 for(const [g0,dx] of [[14.5,3],[14.5,2.5],[10,-3],[10,-2.5],[8,3],[13,0.5],[11.5,-1.5]]){for(let b=0;b<BASE.length;b++){const sc=scene(b,g0+2*R_SMALL);if(!sc)continue;const {T,X,EN,f}=sc;cases++;
  const r=mvAct(T,X,f,dx);if(r.error){V('Standby (Move)','Move de la unidad activa de '+dx+'": '+r.error);continue}
  const g1=gapOf(r.state,X,EN),pd=sbPend(r.state);const want=g1<=12;
  if(want&&!pd.length)V('Standby (Move)','tras el Move el enemigo queda a '+g1.toFixed(2)+'" (≤ Range 2): puede reaccionar');
  if(!want&&pd.length)V('Standby (Move)','tras el Move el enemigo queda a '+g1.toFixed(2)+'" (> Range 2): no hay reacción')}}
 // otras acciones: Dodge, Recover y la propia acción Standby son «acciones» y disparan igual
 for(const k of ['dodge','recover','standby','aim']){for(const gap of [5,11.5,13]){const sc=scene(0,gap+2*R_SMALL);if(!sc)continue;const {T,X,EN,f}=sc;cases++;
  const r=ap(T,{t:k,p:f,uid:X});if(r.error){V('Standby (acción)',k+': '+r.error);continue}const pd=sbPend(settleNo(r.state));const want=gapOf(T,X,EN)<=12;
  if(want!==!!pd.length)V('Standby (acción)','acción '+k+' con el enemigo con Standby a '+gap+'": '+(want?'debía poder reaccionar':'no debía poder reaccionar'))}}
 // Ataque: X ataca a otra unidad enemiga Z; la unidad con Standby E (distinta) a Range 2 de X puede reaccionar
 for(const gap of [6,11.5,13]){const sc=scene(1,gap+2*R_SMALL);if(!sc)continue;const {T,X,EN,f}=sc;const Z=ids(T,1-f).find(id=>id!==EN&&!T.units[id].defeated&&D.units[T.units[id].def].nmini>=1);
  T.units[Z].minis.forEach((m,j)=>{m.dead=false;m.x=3;m.y=14+j*1.15;m.ang=0});cases++;const ch=AT.autoChoices(D,T,X,Z,true);
  if(!ch||!ch.length){V('Standby (ataque)','el ensayo no pudo atacar a Z');continue}
  const r=ap(T,{t:'attack',p:f,uid:X,target:Z,choices:ch});if(r.error){V('Standby (ataque)',r.error);continue}
  let S=untilSb(r.state);const pd=sbPend(S).filter(q=>q.data.sb===EN);const want=gapOf(T,X,EN)<=12;
  if(!(S.units[X].defeated)){if(want!==!!pd.length)V('Standby (ataque)','tras atacar X a otra unidad, E a '+gap+'" de X: '+(want?'debe poder reaccionar':'no debe poder reaccionar')+' (pend '+pd.length+')')}}
 // no dispara: token a 0, unidad aliada con la ficha
 for(let b=0;b<BASE.length;b++){const sc=scene(b,5+2*R_SMALL,{token:0});if(!sc)continue;const {T,X,EN,f}=sc;cases++;const r=ap(T,{t:'aim',p:f,uid:X});if(!r.error&&sbPend(r.state).length)V('Standby (sin ficha)','la unidad sin ficha de Standby no puede reaccionar')}
 for(let b=0;b<BASE.length;b++){const sc=scene(b,30+2*R_SMALL,{token:0});if(!sc)continue;const {T,X,EN,f}=sc;const AL=ids(T,f).find(id=>id!==X&&!T.units[id].defeated&&/Trooper$/.test(D.units[T.units[id].def].type.trim())&&D.units[T.units[id].def].nmini>=2);if(!AL)continue;cases++;
  T.units[AL].minis.forEach((m,j)=>{m.dead=false;m.x=10+5+2*R_SMALL;m.y=14+j*1.15});T.units[AL].tokens.standby=1;const r=ap(T,{t:'aim',p:f,uid:X});if(!r.error&&sbPend(r.state).length)V('Standby (aliada)','una unidad con Standby del propio jugador no reacciona a sus propias unidades')}}
function settleNo(S){return S}


// ====== S3: resolución del Standby (gastar la ficha: Move gratuito o Attack gratuito solo contra quien lo disparó) ======
{const fresh=(gap,b)=>{const sc=scene(b||0,gap+2*R_SMALL);if(!sc)return null;const r=ap(sc.T,{t:'aim',p:sc.f,uid:sc.X});if(r.error)return null;const q=sbPend(r.state)[0];if(!q)return null;return Object.assign(sc,{S:r.state,q})};
 for(let b=0;b<BASE.length;b++){
  // skip: conserva la ficha
  {const c=fresh(6,b);if(c){cases++;const r=ap(c.S,{t:'decide',p:c.q.p,choice:'skip'});if(r.error)V('Standby (no usar)',r.error);else{if(r.state.units[c.EN].tokens.standby!==1)V('Standby (no usar)','«no gastar» conserva la ficha de Standby (queda '+r.state.units[c.EN].tokens.standby+')');if((r.events||[]).some(e=>e.t==='standby'))V('Standby (no usar)','no se hace Move ni Attack gratuito')}}}
  // attack: gasta la ficha, el único defensor es la unidad que lo disparó, no cuesta acciones a nadie
  {const c=fresh(6,b);if(c){cases++;const ac0=c.S.cur.actions,u0=c.S.units[c.EN].activated;const r0=ap(c.S,{t:'decide',p:c.q.p,choice:'attack'});const r=r0.error?r0:drive(r0);if(r.error)V('Standby (Attack)',r.error);else{const N=r.state;
    if(N.units[c.EN].tokens.standby!==0)V('Standby (Attack)','se gasta la ficha de Standby (queda '+N.units[c.EN].tokens.standby+')');
    const ev=r.events||[];const se=ev.find(e=>e.t==='standby');if(!se||se.mode!=='attack'||se.target!==c.X)V('Standby (Attack)','evento de Attack gratuito contra la unidad que lo disparó ('+JSON.stringify(se)+')');
    const sums=ev.filter(e=>e.t==='atkSum');if(sums.length!==1||sums.some(e=>e.atk!==c.EN||e.def!==c.X))V('Standby (Attack)','un ataque de la unidad con Standby contra la unidad que lo disparó ('+sums.map(e=>e.atk+'→'+e.def).join(',')+')');
    if(N.cur&&N.cur.actions!==ac0)V('Standby (Attack)','la reacción no consume acciones de la unidad activa ('+ac0+' → '+N.cur.actions+')');
    if(N.units[c.EN].activated!==u0)V('Standby (Attack)','la unidad con Standby no se activa al reaccionar')}}}
  // move: gasta la ficha; Move gratuito de hasta su Velocidad
  {const c=fresh(6,b);if(c){cases++;const r=ap(c.S,{t:'decide',p:c.q.p,choice:'move'});if(r.error)V('Standby (Move)',r.error);else{const N=r.state;const pl=(N.pend||[])[0];
    if(N.units[c.EN].tokens.standby!==0)V('Standby (Move)','se gasta la ficha de Standby al elegir Move (queda '+N.units[c.EN].tokens.standby+')');
    if(!pl||pl.eff!=='sbMove'||pl.uid!==c.EN||pl.p!==N.units[c.EN].owner)V('Standby (Move)','Move gratuito de la unidad con Standby, decide su jugador ('+JSON.stringify(pl&&{e:pl.eff,u:pl.uid,p:pl.p})+')');
    else{const m0=N.units[c.EN].minis.find(m=>!m.dead);const near=ap(N,{t:'decide',p:pl.p,x:m0.x+2,y:m0.y,ang:0});if(near.error)V('Standby (Move)','Move gratuito de 2": '+near.error);else{const m1=near.state.units[c.EN].minis[0];if(Math.abs(m1.x-(m0.x+2))>0.3||Math.abs(m1.y-m0.y)>0.3)V('Standby (Move)','el líder acaba donde se colocó ('+m1.x.toFixed(2)+','+m1.y.toFixed(2)+' ≠ '+(m0.x+2).toFixed(2)+','+m0.y.toFixed(2)+')')}
     const far=ap(N,{t:'decide',p:pl.p,x:m0.x+25,y:m0.y,ang:0});if(!far.error)V('Standby (Move)','un Move gratuito no puede superar la plantilla de Velocidad (25" aceptado)');const f2=ap(N,{t:'decide',p:pl.p,x:m0.x+6.5,y:m0.y,ang:0});if(!f2.error&&D.units[N.units[c.EN].def].speed<=2)V('Standby (Move)','Velocidad 2: la plantilla de 125 mm (≈4,9") más media peana no llega a 6,5" y el Move gratuito se acepta')}}}}
  // una ficha = una reacción: la segunda acción de la unidad activa ya no dispara
  {const c=fresh(6,b);if(c){cases++;let N=ap(c.S,{t:'decide',p:c.q.p,choice:'skip'}).state;N=ap(c.S,{t:'decide',p:c.q.p,choice:'attack'}).state;N=untilSb(N);const r2=ap(N,{t:'dodge',p:c.f,uid:c.X});if(!r2.error&&sbPend(r2.state).length)V('Standby (una ficha)','la ficha ya gastada no puede disparar otra reacción')}}
  // dos unidades con Standby a Range 2 → una reacción por unidad; la que está a más de Range 2 no
  for(const [g2,want] of [[9,2],[14,1]]){const sc=scene(b,5+2*R_SMALL);if(!sc)continue;const {T,X,EN,f}=sc;const E2=ids(T,1-f).find(id=>id!==EN&&!T.units[id].defeated&&D.units[T.units[id].def].nmini>=3&&/^Trooper$/.test(D.units[T.units[id].def].type.trim()));if(!E2)continue;cases++;
   T.units[E2].minis.forEach((m,j)=>{m.dead=false;m.x=10+g2+2*R_SMALL;m.y=14+j*1.15;m.ang=0});T.units[E2].tokens.standby=1;
   const r=ap(T,{t:'aim',p:f,uid:X});if(r.error)continue;const n=sbPend(r.state).length;if(n!==want)V('Standby (varias)','unidades con Standby a 5" y a '+g2+'": '+want+' reacciones, hay '+n)}
 }}

// ====== S4: se pierde la ficha al hacer Move, ataque o acción (salvo la propia Standby); solo 1 ficha ======
{for(let b=0;b<BASE.length;b++){const mk1=()=>{const sc=scene(b,30+2*R_SMALL,{token:0});if(!sc)return null;sc.T.units[sc.X].tokens.standby=1;return sc};
 const mvA=(T,X,f)=>ap(T,{t:'move',p:f,uid:X,speed:D.units[T.units[X].def].speed,pos:T.units[X].minis.map(m=>({x:m.x,y:m.y+1,ang:m.ang||0}))});
 const acts={aim:(T,X,f)=>ap(T,{t:'aim',p:f,uid:X}),dodge:(T,X,f)=>ap(T,{t:'dodge',p:f,uid:X}),recover:(T,X,f)=>ap(T,{t:'recover',p:f,uid:X}),move:mvA};
 for(const k in acts){const sc=mk1();if(!sc)continue;cases++;const r=acts[k](sc.T,sc.X,sc.f);if(r.error){V('Standby (pérdida)',k+': '+r.error);continue}const N=settle(r.state);if(N.units[sc.X].tokens.standby!==0)V('Standby (pérdida)','tras la acción '+k+' la unidad pierde su ficha de Standby (queda '+N.units[sc.X].tokens.standby+')')}
 // la propia acción Standby con ficha ya puesta: sigue habiendo 1
 {const sc=mk1();if(sc){cases++;const r=ap(sc.T,{t:'standby',p:sc.f,uid:sc.X});if(!r.error){const N=settle(r.state);if(N.units[sc.X].tokens.standby!==1)V('Standby (máximo 1)','una unidad solo puede tener 1 ficha de Standby (tiene '+N.units[sc.X].tokens.standby+')')}}}
 // Standby y luego otra acción: pierde la ficha; otra acción y luego Standby: la conserva
 {const sc=mk1();if(sc){sc.T.units[sc.X].tokens.standby=0;cases++;let r=ap(sc.T,{t:'standby',p:sc.f,uid:sc.X});if(!r.error){let N=settle(r.state);if(N.units[sc.X].tokens.standby!==1)V('Standby (acción)','la acción Standby da la ficha');r=ap(N,{t:'aim',p:sc.f,uid:sc.X});if(!r.error&&settle(r.state).units[sc.X].tokens.standby!==0)V('Standby (pérdida)','Standby y después otra acción: la ficha se pierde')}}}
 {const sc=mk1();if(sc){sc.T.units[sc.X].tokens.standby=0;cases++;let r=ap(sc.T,{t:'aim',p:sc.f,uid:sc.X});if(!r.error){let N=settle(r.state);r=ap(N,{t:'standby',p:sc.f,uid:sc.X});if(!r.error&&settle(r.state).units[sc.X].tokens.standby!==1)V('Standby (acción)','otra acción y después Standby: la unidad termina con la ficha')}}}
 // ataque: pierde la ficha (la unidad ataca a Z)
 {const sc=mk1();if(sc){const {T,X,f}=sc;const Z=ids(T,1-f).find(id=>!T.units[id].defeated);T.units[Z].minis.forEach((m,j)=>{m.dead=false;m.x=10+7;m.y=14+j*1.15;m.ang=0});cases++;const ch=AT.autoChoices(D,T,X,Z,true);if(ch&&ch.length){const r=ap(T,{t:'attack',p:f,uid:X,target:Z,choices:ch});if(!r.error){const N=untilSb(r.state);if(!N.units[X].defeated&&N.units[X].tokens.standby!==0)V('Standby (pérdida)','tras atacar la unidad pierde su ficha de Standby')}}}}
}}

// ====== S5: la Supresión quita la ficha de Standby; si el defensor sigue sin Supresión ni derrotado puede reaccionar ======
{let sup=0,calm=0;for(let sd=1;sd<=60;sd++){const sc=scene(sd%BASE.length,4+2*R_SMALL);if(!sc)continue;const {T,X,EN,f}=sc;T.rng=sd*7919+13;cases++;
  const ch=AT.autoChoices(D,T,X,EN,true);if(!ch||!ch.length){V('Standby (Supresión)','el ensayo no pudo atacar a E');continue}
  const r=drive(ap(T,{t:'attack',p:f,uid:X,target:EN,choices:ch}));const N=r.state;const u=N.units[EN];const got=(u.tokens.suppression||0)>0,pd=sbPend(N).filter(q=>q.data.sb===EN);
  if(u.defeated||got){sup++;if(u.tokens.standby!==0)V('Standby (Supresión)','una unidad que gana Supresión (o es derrotada) pierde su ficha de Standby (supresión '+u.tokens.suppression+', ficha '+u.tokens.standby+')');if(pd.length&&!u.defeated)V('Standby (Supresión)','con la ficha perdida por Supresión ya no puede reaccionar al ataque')}
  else{calm++;if(u.tokens.standby!==1)V('Standby (Supresión)','sin Supresión la unidad conserva su ficha de Standby ('+u.tokens.standby+')');if(pd.length!==1)V('Standby (reacción del defensor)','el defensor que no pierde su ficha puede reaccionar tras el ataque (reacciones '+pd.length+')')}}
 if(sup<5||calm<5)UNVERIFIED.push('Standby/Supresión: la muestra de 60 ataques dio '+sup+' con Supresión y '+calm+' sin ella; menos de 5 en una rama deja esa rama poco probada')}

// ====== S6: quién puede hacer la acción Standby (Trooper o Ground Vehicle; Hover: Ground/Air X también) ======
{let nOk=0,nNo=0;const T0=scene(0,30);const {T,X,f}=T0;
 for(let i=0;i<D.units.length;i++){const d=D.units[i];if(d.dup_of||!d.img)continue;const tp=String(d.type||'').trim();const hov=(d.kw||[]).some(k=>/^Hover: (Ground|Air)/.test(k));const want=/Trooper$/.test(tp)||/^Ground Vehicle$/.test(tp)||hov;
  const T1=clone(T);T1.units[X].def=i;T1.units[X].tokens.standby=0;cases++;const r=ap(T1,{t:'standby',p:f,uid:X});
  const rej=!!r.error&&/Standby/.test(r.error);if(want&&r.error&&/Standby solo/.test(r.error))V('Standby (tipo)',d.name+' ('+tp+(hov?', Hover':'')+') puede hacer Standby y el motor lo rechaza: '+r.error);
  if(!want&&!r.error)V('Standby (tipo)',d.name+' ('+tp+') no puede hacer Standby y el motor lo acepta');if(want)nOk++;else nNo++}
 if(nOk<50||nNo<10)V('Standby (tipo)','muestra de tipos pobre ('+nOk+' sí / '+nNo+' no)')}

// ====== S7: Sentinel gasta Standby a Range 3 (18") en vez de Range 2 ======
{const sen=D.units.map((d,i)=>({d,i})).filter(({d})=>!d.dup_of&&d.img&&d.size==='small'&&(d.kw||[]).includes('Sentinel')&&/Trooper$/.test(String(d.type).trim()));let n=0;
 for(const {d,i} of sen.slice(0,3))for(const gap of [11.5,12.5,14,16,17.5,18.5,20,25]){const sc=scene(0,gap+2*R_SMALL);if(!sc)continue;const {T,X,EN,f}=sc;T.units[EN].def=i;cases++;
  const r=ap(T,{t:'aim',p:f,uid:X});if(r.error)continue;const want=gapOf(T,X,EN)<=18;const got=sbPend(r.state).length>0;n++;if(want!==got)V('Standby (Sentinel)',d.name+' con Standby a '+gap+'": '+(want?'puede reaccionar (Range 3)':'no puede reaccionar (> Range 3)'))}
 if(n<8)V('Standby (Sentinel)','el ensayo de Sentinel apenas se ejecutó ('+n+')')}

// ====== S2b: Attack gratuito solo si la unidad con Standby tiene un arma que alcance a la que lo disparó (arma solo cuerpo a cuerpo: no hay Attack) ======
{const mel=D.units.map((d,i)=>({d,i})).filter(({d})=>!d.dup_of&&d.img&&d.size==='small'&&/Trooper$/.test(String(d.type).trim())&&d.weapons.length&&d.weapons.every(w=>w.rng==='melee'));let n=0;
 for(const {d,i} of mel.slice(0,4))for(const gap of [3,8]){const sc=scene(0,gap+2*R_SMALL);if(!sc)continue;const {T,X,EN,f}=sc;T.units[EN].def=i;cases++;const r=ap(T,{t:'aim',p:f,uid:X});if(r.error)continue;const q=sbPend(r.state)[0];if(!q)continue;n++;
  if(q.opts.includes('attack'))V('Standby (sin arma)',d.name+' solo tiene armas cuerpo a cuerpo y no puede hacer Attack gratuito a '+gap+'" (opciones '+q.opts.join(',')+')');if(!q.opts.includes('move'))V('Standby (sin arma)','pero sí puede hacer un Move gratuito')}
 if(n<6)V('Standby (sin arma)','el ensayo apenas se ejecutó ('+n+')')}

// ====== S5b: Supresión por efectos (CardFx.addSupp, p.ej. explosiones y cartas) también quita la ficha de Standby ======
{const CF=require(J+'/cardfx.js');for(let b=0;b<BASE.length;b++){const sc=scene(b,30+2*R_SMALL);if(!sc)continue;const {T,EN}=sc;cases++;const s0=T.units[EN].tokens.suppression||0;CF.addSupp(D,T,EN,1,[]);
  const u=T.units[EN];if((u.tokens.suppression||0)<=s0)V('Standby (Supresión efecto)','el ensayo no consiguió que la unidad ganara Supresión');else if(u.tokens.standby!==0)V('Standby (Supresión efecto)','una unidad que gana Supresión por un efecto pierde su ficha de Standby (queda '+u.tokens.standby+')')}}

UNVERIFIED.push(
 'Standby (Sentinel): solo se prueba con Boba Fett (base pequeña); las otras 4 unidades Sentinel tienen peana mediana/grande/enorme y su distancia depende de la forma de la peana (oráculo 4), no se repite aquí',
 'Standby (LOS): la línea de visión se verifica en el oráculo 5; este oráculo solo prueba escenas sin terreno ni obstáculos entre las unidades (con la LOS despejada)',
 'Standby (disparo): no se prueba que no se dispare durante la Activación de la propia unidad con Standby ni que no se dispare por efectos causados por su propio jugador (p. ej. un Move gratuito de carta propia): no hay forma de provocarlo sin cartas concretas',
 'Standby (orden de resolución): «se gasta antes de los efectos que se activan tras el ataque/Move» y «no antes de resolver todas las Reservas del atacante» no se verifican; solo el resultado final (token gastado, ataque realizado)',
 'Standby (Move gratuito): la longitud exacta de las plantillas de Velocidad no se verifica (oráculo 4 la declara sin verificar); solo se prueba que 2" se acepta y 25" se rechaza',
 'Standby (Attack gratuito): que el defensor sea únicamente la unidad que disparó se prueba por el evento de ataque; que la reserva use todas las armas elegibles de la unidad no se verifica (lo cubren los oráculos de ataque)',
 'Aim (relanzar hasta 2 dados), Dodge (cancelar Hits) y Surge: su uso en el ataque está en los oráculos de ataque 2/6; aquí solo se verifica que la ficha se gana y se pierde correctamente'
);
console.log('casos',cases,'violaciones',viol.length);
if(process.env.LIST){console.log('UNVERIFIED ('+UNVERIFIED.length+'):');UNVERIFIED.forEach((x,i)=>console.log(' '+(i+1)+'. '+x))}
if(viol.length){const g={};viol.forEach(v=>g[v]=(g[v]||0)+1);Object.keys(g).slice(0,25).forEach(k=>console.log(' ✗',k.slice(0,300),g[k]>1?'(x'+g[k]+')':''));process.exit(1)}else console.log('SIN VIOLACIONES');
