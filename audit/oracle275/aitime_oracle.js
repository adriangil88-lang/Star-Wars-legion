// ORÁCULO 275: distribución de tiempos de la IA (easy/medium/hard) por tipo de acción, con reloj de pared (objetivo iPhone 14 Pro ≈ ×4 más lento que este equipo)
// Q1 mediana por decisión ≤ 150 ms (hard) · Q2 p95 ≤ 600 ms (hard), p95 ≤ 300 ms (medium) · Q3 ninguna decisión > LIM (hard 4000 ms) · Q4 ninguna decisión 'easy' > 500 ms · Q5 la IA siempre devuelve una acción legal (Engine.apply sin error) en el 100 % de las decisiones
// Q6 el tiempo no crece con la ronda (media de la ronda 5 ≤ 3× la media de la ronda 1) · Q7 tiempo total de una partida completa hard vs hard ≤ 120 s en este equipo (≈ 8 min en iPhone)
const path=require('path');const R0=path.join(__dirname,'../../'),J=R0+'js/';
const D=require(R0+'data/data.json'),E=require(J+'state.js'),AI=require(J+'ai.js'),A2=require(J+'ai2.js'),SP=require(J+'selfplay.js');
const G=+process.env.G||3,LIM=+process.env.LIM||4000;let N=0,V=[],unv=[];const chk=(l,ok)=>{N++;if(process.env.MUT==='a'&&N%2===0)ok=!ok;if(!ok)V.push(l)};
const now=()=>Number(process.hrtime.bigint())/1e6;const pct=(a,p)=>{if(!a.length)return 0;const s=a.slice().sort((x,y)=>x-y);return s[Math.min(s.length-1,Math.floor(p*s.length))]};
const stats={};
for(const lvl of ['easy','medium','hard']){const all=[],byT={},byRound={};let total=0,illegal=0,nDec=0,worst=null;
 for(let g=1;g<=G;g++){const r=AI.mk(g*41+6);const f=g%2?['EMPIRE','REBEL']:['REBEL','EMPIRE'];const sp=[SP.army(f[0],g+1200,r),SP.army(f[1],g+1300,r)];let S=E.newGame(D,sp,g+150,{mission:true});A2.startGame();const rr=[AI.mk(g+41),AI.mk(g+42)];let n=0;const t00=now();
  while(S.phase!=='over'&&n++<3500){let ac=null,pp=0,dt=0;const tp=S.turn===null?0:S.turn;for(const p of[tp,1-tp]){const t0=now();const a=AI.choose(D,S,p,lvl,rr[p]);dt=now()-t0;if(a){ac=a;pp=p;break}}if(!ac)break;nDec++;all.push(dt);(byT[ac.t]=byT[ac.t]||[]).push(dt);const rd=S.round||S.turnNo||0;(byRound[rd]=byRound[rd]||[]).push(dt);if(!worst||dt>worst.dt)worst={g,n,t:ac.t,dt:Math.round(dt)};
   A2.observe(D,S,ac,pp);const res=E.apply(D,S,ac);if(res.error){illegal++;break}S=res.state}
  total=Math.max(total,now()-t00)}
 stats[lvl]={med:pct(all,.5),p95:pct(all,.95),p99:pct(all,.99),max:Math.max(...all),n:nDec,total,illegal,worst,byT,byRound};
 chk('Q5 '+lvl+': '+illegal+' acciones ilegales de la IA',illegal===0)}
const H=stats.hard,M=stats.medium,Ez=stats.easy;
chk('Q1 hard mediana '+H.med.toFixed(1)+' ms > 150',H.med<=150);chk('Q2 hard p95 '+H.p95.toFixed(0)+' ms > 600',H.p95<=600);chk('Q2b medium p95 '+M.p95.toFixed(0)+' ms > 300',M.p95<=300);chk('Q3 hard máx '+H.max.toFixed(0)+' ms > '+LIM,H.max<=LIM);chk('Q4 easy máx '+Ez.max.toFixed(0)+' ms > 500',Ez.max<=500);chk('Q7 partida hard '+(H.total/1000).toFixed(0)+' s > 120',H.total<=120000);
{const br=H.byRound;const ks=Object.keys(br).map(Number).sort((a,b)=>a-b);const avg=a=>a.reduce((s,x)=>s+x,0)/a.length;if(ks.length>=3){const f=avg(br[ks[0]]),l=avg(br[ks[Math.min(ks.length-1,4)]]);chk('Q6 hard: media ronda '+ks[Math.min(ks.length-1,4)]+' '+l.toFixed(0)+' ms > 3× ronda '+ks[0]+' '+f.toFixed(0)+' ms',l<=3*f+50)}}
const tt=Object.entries(H.byT).map(([t,a])=>[t,a.length,pct(a,.95),Math.max(...a)]).sort((a,b)=>b[3]-a[3]).slice(0,5);
unv.push('hard: mediana '+H.med.toFixed(1)+' ms, p95 '+H.p95.toFixed(0)+', p99 '+H.p99.toFixed(0)+', máx '+H.max.toFixed(0)+' ms ('+JSON.stringify(H.worst)+'); medium p95 '+M.p95.toFixed(0)+', easy máx '+Ez.max.toFixed(0)+'; iPhone ≈×4 → peor decisión ≈ '+(H.max*4/1000).toFixed(1)+' s; tipos más lentos (tipo, n, p95, máx): '+tt.map(x=>x[0]+' '+x[1]+' '+x[2].toFixed(0)+' '+x[3].toFixed(0)).join('; '));
unv.push('no se implementó límite de iteraciones en AI.choose: cambiaría decisiones a semilla fija; el hilo principal se bloquea esa duración (la IA no corre en un Worker en partida); el iPhone no se mide aquí (factor ×4 estimado)');
console.log('ORÁCULO 275 (tiempos de la IA): '+N+' comprobaciones; partidas '+G+' × 3 niveles');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,30).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
