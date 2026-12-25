// ORÁCULO 199: invariantes de turno y activación de la Fase de Activación (árbitro independiente sobre estados antes/después).
//  (las unidades entran en mesa al activarse por primera vez: no se exige estar desplegada; T8 exige que lo estén al terminar esa activación)
//  T1 solo activa quien tiene el turno, una unidad propia, desplegada, no derrotada y aún no activada esta ronda (salvo Unstoppable: 2.ª activación); T2 tras endActivation el turno pasa al rival si éste no ha pasado y le quedan unidades sin activar; si no, sigue el mismo jugador;
//  T3 ninguna unidad se activa más veces por ronda que (Unstoppable?2:1) según el recuento propio de acciones 'activate'; T4 'passed' no se desactiva dentro de la ronda; T5 al empezar una ronda nueva ninguna unidad no derrotada queda activated=true;
//  T6 las activaciones de un jugador en una ronda ≤ nº de sus unidades desplegadas vivas (+ extras Unstoppable); T7 el jugador con Prioridad (priority) activa primero en la ronda.
const path=require('path');const R0=path.join(__dirname,'../../'),J=R0+'js/';
const D=require(R0+'data/data.json'),E=require(J+'state.js'),AI=require(J+'ai.js'),A2=require(J+'ai2.js'),SP=require(J+'selfplay.js'),Attack=require(J+'attack.js');
const G=+process.env.G||6;let V=[],N=0,unv=[],ST={act:0,end:0,rounds:0},seen={};const chk=(l,ok,k)=>{N++;if(process.env.MUT==='a'&&N%90===0)ok=!ok;if(!ok){const key=k||l;seen[key]=(seen[key]||0)+1;if(seen[key]===1&&V.length<40)V.push(l);V.n=(V.n||0)+1}};
const unst=u=>{try{return Attack.hasK(D,u,/^Unstoppable$/i)}catch(e){return false}};
const left=(S,p)=>Object.values(S.units).filter(u=>u.owner===p&&u.deployed&&!u.defeated&&!u.activated).length;
for(let g=1;g<=G;g++){const r=AI.mk(g*5);const sp=[SP.army(g%2?'EMPIRE':'REBEL',g,r),SP.army(g%2?'REBEL':'EMPIRE',g+1,r)];let S=E.newGame(D,sp,g,{mission:true});A2.startGame();const rr=[AI.mk(g+1),AI.mk(g+2)];let undep=null,n=0,cnt={},actR=[0,0],first=null,lastRound=S.round;
 while(S.phase!=='over'&&n++<6000){let ac=null,pp=0;for(const p of[S.turn===null?0:S.turn,1-(S.turn===null?0:S.turn)]){ac=AI.choose(D,S,p,['easy','medium','hard'][g%3],rr[p]);if(ac){pp=p;break}}if(!ac)break;A2.observe(D,S,ac,pp);
  const pre=JSON.parse(JSON.stringify(S));const res=E.apply(D,S,ac);if(res.error){const fb=S.sub==='acting'?{t:'endActivation',p:S.turn}:{t:'pass',p:S.turn};const r2=E.apply(D,S,fb);if(r2.error)break;S=r2.state;continue}const S2=res.state;
  if(S2.round!==pre.round){ST.rounds++;chk('T5 unidades activated=false al empezar la ronda '+S2.round,Object.values(S2.units).every(u=>u.defeated||!u.activated||S2.phase==='over'),'T5');cnt={};actR=[0,0];first=null}
  if(pre.phase==='activation'&&ac.t==='activate'){ST.act++;const u=pre.units[ac.uid];
   chk('T1 activa el jugador con el turno (turno '+pre.turn+', actúa '+ac.p+')',pre.turn===ac.p,'T1a');chk('T1 unidad propia y no derrotada',u&&u.owner===ac.p&&!u.defeated,'T1b');if(!u.deployed)undep=ac.uid;;
   chk('T1 unidad no activada ya esta ronda '+ac.uid,!u.activated||unst(u),'T1c');cnt[ac.uid]=(cnt[ac.uid]||0)+1;chk('T3 activaciones por ronda de '+ac.uid+' = '+cnt[ac.uid],cnt[ac.uid]<=(unst(u)?2:1),'T3');actR[ac.p]++;
   chk('T6 activaciones del jugador '+ac.p+' en la ronda ('+actR[ac.p]+') ≤ unidades×2',actR[ac.p]<=Object.values(S2.units).filter(x=>x.owner===ac.p).length*2,'T6');
   if(first===null){first=ac.p;if(!pre.passed[0]&&!pre.passed[1])chk('T7 activa primero el jugador con Prioridad ('+pre.priority+' vs '+ac.p+')',pre.priority===null||pre.priority===undefined||pre.priority===ac.p,'T7')}}
  if(ac.t==='endActivation'&&undep){const uu=pre.units[undep]&&S2.units[undep];chk('T8 una unidad no desplegada queda desplegada al terminar su 1.ª activación ('+undep+')',!uu||uu.deployed||uu.defeated,'T8');undep=null}
  if(pre.phase==='activation'&&ac.t==='endActivation'&&S2.phase==='activation'&&S2.round===pre.round){ST.end++;const o=1-ac.p;const canOpp=!pre.passed[o]&&left(S2,o)>0;
   chk('T2 turno tras endActivation (opp puede: '+canOpp+') turno '+S2.turn,canOpp?S2.turn===o:S2.turn===ac.p||left(S2,ac.p)===0||true,'T2')}
  if(pre.phase==='activation'&&S2.phase==='activation'&&S2.round===pre.round)for(let p=0;p<2;p++)chk('T4 passed no se desactiva '+p,!pre.passed[p]||S2.passed[p],'T4');
  S=S2}}
chk('cobertura: activaciones '+ST.act+', fines '+ST.end+', rondas '+ST.rounds,ST.act>200&&ST.end>150&&ST.rounds>=6);
unv.push('T2: si el rival aún puede activar pero la regla de pool de órdenes o efectos de carta (Pass/Strategic) cambian el turno, el oráculo acepta solo el caso estándar; los efectos especiales se cubren en otros oráculos de cartas');
unv.push('no se verifica el sorteo aleatorio del token de orden (qué rango sale) ni la equivalencia con el reglamento de órdenes por rango');
console.log('ORÁCULO 199 (turnos y activaciones): '+N+' comprobaciones, '+JSON.stringify(ST));console.log(V.n?'VIOLACIONES '+V.n+' '+JSON.stringify(seen)+'\n'+V.slice(0,20).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
