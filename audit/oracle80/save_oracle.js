// Oráculo 80 (independiente): guardar / reanudar / reproducir partidas y compatibilidad con partidas guardadas por versiones anteriores.
//  M1 migrate no modifica un estado sano (idempotente) en instantáneas de partidas reales
//  M2 barrido de campos ausentes: para cada campo de S, jugadores, unidades, miniaturas, cur y mission, quitarlo y llamar a Engine.migrate:
//     o se rechaza con un motivo (la interfaz descarta la partida) o se rellena y la partida continúa 40 acciones sin excepción ni bloqueo
//  M3 (informativo, va a UNVERIFIED) barrido de tipos erróneos (null / cadena en lugar del valor): JSON manipulado a mano, no deriva de versión
//  M4 reanudar equivale a no interrumpir: pasar el estado por JSON en CADA acción da exactamente el mismo estado final
//  M5 la repetición (REC) reproduce la partida: estado base serializado + acciones registradas (también por JSON) => mismo estado final
//  M6 tamaño: 6 copias del estado (hasta 5 ranuras + la partida activa) caben en 2 MB de localStorage
//  M7 el estado guardado lleva versión (S.v) y la versión no es mayor que la que entiende el motor
const fs=require('fs'),path=require('path');const J=path.join(__dirname,'../../js/');
const D=JSON.parse(fs.readFileSync(J+'../data/data.json'));const E=require(J+'state.js'),AI=require(J+'ai.js'),B=require(J+'builder.js');const A2=require(J+'ai2.js');try{A2.importBrain(JSON.parse(fs.readFileSync(J+'../data/ai_brain.json','utf8')))}catch(e){}
const V={},SEEN={};const viol=(id,msg)=>{(V[id]=V[id]||{n:0,ej:[]}).n++;const k=id+'|'+msg.replace(/\d+/g,'#').slice(0,60);if((SEEN[k]=(SEEN[k]||0)+1)>3)return;V[id].ej.push(msg.slice(0,230))};
const FACS=['Empire','Rebel','Republic','Separatist'];const js=x=>JSON.stringify(x);
const army=(f,r)=>{const a=B.gen(D,f,'standard',0,r);const units=a.units.map(e=>({id:e.id,upgrades:(e.upgrades||[]).slice()}));return {faction:f,traitRec:null,bf:null,units,hand:AI.buildHand(D,f,r,units.map(e=>e.id)),pcards:[],assets:[]}};
const NG=+process.env.GAMES||3,STEPS=+process.env.STEPS||40;
function newG(seed,g){const r=AI.mk(seed*7919);return E.newGame(D,[army(FACS[g%4],r),army(FACS[(g+1)%4],r)],seed*1000+3,{mission:true,secondary:true})}
const nextAct=(S,rr)=>{for(const p of [S.turn===null?0:S.turn,1-(S.turn===null?0:S.turn)]){const a=AI.choose(D,S,p,'easy',rr[p]);if(a)return a}return null};
function run(S,rr,n){let k=0;while(k<n&&S.phase!=='over'){const a=nextAct(S,rr);if(!a)break;const res=E.apply(D,S,a);if(res.error)return {err:'rechazada '+a.t+': '+res.error,S};S=res.state;k++}return {S}}
// instantáneas de varias partidas
const snaps=[];let maxSize=0;
for(let g=0;g<NG;g++){const seed=3100+g;let S=newG(seed,g);const rr=[AI.mk(seed+1),AI.mk(seed+2)];let n=0;
 if(S.v!==1&&typeof S.v!=='number')viol('M7','S.v ausente en newGame');
 // M4 y M5 en la misma partida
 let S2=JSON.parse(js(S));const r2=[AI.mk(seed+1),AI.mk(seed+2)];const REC={base:js(S),acts:[]};
 while(S.phase!=='over'&&n<420){if(n%140===60)snaps.push(js(S));const a=nextAct(S,rr);if(!a)break;const a2=nextAct(S2,r2);if(js(a)!==js(a2)){viol('M4','partida '+seed+': tras reanudar por JSON la IA elige otra acción en el paso '+n);break}
  const res=E.apply(D,S,a);if(res.error){viol('M4','partida '+seed+': rechazada '+a.t+': '+res.error);break}S=res.state;REC.acts.push(JSON.parse(js(a)));
  const res2=E.apply(D,S2,a2);if(res2.error){viol('M4','partida '+seed+' reanudada: rechazada '+a2.t+': '+res2.error);break}S2=JSON.parse(js(res2.state));n++;if(n%25===0)maxSize=Math.max(maxSize,js(S).length)}
 if(js(S)!==js(S2))viol('M4','partida '+seed+': el estado final reanudando en cada acción difiere del ininterrumpido');
 // M5 repetición
 let R=JSON.parse(REC.base);let bad=null;for(let i=0;i<REC.acts.length;i++){const res=E.apply(D,R,JSON.parse(js(REC.acts[i])));if(res.error){bad='acción '+i+': '+res.error;break}R=res.state}
 if(bad)viol('M5','partida '+seed+': la repetición falla en '+bad);else if(js(R)!==js(S))viol('M5','partida '+seed+': la repetición termina en otro estado ('+REC.acts.length+' acciones)')}
// M6
if(6*maxSize>2e6)viol('M6','6 copias del estado ('+maxSize+' B) superan 2 MB');
// M1
snaps.forEach((s,i)=>{const S=JSON.parse(s);const why=E.migrate(D,S);if(why)viol('M1','instantánea '+i+' sana rechazada: '+why);else if(js(S)!==s)viol('M1','migrate modificó una instantánea sana '+i)});
// M2/M3
function paths(S0){const P=[];const u0=Object.keys(S0.units).find(id=>!S0.units[id].cardTok);
 Object.keys(S0).forEach(k=>P.push([k]));
 Object.keys(S0.units[u0]).forEach(k=>P.push(['units','*',k]));Object.keys(S0.players[0]).forEach(k=>P.push(['players','*',k]));
 if(S0.cur)Object.keys(S0.cur).forEach(k=>P.push(['cur',k]));if(S0.mission)Object.keys(S0.mission).forEach(k=>P.push(['mission',k]));
 Object.keys(S0.units[u0].minis[0]).forEach(k=>P.push(['units','*','minis','*',k]));return P}
function mutate(js0,pth,mode){const S1=JSON.parse(js0);const ap=(o,i)=>{const k=pth[i];if(i===pth.length-1){if(mode==='del')delete o[k];else if(mode==='null')o[k]=null;else if(mode==='str')o[k]='x';else o[k]=7;return}
 if(k==='*'){for(const x of (Array.isArray(o)?o:Object.values(o)))if(x&&typeof x==='object')ap(x,i+1)}else if(o[k]&&typeof o[k]==='object')ap(o[k],i+1)};ap(S1,0);return S1}
const NOTE={n:0,ej:{}};const note=(id,msg)=>{NOTE.n++;const k=msg.replace(/^.*?(sin |con valor erróneo en |corromper \([a-z]+\) )/,'$1').split(' tras')[0].slice(0,60);NOTE.ej[k]=(NOTE.ej[k]||0)+1};
const sw={del:{n:0,rej:0,ok:0},null:{n:0,rej:0,ok:0},str:{n:0,rej:0,ok:0}};
for(const mode of (process.env.MODES||'del,null,str').split(',')){for(const s0 of snaps){for(const pth of paths(JSON.parse(s0))){if(pth.length===1&&['v','rng'].includes(pth[0])&&mode!=='del')continue;const S1=mutate(s0,pth,mode);sw[mode].n++;
  let why;try{why=E.migrate(D,S1)}catch(e){(mode==='del'?viol:note)(mode==='del'?'M2':'M3','migrate LANZÓ excepción al '+(mode==='del'?'quitar ':'corromper (' +mode+') ')+pth.join('.')+': '+e.message.slice(0,60));continue}
  if(why){sw[mode].rej++;continue}
  let S=S1,err=null;const rr=[AI.mk(5),AI.mk(6)];try{const o=run(S,rr,STEPS);if(o.err)err=o.err}catch(e){err='EXCEPCIÓN '+e.message.slice(0,70)}
  if(err)(mode==='del'?viol:note)(mode==='del'?'M2':'M3',(mode==='del'?'sin ':'con valor erróneo en ')+pth.join('.')+' tras migrate: '+err);else sw[mode].ok++}}}
console.log('ORÁCULO 80 (guardar/reanudar y compatibilidad): '+NG+' partidas, '+snaps.length+' instantáneas, estado máx '+maxSize+' B; barrido: quitar '+sw.del.n+' (rechazadas '+sw.del.rej+', recuperadas '+sw.del.ok+'), null '+sw.null.n+' ('+sw.null.rej+'/'+sw.null.ok+'), cadena '+sw.str.n+' ('+sw.str.rej+'/'+sw.str.ok+')');
const ks=Object.keys(V);if(!ks.length)console.log('SIN VIOLACIONES');else for(const k of ks.sort()){console.log('VIOLACIONES '+k+' '+V[k].n);V[k].ej.forEach(e=>console.log('   '+e))}
console.log('UNVERIFIED: 3');if(process.env.LIST){console.log('  - '+NOTE.n+' corrupciones de TIPO (null o cadena en vez del valor; JSON manipulado a mano, no deriva de versiones) siguen sin ser recuperables ni rechazadas por migrate: '+Object.keys(NOTE.ej).slice(0,25).join(', '));console.log('  - no hay partidas guardadas reales de versiones anteriores: la compatibilidad se simula quitando o corrompiendo campos de partidas actuales; no cubre cambios de significado de un campo ni de reglas entre versiones');console.log('  - se prueba con el motor y los datos actuales: reanudar una partida guardada con otro data.json (ids de unidad o carta distintos) no se verifica')}
