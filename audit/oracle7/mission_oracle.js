// Oráculo 7 (preparación y misiones): determinar jugador azul, construcción de misión (p.19-20), mazos vacíos, territorio, Contender/Asegurar (p.20) y puntuación de la Fase Final de las 10 misiones de despliegue. Expectativas escritas desde el reglamento y el texto de cada carta; el motor solo se lee para compararlo.
const J=require('path').resolve(__dirname,'../../js');const fs=require('fs');
const D=JSON.parse(fs.readFileSync(J+'/../data/data.json'));
const E=require(J+'/testprio.js')(require(J+'/state.js'));
const UNVERIFIED=["Baraja de Batalla (3 Objetivo + 3 Secundaria + 3 Ventaja sin repetir): la validación solo existe en la interfaz (js/play.js) y no se puede ejecutar en node.", "Fichas que tocan a la vez Territorio aliado y enemigo (escena 'mixta'): el reglamento no define 'dentro' con precisión; el oráculo descarta esas escenas (0 en las 10 misiones estándar con el muestreo actual).", "Reubicación de fichas de Shifting Priorities y Payload y bonus +2 PV de Payload (payloadBonus): no ocurren dentro de scoreEndPhase, no cubiertos.", "Misiones de Turning Point/Tours (tp:*), efectos de cartas Secundarias/Ventaja y Despliegue (Prepared Positions, Vanguard): fuera del alcance de este oráculo.", "Mecánicas de reclamar/soltar recursos (assets) y colocación de terreno: no cubiertas.", "Reciclado del mazo con 3 cartas: inalcanzable en partidas reales; cubierto solo con mazos sintéticos de 1-2 cartas.", "Escenas con el líder a 3\" ± 0,04\" del borde de la ficha se descartan por tolerancia numérica del muestreo.", "Condición de fin de partida a 12 PV: verificada en el oráculo 3, no aquí."];
const viol=[];const V=(c,m)=>viol.push('«'+c+'»: '+m);let cases=0;
const ui=(n)=>typeof n==='number'?n:D.units.findIndex(u=>u.name.toLowerCase()===n.toLowerCase()&&!u.dup_of&&u.img);
const GEN=[0,6,22,29,34,37,47]; // Ploy, Push, Standing Orders, Ambush, Aggression, Discretion, Assault
function cmdGame(f0,u0,f1,u1,h0,h1,seed){const S=E.newGame(D,[{faction:f0,units:u0.map(n=>({id:ui(n)})),hand:(h0||GEN).slice()},{faction:f1,units:u1.map(n=>({id:ui(n)})),hand:(h1||GEN).slice()}],seed||3,{});
 for(const p of [0,1])S.players[p].units.forEach((id,k)=>{S.units[id].deployed=true;S.units[id].minis.forEach((m,j)=>{m.x=3+(k%9)*7+j*1.3;m.y=(p?30:6)+Math.floor(k/9)*6;m.ang=0})});S.phase='command';S.sub='select';S.turn=null;S.priority=null;S.pend=[];S.round=1;return S}
const ap=(S,a)=>E.apply(D,S,a);
const ids=(S,p)=>S.players[p].units;
const MB=require(J+'/missionbuild.js'),Mission=require(J+'/mission.js'),Geo=require(J+'/geometry.js');
let seed=13572468;const rnd=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};const ri=(a,b)=>a+Math.floor(rnd()*(b-a+1));
const clone=o=>JSON.parse(JSON.stringify(o));

// ====== A1: determinar jugador azul (p.19): cada jugador tira 4 dados negros de ataque; azul = más b; empate: más a; empate: más c; si no, se repite ======
// Dado negro: 8 caras = 3 Hit, 1 Crit, 1 Surge, 3 Blank. Se alimenta el RNG con valores que producen caras conocidas: (cara+0.5)/8 con caras 0-2 Hit, 3 Crit, 4 Surge, 5-7 Blank
const seqRng=vals=>{let i=0;return ()=>{if(i>=vals.length)throw new Error('RNG agotado');return vals[i++]}};
const FACE={H:0.5/8,C:3.5/8,S:4.5/8,B:6.5/8};const faces=s=>[...s].map(c=>FACE[c]);
const cnt3=s=>['C','H','S'].map(k=>(s.match(new RegExp(k,'g'))||[]).length);
const winner=(x,y)=>{for(let k=0;k<3;k++)if(x[k]!==y[k])return x[k]>y[k]?0:1;return null};
{const pairs=[['CBBB','BBBB'],['BBBB','CBBB'],['CCBB','CBBB'],['HHBB','HBBB'],['BBBB','HBBB'],['SBBB','BBBB'],['BBBB','SBBB'],['CHHS','CHHB'],['CHHB','CHHS'],['HHSB','HSSB'],['CCCC','CCCB'],['HHHH','CBBB'],['SSSS','HBBB'],['CHSB','CHBB'],['CHSB','CBSB']];
 for(const [a,b] of pairs){cases++;const e=winner(cnt3(a),cnt3(b));const r=MB.rollBlue(seqRng(faces(a).concat(faces(b))));if(r.blue!==e)V('AZUL','dados '+a+' vs '+b+': motor azul='+r.blue+', reglamento='+e);
  if(JSON.stringify(r.dice)!==JSON.stringify([cnt3(a),cnt3(b)]))V('AZUL','dados registrados '+JSON.stringify(r.dice)+' ≠ '+JSON.stringify([cnt3(a),cnt3(b)]))}
 // empate total: se repiten las tiradas hasta romper el empate
 for(const [a,b] of [['BBBB','BBBB'],['CHSB','CHSB'],['HHSS','HHSS'],['CCCC','CCCC']]){cases++;const r=MB.rollBlue(seqRng(faces(a).concat(faces(b),faces('CBBB'),faces('BBBB'))));if(r.blue!==0||JSON.stringify(r.dice)!==JSON.stringify([cnt3('CBBB'),cnt3('BBBB')]))V('AZUL','empate total '+a+'='+b+': debe repetirse y decidir la nueva tirada; motor azul='+r.blue+' dados '+JSON.stringify(r.dice))}
 // las 8 caras del dado negro: 3 Hit, 1 Crit, 1 Surge, 3 Blank
 {const t={H:0,C:0,S:0};for(let k=0;k<8;k++){cases++;const r=MB.rollBlue(seqRng([(k+.5)/8,6.5/8,6.5/8,6.5/8,3.5/8,3.5/8,3.5/8,3.5/8]));t.C+=r.dice[0][0];t.H+=r.dice[0][1];t.S+=r.dice[0][2]}
  if(t.H!==3||t.C!==1||t.S!==1)V('AZUL','caras del dado negro en 8 valores uniformes: Hit '+t.H+' Crit '+t.C+' Surge '+t.S+' (reglamento 3/1/1)')}
 // start(): el azul resulta de los dados y empieza a construir la misión
 const DK=[{obj:['O1','O2','O3'],sec:['S1','S2','S3'],adv:['A1','A2','A3']},{obj:['P1','P2','P3'],sec:['T1','T2','T3'],adv:['B1','B2','B3']}];let b0=0,b1=0;
 for(let sd=1;sd<=400;sd++){cases++;const B=MB.start(DK,sd);const w=winner(B.dice[0],B.dice[1]);if(w!==B.blue)V('AZUL','semilla '+sd+': dados '+JSON.stringify(B.dice)+' → azul '+B.blue+', reglamento '+w);if(B.turn!==B.blue)V('AZUL','el azul empieza a construir la misión');B.blue?b1++:b0++}
 if(Math.min(b0,b1)<120)V('AZUL','el azul no se reparte (≈50/50): '+b0+'/'+b1)}

// ====== A2: construir la misión (p.19-20) con modelo propio ======
// 1) El azul revela la carta superior de su mazo de Objetivo O de Secundario; el rival revela la del otro tipo; luego cada uno revela la superior de su mazo de Ventaja.
// 2) Empezando por el azul, los jugadores alternan modificando la misión; cada uno 2 veces (4 en total): Objetivo, Secundaria, Ventaja propia (descarta la actual), Ventaja del rival (la revela él), mover el azul, o pasar.
// 3) Vacíos: si un mazo no tiene cartas, se baraja el descarte (incluida la carta recién descartada) y se revela la superior.
{const types=['obj','sec','adv'];
 const mkDecks=n=>[0,1].map(p=>({obj:[...Array(n)].map((_,i)=>'O'+p+i),sec:[...Array(n)].map((_,i)=>'S'+p+i),adv:[...Array(n)].map((_,i)=>'A'+p+i)}));
 let ok=0,reshuf=0;
 for(const n of [3,3,3,2,1]){for(let sd=1;sd<=120;sd++){
  const B0=MB.start(mkDecks(n),sd*7+n);
  // modelo: copia independiente del estado del motor (orden de mazo ya barajado: el orden lo da el motor, el modelo solo exige respetarlo)
  const M={blue:B0.blue,turn:B0.blue,step:'first',mods:[0,0],deck:clone(B0.deck),disc:clone(B0.disc),slot:{obj:null,sec:null,adv:[null,null]}};
  const total=[0,1].map(p=>({obj:n,sec:n,adv:n}));
  const reveal=(p,t,slotIdx,expectNew)=>{ // modelo del reglamento: descarta la actual (a la pila de su dueño) y revela la superior del mazo de p
   const cur=t==='adv'?M.slot.adv[slotIdx]:M.slot[t];if(cur)M.disc[cur.owner][t].push(cur.name);
   let reshuffled=false;if(!M.deck[p][t].length){reshuffled=true;M.deck[p][t]=M.disc[p][t].slice();M.disc[p][t]=[]} // el orden tras barajar lo decide el motor: se comprueba solo que sale una carta de ese conjunto
   return {reshuffled,cur}};
  let B=B0,step=0,bad=false;
  const check=(B,M,tag)=>{ // conservación por jugador/tipo: mazo+descarte+tablero = n
   for(const p of [0,1])for(const t of types){let c=B.deck[p][t].length+B.disc[p][t].length;if(t==='adv'){if(B.slot.adv[p]&&B.slot.adv[p].owner===p)c++}else if(B.slot[t]&&B.slot[t].owner===p)c++;if(c!==n){V('MISION','conservación de cartas '+t+' jugador '+p+': '+c+' ≠ '+n+' ('+tag+')');bad=true}}
   // los descartes de Ventaja: la carta de la casilla del jugador p es siempre de p
   if(B.slot.adv[0]&&B.slot.adv[0].owner!==0||B.slot.adv[1]&&B.slot.adv[1].owner!==1)V('MISION','la Ventaja de cada lado debe ser de su dueño');
  };
  // primera acción: solo el azul y solo obj|sec
  cases++;if(!MB.act(B,1-B.blue,'obj').error)V('MISION','el rojo no puede revelar primero');
  cases++;if(!MB.act(B,B.blue,'adv').error)V('MISION','la primera revelación solo puede ser Objetivo o Secundaria');
  const c0=rnd()<.5?'obj':'sec';const topB=B.deck[B.blue][c0][0],topR=B.deck[1-B.blue][c0==='obj'?'sec':'obj'][0];
  let r=MB.act(B,B.blue,c0);cases++;if(r.error){V('MISION','primera acción rechazada: '+r.error);continue}B=r.state;
  const other=c0==='obj'?'sec':'obj';
  if(!B.slot[c0]||B.slot[c0].name!==topB||B.slot[c0].owner!==B.blue)V('MISION','el azul revela la carta superior de su mazo de '+c0+' ('+topB+'); motor '+JSON.stringify(B.slot[c0]));
  if(!B.slot[other]||B.slot[other].name!==topR||B.slot[other].owner!==1-B.blue)V('MISION','el rival revela la superior del otro tipo ('+topR+'); motor '+JSON.stringify(B.slot[other]));
  if(!B.slot.adv[0]||!B.slot.adv[1]||B.slot.adv[0].owner!==0||B.slot.adv[1].owner!==1)V('MISION','cada jugador revela su Ventaja');
  if(B.mods[0]||B.mods[1]||B.step!=='mod'||B.turn!==B.blue)V('MISION','tras las revelaciones empieza la fase de modificación por el azul (paso '+B.step+', turno '+B.turn+')');
  M.slot={obj:null,sec:null,adv:[null,null]};M.slot[c0]={name:topB,owner:B.blue};M.slot[other]={name:topR,owner:1-B.blue};M.slot.adv=[B.slot.adv[0],B.slot.adv[1]];
  M.deck[B.blue][c0].shift();M.deck[1-B.blue][other].shift();M.deck[0].adv.shift();M.deck[1].adv.shift();check(B,M,'inicio');
  // 4 modificaciones, alternando empezando por el azul (inicial)
  const firstBlue=B.blue;const order=[firstBlue,1-firstBlue,firstBlue,1-firstBlue];let ex=firstBlue;
  for(let k=0;k<4;k++){
   const p=order[k];cases++;if(B.turn!==p)V('MISION','la modificación '+(k+1)+' corresponde al jugador '+p+' (alternan empezando por el azul inicial); motor turno '+B.turn);
   // acción de otro jugador rechazada
   if(!MB.act(B,1-p,'pass').error)V('MISION','solo puede modificar quien tiene el turno');
   const ch=['obj','sec','adv','advOpp','blue','pass'][ri(0,5)];const pre=clone(B);let model=null;
   // modelo
   const mm=clone(M);const doReveal=(who,t,idx)=>{const cur=t==='adv'?mm.slot.adv[idx]:mm.slot[t];if(cur)mm.disc[cur.owner][t].push(cur.name);let reshuf=false;if(!mm.deck[who][t].length){reshuf=true;mm.deck[who][t]=mm.disc[who][t].slice();mm.disc[who][t]=[]}return reshuf};
   let expTop=null,reshuf=false,who=null,t=null;
   if(ch==='obj'||ch==='sec'){who=p;t=ch}else if(ch==='adv'){who=p;t='adv'}else if(ch==='advOpp'){who=1-p;t='adv'}
   if(who!==null){reshuf=doReveal(who,t,t==='adv'?who:0);if(!reshuf)expTop=mm.deck[who][t][0];}
   r=MB.act(B,p,ch);if(r.error){V('MISION','modificación válida '+ch+' rechazada: '+r.error);bad=true;break}B=r.state;
   if(who!==null){const sl=t==='adv'?B.slot.adv[who]:B.slot[t];
    if(!sl||sl.owner!==who)V('MISION','la carta revelada por «'+ch+'» debe ser del mazo del jugador '+who+'; motor '+JSON.stringify(sl));
    else if(!reshuf&&sl.name!==expTop)V('MISION','«'+ch+'» debe revelar la carta superior del mazo ('+expTop+'); motor '+sl.name);
    else if(reshuf){reshuf=true;const pool=mm.deck[who][t];if(!pool.includes(sl.name))V('MISION','mazo vacío: tras barajar el descarte (con la carta recién descartada) la carta revelada debe salir de ellas; motor '+sl.name+' ∉ ['+pool+']')}
    // la carta que se sustituye va al descarte de su dueño
    const cur0=t==='adv'?pre.slot.adv[who]:pre.slot[t];if(cur0&&!reshuf&&!B.disc[cur0.owner][t].includes(cur0.name))V('MISION','la carta sustituida ('+cur0.name+') debe ir al descarte de su dueño');
    // actualizar modelo
    const cur=t==='adv'?M.slot.adv[who]:M.slot[t];if(cur)M.disc[cur.owner][t].push(cur.name);if(!M.deck[who][t].length){M.deck[who][t]=M.disc[who][t].slice();M.disc[who][t]=[];reshuf=true}
    const nm=sl.name;const ix=M.deck[who][t].indexOf(nm);if(ix>=0)M.deck[who][t].splice(ix,1);const ns={name:nm,owner:who};if(t==='adv')M.slot.adv[who]=ns;else M.slot[t]=ns;if(reshuf)reshuf++}
   if(ch==='blue'){if(B.blue!==p)V('MISION','mover el marcador azul: ahora el azul es '+p+'; motor '+B.blue);M.blue=p}else if(B.blue!==(M.blue))V('MISION','solo la acción «blue» cambia el jugador azul');
   M.mods[p]++;if(B.mods[p]!==M.mods[p])V('MISION','recuento de modificaciones del jugador '+p+': '+B.mods[p]+' ≠ '+M.mods[p]);
   check(B,M,'tras '+ch);if(rnd()<0)break}
  cases++;if(B.step!=='done')V('MISION','tras 2 modificaciones por jugador la misión debe estar construida; paso '+B.step);if(!MB.act(B,0,'pass').error&&!MB.act(B,1,'pass').error)V('MISION','construida la misión no se admite más modificación');
  cases++;const R=MB.result(B);if(R.mission!==B.slot.obj.name||R.secondary!==B.slot.sec.name||R.blue!==B.blue||R.advantage[0]!==B.slot.adv[0].name||R.advantage[1]!==B.slot.adv[1].name)V('MISION','resultado inconsistente');ok++}}
 console.log('A2: misiones construidas',ok)}

// ====== B: Contender, Asegurar y puntuación de la Fase Final (p.20 «Contesting»/«Securing», texto de cada Carta de Batalla) ======
// Contender: el líder de la unidad a Range ½ (3") de la ficha y la unidad no está en Pánico. Asegurar: el jugador con MÁS unidades Contendiendo (estricto).
// Territorio: los mapas son cuadrículas de 3" (B = Territorio del azul, R = del rojo, . = Disputado). «Dentro» = alguna parte de la ficha; «completamente dentro» = toda ella.
{const R_SMALL=27/25.4/2,POI_R=1;
 const MAPNAME=['BREAKTHROUGH','CONTACT, CONTACT!','OUTFLANK','SHIFTING PRIORITIES','INTERCEPT SIGNALS','PAYLOAD','CAULDRON','RECOVER THE RESEARCH','BUNKER ASSAULT','CLOSE THE POCKET'];
 const ARM0=['Rebel Troopers','Rebel Troopers','Rebel Troopers','Rebel Veterans','Rebel Commandos','Rebel Commandos'],ARM1=['Stormtroopers','Stormtroopers','Stormtroopers','Scout Troopers','Snowtroopers','Stormtroopers'];
 // celda de la carta tal como está en los datos (azul arriba si el azul es el jugador 0; si el azul es el 1 el campo se gira 180°)
 const bTop=name=>{const m=D.maps[name];let sy=0,n=0;m.t.forEach((r,j)=>{for(const c of r)if(c==='B'){sy+=j*3+1.5;n++}});return n?sy/n<m.H/2:true}; // ¿la carta dibuja al azul en la mitad de arriba?
 const rawCell=(name,x,y,blue)=>{const m=D.maps[name];const flip=(blue===0)!==bTop(name); // convención del campo: el jugador 0 ocupa la mitad de y pequeña
  const X=flip?m.W-x:x,Y=flip?m.H-y:y;const i=Math.min(Math.floor(X/3),m.t[0].length-1),j=Math.min(Math.floor(Y/3),m.t.length-1);return m.t[j][i]};
 // letras de las celdas que toca la ficha (muestreo de 40 puntos dentro del círculo y 1 en el centro); se devuelven respecto a p: 'a' aliado, 'e' enemigo, 'c' disputado
 const cellsOf=(name,q,p,blue)=>{const set=new Set();const pts=[[q.x,q.y]];for(let k=0;k<48;k++){const a=k*Math.PI/24,r=k%2?POI_R*0.97:POI_R*0.55;pts.push([q.x+r*Math.cos(a),q.y+r*Math.sin(a)])}
  for(const [x,y] of pts){const c=rawCell(name,x,y,blue);set.add(c==='.'?'c':((c==='B')===(p===blue)?'a':'e'))}return set};
 const terrKind=(name,q,p,blue)=>{const s=cellsOf(name,q,p,blue);if(s.has('a')&&s.has('e'))return 'mixed';if(s.has('a'))return 'ally';if(s.has('e'))return 'enemy';return 'contested'};
 const mkState=(name,blue,seedN)=>{global.ACT_F='Rebel';const S=cmdGame('Rebel',ARM0,'Empire',ARM1,GEN,GEN,seedN||3);S.format='standard';S.blue=blue;S.round=2;S.vp=[0,0];S.rng=12345;
  S.mission=Mission.setup(D,S,rnd,name,false);return S};
 let nMis=0,nMix=0,total={};
 const rank=(S,id)=>D.units[S.units[id].def].rank;
 for(const name of MAPNAME){total[name]=0;for(let t=0;t<90;t++){
   const blue=t%2;const S=mkState(name,blue,t+1);const M=S.mission;
   if(!M||!M.poi||!M.poi.length){V('MISION',name+': sin POI tras la preparación');break}
   {const m0=D.maps[name];const flip=(blue===0)!==bTop(name);const want=m0.poi.map(([x,y])=>flip?[m0.W-x,m0.H-y]:[x,y]).map(p=>p.join()).sort().join('|'),got=M.poi.map(q=>[q.x,q.y].join()).sort().join('|');cases++;if(want!==got)V('MISION '+name,'posición de las fichas de objetivo (azul='+blue+'): motor '+got+' ≠ carta '+want)}
   // posiciones de líderes: cerca de las fichas a distintas distancias (0..6")
   const ids_=Object.keys(S.units);
   for(const id of ids_){const u=S.units[id];u.deployed=true;u.defeated=false;u.tokens=u.tokens||{};u.tokens.suppression=0;const near=rnd()<.78;const q=M.poi[ri(0,M.poi.length-1)];const ang=rnd()*6.283,d=near?0.3+rnd()*6:3+rnd()*30;
    let x=near?q.x+Math.cos(ang)*d:rnd()*70+1,y=near?q.y+Math.sin(ang)*d:rnd()*34+1;x=Math.max(1.5,Math.min(70.5,x));y=Math.max(1.5,Math.min(34.5,y));
    u.minis.forEach((m,j)=>{m.dead=false;m.x=x+j*0.0;m.y=y+j*0.0;m.ang=0});u.minis.forEach((m,j)=>{m.x=x+(j%2)*1.2;m.y=y+Math.floor(j/2)*1.2});
    u.minis[0].x=x;u.minis[0].y=y;if(rnd()<.18){const c=D.units[u.def].courage;if(typeof c==='number')u.tokens.suppression=2*c+ri(0,1)}}
   // los tokens de objetivo no pueden solaparse con miniaturas: se ignora (solo importa el líder)
   const vang=new Set(),intel=new Set();for(const id of ids_){if(rnd()<.4)S.units[id].vanguard=true;if(rnd()<.4)S.units[id].intel=true}
   // expectativa propia: contendientes por ficha
   const contest=q=>{const res=[[],[]];for(const id of ids_){const u=S.units[id];const c=D.units[u.def].courage;const pan=typeof c==='number'&&u.tokens.suppression>=2*c;if(pan)continue;
     const l=u.minis[0];const gap=Math.hypot(l.x-q.x,l.y-q.y)-R_SMALL-POI_R;if(Math.abs(gap-3)<0.04)return null;if(gap<=3)res[u.owner].push(id)}return res};
   if(M.poi.some(q=>!contest(q))){continue} // borde ambiguo: se descarta la escena
   if(M.poi.some(q=>terrKind(name,q,0,blue)==='mixed')){nMix++;continue}
   const C={};M.poi.forEach(q=>C[q.id]=contest(q));const sec=q=>{const c=C[q.id];return c[0].length>c[1].length?0:c[1].length>c[0].length?1:null};
   const exp=[0,0];let bunkerWounds=null;
   // pre-heridas en búnkeres
   if(name==='BUNKER ASSAULT'){M.poi.forEach(q=>q.wounds=ri(0,2));bunkerWounds=M.poi.map(q=>q.wounds)}
   const kind=(q,p)=>terrKind(name,q,p,blue);
   for(const p of [0,1]){const f=(()=>{const mine=M.poi.filter(q=>sec(q)===p);switch(name){
     case 'BREAKTHROUGH':{let n=0;for(const q of M.poi){const k=kind(q,p);if(k==='ally'&&C[q.id][1-p].length===0)n++;if(k==='enemy'&&sec(q)===p)n+=2}return n}
     case 'CONTACT, CONTACT!':{let n=0;for(const q of mine){const k=kind(q,p);n+=k==='enemy'?2:1}return n}
     case 'OUTFLANK':{const vg=new Set();mine.forEach(q=>C[q.id][p].forEach(id=>{if(S.units[id].vanguard)vg.add(id)}));return mine.length+(vg.size>=2?1:0)}
     case 'SHIFTING PRIORITIES':case 'PAYLOAD':return mine.length;
     case 'INTERCEPT SIGNALS':{let n=0;for(const q of M.poi){if(kind(q,p)==='ally')continue;if(sec(q)===p||C[q.id][p].some(id=>S.units[id].intel))n++}return n}
     case 'CAULDRON':{let n=0;const full=M.poi.filter(q=>kind(q,0)==='contested');for(const q of mine){const k=kind(q,p);if(k==='ally')n++;else if(k==='contested'&&mine.some(o=>o!==q&&Math.hypot(o.x-q.x,o.y-q.y)-2*POI_R<=12+1e-6))n++}
       if(full.length>=2&&full.every(q=>sec(q)===p))n++;return n}
     case 'RECOVER THE RESEARCH':{const k=M.poi.filter(q=>C[q.id][p].length>0).length;return k>=4?3:k===3?2:k===2?1:0}
     case 'CLOSE THE POCKET':{let n=0;for(const q of mine)n+=(q.x===36&&q.y===18)?2:1;return n}
     case 'BUNKER ASSAULT':return null;default:return 0}})();exp[p]=f}
   if(name==='BUNKER ASSAULT'){ // heridas al inicio de la Fase Final, empezando por el azul; 3 Heridas = destruido
    const own=q=>{const dist=pp=>{let b=1e9;const m=D.maps[name];for(let j=0;j<m.t.length;j++)for(let i=0;i<m.t[0].length;i++){const c=rawCell(name,i*3+1.5,j*3+1.5,blue);if(((c==='B')===(pp===blue))&&c!=='.')b=Math.min(b,Math.hypot(i*3+1.5-q.x,j*3+1.5-q.y))}return b};return dist(0)<=dist(1)?0:1};
    const W=M.poi.map(q=>q.wounds),owner=M.poi.map(own);const destr=[0,0];
    for(const p of [blue,1-blue])M.poi.forEach((q,i)=>{if(owner[i]===p)return;if(sec(q)!==p)return;let w=1;if(C[q.id][p].some(id=>['Commander','Operative','Special Forces'].includes(rank(S,id))))w++;W[i]+=w});
    const gone=M.poi.map((q,i)=>W[i]>=3);M.poi.forEach((q,i)=>{if(gone[i])destr[1-owner[i]]++});
    for(const p of [0,1]){let n=0;M.poi.forEach((q,i)=>{if(!gone[i]&&sec(q)===p)n++});exp[p]=n+3*destr[p]}
    var expW=W,expGone=gone}
   total[name]++;cases++;nMis++;
   S.vp=[0,0];const ev=[];S.round=2;Mission.scoreEndPhase(D,S,ev);
   for(const p of [0,1])if(S.vp[p]!==exp[p])V('PUNTOS '+name,'jugador '+p+' (azul='+blue+'): PV motor '+S.vp[p]+' ≠ reglamento '+exp[p]+' · contendientes por ficha '+M.poi.map(q=>C[q.id][0].length+'-'+C[q.id][1].length).join(' ')+' · territorio '+M.poi.map(q=>kind(q,0)[0]).join(''));
   if(name==='BUNKER ASSAULT'){M.poi.forEach((q,i)=>{if(q.destroyed!==expGone[i])V('PUNTOS BUNKER','búnker '+i+' destruido motor '+q.destroyed+' ≠ '+expGone[i]+' (Heridas previstas '+expW[i]+')');if(!expGone[i]&&q.wounds!==expW[i])V('PUNTOS BUNKER','Heridas del búnker '+i+': motor '+q.wounds+' ≠ '+expW[i])})}
   // Ronda 1: no se puntúa («Starting in the second Round»)
   {const S1=clone(S);S1.vp=[0,0];S1.round=1;Mission.scoreEndPhase(D,S1,[]);cases++;if(S1.vp[0]||S1.vp[1])V('PUNTOS '+name,'en la Ronda 1 no se puntúa; motor '+S1.vp)}}}
 console.log('B: escenas puntuadas',nMis,'mixtas descartadas',nMix);for(const n of MAPNAME)if(total[n]<20)V('PUNTOS','la misión '+n+' solo se ejercitó '+total[n]+' veces')}

console.log('casos',cases,'violaciones',viol.length);if(process.env.LIST){console.log('UNVERIFIED ('+UNVERIFIED.length+'):');UNVERIFIED.forEach((x,i)=>console.log(' '+(i+1)+'. '+x))}
if(viol.length){const g={};viol.forEach(v=>g[v]=(g[v]||0)+1);Object.keys(g).slice(0,25).forEach(k=>console.log(' ✗',k.slice(0,300),g[k]>1?'(x'+g[k]+')':''));process.exit(1)}else console.log('SIN VIOLACIONES')
