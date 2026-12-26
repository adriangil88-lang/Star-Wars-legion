// ORÁCULO 252: modo red, anfitrión autoritativo. En red el invitado solo puede actuar como jugador 1 y el anfitrión aplica con Engine.apply.
// N1 una acción legal del anfitrión (p 0) re-etiquetada como p 1 (suplantación) o es rechazada o no cambia lo privado/propio del jugador 0 (mano, descartes, carta elegida, fichas y posición de sus unidades)
// N2 en command/select, una selectCard del invitado con force:true salta restricciones de carta que sin force sí aplican → el manejador del anfitrión (play.js, m.t==='act') debe quitar `force` salvo que el invitado no tenga Commander
// N3 el manejador del anfitrión exige a.p===1 y el invitado envía solo acciones con su p
// N4 los mensajes 'st'/'init' enviados al invitado pasan por Engine.redact(S,1)
// N5 enc/dec del código de oferta/respuesta (net.js) son inversos y aceptan espacios en blanco
const path=require('path'),fs=require('fs');const R0=path.join(__dirname,'../../'),J=R0+'js/';
const D=require(R0+'data/data.json'),E=require(J+'state.js'),AI=require(J+'ai.js'),A2=require(J+'ai2.js'),SP=require(J+'selfplay.js');
global.btoa=global.btoa||(s=>Buffer.from(s,'binary').toString('base64'));global.atob=global.atob||(s=>Buffer.from(s,'base64').toString('binary'));global.unescape=global.unescape||require('querystring').unescape;
let N=0,V=[],unv=[];const chk=(l,ok)=>{N++;if(process.env.MUT==='a'&&N%11===0)ok=!ok;if(!ok)V.push(l)};
const cl=x=>JSON.parse(JSON.stringify(x));
function snaps(g){const r=AI.mk(g*17+3);const f=g%2?['EMPIRE','REBEL']:['REBEL','EMPIRE'];const sp=[SP.army(f[0],g+300,r),SP.army(f[1],g+400,r)];let S=E.newGame(D,sp,g+50,{mission:true});A2.startGame();const rr=[AI.mk(g+7),AI.mk(g+8)];const out=[];let n=0;
 while(S.phase!=='over'&&n++<6000){let ac=null,pp=0;const tp=S.turn===null?0:S.turn;for(const p of[tp,1-tp]){const a=AI.choose(D,S,p,'medium',rr[p]);if(a){ac=a;pp=p;break}}if(!ac)break;if(n%12===0)out.push({S:cl(S),a:ac,p:pp});A2.observe(D,S,ac,pp);const res=E.apply(D,S,ac);if(res.error)break;S=res.state}return out}
const all=[];for(let g=1;g<=3;g++)all.push(...snaps(g));
const priv=(S,p)=>JSON.stringify({h:S.players[p].hand,d:S.players[p].discard,pl:S.players[p].played,u:S.players[p].units.map(id=>{const u=S.units[id];return [u.tokens,u.minis.map(m=>[m.x,m.y,m.ang])]})});
let acc=0,rej=0,forceOK=0;
for(const {S,a,p} of all){
 if(p===0){const b=cl(a);b.p=1;const r=E.apply(D,S,b);if(r.error){rej++}else{acc++;if(!['attack'].includes(b.t))chk('N1 suplantación aceptada y cambia lo del jugador 0: '+b.t+' fase '+S.phase+'/'+S.sub,priv(S,0)===priv(r.state,0))}}
 if(S.phase==='command'&&S.sub==='select'){const P=S.players[1];if(P.played===null)for(const c of P.hand){const x=E.apply(D,S,{t:'selectCard',p:1,card:c});const y=E.apply(D,S,{t:'selectCard',p:1,card:c,force:true});if(x.error&&!y.error)forceOK++}}
}
const pj=fs.readFileSync(J+'play.js','utf8');const i=pj.indexOf("m.t==='act'&&NET.role==='host'");const hand=i<0?'':pj.slice(i,i+700);
chk('N3 manejador del anfitrión localizado',i>=0);chk('N3 exige a.p===1',/a\.p!==1/.test(hand));
chk('N2 el motor acepta force:true del invitado ('+forceOK+' cartas bloqueadas sin force) y el anfitrión no lo quita',forceOK===0||/delete a\.force/.test(hand));
chk('N4 st del anfitrión usa redact(S,1)',(pj.match(/NET\.send\(\{t:'st',S:root\.Engine\.redact\(S,1\)/g)||[]).length>=2);chk('N4 init usa redact(S,1)',/NET\.send\(\{t:'init',S:root\.Engine\.redact\(S,1\)\}\)/.test(pj));
chk('N3 el invitado envía acción con su p',/NET\.send\(\{t:'act',a\}\)/.test(pj));
const NP=require(J+'net.js');for(const o of [{a:1},{t:'ñandú ✓',x:[1,2,3]},{sdp:'v=0\r\no=- 1 2 IN IP4 0.0.0.0\r\n'}]){const c=NP.enc(o);chk('N5 enc/dec inverso',JSON.stringify(NP.dec(c))===JSON.stringify(o));chk('N5 dec ignora espacios',JSON.stringify(NP.dec(c.slice(0,5)+' \n '+c.slice(5)))===JSON.stringify(o))}
unv.push('N6 el protocolo real (WebRTC, mensajes cfg/spec/init/st/err) no se ejecuta aquí: solo la lógica del motor y comprobaciones sobre el texto de play.js; '+all.length+' estados, '+acc+' suplantaciones aceptadas, '+rej+' rechazadas');
unv.push('N7 los textos de eventos (ev) que el anfitrión envía con la acción del rival no se comprueban contra información oculta (p. ej. carta de la mano del anfitrión citada en un texto de evento)');
console.log('ORÁCULO 252 (modo red: autoridad del anfitrión): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,25).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
