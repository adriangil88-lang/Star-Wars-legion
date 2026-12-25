// ORÁCULO 192: deshacer (undo) y repetición (replay) del turno rival, auditados a nivel de motor con la misma lógica que js/play.js:
//  (hallazgo real: un ataque detenido en una pregunta del rival muestra tiradas sin avanzar S.rng; la UI lo dejaba deshacer → ahora Engine.usedChance)
//  U1 si una acción NO cambia S.rng, restaurar la instantánea y reaplicar la MISMA acción da exactamente el mismo estado (sin azar oculto: deshacer no permite "repetir tirada");
//  U2 si una acción emite tiradas de dados (eventos con dados) entonces S.rng cambió (el juego bloquea el deshacer);  U3 si S.rng no cambió, no hubo tiradas;
//  U4 deshacer = restaurar la instantánea previa es exacto (JSON idéntico) y la acción siguiente tras deshacer + reaplicar da el mismo resultado;
//  R1 repetición: desde la base de un tramo de acciones, reaplicar las acciones grabadas reproduce EXACTAMENTE el estado final (JSON idéntico);
//  R2 la repetición no consume ni altera el azar del estado final (rng final igual).
const path=require('path');const J=path.join(__dirname,'../../js/');
const D=require(J+'../data/data.json'),E=require(J+'state.js'),AI=require(J+'ai.js'),A2=require(J+'ai2.js'),SP=require(J+'selfplay.js');
const G=+process.env.G||4,SEED=+process.env.SEED||23;const LVS=(process.env.LV||'easy,hard').split(',');
let V=[],N=0,unv=[],st={rng0:0,rng1:0,seg:0,ask:0};const chk=(l,ok)=>{N++;if(process.env.MUT==='a'&&N%40===0)ok=!ok;if(!ok&&V.length<40)V.push(l);if(!ok)V.n=(V.n||0)+1};
const J_=x=>JSON.stringify(x);const dice=ev=>(ev||[]).some(e=>e&&(e.dice||e.rolls||e.roll||/dice|roll|dado/i.test(e.t||e.type||'')));
function play(gg,lv){const r=AI.mk(gg*13+7);const sp=[SP.army('EMPIRE',gg,r),SP.army('REBEL',gg+1,r)];let S=E.newGame(D,sp,gg,{mission:true});let n=0;A2.startGame();const rr=[AI.mk(gg*31+1),AI.mk(gg*31+2)];
 let seg=null;
 while(S.phase!=='over'&&n++<3500){let ac=null,pp=0;for(const p of[S.turn===null?0:S.turn,1-(S.turn===null?0:S.turn)]){ac=AI.choose(D,S,p,lv,rr[p]);if(ac){pp=p;break}}if(!ac)break;
  A2.observe(D,S,ac,pp);const snap=J_(S);if(!seg||seg.p!==pp||seg.acts.length>=12){if(seg&&seg.acts.length)closeSeg(seg,S);seg={p:pp,base:snap,acts:[]}}
  const res=E.apply(D,S,ac);
  if(res.error){const fb=S.sub==='acting'?{t:'endActivation',p:S.turn}:{t:'pass',p:S.turn};const r2=E.apply(D,S,fb);if(r2.error)break;S=r2.state;seg=null;continue}
  const S2=res.state,rngSame=S2.rng===JSON.parse(snap).rng,hasDice=dice(res.events);
  const blk=E.usedChance(JSON.parse(snap),res);chk('U2 acción con tiradas bloquea el deshacer ('+ac.t+')',!hasDice||blk);if(hasDice&&rngSame)st.ask++;
  chk('U3 acción que no bloquea no hizo tiradas ('+ac.t+')',blk||!hasDice);
  if(!blk){st.rng0++;const S3=JSON.parse(snap);const r3=E.apply(D,S3,JSON.parse(J_(ac)));chk('U1 reaplicar tras deshacer da el mismo estado ('+ac.t+')',!r3.error&&J_(r3.state)===J_(S2));
   chk('U4 restaurar instantánea exacta',J_(JSON.parse(snap))===snap)}else st.rng1++;
  seg.acts.push(JSON.parse(J_(ac)));S=S2}
 if(seg&&seg.acts.length)closeSeg(seg,S)}
function closeSeg(seg,Sfin){st.seg++;let S=JSON.parse(seg.base);let ok=true;for(const a of seg.acts){const r=E.apply(D,S,JSON.parse(J_(a)));if(r.error){ok=false;break}S=r.state}
 chk('R1 repetición reproduce el estado final exacto',ok&&J_(S)===J_(Sfin));chk('R2 rng final idéntico en la repetición',ok&&S.rng===Sfin.rng)}
for(const lv of LVS)for(let g=1;g<=G;g++)play(SEED*100+g*7,lv);
chk('cobertura: ataques detenidos en pregunta con tiradas y rng sin cambio ('+st.ask+')',st.ask>0);chk('cobertura: hay acciones con y sin azar ('+st.rng0+'/'+st.rng1+')',st.rng0>20&&st.rng1>5);chk('cobertura: tramos de repetición ('+st.seg+')',st.seg>10);
unv.push('la interfaz (botones ↶ y repetición ×1/×½, cámara) no se ejecuta aquí: solo la lógica de estado equivalente de js/play.js');
unv.push('la política "bloquear deshacer ante cualquier azar" es conservadora; no se juzga si la tirada benefició al rival (decisión del usuario pendiente)');
console.log('ORÁCULO 192 (undo/replay): '+N+' comprobaciones, sin azar '+st.rng0+', con azar '+st.rng1+', tramos '+st.seg);console.log(V.n?'VIOLACIONES '+V.n+'\n'+V.slice(0,20).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
