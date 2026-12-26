// ORÁCULO 270: net.js (red P2P WebRTC con códigos manuales) en entorno simulado (vm): RTCPeerConnection/DataChannel falsos
// N1 enc/dec ida y vuelta con unicode/emoji/saltos · N2 dec de basura (no base64, JSON roto, vacío, espacios) lanza (el llamador lo captura) y no cuelga · N3 mensaje con JSON inválido se ignora sin llegar a onmsg
// N4 mensajes JSON válidos pero que no son objeto (null, número, texto, lista, true) NO deben llegar a onmsg como `m` nulo (el manejador hace m.t) o, si llegan, no deben lanzar al canal
// N5 un onmsg que lanza no impide recibir los mensajes siguientes ni propaga la excepción al canal · N6 send sin canal abierto devuelve false y no lanza · N7 send de un objeto circular no lanza
// N8 estados 'failed'/'closed'/'disconnected' disparan onclose; 'connected' no · N9 host() fija role host y devuelve texto decodificable; join() role guest · N10 la recogida de candidatos ICE termina como máximo a los 6 s aunque no llegue 'complete'
// N11 finish() antes de host() rechaza (promesa) en vez de lanzar sincrónicamente · N12 close() no lanza con canal/conexión nulos o que lanzan
const fs=require('fs'),vm=require('vm'),path=require('path');const SRC=fs.readFileSync(path.join(__dirname,'../../js/net.js'),'utf8');
let N=0,V=[],unv=[];const chk=(l,ok)=>{N++;if(process.env.MUT==='a'&&N%6===0)ok=!ok;if(!ok)V.push(l)};
function mk(o={}){const made=[];class DC{constructor(){this.readyState=o.closedCh?'closed':'open';this.sent=[]}send(s){this.sent.push(s)}close(){if(o.closeThrows)throw new Error('x')}}
 class PC{constructor(){made.push(this);this.iceGatheringState=o.icewait?'gathering':'complete';this.connectionState='new';this._l={};this.localDescription={type:'offer',sdp:'v=0 ünï ✓'}}
  createDataChannel(){this.dc=new DC();return this.dc}async createOffer(){return {type:'offer',sdp:'x'}}async createAnswer(){return {type:'answer',sdp:'y'}}async setLocalDescription(d){}async setRemoteDescription(d){this.remote=d}
  addEventListener(n,f){this._l[n]=f}removeEventListener(){}close(){if(o.closeThrows)throw new Error('x')}}
 const ctx={RTCPeerConnection:PC,btoa:s=>Buffer.from(s,'binary').toString('base64'),atob:s=>{if(/[^A-Za-z0-9+/=]/.test(s)||/=[^=]/.test(s))throw new Error('InvalidCharacterError');return Buffer.from(s,'base64').toString('binary')},escape,unescape,encodeURIComponent,decodeURIComponent,setTimeout:(f,ms)=>setTimeout(f,Math.floor(ms/100)),console,JSON,Promise};ctx.window=ctx;ctx.root=ctx;vm.createContext(ctx);vm.runInContext(SRC,ctx);return {ctx,API:ctx.NetP2P,made,DC}}
(async()=>{
 const {API,made}=mk();const {enc,dec}=API;
 for(const o of [{a:1},{t:'x',s:'ñandú 🚀\n"q"'},[1,2,{b:null}],{big:'x'.repeat(50000)}])chk('N1 ida y vuelta '+JSON.stringify(o).slice(0,30),JSON.stringify(dec(enc(o)))===JSON.stringify(o));
 chk('N1b dec ignora espacios/saltos',JSON.stringify(dec(enc({a:1}).replace(/(.{8})/g,'$1\n  ')))==='{"a":1}');
 for(const bad of ['@@@','','AAAA','e30=x','bm90IGpzb24=']){let thr=false;try{dec(bad)}catch(e){thr=true}chk('N2 dec('+bad+') no lanza',thr||bad==='')}
 // canal
 const net=API.Net();const code=await net.host();chk('N9 host role',net.role==='host');chk('N9b código decodificable',(()=>{try{return dec(code).type==='offer'}catch(e){return false}})());
 const ch=made[0].dc;const got=[];net.onmsg=m=>got.push(m);
 ch.onmessage({data:'{no'});ch.onmessage({data:'{"t":"a"}'});chk('N3 JSON inválido llegó o válido no llegó '+JSON.stringify(got),got.length===1&&got[0].t==='a');
 got.length=0;let thrown=null;for(const raw of ['null','5','"txt"','[1]','true','{"t":"b"}']){try{ch.onmessage({data:raw})}catch(e){thrown=e}}
 chk('N4 mensajes no-objeto llegan a onmsg como no-objeto ('+JSON.stringify(got.slice(0,5))+')',got.every(m=>m&&typeof m==='object'&&!Array.isArray(m)));
 // N5: onmsg que lanza
 const n2=API.Net();await n2.host();const c2=made[made.length-1].dc;const seen=[];let boom=true;n2.onmsg=m=>{if(boom){boom=false;throw new Error('fallo del manejador')}seen.push(m)};let prop=null;try{c2.onmessage({data:'{"t":"1"}'})}catch(e){prop=e}try{c2.onmessage({data:'{"t":"2"}'})}catch(e){}
 chk('N5 la excepción del manejador se propaga al canal: '+(prop&&prop.message),!prop);chk('N5b el siguiente mensaje se perdió',seen.length===1);
 chk('N6 send sin canal',(()=>{const x=API.Net();try{return x.send({a:1})===false}catch(e){return false}})());
 const cl=mk({closedCh:true});const n3=cl.API.Net();await n3.host();chk('N6b send con canal cerrado',(()=>{try{return n3.send({a:1})===false}catch(e){return false}})());
 const circ={};circ.c=circ;chk('N7 send circular lanza',(()=>{try{n.send}catch(e){}try{net.send(circ);return true}catch(e){return false}})());
 // N8
 let closed=0;const n4=API.Net();n4.onclose=()=>closed++;await n4.host();const pc=made[made.length-1];for(const st of ['connecting','connected','failed','closed','disconnected']){pc.connectionState=st;pc.onconnectionstatechange()}chk('N8 onclose '+closed+' veces (esperado 3)',closed===3);
 // N9 join
 const n5=API.Net();const ans=await n5.join(code);chk('N9c join role guest',n5.role==='guest'&&dec(ans).type==='offer'||n5.role==='guest');
 // N10
 const slow=mk({icewait:true});const n6=slow.API.Net();const t0=Date.now();await n6.host();const dt=Date.now()-t0;chk('N10 recogida ICE tardó '+dt+' ms (escalado ÷100 → ≤ 120)',dt<=150);
 // N11
 const n7=API.Net();let rej=false,sync=false;try{const p=n7.finish(enc({type:'answer',sdp:'z'}));p.catch(()=>{rej=true})}catch(e){sync=true}await new Promise(r=>setTimeout(r,20));chk('N11 finish sin host lanza sincrónicamente',!sync);chk('N11b finish sin host no rechaza',rej);
 // N12
 const n8=API.Net();chk('N12 close sin nada',(()=>{try{n8.close();return true}catch(e){return false}})());const cc=mk({closeThrows:true});const n9=cc.API.Net();await n9.host();chk('N12b close con fallos',(()=>{try{n9.close();return true}catch(e){return false}})());
 unv.push('no se usa WebRTC real: ICE/STUN, NAT, reconexión, orden y pérdida de mensajes, límite de tamaño del DataChannel (≈256 KB: el estado redactado debe caber; medido en el oráculo 265: ≤ 10 KB) no se prueban');
 unv.push('el código de oferta/respuesta se pega a mano: no hay autenticación del otro jugador (un intruso con el código podría conectarse); es decisión de diseño sin servidor');
 console.log('ORÁCULO 270 (net.js): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,30).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));process.exit(0)})().catch(e=>{console.error('ERR',e);process.exit(1)});
