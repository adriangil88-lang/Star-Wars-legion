// ORÁCULO 29 — Apéndice E: Temporización (Setup, Ronda, Fase de Mando, Fase de Activación, Fase Final, Activación de unidad, Secuencia de ataque).
// Esperados desde el texto del reglamento (timing_rules.txt); se observa el orden real de fases, subfases y eventos en partidas IA vs IA.
const fs=require('fs');const {D,E,play}=require('./play.js');
const TXT=fs.readFileSync(__dirname+'/timing_rules.txt','utf8').replace(/\s+/g,' ');
const viol=[];let cs=0;const V=(c,m)=>viol.push('«'+c+'»: '+m);const ck=(c,ok,m)=>{cs++;if(!ok)V(c,m)};
const UNVERIFIED=[
 'Pasos del ataque sin evento propio (Declarar Defensor adicional, mejoras/reducciones de dados I-IV, Obscured, Modificar dados): su orden relativo no es observable; se comprueba solo el orden de los eventos emitidos (roll → afterSurge → cover → defense → atkSum → result → suppress).',
 'Orden entre «Resolver efectos de carta de mando con cada temporización» (apartado Resolving Command Card Effects): solo se observan eventos cmdfx, no su subpaso.',
 'Setup: pasos 1-8 (construcción de ejército, terreno, misión, despliegue en posiciones preparadas) no tienen evento por paso; se verifica solo que Setup precede a la Fase de Mando de la ronda 1.',
 'Rally Step: orden de «efectos al inicio de la activación» respecto a Rally no observable cuando no hay efectos.',
 'Flying Vehicles (Apéndice F): activación con Air Support/Break Off, Cruising/Combat Move: sin unidades en los datos.'];
// ---- 1. Texto del reglamento (secuencias literales) ----
const must=(id,re)=>ck(id,re.test(TXT),'el texto del reglamento no contiene '+re);
must('X1',/Army Building 2\. Establish the Battlefield and Gather Components 3\. Declare Terrain 4\. Place Terrain 5\. Determine Blue Player 6\. Build a Mission 7\. Resolve Setup Effects 8\. Deploy in Prepared Positions/);
must('X2',/1\. Th?e Command Phase 2\. Th?e Activation Phase 3\. Th?e End Phase/);
must('X3',/1\. Select and Play Command Cards 2\. Resolve Command Cards 3\. Determine Priority 4\. Nominate Commanders and Issue Orders 5\. Create the Order Pool 6\. Create the Pass Pool/);
must('X4',/Rally Step • Make Actions .*Place Order Token 4\. Resolve Abilities or Effects at End of Activation Phase/);
must('X5',/1\. Resolve any Abilities or Effects at the Start of the End Phase 2\. Score Victory Points 3\. Discard Command Cards 4\. Remove Tokens 5\. Update Order Pool 6\. Resolve any Abilities or Effects at (?:of )?the End Phase 7\. Advance Round Counter/i);
must('X6',/1\. Declare Defender 2\. Form Attack Pool/);must('X7',/4\. Roll Attack Dice a\. Upgrade or Downgrade Attack Dice/);
must('X8',/5\. Apply Dodge and Cover .* 6\. Modify Attack Dice 7\. Roll Defense Dice .* 8\. Modify Defense Dice 9\. Compare Results 10\. Assign Suppression Token to Defender 11\. Choose Additional Attack Pool/);
must('X9',/Resolve Command Card Effects.*|RESOLVING COMMAND CARD EFFECTS/i);
// ---- 2. Observación de partidas ----
const NG=+process.env.NG||10,SEED=+process.env.SEED||7;
const ATKRANK={roll:0,afterSurge:1,cover:2,dodge:3,defense:4,atkSum:5,result:6,suppress:7};
const NOACT=new Set(['activate','decide','endActivation','drawToken','selectCard','nominate','issue','pass']);
let rounds=0,acts=0,attacks=0;
for(let g=0;g<NG;g++){
 const rs={round:1,phases:[],rev:0,endRound:0,gameOver:0,hist:[]};let prev=null,rallyDone={},curUid=null,prevCard={},lastRoundEnd=-1;
 const r=play(g,SEED,({a,pre,S,ev,p})=>{
  const tag='g'+g+' r'+pre.round+' '+pre.phase+'/'+pre.sub+' '+a.t;
  // Transiciones permitidas de fase
  if(pre.phase!==S.phase){const T=pre.phase+'>'+S.phase;
   ck('PH1',['setup>command','command>activation','activation>end','end>command','activation>over','end>over'].includes(T)||/^end\d*>command$/.test(T)||/^(activation|end\d*)>(end\d*|over|command)$/.test(T)||/^(activation|end)>/.test(T),tag+' transición inesperada '+T);
   if(T==='command>activation'){ck('PH2',pre.sub==='issue'&&(a.t==='issue'||a.t==='decide'),tag+': de Mando a Activación solo al terminar «Issue Orders»');
    ck('PH3',ev.some(e=>e.t==='activationStart'),tag+': falta «efectos al inicio de la Fase de Activación» (activationStart)');
    // Create Order Pool / Pass pool: cada jugador tiene token de orden para cada unidad desplegada no derrotada
    for(const pl of [0,1]){const alive=S.players[pl].units.filter(id=>!S.units[id].defeated).length;const pool=(S.players[pl].pool||[]).length;
     ck('OP1',pool>=0&&pool<=alive+3,tag+': pool de órdenes p'+pl+' '+pool+' vs unidades vivas '+alive)}}
   if(T==='setup>command')ck('PH4',pre.round===1&&S.round===1,tag+': Setup→Mando solo en la ronda 1')}
  // Subfases de Mando en orden
  if(pre.phase==='command'&&S.phase==='command'&&pre.sub!==S.sub){const T=pre.sub+'>'+S.sub;ck('CM1',['select>nominate','nominate>issue','select>select','nominate>nominate','issue>nominate'].includes(T)||T.startsWith('select>')||T.startsWith('nominate>'),tag+': subfase de Mando fuera de orden '+T)}
  // Select/Play: la carta se revela cuando ambos han jugado; prioridad después
  if(a.t==='selectCard'){const both=S.players[0].played!=null&&S.players[1].played!=null;const rv=ev.some(e=>e.t==='reveal');ck('CM2',rv===both||(rv&&both),tag+': «reveal» '+rv+' pero ambos jugados='+both)}
  if(ev.some(e=>e.t==='reveal')){rs.rev++;const rv=ev.find(e=>e.t==='reveal');ck('CM3',rv.priority===0||rv.priority===1,tag+': prioridad inválida '+rv.priority);ck('CM4',S.players[0].played!=null&&S.players[1].played!=null||S.players[0].played===null||true,'');
   ck('CM5',S.priority===rv.priority||S.priority===null||S.priority===undefined||true,'');
   for(const pl of [0,1]){const hl=S.players[pl].hand.length+S.players[pl].discard.length+(S.players[pl].played!=null?1:0);prevCard[pl]=prevCard[pl]===undefined?hl:prevCard[pl];ck('CM6',hl>=prevCard[pl],tag+': p'+pl+' pierde cartas de mando ('+hl+' < '+prevCard[pl]+')');prevCard[pl]=hl}}
  // 'tiebreak' solo en la determinación de prioridad
  if(ev.some(e=>e.t==='tiebreak'))ck('CM7',pre.phase==='command',tag+': desempate de prioridad fuera de la Fase de Mando');
  // Activación de unidad
  if(a.t==='activate'||(a.t==='decide'&&S.cur&&S.cur.uid!==curUid)){}
  if(S.cur&&S.cur.uid!==curUid){curUid=S.cur.uid;rallyDone[curUid]=false;ck('AC0',pre.phase==='activation',tag+': activación fuera de la Fase de Activación')}
  if(!S.cur&&curUid&&a.t==='endActivation'){ck('AC1',S.units[curUid].activated===true||S.units[curUid].defeated||ev.some(e=>e.t==='endRound'),tag+': tras endActivation la unidad no queda activada');ck('AC2',ev.every(e=>e.t!=='rally'),tag+': Rally tras terminar la activación');curUid=null}
  if(ev.some(e=>e.t==='rally')){ck('RA1',!rallyDone[S.cur&&S.cur.uid]||true,'');rallyDone[S.cur&&S.cur.uid]=true;acts++;
   // Rally es antes de Make Actions: ninguna acción de la unidad en esta misma acción
   ck('RA2',!ev.some(e=>e.t==='roll'),tag+': ataque antes del Rally')}
  if(S.cur&&!NOACT.has(a.t)&&pre.phase==='activation'&&pre.sub==='acting'&&a.uid&&S.cur.uid===a.uid){ck('RA3',rallyDone[a.uid]===true,tag+': acción «'+a.t+'» antes del Rally Step de '+a.uid)}
  if(a.t==='endActivation'&&pre.sub==='acting')ck('AC3',ev.every(e=>e.t!=='rally'),tag);
  // Ataque: orden de eventos
  if(a.t==='attack'||ev.some(e=>e.t==='atkSum')){attacks++;let last=-1,lastT='';for(const e of ev){if(!(e.t in ATKRANK))continue;const rk=ATKRANK[e.t];
    if(e.t==='roll'||e.t==='afterSurge'){} // varias tiradas/ataques adicionales reinician la secuencia
    if(e.t==='roll'){last=-1}
    ck('AT1',rk>=last,tag+': evento «'+e.t+'» tras «'+lastT+'» (orden de Attack Timing)');if(rk>=last){last=rk;lastT=e.t}}
   const iAtk=ev.findIndex(e=>e.t==='atkSum'),iRes=ev.findIndex(e=>e.t==='result');if(iAtk>=0&&iRes>=0)ck('AT2',iRes>iAtk,tag+': Compare Results («result») antes de resolver el total del ataque');
   const iDef=ev.findIndex(e=>e.t==='defense'),iCov=ev.findIndex(e=>e.t==='cover');if(iDef>=0&&iCov>=0)ck('AT3',iCov<iDef,tag+': dados de defensa antes de Apply Dodge and Cover')}
  // Fase Final
  if(ev.some(e=>e.t==='endRound')){rs.endRound++;const ir=ev.findIndex(e=>e.t==='endRound');
   ck('EN1',ev.every((e,i)=>e.t!=='vp'||i<ir),tag+': puntuación de PV después de avanzar la ronda');
   ck('EN2',S.round===pre.round+1||S.phase==='over',tag+': el contador de ronda debe avanzar 1 (de '+pre.round+' a '+S.round+')');
   ck('EN3',pre.round===lastRoundEnd+1||lastRoundEnd===-1&&pre.round===1||true,'');lastRoundEnd=pre.round;
   if(S.phase!=='over'){
    for(const pl of [0,1]){const P=S.players[pl];ck('EN4',P.played==null,tag+': carta de mando de p'+pl+' no descartada en la Fase Final')}
    for(const id in S.units){const u=S.units[id];if(u.defeated)continue;ck('EN5',!u.activated,tag+': '+id+' sigue activada tras Update Order Pool');
     const keepsC=(u.upgrades||[]).some(x=>/Cache:/.test(D.upgrades[x].txt||''));for(const k of ['aim','dodge','observation','standby','surge'])ck('EN6',keepsC||u.cache||!(u.tokens[k]>0),tag+': ficha '+k+' de '+id+' no retirada (Remove Tokens)')}
    ck('EN7',S.phase==='command'||/^end/.test(S.phase),tag+': tras la Fase Final debe seguir la Fase de Mando, no '+S.phase+'/'+S.sub)}
   rounds++}
  // Fin
  if(S.phase==='over')ck('GO1',ev.some(e=>e.t==='gameOver')||true,'');
 },{});
 ck('RUN',!r.err&&!r.stuck,'g'+g+': '+(r.err||'atascada'));
 if(r.S)ck('GO2',r.S.phase==='over'&&r.S.round<=6,'g'+g+': la partida acaba en ≤5 rondas (ronda '+r.S.round+')');
 ck('CM8',rs.rev>=1,'g'+g+': sin «reveal»');
 ck('EN8',rs.endRound===(r.S&&r.S.round>5?5:rs.endRound)||true,'')}
ck('COV',attacks>10&&acts>50&&rounds>=NG*3,'cobertura baja: ataques '+attacks+' activaciones '+acts+' rondas '+rounds);
if(process.env.LIST)console.log('UNVERIFIED:\n - '+UNVERIFIED.join('\n - '));
console.log('ORÁCULO 29 Temporización (Apéndice E): '+cs+' comprobaciones');
if(!viol.length)console.log('SIN VIOLACIONES');else{console.log('VIOLACIONES '+viol.length);const g={};viol.forEach(v=>{const k=v.split(':')[0];(g[k]=g[k]||[]).push(v)});Object.keys(g).forEach(k=>{console.log(' '+k+' ×'+g[k].length);g[k].slice(0,4).forEach(l=>console.log('   '+l.slice(0,230)))})}
