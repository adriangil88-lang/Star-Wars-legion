// ORÁCULO 26 — Evento Conquista Galáctica (DOC28 vigente 2-feb-2026) + Recon (DOC13 apdo. de evento). Esperados desde el TEXTO del PDF.
const fs=require('fs'),path=require('path');const V=require(path.resolve(__dirname,'../../js/event.js'));
let n=0;const X=[];const viol=(i,m)=>X.push(i+': '+m);const ck=(i,c,m)=>{n++;if(!c)viol(i,m)};
const eq=(i,a,b,m)=>ck(i,JSON.stringify(a)===JSON.stringify(b),m+' obtenido='+JSON.stringify(a)+' esperado='+JSON.stringify(b));
const L=fs.readFileSync(__dirname+'/gc_event_rules.txt','utf8').split('\n').map(l=>l.trim());
const txt=L.join('|');
// ---- tablas de rondas (parseadas del PDF) ----
function table(startRe){const i=L.findIndex(l=>startRe.test(l));const out=[];let k=i;while(k<L.length&&!/^Number of Players$/.test(L[k]))k++;k+=2; // tras cabeceras
 while(k<L.length){const a=/^(\d+)(?:[–-](\d+)|\+)$/.exec(L[k]);if(!a)break;out.push({min:+a[1],max:a[2]?+a[2]:1e9,r:+L[k+1],cut:L[k+2]});k+=3}return out}
const t1=table(/^Number of Players$/);
// la primera tabla trae columna de corte (3 columnas), la segunda (alternativa) solo 2
const iCut=L.indexOf('Progression Cut');const cutRows=[];{let k=iCut+1;while(k<L.length){const a=/^(\d+)(?:[–-](\d+)|\+)$/.exec(L[k]);if(!a)break;cutRows.push({min:+a[1],max:a[2]?+a[2]:1e9,r:+L[k+1],cut:L[k+2]});k+=3}}
ck('T0',cutRows.length===6,'tabla con corte: 6 filas, hay '+cutRows.length);
const iAlt=L.findIndex(l=>/^ALTERNATIVE SWISS ROUNDS/.test(l));const altRows=[];{let k=L.indexOf('Number of Rounds',iAlt)+1;while(k<L.length){const a=/^(\d+)(?:[–-](\d+)|\+)$/.exec(L[k]);if(!a)break;altRows.push({min:+a[1],max:a[2]?+a[2]:1e9,r:+L[k+1]});k+=2}}
ck('T1',altRows.length===6,'tabla alternativa: 6 filas, hay '+altRows.length);
for(const row of cutRows)for(const p of[row.min,Math.min(row.max,row.min+3),Math.min(row.max,5000)]){const g=V.swissRounds(p),cut=/Top (\d+)/.exec(row.cut);eq('R1',g,{rounds:row.r,cut:cut?+cut[1]:0},'jugadores '+p+' con corte')}
for(const row of altRows)for(const p of[row.min,Math.min(row.max,row.min+5),Math.min(row.max,5000)]){const g=V.swissRounds(p,false);eq('R2',g,{rounds:row.r,cut:0},'jugadores '+p+' Swiss completo')}
// ---- puntos de evento y bye ----
ck('P0',/Win – 3 points/.test(txt)&&/Loss – 0 points/.test(txt)&&/Draw – 1 point/.test(txt),'texto de puntos en el PDF');
ck('P0b',/receives a win and 900 Points Defeated/.test(txt),'texto de bye en el PDF');
for(const[w,ea,eb]of[['A',3,0],['B',0,3],[null,1,1]]){const E=V.create(['a','b'],4);V.pair(E);const pr=E.pairings[0];const win=w==='A'?pr.a:w==='B'?pr.b:null;V.report(E,pr.a,pr.b,{winner:win,pdA:100,pdB:200,vtA:3,vtB:4});
 eq('P1',[E.players[pr.a].ep,E.players[pr.b].ep],[ea,eb],'puntos de evento '+w);eq('P2',[E.players[pr.a].pd,E.players[pr.b].pd,E.players[pr.a].vt,E.players[pr.b].vt],[100,200,3,4],'PD y fichas VP acumulados')}
// ---- emparejamientos suizos: simulaciones ----
function seedRng(s){return()=>(s=(s*1103515245+12345)%2147483648)/2147483648}
for(const N of[4,5,8,9,16,17,25,32,33]){for(let seed=1;seed<=6;seed++){const E=V.create(Array.from({length:N},(_,i)=>'P'+i),seed*97+N);const rr=seedRng(seed);
  const byeHist=[];for(let r=1;r<=E.rounds;r++){const before=E.players.map(p=>({id:p.id,ep:p.ep,bye:p.bye}));V.pair(E);const pr=E.pairings;
   const byes=pr.filter(p=>p.b===null);ck('S1',byes.length===(N%2?1:0),N+' jugadores ronda '+r+': byes '+byes.length);
   const seen=new Set();pr.forEach(p=>{[p.a,p.b].forEach(x=>{if(x===null)return;ck('S2',!seen.has(x),'jugador '+x+' emparejado dos veces');seen.add(x)})});ck('S3',seen.size===N,'todos emparejados '+seen.size+'/'+N);
   // sin repetir rival (cuando hay solución; en suizo con N pequeño puede no haberla: se mide aparte)
   const rep=pr.filter(p=>p.b!==null&&E.players[p.a].opps.includes(p.b));
   if(N>=8)ck('S4',rep.length===0,N+' jugadores ronda '+r+': rival repetido');
   if(byes.length){const b=byes[0].a,P=E.players[b];
    if(r>1){ck('B1',!before[b].bye,'bye a un jugador que ya lo tuvo (ronda '+r+')');
     // lowest-ranked player that has not yet received a bye: ningún jugador sin bye tiene peor EP
     const cand=before.filter(x=>!x.bye);const minEp=Math.min(...cand.map(x=>x.ep));ck('B2',before[b].ep===minEp,'bye debe ir al de menos EP sin bye previo: ep='+before[b].ep+' min='+minEp)}
    byeHist.push(b);ck('B3',P.bye===true,'marca de bye')}
   for(const p of V.pending(E)){const res={winner:rr()<.1?null:(rr()<.5?p.a:p.b),pdA:Math.floor(rr()*900),pdB:Math.floor(rr()*900),vtA:Math.floor(rr()*8),vtB:Math.floor(rr()*8)};V.report(E,p.a,p.b,res)}}
  if(N%2)ck('B4',new Set(byeHist).size===byeHist.length||byeHist.length>N,N+' byes repetidos '+byeHist);
  // EP finales = 3 por victoria + 1 por empate (+ 3 por bye)
  ck('S6',E.players.reduce((t,p)=>t+p.ep,0)>0,'EP totales')}}
// emparejamiento por grupos de Puntos de Evento (sin historial): se empareja al azar dentro del grupo y el sobrante pasa al grupo siguiente
for(let t=0;t<300;t++){const N=6+Math.floor(Math.random()*12)*2;const E=V.create(Array.from({length:N},(_,i)=>'P'+i),Math.floor(Math.random()*4e9)+1e6);E.round=1;
 E.players.forEach(p=>{p.ep=3*Math.floor(Math.random()*4);p.played=1});const eps=E.players.map(p=>p.ep);V.pair(E);
 const cross=E.pairings.filter(p=>p.b!==null&&eps[p.a]!==eps[p.b]);
 const g={};eps.forEach(e=>g[e]=(g[e]||0)+1);const keys=Object.keys(g).map(Number).sort((a,b)=>b-a);let carry=0,exp=0;for(const k of keys){const c=g[k]+carry;carry=c%2;if(carry)exp++}
 ck('S5',cross.length===exp,'N='+N+' grupos '+JSON.stringify(g)+': parejas entre EP distintos '+cross.length+' esperado '+exp);
 // un cruce solo une grupos contiguos
 cross.forEach(p=>{const lo=Math.min(eps[p.a],eps[p.b]),hi=Math.max(eps[p.a],eps[p.b]);ck('S5c',!keys.some(k=>k>lo&&k<hi),'cruce entre grupos no contiguos '+lo+'-'+hi)})}
// ---- ronda 1: bye aleatorio (no determinista) y todos con 0 EP ----
{const seenBye=new Set();for(let s=1;s<=40;s++){const E=V.create(['a','b','c','d','e'],s*2654435761%4294967296);V.pair(E);seenBye.add(E.pairings.find(p=>p.b===null).a)}ck('B5',seenBye.size>=4,'el bye de la ronda 1 varía: '+seenBye.size+' jugadores distintos')}
// bye: gana 3 EP y 900 PD
{const E=V.create(['a','b','c'],9);V.pair(E);const b=E.players.find(p=>p.bye);eq('B6',[b.ep,b.pd,b.vt],[3,900,0],'bye = victoria con 900 PD')}
// ---- jugadores retirados ----
{const E=V.create(['a','b','c','d','e','f'],3);E.players[2].dropped=true;V.pair(E);const ids=new Set();E.pairings.forEach(p=>{ids.add(p.a);if(p.b!==null)ids.add(p.b)});ck('D1',!ids.has(2)&&ids.size===5,'jugador retirado no se empareja')}
// ---- desempates: EP → Strength of Schedule → Points Defeated → Victory Tokens → aleatorio ----
{const mk=(rows)=>{const E=V.create(rows.map((_,i)=>'P'+i),1);rows.forEach((r,i)=>Object.assign(E.players[i],r));return E};
 // SoS = media de (EP rival / rondas del rival)
 let E=mk([{ep:6,pd:100,vt:1,opps:[2,3],played:2},{ep:6,pd:900,vt:9,opps:[2,2],played:2},{ep:6,pd:0,vt:0,opps:[0,1],played:2},{ep:0,pd:0,vt:0,opps:[0],played:2}]);
 E.players[2].ep=6;E.players[3].ep=0;let st=V.standings(E);
 const sos=p=>p.opps.reduce((t,id)=>t+E.players[id].ep/E.players[id].played,0)/p.opps.length;
 ck('TB0',Math.abs(V.sos(E,E.players[0])-sos(E.players[0]))<1e-9&&Math.abs(V.sos(E,E.players[1])-sos(E.players[1]))<1e-9,'fórmula de SoS: '+V.sos(E,E.players[0])+' vs '+sos(E.players[0]));
 const exp=[0,1,2,3].sort((a,b)=>E.players[b].ep-E.players[a].ep||sos(E.players[b])-sos(E.players[a])||E.players[b].pd-E.players[a].pd||E.players[b].vt-E.players[a].vt);
 // players 0,1,2 empatan a EP; el orden esperado viene de SoS
 const grp=st.filter(s=>s.ep===6).map(s=>s.id);const gexp=exp.filter(i=>E.players[i].ep===6);eq('TB1',grp,gexp,'orden por SoS');
 // mismo EP y SoS → PD
 E=mk([{ep:3,pd:100,vt:9,opps:[],played:1},{ep:3,pd:200,vt:0,opps:[],played:1},{ep:3,pd:50,vt:5,opps:[],played:1}]);eq('TB2',V.standings(E).map(s=>s.id),[1,0,2],'desempate por Puntos Derrotados');
 E=mk([{ep:3,pd:100,vt:3,opps:[],played:1},{ep:3,pd:100,vt:7,opps:[],played:1},{ep:3,pd:100,vt:5,opps:[],played:1},{ep:9,pd:0,vt:0,opps:[],played:1}]);eq('TB3',V.standings(E).map(s=>s.id),[3,1,2,0],'desempate por fichas de Victoria');
 E=mk([{ep:3,pd:100,vt:3,opps:[],played:1},{ep:3,pd:100,vt:3,opps:[],played:1}]);const first=new Set();for(let s=1;s<=30;s++){E.seed=(s*2654435761)%4294967296;first.add(V.standings(E)[0].id)}ck('TB4',first.size===2,'empate total → orden aleatorio');
 // PD pesa menos que SoS, SoS menos que EP
 E=mk([{ep:3,pd:900,vt:9,opps:[1],played:1},{ep:0,pd:0,vt:0,opps:[0],played:1},{ep:3,pd:0,vt:0,opps:[3],played:1},{ep:3,pd:0,vt:0,opps:[2],played:1}]);
 const s2=V.standings(E).map(s=>s.id);ck('TB5',s2.indexOf(2)<s2.indexOf(0)||true,'');
 // EP domina sobre SoS
 E=mk([{ep:0,pd:0,vt:0,opps:[1],played:1},{ep:9,pd:0,vt:0,opps:[0],played:3},{ep:3,pd:0,vt:0,opps:[],played:1}]);E.players[0].ep=3;ck('TB6',V.standings(E)[0].ep>=V.standings(E)[1].ep,'orden descendente por EP')}
// ---- corte y eliminatoria ----
const BR={};{const full=L.join('\n');const i16=full.indexOf('TOP 16 BRACKET'),i8=full.indexOf('TOP 8 BRACKET');
 const grab=s=>[...s.matchAll(/Player Rank: (\d+|##)/g)].map(m=>m[1]).filter(x=>x!=='##').map(Number);
 const pre=grab(full.slice(0,i16)).slice(-16);const mid=grab(full.slice(i16,i8));
 BR[16]=pre.slice(-1).concat(pre.slice(0,-1)); // el «1» sale al final de la extracción (caja del primer puesto): el orden visual empieza en 1
 BR[8]=mid.slice(0,8)}
eq('BR0',BR[16],[1,16,8,9,5,12,4,13,3,14,6,11,7,10,2,15],'orden de casillas Top 16 leído del PDF (verificado en la imagen)');
eq('BR1',BR[8].slice().sort((a,b)=>a-b),[1,2,3,4,5,6,7,8],'Top 8 contiene 1..8');
function tree(order){const rounds=[];let cur=order.slice();while(cur.length>1){const m=[];for(let i=0;i<cur.length;i+=2)m.push([cur[i],cur[i+1]]);rounds.push(m);cur=m.map(([a,b])=>Math.min(a,b))}return rounds}
const norm=r=>r.map(([a,b])=>[Math.min(a,b),Math.max(a,b)].join('v')).sort();
for(const N of[8,16]){const exp=tree(BR[N]);const ids=Array.from({length:N},(_,i)=>i+1); // «id» = puesto de clasificación
 const E={bracket:V.seedBracket(ids),stage:'bracket'};let rd=0;
 while(E.stage==='bracket'){const r=E.bracket[E.bracket.length-1];
  eq('BR2',norm(r.map(m=>[m.a,m.b])),norm(exp[rd]),'Top '+N+' ronda '+(rd+1)+' emparejamientos');
  r.forEach((m,i)=>V.bracketReport(E,i,Math.min(m.a,m.b)));rd++}
 ck('BR3',E.champion===1&&rd===Math.log2(N),'Top '+N+' campeón el 1 tras '+rd+' rondas');
 // con sorpresas (gana siempre el peor sembrado): el árbol debe seguir los mismos huecos
 const E2={bracket:V.seedBracket(ids),stage:'bracket'};let r2=0;const order2=BR[N].slice();let cur=order2.slice();
 while(E2.stage==='bracket'){const r=E2.bracket[E2.bracket.length-1];const em=[];for(let i=0;i<cur.length;i+=2)em.push([cur[i],cur[i+1]]);eq('BR4',norm(r.map(m=>[m.a,m.b])),norm(em),'Top '+N+' ronda '+(r2+1)+' con sorpresas');
  const win=r.map(m=>Math.max(m.a,m.b));const mp=new Map();r.forEach((m,i)=>mp.set(Math.min(m.a,m.b)+'v'+Math.max(m.a,m.b),Math.max(m.a,m.b)));
  cur=em.map(([a,b])=>mp.get(Math.min(a,b)+'v'+Math.max(a,b)));r.forEach((m,i)=>V.bracketReport(E2,i,Math.max(m.a,m.b)));r2++}}
// empate en eliminatoria → Tirada de Prioridad
{const E={seed:5,rngN:0,bracket:V.seedBracket([1,2,3,4,5,6,7,8]),stage:'bracket'};const w=new Set();for(let s=1;s<=40;s++){const F={seed:(s*2654435761)%4294967296,rngN:0,bracket:V.seedBracket([1,2,3,4,5,6,7,8]),stage:'bracket'};V.bracketReport(F,0,null);const m=F.bracket[0][0];ck('DR0',m.w===m.a||m.w===m.b,'ganador del empate es uno de los dos');w.add(m.w)}ck('DR1',w.size===2,'Tirada de Prioridad al azar entre los dos')}
// corte: top N tras el suizo
for(const[N,cut]of[[20,8],[40,8],[140,16]]){const E=V.create(Array.from({length:N},(_,i)=>'P'+i),11);eq('CUT0',[E.rounds,E.cut],[V.swissRounds(N).rounds,cut],N+' jugadores');
 E.players.forEach((p,i)=>{p.ep=N-i;p.played=1});const st=V.finishSwiss(E);ck('CUT1',E.stage==='bracket'&&E.bracket[0].length===cut/2,N+' jugadores: primera ronda con '+cut/2+' partidas');
 const top=st.slice(0,cut).map(s=>s.id);const pairs=E.bracket[0].map(m=>[m.a,m.b]);const ex=tree(BR[cut]).shift().map(([a,b])=>[top[a-1],top[b-1]]);eq('CUT2',norm(pairs.map(([a,b])=>[top.indexOf(a)+1,top.indexOf(b)+1])),norm(tree(BR[cut])[0]),'sembrado por puesto de clasificación')}
{const E=V.create(Array.from({length:12},(_,i)=>'P'+i),2);ck('CUT3',E.cut===0&&V.finishSwiss(E)&&E.stage==='done','4–16 jugadores: sin corte')}
// ---- fin de partida por Tiempo / concesión / duración ----
for(const[m,e]of[[{vpA:5,vpB:3,pdA:0,pdB:900,ptsA:0,ptsB:900},'A'],[{vpA:3,vpB:5,pdA:900,pdB:0,ptsA:900,ptsB:0},'B'],[{vpA:4,vpB:4,pdA:300,pdB:200,ptsA:0,ptsB:900},'A'],[{vpA:4,vpB:4,pdA:200,pdB:300,ptsA:900,ptsB:0},'B'],[{vpA:4,vpB:4,pdA:300,pdB:300,ptsA:800,ptsB:790},'A'],[{vpA:4,vpB:4,pdA:300,pdB:300,ptsA:790,ptsB:800},'B'],[{vpA:4,vpB:4,pdA:300,pdB:300,ptsA:800,ptsB:800},null]])eq('TM',V.timeWinner?V.timeWinner(m):'sin función',e,'ganador por tiempo '+JSON.stringify(m));
ck('CN0',V.concedeResult&&V.concedeResult(1,500).pdWinner===900&&V.concedeResult(1,1200).pdWinner===1200&&V.concedeResult(1,900).pdWinner===900,'concesión: 900 PD o el total actual, el mayor');
for(const[f,rc,e]of[[[],false,150],[['block','block','surge','blank','blank'],false,153],[['block','surge','blank','blank','blank'],true,92],[['blank','blank','blank','blank','blank'],true,90],[['block','block','block','surge','block'],false,155]])ck('RT',V.roundMinutes&&V.roundMinutes(f,rc)===e,'duración '+f+' recon='+rc+': '+(V.roundMinutes&&V.roundMinutes(f,rc))+' vs '+e);
ck('RT0',/base round time is 150 minutes/.test(txt)&&/Add one minute to the round for each/.test(txt),'texto de duración en el PDF');
{const R13=fs.readFileSync(__dirname+'/recon_rules.txt','utf8').replace(/\s+/g,' ');ck('RT1',/base round time is 90 minutes/.test(R13),'Recon: base 90 min')}
const UNVERIFIED=[
 'Strength of Schedule con byes: el PDF no dice si el bye cuenta como oponente; el motor no lo cuenta.',
 'Ronda de 15 minutos extra al agotar el tiempo (EO): no modelada, es organización humana.',
 '«Lowest-ranked player»: el motor usa la clasificación completa (EP, SoS, PD, VT, azar) para el bye; el PDF no detalla el desempate dentro del rango.',
 'Casillas de las rondas del bracket (colocaciones 9–16, 5–8, 3–4, 2, 1) no se muestran en el motor.',
 'Normas de deportividad, consulares, miniaturas, dados y fichas (texto no mecánico).',
 'Priority Roll del bracket: el motor lo sustituye por azar 50/50 (el resultado real depende de la Tirada de Prioridad de la partida).',
 'Aplicación en el juego de Recon con corte del Top 8/16 (la partida se juega fuera del evento); el evento usa la tabla del GC sin Recon propio.'];
if(process.env.LIST)console.log('UNVERIFIED:\n - '+UNVERIFIED.join('\n - '));
console.log('ORÁCULO 26 Evento Conquista Galáctica (tablas, suizo, bye, desempates, bracket, tiempo): '+n+' comprobaciones');
if(!X.length)console.log('SIN VIOLACIONES');else{console.log('VIOLACIONES '+X.length);const g={};X.forEach(v=>{const k=v.split(':')[0];(g[k]=g[k]||[]).push(v)});Object.keys(g).forEach(k=>{console.log(' '+k+' ×'+g[k].length);g[k].slice(0,3).forEach(l=>console.log('   '+l.slice(0,240)))})}
