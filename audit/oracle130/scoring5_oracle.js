// Oráculo 130 (independiente): STAKE YOUR CLAIM (tarjeta p.22: 1 VP por Dig Site asegurado sin Rubble; +1 VP al que asegura más Dig Sites en Territorio Disputado; secundaria: Comandante/Operativo disputando Dig Sites asegurados sin Rubble fuera de Territorio aliado +1 VP y en Territorio enemigo +1 VP) y DARING RESCUE (tarjeta p.24: Azul 1 VP por Prisionero que llevan sus unidades; Rojo 1 VP por Holding Cell que Asegura; 1 VP a quien tenga la unidad que lleva el VIP; secundaria: Herida en cada celda asegurada por el Rojo, celdas con ≥3 Heridas retiradas (2 VP al Rojo, no en la ronda 1); el Azul quita 1 Herida a sus celdas y 1 VP si asegura ≥2 celdas sin Heridas). Escenas aleatorias, geometría y solape círculo–celda propios. Base del 126: // Oráculo 126 (independiente): BLOCK BY BLOCK, puntuación AZUL y retirada (tarjeta p.26): «Special Rules: al final del paso Scoring VPs se retira cada Evacuation Site que el Azul Asegura. Por cada Evacuation Site que el Azul Asegura: 1 VP si está en Territorio aliado, 2 VP si está completamente en Territorio disputado, 3 VP si está en Territorio enemigo. Al retirar un Evacuation Site se retiran los Evacuee a Range ½ y el Azul gana 2 VP por cada uno.» Territorio por muestreo propio del círculo del POI sobre el mapa de colores. Base del 125: // Oráculo 125 (independiente): PUNTUACIÓN de la Fase Final de The Hammer Falls (Rojo: 1 VP por Defense Cannon asegurado; Azul: lo mismo + 1 VP si saca ≥2 impactos/críticos en n dados negros) y Block by Block (Rojo: 1 VP si disputa ≥2 Evacuation Sites, +1 si ≥3, +1 si ≥4, +1 si asegura un Evacuee) calculada con geometría propia (centro de peana − radio − radio POI ≤ 3″ = Range ½; asegura = estrictamente más unidades disputando). Escenas aleatorias. Base del 117: // Oráculo 117 (independiente): FICHAS VERDES AJENAS — Dodge (defensor), Surge de ataque y Surge de defensa gastados de un aliado: Clone Trooper↔Clone Trooper comparten las 3 fichas verdes (FAQ: «We\'re Not Regs» lo impide en ambos sentidos); con Battle Force 212th los Vehículos comparten Surge. Controles positivos y negativos con consumo medido. Base del 115: // Oráculo 115 (independiente): CONTROLES NEGATIVOS Y POSITIVOS DEL AIM AJENO: la ficha de Aim de un aliado solo se gasta si (Clone Trooper↔Clone Trooper | Exemplar de la misma facción) Y a ≤Range 2 (12″) Y con LOS; nunca con un aliado no clon, lejano o tras un muro alto. Base del 92: // Oráculo 92 (independiente): ESTADÍSTICO IV — VARIAS MINIATURAS: Spray, Blast y Guardian X. Cierra el límite del 90/91 (por casos): distribución exacta de Heridas del objetivo y del guardián. Distribución exacta de Heridas con Pierce X, Impact X, Armor [X], Danger Sense X, Cover X, Sharpshooter X, terreno, Dodge y surge, contra At.resolve.
//  S1 generador de azar: uniformidad (χ² en 64 casillas), correlación serie lag 1..4, independencia de pares consecutivos (8×8) y rachas
//  S2 caras de los dados: frecuencia de cada cara de ataque/defensa (χ² contra 8 y 6 caras) con el azar real del motor
//  S3 ataque completo: para reservas sintéticas sin palabras clave (colores, surge de ataque y defensa, Dodge) la distribución de Heridas del motor
//     (At.resolve) == distribución exacta calculada por enumeración independiente (χ² con casillas fusionadas, y media por z)
//  S4 cobertura (Cover 1/2 ligera/pesada contra reserva): distribución exacta con la regla de Cover (cancela dados de impacto antes de la defensa)
// Umbral de rechazo p<1e-4 por prueba (varias miles de pruebas: se contabilizan falsos positivos esperados). Semilla fija = reproducible.
const fs=require('fs'),path=require('path');const J=path.join(__dirname,'../../js/');
const D=JSON.parse(fs.readFileSync(J+'../data/data.json'));const E=require(J+'state.js'),At=require(J+'attack.js'),Dice=require(J+'dice.js');
if(process.env.MUT==='face')Dice.DEF.red[5]='block';if(process.env.MUT==='atk')Dice.ATK.black[7]='hit';
const V={},SEEN={};const viol=(id,msg)=>{(V[id]=V[id]||{n:0,ej:[]}).n++;if(V[id].ej.length<6)V[id].ej.push(msg.slice(0,300))};
// ---------- utilidades estadísticas ----------
function lgamma(x){const c=[76.18009172947146,-86.50532032941677,24.01409824083091,-1.231739572450155,0.1208650973866179e-2,-0.5395239384953e-5];let y=x,t=x+5.5;t-=(x+.5)*Math.log(t);let s=1.000000000190015;for(const q of c)s+=q/++y;return -t+Math.log(2.5066282746310005*s/x)}
function gammq(a,x){if(x<=0)return 1;if(x<a+1){let ap=a,sum=1/a,del=sum;for(let n=0;n<500;n++){ap++;del*=x/ap;sum+=del;if(Math.abs(del)<Math.abs(sum)*1e-12)break}return 1-sum*Math.exp(-x+a*Math.log(x)-lgamma(a))}
 let b=x+1-a,c=1e300,d=1/b,h=d;for(let i=1;i<500;i++){const an=-i*(i-a);b+=2;d=an*d+b;if(Math.abs(d)<1e-300)d=1e-300;c=b+an/c;if(Math.abs(c)<1e-300)c=1e-300;d=1/d;const del=d*c;h*=del;if(Math.abs(del-1)<1e-12)break}return Math.exp(-x+a*Math.log(x)-lgamma(a))*h}
const chiP=(x2,df)=>df<1?1:gammq(df/2,x2/2);
function chi(obs,exp){// fusiona casillas con esperado<5
 const o=[],e=[];let ao=0,ae=0;for(let i=0;i<obs.length;i++){ao+=obs[i];ae+=exp[i];if(ae>=5){o.push(ao);e.push(ae);ao=ae=0}}if(ae>0){if(o.length){o[o.length-1]+=ao;e[e.length-1]+=ae}else{o.push(ao);e.push(ae)}}
 let x=0;for(let i=0;i<o.length;i++)x+=(o[i]-e[i])**2/e[i];return {x2:x,df:o.length-1,p:chiP(x,o.length-1)}}
let NTEST=0,PMIN=1;const ALPHA=+process.env.ALPHA||1e-4;const test=(id,r,msg)=>{NTEST++;if(r.p<PMIN)PMIN=r.p;if(r.p<ALPHA)viol(id,msg+' χ²='+r.x2.toFixed(1)+' gl='+r.df+' p='+r.p.toExponential(2))};
// ---------- azar del motor: se usa el mismo generador que state.js (misma fórmula) para que el oráculo ejerza el camino real de dados ----------
function mk(seed){const S={rng:seed>>>0};return ()=>{let t=(S.rng+=0x6D2B79F5);t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}}

const AF={red:{hit:5,crit:1,surge:1,blank:1},black:{hit:3,crit:1,surge:1,blank:3},white:{hit:1,crit:1,surge:1,blank:5}},DF={red:{block:3,surge:1,blank:2},white:{block:1,surge:1,blank:4}};
function convolve(a,b){const o=[];for(let i=0;i<a.length;i++)for(let j=0;j<b.length;j++)o[i+j]=(o[i+j]||0)+a[i]*b[j];return o}
function atkDist(pool,surge){let M={'0,0':1};for(const col in pool)for(let k=0;k<pool[col];k++){const N={};for(const f in AF[col]){let g=f;if(g==='surge')g=surge==='hit'?'hit':surge==='crit'?'crit':'blank';const p=AF[col][f]/8;for(const key in M){const [h,c]=key.split(',').map(Number);const nk=(h+(g==='hit'?1:0))+','+(c+(g==='crit'?1:0));N[nk]=(N[nk]||0)+M[key]*p}}M=N}return M}
function blockDist(col,n,surge){let d=[1];const pb=DF[col].block/6+(surge==='block'?DF[col].surge/6:0);for(let i=0;i<n;i++)d=convolve(d,[1-pb,pb]);return d}
// Reglamento (secuencia de ataque): 5 Cover Pool (1 dado blanco por Impacto; ligera: Bloqueo; pesada: Bloqueo o Surge) → Dodge (cancela Impactos) → 6 Modificar dados: Impact X (si Armor: X Impactos pasan a Críticos), Armor X (cancela hasta X Impactos; Armor sin X: todos) → 7 Defensa (1 dado por Impacto o Crítico, + Danger Sense) → Pierce X (cancela hasta X Bloqueos) → Heridas = impactos+críticos − bloqueos
function exact(c){const A=atkDist(c.pool,c.aS);const out=[];const lvl=Math.max(0,Math.min(2,(c.ter==='light'?1:c.ter==='heavy'?2:0)+(c.cv||0))-(c.sharp||0));const pc=lvl===2?2/6:lvl===1?1/6:0;
 for(const key in A){const [h0,c0]=key.split(',').map(Number);const pa=A[key];
  for(let k=0;k<=h0;k++){let comb=1;for(let i=0;i<k;i++)comb=comb*(h0-i)/(i+1);const pk=pa*comb*Math.pow(pc,k)*Math.pow(1-pc,h0-k);if(!pk)continue;let h=h0-k,cr=c0;
   h=Math.max(0,h-(c.dodge||0));
   if(c.armor!==null&&c.armor!==undefined){const imp=Math.min(c.impact||0,h);h-=imp;cr+=imp;const cut=c.armor?Math.min(c.armor,h):h;h-=cut}
   const n=h+cr;const nd=n>0?n+(c.ds||0):0;const bd=blockDist(c.dc,nd,c.dS);for(let b=0;b<bd.length;b++){const b2=Math.max(0,b-(c.pierce||0));const w=Math.max(0,n-b2);out[w]=(out[w]||0)+pk*bd[b]}}}
 return out}
const BASEN=D.units.length;const tpl=D.units.find(u=>u.img&&!u.dup_of&&u.weapons&&u.weapons.length&&u.defense&&!(u.kw||[]).length&&u.size==='small');
function mkUnit(over,w){const u=JSON.parse(JSON.stringify(tpl));u.nmini=1;u.w=w||999;u.courage=99;u.kw=[];u.title='syn';u.name='syn'+D.units.length;Object.assign(u,over);u.dup_of=null;D.units.push(u);return D.units.length-1}
const rand=mk(4242);
if(process.env.MUT==='share'){const L=require('../../js/los.js');L.hasLOS=()=>true}

const MI=require('../../js/mission.js');const RS=27/25.4/2,PR=1,HALF=process.env.MUT==='half'?2.5:3;const MAPS=D.maps||{};
function build(name,seed){D.units.length=BASEN;const r=mk(900+seed*7);const nr=1+Math.floor(r()*4),nb=1+Math.floor(r()*4);
 const spec=[[],[]];const ids=[];for(let k=0;k<nr;k++)spec[0].push({id:mkUnit({type:'Trooper',courage:99})});for(let k=0;k<nb;k++)spec[1].push({id:mkUnit({type:'Trooper',courage:99})});
 const S=E.newGame(D,[{faction:'Empire',units:spec[0],hand:[]},{faction:'Rebel',units:spec[1],hand:[]}],500+seed);
 S.blue=1;S.round=2;S.vp=[0,0];S.adv=[null,null];
 const poi=[];const types=name==='tp:STAKE YOUR CLAIM'?['Dig Site','Dig Site','Dig Site','Dig Site','Dig Site']:name==='tp:DARING RESCUE'?['Holding Cell','Holding Cell','Holding Cell','Holding Cell','VIP']:name==='tp:THE HAMMER FALLS'?['Defense Cannon','Defense Cannon','Defense Cannon','Defense Cannon','Defense Cannon']:['Evacuation Site','Evacuation Site','Evacuation Site','Evacuation Site','Evacuation Site','Evacuation Site','Evacuee','Evacuee'];
 types.forEach((t,j)=>poi.push({id:'p'+j,type:t,x:6+r()*60,y:4+r()*28,destroyed:false,wounds:0}));
 const M=MAPS[name]||{};S.mission={name,poi,holos:[],bombs:[],bombRm:{},cdest:{},reinf:0,t:M.t||[],W:M.W||72,H:M.H||36};
 // unidades: a veces encima de un POI, a veces libres
 for(const id of Object.keys(S.units)){const u=S.units[id];u.deployed=true;u.defeated=false;u.minis.forEach(m=>{m.dead=false;m.ang=0;if(r()<0.7){const q=poi[Math.floor(r()*poi.length)];const a=r()*6.283,d=r()*(HALF+RS+PR+1.5);m.x=q.x+Math.cos(a)*d;m.y=q.y+Math.sin(a)*d}else{m.x=3+r()*66;m.y=3+r()*30}})}
 return S}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function contest(S,q){const c=[0,0];for(const id in S.units){const u=S.units[id];if(u.defeated||!u.deployed)continue;const m=u.minis.find(x=>!x.dead);if(!m)continue;if(dist(m,q)-RS-PR<=HALF+0.001)c[u.owner]++}return c}
const secOf=(S,q)=>{const c=contest(S,q);return c[0]>c[1]?0:c[1]>c[0]?1:null};


const MAPS2=D.maps;const cellsOf=(mapName,q)=>{const t=MAPS2[mapName].t;const set=new Set();for(let j=Math.floor((q.y-PR)/3);j<=Math.floor((q.y+PR)/3);j++)for(let i=Math.floor((q.x-PR)/3);i<=Math.floor((q.x+PR)/3);i++){const dx=Math.max(i*3-q.x,0,q.x-(i*3+3)),dy=Math.max(j*3-q.y,0,q.y-(j*3+3));if(dx*dx+dy*dy<PR*PR-1e-9){const r=t[j];set.add(r&&r[i]?r[i]:'.')}}return set};
const NS=+process.env.NSAMP||600;let BAD=0;const bad=[];NTEST=0;
const rk=(S,id)=>D.units[S.units[id].def].rank;
for(let i=0;i<NS&&bad.length<8;i++){
 // ---- Stake Your Claim ----
 {const S=build('tp:STAKE YOUR CLAIM',i);const r=mk(31+i),poi=S.mission.poi,blue=S.blue;S.round=2+(i%2);
  S.mission.t=MAPS2['tp:STAKE YOUR CLAIM'].t;S.mission.W=MAPS2['tp:STAKE YOUR CLAIM'].W;S.mission.H=MAPS2['tp:STAKE YOUR CLAIM'].H;
  poi.forEach(q=>{q.rubble=r()<0.4?1+Math.floor(r()*2):0;if(r()<0.5){const k=Math.floor(r()*3);if(k===0)q.y=15+(r()-0.5)*3;else if(k===1)q.x=12+(r()-0.5)*3;else q.y=27+(r()-0.5)*2.4}});
  for(const id in S.units){const u=S.units[id];D.units[u.def].rank=['Commander','Operative','Corps'][Math.floor(r()*3)];if(r()<0.5){const q=poi[Math.floor(r()*poi.length)];u.minis.forEach(m=>{m.x=q.x+(r()-0.5)*1.5;m.y=q.y+(r()-0.5)*1.5})}}
  const col=p=>p===blue?'B':'R';const exp=[0,0];
  const secured=p=>poi.filter(q=>secOf(S,q)===p);
  for(const p of [0,1]){exp[p]+=secured(p).filter(q=>!(q.rubble>0)).length}
  const cc=p=>secured(p).filter(q=>cellsOf('tp:STAKE YOUR CLAIM',q).has('.')).length;
  for(const p of [0,1])if(cc(p)>cc(1-p))exp[p]+=1;
  for(const p of [0,1]){let g1=false,g2=false;for(const q of secured(p)){if(q.rubble>0)continue;let ok=false;for(const id in S.units){const u=S.units[id];if(u.owner!==p||u.defeated||!u.deployed)continue;const m=u.minis.find(x=>!x.dead);if(!m||!['Commander','Operative'].includes(rk(S,id)))continue;if(dist(m,q)-RS-PR<=HALF+0.001)ok=true}
    if(!ok)continue;const c=cellsOf('tp:STAKE YOUR CLAIM',q);if(!c.has(col(p)))g1=true;if(c.has(col(1-p)))g2=true}
   exp[p]+=(g1?1:0)+(g2?1:0)}
  if(process.env.MUT==='syc')exp[0]+=1;
  const ev=[];MI.scoreEndPhase(D,S,ev);NTEST++;
  if(S.vp[0]!==exp[0]||S.vp[1]!==exp[1]){BAD++;bad.push('SYC VP '+S.vp+' ≠ '+exp+' escena '+i)}}
 // ---- Daring Rescue ----
 {const S=build('tp:DARING RESCUE',i);const r=mk(91+i),poi=S.mission.poi,blue=S.blue,red=1-blue;S.round=1+(i%3);
  const cells=poi.filter(q=>q.type==='Holding Cell'),vip=poi.find(q=>q.type==='VIP');
  cells.forEach(q=>{q.wounds=Math.floor(r()*5);q.prisoner=r()<0.7});
  const ids=Object.keys(S.units);ids.forEach(id=>{S.units[id].prisoner=S.units[id].owner===blue&&r()<0.5});
  vip.holder=r()<0.6?ids[Math.floor(r()*ids.length)]:null;
  for(const id in S.units){const u=S.units[id];if(r()<0.5){const q=cells[Math.floor(r()*cells.length)];u.minis.forEach(m=>{m.x=q.x+(r()-0.5)*2;m.y=q.y+(r()-0.5)*2})}}
  // modelo propio del fin de ronda
  const exp=[0,0],sec=q=>secOf(S,q);const wnd={},gone=new Set();cells.forEach(q=>wnd[q.id]=q.wounds);
  for(const q of cells)if(sec(q)===red)wnd[q.id]++;
  if(S.round>=2)for(const q of cells)if(wnd[q.id]>=3&&sec(q)===red){gone.add(q.id);exp[red]+=2}
  let clean=0;for(const q of cells){if(gone.has(q.id))continue;if(sec(q)===blue){if(wnd[q.id]>0)wnd[q.id]--;if(wnd[q.id]===0)clean++}}
  if(clean>=2)exp[blue]+=1;
  if(S.round>=2){for(const id in S.units){const u=S.units[id];if(u.owner===blue&&!u.defeated&&u.prisoner)exp[blue]++}
   exp[red]+=cells.filter(q=>!gone.has(q.id)&&sec(q)===red).length;
   if(vip.holder){const h=S.units[vip.holder];if(!h.defeated)exp[h.owner]++}}
  const ev=[];MI.scoreEndPhase(D,S,ev);NTEST++;
  if(process.env.MUT==='dr')exp[blue]+=1;
  if(S.vp[0]!==exp[0]||S.vp[1]!==exp[1]){BAD++;bad.push('DR VP '+S.vp+' ≠ '+exp+' (ronda '+S.round+') escena '+i)}
  for(const q of cells){const g=!!q.destroyed;if(g!==gone.has(q.id)){BAD++;bad.push('DR celda '+q.id+' retirada='+g+' esperada '+gone.has(q.id)+' escena '+i);break}if(!g&&q.wounds!==wnd[q.id]){BAD++;bad.push('DR heridas '+q.wounds+' ≠ '+wnd[q.id]+' escena '+i);break}}}}
console.log('ORÁCULO 130 (puntuación Stake Your Claim y Daring Rescue): '+NS+' escenas por misión, '+NTEST+' puntuadas');
console.log('UNVERIFIED: 3');if(process.env.LIST)console.log('  - Stake Your Claim: «en Territorio Disputado» tomado como alguna parte del POI en Disputado (la tarjeta no dice «por completo»)\n  - Rubble por dados al final de ronda, Clear Rubble y Heridas a unidades: popups/dados, por casos\n  - Daring Rescue: Rescue/Claim Prisoner/VIP y ventajas: por casos');
if(!BAD)console.log('SIN VIOLACIONES');else{console.log('VIOLACIONES '+BAD);bad.forEach(x=>console.log('   '+x))}
