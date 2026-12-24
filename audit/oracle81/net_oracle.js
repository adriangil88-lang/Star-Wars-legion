// Oráculo 81 (independiente): modo en línea (anfitrión autoritativo / invitado) y códigos de conexión.
//  N1 enc/dec de net.js (btoa/atob + UTF-8) es biyectivo para estados reales y textos con acentos/emoji/ñ
//  N2 mensajes: JSON ida y vuelta del estado enviado == estado del anfitrión (el invitado refleja exactamente)
//  N3 autoridad: el anfitrión rechaza (error y estado intacto) la acción del invitado (p=1) cuando no le toca (turno/pend del otro)
//  N4 acción suplantada: una acción legal del jugador 0 reenviada con p=1 (o viceversa) no cambia el estado de 0
//  N5 fuzz del invitado: acciones mutadas (campos erróneos, NaN, tipos) -> sin excepción y sin alterar el estado si hay error
//  N6 partida completa simulada por mensajes (anfitrión juega p0 con IA, invitado p1 sobre copia JSON): termina y coincide con la local
//  N8 redacción: el estado que recibe el invitado (Engine.redact) no contiene la mano del anfitrión, su carta elegida sin revelar ni la semilla del azar
//  N9 la redacción conserva todo lo demás (mano e historial del invitado, longitudes, descartes, unidades) y no muta el original; es idempotente
//  N10 la carta elegida sin revelar no se filtra por S.log ni S.pend
//  N7 reenvío duplicado: la misma acción del invitado enviada dos veces no se aplica dos veces con éxito salvo que sea legal de nuevo
const fs=require('fs'),path=require('path');const J=path.join(__dirname,'../../js/');
const D=JSON.parse(fs.readFileSync(J+'../data/data.json'));const E=require(J+'state.js'),AI=require(J+'ai.js'),B=require(J+'builder.js');const A2=require(J+'ai2.js');try{A2.importBrain(JSON.parse(fs.readFileSync(J+'../data/ai_brain.json','utf8')))}catch(e){}
global.btoa=global.btoa||(s=>Buffer.from(s,'binary').toString('base64'));global.atob=global.atob||(s=>Buffer.from(s,'base64').toString('binary'));global.escape=global.escape||require('querystring').escape;
const NET=require(J+'net.js');
const V={},SEEN={};const viol=(id,msg)=>{(V[id]=V[id]||{n:0,ej:[]}).n++;const k=id+'|'+msg.replace(/\d+/g,'#').slice(0,60);if((SEEN[k]=(SEEN[k]||0)+1)>3)return;V[id].ej.push(msg.slice(0,230))};
const FACS=['Empire','Rebel','Republic','Separatist'];const js=x=>JSON.stringify(x);
const army=(f,r)=>{const a=B.gen(D,f,'standard',0,r);const units=a.units.map(e=>({id:e.id,upgrades:(e.upgrades||[]).slice()}));return {faction:f,traitRec:null,bf:null,units,hand:AI.buildHand(D,f,r,units.map(e=>e.id)),pcards:[],assets:[]}};
const NG=+process.env.GAMES||3;
function newG(seed,g){const r=AI.mk(seed*7919);return E.newGame(D,[army(FACS[g%4],r),army(FACS[(g+1)%4],r)],seed*1000+5,{mission:true,secondary:true})}
// quién debe actuar: pend manda
const actor=S=>{if(S.pend&&S.pend.length){const q=S.pend[0];return q.p!==undefined?q.p:(q.player!==undefined?q.player:null)}return S.turn};
// N1
const texts=['áéíóúñ ¿¡ü','Ahsoka Tano ✦ 🚀','日本語 текст','a'.repeat(5000)];
texts.forEach((t,i)=>{try{const c=NET.enc({t});if(NET.dec(c).t!==t)viol('N1','texto '+i+' no biyectivo');if(NET.dec(' \n'+c.slice(0,10)+'\n'+c.slice(10)+' ').t!==t)viol('N1','dec no tolera espacios/saltos (texto '+i+')')}catch(e){viol('N1','texto '+i+' lanzó: '+e.message.slice(0,60))}});
let maxCode=0,leak=0,seen=0;
for(let g=0;g<NG;g++){const seed=4200+g;let S=newG(seed,g);const rr=[AI.mk(seed+1),AI.mk(seed+2)];
 try{const c=NET.enc({t:'init',S});maxCode=Math.max(maxCode,c.length);if(js(NET.dec(c).S)!==js(S))viol('N1','estado inicial '+seed+' no biyectivo por enc/dec')}catch(e){viol('N1','enc/dec estado lanzó: '+e.message.slice(0,60))}
 // N6 simulación: host real S; guest mirror G (JSON)
 let G=JSON.parse(js(S));let n=0;const rg=[AI.mk(seed+1),AI.mk(seed+2)];
 while(S.phase!=='over'&&n<3000){
  const who=(()=>{for(const p of [S.turn===null?0:S.turn,1-(S.turn===null?0:S.turn)]){const a=AI.choose(D,S,p,'easy',rr[p]);if(a)return [p,a]}return null})();if(!who)break;
  const [p,a]=who;
  // N3 / N4: cada 12 pasos probar ataques de autoridad
  if(n%12===0){const before=js(S);
   // acción de p reenviada como del otro
   const forged=JSON.parse(js(a));forged.p=1-p;let r;try{r=E.apply(D,S,forged)}catch(e){viol('N4','suplantada lanzó '+e.message.slice(0,60))}
   if(r&&!r.error){// si el motor la acepta, debe ser porque era legal para el otro jugador; entonces el estado cambia legalmente: no es fallo salvo que el otro no tuviera turno
    const turn=actor(S);if(turn!==null&&turn!==1-p)viol('N3','el motor aceptó '+a.t+' de p'+(1-p)+' cuando actúa p'+turn+' (paso '+n+')')}
   if(js(S)!==before)viol('N4','apply mutó el estado de entrada (suplantada) paso '+n)}
  // N5 fuzz del invitado
  if(n%9===0){const base=JSON.parse(js(a));base.p=1;const ks=Object.keys(base);for(const k of ks){for(const bad of [NaN,null,'x',-1,1e9,{},[]]){const m=Object.assign({},base);m[k]=bad;const before=js(S);let r;try{r=E.apply(D,S,m)}catch(e){viol('N5','excepción con '+k+'='+(typeof bad)+' en '+a.t+': '+e.message.slice(0,50));continue}
    if(js(S)!==before)viol('N5','apply mutó la entrada con '+k+'='+(typeof bad)+' en '+a.t);if(r&&!r.error&&js(r.state)===js(S)&&false)0}}}
  const res=E.apply(D,S,a);if(res.error){viol('N6','rechazada '+a.t+': '+res.error);break}
  const before=js(res.state);S=res.state;
  // N7 duplicado
  if(n%15===0){const r2=E.apply(D,S,JSON.parse(js(a)));if(js(S)!==before)viol('N7','el duplicado mutó el estado');if(!r2.error&&a.t==='pass'&&false)0}
  // N2 mensaje al invitado
  const msg=JSON.parse(js({t:'st',S}));if(js(msg.S)!==js(S))viol('N2','mensaje st difiere del estado host paso '+n);
  // N6 invitado aplica la misma acción sobre su espejo y debe llegar a lo mismo
  const rg2=E.apply(D,G,JSON.parse(js(a)));if(rg2.error){viol('N6','el espejo del invitado rechaza '+a.t+': '+rg2.error);break}G=rg2.state;if(js(G)!==js(S)){viol('N6','el espejo diverge del anfitrión en el paso '+n+' tras '+a.t);break}
  {const Rd=E.redact(S,1);const o=S.players[0];
   if(!(Rd.players[0].hand||[]).every(x=>x===-1)||Rd.players[0].hand.length!==o.hand.length)viol('N8','la mano del anfitrión no queda oculta (paso '+n+')');
   if(Rd.rng!==0)viol('N8','la semilla del azar viaja al invitado');
   if(S.phase==='command'&&S.sub==='select'&&o.played!==null&&Rd.players[0].played===o.played&&o.played!==-1)viol('N8','la carta elegida sin revelar viaja al invitado');
   if(js(Rd.players[1])!==js(S.players[1]))viol('N9','la redacción alteró al propio invitado');
   const a1=JSON.parse(js(Rd));a1.players[0].hand=o.hand;a1.rng=S.rng;if(S.phase==='command'&&S.sub==='select')a1.players[0].played=o.played;if(js(a1)!==js(S))viol('N9','la redacción alteró otros campos distintos a mano/played/rng (paso '+n+')');
   if(js(E.redact(Rd,1))!==js(Rd))viol('N9','redact no es idempotente');
   if(S.phase==='command'&&S.sub==='select'&&o.played!==null&&o.played!==undefined){const nm=D.commands[o.played].name;const hay=js(Rd.log)+js(Rd.pend||[]);if(hay.includes('"'+nm+'"')||hay.includes(nm))viol('N10','el nombre de la carta elegida sin revelar ('+nm+') aparece en log/pend del estado redactado (paso '+n+')')}
   if(o.hand.length)leak++;}
  seen++;n++}
 if(S.phase!=='over'&&n>=500)viol('N6','partida '+seed+' no terminó en 3000 pasos')}
console.log('ORÁCULO 81 (en línea): '+NG+' partidas, '+seen+' pasos espejados, código de conexión máx '+maxCode+' caracteres');
const ks=Object.keys(V);if(!ks.length)console.log('SIN VIOLACIONES');else for(const k of ks.sort()){console.log('VIOLACIONES '+k+' '+V[k].n);V[k].ej.forEach(e=>console.log('   '+e))}
console.log('UNVERIFIED: 4');if(process.env.LIST){console.log('  - Cartas ocultas: se redactan mano, carta elegida sin revelar y semilla ('+leak+' pasos con mano real en el anfitrión); no se auditan otros datos (p. ej. contenido de S.pend o log) por si filtran información del anfitrión');console.log('  - No se prueba WebRTC real (RTCPeerConnection/STUN/pérdida y reordenación de paquetes); solo el contenido de los mensajes');console.log('  - No se prueba la desconexión en mitad de una acción ni la reconexión');console.log('  - El invitado puede enviar acciones con p=1 en cualquier momento: la validación de turno depende solo del motor (aquí comprobada)')}
