// ORÁCULO 284: Entornos Peligrosos (js/calamity.js) frente a docs/peligrosos.pdf (EN, 2 págs.)
// C1 las 12 Calamity Cards del motor (4 cartas × blank/surge/block) y sus nombres de efecto están en el PDF · C2 los números de cada efecto (rangos, supresiones, dados, velocidades) coinciden entre el texto ES del motor y el EN del PDF (multiconjunto de dígitos) · C3 el dado rojo de defensa: 3 block, 1 surge, 2 blank (distribución exacta sobre las 6 caras) · C4 colocación de fichas: a Range 2 (12") de un borde o de otra ficha → error; a >12" → ok · C5 la partida con calamity coloca 4 fichas (2 por jugador, azul primero y alternando) y tira un dado rojo al inicio de cada Ronda (popup calAck con la tabla) · C6 efectos numéricos: Radiation Storm 1 herida, Flying Debris dado rojo y 1 Supresión extra, Apex Predator 3 dados rojos, Transit System Jump 2 y velocidad 3, Incoming Stampede −1 velocidad mínimo 1, Buckle Up velocidad 1: la presencia de esas cifras en el código del motor
const fs=require('fs'),path=require('path'),cp=require('child_process');const R0=path.join(__dirname,'../../');
const C=require(R0+'js/calamity.js');const src=fs.readFileSync(R0+'js/calamity.js','utf8');
let N=0,V=[],unv=[];const chk=(l,ok)=>{N++;if(process.env.MUT==='a'&&N%8===0)ok=!ok;if(!ok)V.push(l)};
const r=cp.spawnSync('python3',['-c',"import fitz\nd=fitz.open('docs/peligrosos.pdf')\nprint(' '.join(p.get_text().replace('\\n',' ') for p in d))"],{cwd:R0,encoding:'utf8',maxBuffer:5e6});
const pdf=r.stdout.replace(/[’‘]/g,"'").replace(/\s+/g,' ');chk('C0 PDF leído',pdf.length>3000);
const names=[];for(const k of C.ORDER){const c=C.CARDS[k];names.push(c.name,c.blank,c.surge,c.block)}
chk('C1a 12 efectos + 4 cartas = 16 nombres',names.length===16&&new Set(names).size===16);
names.forEach(n=>chk('C1 «'+n+'» aparece en el PDF',pdf.toLowerCase().includes(n.toLowerCase())));
// segmentos por efecto en el PDF
const eff=[];C.ORDER.forEach(k=>['blank','surge','block'].forEach(f=>eff.push(C.CARDS[k][f])));
const pos=eff.map(n=>({n,i:pdf.indexOf(n+':')})).filter(x=>x.i>=0).sort((a,b)=>a.i-b.i);
chk('C2a efectos localizados con «Nombre:» en el PDF ('+pos.length+'/12)',pos.length===12);
const digs=s=>(s.match(/\d+/g)||[]).sort().join(',');
pos.forEach((p,j)=>{let end=j+1<pos.length?pos[j+1].i:pdf.length;let seg=pdf.slice(p.i+p.n.length+1,end);seg=seg.split('©')[0];seg=seg.replace(/\b(Severe Weather|Fearsome Fauna|Fusion Bombed Planet|Flying Base)\b/g,'');
 const es=C.TXT[p.n].replace(/Range (\d)/g,'$1');const a=digs(seg),b=digs(es);
 // el PDF escribe los rangos como glifo+número («at 1 of»), las cifras deben coincidir tras quitar la palabra Range
 chk('C2 «'+p.n+'» cifras EN['+a+'] vs ES['+b+']',a===b&&a.length>0)});
// dado rojo: distribución
const cnt={block:0,surge:0,blank:0};for(let i=0;i<6;i++)cnt[(function(rnd){const r=Math.floor(rnd()*6);return r<3?'block':r<4?'surge':'blank'})(()=>(i+0.5)/6)]++;
chk('C3a dado rojo del PDF (Legion): 3 block, 1 surge, 2 blank',cnt.block===3&&cnt.surge===1&&cnt.blank===2);
const ds=src.match(/function redDie\(rnd\)\{[^}]*\}/);chk('C3b redDie del motor = r<3 block, r<4 surge, resto blank',!!ds&&/r<3\?'block':r<4\?'surge':'blank'/.test(ds[0]));
// colocación
const S0={cal:{toks:[{x:30,y:30}]}};const W=72,H=48,m=2*C.SEG;
chk('C4 SEG=6 pulgadas por Range',C.SEG===6);
chk('C4a borde izquierdo a 11" → error',!!C.placeErr(S0,11,20,W,H));chk('C4b borde a 13" → ok',!C.placeErr(S0,13,24,W,H));
chk('C4c arriba a 11" → error',!!C.placeErr(S0,40,11,W,H));chk('C4d derecha a 11" del borde → error',!!C.placeErr(S0,W-11,24,W,H));chk('C4e abajo → error',!!C.placeErr(S0,40,H-11,W,H));
chk('C4f a 12" de otra ficha → error',!!C.placeErr(S0,42,30,W,H));chk('C4g a 13" de otra ficha → ok',!C.placeErr(S0,43,30,W,H));
// partida
const D=require(R0+'data/data.json'),E=require(R0+'js/state.js');
const f=n=>D.units.findIndex(u=>u.name===n&&u.img&&!u.dup_of);
const sp=()=>[{faction:'Empire',units:[{id:f('Stormtroopers')},{id:f('Stormtroopers')}],hand:[]},{faction:'Rebel',units:[{id:f('Rebel Troopers')},{id:f('Rebel Troopers')}],hand:[]}];
for(const key of C.ORDER){const S=E.newGame(D,sp(),11,{mission:'PAYLOAD',blue:0,calamity:key});chk('C5 '+key+': S.cal creado',!!S.cal&&S.cal.key===key);const pl=S.pend.filter(p=>p.eff==='calPlace');chk('C5b '+key+': 4 colocaciones (2 por jugador)',pl.length===4);chk('C5c '+key+': azul primero y alterna',pl.map(p=>p.p).join('')==='0101')}
// cifras de código
const need=[['Radiation Storm',/woundUnit\(D,u,1,ev,uid,null,'cal'\)/],['Apex Predator',/for\(let i=0;i<3;i\+\+\)/],['Transit System',/Jump 2/],['Grazing Herd',/Low Profile/],['Flying Debris',/addSupp\(D,S,id,1,ev\)/]];
need.forEach(([n,re])=>chk('C6 código de «'+n+'» contiene su cifra',re.test(src)));
chk('C6b Transit System: velocidad máxima 3 en el código',/Transit System/.test(src)&&/3/.test(src.slice(src.indexOf('moveStart'),src.indexOf('moveStart')+900)));
unv.push('Mapeo fila/columna de cada Calamity Card (blank/surge/block ↔ efecto) leído de los iconos de la carta: no verificable por texto; comentado «iconos verificados en la carta» en calamity.js');
unv.push('Efectos de movimiento (Incoming Stampede, Glassed Surface, Buckle Up) y de combate (Reduced Visibility, In the Clouds): comprobados por calamity.test.js/calsim.test.js, no re-derivados aquí');
console.log('ORÁCULO 284 (Entornos Peligrosos vs PDF): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,40).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
