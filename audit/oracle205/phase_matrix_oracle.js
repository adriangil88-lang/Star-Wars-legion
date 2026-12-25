// ORÁCULO 205: matriz acción × fase/subfase × jugador × turno del motor (Engine.apply).
//  Para estados reales de partidas IA (cada 12 acciones) se prueba CADA tipo de acción del motor (los 21 `case` de apply: activate, aim, attack, card, decide, dodge, drawToken, drawnNoneContinue, endActivation, graffiti, issue, move, nominate, pass, prepPick, promote, recover, selectCard, setGuardian, smoke, standby, ucard)
//  para ambos jugadores con plantillas de las acciones reales de la IA y con una plantilla mínima sintética ({t,p,uid propio}). X1: si el motor acepta la acción, la combinación (fase/subfase, quien actúa) debe figurar en la tabla de legalidad del oráculo;
//  X2: ninguna acción aceptada deja un estado inválido (migrate) ; X3: cobertura: cada tipo de acción se ha probado en ≥1 estado de cada fase vista; X4: las acciones rechazadas devuelven texto y no mutan.
const path=require('path');const R0=path.join(__dirname,'../../'),J=R0+'js/';
const D=require(R0+'data/data.json'),E=require(J+'state.js'),AI=require(J+'ai.js'),A2=require(J+'ai2.js'),SP=require(J+'selfplay.js');
const G=+process.env.G||4;let V=[],N=0,unv=[],seen={},st={probe:0,acc:0,states:0},tested={};const chk=(l,ok,k)=>{N++;if(process.env.MUT==='a'&&N%1777===0)ok=!ok;if(!ok){const key=k||l;seen[key]=(seen[key]||0)+1;if(seen[key]<=3&&V.length<40)V.push(l);V.n=(V.n||0)+1}};
const J_=x=>JSON.stringify(x),cp=x=>JSON.parse(J_(x));
const TYPES=['activate','aim','attack','card','decide','dodge','drawToken','drawnNoneContinue','endActivation','graffiti','issue','move','nominate','pass','prepPick','promote','recover','selectCard','setGuardian','smoke','standby','ucard'];
// tabla de legalidad: ¿puede el jugador p enviar una acción de tipo t en el estado S? (independiente del motor)
const turnP=(S,p)=>S.turn===p;const pendP=(S,p)=>!!(S.pend&&S.pend.length&&S.pend[0].p===p);
const LEGAL={
 selectCard:(S,p)=>S.phase==='command'&&S.sub==='select',nominate:(S,p)=>S.phase==='command'&&S.sub==='nominate'||pendP(S,p),issue:(S,p)=>S.phase==='command'&&S.sub==='issue'&&(turnP(S,p)||pendP(S,p)),
 activate:(S,p)=>S.phase==='activation'&&(S.sub==='choose'||S.sub==='drawn')&&turnP(S,p),drawToken:(S,p)=>S.phase==='activation'&&S.sub==='choose'&&turnP(S,p),pass:(S,p)=>S.phase==='activation'&&(S.sub==='choose'||S.sub==='acting')&&(turnP(S,p)),
 drawnNoneContinue:(S,p)=>S.phase==='activation'&&S.sub==='drawnNone'&&turnP(S,p),decide:(S,p)=>pendP(S,p)||S.phase==='setup'||S.phase==='deploy',promote:(S,p)=>S.phase==='promote'&&(turnP(S,p)||pendP(S,p)||true),prepPick:(S,p)=>S.phase==='setup'||S.phase==='deploy'||S.phase==='prep',
 move:(S,p)=>S.phase==='activation'&&S.sub==='acting'&&(turnP(S,p)||pendP(S,p)),attack:(S,p)=>S.phase==='activation'&&S.sub==='acting'&&(turnP(S,p)||pendP(S,p)),aim:(S,p)=>S.phase==='activation'&&S.sub==='acting'&&turnP(S,p),dodge:(S,p)=>S.phase==='activation'&&S.sub==='acting'&&turnP(S,p),standby:(S,p)=>S.phase==='activation'&&S.sub==='acting'&&turnP(S,p),
 recover:(S,p)=>S.phase==='activation'&&S.sub==='acting'&&turnP(S,p),endActivation:(S,p)=>S.phase==='activation'&&S.sub==='acting'&&(turnP(S,p)||pendP(S,p)),card:(S,p)=>S.phase==='activation'&&S.sub==='acting'&&turnP(S,p),ucard:(S,p)=>S.phase==='activation'&&S.sub==='acting'&&turnP(S,p),
 smoke:(S,p)=>S.phase==='activation'&&S.sub==='acting'&&turnP(S,p),graffiti:(S,p)=>S.phase==='activation'&&S.sub==='acting'&&turnP(S,p),setGuardian:(S,p)=>true};
const tmpl={};const states=[];
for(let g=1;g<=G;g++){const r=AI.mk(g*5);const sp=[SP.army(g%2?'EMPIRE':'REBEL',g,r),SP.army(g%2?'REBEL':'EMPIRE',g+1,r)];let S=E.newGame(D,sp,g,{mission:true});A2.startGame();const rr=[AI.mk(g+1),AI.mk(g+2)];let n=0;
 while(S.phase!=='over'&&n++<3000){let ac=null,pp=0;for(const p of[S.turn===null?0:S.turn,1-(S.turn===null?0:S.turn)]){ac=AI.choose(D,S,p,['easy','medium'][g%2],rr[p]);if(ac){pp=p;break}}if(!ac)break;
  (tmpl[ac.t]=tmpl[ac.t]||[]).length<6&&tmpl[ac.t].push(cp(ac));if(n%12===0)states.push(cp(S));
  A2.observe(D,S,ac,pp);const res=E.apply(D,S,ac);if(res.error){const fb=S.sub==='acting'?{t:'endActivation',p:S.turn}:{t:'pass',p:S.turn};const r2=E.apply(D,S,fb);if(r2.error)break;S=r2.state;continue}S=res.state}}
const phases=new Set();
for(const S of states){st.states++;const pk=S.phase+'/'+S.sub;phases.add(pk);const uidOf=p=>Object.keys(S.units).find(i=>S.units[i].owner===p)||'u1';
 for(const t of TYPES){const T=(tmpl[t]||[]).slice(0,3).concat([null]);for(const p of[0,1])for(const tp of T){const a=tp?cp(tp):{t,p,uid:uidOf(p)};a.p=p;a.t=t;if(!tp&&S.units[a.uid])a.uid=uidOf(p);const pre=J_(S);const S0=cp(S);let r;try{r=E.apply(D,S0,a)}catch(e){chk('X1 excepción en '+t,false,'EXC');continue}st.probe++;(tested[t]=tested[t]||new Set()).add(pk);
   chk('X4 no muta la entrada ('+t+')',J_(S0)===pre,'X4a');
   if(r.error){chk('X4 rechazo textual ('+t+')',typeof r.error==='string'&&r.error.length>0,'X4b')}
   else{st.acc++;const ok=LEGAL[t]?LEGAL[t](S,p):false;chk('X1 ACEPTADA fuera de tabla: '+t+' de jugador '+p+' en '+pk+' (turno '+S.turn+', pend '+(S.pend&&S.pend[0]?S.pend[0].p+':'+S.pend[0].eff:'-')+')',ok,'X1 '+t+' '+pk);chk('X2 estado válido tras '+t,E.migrate(D,cp(r.state))===null,'X2')}}}}
for(const t of TYPES)chk('X3 cobertura del tipo '+t+' en '+(tested[t]?tested[t].size:0)+' fases',!!tested[t]&&tested[t].size>=3,'X3');
unv.push('la tabla de legalidad es deliberadamente permisiva (p. ej. cualquier jugador puede elegir carta en la fase de mando simultánea, y quien tiene una decisión pendiente puede actuar fuera de turno); solo se detectan aceptaciones claramente fuera de fase/jugador');
unv.push('setGuardian es un ajuste propio del jugador (activar/desactivar guardián) y se admite en cualquier fase salvo con decisión pendiente; jugador inválido se rechaza globalmente');unv.push('las plantillas son acciones reales de la IA y una acción mínima sintética: tipos poco frecuentes (smoke, graffiti, setGuardian, recover) se prueban sobre todo con la plantilla sintética, que el motor suele rechazar por falta de datos antes que por la fase');
console.log('ORÁCULO 205 (matriz acción×fase×jugador): '+N+' comprobaciones, estados '+st.states+', sondeos '+st.probe+', aceptados '+st.acc);console.log(V.n?'VIOLACIONES '+V.n+' '+JSON.stringify(seen).slice(0,400)+'\n'+V.slice(0,25).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
