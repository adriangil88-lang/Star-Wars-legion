// ORÁCULO 203: robustez del motor ante acciones basura (fuzz de mutación sobre acciones reales de partidas en curso).
//  F1 Engine.apply nunca lanza (devuelve error o estado); F2 apply NO muta el estado de entrada (JSON idéntico) ni cuando acepta ni cuando rechaza;
//  F3 si acepta, el estado nuevo supera Engine.migrate (forma válida) y no contiene NaN/±Infinity/undefined en números; F4 una acción rechazada devuelve {error:string no vacío};
//  F5 las acciones con números no finitos o jugador inválido se rechazan siempre; F6 una acción de un jugador sin turno en activación (distinto de decisiones pendientes) no se acepta (no se puede actuar fuera de turno);
//  F7 tras aplicar una acción mutada aceptada, la partida sigue pudiendo jugarse 30 acciones de IA sin excepción.
const path=require('path');const R0=path.join(__dirname,'../../'),J=R0+'js/';
const D=require(R0+'data/data.json'),E=require(J+'state.js'),AI=require(J+'ai.js'),A2=require(J+'ai2.js'),SP=require(J+'selfplay.js');
const G=+process.env.G||6,M=+process.env.M||60;let V=[],N=0,unv=[],seen={},st={fz:0,acc:0,rej:0,cont:0};const chk=(l,ok,k)=>{N++;if(process.env.MUT==='a'&&N%997===0)ok=!ok;if(!ok){const key=k||l;seen[key]=(seen[key]||0)+1;if(seen[key]<=3&&V.length<40)V.push(l);V.n=(V.n||0)+1}};
const J_=x=>JSON.stringify(x),cp=x=>JSON.parse(J_(x));let seed=424242;const rnd=()=>(seed=(seed*1664525+1013904223)>>>0)/4294967296,pick=a=>a[Math.floor(rnd()*a.length)];
const BAD=[NaN,Infinity,-Infinity,-1,1e9,null,undefined,'x',{},[],true,0,2,99,-0.5];
function mutate(a,S){const b=cp(a);const ks=Object.keys(b);if(!ks.length)return {t:'zzz'};const m=Math.floor(rnd()*6);const k=pick(ks);
 if(m===0)b[k]=pick(BAD);else if(m===1)delete b[k];else if(m===2)b.p=1-(b.p===undefined?0:b.p);else if(m===3)b.t=pick(['activate','move','attack','endActivation','pass','decide','selectCard','deploy','nominate','zzz',undefined,null,5]);
 else if(m===4){const us=Object.keys(S.units);b.uid=pick(us.concat([undefined,'u999',5]))}else if(m===5)b[k]=typeof b[k]==='number'?b[k]*(rnd()<.5?-1:1e6):pick(BAD);return b}
const badNum=(x,p)=>{if(typeof x==='number')return Number.isFinite(x)?null:p;if(x===undefined)return p+' undefined';if(x&&typeof x==='object'){for(const k in x){const r=badNum(x[k],p+'/'+k);if(r)return r}}return null};
for(let g=1;g<=G;g++){const r=AI.mk(g*5);const sp=[SP.army(g%2?'EMPIRE':'REBEL',g,r),SP.army(g%2?'REBEL':'EMPIRE',g+1,r)];let S=E.newGame(D,sp,g,{mission:true});A2.startGame();const rr=[AI.mk(g+1),AI.mk(g+2)];let n=0;
 while(S.phase!=='over'&&n++<2500){let ac=null,pp=0;for(const p of[S.turn===null?0:S.turn,1-(S.turn===null?0:S.turn)]){ac=AI.choose(D,S,p,'easy',rr[p]);if(ac){pp=p;break}}if(!ac)break;
  if(n%Math.ceil(2500/(M))===0||n<6){const pre=J_(S);for(let k=0;k<6;k++){const b=mutate(ac,S);st.fz++;let r1=null,thrown=null;try{r1=E.apply(D,cp(S),b)}catch(e){thrown=e}
    chk('F1 apply lanzó excepción con '+J_(b).slice(0,80)+': '+(thrown&&String(thrown.message).slice(0,60)),!thrown,'F1');if(thrown)continue;
    const S0=cp(S);const r2=E.apply(D,S0,b);chk('F2 apply no muta la entrada ('+b.t+')',J_(S0)===pre,'F2');
    if(r2.error){st.rej++;chk('F4 error textual',typeof r2.error==='string'&&r2.error.length>0,'F4')}
    else{st.acc++;const bn=badNum(r2.state,'');chk('F3 estado aceptado sin NaN/∞/undefined ('+b.t+' '+(bn||'')+')',!bn,'F3a');if(bn&&!global.sh){global.sh=1;console.log('REPRO',J_(b),J_(ac),'phase',S.phase,S.sub,S.setupStage,'val',J_(r2.state.terrain[0]).slice(0,200))}const c=cp(r2.state);const mg=E.migrate(D,c);chk('F3 estado aceptado válido para migrate ('+mg+') con '+J_(b).slice(0,80),mg===null,'F3b');
     if(st.cont<40){st.cont++;try{let T=r2.state,k2=0;while(T&&T.phase!=='over'&&k2++<30){let a2=null;for(const p of[T.turn===null?0:T.turn,1-(T.turn===null?0:T.turn)]){a2=AI.choose(D,T,p,'easy',rr[p]);if(a2)break}if(!a2)break;const q=E.apply(D,T,a2);if(q.error){const fb=T.sub==='acting'?{t:'endActivation',p:T.turn}:{t:'pass',p:T.turn};const q2=E.apply(D,T,fb);if(q2.error)break;T=q2.state}else T=q.state}chk('F7 continuar tras acción mutada aceptada',true,'F7')}catch(e){chk('F7 excepción al continuar: '+String(e.message).slice(0,80),false,'F7')}}}
    if(typeof b.p!=='number'||(b.p!==0&&b.p!==1)||(typeof b.p==='number'&&!Number.isFinite(b.p)))chk('F5 jugador inválido rechazado ('+J_(b).slice(0,60)+')',!!r2.error,'F5a');
    if(J_(b).includes('null')===false&&Object.values(b).some(v=>typeof v==='number'&&!Number.isFinite(v)))chk('F5 número no finito rechazado',!!r2.error,'F5b')}}
  A2.observe(D,S,ac,pp);const res=E.apply(D,S,ac);if(res.error){const fb=S.sub==='acting'?{t:'endActivation',p:S.turn}:{t:'pass',p:S.turn};const r2=E.apply(D,S,fb);if(r2.error)break;S=r2.state;continue}S=res.state}}
chk('cobertura: mutaciones '+st.fz+' (aceptadas '+st.acc+', rechazadas '+st.rej+')',st.fz>300&&st.rej>200,'cov');
unv.push('las mutaciones aceptadas se juzgan solo por forma y continuidad (no se vuelve a verificar la legalidad de reglas de la acción mutada: eso lo hacen los oráculos de reglas)');
unv.push('F6 (actuar fuera de turno) no se comprueba aquí con precisión: las decisiones pendientes y las respuestas a ataques permiten actuar a quien no tiene el turno');
console.log('ORÁCULO 203 (fuzz de acciones): '+N+' comprobaciones, mutaciones '+st.fz+', aceptadas '+st.acc+', rechazadas '+st.rej);console.log(V.n?'VIOLACIONES '+V.n+' '+JSON.stringify(seen)+'\n'+V.slice(0,25).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
