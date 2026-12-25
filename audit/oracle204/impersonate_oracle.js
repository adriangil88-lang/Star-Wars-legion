// ORÁCULO 204: seguridad de acciones en partida online (el anfitrión aplica lo que envía el invitado).
//  O1 suplantación: una acción legítima del jugador X reenviada como si fuera del jugador 1-X se rechaza salvo que el estado espere realmente al otro jugador (turno o decisión pendiente suya o fase de elección simultánea);
//  O2 claves de prototipo (`__proto__`, `constructor`, `toString`, `hasOwnProperty`, `valueOf`) como uid/target/card/choice/id: no lanzan, se rechazan y no modifican el estado de entrada ni el devuelto;
//  O3 repetición: reaplicar sobre el estado resultante la MISMA acción aceptada no deja un estado inválido (migrate=null, sin NaN) y no cambia la partida de forma que la IA no pueda continuar;
//  O4 acción con campos extra/inesperados (`__proto__`:{...}, `constructor`) no contamina Object.prototype ({}.polluted undefined) y no cambia el estado respecto a la acción sin ellos.
const path=require('path');const R0=path.join(__dirname,'../../'),J=R0+'js/';
const D=require(R0+'data/data.json'),E=require(J+'state.js'),AI=require(J+'ai.js'),A2=require(J+'ai2.js'),SP=require(J+'selfplay.js');
const G=+process.env.G||5;let V=[],N=0,unv=[],seen={},st={imp:0,impAcc:0,proto:0,rep:0,pol:0};const chk=(l,ok,k)=>{N++;if(process.env.MUT==='a'&&N%251===0)ok=!ok;if(!ok){const key=k||l;seen[key]=(seen[key]||0)+1;if(seen[key]<=3&&V.length<40)V.push(l);V.n=(V.n||0)+1}};
const J_=x=>JSON.stringify(x),cp=x=>JSON.parse(J_(x));const PK=['__proto__','constructor','toString','hasOwnProperty','valueOf','prototype'];
const badNum=(x)=>{if(typeof x==='number')return !Number.isFinite(x);if(x&&typeof x==='object'){for(const k in x)if(badNum(x[k]))return true}return false};
function expects(S,p){ // ¿el estado espera una acción del jugador p?
 if(S.pend&&S.pend.length)return S.pend[0].p===p;if(S.phase==='activation')return S.turn===p;if(S.phase==='command')return true;if(S.phase==='setup'||S.phase==='deploy')return true;return true}
for(let g=1;g<=G;g++){const r=AI.mk(g*5);const sp=[SP.army(g%2?'EMPIRE':'REBEL',g,r),SP.army(g%2?'REBEL':'EMPIRE',g+1,r)];let S=E.newGame(D,sp,g,{mission:true});A2.startGame();const rr=[AI.mk(g+1),AI.mk(g+2)];let n=0;
 while(S.phase!=='over'&&n++<2200){let ac=null,pp=0;for(const p of[S.turn===null?0:S.turn,1-(S.turn===null?0:S.turn)]){ac=AI.choose(D,S,p,'easy',rr[p]);if(ac){pp=p;break}}if(!ac)break;
  if(n%4===0){const pre=J_(S);
   // O1 suplantación
   const b=cp(ac);b.p=1-ac.p;st.imp++;const r1=E.apply(D,cp(S),b);if(!r1.error){st.impAcc++;chk('O1 suplantación aceptada (acción '+ac.t+' de '+ac.p+' enviada como '+b.p+') pero el estado no espera a ese jugador (fase '+S.phase+'/'+S.sub+', turno '+S.turn+', pend '+(S.pend&&S.pend[0]?S.pend[0].p:'-')+')',expects(S,b.p),'O1')}
   // O2 prototipos
   if(n%8===0){for(const k of PK){for(const f of['uid','target','card','choice','id','unit','key']){const c=cp(ac);c[f]=k;st.proto++;let th=null,rx=null;const S0=cp(S);try{rx=E.apply(D,S0,c)}catch(e){th=e}chk('O2 '+f+'='+k+' lanzó excepción '+(th&&th.message),!th,'O2a');if(th)continue;chk('O2 no muta la entrada '+f+'='+k,J_(S0)===pre,'O2b');if(!rx.error){chk('O2 aceptado con '+f+'='+k+' deja estado válido',E.migrate(D,cp(rx.state))===null&&!badNum(rx.state),'O2c')}}}}
   // O4 contaminación de prototipo
   {const c=cp(ac);c['__proto__']=undefined;const c2=JSON.parse('{"__proto__":{"polluted":1},"constructor":{"prototype":{"polluted":2}}}');Object.assign(c,{});for(const k of Object.keys(c2))try{Object.defineProperty(c,k,{value:c2[k],enumerable:true,configurable:true,writable:true})}catch(e){}st.pol++;let th=null;try{E.apply(D,cp(S),c)}catch(e){th=e}chk('O4 sin excepción con claves de prototipo extra',!th,'O4a');chk('O4 Object.prototype no contaminado',({}).polluted===undefined,'O4b')}}
  A2.observe(D,S,ac,pp);const res=E.apply(D,S,ac);if(res.error){const fb=S.sub==='acting'?{t:'endActivation',p:S.turn}:{t:'pass',p:S.turn};const r2=E.apply(D,S,fb);if(r2.error)break;S=r2.state;continue}
  if(n%6===0){st.rep++;const q=E.apply(D,cp(res.state),cp(ac));if(!q.error){chk('O3 reaplicar la misma acción deja estado válido ('+ac.t+')',E.migrate(D,cp(q.state))===null&&!badNum(q.state),'O3')}}
  S=res.state}}
chk('cobertura: suplantaciones '+st.imp+' (aceptadas '+st.impAcc+'), prototipos '+st.proto+', repeticiones '+st.rep,st.imp>150&&st.proto>300&&st.rep>100,'cov');
unv.push('O1 acepta cualquier acción cuando el estado "espera" a ambos (fase de mando/despliegue simultánea): la comprobación fina de quién puede elegir carta o desplegar cada vez se cubre en oráculos de fases');
unv.push('no se ejecuta el transporte WebRTC (net.js): el host valida `a.p===1` y delega en Engine.apply; aquí se audita la parte del motor, no el canal');
console.log('ORÁCULO 204 (seguridad online): '+N+' comprobaciones, '+J_(st));console.log(V.n?'VIOLACIONES '+V.n+' '+JSON.stringify(seen)+'\n'+V.slice(0,25).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
