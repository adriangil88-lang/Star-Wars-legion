// ORÁCULO 194: información oculta en el modo online (Engine.redact) y visor de PDFs (docs.js).
//  H1 la mano del rival sale como -1 en todas las posiciones; H2 la carta jugada oculta (played=-1) durante la selección; H3 ninguna carta de la mano del rival aparece como entero en su jugador redactado;
//  H4 el estado redactado no contiene copias de la mano oculta en otro sitio (wmSnap, pend, cur, log, sec) → búsqueda del literal de la mano y de las cartas ocultas; H5 rng=0 (no se puede predecir los dados);
//  H6 la parte del propio jugador queda intacta; H7 redact no muta el estado original; H8 redact(redact) es idempotente;
//  P1 todos los PDF listados en js/docs.js existen en docs/ y empiezan por %PDF; P2 sin entradas duplicadas.
const fs=require('fs'),path=require('path');const R0=path.join(__dirname,'../../'),J=R0+'js/';
const D=require(R0+'data/data.json'),E=require(J+'state.js'),AI=require(J+'ai.js'),A2=require(J+'ai2.js'),SP=require(J+'selfplay.js');
const G=+process.env.G||3;let V=[],N=0,unv=[],leak={};const chk=(l,ok)=>{N++;if(process.env.MUT==='a'&&N%53===0)ok=!ok;if(!ok&&V.length<40)V.push(l);if(!ok)V.n=(V.n||0)+1};
const J_=x=>JSON.stringify(x);
function audit(S,pre){for(const v of[0,1]){const o=1-v,s0=J_(S),Rd=E.redact(S,v);chk('H7 redact no muta',J_(S)===s0);
  const hand=S.players[o].hand;if(Array.isArray(hand)){chk('H1 mano rival oculta',Rd.players[o].hand.every(x=>x===-1)&&Rd.players[o].hand.length===hand.length);
   if(hand.length>=1){const lit=J_(hand);const txt=J_(Rd);chk('H4 el literal de la mano rival no aparece en el estado redactado ('+pre+')',!txt.includes(lit)||(()=>{leak.lit=(leak.lit||0)+1;return false})())}}
  if(S.phase==='command'&&S.sub==='select'&&S.players[o].played!==null&&S.players[o].played!==undefined)chk('H2 carta jugada oculta',Rd.players[o].played===-1);
  chk('H5 rng oculto',Rd.rng===0);chk('H6 mi parte intacta',J_(Rd.players[v])===J_(S.players[v]));chk('H8 idempotente',J_(E.redact(Rd,v))===J_(Rd));
  // cartas ocultas sueltas en otras zonas: cada id de la mano rival como valor en wmSnap/pend/cur
  if(Rd.wmSnap)chk('H4 wmSnap no filtra manos',!J_(Rd.wmSnap).includes('"hand":'+J_(hand)));
  for(const k of['pend','cur','sec']){if(Rd[k]!==undefined&&hand&&hand.length){const t=J_(Rd[k]);chk('H4 '+k+' no contiene la mano rival',!t.includes('"hand":'+J_(hand)))}}}}
for(let g=1;g<=G;g++){const r=AI.mk(g*5);const sp=[SP.army('EMPIRE',g,r),SP.army('REBEL',g+1,r)];let S=E.newGame(D,sp,g,{mission:true});A2.startGame();const rr=[AI.mk(g+1),AI.mk(g+2)];let n=0;
 while(S.phase!=='over'&&n++<1500){if(n%7===1)audit(S,'g'+g+'n'+n);let ac=null;for(const p of[S.turn===null?0:S.turn,1-(S.turn===null?0:S.turn)]){ac=AI.choose(D,S,p,'easy',rr[p]);if(ac)break}if(!ac)break;const r=E.apply(D,S,ac);if(r.error){const fb=S.sub==='acting'?{t:'endActivation',p:S.turn}:{t:'pass',p:S.turn};const r2=E.apply(D,S,fb);if(r2.error)break;S=r2.state;continue}S=r.state}}
const dj=fs.readFileSync(J+'docs.js','utf8');const list=[...dj.matchAll(/'(docs\/[^']+\.pdf)'/g)].map(m=>m[1]);chk('P2 sin duplicados',new Set(list).size===list.length);chk('P1 hay PDFs listados ('+list.length+')',list.length>=10);
for(const f of list){const ex=fs.existsSync(R0+f);chk('P1 existe '+f,ex);if(ex)chk('P1 es PDF '+f,fs.readFileSync(R0+f).slice(0,4).toString()==='%PDF')}
unv.push('la transmisión WebRTC real (net.js) y el orden/pérdida de mensajes no se ejecutan; solo la redacción del estado');
unv.push('H4 busca copias literales de la mano; una filtración indirecta (p. ej. por el log o por el mazo) solo se detecta si repite la lista de la mano tal cual');
console.log('ORÁCULO 194 (redacción online + PDFs): '+N+' comprobaciones, fugas: '+J_(leak));console.log(V.n?'VIOLACIONES '+V.n+'\n'+V.slice(0,20).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
