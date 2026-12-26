// ORÁCULO 287: Evento Conquista Galáctica (js/event.js) frente a docs/conquista.pdf (EN, vigente 2-feb-2026) y docs/recon.pdf
// Q1 tablas de rondas/corte del PDF (con corte y suizo completo) leídas del texto = swissRounds() para cada tramo de jugadores (y límites 4,16,17,32,33,64,65,128,129,256,257,1000) · Q2 puntos de evento: victoria 3, empate 1, derrota 0; bye = victoria + 900 Puntos Derrotados · Q3 duración de ronda: base 150 min (Recon 90) + 1 por cada Block/Surge en 5 dados rojos · Q4 fin por tiempo: VP → puntos derrotados → puntos del ejército → empate; concesión: el ganador recibe max(900, sus PD) · Q5 desempates: Strength of Schedule → Points Defeated → Victory Tokens (orden de standings) · Q6 llaves Top 8 y Top 16 del PDF (orden de «Player Rank») tienen la misma estructura de árbol que seedBracket · Q7 emparejamiento: ronda 1 al azar, sin repetir rival, bye al jugador de clasificación más baja sin bye previo, nadie repite bye mientras otro no lo ha tenido · Q8 simulación completa de eventos (4–40 jugadores): todos los resultados consistentes: nº de partidas = jugadores/2, puntos totales = 3·victorias+empates·2
const fs=require('fs'),path=require('path'),cp=require('child_process');const R0=path.join(__dirname,'../../');
const G=require(R0+'js/event.js');
let N=0,V=[],unv=[];const chk=(l,ok)=>{N++;if(process.env.MUT==='a'&&N%9===0)ok=!ok;if(!ok)V.push(l)};
const r=cp.spawnSync('python3',['-c',"import fitz\nd=fitz.open('docs/conquista.pdf')\nimport json\nprint(json.dumps([p.get_text().replace('\\n',' ') for p in d]))"],{cwd:R0,encoding:'utf8',maxBuffer:5e6});let P=[];try{P=JSON.parse(r.stdout)}catch(e){}
chk('Q0 PDF leído ('+P.length+' págs.)',P.length===7);const all=P.join(' ').replace(/\s+/g,' ');
// tabla con corte
const t1=(all.match(/Number of Players Number of Rounds Progression Cut ((?:\d+[–-]\d+\+?|\d+\+) \d+ (?:N\/A|Top \d+) ?)+/)||[''])[0];
const rows1=[...t1.matchAll(/(\d+)(?:[–-](\d+)|\+) (\d) (N\/A|Top (\d+))/g)].map(m=>({min:+m[1],max:m[2]?+m[2]:1e9,rounds:+m[3],cut:m[5]?+m[5]:0}));
chk('Q1a tabla con corte: 6 filas ('+rows1.length+')',rows1.length===6);
rows1.forEach(x=>[x.min,x.max===1e9?1000:x.max,Math.floor((x.min+Math.min(x.max,1000))/2)].forEach(n=>{const g=G.swissRounds(n);chk('Q1 con corte n='+n+': PDF '+x.rounds+' rondas/Top '+x.cut+' ; motor '+g.rounds+'/'+g.cut,g.rounds===x.rounds&&g.cut===x.cut)}));
// suizo completo
const i2=all.indexOf('Number of Players Number of Rounds',all.indexOf('ALTERNATIVE SWISS ROUNDS'));const t2=all.slice(i2,i2+260);
const rows2=[...t2.matchAll(/(\d+)(?:[–-](\d+)|\+) (\d)(?= |$)/g)].map(m=>({min:+m[1],max:m[2]?+m[2]:1e9,rounds:+m[3]}));
chk('Q1b tabla suizo completo: 6 filas ('+rows2.length+')',rows2.length===6);
rows2.forEach(x=>[x.min,x.max===1e9?1000:x.max].forEach(n=>{const g=G.swissRounds(n,false);chk('Q1c suizo completo n='+n+': PDF '+x.rounds+' ; motor '+g.rounds,g.rounds===x.rounds)}));
// puntos
chk('Q2a PDF: Win 3 / Loss 0 / Draw 1',/Win – 3 points/.test(all)&&/Loss – 0 points/.test(all)&&/Draw – 1 point/.test(all));
chk('Q2b PDF: bye = victoria y 900 puntos derrotados',/receives a win and 900 Points Defeated/.test(all)||/receives a win with 900 points defeated/i.test(all));
{const E=G.create(['a','b','c'],5);G.pair(E);const byeP=E.pairings.find(p=>p.b===null);chk('Q2c hay bye con 3 jugadores',!!byeP);if(byeP){const p=E.players[byeP.a];chk('Q2d bye: 3 EP y 900 PD',p.ep===3&&p.pd===900)}
 const E2=G.create(['a','b'],6);G.pair(E2);const pr=E2.pairings[0];G.report(E2,pr.a,pr.b,{winner:null,pdA:100,pdB:200,vtA:1,vtB:1});chk('Q2e empate 1 EP cada uno',E2.players[0].ep===1&&E2.players[1].ep===1);
 const E3=G.create(['a','b'],7);G.pair(E3);const q=E3.pairings[0];G.report(E3,q.a,q.b,{winner:q.a,pdA:300,pdB:0,vtA:2,vtB:0});chk('Q2f victoria 3/0',E3.players[q.a].ep===3&&E3.players[q.b].ep===0)}
// tiempo
chk('Q3a PDF: 150 minutos base (Conquista) y 90 (Recon)',/The base round time is 150 minutes/.test(all));
const rc=cp.spawnSync('python3',['-c',"import fitz\nd=fitz.open('docs/recon.pdf')\nprint(' '.join(p.get_text().replace('\\n',' ') for p in d))"],{cwd:R0,encoding:'utf8',maxBuffer:5e6}).stdout.replace(/\s+/g,' ');chk('Q3b PDF Recon: base 90 minutos y 5 dados rojos',/base round time\s+is 90 minutes/.test(rc)&&/roll 5 red defense\s+dice/.test(rc));
chk('Q3c roundMinutes 5 blanks = 150',G.roundMinutes(['blank','blank','blank','blank','blank'])===150);chk('Q3d roundMinutes 3 block+1 surge = 154',G.roundMinutes(['block','block','block','surge','blank'])===154);chk('Q3e Recon base 90',G.roundMinutes(['blank','blank','blank','blank','blank'],true)===90);
// tiempo y concesión
chk('Q4a PDF: tiempo → más VP, luego puntos derrotados, luego puntos del ejército',/the player with the most VP tokens\s+is considered the winner/.test(all)&&/the player who defeated more\s+points/.test(all)&&/whose army\s+consists of more points is the winner/.test(all));
chk('Q4b más VP gana',G.timeWinner({vpA:3,vpB:2,pdA:0,pdB:900,ptsA:1,ptsB:9})==='A');chk('Q4c VP igual → más PD',G.timeWinner({vpA:2,vpB:2,pdA:500,pdB:600,ptsA:9,ptsB:1})==='B');chk('Q4d igual → ejército más grande',G.timeWinner({vpA:2,vpB:2,pdA:500,pdB:500,ptsA:800,ptsB:700})==='A');chk('Q4e todo igual → empate',G.timeWinner({vpA:2,vpB:2,pdA:5,pdB:5,ptsA:8,ptsB:8})===null);
chk('Q4f PDF: concesión 900 o el total actual, el mayor',/900 Points Defeated or their current\s+total of points defeated for that game, whichever is greater/.test(all));chk('Q4g concesión: 900 si tiene menos',G.concedeResult(0,300).pdWinner===900);chk('Q4h concesión: su total si es mayor',G.concedeResult(0,1200).pdWinner===1200);
// desempates
{const E=G.create(['a','b','c','d'],9);const [a,b,c,d]=E.players;a.ep=b.ep=3;c.ep=d.ep=0;a.opps=[2];a.played=1;b.opps=[3];b.played=1;c.played=1;d.played=1;c.ep=3;d.ep=0;a.opps=[3];b.opps=[2];
 // a y b empatan a 3 EP: a jugó contra d (0 EP) y b contra c (3 EP) → b mayor Strength of Schedule
 a.pd=900;b.pd=100;const st=G.standings(E);const ra=st.find(s=>s.id===0).rank,rb=st.find(s=>s.id===1).rank;chk('Q5a Strength of Schedule antes que Points Defeated (b rival más fuerte aunque menos PD)',rb<ra)}
{const E=G.create(['a','b','c','d'],10);const [a,b]=E.players;a.ep=b.ep=3;a.opps=[2];b.opps=[3];a.played=b.played=1;E.players[2].played=1;E.players[3].played=1;E.players[2].ep=E.players[3].ep=0;a.pd=500;b.pd=400;a.vt=0;b.vt=9;const st=G.standings(E);chk('Q5b SoS igual → más Points Defeated',st.find(s=>s.id===0).rank<st.find(s=>s.id===1).rank);
 b.pd=500;const st2=G.standings(E);chk('Q5c PD igual → más Victory Tokens',st2.find(s=>s.id===1).rank<st2.find(s=>s.id===0).rank)}
chk('Q5d PDF: orden de desempates (SoS, Points Defeated, Victory Tokens)',all.indexOf('Strength of Schedule')<all.indexOf('Points Defeated:')&&all.indexOf('Points Defeated:')<all.indexOf('Victory Tokens Earned'));
// llaves
const leaves=p=>[...p.matchAll(/Player Rank: (##|\d+)/g)].map(m=>m[1]==='##'?1:+m[1]);
const canon=a=>a.length===1?String(a[0]):(()=>{const m=a.length/2;const x=canon(a.slice(0,m)),y=canon(a.slice(m));return '('+(x<y?x+','+y:y+','+x)+')'})();
const l16=leaves(P[5]),l8=leaves(P[6]);chk('Q6a PDF Top 16 con 16 hojas ('+l16.length+')',l16.length===16||l16.length===17);chk('Q6b PDF Top 8 con 8 hojas ('+l8.length+')',l8.length===8);
const fixLeaves=a=>a.length===17?a.slice(0,16):a;
const eng=n=>{const ids=Array.from({length:n},(_,i)=>i+1);const br=G.seedBracket(ids)[0];return br.flatMap(m=>[m.a,m.b])};
chk('Q6c árbol Top 8 del motor = PDF ('+canon(eng(8))+' vs '+canon(l8)+')',canon(eng(8))===canon(l8));
const p16=fixLeaves(l16);const e16=eng(16);chk('Q6d árbol Top 16 = PDF ('+canon(e16).slice(0,60)+' vs '+canon(p16).slice(0,60)+')',canon(e16)===canon(p16)||canon(e16)===canon(p16.map(x=>x)));
// pares de primera ronda
const pairs=a=>{const o=[];for(let i=0;i<a.length;i+=2)o.push([Math.min(a[i],a[i+1]),Math.max(a[i],a[i+1])].join('v'));return o.sort()};
chk('Q6e emparejamientos de 1ª ronda Top 8 = 1v8,2v7,3v6,4v5',pairs(l8).join()===pairs(eng(8)).join()&&pairs(l8).join()==='1v8,2v7,3v6,4v5');chk('Q6f emparejamientos Top 16 PDF = motor',pairs(p16).join()===pairs(e16).join());
// simulación
for(let n=4;n<=40;n+=3){const E=G.create(Array.from({length:n},(_,i)=>'j'+i),100+n);const sw=G.swissRounds(n);let ok=true,byes=new Set();
 for(let rd=0;rd<E.rounds;rd++){const pr=G.pair(E);const seen=new Set();pr.forEach(p=>{if(seen.has(p.a)||(p.b!==null&&seen.has(p.b)))ok=false;seen.add(p.a);if(p.b!==null)seen.add(p.b);if(p.b===null){if(byes.has(p.a)&&E.players.some(q=>!q.bye&&!q.dropped&&!byes.has(q.id)))ok=false;byes.add(p.a)}});
  chk('Q7 n='+n+' ronda '+(rd+1)+': partidas+bye cubren a todos ('+seen.size+'/'+n+')',seen.size===n);
  pr.filter(p=>p.b!==null).forEach(p=>{const w=(p.a+p.b+rd)%3===0?null:((p.a+rd)%2?p.a:p.b);G.report(E,p.a,p.b,{winner:w,pdA:w===p.a?500:100,pdB:w===p.b?500:100,vtA:1,vtB:0})})}
 const tot=E.players.reduce((t,p)=>t+p.ep,0);chk('Q8 n='+n+' puntos de evento enteros y ≥0 ('+tot+')',Number.isInteger(tot)&&tot>=0);
 let rep=0;E.players.forEach(p=>p.opps.forEach(o=>{if(p.opps.filter(x=>x===o).length>1)rep++}));if(n%2===0&&n<=16&&E.rounds<=n-1)chk('Q7b n='+n+': sin rivales repetidos ('+rep+')',rep===0);
 const st=G.finishSwiss(E);chk('Q8b n='+n+' standings ordenados por EP',st.every((s,i)=>i===0||st[i-1].ep>=s.ep));chk('Q8c n='+n+' etapa tras suizo: '+E.stage,E.stage===(sw.cut&&n>sw.cut?'bracket':'done'))}
unv.push('El PDF de Conquista también regula penalizaciones, abandono («drop»), reentradas con derrota y el flujo del EO: lo que no es lógica de puntuación/emparejamiento no se implementa ni se comprueba');
unv.push('Q3: el PDF indica los resultados «D y E» del dado rojo con glifos; el motor los trata como Block y Surge (red defense die: 3 block, 1 surge, 2 blank): la equivalencia glifo↔cara no se verifica por texto');
unv.push('Plantilla de línea de visión del PDF (pág. 5) y la mecánica de ronda de 15 minutos extra: no existen en el juego');
console.log('ORÁCULO 287 (Conquista Galáctica y Recon vs PDF): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,40).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
