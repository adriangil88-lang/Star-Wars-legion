// Red P2P (WebRTC DataChannel) con intercambio manual de códigos (sin servidor de señalización)
(function(root){
const CFG={iceServers:[{urls:'stun:stun.l.google.com:19302'}]};
const enc=o=>btoa(unescape(encodeURIComponent(JSON.stringify(o))));
const dec=s=>JSON.parse(decodeURIComponent(escape(atob(s.replace(/\s+/g,'')))));
function Net(){const n={pc:null,ch:null,onmsg:null,onopen:null,onclose:null,role:null};
 function mkpc(){const pc=new RTCPeerConnection(CFG);n.pc=pc;pc.onconnectionstatechange=()=>{if(['failed','closed','disconnected'].includes(pc.connectionState)&&n.onclose)n.onclose()};return pc}
 /* solo se entregan objetos (un `null` o un número hacía lanzar a los manejadores con m.t) y un fallo del manejador no corta el canal */
 function chan(ch){n.ch=ch;ch.onopen=()=>n.onopen&&n.onopen();ch.onclose=()=>n.onclose&&n.onclose();ch.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(x){return}if(!m||typeof m!=='object'||Array.isArray(m))return;try{n.onmsg&&n.onmsg(m)}catch(x){try{console.error('net: mensaje rechazado',x)}catch(y){}}}}
 function gathered(pc){return new Promise(r=>{if(pc.iceGatheringState==='complete')return r();const f=()=>{if(pc.iceGatheringState==='complete'){pc.removeEventListener('icegatheringstatechange',f);r()}};pc.addEventListener('icegatheringstatechange',f);setTimeout(r,6000)})}
 // anfitrión: crea código de oferta
 n.host=async()=>{n.role='host';const pc=mkpc();chan(pc.createDataChannel('legion'));await pc.setLocalDescription(await pc.createOffer());await gathered(pc);return enc(pc.localDescription)};
 n.finish=async code=>{await n.pc.setRemoteDescription(dec(code))};
 // invitado: acepta oferta y devuelve código de respuesta
 n.join=async code=>{n.role='guest';const pc=mkpc();pc.ondatachannel=e=>chan(e.channel);await pc.setRemoteDescription(dec(code));await pc.setLocalDescription(await pc.createAnswer());await gathered(pc);return enc(pc.localDescription)};
 n.send=m=>{try{if(n.ch&&n.ch.readyState==='open'){n.ch.send(JSON.stringify(m));return true}}catch(e){}return false};
 n.close=()=>{try{n.ch&&n.ch.close();n.pc&&n.pc.close()}catch(e){}};
 return n}
const API={Net,enc,dec};
if(typeof module!=='undefined')module.exports=API;else root.NetP2P=API;
})(this);
