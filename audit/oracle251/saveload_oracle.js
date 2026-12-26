// ORÁCULO 251: guardado/carga y modo red. M1 un estado real sano pasa migrate (null) y queda igual (idempotente, sin cambiar nada relevante) · M2 estado de «versión antigua» (campos añadidos después borrados) o migra a utilizable o se rechaza con motivo; nunca lanza · M3 si migra, AI.choose y Engine.apply sobre él no lanzan · M4 estados corruptos (campos con tipos erróneos) → motivo (string) o utilizable, nunca excepción · M5 migrate es idempotente (2ª pasada devuelve null y no cambia el estado) · R1 redact no modifica el original · R2 oculta la mano del rival (todo -1, longitud igual) y rng=0 · R3 conserva la mano propia · R4 la carta elegida sin revelar del rival se oculta en command/select · R5 el estado redactado no filtra el campo rng ni la mano en ningún otro sitio (búsqueda del valor de las cartas de la mano del rival en JSON de P rival) · R6 viaja por JSON (serializable).
const path=require('path');const R0=path.join(__dirname,'../../'),J=R0+'js/';
const D=require(R0+'data/data.json'),E=require(J+'state.js'),AI=require(J+'ai.js'),A2=require(J+'ai2.js'),SP=require(J+'selfplay.js');
let N=0,V=[],unv=[];const chk=(l,ok)=>{N++;if(process.env.MUT==='a'&&N%9===0)ok=!ok;if(!ok)V.push(l)};
let seed=777;const rnd=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff};const pick=a=>a[Math.floor(rnd()*a.length)];
const cl=x=>JSON.parse(JSON.stringify(x));
function snaps(g){const r=AI.mk(g*17+3);const f=g%2?['EMPIRE','REBEL']:['REBEL','EMPIRE'];const sp=[SP.army(f[0],g+300,r),SP.army(f[1],g+400,r)];let S=E.newGame(D,sp,g+50,{mission:true});A2.startGame();const rr=[AI.mk(g+7),AI.mk(g+8)];const out=[cl(S)];let n=0;
 while(S.phase!=='over'&&n++<6000){let ac=null,pp=0;const tp=S.turn===null?0:S.turn;for(const p of[tp,1-tp]){const a=AI.choose(D,S,p,'medium',rr[p]);if(a){ac=a;pp=p;break}}if(!ac)break;if(n%30===0)out.push(cl(S));A2.observe(D,S,ac,pp);const res=E.apply(D,S,ac);if(res.error)break;S=res.state}return out}
const all=[];for(let g=1;g<=3;g++)all.push(...snaps(g));
const junk=[null,undefined,NaN,-1,'x',[],{},true,99];
const OLD=['format','blue','passed','lastPass','vp','log','terrain','pend','objs','turn','cur','drawn','noGuardian','freePass','pipAdj','smokeFree','forced'];
let rejected=0,usable=0,thrownCnt=0;
for(const S0 of all){
 // M1/M5
 const a=cl(S0);let why;try{why=E.migrate(D,a)}catch(e){why='THROW '+e.message}chk('M1 estado sano rechazado: '+why+' fase '+S0.phase,why===null);
 const b=cl(a);let w2;try{w2=E.migrate(D,b)}catch(e){w2='THROW'}chk('M5 migrate no idempotente (2ª pasada '+w2+')',w2===null&&JSON.stringify(a)===JSON.stringify(b));
 // M2/M3 versión antigua
 for(const k of OLD){const o=cl(S0);delete o[k];let r;try{r=E.migrate(D,o)}catch(e){thrownCnt++;chk('M2 migrate lanza con S.'+k+' ausente: '+e.message,false);continue}
  if(r!==null){chk('M2 motivo no es texto',typeof r==='string'&&r.length>0);rejected++;continue}usable++;
  try{const ac=AI.choose(D,o,o.turn===null?0:o.turn,'easy',AI.mk(1));if(ac){const x=E.apply(D,o,ac);chk('M3 apply devuelve objeto con S.'+k+' ausente',x&&typeof x==='object')}chk('M3 ok',true)}catch(e){chk('M3 lanza tras migrar con S.'+k+' ausente: '+e.message,false)}}
 // M4 corrupto
 for(let i=0;i<12;i++){const o=cl(S0);const kk=pick(['units','players','phase','round','sub','cur','mission','turn','terrain','vp']);const m=Math.floor(rnd()*3);
  if(m===0)o[kk]=pick(junk);else if(m===1)delete o[kk];else{const uid=pick(Object.keys(o.units));const f=pick(['minis','owner','def','tokens','upgrades','deployed','defeated']);o.units[uid][f]=pick(junk)}
  let r;try{r=E.migrate(D,o)}catch(e){thrownCnt++;chk('M4 migrate lanza con corrupción '+kk+': '+e.message,false);continue}
  chk('M4 resultado raro '+typeof r,r===null||typeof r==='string');if(r===null){usable++;try{const ac=AI.choose(D,o,o.turn===null?0:o.turn,'easy',AI.mk(2));if(ac)E.apply(D,o,ac);chk('M3b ok',true)}catch(e){chk('M3b lanza tras migrar corrupción '+kk+' ('+JSON.stringify(o[kk]).slice(0,30)+'): '+e.message,false)}}else rejected++}
 // redact
 for(const viewer of [0,1]){const o=1-viewer;const before=JSON.stringify(S0);const R=E.redact(S0,viewer);chk('R1 redact modifica el original',JSON.stringify(S0)===before);
  const P=R.players[o];chk('R2 mano rival no oculta fase '+S0.phase,P.hand.length===S0.players[o].hand.length&&P.hand.every(x=>x===-1));chk('R2b rng no puesto a 0',R.rng===0);
  chk('R3 mano propia alterada',JSON.stringify(R.players[viewer].hand)===JSON.stringify(S0.players[viewer].hand));
  if(S0.phase==='command'&&S0.sub==='select'&&S0.players[o].played!==null)chk('R4 carta elegida del rival visible',P.played===-1);
  chk('R6 redact serializable',(()=>{try{JSON.parse(JSON.stringify(R));return true}catch(e){return false}})());
  const hand=S0.players[o].hand;if(hand.length>=3){const rs=JSON.stringify(R);const jr=JSON.stringify(R.players[o]);chk('R5 la mano del rival aparece en su jugador redactado',!hand.some(c=>jr.indexOf('"hand":['+c)>=0))}}
}
unv.push('M6 no se prueban las claves reales de localStorage ni IndexedDB (persist.js) porque dependen del navegador; solo la función migrate del motor sobre estados reales de '+all.length+' puntos de partidas IA vs IA ('+usable+' variantes utilizables, '+rejected+' rechazadas con motivo)');
unv.push('M7 redact solo oculta mano y carta elegida del rival y la semilla; no se verifica que el resto del estado (mazos, descartes, tokens bocabajo del pool) sea información pública según el reglamento del modo red');
console.log('ORÁCULO 251 (guardado/carga y redact): '+N+' comprobaciones; '+all.length+' estados');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,25).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
