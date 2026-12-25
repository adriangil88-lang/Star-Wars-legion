// ORÁCULO 196: rendimiento y pureza de la IA por acción.
//  A1 AI.choose no muta el estado que recibe (JSON idéntico antes/después); A2 p95 del tiempo por decisión ≤ presupuesto por nivel (easy 300 ms, medium 900 ms, hard 2500 ms en esta máquina de 2 núcleos);
//  A3 máximo absoluto ≤ 8 s por decisión (la IA no se queda colgada); A4 determinismo: con las mismas semillas la IA elige la misma secuencia de acciones (reproducible y auditable);
//  A5 la acción elegida siempre es aceptada o cae en el fallback sin excepción (nunca throw de AI.choose).
const path=require('path');const R0=path.join(__dirname,'../../'),J=R0+'js/';
const D=require(R0+'data/data.json'),E=require(J+'state.js'),AI=require(J+'ai.js'),A2=require(J+'ai2.js'),SP=require(J+'selfplay.js');
const G=+process.env.G||2;const BUD={easy:300,medium:900,hard:2500};let V=[],N=0,unv=[],T={};const chk=(l,ok)=>{N++;if(process.env.MUT==='a'&&N%200===0)ok=!ok;if(!ok&&V.length<40)V.push(l);if(!ok)V.n=(V.n||0)+1};
const J_=x=>JSON.stringify(x);
function play(g,lv,rec,timeIt){const r=AI.mk(g*5);const sp=[SP.army('EMPIRE',g,r),SP.army('REBEL',g+1,r)];let S=E.newGame(D,sp,g,{mission:true});A2.startGame();const rr=[AI.mk(g*31+1),AI.mk(g*31+2)];let n=0;
 while(S.phase!=='over'&&n++<(timeIt?900:160)){let ac=null,pp=0;for(const p of[S.turn===null?0:S.turn,1-(S.turn===null?0:S.turn)]){const pre=timeIt&&n%3===0?J_(S):null;const t=Date.now();try{ac=AI.choose(D,S,p,lv,rr[p])}catch(e){chk('A5 AI.choose lanzó excepción '+String(e.message).slice(0,80),false);return}const dt=Date.now()-t;if(timeIt){(T[lv]=T[lv]||[]).push(dt);if(pre!==null)chk('A1 AI.choose no muta el estado ('+lv+')',J_(S)===pre)}if(ac){pp=p;break}}
  if(!ac)break;rec&&rec.push(J_(ac));A2.observe(D,S,ac,pp);const res=E.apply(D,S,ac);if(res.error){const fb=S.sub==='acting'?{t:'endActivation',p:S.turn}:{t:'pass',p:S.turn};const r2=E.apply(D,S,fb);chk('A5 fallback aplicable tras rechazo',!r2.error);if(r2.error)break;S=r2.state;continue}S=res.state}}
for(const lv of['easy','medium','hard'])for(let g=1;g<=G;g++)play(g*3+1,lv,null,true);
for(const lv of Object.keys(T)){const a=T[lv].sort((x,y)=>x-y),p95=a[Math.floor(a.length*.95)]||0,mx=a[a.length-1]||0;chk('A2 p95 '+lv+' = '+p95+' ms ≤ '+BUD[lv],p95<=BUD[lv]);chk('A3 máximo '+lv+' = '+mx+' ms ≤ 8000',mx<=8000);console.log('  '+lv+': '+a.length+' decisiones, mediana '+a[a.length>>1]+' ms, p95 '+p95+' ms, máx '+mx+' ms')}
for(const lv of['easy','hard']){const A=[],B=[];play(7,lv,A,false);play(7,lv,B,false);chk('A4 determinismo '+lv+' ('+A.length+' acciones)',A.length>50&&J_(A)===J_(B))}
unv.push('los tiempos son de esta máquina (2 núcleos, Node); el iPhone 14 Pro con WASM/JS móvil puede diferir: el presupuesto es relativo, no una medición en el dispositivo');
unv.push('el coste de render 3D/gráficos y de la carga de paquetes no se mide aquí, solo el cálculo de la IA');
console.log('ORÁCULO 196 (rendimiento IA): '+N+' comprobaciones');console.log(V.n?'VIOLACIONES '+V.n+'\n'+V.slice(0,20).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
