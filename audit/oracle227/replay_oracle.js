// ORÁCULO 227: fidelidad de repetición (ver turno del rival), deshacer y guardado. Partidas IA vs IA. R1 la repetición desde una instantánea JSON (base) con las acciones grabadas reproduce EXACTAMENTE el estado final (JSON idéntico) · R2 restaurar una instantánea JSON y volver a aplicar la misma acción da el mismo resultado (RNG dentro del estado: deshacer no «relanza» dados) · R3 JSON.parse(JSON.stringify(S)) es idéntico y estable · R4 apply no muta el estado de entrada (JSON antes = después) · R5 un estado restaurado en mitad de partida se puede terminar de jugar (sin error) y llega a 'over' · R6 Engine.usedChance es coherente: true si cambia el rng o hay evento de dados; false si el rng no cambia.
const path=require('path');const R0=path.join(__dirname,'../../'),J=R0+'js/';
const D=require(R0+'data/data.json'),E=require(J+'state.js'),AI=require(J+'ai.js'),A2=require(J+'ai2.js'),SP=require(J+'selfplay.js');
const G=+process.env.G||6;let N=0,V=[],unv=[],seen={};const chk=(l,ok,k)=>{N++;if(process.env.MUT==='a'&&N%19===0)ok=!ok;if(!ok){const key=k||l;seen[key]=(seen[key]||0)+1;if(seen[key]<=4)V.push(l);V.n=(V.n||0)+1}};
const J2=x=>JSON.stringify(x);
function game(g){const r=AI.mk(g*13+5);const f=g%2?['EMPIRE','REBEL']:['REBEL','EMPIRE'];const sp=[SP.army(f[0],g+300,r),SP.army(f[1],g+400,r)];let S=E.newGame(D,sp,g+50,{mission:true});A2.startGame();const rr=[AI.mk(g+7),AI.mk(g+8)];const diff=['easy','medium','hard'][g%3];
 let n=0,rec=null,chance=0,nochance=0;
 while(S.phase!=='over'&&n++<6000){let ac=null,pp=0;const tp=S.turn===null?0:S.turn;for(const p of[tp,1-tp]){const a=AI.choose(D,S,p,diff,rr[p]);if(a){ac=a;pp=p;break}}if(!ac)break;A2.observe(D,S,ac,pp);
  const before=J2(S);const res=E.apply(D,S,ac);chk('R4 apply no muta g'+g,J2(S)===before,'R4');if(res.error)break;
  if(n%25===0){const S1=JSON.parse(before);const r2=E.apply(D,S1,ac);chk('R2 mismo resultado tras restaurar g'+g+' n'+n,!r2.error&&J2(r2.state)===J2(res.state),'R2');
   const uc=E.usedChance(S,res);const rngChanged=res.state.rng!==S.rng||(res.events||[]).some(e=>e&&(e.dice||e.t==='roll'||e.t==='defense'||e.t==='atkAsk'));chk('R6 usedChance coherente g'+g,uc===rngChanged,'R6');if(uc)chance++;else nochance++;
   chk('R3 JSON idempotente g'+g,J2(JSON.parse(J2(res.state)))===J2(res.state),'R3')}
  if(!rec&&n===60)rec={base:J2(S),acts:[]};if(rec&&rec.acts.length<80)rec.acts.push(JSON.parse(J2(ac)));
  S=res.state;
  if(rec&&rec.acts.length===80&&!rec.done){rec.done=true;rec.fin=J2(S);let T=JSON.parse(rec.base);let ok=true;for(const a of rec.acts){const q=E.apply(D,T,a);if(q.error){ok=false;break}T=q.state}chk('R1 repetición reproduce el estado final g'+g,ok&&J2(T)===rec.fin,'R1')}
  if(n===120&&!rec.snap5){rec.snap5=J2(S)}}
 if(rec&&rec.snap5){let T=JSON.parse(rec.snap5),m=0,ok=true;while(T.phase!=='over'&&m++<6000){let ac=null;const tp=T.turn===null?0:T.turn;for(const p of[tp,1-tp]){const a=AI.choose(D,T,p,diff,rr[p]);if(a){ac=a;break}}if(!ac)break;const q=E.apply(D,T,ac);if(q.error){ok=false;break}T=q.state}chk('R5 partida restaurada se completa g'+g,ok&&T.phase==='over','R5')}
 return {n,chance,nochance}}
let tc=0,tn=0;for(let g=1;g<=G;g++){const o=game(g);tc+=o.chance;tn+=o.nochance}
unv.push('R5 la IA de la partida restaurada reutiliza generadores aleatorios del bucle actual (no los de la partida original): se comprueba que termina, no que reproduzca la misma partida');
console.log('ORÁCULO 227 (repetición/deshacer/guardado): '+N+' comprobaciones; partidas '+G+'; acciones con azar '+tc+' / sin azar '+tn);console.log(V.n?'VIOLACIONES '+V.n+' '+JSON.stringify(seen).slice(0,300)+'\n'+V.slice(0,20).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
