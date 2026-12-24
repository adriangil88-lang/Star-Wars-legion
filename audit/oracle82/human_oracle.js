// Oráculo 82 (independiente): el JUGADOR HUMANO nunca se queda atascado (soft-lock) ni se le ofrece algo que el motor rechaza.
// Clase distinta: no verifica reglas sino que cada opción que la interfaz (js/play.js) pone en pantalla es aceptada por el motor.
//  H1 decisión pendiente k=choice: opts no vacío y CADA opción es aceptada por {t:'decide',choice} (sin excepción) y avanza (la decisión se consume o cambia)
//  H2 k=units: hay solución (min <= min(max,|cand|)); el subconjunto mínimo y el máximo se aceptan; min-1 (si min>0) y max+1 se rechazan; una unidad fuera de cand se rechaza
//  H3 k=place: o es opcional (skip aceptado) o existe alguna posición aceptada por el motor (se sondea una rejilla del campo); un skip sobre no opcional se rechaza o es una salida válida
//  H4 Fase de mando: cada carta de la mano es aceptada por selectCard (con Commander) salvo la excepción documentada de las cartas que exigen un Commander que no se tiene
//  H5 si le toca al humano y la partida no ha terminado existe alguna acción disponible: o hay pend resoluble, o la IA enumera alguna acción para ese jugador (si no, bloqueo)
//  H6 respuestas de la decisión por el humano no mutan el estado de entrada
const fs=require('fs'),path=require('path');const J=path.join(__dirname,'../../js/');
const D=JSON.parse(fs.readFileSync(J+'../data/data.json'));const E=require(J+'state.js'),AI=require(J+'ai.js'),B=require(J+'builder.js');const A2=require(J+'ai2.js');const Geo=require(J+'geometry.js');try{A2.importBrain(JSON.parse(fs.readFileSync(J+'../data/ai_brain.json','utf8')))}catch(e){}
const V={},SEEN={};const viol=(id,msg)=>{(V[id]=V[id]||{n:0,ej:[]}).n++;const k=id+'|'+msg.replace(/\d+/g,'#').replace(/«[^»]*»/g,'«»').slice(0,70);if((SEEN[k]=(SEEN[k]||0)+1)>3)return;V[id].ej.push(msg.slice(0,260))};
const FACS=['Empire','Rebel','Republic','Separatist'];const js=x=>JSON.stringify(x);
const army=(f,r)=>{const a=B.gen(D,f,'standard',0,r);const units=a.units.map(e=>({id:e.id,upgrades:(e.upgrades||[]).slice()}));return {faction:f,traitRec:null,bf:null,units,hand:AI.buildHand(D,f,r,units.map(e=>e.id)),pcards:[],assets:[]}};
const NG=+process.env.GAMES||4;const LV=['easy','medium','hard'];
function newG(seed,g){const r=AI.mk(seed*7919);return E.newGame(D,[army(FACS[g%4],r),army(FACS[(g+1)%4],r)],seed*1000+9,{mission:true,secondary:true})}
const nextAct=(S,rr,lv)=>{for(const p of [S.turn===null?0:S.turn,1-(S.turn===null?0:S.turn)]){const a=AI.choose(D,S,p,lv,rr[p]);if(a)return a}return null};
const kinds={},effs={};let nPend=0,nOpt=0,nHand=0,nUnits=0,nPlace=0,nTurns=0;const NOTE={};
function tryDecide(S,a,tag){const before=js(S);let r;try{r=E.apply(D,S,a)}catch(e){viol('H1','excepción en '+tag+': '+e.message.slice(0,60));return null}if(js(S)!==before)viol('H6','apply mutó la entrada en '+tag);return r}
function checkPend(S){const pd=S.pend[0];nPend++;const tag='decisión «'+pd.eff+'» ('+pd.k+')';kinds[pd.k]=(kinds[pd.k]||0)+1;effs[pd.eff]=(effs[pd.eff]||0)+1;const sig=js(pd);
 if(pd.k==='choice'){if(!Array.isArray(pd.opts)||!pd.opts.length){viol('H1',tag+': sin opciones (el humano no puede responder)');return}
  for(const o of pd.opts){nOpt++;const r=tryDecide(S,{t:'decide',p:pd.p,choice:o},tag+' opción «'+o+'»');if(!r)continue;if(r.error){viol('H1',tag+': la opción ofrecida «'+String(o).slice(0,30)+'» es rechazada: '+r.error);continue}
   const pd2=r.state.pend&&r.state.pend[0];if(pd2&&js(pd2)===sig&&r.state.pendSeq===S.pendSeq)viol('H1',tag+': la opción «'+String(o).slice(0,30)+'» no avanza (misma decisión)')}
  const bad=tryDecide(S,{t:'decide',p:pd.p,choice:'__no_existe__'},tag);if(bad&&!bad.error&&pd.eff!=='atkAsk')viol('H1',tag+': acepta una opción inexistente')}
 else if(pd.k==='units'){nUnits++;const c=pd.cand||[];const mx=Math.min(pd.max,c.length);if(pd.min>mx){viol('H2',tag+': imposible (min '+pd.min+' > disponibles '+mx+')');return}
  const okA=(u,t)=>{const r=tryDecide(S,{t:'decide',p:pd.p,uids:u},tag+' '+t);if(r&&r.error)viol('H2',tag+': '+t+' ['+u.length+' unidades] rechazado: '+r.error)};
  okA(c.slice(0,pd.min),'subconjunto mínimo');okA(c.slice(0,mx),'subconjunto máximo');
  if(pd.min>0){const r=tryDecide(S,{t:'decide',p:pd.p,uids:c.slice(0,pd.min-1)},tag);if(r&&!r.error)viol('H2',tag+': acepta menos del mínimo')}
  if(c.length>pd.max){const r=tryDecide(S,{t:'decide',p:pd.p,uids:c.slice(0,pd.max+1)},tag);if(r&&!r.error)viol('H2',tag+': acepta más del máximo')}
  const out=Object.keys(S.units).find(id=>!c.includes(id));if(out&&pd.max>0){const r=tryDecide(S,{t:'decide',p:pd.p,uids:[out].concat(c.slice(0,Math.max(0,pd.min-1)))},tag);if(r&&!r.error)viol('H2',tag+': acepta una unidad fuera de los candidatos')}}
 else if(pd.k==='place'){nPlace++;if(pd.optional){const r=tryDecide(S,{t:'decide',p:pd.p,skip:true},tag+' omitir');if(r&&r.error)viol('H3',tag+': es opcional pero «omitir» se rechaza: '+r.error);return}
  const [FW,FH]=Geo.FIELD[S.format];let ok=false,tried=0;
  for(let y=0.5;y<FH&&!ok;y+=1)for(let x=0.5;x<FW&&!ok;x+=1){tried++;const r=tryDecide(S,{t:'decide',p:pd.p,x,y,ang:0},tag);if(r&&!r.error)ok=true}
  if(!ok){const r=tryDecide(S,{t:'decide',p:pd.p,skip:true},tag+' omitir');if(r&&!r.error){NOTE[tag]=(NOTE[tag]||0)+1}else viol('H3',tag+': no opcional y ninguna de '+tried+' posiciones sondeadas (rejilla de 1" desde 0,5) es válida (posible atasco)')}}
 else viol('H1',tag+': tipo de decisión desconocido «'+pd.k+'»')}
// FORCE=1: cada carta de mando (254) se juega forzada por el jugador 0 durante las primeras rondas y se prueban sus decisiones como las probaría el humano
if(process.env.FORCE){const lo=+(process.env.FROM||0),hi=+(process.env.TO||D.commands.length);let played=0;
 for(let ci=lo;ci<hi;ci++){const c=D.commands[ci];if(!c||c.retired)continue;const seed=6000+ci;let S;try{const r=AI.mk(seed*7919);const a0=army(FACS[ci%4],r),a1=army(FACS[(ci+1)%4],r);let h=a0.hand.filter(x=>x!==ci);if(h.length>=7)h.splice(h.findIndex(x=>D.commands[x].name!=='Standing Orders'),1);a0.hand=h.concat([ci]);S=E.newGame(D,[a0,a1],seed*1000+9,{mission:true,secondary:true})}catch(e){continue}
  const rr=[AI.mk(seed+1),AI.mk(seed+2)];let n=0,forced=false;
  while(S.phase!=='over'&&n<420&&S.round<=2){if(S.pend&&S.pend.length)checkPend(S);
   if(!forced&&S.phase==='command'&&S.sub==='select'&&S.players[0].played===null&&S.players[0].hand.includes(ci)){const R=E.apply(D,S,{t:'selectCard',p:0,card:ci,force:true});forced=true;if(!R.error)S=R.state}
   const a=nextAct(S,rr,'easy');if(!a)break;const res=E.apply(D,S,a);if(res.error)break;S=res.state;n++}
  played++}
 console.log('FORCE: '+played+' cartas jugadas forzadas; '+nPend+' decisiones, '+nOpt+' opciones, '+Object.keys(effs).length+' tipos de decisión');}
else for(let g=0;g<NG;g++){const seed=5300+g;let S=newG(seed,g);const lv=LV[g%3];const rr=[AI.mk(seed+1),AI.mk(seed+2)];let n=0;
 while(S.phase!=='over'&&n<3000){
  if(S.pend&&S.pend.length)checkPend(S);
  else if(S.phase==='command'&&S.sub==='select'){for(const p of [0,1]){const P=S.players[p];if(P.played!==null)continue;for(const c of P.hand){nHand++;const r=tryDecide(S,{t:'selectCard',p,card:c},'carta «'+D.commands[c].name+'»');if(r&&r.error&&!/Commander|nominar/.test(r.error))viol('H4','la carta de la mano «'+D.commands[c].name+'» es rechazada en selectCard: '+r.error)}}}
  const a=nextAct(S,rr,lv);if(!a){viol('H5','nadie puede actuar y la partida no ha terminado (fase '+S.phase+'/'+S.sub+', paso '+n+')');break}
  const res=E.apply(D,S,a);if(res.error){viol('H5','acción de la IA rechazada '+a.t+': '+res.error);break}S=res.state;n++;nTurns++}
 if(S.phase!=='over'&&n>=3000)viol('H5','partida '+seed+' sin terminar en 3000 pasos')}
console.log('ORÁCULO 82 (jugador humano sin bloqueos): '+NG+' partidas, '+nTurns+' pasos, '+nPend+' decisiones ('+Object.entries(kinds).map(e=>e.join(':')).join(' ')+'), '+nOpt+' opciones probadas, '+nHand+' cartas de mano, '+Object.keys(effs).length+' tipos de decisión');
const ks=Object.keys(V);if(!ks.length)console.log('SIN VIOLACIONES');else for(const k of ks.sort()){console.log('VIOLACIONES '+k+' '+V[k].n);V[k].ej.forEach(e=>console.log('   '+e))}
const srcEffs=new Set();for(const f of fs.readdirSync(J).filter(f=>/\.js$/.test(f)&&!/test|play|view3d|gallery|hud|ux|uiplus|eventui|toursui|specops3d|board|train/.test(f))){const t=fs.readFileSync(J+f,'utf8');for(const m of t.matchAll(/eff:'([A-Za-z0-9_]+)'/g))srcEffs.add(m[1]);for(const m of t.matchAll(/push(?:Place|Choice|Units)?\(S,p?,?\s*'([A-Za-z0-9_]+)'/g))srcEffs.add(m[1])}
const unseen=[...srcEffs].filter(e=>!effs[e]);
console.log('UNVERIFIED: 4');if(process.env.LIST){console.log('  - '+unseen.length+' de '+srcEffs.size+' tipos de decisión (eff) citados en el código no aparecieron en estas partidas: '+unseen.slice(0,80).join(', '));console.log('  - decisiones place sin posición válida donde solo es válido omitir: '+Object.keys(NOTE).join('; '));console.log('  - la rejilla de posiciones (paso 1") solo sondea; una posición válida más fina podría existir');console.log('  - no se ejecuta la interfaz real (DOM/canvas): solo que cada acción que ofrecería es aceptada; tipos de decisión vistos: '+Object.keys(effs).sort().join(', '))}
