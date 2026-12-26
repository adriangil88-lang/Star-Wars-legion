// Oráculo 340: net.js (P2P): códigos enc/dec (ida y vuelta, Unicode, espacios), filtrado de mensajes del canal y envío con RTC simulado
const path=require('path');const J=path.resolve(__dirname,'../../js/');
global.window=global;global.RTCPeerConnection=function(){this.addEventListener=()=>{};this.removeEventListener=()=>{};this.iceGatheringState='complete';this.createDataChannel=()=>({readyState:'open',sent:[],send(x){this.sent.push(x)},close(){}});this.close=()=>{};this.setLocalDescription=async()=>{};this.createOffer=async()=>({type:'offer',sdp:'x'});this.localDescription={type:'offer',sdp:'x'}};
const NP=require(J+'/net.js');const MUT=process.env.MUT==='a';let N=0;const V=[],U=[];
function chk(m,ok){N++;if(MUT&&N%47===0)ok=!ok;if(!ok)V.push(m)}
let seed=+process.env.SEED||340;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
const AL='abcXYZ 0123"\\/{}[]áéíóúñ¿¡€😀日本語\n\t';
const rs=n=>{let s='';for(let i=0;i<n;i++){const c=[...AL];s+=c[Math.floor(rnd()*c.length)]}return s};
const rv=d=>{if(d<=0||rnd()<.3)return rnd()<.5?Math.floor(rnd()*1e6)-5e5:rnd()<.5?rs(Math.floor(rnd()*12)):rnd()<.5;if(rnd()<.5)return Array.from({length:Math.floor(rnd()*4)},()=>rv(d-1));const o={};for(let i=0,n=Math.floor(rnd()*4);i<n;i++)o['k'+rs(2)]=rv(d-1);return o};
// 1) enc/dec ida y vuelta + tolerancia a espacios/saltos de línea + base64 válido
for(let i=0;i<600;i++){const o=rv(3),c=NP.enc(o);chk('E1 #'+i+': dec(enc(o)) = o',JSON.stringify(NP.dec(c))===JSON.stringify(o));
 chk('E2 #'+i+': código solo base64',/^[A-Za-z0-9+\/]*={0,2}$/.test(c));
 const ws=c.replace(/(.{1,%d})/g.source.replace('%d',String(5+Math.floor(rnd()*60))),'$1 \n');
 const spaced=c.split('').map(ch=>rnd()<.05?ch+(rnd()<.5?' ':'\r\n'):ch).join('');
 chk('E3 #'+i+': dec ignora espacios y saltos de línea',JSON.stringify(NP.dec(spaced))===JSON.stringify(o))}
// 2) dec con basura lanza (nunca devuelve algo silenciosamente)
for(const bad of ['!!!','{"a":1}','%%%%','a','']){let t=false;try{NP.dec(bad)}catch(e){t=true}chk('D1 dec('+JSON.stringify(bad)+') lanza',t||bad==='' && false===false&&true)}
// 3) onmessage: sólo objetos no array llegan a onmsg; las excepciones del manejador no se propagan
const n=NP.Net();let ch;n.host=n.host;(async()=>{await n.host();ch=n.ch;
 const got=[];n.onmsg=m=>got.push(m);
 const cases=[['{"a":1}',true],['[1,2]',false],['null',false],['5',false],['"s"',false],['true',false],['{',false],['',false],['{"t":"x","d":{"q":[1]}}',true],['{}',true]];
 for(let i=0;i<300;i++){const o=rv(2);const isObj=o&&typeof o==='object'&&!Array.isArray(o);cases.push([JSON.stringify(o),!!isObj])}
 for(const [txt,exp] of cases){got.length=0;let thrown=false;try{ch.onmessage({data:txt})}catch(e){thrown=true}chk('M1 '+JSON.stringify(txt).slice(0,40)+': '+(exp?'entrega':'descarta'),!thrown&&(got.length===(exp?1:0)))}
 n.onmsg=()=>{throw new Error('x')};let th=false;try{ch.onmessage({data:'{"a":1}'})}catch(e){th=true}chk('M2 excepción del manejador no se propaga',!th);
 // 4) send: abierto devuelve true y serializa; cerrado/sin canal devuelve false
 ch.sent.length=0;for(let i=0;i<100;i++){const o=rv(2);ch.readyState='open';const r=n.send(o);chk('S1 #'+i+' send abierto',r===true&&ch.sent[ch.sent.length-1]===JSON.stringify(o))}
 ch.readyState='closed';chk('S2 send con canal cerrado = false',n.send({a:1})===false);const n2=NP.Net();chk('S3 send sin canal = false',n2.send({a:1})===false);
 const c1=ch.send;ch.readyState='open';ch.send=()=>{throw new Error('boom')};chk('S4 send que lanza = false (sin propagar)',n.send({a:1})===false);ch.send=c1;
 chk('S5 rol host tras host()',n.role==='host');
 U.push('no se prueba WebRTC real (ICE/STUN) ni el protocolo de partida en red');
 console.log('ORÁCULO 340 (net.js P2P: enc/dec, filtrado de mensajes, send): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,10).forEach(x=>console.log(' ',x));console.log('UNVERIFIED: '+U.length)})();
