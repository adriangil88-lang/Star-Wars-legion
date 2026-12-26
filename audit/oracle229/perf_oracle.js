// ORÁCULO 229: rendimiento y tamaño. Partidas IA vs IA en 'hard' (la más cara). F1 ninguna decisión de la IA tarda más de LIMIT_MS (2000 ms en este entorno; el móvil es ~3–5× más lento → UNVERIFIED) · F2 mediana de decisión < 150 ms · F3 el estado serializado (JSON) no supera 1,5 MB en ningún momento · F4 el crecimiento del estado es acotado: tamaño final ≤ 3× el tamaño tras la ronda 1 · F5 apply() mediano < 25 ms · F6 la historia/registro del estado no supera 5000 entradas.
const path=require('path');const R0=path.join(__dirname,'../../'),J=R0+'js/';
const D=require(R0+'data/data.json'),E=require(J+'state.js'),AI=require(J+'ai.js'),A2=require(J+'ai2.js'),SP=require(J+'selfplay.js');
const G=+process.env.G||3,LIMIT_MS=+process.env.LIMIT_MS||2000;let N=0,V=[],unv=[];const chk=(l,ok)=>{N++;if(process.env.MUT==='a'&&N%3===0)ok=!ok;if(!ok)V.push(l)};
const med=a=>{const s=a.slice().sort((x,y)=>x-y);return s[Math.floor(s.length/2)]||0};
let worst=0,allAI=[],allAP=[],maxJ=0;
for(let g=1;g<=G;g++){const r=AI.mk(g*17+3);const f=g%2?['EMPIRE','REBEL']:['REBEL','EMPIRE'];const sp=[SP.army(f[0],g+500,r),SP.army(f[1],g+600,r)];let S=E.newGame(D,sp,g+70,{mission:true});A2.startGame();const rr=[AI.mk(g+31),AI.mk(g+32)];
 let n=0,size1=null,mx=0,maxLog=0;const ai=[],ap=[];
 while(S.phase!=='over'&&n++<6000){let ac=null,pp=0;const tp=S.turn===null?0:S.turn;const t0=process.hrtime.bigint();for(const p of[tp,1-tp]){const a=AI.choose(D,S,p,'hard',rr[p]);if(a){ac=a;pp=p;break}}const t1=process.hrtime.bigint();if(!ac)break;
  A2.observe(D,S,ac,pp);const t2=process.hrtime.bigint();const res=E.apply(D,S,ac);const t3=process.hrtime.bigint();if(res.error)break;
  const dt=Number(t1-t0)/1e6;ai.push(dt);ap.push(Number(t3-t2)/1e6);worst=Math.max(worst,dt);S=res.state;
  if(n%30===0){const sz=JSON.stringify(S).length;mx=Math.max(mx,sz);if(size1===null&&S.round>=2)size1=sz;for(const k of ['log','history','events','hist'])if(Array.isArray(S[k]))maxLog=Math.max(maxLog,S[k].length)}}
 const fin=JSON.stringify(S).length;maxJ=Math.max(maxJ,mx,fin);allAI.push(...ai);allAP.push(...ap);
 chk('F3 tamaño máx g'+g+' '+(mx/1e6).toFixed(2)+' MB',mx<1.5e6&&fin<1.5e6);if(size1)chk('F4 crecimiento g'+g+' ('+(size1/1e3|0)+' KB → '+(fin/1e3|0)+' KB)',fin<=3*size1);chk('F6 log g'+g+' ('+maxLog+')',maxLog<=5000)}
chk('F1 peor decisión IA '+worst.toFixed(0)+' ms ≤ '+LIMIT_MS,worst<=LIMIT_MS);chk('F2 mediana decisión IA '+med(allAI).toFixed(1)+' ms',med(allAI)<150);chk('F5 mediana apply '+med(allAP).toFixed(2)+' ms',med(allAP)<25);
unv.push('F1 tiempos medidos en este servidor (Node); en iPhone 14 Pro y tabletas serán distintos: no hay medición en dispositivo real');
console.log('ORÁCULO 229 (rendimiento): '+N+' comprobaciones; decisiones '+allAI.length+'; peor IA '+worst.toFixed(0)+' ms, mediana IA '+med(allAI).toFixed(1)+' ms, mediana apply '+med(allAP).toFixed(2)+' ms, estado máx '+(maxJ/1e6).toFixed(2)+' MB');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,20).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
