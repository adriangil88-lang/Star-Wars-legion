// ORÁCULO 274: base del «deshacer» y de la repetición (play.js guarda JSON.stringify(S) antes de cada acción y lo restaura): el estado debe sobrevivir a JSON y el azar debe detectarse bien
// U1 JSON ida y vuelta del estado en cada paso es idéntico (sin undefined/NaN/Infinity/Map/Set que se pierdan) · U2 aplicar la misma acción al estado restaurado por JSON da el mismo estado y los mismos eventos que al original (el deshacer no cambia el futuro) · U3 si usedChance(S,R) es falso: el RNG no cambió y no hay eventos de dados (deshacer es inocuo)
// U4 si el RNG cambió → usedChance es verdadero (no se puede deshacer algo que consumió azar) · U5 la reserva de órdenes (players[].pool) NO pierde fichas sin azar (robar una ficha al azar revela información: deshacer permitiría robarla otra vez); que gane fichas (issue/decide) es una elección del jugador y no revela nada · U6 la mano (hand) nunca crece (no hay robos ocultos de cartas de mando) y nunca revela cartas del rival
// U7 acciones del rival (turno de la IA) nunca se pueden deshacer: la repetición del turno del rival (REC) arranca de la base JSON y reaplicando las acciones grabadas se llega al mismo estado final (determinismo de la repetición)
const path=require('path');const R0=path.join(__dirname,'../../'),J=R0+'js/';
const D=require(R0+'data/data.json'),E=require(J+'state.js'),AI=require(J+'ai.js'),A2=require(J+'ai2.js'),SP=require(J+'selfplay.js');
let N=0,V=[],unv=[];const chk=(l,ok)=>{N++;if(process.env.MUT==='a'&&N%401===0)ok=!ok;if(!ok)V.push(l)};
const js=JSON.stringify,rt=x=>JSON.parse(JSON.stringify(x));const G=+process.env.G||3;let nAct=0,nChance=0,nPoolChg=0,nRep=0,maxSnap=0;
for(let g=1;g<=G;g++){const r=AI.mk(g*37+4);const f=g%2?['EMPIRE','REBEL']:['REBEL','EMPIRE'];const sp=[SP.army(f[0],g+1000,r),SP.army(f[1],g+1100,r)];let S=E.newGame(D,sp,g+130,{mission:true});A2.startGame();const rr=[AI.mk(g+31),AI.mk(g+32)];let n=0;
 const base=js(S);const acts=[];
 while(S.phase!=='over'&&n++<3500){let ac=null,pp=0;const tp=S.turn===null?0:S.turn;for(const p of[tp,1-tp]){const a=AI.choose(D,S,p,'medium',rr[p]);if(a){ac=a;pp=p;break}}if(!ac)break;A2.observe(D,S,ac,pp);
  const s0=js(S);maxSnap=Math.max(maxSnap,s0.length);chk('U1 g'+g+' a'+n+' estado no sobrevive a JSON',js(rt(S))===s0);
  const R=E.apply(D,S,ac);if(R.error)break;nAct++;const R2=E.apply(D,rt(S),ac);
  chk('U2 g'+g+' a'+n+' ('+ac.t+') estado distinto desde copia JSON',!R2.error&&js(R.state)===js(R2.state));chk('U2b eventos distintos',!R2.error&&js(R.events)===js(R2.events));
  const ch=E.usedChance(S,R);if(ch)nChance++;
  if(!ch){chk('U3 sin azar pero rng cambió',R.state.rng===S.rng);chk('U3b sin azar pero eventos de dados '+ac.t,!(R.events||[]).some(e=>e&&(e.dice||e.t==='roll'||e.t==='defense'||e.t==='atkAsk')))}
  if(R.state.rng!==S.rng)chk('U4 rng cambió y usedChance falso ('+ac.t+')',ch);
  const poolChg=js(S.players.map(p=>p.pool))!==js(R.state.players.map(p=>p.pool));if(poolChg)nPoolChg++;for(let i=0;i<2;i++){const l0=(S.players[i].pool||[]).length,l1=(R.state.players[i].pool||[]).length;if(l1<l0)chk('U5 la reserva de '+i+' perdió fichas sin azar ('+ac.t+') g'+g+' a'+n,ch)}
  for(let i=0;i<2;i++)chk('U6 la mano de '+i+' creció tras '+ac.t,(R.state.players[i].hand||[]).length<=(S.players[i].hand||[]).length);
  acts.push(rt(ac));S=R.state}
 // U7 repetición: base + acciones grabadas → mismo estado final
 let T=JSON.parse(base);let ok=true,bad=-1;for(let k=0;k<acts.length;k++){const R=E.apply(D,T,acts[k]);if(R.error){ok=false;bad=k;break}T=R.state}nRep++;chk('U7 partida '+g+' repetición falla en la acción '+bad+' ('+(acts[bad]&&acts[bad].t)+')',ok);if(ok)chk('U7b partida '+g+' el estado final de la repetición difiere',js(T)===js(S))}
unv.push('acciones vistas '+nAct+', con azar '+nChance+' (no deshacibles), cambios de la reserva '+nPoolChg+'; instantánea máx '+maxSnap+' B ×60 en HIST = '+Math.round(maxSnap*60/1024)+' KB');
unv.push('la decisión de política (bloquear todo el deshacer cuando una acción usa azar, no solo cuando beneficia al rival) es del usuario; aquí solo se comprueba que usedChance detecta todo el azar y que el estado se restaura sin pérdidas');
unv.push('no se ejecuta la interfaz del botón ↶ ni la cola de repetición con ½/normal (DOM/animaciones)');
console.log('ORÁCULO 274 (deshacer y repetición): '+N+' comprobaciones; partidas '+G);console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,30).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
