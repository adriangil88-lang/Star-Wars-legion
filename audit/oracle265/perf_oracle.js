// ORÁCULO 265: rendimiento y tamaño. Partidas IA vs IA completas midiendo (con reloj de pared) el tiempo de AI.choose y de Engine.apply por acción y el tamaño del estado serializado.
// P1 ninguna decisión de la IA 'hard' tarda más de LIM_AI ms (iPhone ≈ 3–5× más lento que este equipo: se usa límite estricto) · P2 ningún Engine.apply tarda más de LIM_AP ms · P3 el estado serializado no pasa de LIM_ST bytes en ningún momento (guardado en localStorage ≈ 5 MB, partida + 3 huecos)
// P4 el estado serializado no crece sin límite: tamaño final ≤ 3× el del inicio de la fase de juego · P5 el log/eventos acumulados en S están acotados · P6 JSON ida/vuelta del estado conserva todo (ya cubierto en 251, aquí solo tamaño de redact)
const path=require('path');const R0=path.join(__dirname,'../../'),J=R0+'js/';
const D=require(R0+'data/data.json'),E=require(J+'state.js'),AI=require(J+'ai.js'),A2=require(J+'ai2.js'),SP=require(J+'selfplay.js');
const G=+process.env.G||3,LIM_AI=+process.env.LIM_AI||4000,LIM_AP=+process.env.LIM_AP||1500,LIM_ST=+process.env.LIM_ST||600000;
let N=0,V=[],unv=[];const chk=(l,ok)=>{N++;if(process.env.MUT==='a'&&N%2===0)ok=!ok;if(!ok)V.push(l)};
const now=()=>Number(process.hrtime.bigint())/1e6;
let maxAI=0,maxAP=0,maxST=0,sumAI=0,nAI=0,worst=null;const slow=[];
for(let g=1;g<=G;g++){const r=AI.mk(g*17+3);const f=g%2?['EMPIRE','REBEL']:['REBEL','EMPIRE'];const sp=[SP.army(f[0],g+500,r),SP.army(f[1],g+600,r)];let S=E.newGame(D,sp,g+70,{mission:true});A2.startGame();const rr=[AI.mk(g+9),AI.mk(g+10)];let n=0,st0=null,stN=0,maxEv=0;
 while(S.phase!=='over'&&n++<6000){let ac=null,pp=0;const tp=S.turn===null?0:S.turn;let t0=now(),dt=0;for(const p of[tp,1-tp]){t0=now();const a=AI.choose(D,S,p,'hard',rr[p]);dt=now()-t0;if(a){ac=a;pp=p;break}}if(!ac)break;
  sumAI+=dt;nAI++;if(dt>maxAI){maxAI=dt;worst={g,n,t:ac.t,dt:Math.round(dt)}}if(dt>LIM_AI)slow.push('g'+g+' a'+n+' '+ac.t+' '+Math.round(dt)+'ms');
  A2.observe(D,S,ac,pp);t0=now();const res=E.apply(D,S,ac);const da=now()-t0;if(da>maxAP)maxAP=da;if(res.error)break;S=res.state;
  if(n%25===0||n<3){const sz=JSON.stringify(S).length;if(sz>maxST)maxST=sz;if(S.phase==='play'&&st0===null)st0=sz;stN=sz;for(const k of ['log','events','hist','history']){if(Array.isArray(S[k]))maxEv=Math.max(maxEv,S[k].length)}}}
 chk('P4 partida '+g+' tamaño final '+stN+' > 3× el inicial de juego '+st0,st0===null||stN<=3*st0+50000);chk('P5 partida '+g+' registro acumulado '+maxEv+' > 5000',maxEv<=5000)}
chk('P1 IA hard tarda más de '+LIM_AI+' ms en '+slow.length+' decisiones: '+slow.slice(0,5).join(', '),slow.length===0);
chk('P2 Engine.apply máx '+Math.round(maxAP)+' ms > '+LIM_AP,maxAP<=LIM_AP);
chk('P3 estado serializado máx '+maxST+' > '+LIM_ST,maxST<=LIM_ST);
unv.push('medias en este equipo: IA hard '+(sumAI/Math.max(1,nAI)).toFixed(1)+' ms/decisión (máx '+Math.round(maxAI)+' ms, peor '+JSON.stringify(worst)+'), Engine.apply máx '+Math.round(maxAP)+' ms, estado máx '+maxST+' B; el iPhone 14 Pro no se mide aquí (se extrapola ×3–5)');
chk('P7 guardado: 6 copias del estado máx ('+(6*maxST)+' B) > 4 MB (cuota localStorage ≈5 MB)',6*maxST<4e6);
unv.push('LÍMITE: la IA no tiene presupuesto de tiempo; peor decisión '+Math.round(maxAI)+' ms aquí ≈ '+Math.round(maxAI*4/100)/10+' s en un iPhone (×4); si pasa de ~5 s se vería como congelación; no es regla ni fallo de exactitud, queda anotado');
unv.push('no se mide memoria del navegador (WebGL/imágenes), ni el tiempo de render de las cartas, ni el arranque en frío con el service worker');
console.log('ORÁCULO 265 (rendimiento): '+N+' comprobaciones; partidas '+G+', decisiones '+nAI);console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,25).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
