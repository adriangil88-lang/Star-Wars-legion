// Oráculo 129 (independiente): PUNTUACIÓN de Seize Your Destiny (tarjeta p.15: un Landmark lo disputa la unidad cuyo líder tiene LOS y está a Range 2 en vez de ½; el Dueling Ground solo lo disputan Comandantes con LOS a Range 1; 2 VP por Landmark y 1 VP por Dueling Ground asegurado) y Golden Opportunity (tarjeta p.17: el Azul 1 VP por Military Equipment retirado; el Rojo 1 VP por Military Equipment que Asegura y 2 VP si Asegura la Cargo Ramp). Escenas aleatorias, geometría propia. Base del 127: // Oráculo 127 (independiente): PUNTUACIÓN de Wipe Them Out (tarjeta p.2: cada jugador 1 VP por Defensive Position/Evacuation Point que Asegura; el Azul 1 VP adicional por cada uno que Asegura y luego se retiran) y Caught in the Act (tarjeta p.8: 1 VP si disputa 2 Material Caches, 2 VP si 3, 3 VP si 4 o más; ambos jugadores). Escenas aleatorias, geometría propia. Base del 125: // Oráculo 125 (independiente): PUNTUACIÓN de la Fase Final de The Hammer Falls (Rojo: 1 VP por Defense Cannon asegurado; Azul: lo mismo + 1 VP si saca ≥2 impactos/críticos en n dados negros) y Block by Block (Rojo: 1 VP si disputa ≥2 Evacuation Sites, +1 si ≥3, +1 si ≥4, +1 si asegura un Evacuee) calculada con geometría propia (centro de peana − radio − radio POI ≤ 3″ = Range ½; asegura = estrictamente más unidades disputando). Escenas aleatorias. Base del 117: // Oráculo 117 (independiente): FICHAS VERDES AJENAS — Dodge (defensor), Surge de ataque y Surge de defensa gastados de un aliado: Clone Trooper↔Clone Trooper comparten las 3 fichas verdes (FAQ: «We\'re Not Regs» lo impide en ambos sentidos); con Battle Force 212th los Vehículos comparten Surge. Controles positivos y negativos con consumo medido. Base del 115: // Oráculo 115 (independiente): CONTROLES NEGATIVOS Y POSITIVOS DEL AIM AJENO: la ficha de Aim de un aliado solo se gasta si (Clone Trooper↔Clone Trooper | Exemplar de la misma facción) Y a ≤Range 2 (12″) Y con LOS; nunca con un aliado no clon, lejano o tras un muro alto. Base del 92: // Oráculo 92 (independiente): ESTADÍSTICO IV — VARIAS MINIATURAS: Spray, Blast y Guardian X. Cierra el límite del 90/91 (por casos): distribución exacta de Heridas del objetivo y del guardián. Distribución exacta de Heridas con Pierce X, Impact X, Armor [X], Danger Sense X, Cover X, Sharpshooter X, terreno, Dodge y surge, contra At.resolve.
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
 const poi=[];const types=name==='tp:SEIZE YOUR DESTINY'?['Landmark','Landmark','Dueling Ground']:name==='tp:GOLDEN OPPORTUNITY'?['Military Equipment','Military Equipment','Military Equipment','Military Equipment','Cargo Ramp']:name==='tp:WIPE THEM OUT'?['Defensive Position','Defensive Position','Defensive Position','Defensive Position','Defensive Position','Evacuation Point']:name==='tp:CAUGHT IN THE ACT'?['Material Cache','Material Cache','Material Cache','Material Cache','Material Cache','Material Cache']:name==='tp:THE HAMMER FALLS'?['Defense Cannon','Defense Cannon','Defense Cannon','Defense Cannon','Defense Cannon']:['Evacuation Site','Evacuation Site','Evacuation Site','Evacuation Site','Evacuation Site','Evacuation Site','Evacuee','Evacuee'];
 types.forEach((t,j)=>poi.push({id:'p'+j,type:t,x:6+r()*60,y:4+r()*28,destroyed:false,wounds:0}));
 const M=MAPS[name]||{};S.mission={name,poi,holos:[],bombs:[],bombRm:{},cdest:{},reinf:0,t:M.t||[],W:M.W||72,H:M.H||36};
 // unidades: a veces encima de un POI, a veces libres
 for(const id of Object.keys(S.units)){const u=S.units[id];u.deployed=true;u.defeated=false;u.minis.forEach(m=>{m.dead=false;m.ang=0;if(r()<0.7){const q=poi[Math.floor(r()*poi.length)];const a=r()*6.283,d=r()*(HALF+RS+PR+1.5);m.x=q.x+Math.cos(a)*d;m.y=q.y+Math.sin(a)*d}else{m.x=3+r()*66;m.y=3+r()*30}})}
 return S}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function contest(S,q){const c=[0,0];for(const id in S.units){const u=S.units[id];if(u.defeated||!u.deployed)continue;const m=u.minis.find(x=>!x.dead);if(!m)continue;if(dist(m,q)-RS-PR<=HALF+0.001)c[u.owner]++}return c}
const secOf=(S,q)=>{const c=contest(S,q);return c[0]>c[1]?0:c[1]>c[0]?1:null};


const NS=+process.env.NSAMP||600;let BAD=0;const bad=[];NTEST=0;
const contestRule=(S,q,p)=>{let n=0;for(const id in S.units){const u=S.units[id];if(u.owner!==p||u.defeated||!u.deployed)continue;const m=u.minis.find(x=>!x.dead);if(!m)continue;const g=dist(m,q)-RS-PR;
  if(q.type==='Landmark'){if(g<=12.001)n++}else if(q.type==='Dueling Ground'){if(D.units[u.def].rank==='Commander'&&g<=6.001)n++}else{if(g<=HALF+0.001)n++}}return n};
const secRule=(S,q)=>{const a=contestRule(S,q,0),b=contestRule(S,q,1);return a>b?0:b>a?1:null};
for(let i=0;i<NS&&bad.length<8;i++){
 {const S=build('tp:SEIZE YOUR DESTINY',i);const r=mk(55+i),poi=S.mission.poi;
  for(const id in S.units){const u=S.units[id];D.units[u.def].rank=r()<0.5?'Commander':'Corps';u.minis.forEach(m=>{const q=poi[Math.floor(r()*poi.length)];const a=r()*6.283,d=r()*16;m.x=q.x+Math.cos(a)*d;m.y=q.y+Math.sin(a)*d})}
  const exp=[0,0];for(const q of poi){const sc=secRule(S,q);if(sc!==null)exp[sc]+=q.type==='Landmark'?2:1}
  if(process.env.MUT==='syd')exp[0]+=1;
  const ev=[];MI.scoreEndPhase(D,S,ev);NTEST++;
  if(S.vp[0]!==exp[0]||S.vp[1]!==exp[1]){BAD++;bad.push('SYD VP '+S.vp+' ≠ '+exp+' escena '+i)}}
 {const S=build('tp:GOLDEN OPPORTUNITY',i);const r=mk(99+i),poi=S.mission.poi,blue=S.blue;S.mission.escRound=0;S.mission.bdef={};
  poi.forEach(q=>{if(q.type==='Military Equipment')q.destroyed=r()<0.3});
  const exp=[0,0];exp[blue]=poi.filter(q=>q.type==='Military Equipment'&&q.destroyed).length;
  for(const q of poi){if(q.destroyed)continue;const sc=secRule(S,q);if(sc===1-blue){if(q.type==='Military Equipment')exp[sc]+=1;else if(q.type==='Cargo Ramp')exp[sc]+=2}}
  const ev=[];MI.scoreEndPhase(D,S,ev);NTEST++;
  if(S.vp[0]!==exp[0]||S.vp[1]!==exp[1]){BAD++;bad.push('GO VP '+S.vp+' ≠ '+exp+' escena '+i)}}}
console.log('ORÁCULO 129 (puntuación Seize Your Destiny y Golden Opportunity): '+NS+' escenas por misión, '+NTEST+' puntuadas');
console.log('UNVERIFIED: 3');if(process.env.LIST)console.log('  - LOS a Landmark/Dueling Ground con terreno: oráculos 86/96 cubren LOS genérica; aquí escena sin terreno\n  - Dueling Ground: protección contra ataques de unidades que no lo disputan: por casos\n  - Golden Opportunity: Moving Equipment, Escape y bajas azules (secundaria): por casos');
if(!BAD)console.log('SIN VIOLACIONES');else{console.log('VIOLACIONES '+BAD);bad.forEach(x=>console.log('   '+x))}
