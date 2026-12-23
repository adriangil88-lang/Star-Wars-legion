// ORÁCULO 38 — Persistencia y reproducibilidad: guardar/cargar (JSON), repetición de partida (REC base+acciones), partida en red (dos pares con el mismo flujo de acciones),
// independencia de Math.random/Date y tamaño del guardado. Propiedades derivadas de lo que la app promete (play.js: guardar en localStorage hasta 5 ranuras, repetición, deshacer; net.js: acciones por WebRTC).
// No dependen de reglas concretas: «estado = función pura de (estado inicial, flujo de acciones)».
const fs=require('fs'),path=require('path');
const ROOT=path.resolve(__dirname,'../..');
const D=require(ROOT+'/data/data.json'),E=require(process.env.ENGINE||ROOT+'/js/state.js'),AI=require(ROOT+'/js/ai.js'),B=require(ROOT+'/js/builder.js'),A2=require(ROOT+'/js/ai2.js');
try{A2.importBrain(JSON.parse(fs.readFileSync(ROOT+'/data/ai_brain.json','utf8')))}catch(e){}
const viol=[];let cs=0;const V=(c,m)=>{if(viol.filter(x=>x.startsWith('«'+c+'»')).length<6)viol.push('«'+c+'»: '+m)};const ck=(c,ok,m)=>{cs++;if(!ok)V(c,m)};
const UNVERIFIED=['Persistencia real en localStorage/IndexedDB del navegador (persist.js): solo se prueba el contenido serializado, no el almacenamiento del dispositivo','La cuota de localStorage (≈5 MB en iOS) se compara con el tamaño medido del estado; no se mide el resto de claves de la app','Red (net.js): se prueba que dos pares con el mismo flujo de acciones convergen, no el transporte WebRTC ni la pérdida de mensajes','La repetición de la IA (decisiones) no se compara: solo el estado resultante de aplicar las mismas acciones'];
const NG=+process.env.NG||5,SEED=+process.env.SEED||23,CUT=+process.env.CUT||9;
const facs=['Empire','Rebel','Republic','Separatist'];
const h=s=>{let x=0;for(let i=0;i<s.length;i++)x=(Math.imul(x,31)+s.charCodeAt(i))|0;return x};
const mkGame=(g,seed)=>{const r=AI.mk(seed*100003+g*977);const fa=facs[g%4],fb=facs[(g+1+((g>>2)%3))%4];
 const mk=f=>{const a=B.gen(D,f,'standard',0,r);return {faction:f,traitRec:null,bf:null,units:a.units.map(e=>({id:e.id,upgrades:(e.upgrades||[]).slice()})),hand:AI.buildHand(D,f,r,a.units.map(e=>e.id))}};
 return {S:E.newGame(D,[mk(fa),mk(fb)],seed*1000+g,{mission:true,secondary:true}),rr:[AI.mk(g*31+1),AI.mk(g*31+2)],cfg:[mk(fa),mk(fb)]}};
// Recorre una partida con la IA y devuelve la lista de estados (JSON) y acciones
function play(g,seed){const {S:S0,rr}=mkGame(g,seed);let S=S0;A2.startGame();const acts=[],states=[JSON.stringify(S)];let n=0;const bad0=o=>{const st=[o];let k=0;while(st.length&&k++<200000){const x=st.pop();if(typeof x==='number'&&!Number.isFinite(x))return 'número no finito';if(x===undefined)return 'undefined';if(typeof x==='function'||typeof x==='symbol'||typeof x==='bigint')return 'valor no JSON';if(x&&typeof x==='object'){if(x instanceof Map||x instanceof Set||x instanceof Date)return 'objeto no JSON';for(const v of Object.values(x))st.push(v)}}return null};
 while(S.phase!=='over'&&n++<2200){let a=null,pp=0;const t=S.turn===null?0:S.turn;for(const p of[t,1-t]){a=AI.choose(D,S,p,'easy',rr[p]);if(a){pp=p;break}}
  if(!a)break;A2.observe(D,S,a,pp);const res=E.apply(D,S,a);if(res.error)break;acts.push(a);S=res.state;if(n%CUT===0){const b=bad0(S);ck('S1',!b,'g'+g+' paso '+n+': el estado en memoria contiene '+b)}states.push(JSON.stringify(S))}
 return {S,acts,states,S0:states[0]}}
const replay=(S0json,acts,from,to)=>{let S=JSON.parse(S0json),out=[];for(let i=from;i<to&&i<acts.length;i++){const r=E.apply(D,S,acts[i]);if(r.error)return {err:r.error,i};S=r.state;out.push(JSON.stringify(S))}return {S,out}};
let maxSize=0,tot=0;
for(let g=0;g<NG;g++){
 const P=play(g,SEED);const N=P.acts.length;ck('G',N>200,'g'+g+' partida demasiado corta: '+N);
 // S1 el estado completo es serializable sin pérdida (lo que se guarda en localStorage)
 for(let i=0;i<P.states.length;i+=Math.max(1,CUT)){const s=P.states[i];ck('S1',JSON.stringify(JSON.parse(s))===s,'g'+g+' paso '+i+': JSON no es estable (ida y vuelta cambia el estado)');
  ck('S1',!/undefined|NaN|Infinity/.test(s)&&!/"_D"|"_rnd"/.test(s),'g'+g+' paso '+i+': el estado serializado contiene referencias internas o valores no JSON');maxSize=Math.max(maxSize,s.length);tot++}
 // S2 reanudar desde un guardado intermedio da el mismo final que seguir sin guardar
 for(const frac of[0.1,0.35,0.6,0.85]){const k=Math.floor(N*frac);const saved=JSON.stringify(JSON.parse(P.states[k]));const r=replay(saved,P.acts,k,N);
  ck('S2',!r.err,'g'+g+' reanudar desde '+k+' falló en la acción '+(r.i)+': '+r.err);if(!r.err)ck('S2',h(JSON.stringify(r.S))===h(P.states[N])&&JSON.stringify(r.S)===P.states[N],'g'+g+' reanudar desde el paso '+k+' no reproduce el estado final')}
 // S3 repetición completa (REC): estado inicial + acciones ⇒ cada estado intermedio idéntico
 {const r=replay(P.S0,P.acts,0,N);ck('S3',!r.err,'g'+g+' repetición falló: '+r.err);if(!r.err){let bad=-1;for(let i=0;i<N;i++)if(r.out[i]!==P.states[i+1]){bad=i;break}ck('S3',bad<0,'g'+g+' la repetición diverge en el paso '+bad)}}
 // S4 red: dos pares independientes (cada uno con su copia JSON del inicio) convergen paso a paso
 {let A=JSON.parse(P.S0),Bq=JSON.parse(P.S0),div=-1;for(let i=0;i<N;i++){const ra=E.apply(D,A,P.acts[i]),rb=E.apply(D,Bq,JSON.parse(JSON.stringify(P.acts[i])));if(ra.error||rb.error){div=i;break}A=ra.state;Bq=rb.state;if(i%25===0&&JSON.stringify(A)!==JSON.stringify(Bq)){div=i;break}}
  ck('S4',div<0&&JSON.stringify(A)===JSON.stringify(Bq),'g'+g+' los dos pares divergen en el paso '+div)}
 // S5 independencia del entorno: Math.random y Date.now alterados no cambian el resultado
 {const R0=Math.random,D0=Date.now;let c=0;Math.random=()=>{c++;return 0.123456789};Date.now=()=>1;let r;try{r=replay(P.S0,P.acts,0,N)}finally{Math.random=R0;Date.now=D0}
  ck('S5',!r.err&&JSON.stringify(r.S)===P.states[N],'g'+g+' el resultado depende de Math.random/Date.now ('+(r.err||'estado distinto')+')');
  Math.random=()=>{throw new Error('Math.random')};let thrown=null;try{replay(P.S0,P.acts,0,Math.min(N,400))}catch(e){thrown=e}finally{Math.random=R0}
  ck('S5',!thrown,'g'+g+' el motor llama a Math.random durante apply (no reproducible en red): '+(thrown&&thrown.message))}
 // S6 la acción se puede enviar por red: JSON-serializable sin pérdida
 ck('S6',P.acts.every(a=>JSON.stringify(JSON.parse(JSON.stringify(a)))===JSON.stringify(a)),'g'+g+' alguna acción no sobrevive a JSON');
 // S7 los eventos del apply también (se difunden en red / se muestran)
 {let S=JSON.parse(P.S0),bad=0;for(let i=0;i<Math.min(N,300);i++){const r=E.apply(D,S,P.acts[i]);if(JSON.stringify(JSON.parse(JSON.stringify(r.events||[])))!==JSON.stringify(r.events||[]))bad++;S=r.state}ck('S7',bad===0,'g'+g+' '+bad+' acciones devuelven eventos no serializables')}
}
// S8 tamaño: 6 guardados (SAVEK + 5 ranuras) deben caber en la cuota de localStorage de iOS (~5 MB = 5·10^6 caracteres UTF-16 ⇒ 2,5 M caracteres)
ck('S8',maxSize*6<2500000,'el estado serializado mide '+maxSize+' caracteres; 6 copias superan la cuota de localStorage (2,5 M)');
if(process.env.LIST)console.log('UNVERIFIED:\n - '+UNVERIFIED.join('\n - '));
console.log('ORÁCULO 38 persistencia y reproducibilidad : '+cs+' comprobaciones (estado máximo '+maxSize+' car.)');
console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.join('\n'):'SIN VIOLACIONES');
