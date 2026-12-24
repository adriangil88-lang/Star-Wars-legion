// Oráculo 74 (independiente): determinismo, pureza, serialización y fuzzing de acciones ilegales.
// Clase de fallo distinta de los oráculos 2-73 (que verifican reglas): aquí se verifica el CONTRATO del motor.
//  R1 determinismo: misma configuración y semillas => misma secuencia de acciones y mismo estado final.
//  R2 pureza de apply: apply(D,S,a) nunca modifica S (ni en éxito ni en error).
//  R3 serialización: el estado sobrevive a JSON (sin NaN/Infinity/undefined/funciones/Set/Map) y continuar desde la copia
//     da exactamente el mismo resultado que desde el original (guardar/cargar partida, reconexión, deshacer).
//  R4 pureza de AI.choose: la IA no modifica el estado que consulta.
//  R5 fuzz: acciones mutadas (jugador equivocado, unidad inexistente/ajena, coordenadas NaN/null/enormes, tipos erróneos,
//     campos ausentes, fuera de fase) no lanzan excepción, no modifican S, y si se rechazan devuelven {error}.
//  R6 las acciones claramente ilegales (unidad inexistente, p inválido, coordenadas NaN, tipo desconocido) NUNCA se aceptan.
//  R7 tras cualquier acción aceptada el estado serializa y sus fichas/heridas siguen siendo válidas.
const fs=require('fs'),path=require('path');const J=path.join(__dirname,'../../js/');
const D=JSON.parse(fs.readFileSync(J+'../data/data.json'));const E=require(J+'state.js'),AI=require(J+'ai.js'),B=require(J+'builder.js');
const A2=require(J+'ai2.js');try{A2.importBrain(JSON.parse(fs.readFileSync(J+'../data/ai_brain.json','utf8')))}catch(e){}
const GAMES=+process.env.GAMES||24,MAXSTEP=+process.env.MAXSTEP||220,FUZZ_EVERY=+process.env.FUZZ_EVERY||7,SEED0=+process.env.SEED||1;
const V={},SEEN={};const viol=(id,msg)=>{(V[id]=V[id]||{n:0,ej:[]}).n++;const k=id+'|'+msg.replace(/\d+/g,'#').slice(0,90);if(SEEN[k])return;SEEN[k]=1;V[id].ej.push(msg.slice(0,230))};
const FACS=['Empire','Rebel','Republic','Separatist'];
const js=x=>JSON.stringify(x);
function army(f,r){const a=B.gen(D,f,'standard',0,r);const units=a.units.map(e=>({id:e.id,upgrades:(e.upgrades||[]).slice()}));return {faction:f,traitRec:null,bf:null,units,hand:AI.buildHand(D,f,r,units.map(e=>e.id)),pcards:[],assets:[]}}
// recorrido: detecta valores no serializables sin pérdida
function badValues(o,p,out,depth){if(out.length>3||depth>40)return;if(o===undefined)return;if(typeof o==='function'){out.push(p+'=function');return}
 if(typeof o==='number'&&!isFinite(o)){out.push(p+'='+o);return}if(o instanceof Set||o instanceof Map){out.push(p+'=Set/Map');return}
 if(o&&typeof o==='object'){for(const k of Object.keys(o))badValues(o[k],p+'.'+k,out,depth+1)}}
function invalid(S){for(const id in S.units){const u=S.units[id];if(u.cardTok)continue;const T=u.tokens||{};for(const k in T)if(!Number.isInteger(T[k])||T[k]<0)return 'ficha '+id+' '+k+'='+T[k];
 for(const m of u.minis||[]){if(!(m.wounds>=0))return 'heridas '+id+' '+m.wounds;if(m.x!==null&&m.x!==undefined&&(!isFinite(m.x)||!isFinite(m.y)))return 'posición '+id}}return null}
function mkGame(seed){const r=AI.mk(seed*7919);const f1=FACS[seed%4],f2=FACS[(seed+1+(seed>>2))%4===seed%4?(seed+2)%4:(seed+1+(seed>>2))%4];
 const sp=[army(f1,r),army(f2,r)];const S=E.newGame(D,sp,seed*1000+3,{mission:true,secondary:true});A2.startGame();return S}
// una partida; fuzz opcional. Devuelve {log,hash}
function play(seed,fuzz){let S=mkGame(seed);const lv=['easy','easy'],rr=[AI.mk(seed+1),AI.mk(seed+2)];const log=[];let n=0;
 while(!S.over&&n<MAXSTEP){let a=null,pl=null;for(const p of [S.turn===null?0:S.turn,1-(S.turn===null?0:S.turn)]){
   const before=js(S);try{a=AI.choose(D,S,p,lv[p],rr[p])}catch(e){viol('R4','choose lanzó '+e.message.slice(0,80));return null}
   if(fuzz&&js(S)!==before)viol('R4','AI.choose modificó el estado (jugador '+p+')');if(a){pl=p;break}}
  if(!a)break;log.push(js(a));
  if(fuzz){const sj=js(S);let res;try{res=E.apply(D,S,a)}catch(e){viol('R1','excepción apply '+a.t+': '+e.message.slice(0,80));return null}
   if(js(S)!==sj)viol('R2','apply modificó el estado de entrada ('+a.t+')');if(res.error){viol('R2','la acción de la IA fue rechazada: '+a.t+': '+res.error);return null}
   const bad=[];badValues(res.state,'S',bad,0);if(bad.length)viol('R3','valor no serializable: '+bad.join(', '));
   const RT=JSON.parse(js(res.state));if(js(RT)!==js(res.state))viol('R3','el estado cambia al pasar por JSON');
   const iv=invalid(res.state);if(iv)viol('R7',a.t+': '+iv);
   // continuar desde la copia serializada con la siguiente acción de la IA (misma rng clonada no es posible: se compara resultado de la MISMA acción sobre ambas)
   if(n%5===0){const nx=(()=>{try{return AI.choose(D,res.state,res.state.turn===null?0:res.state.turn,'easy',AI.mk(seed*31+n))}catch(e){return null}})();
    if(nx){let r1,r2;try{r1=E.apply(D,res.state,nx);r2=E.apply(D,RT,nx)}catch(e){viol('R3','excepción al continuar desde copia: '+e.message.slice(0,80));r1=r2=null}
     if(r1&&r2&&js(r1.error||r1.state)!==js(r2.error||r2.state))viol('R3','continuar desde la copia JSON da otro resultado ('+nx.t+')')}}
   if(n%FUZZ_EVERY===0)fuzzState(S,a,seed);
   S=res.state}
  else{const res=E.apply(D,S,a);if(res.error){log.push('ERR '+res.error);break}S=res.state}
  n++}
 return {log,hash:js(S).length+':'+h(js(S))}}
function h(s){let x=2166136261;for(let i=0;i<s.length;i++){x^=s.charCodeAt(i);x=Math.imul(x,16777619)}return x>>>0}
let FUZZN=0;
function fuzzState(S,a,seed){const own=(a.uid!==undefined&&S.units[a.uid])?S.units[a.uid].owner:0;const uids=Object.keys(S.units);const enemy=uids.find(id=>S.units[id].owner!==own&&!S.units[id].cardTok);
 const cl=o=>JSON.parse(js(o));const muts=[];
 const add=(name,act,mustReject)=>muts.push({name,act,mustReject});
 add('tipo desconocido',Object.assign(cl(a),{t:'zzz_no_existe'}),true);
 add('p inválido (2)',Object.assign(cl(a),{p:2}),true);add('p inválido (-1)',Object.assign(cl(a),{p:-1}),true);add('p cadena',Object.assign(cl(a),{p:'0'}),true);
 add('acción null',null,true);add('acción array',[a],true);add('acción número',7,true);add('acción vacía',{},true);
 if(a.uid!==undefined){add('uid inexistente',Object.assign(cl(a),{uid:99999}),true);add('uid null',Object.assign(cl(a),{uid:null}),true);add('uid objeto',Object.assign(cl(a),{uid:{}}),true);
  if(enemy!==undefined)add('unidad enemiga',Object.assign(cl(a),{uid:+enemy}),false);add('jugador contrario',Object.assign(cl(a),{p:1-own}),false)}
 for(const k of ['x','y']){if(typeof a[k]==='number'){add('coordenada '+k+' NaN',Object.assign(cl(a),{[k]:NaN}),true);add('coordenada '+k+' Infinity',Object.assign(cl(a),{[k]:Infinity}),true);add('coordenada '+k+' enorme',Object.assign(cl(a),{[k]:1e9}),false);add('coordenada '+k+' cadena',Object.assign(cl(a),{[k]:'abc'}),true)}}
 if(a.pos&&typeof a.pos==='object'){add('pos NaN',Object.assign(cl(a),{pos:{x:NaN,y:0}}),true);add('pos null',Object.assign(cl(a),{pos:null}),false);add('pos cadenas',Object.assign(cl(a),{pos:{x:'a',y:'b'}}),true)}
 if(a.speed!==undefined){add('speed negativa',Object.assign(cl(a),{speed:-3}),false);add('speed enorme',Object.assign(cl(a),{speed:999}),false);add('speed NaN',Object.assign(cl(a),{speed:NaN}),true)}
 if(a.target!==undefined){add('target inexistente',Object.assign(cl(a),{target:99999}),true);add('target propio',Object.assign(cl(a),{target:a.uid}),false)}
 // acción de otro tipo con los mismos campos (fuera de fase)
 for(const t of ['move','attack','endActivation','selectCard','decide','pass']){if(t!==a.t)add('fuera de fase '+t,Object.assign(cl(a),{t}),false)}
 for(const m of muts){FUZZN++;const sj=js(S);let r;try{r=E.apply(D,S,m.act)}catch(e){viol('R5','EXCEPCIÓN con '+m.name+' (acción base '+a.t+'): '+(e.message||'').slice(0,70)+' '+((e.stack||'').split('\n')[1]||'').trim().replace(/\(.*js\//,'(').slice(0,50));continue}
  if(js(S)!==sj)viol('R5','modificó el estado de entrada con '+m.name+' (base '+a.t+')');
  if(!r||typeof r!=='object'){viol('R5','resultado no es objeto con '+m.name);continue}
  if(r.error===undefined){ if(m.mustReject)viol('R6','ACEPTÓ acción ilegal: '+m.name+' (base '+a.t+')'); if(r.state){const iv=invalid(r.state);if(iv)viol('R7','tras aceptar '+m.name+' ('+a.t+'): '+iv);const bad=[];badValues(r.state,'S',bad,0);if(bad.length)viol('R7','estado no serializable tras '+m.name+': '+bad.join(', '))}}
  else if(typeof r.error!=='string')viol('R5','error no es cadena con '+m.name)}}
const t0=Date.now();
for(let g=0;g<GAMES;g++){const seed=SEED0+g;
 const A_=play(seed,false),B_=play(seed,false); // R1 (dos ejecuciones idénticas)
 if(!A_||!B_){viol('R1','partida '+seed+' no terminó');continue}
 if(A_.hash!==B_.hash)viol('R1','partida '+seed+': dos ejecuciones con la misma semilla terminan distinto');
 const n=Math.min(A_.log.length,B_.log.length);for(let i=0;i<n;i++)if(A_.log[i]!==B_.log[i]){viol('R1','partida '+seed+': las acciones divergen en el paso '+i);break}
 play(seed,true)}
console.log('ORÁCULO 74 (contrato del motor): '+GAMES+' partidas ×3, '+FUZZN+' acciones mutadas, '+Math.round((Date.now()-t0)/1000)+' s');
const ks=Object.keys(V);if(!ks.length)console.log('SIN VIOLACIONES');else for(const k of ks){console.log('VIOLACIONES '+k+' '+V[k].n);V[k].ej.slice(0,25).forEach(e=>console.log('   '+e))}
console.log('UNVERIFIED: 3');if(process.env.LIST){console.log('  - propiedades con valor undefined (p. ej. cmdDyn.nearD, minis.old) se consideran equivalentes a ausentes: JSON las elimina y la prueba de continuación R3 confirma que no cambia el resultado');console.log('  - la rng de la IA (AI.mk) y el cerebro aprendido se recrean por partida: el determinismo se verifica con esas semillas, no con Math.random del navegador');console.log('  - el fuzz muta una acción real por cada '+FUZZ_EVERY+' pasos; no recorre el producto cartesiano de todos los campos')}
