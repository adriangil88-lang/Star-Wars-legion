// Oráculo 134 (independiente): ACCIONES y GEOMETRÍA de Golden Opportunity y Caught in the Act (p.17 y p.8) con Mission.actions/actionRun/CF.startEnd. Escape (Blue: unidad NO Engaged con el líder a Range ½ de la Cargo Ramp → se retira; coste 1 acción), Moving Equipment (Blue coloca el equipo que Asegura a Range 1 de su posición y, si queda a Range ½ de la Cargo Ramp, se retira; el Disputado sin Asegurar a Range ½; una vez por Round), Claim (Bomb) (1 Bomba por unidad, a Range ½ del token) y Protect the Caches (solo Azul con Bomba, coste 1; quita la Bomba y cuenta 1 VP). Base del 133: // Oráculo 133 (independiente): CAUGHT IN THE ACT «Root Out the Corruption» (p.8: desde la ronda 2, al inicio de la Fase Final Rojo puede elegir 1 Material Cache que Asegura y que Contesta una unidad aliada con Bomba; retira la Bomba y tira 1 dado rojo de defensa por cada unidad enemiga que lo Contesta; sin Bloqueo el caché se destruye; puntuación: Azul 1 VP por Bomba retirada de una unidad aliada ese Round, Rojo 2 VP por caché destruido esa Fase Final) y GOLDEN OPPORTUNITY «A Pirate's Life» (p.17: desde la ronda 2, Azul 1 VP si alguna unidad hizo Escape; Rojo 2 VP si ≥2 unidades azules fueron derrotadas ese Round). Base del 132: // Oráculo 132 (independiente): WIPE THEM OUT, secundarias (tarjeta p.2). Get to Your Transports: desde la ronda 1, en la Fase Final, si Rojo Asegura el Evacuation Point elige 1 unidad aliada que lo Contesta: 2 VP y se retira; si es Commander u Operative +1 VP en la ronda 3 y +2 en las rondas 4-5. Stop Them: Azul puntúa 1 VP en la Fase Final si capturó ≥1 unidad enemiga esa ronda; ≥3 VP de la secundaria = 2 SP. Base del 131: // Oráculo 131 (independiente): SECUNDARIAS con dados/recuentos medibles — Stake Your Claim (tarjeta p.22: al final de cada ronda, por cada Dig Site sin Rubble se tiran 3 dados negros y se pone 1 Rubble por cada impacto/crítico; por cada Rubble puesto cada jugador elige una unidad aliada distinta que lo Contesta y sufre 1 Herida, salvo con Personal Protective Equipment) y The Hammer Falls, Rescue the Civilians (tarjeta p.6: desde la 2ª ronda, 1 VP por cada unidad que controlas y lleva 1+ Civilians; con ≥3 VP de esta secundaria, 2 SP). Base del 130: // Oráculo 130 (independiente): STAKE YOUR CLAIM (tarjeta p.22: 1 VP por Dig Site asegurado sin Rubble; +1 VP al que asegura más Dig Sites en Territorio Disputado; secundaria: Comandante/Operativo disputando Dig Sites asegurados sin Rubble fuera de Territorio aliado +1 VP y en Territorio enemigo +1 VP) y DARING RESCUE (tarjeta p.24: Azul 1 VP por Prisionero que llevan sus unidades; Rojo 1 VP por Holding Cell que Asegura; 1 VP a quien tenga la unidad que lleva el VIP; secundaria: Herida en cada celda asegurada por el Rojo, celdas con ≥3 Heridas retiradas (2 VP al Rojo, no en la ronda 1); el Azul quita 1 Herida a sus celdas y 1 VP si asegura ≥2 celdas sin Heridas). Escenas aleatorias, geometría y solape círculo–celda propios. Base del 126: // Oráculo 126 (independiente): BLOCK BY BLOCK, puntuación AZUL y retirada (tarjeta p.26): «Special Rules: al final del paso Scoring VPs se retira cada Evacuation Site que el Azul Asegura. Por cada Evacuation Site que el Azul Asegura: 1 VP si está en Territorio aliado, 2 VP si está completamente en Territorio disputado, 3 VP si está en Territorio enemigo. Al retirar un Evacuation Site se retiran los Evacuee a Range ½ y el Azul gana 2 VP por cada uno.» Territorio por muestreo propio del círculo del POI sobre el mapa de colores. Base del 125: // Oráculo 125 (independiente): PUNTUACIÓN de la Fase Final de The Hammer Falls (Rojo: 1 VP por Defense Cannon asegurado; Azul: lo mismo + 1 VP si saca ≥2 impactos/críticos en n dados negros) y Block by Block (Rojo: 1 VP si disputa ≥2 Evacuation Sites, +1 si ≥3, +1 si ≥4, +1 si asegura un Evacuee) calculada con geometría propia (centro de peana − radio − radio POI ≤ 3″ = Range ½; asegura = estrictamente más unidades disputando). Escenas aleatorias. Base del 117: // Oráculo 117 (independiente): FICHAS VERDES AJENAS — Dodge (defensor), Surge de ataque y Surge de defensa gastados de un aliado: Clone Trooper↔Clone Trooper comparten las 3 fichas verdes (FAQ: «We\'re Not Regs» lo impide en ambos sentidos); con Battle Force 212th los Vehículos comparten Surge. Controles positivos y negativos con consumo medido. Base del 115: // Oráculo 115 (independiente): CONTROLES NEGATIVOS Y POSITIVOS DEL AIM AJENO: la ficha de Aim de un aliado solo se gasta si (Clone Trooper↔Clone Trooper | Exemplar de la misma facción) Y a ≤Range 2 (12″) Y con LOS; nunca con un aliado no clon, lejano o tras un muro alto. Base del 92: // Oráculo 92 (independiente): ESTADÍSTICO IV — VARIAS MINIATURAS: Spray, Blast y Guardian X. Cierra el límite del 90/91 (por casos): distribución exacta de Heridas del objetivo y del guardián. Distribución exacta de Heridas con Pierce X, Impact X, Armor [X], Danger Sense X, Cover X, Sharpshooter X, terreno, Dodge y surge, contra At.resolve.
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

const CF=require('../../js/cardfx.js');const MI=require('../../js/mission.js');const RS=27/25.4/2,PR=1,HALF=process.env.MUT==='half'?2.5:3;const MAPS=D.maps||{};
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






const NS=+process.env.NSAMP||900;let BAD=0;const bad=[];NTEST=0;
function scene(i,name){D.units.length=BASEN;const r=mk(21+i*7);const spec=[[{id:mkUnit({type:'Trooper',courage:99})},{id:mkUnit({type:'Trooper',courage:99})}],[{id:mkUnit({type:'Trooper',courage:99})},{id:mkUnit({type:'Trooper',courage:99})}]];
 const S=E.newGame(D,[{faction:'Empire',units:spec[0],hand:[]},{faction:'Rebel',units:spec[1],hand:[]}],1700+i);S.blue=1;S.round=2+(i%3);S.vp=[0,0];S.adv=[null,null];
 const ramp={id:'cr',type:'Cargo Ramp',x:36,y:18,destroyed:false};S.mission={name,poi:[ramp],holos:[],bombs:[],bombRm:{},cdest:{},reinf:0,t:[],W:72,H:36};
 for(const id of Object.keys(S.units)){const u=S.units[id];u.deployed=true;u.defeated=false;u.order=null;u.minis.forEach(m=>{m.dead=false;m.ang=0;m.x=3+r()*10;m.y=3+r()*10})}
 return {S,ramp,r}}
const mkact=(S,id)=>MI.actions(D,S,id).map(a=>a.name);
let nEsc=0,nEng=0;
// ---- Escape ----
for(let i=0;i<NS&&bad.length<8;i++){const {S,ramp,r}=scene(i,'tp:GOLDEN OPPORTUNITY');const bid=Object.keys(S.units).find(id=>S.units[id].owner===1);const u=S.units[bid];
 const d=r()*(HALF+RS+PR+1.2),a=r()*6.283;u.minis[0].x=ramp.x+Math.cos(a)*d;u.minis[0].y=ramp.y+Math.sin(a)*d;if(u.minis[1]){u.minis[1].x=u.minis[0].x+3;u.minis[1].y=u.minis[0].y}
 const eng=r()<0.3;if(eng){const eid=Object.keys(S.units).find(id=>S.units[id].owner===0);const m=S.units[eid].minis[0];m.x=u.minis[0].x+2*RS;m.y=u.minis[0].y;nEng++}
 const should=(d-RS-PR<=HALF+0.001)&&!eng;let has=mkact(S,bid).includes('m:escape');if(process.env.MUT==='esc')has=has||(d-RS-PR<=HALF+1);
 if(has!==should){BAD++;bad.push('Escape: acción='+has+' esperado='+should+' (d='+d.toFixed(2)+', Engaged='+eng+')')}
 // un rojo nunca puede
 const rid=Object.keys(S.units).find(id=>S.units[id].owner===0);{const mm=S.units[rid].minis[0],ox=mm.x,oy=mm.y;mm.x=ramp.x+5;mm.y=ramp.y+5;if(mkact(S,rid).includes('m:escape')){BAD++;bad.push('Escape: ofrecida al jugador Rojo')}mm.x=ox;mm.y=oy}
 if(should&&has){nEsc++;const a=MI.actions(D,S,bid).find(x=>x.name==='m:escape');if(a.cost!==1){BAD++;bad.push('Escape cuesta '+a.cost+' ≠ 1')}
  const ev=[];MI.actionRun(D,S,Object.assign({uid:bid},a),ev);const uu=S.units[bid];if(!uu.defeated||uu.minis.some(m=>!m.dead)||S.mission.escRound!==S.round){BAD++;bad.push('Escape: la unidad no se retira o no se anota escRound')}}
 NTEST++}
// ---- Claim (Bomb) y Protect the Caches ----
for(let i=0;i<NS&&bad.length<8;i++){const {S,r}=scene(i,'tp:CAUGHT IN THE ACT');const ids=Object.keys(S.units);const id=ids[Math.floor(r()*ids.length)];const u=S.units[id];
 const bomb={id:'b0',x:30,y:20};S.mission.bombs=[bomb];const d=r()*(HALF+RS+0.5+1.2),a=r()*6.283;u.minis[0].x=bomb.x+Math.cos(a)*d;u.minis[0].y=bomb.y+Math.sin(a)*d;u.minis.slice(1).forEach(m=>{m.x=u.minis[0].x+3;m.y=u.minis[0].y});
 const hasB=r()<0.4;u.bomb=hasB?1:0;const acts=MI.actions(D,S,id),names=acts.map(x=>x.name);
 const claimExp=!hasB&&(d-RS-0.5<=HALF+0.001);let claim=names.includes('m:claimBomb');if(process.env.MUT==='bomb2')claim=claim||(hasB&&d-RS-0.5<=HALF);
 if(claim!==claimExp){BAD++;bad.push('Claim (Bomb): '+claim+' ≠ '+claimExp+' (d='+d.toFixed(2)+', ya con bomba='+hasB+')')}
 const protExp=hasB&&u.owner===1;if(names.includes('m:protect')!==protExp){BAD++;bad.push('Protect the Caches: '+names.includes('m:protect')+' ≠ '+protExp)}
 if(protExp&&acts.find(x=>x.name==='m:protect')){const a=acts.find(x=>x.name==='m:protect');if(a.cost!==1){BAD++;bad.push('Protect cuesta '+a.cost)}const ev=[];MI.actionRun(D,S,Object.assign({uid:id},a),ev);if(u.bomb||S.mission.bombRm[S.round]!==1){BAD++;bad.push('Protect: bomba no retirada / bombRm='+S.mission.bombRm[S.round])}}
 if(claimExp&&claim){const a=acts.find(x=>x.name==='m:claimBomb');const ev=[];MI.actionRun(D,S,Object.assign({uid:id},a),ev);if(u.bomb!==1||S.mission.bombs.length!==0){BAD++;bad.push('Claim: no pasa la bomba a la unidad')}}
 NTEST++}
// ---- Moving Equipment ----
let nME=0;
for(let i=0;i<NS&&bad.length<8;i++){const {S,ramp,r}=scene(i,'tp:GOLDEN OPPORTUNITY');const q={id:'me',type:'Military Equipment',x:ramp.x+(r()-0.5)*16,y:ramp.y+(r()-0.5)*16,destroyed:false};S.mission.poi.push(q);
 // conjunto de unidades alrededor del equipo
 const nb=1+Math.floor(r()*2),nr=r()<0.6?0:1;let k=0;for(const id of Object.keys(S.units)){const u=S.units[id];const want=u.owner===1?nb:nr;const ix=(u.owner===1?Object.keys(S.units).filter(z=>S.units[z].owner===1):Object.keys(S.units).filter(z=>S.units[z].owner===0)).indexOf(id);if(ix<want){const a=r()*6.283,d=r()*(HALF+RS+PR+1);u.minis[0].x=q.x+Math.cos(a)*d;u.minis[0].y=q.y+Math.sin(a)*d}}
 const c=contest(S,q),sec=secOf(S,q);S.mission.moved=null;const ev=[];CF.startEnd(D,S,{rnd:mk(5+i)},ev);
 const pd=(S.pend||[]).find(p=>p.eff==='mtPlace');const should=sec===1;
 if(!!pd!==should){BAD++;bad.push('Moving Equipment (inicio): pend='+!!pd+' esperado='+should+' contestan '+c);continue}
 if(!pd)continue;nME++;if(pd.data.max!==6||pd.p!==1){BAD++;bad.push('Moving Equipment: alcance '+pd.data.max+' (≠6=Range 1) o jugador '+pd.p)}
 // colocación: a distancia al ramp ≤ 5 (Range ½ entre POI radio 1+1) se retira
 const a=r()*6.283,st=r()*5.9;const nx=q.x+Math.cos(a)*st,ny=q.y+Math.sin(a)*st;const dd=Math.hypot(nx-ramp.x,ny-ramp.y);const exp=(dd-2<=HALF+0.001);
 const S2=JSON.parse(JSON.stringify(S));const p2=S2.pend.find(p=>p.eff==='mtPlace');const ev2=[];CF.resolve(D,S2,{rnd:mk(8)},p2,{x:nx,y:ny},ev2);const q2=S2.mission.poi.find(z=>z.id==='me');
 let rem=!!q2.destroyed;if(process.env.MUT==='me')rem=dd-2<=HALF+1;
 if(rem!==exp){BAD++;bad.push('Moving Equipment: colocado a '+dd.toFixed(2)+' de la Rampa → retirado='+rem+' esperado='+exp)}
 if(q2.moved!==S2.round){BAD++;bad.push('Moving Equipment: no anota la ronda (una vez por Round)')}
 // segunda fase de la misma ronda: ya movido, no vuelve a ofrecerse
 const S3=JSON.parse(JSON.stringify(S2));S3.pend=[];S3.mission.poi.find(z=>z.id==='me').destroyed=false;CF.startEnd(D,S3,{rnd:mk(5)},[]);if((S3.pend||[]).some(p=>p.eff==='mtPlace')){BAD++;bad.push('Moving Equipment ofrecido dos veces en el mismo Round')}
 NTEST++}
console.log('ORÁCULO 134 (acciones y geometría: Escape, Claim (Bomb), Protect the Caches, Moving Equipment): '+NS+' escenas, '+NTEST+' pruebas ('+nEsc+' Escape válidos, '+nEng+' Engaged, '+nME+' Moving Equipment)');
console.log('UNVERIFIED: 3');if(process.env.LIST)console.log('  - Unidades Panicked: el motor no ofrece ninguna acción de misión (regla de Pánico general, no de la tarjeta)\n  - Moving Equipment del Disputado sin Asegurar (Range ½, tras puntuar): se prueba solo la fase inicial\n  - Bomba soltada al caer una unidad: no se ejercita en combate real');
if(!BAD)console.log('SIN VIOLACIONES');else{console.log('VIOLACIONES '+BAD);bad.forEach(x=>console.log('   '+x))}
