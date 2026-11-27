// Efectos en partida de Tours of Duty: Story Arc (Theater of War), Rasgos, Condecoraciones con timing, Activos Estratégicos y cartas Paragon.
// Se engancha a state.js (hooks TFX.*) y registra sus decisiones opcionales en CardFx.effects (popups «en el momento»).
(function(root){
const Attack=(typeof require!=='undefined')?require('./attack.js'):root.Attack;
const Geo=(typeof require!=='undefined')?require('./geometry.js'):root.Geo;
const CardFx=(typeof require!=='undefined')?require('./cardfx.js'):root.CardFx;
const Dice=(typeof require!=='undefined')?require('./dice.js'):root.Dice;
const Mission=(typeof require!=='undefined')?require('./mission.js'):root.Mission;
const tf=(u,n)=>Attack.tfx(u,n);
const RG=n=>6*n+0.001;                         // Range n
const rnd=S=>{let t=(S.rng+=0x6D2B79F5);t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}; // mismo RNG determinista del estado
const nameOf=(D,S,id)=>D.units[S.units[id].def].name;
const live=(S,p)=>S.players[p].units.filter(id=>{const u=S.units[id];return u&&!u.defeated&&u.deployed});
const allUnits=S=>Object.keys(S.units).filter(id=>{const u=S.units[id];return u&&!u.defeated&&u.deployed});
function gapU(D,S,a,b,dead){const A=S.units[a],B=S.units[b];let g=Infinity;A.minis.forEach((m,i)=>{if(m.dead&&!dead)return;const sa=Attack.miniShape(D,A,i).shape;B.minis.forEach((n,j)=>{if(n.dead&&!dead)return;g=Math.min(g,Geo.gap(sa,Attack.miniShape(D,B,j).shape))})});return g}
const within=(D,S,a,b,n,dead)=>gapU(D,S,a,b,dead)<=RG(n);
const pipsOf=(D,S)=>{const adj=S.pipAdj||[0,0];return S.players.map((q,i)=>q.played===null?null:Math.max(0,D.commands[q.played].pip-(adj[i]||0)))};
const isVeh=(D,u)=>/Vehicle$/.test((D.units[u.def].type||'').trim());
const ev0=(ev,e)=>ev.push(e);
const fx=(ev,id,up,txt)=>ev.push({t:'upfx',unit:id,up,txt});
const withTrait=(S,p,n)=>S.players[p].units.filter(id=>S.units[id]&&!S.units[id].defeated&&tf(S.units[id],n));
const blackRoll=S=>Dice.ATK.black[Math.min(7,Math.floor(rnd(S)*8))];
const whiteRoll=S=>Dice.DEF.white[Math.min(5,Math.floor(rnd(S)*6))];
const redRoll=S=>Dice.DEF.red[Math.min(5,Math.floor(rnd(S)*6))];
const greenTok=u=>(u.tokens.aim||0)+(u.tokens.dodge||0)+(u.tokens.surge||0);
const addSupp=(D,S,id,n,ev)=>CardFx.addSupp(D,S,id,n,ev);

// ---------- refresco de efectos dinámicos (se llama en cada settle) ----------
function refresh(D,S){
 for(const id in S.units){const u=S.units[id];if(u.kwTmp&&u.kwTmp.length)u.kwTmp=[]}
 for(const id of allUnits(S)){const u=S.units[id];if(!u.tours)continue;
  if(tf(u,'Unity')){const T=u.tours;if(T.c0===undefined)T.c0=T.cour||0;
   const ok=/Clone Trooper/.test(D.units[u.def].type||'')&&allUnits(S).some(o=>o!==id&&S.units[o].owner===u.owner&&/Clone Trooper/.test(D.units[S.units[o].def].type||'')&&within(D,S,id,o,1));
   T.cour=T.c0+(ok?1:0)}
  if(tf(u,'Feared Not Respected'))for(const o of allUnits(S)){if(o===id||S.units[o].owner!==u.owner)continue;if(within(D,S,id,o,1))(S.units[o].kwTmp=S.units[o].kwTmp||[]).push('Indomitable')}}
}

// ---------- settle: Depleted (Wound 1), Embittered, bajas ----------
function settleFx(D,S,ev){
 refresh(D,S);
 for(const id of allUnits(S)){const u=S.units[id];if(u.tours&&u.tours.wound&&!u.deplDone){u.deplDone=true;fx(ev,id,'Depleted','Wound '+u.tours.wound+': sufre '+u.tours.wound+' Herida(s) al entrar en juego');Attack.woundUnit(D,u,u.tours.wound,ev,id,null,'depl')}}
 // Faulty Equipment: inicio de la 1ª Fase de Mando → baraja los tokens de Orden del ejército y roba 2; por cada uno, una unidad aliada de ese Rango gana una ficha Faulty Equipment
 if(S.round===1&&S.phase==='command'&&!S.feDone){S.feDone=true;
  S.players.forEach((P,p)=>{const L=P.units.filter(i=>S.units[i]&&!S.units[i].defeated);if(!L.some(i=>Attack.ukw(D,S.units[i]).includes('Faulty Equipment')))return;
   const bag=L.map(i=>Attack.rankOf?Attack.rankOf(D,S.units[i]):(S.units[i].rank||D.units[S.units[i].def].rank));
   for(let i=bag.length-1;i>0;i--){const j=Math.floor(rnd(S)*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]]}
   bag.slice(0,2).forEach(rk=>{const cand=L.filter(i=>(Attack.rankOf?Attack.rankOf(D,S.units[i]):(S.units[i].rank||D.units[S.units[i].def].rank))===rk&&!S.units[i].faulty);if(!cand.length)return;
    CardFx.push(S,{k:'choice',p,eff:'tfxFaulty',opts:cand.slice(),data:{rank:rk,txt:'Faulty Equipment: token de Orden robado de Rango '+rk+'. Elige una unidad aliada de ese Rango: solo podrá recibir Órdenes de una Carta de Mando.',optl:Object.fromEntries(cand.map(i=>[i,nameOf(D,S,i)]))}})})})}
 // Insecure: en la Fase de Mando, si el Comandante va a emitirse una Orden a sí mismo, tira un dado rojo; con bloqueo no puede
 if(S.phase==='command'&&S.sub==='issue'&&S.turn!=null){const P=S.players[S.turn],c=P&&P.commander!=null?S.units[P.commander]:null;
  if(c&&!c.defeated&&Attack.ukw(D,c).includes('Insecure')&&c.insRound!==S.round){c.insRound=S.round;c.insBlock=redRoll(S)==='block';fx(ev,P.commander,'Insecure','Tirada de dado rojo: '+(c.insBlock?'BLOQUEO. No puede emitirse una Orden a sí misma y debe emitirla a otra unidad si puede':'sin bloqueo. Puede emitirse la Orden'))}}
 for(const id in S.units){const u=S.units[id];if(!u.defeated||u.tfxDefSeen)continue;u.tfxDefSeen=true;
  for(const o of live(S,u.owner)){const V=S.units[o];if(o===id||!tf(V,'Embittered'))continue;if(within(D,S,o,id,3,true)){fx(ev,o,'Embittered','Una unidad aliada a Range 3 fue derrotada: gana 2 fichas de Supresión');addSupp(D,S,o,2,ev)}}}
}

// ---------- prioridad: Behind Schedule, On the Back Foot ----------
function onReveal(D,S,ev){
 const pr=pipsOf(D,S);if(pr[0]===null||pr[1]===null)return;
 for(const p of [0,1])if(pr[p]<pr[1-p])for(const id of withTrait(S,p,'Behind Schedule')){const u=S.units[id];if(!u.deployed)continue;fx(ev,id,'Behind Schedule','Tu carta de Mando tiene menos pips: gana 2 Supresión y 2 Observation');addSupp(D,S,id,2,ev);u.tokens.observation=(u.tokens.observation||0)+2}
 S.tfxObf=S.tfxObf||[false,false];
 for(const p of [0,1]){if(S.tfxObf[p]||S.priority===1-p)continue;if(!S.players[p].units.some(id=>S.units[id]&&!S.units[id].defeated&&tf(S.units[id],'On the Back Foot')))continue;
  CardFx.push(S,{k:'choice',p:1-p,eff:'tfxObf',opts:['take','no'],data:{pl:p,txt:'On the Back Foot (rival): una vez por partida puedes quedarte con la Prioridad esta Ronda. ¿Usarlo?',optl:{take:'Tomar la Prioridad',no:'No'}}})}
}

// ---------- inicio de la Fase de Activación: Flat Footed, Orbital Bombardment, Combat Drop ----------
function actPhase(D,S,ev){
 const pr=pipsOf(D,S);
 if(pr[0]!==null&&pr[1]!==null)for(const p of [0,1])if(pr[1-p]<pr[p])for(const id of withTrait(S,p,'Flat Footed')){if(!S.units[id].deployed)continue;fx(ev,id,'Flat Footed','Tu rival jugó una carta con menos pips: gana 1 Supresión');addSupp(D,S,id,1,ev)}
 for(const p of [0,1]){const P=S.players[p];const as=P.assets||[];
  if(S.round===1&&as.includes('Combat Drop')){const c=live(S,p).concat(P.units.filter(id=>S.units[id]&&!S.units[id].defeated&&!S.units[id].deployed));if(c.length)CardFx.push(S,{k:'units',p,eff:'tfxDrop',cand:c,min:1,max:1,data:{txt:'Combat Drop: elige 1 unidad aliada; gana Infiltrate esta partida'}})}
  if(as.includes('Orbital Bombardment')&&!P.obUsed&&S.mission&&(S.mission.poi||[]).some(q=>!q.destroyed)){
   CardFx.push(S,{k:'choice',p,eff:'tfxOrbital',opts:(S.mission.poi||[]).filter(q=>!q.destroyed).map(q=>'poi:'+q.id).concat(['skip']),data:{txt:'Orbital Bombardment (1 vez por partida): elige 1 POI y tira 5 dados negros; cada unidad a Range 1 gana 1 Supresión por impacto/crítico. ¿Usarlo ahora?',optl:{skip:'No usarlo ahora'}}})}}
}

// ---------- inicio y fin de la activación de una unidad ----------
function actStart(D,S,uid,ev){const u=S.units[uid];if(!u||!u.tours)return;
 if(tf(u,'Legendary'))CardFx.push(S,{k:'choice',p:u.owner,eff:'tfxLegend',opts:['aim','dodge','skip'],data:{uid,txt:'Legendary: al empezar la activación puedes ganar 1 Aim o 1 Dodge. Después quitarás 1 Supresión a otra unidad aliada a Range 2.',optl:{aim:'Ganar 1 Aim',dodge:'Ganar 1 Dodge',skip:'Ninguna'}}});
}
function actEnd(D,S,uid,ev){const u=S.units[uid];if(!u||!u.tours||u.defeated)return;
 if(tf(u,'Greedy')){const poi=S.mission&&Mission.contestingPoi&&Mission.contestingPoi(D,S,uid);
  if(greenTok(u)>0||poi){if(u.tokens.suppression>0)CardFx.push(S,{k:'choice',p:u.owner,eff:'tfxGreedy',opts:['remove','keep'],data:{uid,txt:'Greedy: tienes fichas verdes o Contestas una POI. ¿Quitar hasta 1 Supresión?',optl:{remove:'Quitar 1 Supresión',keep:'Mantener'}}})}
  else{fx(ev,uid,'Greedy','Sin fichas verdes ni POI Contestada: gana 3 fichas de Supresión');addSupp(D,S,uid,3,ev)}}
 if(tf(u,'Brothers in Arms')){const opts=['aim','dodge','surge'].filter(t=>(u.tokens[t]||0)>0);const c=live(S,u.owner).filter(o=>o!==uid&&within(D,S,uid,o,2));if(opts.length&&c.length)CardFx.push(S,{k:'choice',p:u.owner,eff:'tfxBros',opts:opts.concat(['skip']),data:{uid,txt:'Brothers in Arms: puedes quitar 1 de tus fichas y dársela a una unidad aliada a Range 2.',optl:{aim:'Pasar 1 Aim',dodge:'Pasar 1 Dodge',surge:'Pasar 1 Surge',skip:'No'}}})}
}

// ---------- fin de la Fase de Activación / inicio de la Fase Final ----------
function endAct(D,S,ev){
 for(const id of allUnits(S)){const u=S.units[id];
  if(tf(u,'Compromised')&&S.mission&&(S.mission.poi||[]).some(q=>{if(q.destroyed)return false;const c=Mission.contesting(D,S,q);return c[u.owner].includes(id)&&c[1-u.owner].length>0})){fx(ev,id,'Compromised','Contesta una Objetivo Contestado por enemigos: gana 1 Supresión');addSupp(D,S,id,1,ev)}}
 for(const id of allUnits(S)){const u=S.units[id];if(!tf(u,'Conspicuous'))continue;
  const c=allUnits(S).filter(o=>S.units[o].owner!==u.owner&&['Commander','Operative'].includes(S.units[o].rank||D.units[S.units[o].def].rank)&&within(D,S,id,o,2)&&Attack.losUnits(D,S,id,o));
  if(c.length)CardFx.push(S,{k:'choice',p:1-u.owner,eff:'tfxConsp',opts:c.concat(['skip']),data:{uid:id,txt:'Conspicuous: '+D.units[u.def].name+' (rival) está a Range 2 de tus unidades Commander/Operative. Puedes elegir 1 para que haga un Movimiento de Velocidad 2.',optl:{skip:'No'}}})}
}
const losingFaith=(D,S,id)=>{const u=S.units[id];if(!tf(u,'Losing Faith'))return false;return S.players[u.owner].units.some(o=>o!==id&&S.units[o]&&!S.units[o].defeated&&S.units[o].tours&&S.units[o].tours.paragon&&within(D,S,id,o,2))||false};
// Rally: Scrambled (−1 dado, Trooper no Droide) y Weight of Responsibility (+1 dado)
function rallyAdj(D,S,uid,ev){const u=S.units[uid];let a=0;
 if(tf(u,'Scrambled')&&/Trooper$/.test((D.units[u.def].type||'').trim())&&!/Droid/.test(D.units[u.def].type||'')){a-=1;fx(ev,uid,'Scrambled','Rally: tira 1 dado menos')}
 for(const o of live(S,u.owner)){const V=S.units[o];if(o===uid||!tf(V,'Weight of Responsibility')||!(V.order&&V.order.faceup))continue;if(within(D,S,uid,o,1)){a+=1;fx(ev,uid,'Weight of Responsibility','Rally: tira 1 dado adicional');break}}
 return a}

// ---------- tras un ataque: Fighting Retreat, Enemy Down! ----------
function afterAttack(D,S,uid,r,ev){const u=S.units[uid];if(!u||u.defeated)return;
 if(u.tours&&tf(u,'Fighting Retreat')&&r&&r.events&&Attack.isEngaged&&Attack.isEngaged(D,S,u))CardFx.push(S,{k:'choice',p:u.owner,eff:'tfxRetreat',opts:['use','no'],data:{uid,txt:'Fighting Retreat: tras el ataque puedes tirar 3 dados blancos de defensa; sufres 1 Herida por cada bloqueo o surge. Después podrás hacer Withdraw aunque hayas atacado.',optl:{use:'Tirar 3 dados',no:'No'}}});
 if(u.edRound===S.round&&r&&r.events)for(const e of r.events){if(e.t==='defeated'&&S.units[e.unit]&&S.units[e.unit].owner!==u.owner){u.xpBonus=(u.xpBonus||0)+2;fx(ev,uid,'Enemy Down!','Derrota a una unidad enemiga: gana 2 Experience (se anota para la fase Post-Batalla)')}}
}

// ---------- órdenes emitidas: Weight of Responsibility, Unsure, cartas Paragon ----------
function onIssue(D,S,p,card,uids,ev){
 const P=S.players[p];const cmd=P.commander!=null?S.units[P.commander]:null;
 if(cmd&&tf(cmd,'Weight of Responsibility')&&!uids.includes(P.commander)){for(const id of uids){fx(ev,id,'Weight of Responsibility','Recibe una Orden de una carta sin que el Comandante se la emita a sí mismo: gana 1 Supresión');addSupp(D,S,id,1,ev)}}
 if(cmd&&tf(cmd,'Unsure')){P.unsure=P.unsure||{};if(P.unsure.round!==S.round){P.unsure={round:S.round,block:redRoll(S)==='block'};fx(ev,P.commander,'Unsure',P.unsure.block?'Tirada de dado rojo: BLOQUEO. Las unidades aliadas que reciban una Orden de carta ganan 1 Supresión':'Tirada de dado rojo: sin efecto')}
  if(P.unsure.block)for(const id of uids){fx(ev,id,'Unsure','Recibe una Orden con carta: gana 1 Supresión');addSupp(D,S,id,1,ev)}}
 const nm=card&&card.name;
 if(nm==='Enemy Down!')for(const id of uids){S.units[id].tokens.aim=(S.units[id].tokens.aim||0)+2;S.units[id].edRound=S.round;fx(ev,id,nm,'gana 2 Aim; si derrota a una unidad enemiga esta Ronda gana 2 Experience')}
 if(nm==='Objective Complete!')for(const id of uids){S.units[id].ocRound=S.round;CardFx.push(S,{k:'choice',p:p,eff:'tfxToken',opts:['aim','dodge','surge'],data:{uid:id,txt:'Objective Complete!: '+D.units[S.units[id].def].name+' gana 1 Aim, 1 Dodge o 1 Surge.',optl:{aim:'Aim',dodge:'Dodge',surge:'Surge'}}})}
 if(nm==='Standing Orders (Paragon)')for(const id of uids)CardFx.push(S,{k:'choice',p:p,eff:'tfxSO',opts:['move','aim','dodge','skip'],data:{uid:id,txt:'Standing Orders (Paragon): tu Paragon puede hacer un Movimiento de Velocidad 1 o ganar 1 Aim o 1 Dodge.',optl:{move:'Movimiento Vel. 1',aim:'1 Aim',dodge:'1 Dodge',skip:'Nada'}}});
}
// The Best of Us: se revela → el Paragon elige 2 de 5 efectos
const BEST=['aim2','dodge2','relentless','nocourage','heal2'];
const BEST_L={aim2:'2 Aim',dodge2:'2 Dodge',relentless:'Relentless esta Ronda',nocourage:'Coraje «-» esta Ronda',heal2:'Quitar hasta 2 Heridas'};
function bestOfUs(D,S,p,ev){const id=S.players[p].units.find(i=>S.units[i]&&S.units[i].tours&&S.units[i].tours.paragon&&!S.units[i].defeated);if(!id)return;
 CardFx.push(S,{k:'choice',p,eff:'tfxBest',opts:BEST.slice(),data:{uid:id,left:2,txt:'The Best of Us: elige un efecto para tu Paragon (resuelves 2 distintos).',optl:BEST_L}})}
function onCardPlayed(D,S,ev){S.players.forEach((q,p)=>{if(q.played!==null&&D.commands[q.played].name==='The Best of Us')bestOfUs(D,S,p,ev)})}

// ---------- fin de ronda: caducan efectos de la Ronda ----------
function endRound(D,S){for(const id in S.units){const u=S.units[id];if(u.tfxRound){for(const k of u.tfxRound.kw||[])if(u.kwAdd){const i=u.kwAdd.indexOf(k);if(i>=0)u.kwAdd.splice(i,1)}if(u.tfxRound.noCour)u.courDash=u.tfxRound.prevDash;delete u.tfxRound}}}

// ---------- decisiones (CardFx.effects) ----------
const H={
 tfxObf:(D,S,X,pd,ans,ev)=>{if(ans.choice!=='take')return;const opp=pd.p;S.tfxObf[pd.data.pl]=true;S.priority=opp;S.turn=opp;ev.push({t:'cmdfx',card:'On the Back Foot',unit:null,txt:'El rival usa On the Back Foot: toma la Prioridad esta Ronda'})},
 tfxDrop:(D,S,X,pd,ans,ev)=>{const id=ans.uids[0];const u=S.units[id];if(!u)return;(u.kwAdd=u.kwAdd||[]).push('Infiltrate');fx(ev,id,'Combat Drop','gana Infiltrate esta partida')},
 tfxOrbital:(D,S,X,pd,ans,ev)=>{if(ans.choice==='skip')return;const q=(S.mission.poi||[]).find(x=>'poi:'+x.id===ans.choice);if(!q)return;S.players[pd.p].obUsed=true;
  const dice=[];let n=0;for(let i=0;i<5;i++){const f=blackRoll(S);dice.push(f);if(f==='hit'||f==='crit')n++}
  ev.push({t:'cmdfx',card:'Orbital Bombardment',unit:null,txt:'5 dados negros: '+dice.join(', ')+' → '+n+' resultado(s)'});
  if(n>0)for(const id of allUnits(S)){const u=S.units[id];let near=false;u.minis.forEach((m,i)=>{if(!m.dead&&Geo.gap(Attack.miniShape(D,u,i).shape,{t:'c',x:q.x,y:q.y,r:Mission.POI_R})<=6.001)near=true});if(near){fx(ev,id,'Orbital Bombardment','gana '+n+' ficha(s) de Supresión');addSupp(D,S,id,n,ev)}}},
 tfxLegend:(D,S,X,pd,ans,ev)=>{const u=S.units[pd.data.uid];if(!u||u.defeated)return;if(ans.choice!=='skip'){u.tokens[ans.choice]=(u.tokens[ans.choice]||0)+1;fx(ev,pd.data.uid,'Legendary','gana 1 '+ans.choice)}
  const c=live(S,u.owner).filter(o=>o!==pd.data.uid&&S.units[o].tokens.suppression>0&&within(D,S,pd.data.uid,o,2));if(c.length)CardFx.push(S,{k:'units',p:u.owner,eff:'tfxLegend2',cand:c,min:1,max:1,data:{uid:pd.data.uid,txt:'Legendary: elige una unidad aliada a Range 2; pierde 1 Supresión.'}})},
 tfxLegend2:(D,S,X,pd,ans,ev)=>{const id=ans.uids[0];const t=S.units[id];if(!t)return;t.tokens.suppression=Math.max(0,t.tokens.suppression-1);fx(ev,id,'Legendary','pierde 1 Supresión')},
 tfxGreedy:(D,S,X,pd,ans,ev)=>{const u=S.units[pd.data.uid];if(!u||ans.choice!=='remove'||!(u.tokens.suppression>0))return;u.tokens.suppression--;fx(ev,pd.data.uid,'Greedy','quita 1 Supresión')},
 tfxBros:(D,S,X,pd,ans,ev)=>{if(ans.choice==='skip')return;const u=S.units[pd.data.uid];if(!u||!(u.tokens[ans.choice]>0))return;const c=live(S,u.owner).filter(o=>o!==pd.data.uid&&within(D,S,pd.data.uid,o,2));if(!c.length)return;u.tokens[ans.choice]--;CardFx.push(S,{k:'units',p:u.owner,eff:'tfxBros2',cand:c,min:1,max:1,data:{tok:ans.choice,uid:pd.data.uid,txt:'Brothers in Arms: elige la unidad aliada que gana 1 '+ans.choice}})},
 tfxBros2:(D,S,X,pd,ans,ev)=>{const id=ans.uids[0];const t=S.units[id];if(!t)return;t.tokens[pd.data.tok]=(t.tokens[pd.data.tok]||0)+1;fx(ev,id,'Brothers in Arms','gana 1 '+pd.data.tok)},
 tfxConsp:(D,S,X,pd,ans,ev)=>{if(ans.choice==='skip')return;const t=S.units[ans.choice];if(!t||t.defeated)return;fx(ev,ans.choice,'Conspicuous','puede hacer un Movimiento de Velocidad 2');CardFx.push(S,{k:'place',p:t.owner,eff:'cmdMove',uid:ans.choice,r:0,optional:true,c:{},data:{speed:2,card:'Conspicuous'}})},
 tfxRetreat:(D,S,X,pd,ans,ev)=>{if(ans.choice!=='use')return;const u=S.units[pd.data.uid];if(!u||u.defeated)return;const d=[0,1,2].map(()=>whiteRoll(S));const n=d.filter(f=>f!=='blank').length;ev.push({t:'cmdfx',card:'Fighting Retreat',unit:pd.data.uid,txt:'3 dados blancos: '+d.join(', ')+' → '+n+' Herida(s)'});u.retreat=S.round;if(S.cur&&S.cur.uid===pd.data.uid)S.cur.retreatWd=true;if(n>0)Attack.woundUnit(D,u,n,ev,pd.data.uid,null,'fr')},
 tfxFaulty:(D,S,X,pd,ans,ev)=>{const u=S.units[ans.choice];if(!u)return;u.faulty=true;fx(ev,ans.choice,'Faulty Equipment','gana una ficha Faulty Equipment: solo recibe Órdenes de una Carta de Mando')},
 tfxToken:(D,S,X,pd,ans,ev)=>{const u=S.units[pd.data.uid];if(!u)return;u.tokens[ans.choice]=(u.tokens[ans.choice]||0)+1;fx(ev,pd.data.uid,'Objective Complete!','gana 1 '+ans.choice)},
 tfxSO:(D,S,X,pd,ans,ev)=>{const u=S.units[pd.data.uid];if(!u||ans.choice==='skip')return;if(ans.choice==='move'){CardFx.push(S,{k:'place',p:u.owner,eff:'cmdMove',uid:pd.data.uid,r:0,optional:true,c:{},data:{speed:1,card:'Standing Orders (Paragon)'}});return}u.tokens[ans.choice]=(u.tokens[ans.choice]||0)+1;fx(ev,pd.data.uid,'Standing Orders (Paragon)','gana 1 '+ans.choice)},
 tfxBest:(D,S,X,pd,ans,ev)=>{const u=S.units[pd.data.uid];if(!u||u.defeated)return;const c=ans.choice;
  if(c==='aim2'){u.tokens.aim=(u.tokens.aim||0)+2}else if(c==='dodge2'){u.tokens.dodge=(u.tokens.dodge||0)+2}
  else if(c==='relentless'){(u.kwAdd=u.kwAdd||[]).push('Relentless');u.tfxRound=u.tfxRound||{};(u.tfxRound.kw=u.tfxRound.kw||[]).push('Relentless')}
  else if(c==='nocourage'){u.tfxRound=u.tfxRound||{};if(!u.tfxRound.noCour){u.tfxRound.noCour=true;u.tfxRound.prevDash=!!u.courDash;u.courDash=true}}
  else if(c==='heal2'){let n=2;for(const m of u.minis){while(n>0&&m.wounds>0){m.wounds--;n--}}if(u.tokens.wound)u.tokens.wound=Math.max(0,u.tokens.wound-2)}
  fx(ev,pd.data.uid,'The Best of Us',BEST_L[c]);
  if(pd.data.left>1)CardFx.push(S,{k:'choice',p:pd.p,eff:'tfxBest',opts:pd.opts.filter(o=>o!==c),data:Object.assign({},pd.data,{left:pd.data.left-1}),})}
};
if(CardFx&&CardFx.effects)Object.assign(CardFx.effects,H);
const API={refresh,settleFx,onReveal,actPhase,actStart,actEnd,endAct,losingFaith,rallyAdj,afterAttack,onIssue,onCardPlayed,endRound,H,within,gapU};
if(typeof module!=='undefined')module.exports=API;else root.TFX=API;
})(this);
