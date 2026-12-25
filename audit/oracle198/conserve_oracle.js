// ORÁCULO 198: conservación e invariantes monótonas entre CADA par de estados consecutivos (antes/después de cada acción real), IA vs IA.
//  C1 el conjunto de unidades no pierde ninguna; dueño y definición no cambian; C2 el nº de miniaturas de una unidad nunca disminuye (los muertos se marcan, no se borran); C3 una miniatura muerta no revive;
//  C4 heridas enteras ≥0 y ≤ vida de la miniatura (si la definición la da); C5 fichas enteras ≥0; C6 defeated ⇔ todas sus miniaturas muertas (unidades desplegadas); C7 PV por jugador no disminuyen;
//  C8 la ronda no retrocede y avanza como mucho 1 por acción; C9 cartas de mando: mano+descarte+jugada de cada jugador no crea ni destruye cartas (conservación, multiconjunto de ids);
//  (la carta jugada se solapa con la mano mientras está elegida: no se cuenta dos veces)
//  C10 unidad derrotada no vuelve a estar desplegada ni activa.
const path=require('path');const R0=path.join(__dirname,'../../'),J=R0+'js/';
const D=require(R0+'data/data.json'),E=require(J+'state.js'),AI=require(J+'ai.js'),A2=require(J+'ai2.js'),SP=require(J+'selfplay.js');
const G=+process.env.G||6;let V=[],N=0,unv=[],ST={acts:0},seen={};const chk=(l,ok,k)=>{N++;if(process.env.MUT==='a'&&N%500===0)ok=!ok;if(!ok){const key=k||l;seen[key]=(seen[key]||0)+1;if(seen[key]===1&&V.length<40)V.push(l);V.n=(V.n||0)+1}};
const cards=P=>[].concat(P.hand||[],P.discard||[],P.played===null||P.played===undefined||P.played<0||(P.hand||[]).includes(P.played)||(P.discard||[]).includes(P.played)?[]:[P.played]).sort((a,b)=>a-b).join(',');
function cmp(a,b,ac,tag){ST.acts++;const ids=Object.keys(a.units);
 chk('C1 unidad perdida ('+ac.t+') '+tag,ids.every(i=>b.units[i]),'C1');
 for(const i of ids){const x=a.units[i],y=b.units[i];if(!y)continue;chk('C1 dueño/def cambiado '+i,x.owner===y.owner&&x.def===y.def,'C1b');
  chk('C2 miniaturas disminuyen '+i+' ('+ac.t+')',y.minis.length>=x.minis.length,'C2');
  for(let k=0;k<Math.min(x.minis.length,y.minis.length);k++){if(x.minis[k].dead)chk('C3 miniatura muerta revive '+i+':'+k+' ('+ac.t+')',!!y.minis[k].dead,'C3')}
  chk('C10 derrotada no vuelve '+i+' ('+ac.t+')',!x.defeated||y.defeated,'C10')}
 for(const i in b.units){const u=b.units[i];for(const m of u.minis){chk('C4 heridas válidas '+i,Number.isInteger(m.wounds)&&m.wounds>=0,'C4a');}
  for(const t in u.tokens||{})chk('C5 ficha '+t+' entera ≥0 en '+i,Number.isInteger(u.tokens[t])&&u.tokens[t]>=0,'C5');
  if(u.deployed)chk('C6 defeated⇔todas muertas '+i+' ('+ac.t+')',u.defeated===u.minis.every(m=>m.dead),'C6')}
 for(let p=0;p<2;p++){chk('C7 PV disminuyen jugador '+p+' ('+ac.t+') '+a.vp[p]+'→'+b.vp[p],b.vp[p]>=a.vp[p],'C7');chk('C9 cartas conservadas jugador '+p+' ('+ac.t+') ['+cards(a.players[p])+'] → ['+cards(b.players[p])+']',cards(a.players[p])===cards(b.players[p]),'C9')}
 chk('C8 ronda retrocede o salta ('+a.round+'→'+b.round+')',b.round>=a.round&&b.round-a.round<=1,'C8')}
for(let g=1;g<=G;g++){const r=AI.mk(g*5);const sp=[SP.army(g%2?'EMPIRE':'REBEL',g,r),SP.army(g%2?'REBEL':'EMPIRE',g+1,r)];let S=E.newGame(D,sp,g,{mission:true});A2.startGame();const rr=[AI.mk(g+1),AI.mk(g+2)];let n=0;
 while(S.phase!=='over'&&n++<6000){let ac=null,pp=0;for(const p of[S.turn===null?0:S.turn,1-(S.turn===null?0:S.turn)]){ac=AI.choose(D,S,p,['easy','medium','hard'][g%3],rr[p]);if(ac){pp=p;break}}if(!ac)break;A2.observe(D,S,ac,pp);
  const pre=JSON.parse(JSON.stringify(S));const res=E.apply(D,S,ac);if(res.error){const fb=S.sub==='acting'?{t:'endActivation',p:S.turn}:{t:'pass',p:S.turn};const r2=E.apply(D,S,fb);if(r2.error)break;S=r2.state;continue}cmp(pre,res.state,ac,'g'+g+'n'+n);S=res.state}}
chk('cobertura: acciones auditadas ('+ST.acts+')',ST.acts>500);
unv.push('C4 no comprueba el máximo de heridas por miniatura (la vida depende de mejoras y reglas de unidad); solo ≥0 entero');
unv.push('C9 asume que mano+descarte+carta jugada se conservan: las cartas de mando especiales que roban/crean cartas (si las hubiera) se comprueban solo en las partidas muestreadas');
console.log('ORÁCULO 198 (conservación): '+N+' comprobaciones, '+ST.acts+' acciones');console.log(V.n?'VIOLACIONES '+V.n+' '+JSON.stringify(seen)+'\n'+V.slice(0,20).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
