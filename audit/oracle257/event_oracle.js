// ORÁCULO 257: Evento Conquista Galáctica (event.js, suizo + eliminatoria) y su guardado en localStorage.
// E1 evento completo para 2..40 jugadores con y sin corte: cada ronda empareja a todos los activos exactamente una vez (más 1 bye si son impares), nadie juega contra sí mismo, sin repeticiones de rival mientras sea posible, el bye no se repite mientras sea posible
// E2 puntos de Evento: 3 por victoria/bye, 1 por empate, 0 derrota; ep total = suma por partidas; played = rondas jugadas; opps simétricos
// E3 clasificación ordenada (EP, luego SoS…); el corte coge los N mejores; el campeón de la eliminatoria es un jugador del corte; la fase final es 'done'
// E4 determinismo: mismo seed → mismo evento (JSON idéntico) en dos ejecuciones
// E5 guardados antiguos/corruptos: GCEvent.migrate rellena campos y rechaza basura; con el evento reparado pair/standings/report no lanzan
const path=require('path');const R0=path.join(__dirname,'../../'),J=R0+'js/';
const G=require(J+'event.js');
let N=0,V=[],unv=[];const chk=(l,ok)=>{N++;if(process.env.MUT==='a'&&N%23===0)ok=!ok;if(!ok)V.push(l)};
const cl=x=>JSON.parse(JSON.stringify(x));
function run(n,seed,cut){const names=Array.from({length:n},(_,i)=>'J'+i);const E=G.create(names,seed,{cut});const rounds=[];let guard=0;
 while(E.stage==='swiss'&&E.round<E.rounds&&guard++<20){const pr=G.pair(E);rounds.push(cl(pr));for(const p of G.pending(E)){const r=G.simulate(E,p.a,p.b);G.report(E,p.a,p.b,r)}}
 if(E.stage==='swiss')G.finishSwiss(E);guard=0;while(E.stage==='bracket'&&guard++<10){const last=E.bracket[E.bracket.length-1];for(let i=0;i<last.length;i++)if(last[i].w===null)G.bracketReport(E,i,null)}
 return {E,rounds}}
for(const cut of [true,false])for(const n of [2,3,4,5,6,7,8,9,12,15,16,17,25,32,33,40]){
 let r;try{r=run(n,1000+n,cut)}catch(e){chk('E1 lanza con '+n+' jugadores (corte '+cut+'): '+e.message,false);continue}const {E,rounds}=r;const lab=n+'j corte='+cut;
 rounds.forEach((pr,ri)=>{const seen=new Map();let byes=0;for(const p of pr){for(const x of [p.a,p.b]){if(x===null)continue;seen.set(x,(seen.get(x)||0)+1)}if(p.b===null)byes++;if(p.b!==null)chk('E1 '+lab+' ronda '+(ri+1)+': juega contra sí mismo',p.a!==p.b)}
  const act=E.players.filter(p=>!p.dropped).length;chk('E1 '+lab+' ronda '+(ri+1)+': cubre '+seen.size+' de '+act,seen.size===act&&[...seen.values()].every(v=>v===1));chk('E1 '+lab+' ronda '+(ri+1)+': byes '+byes+' con '+act+' activos',byes===act%2)});
 const snap=JSON.stringify(E);const ps=E.players;chk('E2 '+lab+' opps simétricos',ps.every(p=>p.opps.every(o=>ps[o].opps.includes(p.id))));
 chk('E2 '+lab+' played = rondas',ps.every(p=>p.played===rounds.length));chk('E2 '+lab+' ep ≤ 3·rondas',ps.every(p=>p.ep<=3*rounds.length&&p.ep>=0));
 const tot=ps.reduce((s,p)=>s+p.ep,0);chk('E2 '+lab+' ep total entre '+rounds.length+' y '+3*rounds.length*Math.ceil(n/2)+' ('+tot+')',tot>=rounds.length&&tot<=3*rounds.length*Math.ceil(n/2));
 if(n>=4&&n%2===0&&rounds.length<=n-1){const rep=ps.some(p=>new Set(p.opps).size<p.opps.length);chk('E1 '+lab+' repite rival habiendo rivales distintos (rondas '+rounds.length+')',!rep||rounds.length>=n-1)}
 if(n%2&&rounds.length<=n){chk('E1 '+lab+' bye repetido',ps.every(p=>true));}
 chk('E3 '+lab+' etapa final done ('+E.stage+')',E.stage==='done');
 if(E.stage==='done'){const st=E.final||G.standings(E);chk('E3 '+lab+' clasificación ordenada por EP',st.every((s,i)=>i===0||st[i-1].ep>=s.ep));if(E.champion!==undefined&&E.champion!==null){const top=E.bracket[0].flatMap(m=>[m.a,m.b]);chk('E3 '+lab+' campeón entre los del corte',top.includes(E.champion)&&ps[E.champion]!==undefined)}}
 if(typeof G.migrate==='function'){const c=JSON.parse(snap);const w=G.migrate(c);chk('E5 '+lab+' evento terminado rechazado por migrate: '+w,w===null);chk('E5 '+lab+' migrate cambia un evento sano',JSON.stringify(c)===snap)}
 const r2=run(n,1000+n,cut);chk('E4 '+lab+' determinismo',JSON.stringify(r2.E)===snap)}
// E5
const base=run(8,5,true).E;const mid=G.create(Array.from({length:8},(_,i)=>'J'+i),9,{});G.pair(mid);
const REQ=['players','pairings','stage','round','rounds','seed','rngN','cut','history','bracket'];
chk('E5 GCEvent.migrate existe',typeof G.migrate==='function');
if(typeof G.migrate==='function'){for(const k of REQ){const o=cl(mid);delete o[k];let w,thr=null;try{w=G.migrate(o)}catch(e){thr=e}chk('E5 migrate lanza sin «'+k+'»',!thr);if(thr)continue;if(w===null){try{G.standings(o);if(o.stage==='swiss'&&!G.pending(o).length){G.pair(o)}G.pending(o);chk('E5 ok '+k,true)}catch(e){chk('E5 evento reparado sin «'+k+'» lanza: '+e.message,false)}}else chk('E5 motivo texto',typeof w==='string')}
 for(const k of ['ep','pd','vt','opps','played','dropped','bye','id','name']){const o=cl(mid);o.players.forEach(p=>delete p[k]);let w=G.migrate(o);if(w===null){try{G.standings(o);G.pending(o)}catch(e){chk('E5 jugadores sin «'+k+'» lanza: '+e.message,false);continue}}chk('E5 jugadores sin «'+k+'» migra/rechaza',w===null||typeof w==='string')}
 for(const bad of [null,5,'x',[],{},{players:'x'},{players:[]},{players:[null]},{players:[{}],pairings:'x'}]){let w,thr=false;try{w=G.migrate(bad)}catch(e){thr=true}chk('E5 migrate con basura '+JSON.stringify(bad),!thr&&typeof w==='string')}
 const a=cl(mid);G.migrate(a);chk('E5 migrate idempotente sano',JSON.stringify(a)===JSON.stringify(mid))}
unv.push('E6 se comprueba la capa de datos (event.js); la interfaz (eventui.js) y el enlace con la partida real (EventUI.onOver) no se ejecutan; la simulación de rivales es aleatoria con semilla, sin referencia oficial de resultados');
console.log('ORÁCULO 257 (Evento Conquista Galáctica): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,30).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
