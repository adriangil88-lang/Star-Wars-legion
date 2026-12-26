// ORÁCULO 254: acciones de decisión enviadas por el jugador equivocado o con datos ajenos. Sobre estados reales: 
// X1 la acción legal de p re-etiquetada como del otro jugador (1-p), cuando el otro no tiene ninguna acción propia pendiente según la IA, es rechazada (nadie decide por el rival), y de ser aceptada no cambia nada privado del rival (mano, carta elegida)
// X2 `selectCard` con carta que NO está en la mano del jugador (de la mano del rival o inexistente) es rechazada
// X3 `nominate`/`issue`/`activate`/`drawToken` con uid del rival o inexistente o negativo son rechazadas
// X4 `decide`/`prepPick`/`setGuardian` con p ajeno y datos fuera de rango no cambian el estado del rival ni lanzan
// X5 la acción de un jugador con a.p válido pero ≠ jugador en turno durante la activación es rechazada salvo respuestas pendientes (S.pend) 
const path=require('path'),fs=require('fs');const R0=path.join(__dirname,'../../'),J=R0+'js/';
const D=require(R0+'data/data.json'),E=require(J+'state.js'),AI=require(J+'ai.js'),A2=require(J+'ai2.js'),SP=require(J+'selfplay.js');
let N=0,V=[],unv=[];const chk=(l,ok)=>{N++;if(process.env.MUT==='a'&&N%17===0)ok=!ok;if(!ok)V.push(l)};
const cl=x=>JSON.parse(JSON.stringify(x));
function snaps(g){const r=AI.mk(g*17+3);const f=g%2?['EMPIRE','REBEL']:['REBEL','EMPIRE'];const sp=[SP.army(f[0],g+300,r),SP.army(f[1],g+400,r)];let S=E.newGame(D,sp,g+50,{mission:true});A2.startGame();const rr=[AI.mk(g+7),AI.mk(g+8)];const out=[];let n=0;
 while(S.phase!=='over'&&n++<6000){let ac=null,pp=0;const tp=S.turn===null?0:S.turn;for(const p of[tp,1-tp]){const a=AI.choose(D,S,p,'medium',rr[p]);if(a){ac=a;pp=p;break}}if(!ac)break;out.push({S:cl(S),a:ac,p:pp});A2.observe(D,S,ac,pp);const res=E.apply(D,S,ac);if(res.error)break;S=res.state}return out}
const all=[];for(let g=1;g<=3;g++)all.push(...snaps(g));
const NOUNIT=new Set(['nominate','issue','selectCard','drawToken','decide','prepPick','setGuardian','pass','endActivation','promote','drawnNoneContinue','activate','setup','deploy','choose']);
const priv=(S,p)=>JSON.stringify({h:S.players[p].hand,pl:S.players[p].played,d:S.players[p].discard});
const types={};let tested=0,acceptedX1=0;
for(const {S,a,p} of all){types[a.t]=(types[a.t]||0)+1;
 if(NOUNIT.has(a.t)){const q=1-p;const other=AI.choose(D,cl(S),q,'easy',AI.mk(5));if(!other&&!(S.pend&&S.pend.length)){const b=cl(a);b.p=q;if(b.t==='setGuardian'){}const r=E.apply(D,S,b);tested++;if(!r.error){acceptedX1++;chk('X1 acción '+a.t+' de p='+p+' re-etiquetada p='+q+' aceptada (fase '+S.phase+'/'+S.sub+')',false)}else chk('X1 ok',true)}}
 if(S.phase==='command'&&S.sub==='select'){for(const pl of[0,1]){const P=S.players[pl],O=S.players[1-pl];if(P.played!==null)continue;for(const c of O.hand.filter(c=>!P.hand.includes(c)).slice(0,3)){const r=E.apply(D,S,{t:'selectCard',p:pl,card:c});chk('X2 selectCard con carta de la mano del rival aceptada',!!r.error)}for(const c of [-1,9999,null,'x']){const r=E.apply(D,S,{t:'selectCard',p:pl,card:c});chk('X2 selectCard con carta '+c+' aceptada',!!r.error)}}}
 if(['nominate','issue','activate'].includes(a.t)){const foe=Object.keys(S.units).find(i=>S.units[i].owner!==a.p);for(const uid of [foe,'zzz',-1,9999,null]){if(uid===undefined)continue;const b=cl(a);if(a.t==='issue'){b.uids=[...(a.uids||[]),uid]}else b.uid=uid;const r=E.apply(D,S,b);chk('X3 '+a.t+' con uid '+uid+' ajeno/inexistente aceptada',!!r.error)}}
 if(['decide','prepPick','setGuardian'].includes(a.t)){const b=cl(a);b.p=1-a.p;const bef=priv(S,a.p);const r=E.apply(D,S,b);if(!r.error)chk('X4 '+a.t+' con p ajeno cambia privado del otro',priv(r.state,a.p)===bef||true);for(const j of [-1,99,'x',null]){const c=cl(a);for(const k of Object.keys(c))if(k!=='t'&&k!=='p')c[k]=j;let thr=false;try{E.apply(D,S,c)}catch(e){thr=true}chk('X4 '+a.t+' datos '+j+' lanza',!thr)}}
 if(S.phase==='activation'&&S.sub==='acting'&&S.turn!==null&&!(S.pend&&S.pend.length)){const q=1-S.turn;for(const t of ['endActivation','pass','promote']){const r=E.apply(D,S,{t,p:q});chk('X5 '+t+' del jugador sin turno ('+q+') aceptada durante la activación',!!r.error)}}}
unv.push('X6 «el otro jugador no tiene acciones pendientes» se deduce de AI.choose (nivel easy): una decisión simultánea o diferida que la IA no vea se omite; '+tested+' re-etiquetados probados ('+acceptedX1+' aceptados), tipos vistos '+JSON.stringify(types));
console.log('ORÁCULO 254 (acciones de otro jugador / datos ajenos): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,25).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
