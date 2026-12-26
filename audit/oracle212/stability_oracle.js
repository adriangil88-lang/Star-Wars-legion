// ORÁCULO 212: estabilidad — partidas completas IA vs IA (easy/medium/hard, semillas variadas) sin excepciones ni acciones rechazadas de la IA.
// S1 la IA nunca propone una acción que el motor rechace (salvo cierre de seguridad) · S2 el motor no lanza excepciones · S3 la partida termina (phase over) en ≤ MAXA acciones · S4 PV/rondas finitos, ronda ≤ 6 · S5 todas las coordenadas de unidades finitas y dentro del tablero (si en mesa) · S6 sin NaN/undefined en estado serializado (JSON round-trip idéntico) · S7 determinismo: misma semilla → mismo resultado final.
const path=require('path');const R0=path.join(__dirname,'../../'),J=R0+'js/';
const D=require(R0+'data/data.json'),E=require(J+'state.js'),AI=require(J+'ai.js'),A2=require(J+'ai2.js'),SP=require(J+'selfplay.js');
const G=+process.env.G||12,MAXA=6000;let N=0,V=[],unv=[],seen={};const chk=(l,ok,k)=>{N++;if(process.env.MUT==='a'&&N%17===0)ok=!ok;if(!ok){const key=k||l;seen[key]=(seen[key]||0)+1;if(seen[key]<=4)V.push(l);V.n=(V.n||0)+1}};
const cp=x=>JSON.parse(JSON.stringify(x));
function play(g,diff){const r=AI.mk(g*7+1);const f=g%2?['EMPIRE','REBEL']:['REBEL','EMPIRE'];const sp=[SP.army(f[0],g,r),SP.army(f[1],g+100,r)];let S=E.newGame(D,sp,g,{mission:true});A2.startGame();const rr=[AI.mk(g+1),AI.mk(g+2)];let n=0,rej=0;
 while(S.phase!=='over'&&n++<MAXA){let ac=null,pp=0;const tp=S.turn===null?0:S.turn;for(const p of[tp,1-tp]){let a;try{a=AI.choose(D,S,p,diff,rr[p])}catch(e){chk('S2 excepción IA g'+g+' '+e.message,false,'S2ia');break}if(a){ac=a;pp=p;break}}if(!ac)break;
  A2.observe(D,S,ac,pp);let res;try{res=E.apply(D,S,ac)}catch(e){chk('S2 excepción motor g'+g+' '+e.message,false,'S2m');break}
  if(res.error){rej++;chk('S1 IA propone acción rechazada g'+g+' '+ac.t+': '+res.error,false,'S1 '+ac.t);const fb=S.sub==='acting'?{t:'endActivation',p:S.turn}:{t:'pass',p:S.turn};const r2=E.apply(D,S,fb);if(r2.error)break;S=r2.state;continue}
  S=res.state;if(n%40===0){const s=JSON.stringify(S);chk('S6 JSON estable g'+g,JSON.stringify(JSON.parse(s))===s&&!/NaN|undefined/.test(s),'S6');
   for(const id in S.units){const u=S.units[id];if(u.pos)chk('S5 coordenadas '+id+' g'+g,[u.pos.x,u.pos.y].every(Number.isFinite),'S5')}}}
 chk('S3 termina g'+g+' '+diff+' (acciones '+n+')',S.phase==='over',  'S3');chk('S4 PV finitos g'+g,S.players.every(p=>Number.isFinite(p.vp===undefined?0:p.vp)),'S4a');chk('S4 ronda ≤6 g'+g,!S.round||S.round<=6,'S4b');
 return {n,rej,vp:S.players.map(p=>p.vp),round:S.round,rng:S.rng}}
const diffs=['easy','medium','hard'];const out=[];
for(let g=1;g<=G;g++){const d=diffs[g%3];const a=play(g,d);out.push(a);if(g<=3){const b=play(g,d);chk('S7 determinismo g'+g,JSON.stringify(a)===JSON.stringify(b),'S7')}}
unv.push('la estabilidad se mide con '+G+' partidas (G=n para más); no se prueban todas las misiones/battleforces en cada ejecución');
console.log('ORÁCULO 212 (estabilidad): '+N+' comprobaciones; partidas '+G+'; acciones medias '+Math.round(out.reduce((s,o)=>s+o.n,0)/G)+'; rechazos IA '+out.reduce((s,o)=>s+o.rej,0));console.log(V.n?'VIOLACIONES '+V.n+' '+JSON.stringify(seen).slice(0,400)+'\n'+V.slice(0,25).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
