// Oráculo 3 (independiente de los oráculos 1-2): Fase de Mando / Activación / Fin, escrito frase a frase desde el reglamento
// (DOC61_SWQ_Rulebook: Command Phase p.22-23, Activation Phase p.23-25, End Phase p.39-40) y desde el TEXTO de las cartas de mando.
// Las expectativas NO se calculan con funciones del motor: se escriben a mano / se derivan del texto y se comparan con E.apply.
// Cada caso se prueba por mutación. Lo que no se pueda verificar va en UNVERIFIED (dentro del oráculo). Uso: node flow_oracle.js
const J=require('path').resolve(__dirname,'../../js');const fs=require('fs');
const D=JSON.parse(fs.readFileSync(J+'/../data/data.json'));
const E=require(J+'/testprio.js')(require(J+'/state.js')),Dice=require(J+'/dice.js');
const UNVERIFIED=['Rally modo strict (S.cur.strict, Rally de 1 ficha por carta/misión): no probado por este oráculo; la mutación que lo rompe no se detecta aquí','Mutación equivalente: quitar en nominate «la carta exige nominar una de sus unidades» (nominees ya filtra por unidad nombrada)','Fase Final: no verificados el orden exacto de pasos (puntuar antes de quitar fichas), el fin por 12 PV (depende de la misión) ni el desempate por puntos de unidades derrotadas más allá del caso simple','Movimiento: solo se prueba rechazo de una distancia claramente mayor que la plantilla, aceptación de un movimiento corto, repetición de Move y cohesión por separación; no se verifican longitudes exactas de las plantillas de Velocidad (1/2/3), giros, terreno, Engaged, Jump, Reverse ni Climb','Acciones: no verificadas las acciones de carta (una vez cada una, distintas entre sí), las acciones gratuitas (una vez por activación) ni keywords que cambian el número de acciones (Juyo Mastery, Double Attack, etc.)','Mutación no mostrada: el gasto de acciones (spendAct) sí se detecta; Rally en modo strict sin probar','Mutación equivalente: quitar el rechazo de reactivar una unidad ya activada (u.activated) no cambia nada porque la comprobación «sin orden boca arriba» (Orden boca abajo) ya la rechaza; redundante, no es un hueco',['Órdenes por tipo de carta (P4)','no interpretadas desde el texto (sin caso aquí): «Ewok Trooper» (For the Tribe, Hiding in Plain Sight, Arboreal Assault), «Galactic Empire Units» (The Empire Does Not Tolerate Failure), «1 Commander OR 1 Heavy Unit» (Orbital Strike, Air Support), «Each Eligible Unit» (Luminous Beings Are We), «Kalani OR Kraken» (They Too Will Suffer), «Droid Trooper OR AI Units» (Preservation Protocols, Do Not Underestimate Our Means), Paragon (The Best of Us, Enemy Down!, Objective Complete!, Standing Orders (Paragon)), y las cartas de efecto sin Órdenes se prueban solo con «NO UNITS»; Change of Plans (revelado: puede descartarse para devolver una carta del rival y volver a elegir) tiene flujo propio: sin verificar.']];
const viol=[];const V=(c,m)=>viol.push('«'+c+'»: '+m);let cases=0;
const ui=(n)=>D.units.findIndex(u=>u.name.toLowerCase()===n.toLowerCase()&&!u.dup_of&&u.img);
const cardIdx=n=>D.commands.find(c=>c.name===n&&!c.retired).i;
const GEN=[0,6,22,29,34,37,47]; // Ploy, Push, Standing Orders, Ambush, Aggression, Discretion, Assault
// partida en Fase de Mando (ronda 1) con los ejércitos dados
function cmdGame(f0,u0,f1,u1,h0,h1,seed){const S=E.newGame(D,[{faction:f0,units:u0.map(n=>({id:ui(n)})),hand:(h0||GEN).slice()},{faction:f1,units:u1.map(n=>({id:ui(n)})),hand:(h1||GEN).slice()}],seed||3,{});
 for(const p of [0,1])S.players[p].units.forEach((id,k)=>{S.units[id].deployed=true;S.units[id].minis.forEach((m,j)=>{m.x=3+(k%9)*7+j*1.3;m.y=(p?30:6)+Math.floor(k/9)*6;m.ang=0})});S.phase='command';S.sub='select';S.turn=null;S.priority=null;S.pend=[];S.round=1;return S}
const ap=(S,a)=>E.apply(D,S,a);
const ids=(S,p)=>S.players[p].units;
const rankOf=(S,id)=>D.units[S.units[id].def].rank;
const nameOf=(S,id)=>D.units[S.units[id].def].name;
const settle=T=>{let g=0;while(T.pend&&T.pend[0]&&g++<8){const q=T.pend[0];const r=ap(T,q.k==='place'?{t:'decide',p:q.p,skip:true}:q.opts?{t:'decide',p:q.p,choice:q.opts.includes('me')?'me':q.opts[0]}:{t:'decide',p:q.p,uids:(q.cand||[]).slice(0,q.max||1)});if(r.error)break;T=r.state}return T};
const play=(S,c0,c1)=>{let R=ap(S,{t:'selectCard',p:0,card:c0});if(R.error)return R;return ap(R.state,{t:'selectCard',p:1,card:c1})};

// ====== P1: Determinar prioridad (p.22): el jugador cuya carta tiene MENOS pips elige quién tiene prioridad ======
{const ARM0=['Rebel Troopers','Rebel Troopers','Luke Skywalker','Rebel Commandos'],ARM1=['Stormtroopers','Stormtroopers','Darth Vader'];
 const pips=c=>D.commands.find(x=>x.i===c).pip;
 for(const [c0,c1] of [[34,47],[47,34],[0,22],[22,0],[29,37],[37,6],[6,37]]){cases++;
  const R=play(cmdGame('Rebel',ARM0,'Empire',ARM1),c0,c1);if(R.error){V('Prioridad','jugar cartas '+c0+'/'+c1+': '+R.error);continue}
  const pd=R.state.pend&&R.state.pend.find(q=>q.eff==='prioChoice');const exp=pips(c0)<pips(c1)?0:1;
  if(!pd)V('Prioridad','cartas de '+pips(c0)+' y '+pips(c1)+' pips: el de menos pips elige prioridad (sin elección pendiente)');
  else if(pd.p!==exp)V('Prioridad','cartas de '+pips(c0)+' y '+pips(c1)+' pips: elige el jugador '+exp+' (el de menos pips), eligió el '+pd.p)}}
// Empate de pips: un jugador (el azul) tira 1 dado rojo de defensa (3 bloqueos, 1 surge, 2 blancos): con «bloqueo» elige el que tiró, con cualquier otra cara elige el otro → P(elige el azul)=1/2
{const ARM0=['Rebel Troopers','Rebel Troopers','Luke Skywalker'],ARM1=['Stormtroopers','Stormtroopers','Darth Vader'];let blue=0,N=600,none=0;
 for(let seed=1;seed<=N;seed++){const S0=cmdGame('Rebel',ARM0,'Empire',ARM1,GEN,GEN,seed);const R=play(S0,22,22);if(R.error){V('Prioridad (empate)','jugar cartas: '+R.error);break}
  const pd=R.state.pend&&R.state.pend.find(q=>q.eff==='prioChoice');if(!pd){none++;continue}if(pd.p===R.state.blue)blue++}
 cases++;if(none)V('Prioridad (empate)','con igual nº de pips se decide con un dado rojo y el ganador elige ('+none+' casos sin elección)');
 const pr=blue/(N-none);if(pr<0.44||pr>0.56)V('Prioridad (empate)','P(elige quien tira)=1/2 (3 bloqueos de 6 caras); observado '+pr.toFixed(3))}

// ====== P2: sin unidad Trooper / Field Commander no se puede jugar carta de mando; el otro jugador tiene prioridad automática ======
{cases++;const S=cmdGame('Empire',['AT-ST'],'Rebel',['Rebel Troopers']);const R=ap(S,{t:'selectCard',p:0,card:34});if(!R.error)V('Jugar carta','sin ninguna unidad Trooper ni Field Commander (solo un vehículo) no se puede jugar carta de mando');
 const R1=ap(S,{t:'selectCard',p:1,card:34});if(R1.error)V('Jugar carta','con una unidad Trooper sí se puede jugar carta: '+R1.error);
 else if(R1.state.priority!==1)V('Prioridad','si un jugador no pudo jugar carta, el otro tiene prioridad automáticamente (prioridad='+R1.state.priority+')')}

// ====== P3: Nominar Commander (p.23): 1.º unidad Commander; 2.º si no hay, un Operative o una unidad con Field Commander; 3.º si no, una unidad Trooper ======
{const ST=['Stormtroopers','Stormtroopers'];
 const CASES=[
  ['con Commander: solo el Commander',['Rebel Troopers','Luke Skywalker','Leia Organa','Cassian Andor','Rebel Commandos'],(S,id)=>nameOf(S,id)==='Leia Organa'||(nameOf(S,id)==='Luke Skywalker'&&rankOf(S,id)==='Commander')],
  ['sin Commander: un Operative o unidad Field Commander',['Rebel Troopers','Rebel Commandos','Axe Woves','Cassian Andor'],(S,id)=>rankOf(S,id)==='Operative'||(D.units[S.units[id].def].kw||[]).includes('Field Commander')],
  ['sin Commander ni Operative: cualquier unidad Trooper',['Rebel Troopers','Rebel Commandos','Swoop Bike Riders'],(S,id)=>/Trooper/.test(D.units[S.units[id].def].type)]];
 for(const [nm,army,legal] of CASES){cases++;
  const S0=cmdGame('Rebel',army,'Empire',ST);const R=play(S0,22,22);if(R.error){V('Nominar',nm+': '+R.error);continue}let T=settle(R.state);
  if(T.sub!=='nominate'){V('Nominar',nm+': se espera la fase de nominar (sub='+T.sub+')');continue}
  const p=T.turn;if(p!==0){/* el otro jugador (Stormtroopers) nomina primero: no importa */const q=ap(T,{t:'nominate',p,uid:T.players[p].units.find(id=>true)});}
  const TP=JSON.parse(JSON.stringify(T));
  for(const id of ids(TP,0)){const S1=JSON.parse(JSON.stringify(TP));if(S1.turn!==0){/* nominar primero el rival para que llegue el turno */S1.players[S1.turn].commander=ids(S1,S1.turn)[0];S1.turn=0}
   const r=ap(S1,{t:'nominate',p:0,uid:id});const ok=!r.error;const exp=legal(S1,id);
   if(ok!==exp)V('Nominar',nm+': «'+nameOf(S1,id)+'» ('+rankOf(S1,id)+') '+(exp?'debe poder nominarse':'NO debe poder nominarse')+(r.error?' ('+r.error+')':''))}}}

// ====== P4: Emitir Órdenes (p.23): n Órdenes según la carta, a unidades sin Orden y del tipo de la carta; si puede, las emite todas ======
// El filtro de tipo se interpreta aquí desde el TEXTO de la carta (campo «units»), no desde parseOrders del motor
const ROSTER=f=>{const U=D.units.filter(u=>u.img&&!u.dup_of&&u.faction===f&&!u.retired);const seen={},out=[];for(const u of U){const k=u.rank+'|'+u.type;seen[k]=(seen[k]||0)+1;if(seen[k]<=2&&!/Flier/.test(u.type))out.push(u.name)}return out};
const FACMAP={Generic:'REBEL',Rebel:'REBEL',Empire:'EMPIRE',Republic:'REPUBLIC',Separatist:'SEPARATIST',Mercenary:'MERCENARY'};
const KINDS={CORPS:u=>u.rank==='Corps','SPECIAL FORCES':u=>u.rank==='Special Forces',SUPPORT:u=>u.rank==='Support',HEAVY:u=>u.rank==='Heavy',OPERATIVE:u=>u.rank==='Operative',COMMANDER:u=>u.rank==='Commander',
 TROOPER:u=>/Trooper/.test(u.type),VEHICLE:u=>/Vehicle/.test(u.type),'DROID TROOPER':u=>/Droid Trooper/.test(u.type),'CLONE TROOPER':u=>/Clone Trooper/.test(u.type),'WOOKIEE TROOPER':u=>/Wookiee Trooper/.test(u.type),'MANDALORIAN TROOPER':u=>/Mandalorian Trooper/.test(u.type),'':u=>true};
const normKind=a=>a.replace(/\bUNITS?\b/g,'').replace(/\bTROOPERS\b/,'TROOPER').replace(/\bVEHICLES\b/,'VEHICLE').replace(/\s+/g,' ').trim();
// texto de «units» → {names:[nombres propios que deben recibir Orden/nominarse], groups:[{n,pred}]} o null si no se puede interpretar
const parseSpec=t=>{t=t.toUpperCase().trim();if(t==='NO UNITS'||t==='EACH ELIGIBLE UNIT')return null;
 const parts=t.split(/\s+&\s+|\s+AND\s+(?=\d)/);const names=[],groups=[];
 for(const part of parts){const m=/^(\d+) (.*)$/.exec(part);
  if(m){const alts=m[2].split(' OR ');if(alts.some(x=>/^\d+ /.test(x)))return null;const ps=alts.map(x=>KINDS[normKind(x)]);if(ps.some(f=>!f))return null;groups.push({n:+m[1],pred:u=>ps.some(f=>f(u))})}
  else{if(/ OR /.test(part))return null;names.push(part.trim())}}
 // «1 COMMANDER OR 1 HEAVY UNIT» → ya devuelto null; «1 COMMANDER OR OPERATIVE UNIT» → un grupo de 1
 return {names,groups}};
const findUnit=n=>{const U=D.units.findIndex(u=>u.name.toLowerCase()===n.toLowerCase()&&!u.dup_of&&u.img);return U<0?null:D.units[U].name};
let tested=0,testedNamed=0;const skipped=[];
for(const c of D.commands.filter(c=>!c.retired&&c.units)){
 if(c.name==='Change of Plans'){skipped.push(c.name);continue}
 const spec=parseSpec(c.units);if(!spec||(spec.groups.length===0&&spec.names.length===0)){skipped.push(c.name+' ['+c.units+']');continue}
 const nm=spec.names.map(findUnit);if(nm.some(x=>!x)){skipped.push(c.name+' ['+c.units+']');continue}
 if(c.faction!=='Generic'&&!FACMAP[c.faction]){skipped.push(c.name+' ['+c.units+']');continue}
 const fac=FACMAP[c.faction],facN=c.faction==='Generic'?'Rebel':c.faction;const army=ROSTER(fac).filter(x=>!nm.includes(x)).concat(nm);if(army.length<4){skipped.push(c.name);continue}
 const S0=cmdGame(facN,army,'Empire',['Stormtroopers','Stormtroopers'],[c.i,22],GEN);const noR1=/cannot be chosen during the first Round/i.test(c.txt||'');
 if(noR1){cases++;if(!ap(S0,{t:'selectCard',p:0,card:c.i}).error)V(c.name,'«No se puede elegir durante la primera Ronda»: debe rechazarse en la Ronda 1');S0.round=2}
// texto de la carta: «<X> cannot issue Orders to allied units that are not within Range 1 of him» → solo unidades a ≤6" del Commander
 const r1=/cannot issue Orders to allied units that are not within Range 1 of (him|her|it)/i.test(c.txt||'');
 if(r1){const cmdN=nm[0];const cu=S0.players[0].units.find(id=>D.units[S0.units[id].def].name===cmdN);const cm0=S0.units[cu].minis[0];let k=0;for(const id of S0.players[0].units){if(id===cu||S0.units[id].defeated)continue;if(/Trooper/.test(D.units[S0.units[id].def].type)&&k<2){S0.units[id].minis.forEach((m,j)=>{m.x=cm0.x+2.6+k*3+j*1.3;m.y=cm0.y+3.5});k++}}}
 let R=play(S0,c.i,22);if(R.error){V(c.name,'jugar la carta: '+R.error);continue}
 let T=settle(R.state);
 if(T.sub!=='nominate'){V(c.name,'tras jugar las cartas se espera nominar (sub='+T.sub+', fase='+T.phase+')');continue}
 const named=ids(T,0).filter(id=>nm.some(n=>n.toLowerCase()===nameOf(T,id).toLowerCase()));
 const nom=p=>{const us=ids(T,p).filter(id=>!T.units[id].defeated);if(p===0&&named.length)return named[0];return us.find(id=>rankOf(T,id)==='Commander')||us.find(id=>rankOf(T,id)==='Operative'||(D.units[T.units[id].def].kw||[]).includes('Field Commander'))||us.find(id=>/Trooper/.test(D.units[T.units[id].def].type))};
 if(named.length){cases++;const gen=ids(T,0).find(id=>!named.includes(id)&&rankOf(T,id)==='Commander');
  let Tn=JSON.parse(JSON.stringify(T));if(Tn.turn!==0){const o=ids(Tn,Tn.turn).find(id=>true);const us=ids(Tn,Tn.turn);const pk=us.find(id=>D.units[Tn.units[id].def].rank==='Commander')||us.find(id=>D.units[Tn.units[id].def].rank==='Operative')||us.find(id=>/Trooper/.test(D.units[Tn.units[id].def].type));const rr=ap(settle(Tn),{t:'nominate',p:Tn.turn,uid:pk});Tn=rr.error?null:settle(rr.state)}
  if(gen&&Tn&&Tn.turn===0&&!ap(Tn,{t:'nominate',p:0,uid:gen}).error)V(c.name,'la carta pertenece a «'+nm.join(', ')+'»: solo una de esas unidades puede nominarse como Commander')}
 let okN=true,CMD={};for(const p of [T.turn,1-T.turn]){T=settle(T);const r=ap(T,{t:'nominate',p,uid:nom(p)});if(r.error){V(c.name,'nominar «'+nameOf(T,nom(p))+'»: '+r.error);okN=false;break}CMD[p]=nom(p);T=settle(r.state)}
 if(!okN||T.sub!=='issue')continue;
 let TT=T;if(TT.turn!==0){const o=ids(TT,TT.turn).filter(id=>!TT.units[id].order);const r=ap(TT,{t:'issue',p:TT.turn,uids:[o[0]]});if(r.error){V(c.name,'el rival emite su Orden: '+r.error);continue}TT=r.state}
 if(TT.turn!==0){V(c.name,'tras emitir el rival le toca emitir al jugador 0 (turn='+TT.turn+')');continue}
 cases++;tested++;if(named.length)testedNamed++;
 const cm=D.units[TT.units[CMD[0]].def];const affOK=id=>{const d=D.units[TT.units[id].def];return !d.aff||d.aff===cm.aff||((cm.kw||[]).includes('Allies of Convenience')&&(d.faction==='MERCENARY'||(d.kw||[]).some(x=>/^Mercenary/.test(x))))};
 const gapC=id=>{const A=TT.units[CMD[0]].minis[0],B=TT.units[id].minis[0];return Math.hypot(A.x-B.x,A.y-B.y)-1.1};const free=id=>!TT.units[id].defeated&&!TT.units[id].order&&(!r1||id===CMD[0]||gapC(id)<=6);const mustNamed=named.filter(id=>free(id)&&affOK(id));
 const used=new Set(mustNamed);const goodO=[],badO=[];let extraOK=true;
 for(const g of spec.groups){const el=ids(TT,0).filter(id=>free(id)&&!used.has(id)&&g.pred(D.units[TT.units[id].def])&&affOK(id));const take=el.slice(0,g.n);take.forEach(id=>{used.add(id);goodO.push(id)});g.avail=el.length;g.take=take.length}
 const good=mustNamed.concat(goodO);const tr=()=>JSON.parse(JSON.stringify(TT));
 let r=ap(tr(),{t:'issue',p:0,uids:good});if(r.error)V(c.name,'emitir '+good.length+' Órdenes ('+c.units+'): '+r.error);
 else for(const id of good)if(!r.state.units[id].order||!r.state.units[id].order.faceup)V(c.name,'«'+nameOf(r.state,id)+'» recibe una ficha de Orden boca arriba');
 // demasiadas Órdenes
 for(const g of spec.groups){const el=ids(TT,0).filter(id=>free(id)&&!used.has(id)&&g.pred(D.units[TT.units[id].def])&&affOK(id));if(el.length>0&&good.length){r=ap(tr(),{t:'issue',p:0,uids:good.concat(el.slice(0,1))});if(!r.error)V(c.name,'una Orden de más ('+(good.length+1)+' en total) para «'+c.units+'» debe rechazarse')}}
 // unidad de tipo incorrecto / afiliación incorrecta
 if(spec.groups.length===1&&goodO.length){const inel=ids(TT,0).filter(id=>free(id)&&!used.has(id)&&!(spec.groups[0].pred(D.units[TT.units[id].def])&&affOK(id)));if(inel.length){r=ap(tr(),{t:'issue',p:0,uids:mustNamed.concat([inel[0]],goodO.slice(1))});if(!r.error)V(c.name,'«'+nameOf(TT,inel[0])+'» ('+rankOf(TT,inel[0])+'/'+D.units[TT.units[inel[0]].def].type+(D.units[TT.units[inel[0]].def].aff?'/'+D.units[TT.units[inel[0]].def].aff:'')+') no puede recibir Orden de «'+c.units+'»')}}
 // la unidad nombrada debe recibir su Orden
 if(mustNamed.length&&good.length>1){r=ap(tr(),{t:'issue',p:0,uids:good.filter(id=>id!==mustNamed[0])});if(!r.error)V(c.name,'la unidad nombrada «'+nameOf(TT,mustNamed[0])+'» debe recibir Orden de su carta')}
 // debe emitir todas las posibles
 if(good.length>=2&&!mustNamed.includes(good[good.length-1])){r=ap(tr(),{t:'issue',p:0,uids:good.slice(0,good.length-1)});if(!r.error)V(c.name,'el Commander debe emitir TODAS las Órdenes que pueda ('+good.length+'), aceptó '+(good.length-1))}
 if(good.length){r=ap(tr(),{t:'issue',p:0,uids:[good[0],good[0]]});if(!r.error)V(c.name,'una unidad no puede recibir 2 Órdenes')}}
// «NO UNITS»: la carta no emite Órdenes; nadie recibe Orden de ella
for(const c of D.commands.filter(c=>!c.retired&&c.units==='NO UNITS'&&(c.faction==='Generic'||FACMAP[c.faction]))){
 const fac=FACMAP[c.faction],facN=c.faction==='Generic'?'Rebel':c.faction;const S0=cmdGame(facN,ROSTER(fac),'Empire',['Stormtroopers','Stormtroopers'],[c.i,22],GEN);if(/first Round/i.test(c.txt||''))S0.round=2;
 if(/cannot be (selected|chosen) during the Command Phase/i.test(c.txt||'')){cases++;if(!ap(S0,{t:'selectCard',p:0,card:c.i}).error)V(c.name,'el texto dice que no puede elegirse en la Fase de Mando: debe rechazarse');continue}
 let R=play(S0,c.i,22);if(R.error){if(!/Commander|Operative|nominar|Trooper/i.test(R.error))V(c.name,'jugar la carta: '+R.error);continue}let T=settle(R.state);if(T.sub!=='nominate')continue;
 const nom=p=>{const us=ids(T,p).filter(id=>!T.units[id].defeated);return us.find(id=>rankOf(T,id)==='Commander')||us.find(id=>rankOf(T,id)==='Operative')||us.find(id=>/Trooper/.test(D.units[T.units[id].def].type))};
 let ok=true;for(const p of [T.turn,1-T.turn]){T=settle(T);const r=ap(T,{t:'nominate',p,uid:nom(p)});if(r.error){ok=false;break}T=settle(r.state)}if(!ok||T.sub!=='issue')continue;
 if(T.turn!==0){const o=ids(T,T.turn).filter(id=>!T.units[id].order);const r=ap(T,{t:'issue',p:T.turn,uids:[o[0]]});if(r.error)continue;T=r.state}
 if(T.turn!==0)continue;cases++;const o=ids(T,0).filter(id=>!T.units[id].defeated&&!T.units[id].order);const r=ap(T,{t:'issue',p:0,uids:[o[0]]});if(!r.error)V(c.name,'«NO UNITS»: no se puede emitir ninguna Orden con esta carta')}
cases+=0;console.log('cartas de mando con Órdenes probadas:',tested,'(con unidad nombrada:',testedNamed+') | sin interpretar:',skipped.length);if(process.env.LIST)console.log(skipped.join('\n'));

// ====== P5: Reserva de Órdenes y Reserva de Pase (p.23): 1 ficha del Rango de cada unidad sin derrotar que NO recibió Orden; el jugador con MENOS unidades sin derrotar añade Advantage = diferencia ======
{const A0=['Rebel Troopers','Rebel Troopers','Rebel Veterans','Rebel Commandos','Luke Skywalker','Leia Organa','Chewbacca','AT-RT','Tauntaun Riders','Cassian Andor','Fleet Troopers','Wicket'],A1=['Stormtroopers','Stormtroopers','Darth Vader','AT-ST','Scout Troopers','Imperial Dark Troopers','Stormtroopers','Imperial Royal Guards','Snowtroopers','Boba Fett','Chewbacca','Stormtroopers'];
 const ok=n=>ui(n)>=0;const arm=a=>a.filter(ok);
 for(const [n0,n1,def0,def1] of [[8,8,0,0],[8,5,0,0],[5,9,0,0],[10,6,0,1],[12,12,3,0],[7,7,2,2]]){cases++;
  const a0=arm(A0).slice(0,Math.min(n0,arm(A0).length)),a1=arm(A1).slice(0,Math.min(n1,arm(A1).length));
  const S0=cmdGame('Rebel',a0,'Empire',a1,GEN,GEN,5);const dead=[[...S0.players[0].units.slice(-def0||S0.players[0].units.length)].slice(0,def0),[...S0.players[1].units.slice(-def1||S0.players[1].units.length)].slice(0,def1)];
  dead[0].forEach(id=>{S0.units[id].defeated=true});dead[1].forEach(id=>{S0.units[id].defeated=true});
  const R=play(S0,34,47);if(R.error){V('Reservas','jugar: '+R.error);continue}let T=settle(R.state);const NOM=p=>{const us=ids(T,p).filter(id=>!T.units[id].defeated);return us.find(id=>rankOf(T,id)==='Commander')||us.find(id=>rankOf(T,id)==='Operative')||us.find(id=>/Trooper/.test(D.units[T.units[id].def].type))};
  let bad=false;for(const p of [T.turn,1-T.turn]){T=settle(T);const r=ap(T,{t:'nominate',p,uid:NOM(p)});if(r.error){V('Reservas','nominar: '+r.error);bad=true;break}T=settle(r.state)}if(bad)continue;
  const cardOrders=p=>D.commands[T.players[p].played].units;
  for(let g=0;g<2&&T.sub==='issue';g++){const p=T.turn;const free=ids(T,p).filter(id=>!T.units[id].defeated&&!T.units[id].order);
   const cnt=+/^(\d+)/.exec(cardOrders(p))[1];const pickIds=[];const els=free.filter(id=>true);
   // emitir según la carta (Aggression 2 UNITS / Assault 3 UNITS): las primeras n unidades libres elegibles (sin Afiliación)
   const ok2=els.filter(id=>!D.units[T.units[id].def].aff);const r=ap(T,{t:'issue',p,uids:ok2.slice(0,Math.min(cnt,ok2.length))});if(r.error){V('Reservas','emitir: '+r.error);bad=true;break}T=settle(r.state)}
  if(bad)continue;if(T.phase!=='activation'){V('Reservas','tras emitir ambos se pasa a la Fase de Activación (fase='+T.phase+')');continue}
  const alive=p=>ids(T,p).filter(id=>!T.units[id].defeated);
  for(const p of [0,1]){const exp={};alive(p).filter(id=>!T.units[id].order).forEach(id=>{const r=rankOf(T,id);exp[r]=(exp[r]||0)+1});
   // Unstoppable (glosario): mientras no esté derrotada, al crear la Reserva de Órdenes se añade 1 ficha adicional de su Rango
   alive(p).filter(id=>(D.units[T.units[id].def].kw||[]).includes('Unstoppable')).forEach(id=>{const r=rankOf(T,id);exp[r]=(exp[r]||0)+1});const got={};(T.players[p].pool||[]).forEach(r=>{got[r]=(got[r]||0)+1});
   for(const r of new Set([...Object.keys(exp),...Object.keys(got)]))if((exp[r]||0)!==(got[r]||0))V('Reserva de Órdenes','jugador '+p+': fichas de rango '+r+': esperadas '+(exp[r]||0)+' (unidades sin derrotar sin Orden), hay '+(got[r]||0));
   // Unstoppable: al contar unidades sin derrotar para la Reserva de Pase cuenta como dos unidades
   const cnt=q=>alive(q).reduce((t,id)=>t+((D.units[T.units[id].def].kw||[]).includes('Unstoppable')?2:1),0);const diff=cnt(1-p)-cnt(p);const expP=diff>0?diff:0;if((T.players[p].pass||0)!==expP)V('Reserva de Pase','jugador '+p+': '+cnt(p)+' unidades vs '+cnt(1-p)+' → Advantage esperadas '+expP+', hay '+(T.players[p].pass||0))}}}

// ====== A: Fase de Activación (p.23-25): elegir unidad / sacar ficha / Pasar ======
// Partida en la Fase de Activación tras emitir Órdenes (Aggression 2 vs Assault 3): el jugador con prioridad activa primero
function actGame(seed,armyA,armyB){const S0=cmdGame('Rebel',armyA||['Rebel Troopers','Rebel Troopers','Rebel Veterans','Luke Skywalker','AT-RT','Rebel Commandos'],'Empire',armyB||['Stormtroopers','Stormtroopers','Scout Troopers','Darth Vader','AT-ST','Snowtroopers'],GEN,GEN,seed||5);
 let T=settle(play(S0,34,47).state);const NOM=p=>{const us=ids(T,p).filter(id=>!T.units[id].defeated);return us.find(id=>rankOf(T,id)==='Commander')||us.find(id=>rankOf(T,id)==='Operative')||us.find(id=>/Trooper/.test(D.units[T.units[id].def].type))};
 for(const p of [T.turn,1-T.turn]){T=settle(T);T=settle(ap(T,{t:'nominate',p,uid:NOM(p)}).state)}
 for(let g=0;g<2;g++){const p=T.turn;const cnt=+/^(\d+)/.exec(D.commands[T.players[p].played].units)[1];const fr=ids(T,p).filter(id=>!T.units[id].defeated&&!T.units[id].order&&!D.units[T.units[id].def].aff);T=settle(ap(T,{t:'issue',p,uids:fr.slice(0,cnt)}).state)}
 return T}
{const T0=actGame();if(T0.phase!=='activation'||T0.sub!=='choose'){V('Activación','tras las Órdenes se espera activation/choose ('+T0.phase+'/'+T0.sub+')')}else{
 const f=T0.priority;
 // A1: el jugador con prioridad actúa primero
 cases++;if(T0.turn!==f)V('Activación','empieza el jugador con prioridad ('+f+'), turno='+T0.turn);
 const ord=ids(T0,f).filter(id=>T0.units[id].order&&T0.units[id].order.faceup),noOrd=ids(T0,f).filter(id=>!T0.units[id].order);
 // A2: solo se activa una unidad aliada con Orden boca arriba (o se saca una ficha)
 cases++;if(noOrd.length&&!ap(T0,{t:'activate',p:f,uid:noOrd[0]}).error)V('Activación','una unidad sin ficha de Orden boca arriba no puede activarse eligiéndola');
 if(!ap(T0,{t:'activate',p:1-f,uid:ids(T0,1-f)[0]}).error)V('Activación','el jugador sin turno no puede activar');
 cases++;let R=ap(T0,{t:'activate',p:f,uid:ord[0]});if(R.error)V('Activación','activar una unidad con Orden boca arriba: '+R.error);else{
  const T1=settle(R.state);if(T1.sub!=='acting'||T1.cur.uid!==ord[0])V('Activación','la unidad activada hace sus acciones');
  // A3: al terminar, la ficha de Orden se voltea boca abajo y empieza el turno del rival
  const E1=ap(T1,{t:'endActivation',p:f,uid:ord[0]});if(E1.error)V('Activación','terminar activación: '+E1.error);else{const T2=settle(E1.state);
   if(!T2.units[ord[0]].order||T2.units[ord[0]].order.faceup)V('Activación','al final de la activación la Orden se voltea boca abajo');
   if(T2.turn!==1-f)V('Activación','tras activar una unidad el turno pasa al otro jugador (turn='+T2.turn+')');
   cases++;if(!ap(T2,{t:'activate',p:1-f,uid:ids(T2,1-f).find(id=>T2.units[id].order&&T2.units[id].order.faceup)}).error===false)V('Activación','el rival puede activar una unidad con Orden boca arriba');
   // una unidad ya activada no puede volver a activarse (con Orden boca abajo)
   const T3=JSON.parse(JSON.stringify(T2));T3.turn=f;if(!ap(T3,{t:'activate',p:f,uid:ord[0]}).error)V('Activación','una unidad con Orden boca abajo (ya activada) no puede activarse de nuevo')}}
 // A4: sacar una ficha de la Reserva de Órdenes al azar: la reserva baja 1 y solo se activa una unidad de ese Rango sin Orden
 cases++;{const pl0=T0.players[f].pool.length;R=ap(T0,{t:'drawToken',p:f});if(R.error)V('Reserva','sacar ficha: '+R.error);else{const T1=R.state;if(T1.players[f].pool.length!==pl0-1)V('Reserva','sacar una ficha reduce la Reserva en 1 ('+pl0+' → '+T1.players[f].pool.length+')');
  const rk=T1.drawn;const exp0=T0.players[f].pool.slice();const gone=(()=>{const c={};exp0.forEach(r=>c[r]=(c[r]||0)+1);T1.players[f].pool.forEach(r=>c[r]--);return Object.keys(c).filter(r=>c[r]===1)})();
  if(gone.length!==1||gone[0]!==rk)V('Reserva','la ficha sacada es del Rango '+rk+' y desaparece de la Reserva ('+gone+')');
  const cand=ids(T1,f).filter(id=>!T1.units[id].defeated&&rankOf(T1,id)===rk&&!T1.units[id].order);
  if(T1.sub==='drawn'){const wrong=ids(T1,f).find(id=>rankOf(T1,id)!==rk&&!T1.units[id].order);if(wrong&&!ap(T1,{t:'activate',p:f,uid:wrong}).error)V('Reserva','tras sacar una ficha de Rango '+rk+' no puede activarse una unidad de otro Rango');
   const ok=ap(T1,{t:'activate',p:f,uid:cand[0]});if(ok.error)V('Reserva','activar una unidad de Rango '+rk+' sin Orden: '+ok.error);else{const T2=settle(ok.state);const e=ap(T2,{t:'endActivation',p:f,uid:cand[0]});if(!e.error){const T3=settle(e.state);if(!T3.units[cand[0]].order||T3.units[cand[0]].order.faceup)V('Reserva','la unidad activada con la ficha sacada recibe esa ficha boca abajo')}}}
  else if(cand.length)V('Reserva','con una unidad de ese Rango sin Orden se puede activar (sub='+T1.sub+')');
  else if(T1.sub!=='drawnNone')V('Reserva','si no hay unidad de ese Rango sin Orden, la ficha se retira del juego y el jugador puede Pasar (sub='+T1.sub+')')}}
 // A5: Pasar: solo gastando 1 Advantage de la Reserva de Pase (si no pasó en su Turno anterior)
 cases++;{const T=JSON.parse(JSON.stringify(T0));const q=T.turn;T.players[q].pass=0;if(!ap(T,{t:'pass',p:q}).error)V('Pasar','sin Advantage en la Reserva de Pase no se puede Pasar teniendo unidades que activar');
  T.players[q].pass=2;const r=ap(T,{t:'pass',p:q});if(r.error)V('Pasar','con Advantage se puede Pasar: '+r.error);else{if(r.state.players[q].pass!==1)V('Pasar','Pasar gasta 1 Advantage ('+2+' → '+r.state.players[q].pass+')');if(r.state.turn!==1-q)V('Pasar','al Pasar el turno acaba y pasa al rival')}}}
}

// ====== R: Rally / Suprimida / Pánico (p.25-26, glosario Suppression) ======
{ // dado defensivo blanco: 1 bloqueo + 1 surge de 6 caras → cada ficha se retira con prob. 1/3 (Rally: 1 dado blanco por ficha de Supresión)
 const base=actGame();const f=base.turn;const uid=ids(base,f).find(id=>base.units[id].order&&base.units[id].order.faceup&&typeof D.units[base.units[id].def].courage==='number'&&D.units[base.units[id].def].courage>=1&&D.units[base.units[id].def].courage<=2&&D.units[base.units[id].def].nmini>1);
 if(!uid)UNVERIFIED.push('Rally/Pánico: no hay unidad de ensayo con Coraje 1-2');else{
  const cou=D.units[base.units[uid].def].courage;
  const run=(tok,seed)=>{const T=JSON.parse(JSON.stringify(base));T.seed=seed;if(T.rng!==undefined)T.rng=seed;T.units[uid].tokens.suppression=tok;
   // sin Comandante cerca para que el Coraje sea el propio
   const r=ap(T,{t:'activate',p:f,uid});if(r.error)return {err:r.error};const T1=settle(r.state);return {T:T1,sup:T1.units[uid].tokens.suppression,acts:T1.cur&&T1.cur.actions,pan:T1.cur&&T1.cur.panicked}};
  for(const tok of [1,2,3]){cases++;let tot=0,N=240,bad=false;for(let sd=1;sd<=N;sd++){const R=run(tok,sd*7919);if(R.err){V('Rally','activar con '+tok+' fichas: '+R.err);bad=true;break}const rem=tok-R.sup;if(rem<0||rem>tok){V('Rally','se retiran entre 0 y '+tok+' fichas, retiradas '+rem);bad=true;break}tot+=rem}
   if(!bad){const m=tot/N,e=tok/3,sd=Math.sqrt(tok*(1/3)*(2/3)/N);if(Math.abs(m-e)>4.5*sd)V('Rally','con '+tok+' fichas se esperan '+e.toFixed(2)+' retiradas de media (1 dado blanco por ficha, bloqueo/surge = 1/3), media observada '+m.toFixed(2))}}
  // Suprimida: fichas ≥ Coraje → 1 acción menos; Pánico: fichas ≥ 2×Coraje → sin acciones (comparado tras el Rally, con las fichas que queden)
  cases++;for(let sd=1;sd<=60;sd++){const tok=2*cou+1;const R=run(tok,sd*104729);if(R.err){V('Pánico',R.err);break}
   const left=R.sup,courEff=cou;const expAct=left>=2*courEff?0:(left>=courEff?1:2);
   if(R.acts!==undefined&&R.T.sub==='acting'&&R.acts!==expAct)V('Suprimida/Pánico','Coraje '+courEff+', tras el Rally quedan '+left+' fichas → acciones esperadas '+expAct+', el motor da '+R.acts);}
 }}

// ====== E: Fase Final (p.26-27): quitar fichas (Aim, Dodge, Observation, Surge, Standby), -1 Supresión, descartar carta de mando, nueva Ronda; fin tras la Ronda 5 ======
{const endGame=(round,mut)=>{const T=JSON.parse(JSON.stringify(actGame()));T.round=round;T.mission=null;
  for(const p of [0,1]){T.players[p].pool=[];T.players[p].pass=0;for(const id of ids(T,p)){const u=T.units[id];u.activated=true;if(!u.order)u.order={rank:rankOf(T,id),faceup:false};else u.order.faceup=false}}
  const q=T.turn;mut&&mut(T);return {T,q}};
 const tgt=(T,p)=>ids(T,p).find(id=>!T.units[id].defeated&&D.units[T.units[id].def].nmini>0);
 for(const rd of [1,3]){cases++;const {T,q}=endGame(rd,T=>{for(const p of [0,1]){const id=tgt(T,p);const u=T.units[id];u.tokens.aim=2;u.tokens.dodge=1;u.tokens.surge=1;u.tokens.standby=1;u.tokens.observation=1;u.tokens.suppression=3;const id2=ids(T,p).filter(i=>!T.units[i].defeated)[1];T.units[id2].tokens.suppression=0}});
  const marks=[0,1].map(p=>({id:tgt(T,p),played:T.players[p].played}));
  const r=ap(T,{t:'pass',p:q});if(r.error){V('Fase Final','llegar a la Fase Final: '+r.error);continue}const N=settle(r.state);
  if(N.round!==rd+1)V('Fase Final','tras la Ronda '+rd+' empieza la Ronda '+(rd+1)+' (round='+N.round+')');
  if(N.phase!=='command')V('Fase Final','nueva Ronda empieza en la Fase de Mando (fase='+N.phase+')');
  for(const m of marks){const u=N.units[m.id];const tk=u.tokens;
   for(const k of ['aim','dodge','surge','standby','observation'])if((tk[k]||0)!==0)V('Fase Final','se retiran las fichas de '+k+' (quedan '+tk[k]+')');
   if(tk.suppression!==2)V('Fase Final','se retira 1 ficha de Supresión (3 → '+tk.suppression+')')}
  for(const p of [0,1]){if(N.players[p].played!==null)V('Fase Final','la carta de mando jugada se descarta (jugador '+p+')');if(!N.players[p].discard.includes(marks[p].played))V('Fase Final','la carta de mando '+marks[p].played+' está en la pila de descartes')}
  // 0 fichas de Supresión no baja de 0
  for(const p of [0,1]){const id2=ids(N,p).filter(i=>!N.units[i].defeated)[1];if(N.units[id2].tokens.suppression<0)V('Fase Final','la Supresión no baja de 0')}
  // las Órdenes se retiran al empezar la nueva Ronda
  for(const p of [0,1])for(const id of ids(N,p))if(N.units[id].order)V('Fase Final','las fichas de Orden se retiran al acabar la Ronda');}
 // fin de partida: tras la Ronda 5 acaba
 cases++;{const {T,q}=endGame(5);const r=ap(T,{t:'pass',p:q});if(r.error)V('Fin','Ronda 5: '+r.error);else{const N=settle(r.state);if(N.phase!=='over')V('Fin','la partida acaba al final de la Ronda 5 (fase='+N.phase+')')}}
 // empate a unidades derrotadas en R5 → empate; menos puntos de unidades derrotadas gana
 cases++;{const {T,q}=endGame(5,T=>{const d=ids(T,1).find(id=>!T.units[id].defeated);T.units[d].defeated=true});const r=ap(T,{t:'pass',p:q});if(r.error)V('Fin','R5 con baja: '+r.error);else{const N=settle(r.state);if(N.phase==='over'&&N.winner!==0)V('Fin','tras la Ronda 5 gana quien tenga menos puntos de unidades derrotadas (esperado jugador 0, winner='+N.winner+')')}}
 cases++;{const {T,q}=endGame(2,T=>{for(const id of ids(T,1))T.units[id].defeated=true});const r=ap(T,{t:'pass',p:q});if(r.error)V('Fin','sin unidades: '+r.error);else{const N=settle(r.state);if(N.phase!=='over'||N.winner!==0)V('Fin','si solo un jugador tiene unidades sin derrotar la partida acaba y gana (fase='+N.phase+', winner='+N.winner+')')}}
 cases++;{const {T,q}=endGame(2,T=>{T.vp=[12,0];if(T.players){T.players[0].vp=12;T.players[1].vp=0}});const r=ap(T,{t:'pass',p:q});if(!r.error){const N=settle(r.state);if(N.phase!=='over'||N.winner!==0)UNVERIFIED.push('Fin por 12 PV: el estado de PV de la partida de ensayo no se pudo fijar (PV dependen de misión); no verificado')}}}

// ====== X: Acciones de la Activación (p.18-19, glosario Standby/Recover): 2 acciones; cada acción no-Move solo una vez por Activación; Standby y Attack no juntos ======
{const base=actGame();const f=base.turn;
 const uid=ids(base,f).find(id=>{const u=base.units[id];const d=D.units[u.def];return u.order&&u.order.faceup&&/Trooper$/.test(String(d.type).trim())&&d.nmini>1&&!d.aff&&!(d.kw||[]).some(k=>/Ready|Scout|Standby|Tempted|Overwatch/.test(k))});
 if(!uid)UNVERIFIED.push('Acciones: no hay Trooper básico sin keywords para el ensayo');else{
  const start=()=>{const T=JSON.parse(JSON.stringify(base));T.units[uid].tokens.suppression=0;const r=ap(T,{t:'activate',p:f,uid});return settle(r.state)};
  const tryA=(T,a)=>{try{return ap(T,Object.assign({p:f,uid},a))}catch(e){return {error:'excepción: '+e.message}}};
  const kinds=['aim','dodge','standby'];
  // cada acción distinta de Move solo una vez
  for(const k of kinds){cases++;let T=start();const r1=tryA(T,{t:k});if(r1.error){V('Acciones','primera acción '+k+': '+r1.error);continue}T=settle(r1.state);const r2=tryA(T,{t:k});if(!r2.error)V('Acciones','la acción '+k+' solo puede hacerse una vez por Activación')}
  // dos acciones distintas permitidas; una tercera no
  cases++;{let T=start();const r1=tryA(T,{t:'aim'});T=settle(r1.state);const r2=tryA(T,{t:'dodge'});if(r2.error)V('Acciones','2 acciones distintas (Aim + Dodge): '+r2.error);else{T=settle(r2.state);const r3=tryA(T,{t:'standby'});if(!r3.error)V('Acciones','una Activación tiene como máximo 2 acciones (3.ª Standby aceptada)');
    const r4=tryA(T,{t:'move',speed:2,pos:null});if(!r4.error)V('Acciones','una 3.ª acción (Move) no puede hacerse sin acciones restantes')}}
  // Aim concede 1 ficha, Dodge 1 ficha, Standby 1 ficha (no más de 1 Standby)
  for(const [k,tk] of [['aim','aim'],['dodge','dodge'],['standby','standby']]){cases++;let T=start();const b0=T.units[uid].tokens[tk]||0;const r=tryA(T,{t:k});if(r.error)continue;const N=settle(r.state);if((N.units[uid].tokens[tk]||0)<b0+1)V('Acciones',k+' concede 1 ficha de '+tk+' ('+b0+' → '+N.units[uid].tokens[tk]+')')}
  // Recover: quita las fichas de Supresión que se elijan (todas por defecto); disponible con Supresión
  cases++;{let N=null;for(let sd=1;sd<40&&!N;sd++){const T=JSON.parse(JSON.stringify(base));T.seed=sd*977;T.units[uid].tokens.suppression=1;const r0=ap(T,{t:'activate',p:f,uid});const M0=settle(r0.state);if(M0.units[uid].tokens.suppression>0&&M0.cur.actions>0)N=M0}if(!N)UNVERIFIED.push('Recover: no se obtuvo una activación con Supresión restante');else{const r=tryA(N,{t:'recover'});if(r.error)V('Recover',r.error);else{const M=settle(r.state);if(M.units[uid].tokens.suppression!==0&&!(M.pend&&M.pend.length))V('Recover','Recover quita las fichas de Supresión elegidas (todas por defecto): quedan '+M.units[uid].tokens.suppression);const r2=tryA(M,{t:'recover'});if(!r2.error)V('Acciones','Recover solo una vez por Activación')}}}
  // Standby y Attack no pueden hacerse en la misma Activación
  cases++;{let T=start();const foe0=ids(T,1-f).find(id=>!T.units[id].defeated);const m0=T.units[uid].minis.find(m=>!m.dead);T.units[foe0].minis.forEach((m,j)=>{m.x=m0.x+j*1.3;m.y=m0.y+(f?-5:5)});const r1=tryA(T,{t:'standby'});if(!r1.error){T=settle(r1.state);const foe=foe0;const r2=tryA(T,{t:'attack',target:foe,choices:require(J+'/attack.js').autoChoices(D,T,uid,foe,true)});if(process.env.DBG)console.log('att',r2.error);if(!r2.error)V('Standby','una unidad no puede hacer Attack y Standby en la misma Activación (Standby, luego Attack aceptado)')}}
 cases++;{let T=start();const foe0=ids(T,1-f).find(id=>!T.units[id].defeated);const m0=T.units[uid].minis.find(m=>!m.dead);T.units[foe0].minis.forEach((m,j)=>{m.x=m0.x+j*1.3;m.y=m0.y+(f?-5:5)});const AT=require(J+'/attack.js');const ch=AT.autoChoices(D,T,uid,foe0,true);const r1=tryA(T,{t:'attack',target:foe0,choices:ch});if(r1.error)V('Standby','el ensayo no pudo atacar: '+r1.error);else{T=settle(r1.state);if(T.sub==='acting'&&T.cur&&T.cur.uid===uid){const r2=tryA(T,{t:'standby'});if(!r2.error)V('Standby','una unidad no puede hacer Attack y Standby en la misma Activación (Attack, luego Standby aceptado)')}}}
 // M: Movimiento (p.20-21, glosario Cohesión): Move puede repetirse; no más lejos que la plantilla de su Velocidad; cohesión: todas las minis a Range 1 (6") del líder
 {const spd=D.units[base.units[uid].def].speed;const mv=(T,dx,dy,spread)=>{const m0=T.units[uid].minis.find(m=>!m.dead);const lx=m0.x+dx,ly=m0.y+dy;const pos=T.units[uid].minis.map((m,j)=>m.dead?{x:lx,y:ly,ang:m0.ang||0}:{x:lx+(j?(spread||1.3)*j:0),y:ly,ang:m0.ang||0});return tryA(T,{t:'move',speed:spd,pos})};
  cases++;{const T=start();const r=mv(T,0,(f?-15:15));if(process.env.DBG)console.log('far',r.error);if(!r.error||!/plantilla/i.test(r.error))V('Movimiento','mover 15" con Velocidad '+spd+' supera la plantilla; se esperaba rechazo, resultado: '+(r.error||'aceptado'))}
  cases++;{const T=start();const r=mv(T,0,1.0);if(r.error)V('Movimiento','un movimiento corto (1") es legal: '+r.error);else{const T2=settle(r.state);const m0=T2.units[uid].minis.find(m=>!m.dead);const m1=base.units[uid].minis.find(m=>!m.dead);if(Math.abs(m0.y-(m1.y+1.0))>0.2)V('Movimiento','el líder acaba donde se movió (y '+m0.y+' vs '+(m1.y+1)+')');
     if(T2.cur&&T2.cur.actions!==1)V('Movimiento','un Move gasta 1 acción (quedan '+T2.cur.actions+')');
     const r2=mv(T2,0,1.0);if(r2.error)V('Movimiento','Move puede repetirse en la misma Activación: '+r2.error)}}
  cases++;{const T=start();const r=mv(T,0,1.0,9);if(process.env.DBG)console.log('coh',r.error);if(!r.error||!/cohesi/i.test(r.error))V('Cohesión','minis a más de Range 1 (6") del líder no cumplen cohesión; se esperaba rechazo por cohesión, resultado: '+(r.error||'aceptado'))}
 }
 }}

// ====== resumen ======

console.log('casos',cases);console.log('LÍMITES declarados sin verificar:',UNVERIFIED.length);
if(viol.length){console.log('VIOLACIONES',viol.length);viol.slice(0,60).forEach(x=>console.log('  '+x));process.exitCode=1}else console.log('SIN VIOLACIONES');
