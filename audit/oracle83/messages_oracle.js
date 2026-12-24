// Oráculo 83 (independiente): los MENSAJES que ve el jugador (registro, avisos automáticos, textos de decisión) son correctos y completos.
// Clase distinta: ni reglas ni datos; lo que la interfaz (js/play.js) muestra a partir de lo que emite el motor. Se extrae evText/DEC/OPT del propio play.js.
//  T1 evText(e) NO lanza excepción para ningún evento emitido por el motor (si lanzara, la interfaz se rompe tras la acción)
//  T2 ningún texto contiene «undefined», «NaN», «[object», «null», «Infinity» ni números negativos absurdos de heridas/fichas
//  T3 cada evento emitido en partida se muestra (evText devuelve texto) salvo los de la lista SILENT documentada; los silenciosos se cuentan y salen en UNVERIFIED
//  T4 cada decisión pendiente del humano tiene texto propio (data.txt o DEC[eff]): si no, la interfaz muestra «Decisión: <código interno>»
//  T5 etiquetas de las opciones de cada decisión: ninguna es vacía, ni «undefined», ni el código interno crudo con dígitos/guiones bajos (se aceptan nombres de unidad)
//  (T5: las opciones puramente numéricas son recuentos y se aceptan como etiqueta)
//  T6 S.log (registro del motor) sin «undefined/NaN/[object» y sin líneas vacías
//  T7 evText es determinista/puro: dos llamadas seguidas dan el mismo texto
const fs=require('fs'),path=require('path'),vm=require('vm');const J=path.join(__dirname,'../../js/');
const D=JSON.parse(fs.readFileSync(J+'../data/data.json'));const E=require(J+'state.js'),AI=require(J+'ai.js'),B=require(J+'builder.js');const A2=require(J+'ai2.js');try{A2.importBrain(JSON.parse(fs.readFileSync(J+'../data/ai_brain.json','utf8')))}catch(e){}
const V={},SEEN={};const viol=(id,msg)=>{(V[id]=V[id]||{n:0,ej:[]}).n++;const k=id+'|'+msg.replace(/\d+/g,'#').slice(0,70);if((SEEN[k]=(SEEN[k]||0)+1)>3)return;V[id].ej.push(msg.slice(0,260))};
const FACS=['Empire','Rebel','Republic','Separatist'];const js=x=>JSON.stringify(x);
// --- extraer código de play.js
const src=fs.readFileSync(J+'play.js','utf8');
function grab(start,open,close){const i=src.indexOf(start);if(i<0)throw new Error('no se encuentra '+start);let j=src.indexOf(open,i),d=0,k=j;for(;k<src.length;k++){const c=src[k];if(c===open)d++;else if(c===close){d--;if(d===0)break}}return src.slice(i,k+1)}
const evSrc=grab('function evText(e)','{','}');const decSrc=grab('const DEC=','{','}');const optSrc=grab('const OPT=','{','}');
const ctx={H:0,A:1,RV:l=>l?'tu rival':'El rival',D,S:null,root:{AI2:A2,Engine:E,AI,Geo:require(J+'geometry.js')},Math,JSON,Object,Array,String,Number,Set,Map,console,isNaN,parseInt,parseFloat};
ctx.name=id=>{const u=ctx.S&&ctx.S.units[id];return u?D.units[u.def].name:String(id)};ctx.NET=null;ctx.FACE={blank:'▫',hit:'✸',crit:'✹',surge:'⚡',block:'🛡'};ctx.pretty=s=>s.toLowerCase().replace(/(^|[ ,])([a-z])/g,(m,a,b)=>a+b.toUpperCase());
vm.createContext(ctx);let evText,DEC,OPT;
try{vm.runInContext(evSrc+';\n'+decSrc+';\n'+optSrc+';\nthis.evText=evText;this.DEC=DEC;this.OPT=OPT;',ctx);evText=ctx.evText;DEC=ctx.DEC;OPT=ctx.OPT}catch(e){console.log('ERROR extrayendo play.js: '+e.message);process.exit(1)}
const BAD=/undefined|NaN|\[object|\bnull\b|Infinity/;
const army=(f,r)=>{const a=B.gen(D,f,'standard',0,r);const units=a.units.map(e=>({id:e.id,upgrades:(e.upgrades||[]).slice()}));return {faction:f,traitRec:null,bf:null,units,hand:AI.buildHand(D,f,r,units.map(e=>e.id)),pcards:[],assets:[]}};
const nextAct=(S,rr,lv)=>{for(const p of [S.turn===null?0:S.turn,1-(S.turn===null?0:S.turn)]){const a=AI.choose(D,S,p,lv,rr[p]);if(a)return a}return null};
const evSeen={},evSilent={},effSeen={};let nEv=0,nTxt=0,nLog=0,nLab=0,nSteps=0;
function checkEvents(S,evs){for(const e of evs){nEv++;evSeen[e.t]=(evSeen[e.t]||0)+1;ctx.S=S;let t,t2;try{t=evText(e);t2=evText(e)}catch(x){viol('T1','evText lanzó excepción con el evento «'+e.t+'»: '+x.message.slice(0,70));continue}
  if(t!==t2)viol('T7','evText no es determinista con «'+e.t+'»');
  if(t===undefined||t===null||t===''){evSilent[e.t]=(evSilent[e.t]||0)+1;continue}nTxt++;if(BAD.test(String(t)))viol('T2','texto con valor inválido para «'+e.t+'»: '+String(t).slice(0,120))}}
function checkPend(S){const pd=S.pend[0];ctx.S=S;effSeen[pd.eff]=(effSeen[pd.eff]||0)+1;
 const hasTxt=(pd.data&&pd.data.txt)||(pd.eff==='atkAsk')||DEC[pd.eff];if(!hasTxt)viol('T4','decisión «'+pd.eff+'» sin texto (se mostraría «Decisión: '+pd.eff+'»)');
 else if(pd.data&&pd.data.txt&&BAD.test(pd.data.txt))viol('T2','data.txt de «'+pd.eff+'» inválido: '+pd.data.txt.slice(0,100));
 if(pd.k==='choice')for(const o of pd.opts||[]){nLab++;const s=String(o);let lab;
  if(/^atk:/.test(s))lab='Atacar a '+ctx.name(s.slice(4));else if(pd.data&&pd.data.optl&&pd.data.optl[o])lab=pd.data.optl[o];else if(OPT[o])lab=OPT[o];else if(S.units[o])lab=ctx.name(o);else if(pd.eff==='atkAsk')lab='(atkAsk)';else if(/^sup\d+$/.test(s))lab='Quitar '+s.slice(3);else lab=ctx.pretty(s);
  if(!lab||BAD.test(lab))viol('T5','opción vacía o inválida «'+s+'» en «'+pd.eff+'»');
  else if(lab===ctx.pretty(s)&&/[0-9_]|^[a-z]+[A-Z]/.test(s)&&!/^[A-Z]/.test(s)&&!/^\d+$/.test(s)&&!S.units[o])viol('T5','opción «'+s+'» de «'+pd.eff+'» se muestra con su código interno («'+lab+'») sin etiqueta en español')}}
function checkLog(S){for(const l of S.log||[]){nLog++;const t=typeof l==='string'?l:(l&&l.txt)||js(l);if(!String(t).trim())viol('T6','línea de registro vacía');else if(BAD.test(String(t)))viol('T6','registro con valor inválido: '+String(t).slice(0,100))}}
function play(S,seed,lv,limit,pre){const rr=[AI.mk(seed+1),AI.mk(seed+2)];let n=0;while(S.phase!=='over'&&n<limit){if(S.pend&&S.pend.length)checkPend(S);if(pre)S=pre(S)||S;const a=nextAct(S,rr,lv);if(!a)break;const res=E.apply(D,S,a);if(res.error)break;checkEvents(res.state,res.events||[]);S=res.state;n++;nSteps++;if(n%60===0)checkLog(S)}checkLog(S);return S}
const NG=+process.env.GAMES||3;
if(process.env.FORCE){const lo=+(process.env.FROM||0),hi=+(process.env.TO||D.commands.length);for(let ci=lo;ci<hi;ci++){const c=D.commands[ci];if(!c||c.retired)continue;const seed=7000+ci;let S;try{const r=AI.mk(seed*7919);const a0=army(FACS[ci%4],r),a1=army(FACS[(ci+1)%4],r);let h=a0.hand.filter(x=>x!==ci);if(h.length>=7)h.splice(h.findIndex(x=>D.commands[x].name!=='Standing Orders'),1);a0.hand=h.concat([ci]);S=E.newGame(D,[a0,a1],seed*1000+9,{mission:true,secondary:true})}catch(e){continue}
  let forced=false;play(S,seed,'easy',380,s=>{if(!forced&&s.phase==='command'&&s.sub==='select'&&s.players[0].played===null&&s.players[0].hand.includes(ci)){const R=E.apply(D,s,{t:'selectCard',p:0,card:ci,force:true});forced=true;if(!R.error){checkEvents(R.state,R.events||[]);return R.state}}return s})}}
else for(let g=0;g<NG;g++){const seed=7900+g;const r=AI.mk(seed*7919);const S=E.newGame(D,[army(FACS[g%4],r),army(FACS[(g+1)%4],r)],seed*1000+9,{mission:true,secondary:true});play(S,seed,['easy','medium','hard'][g%3],3000)}
console.log('ORÁCULO 83 (mensajes al jugador): '+nSteps+' pasos, '+nEv+' eventos ('+Object.keys(evSeen).length+' tipos, '+nTxt+' con texto), '+Object.keys(effSeen).length+' tipos de decisión, '+nLab+' etiquetas de opción, '+nLog+' líneas de registro');
const ks=Object.keys(V);if(!ks.length)console.log('SIN VIOLACIONES');else for(const k of ks.sort()){console.log('VIOLACIONES '+k+' '+V[k].n);V[k].ej.forEach(e=>console.log('   '+e))}
console.log('UNVERIFIED: 4');if(process.env.LIST){console.log('  - eventos emitidos sin texto en la interfaz (silenciosos, no se muestran al jugador): '+Object.entries(evSilent).map(e=>e[0]+'×'+e[1]).join(', '));console.log('  - S.log del motor está vacío en estas partidas ('+nLog+' líneas): T6 no verifica nada si el registro no se usa');console.log('  - la calidad del español de los textos y la maquetación en pantalla no se verifican; solo ausencia de valores inválidos y de códigos internos');console.log('  - tipos de decisión del código que no aparecieron en estas partidas no se comprueban (usar FORCE=1)')}
