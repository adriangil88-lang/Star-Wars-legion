// ORÁCULO 34 — Robustez del motor: pureza de apply, determinismo con semilla y fuzzing de acciones ilegales.
// Propiedades (no dependen de reglas concretas): (P) apply no modifica el estado de entrada; (D) misma semilla ⇒ misma partida;
// (E) una acción rechazada no tiene estado nuevo y el estado de entrada queda intacto; (X) ninguna acción, por absurda que sea, lanza excepción;
// (A) una acción aceptada no deja el estado con NaN/fichas negativas/miniaturas fuera de rango; (L) acciones claramente ilegales (jugador inválido, unidad inexistente,
// jugador que no es el activo, fase equivocada, coordenadas NaN) se rechazan. Las expectativas de legalidad se derivan del reglamento (turno alterno p.23, Fase de Activación).
const fs=require('fs'),path=require('path');
const ROOT=path.resolve(__dirname,'../..');
const D=require(ROOT+'/data/data.json'),E=require(ROOT+'/js/state.js'),AI=require(ROOT+'/js/ai.js'),B=require(ROOT+'/js/builder.js');
const viol=[];let cs=0;const V=(c,m)=>{if(viol.filter(x=>x.startsWith('«'+c+'»')).length<6)viol.push('«'+c+'»: '+m)};const ck=(c,ok,m)=>{cs++;if(!ok)V(c,m)};
const UNVERIFIED=['Legalidad fina de cada acción (ya cubierta por los oráculos 2-32); aquí solo se exige que lo claramente absurdo se rechace y que nada lance excepciones.',
 'Rendimiento del fuzzing: se muestrean pasos (1 de cada STEP) para mantener el tiempo bajo; no se prueban todas las acciones posibles.',
 'Acciones con p válido pero fuera de turno durante decisiones pendientes (pend) de efectos de carta: no se exige rechazo (decisiones de ambos jugadores pueden ser válidas).'];
const NG=+process.env.NG||6,SEED=+process.env.SEED||11,STEP=+process.env.STEP||7;
const facs=['Empire','Rebel','Republic','Separatist'];
const mkGame=(g,seed)=>{const r=AI.mk(seed*100003+g*977);const fa=facs[g%4],fb=facs[(g+1+((g>>2)%3))%4];
 const mk=f=>{const a=B.gen(D,f,'standard',0,r);return {faction:f,traitRec:null,bf:null,units:a.units.map(e=>({id:e.id,upgrades:(e.upgrades||[]).slice()})),hand:AI.buildHand(D,f,r,a.units.map(e=>e.id)),pcards:[],assets:[]}};
 return {S:E.newGame(D,[mk(fa),mk(fb)],seed*1000+g,{mission:true,secondary:true}),rr:[AI.mk(g*31+1),AI.mk(g*31+2)]}};
const A2=require(ROOT+'/js/ai2.js');try{A2.importBrain(JSON.parse(fs.readFileSync(ROOT+'/data/ai_brain.json','utf8')))}catch(e){}
const h=s=>{let x=0;for(let i=0;i<s.length;i++)x=(Math.imul(x,31)+s.charCodeAt(i))|0;return x};
function run(g,seed,fz){const {S:S0,rr}=mkGame(g,seed);let S=S0;A2.startGame();const log=[];let n=0;
 while(S.phase!=='over'&&n++<2500){let a=null,pp=0;const t=S.turn===null?0:S.turn;for(const p of[t,1-t]){a=AI.choose(D,S,p,'easy',rr[p]);if(a){pp=p;break}}
  if(!a)break;A2.observe(D,S,a,pp);
  const js=JSON.stringify(S);let res;
  try{res=E.apply(D,S,a)}catch(e){V('X','excepción en acción de la IA '+JSON.stringify(a).slice(0,100)+': '+e.message);break}
  ck('P',JSON.stringify(S)===js,'g'+g+' paso '+n+': apply modificó el estado de entrada ('+a.t+')');
  if(res.error){V('A','g'+g+' la IA eligió una acción rechazada: '+res.error);break}
  log.push(h(JSON.stringify(a)+JSON.stringify(res.events||[])));
  if(fz&&n%STEP===0)fuzz(S,a,g,n);
  S=res.state}
 return {S,log,n}}
function fuzz(S,a,g,n){const js=JSON.stringify(S);const tag='g'+g+' paso '+n+' ('+S.phase+'/'+S.sub+')';
 const ids=Object.keys(S.units);const rid=ids[(n*7)%ids.length];const cur=S.turn===null?0:S.turn;
 const T=['move','attack','aim','dodge','standby','recover','endActivation','activate','pass','drawToken','selectCard','nominate','issue','card','ucard','decide','promote','smoke','graffiti','bogus',undefined,'__proto__'];
 const BAD=[null,undefined,NaN,Infinity,-1,2,99,'x',{},[]];
 const muts=[];
 muts.push(['jugador inválido',Object.assign({},a,{p:BAD[n%BAD.length]===undefined?7:(BAD[n%BAD.length])}),true]);
 muts.push(['unidad inexistente',Object.assign({},a,{uid:'zzz_no_existe'}),a.uid!==undefined&&!['decide','selectCard'].includes(a.t)]);
 muts.push(['tipo absurdo',{t:T[n%T.length],p:cur,uid:rid},false]);
 muts.push(['sin tipo',{p:cur},true]);
 muts.push(['null',null,true]);
 if(a.t==='move'&&!a.pivot)muts.push(['coordenadas NaN',Object.assign({},a,{pos:[{x:NaN,y:NaN,ang:NaN}]}),true],['coordenadas Infinity',Object.assign({},a,{pos:[{x:Infinity,y:-Infinity,ang:0}]}),true],['sin posiciones',Object.assign({},a,{pos:[]}),true],['pos no array',Object.assign({},a,{pos:'x'}),true]);
 if(a.t==='attack')muts.push(['objetivo inexistente',Object.assign({},a,{target:'zzz'}),true],['sin objetivo',Object.assign({},a,{target:undefined}),true],['choices basura',Object.assign({},a,{choices:[{mini:99,weapon:99}]}),false]);
 if(S.phase==='activation'&&S.cur)muts.push(['otro jugador activo',{t:'aim',p:1-S.cur.uid.length*0-(S.units[S.cur.uid]?S.units[S.cur.uid].owner:0),uid:S.cur.uid},true]);
 for(const [nm,b,must] of muts){let r,threw=null;try{r=E.apply(D,S,b)}catch(e){threw=e}
  ck('X',!threw,tag+' «'+nm+'» lanza excepción: '+(threw&&threw.message)+' acción '+JSON.stringify(b).slice(0,80));
  ck('E',JSON.stringify(S)===js,tag+' «'+nm+'» modificó el estado de entrada');
  if(threw)continue;
  if(must)ck('L',r&&r.error,tag+' «'+nm+'» debería rechazarse y se aceptó ('+JSON.stringify(b).slice(0,80)+')');
  if(r&&!r.error&&r.state){const st=r.state;let bad=null;for(const id in st.units){const u=st.units[id];for(const k in u.tokens||{})if(!Number.isInteger(u.tokens[k])||u.tokens[k]<0)bad=id+' '+k+'='+u.tokens[k];for(const m of u.minis||[])if(m.x!=null&&(!isFinite(m.x)||!isFinite(m.y)))bad=id+' posición no finita'}
   ck('A',!bad,tag+' «'+nm+'» aceptada deja el estado inválido: '+bad)}}}
// D: determinismo (la misma semilla repite la partida exacta) y P/E/X/A/L en partidas con fuzz
let tot=0;for(let g=0;g<NG;g++){const r1=run(g,SEED,true);const r2=run(g,SEED,false);tot+=r1.n;
 ck('D',r1.log.length===r2.log.length&&r1.log.every((x,i)=>x===r2.log[i]),'g'+g+': dos partidas con la misma semilla difieren (pasos '+r1.log.length+' vs '+r2.log.length+')');
 ck('D2',JSON.stringify(r1.S)===JSON.stringify(r2.S),'g'+g+': estado final distinto con la misma semilla')}
console.log('ORÁCULO 34 Robustez: pureza, determinismo y fuzzing de acciones ('+NG+' partidas, '+tot+' pasos): '+cs+' comprobaciones');
if(process.env.LIST)console.log('UNVERIFIED:\n - '+UNVERIFIED.join('\n - '));
if(!viol.length)console.log('SIN VIOLACIONES');else{console.log('VIOLACIONES '+viol.length);viol.forEach(v=>console.log(' '+v))}
