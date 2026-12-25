// Oráculo 123 (independiente): MEJORA «VETERAN CLONE PILOT» (texto de la carta: la unidad con la mejora o un Clone Trooper aliado a Range 1 y con LOS que declara ataque o es defensor → se puede agotar la carta: esa unidad y el aliado pueden gastar las fichas Aim/Dodge/Surge del otro hasta resolver el ataque; se endereza en la Fase Final). Controles negativos: aliado no Clone, a 14″, tras un muro, carta agotada, sin responder «agotar». Base del 117: // Oráculo 117 (independiente): FICHAS VERDES AJENAS — Dodge (defensor), Surge de ataque y Surge de defensa gastados de un aliado: Clone Trooper↔Clone Trooper comparten las 3 fichas verdes (FAQ: «We\'re Not Regs» lo impide en ambos sentidos); con Battle Force 212th los Vehículos comparten Surge. Controles positivos y negativos con consumo medido. Base del 115: // Oráculo 115 (independiente): CONTROLES NEGATIVOS Y POSITIVOS DEL AIM AJENO: la ficha de Aim de un aliado solo se gasta si (Clone Trooper↔Clone Trooper | Exemplar de la misma facción) Y a ≤Range 2 (12″) Y con LOS; nunca con un aliado no clon, lejano o tras un muro alto. Base del 92: // Oráculo 92 (independiente): ESTADÍSTICO IV — VARIAS MINIATURAS: Spray, Blast y Guardian X. Cierra el límite del 90/91 (por casos): distribución exacta de Heridas del objetivo y del guardián. Distribución exacta de Heridas con Pierce X, Impact X, Armor [X], Danger Sense X, Cover X, Sharpshooter X, terreno, Dodge y surge, contra At.resolve.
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
let NT=0,BAD=0;const bad=[];const seen={};
function trial(kind,seed){if(process.env.MUT==='vcp'&&kind.exp===false)kind=Object.assign({},kind,{allyType:undefined,dist:undefined,wall:false,exh:false,noAns:false,noUp:false});D.units.length=BASEN;const rcv=kind.rcv;
 const pilotRecv=kind.pilotRecv,CL=kind.allyType||'Clone Trooper';
 // receptor = quien gasta; holder (y) = quien tiene las fichas. Piloto = quien lleva la mejora (receptor o holder según el caso)
 const rType=pilotRecv?'Trooper':'Clone Trooper';const hType=pilotRecv?CL:'Trooper';
 const ia=mkUnit({type:rType,atk_surge:null,weapons:[{n:'T',rng:'1-2',dice:rcv==='atk'?{white:4}:{red:4},kw:[]}],defense:'red',surge_def:null,kw:[]});
 const ib=mkUnit({type:'Trooper',atk_surge:null,defense:'red',surge_def:null,weapons:[{n:'T',rng:'1-2',dice:{white:1}}],kw:[]});
 const iy=mkUnit({type:hType,atk_surge:null,weapons:[{n:'T',rng:'1-2',dice:{white:1}}],defense:'red',surge_def:null,kw:[]});
 // en defensa el receptor es el defensor: intercambiamos roles de ia/ib
 const R=rcv==='atk'?ia:ib,O=rcv==='atk'?ib:ia;if(rcv==='def'){D.units[ib].type=rType;D.units[ib].atk_surge=null;D.units[ia].type='Trooper'}
 const pil=pilotRecv?'R':'Y';
 const mkS=(id,own)=>({id,upgrades:(own&&!kind.noUp)?[67]:[]});
 const spec=rcv==='atk'?[[mkS(ia,pil==='R'),mkS(iy,pil==='Y')],[mkS(ib,false)]]:[[mkS(ia,false)],[mkS(ib,pil==='R'),mkS(iy,pil==='Y')]];
 const S=E.newGame(D,[{faction:'Empire',units:spec[0],hand:[]},{faction:'Rebel',units:spec[1],hand:[]}],1+seed);const ks=Object.keys(S.units);
 const a=ks[0],b=rcv==='atk'?ks[2]:ks[1],y=rcv==='atk'?ks[1]:ks[2];const rid=rcv==='atk'?a:b;
 for(const id of ks)S.units[id].deployed=true;
 S.units[a].minis[0].x=10;S.units[a].minis[0].y=10;S.units[b].minis[0].x=14;S.units[b].minis[0].y=10;
 const bx=rcv==='atk'?10:14,dir=rcv==='atk'?-1:1;S.units[y].minis[0].x=bx+dir*(kind.dist||4);S.units[y].minis[0].y=10;S.units[y].tokens[kind.tok]=2;
 const pilotId=pilotRecv?rid:y;if(kind.exh)S.units[pilotId].upx={'Veteran Clone Pilot':'x'};
 S.terrain=kind.wall?[{id:'W',poly:[[(rcv==='atk'?8:16),5],[(rcv==='atk'?8.8:16.8),5],[(rcv==='atk'?8.8:16.8),15],[(rcv==='atk'?8:16),15]],h:6,type:'scatter',blocks:true,mv:'open',cover:'heavy'}]:[];
 const po=At.poolOptions(D,S,a,b);if(!po||!po.ok)return null;const ch=[{mini:po.eligible[0].mini,weapon:po.eligible[0].weapons[0]}];
 const side=rcv==='atk'?'A':'D';if(!kind.noAns)S.atkAns={['vcp'+side+pilotId+At.ASK.seq]:rid===pilotId?y:rid};
 const r=At.resolve(D,S,rand,a,b,ch,{autoWound:true,noAsk:true});if(r.error)return null;
 const up=S.units[pilotId].upx&&S.units[pilotId].upx['Veteran Clone Pilot'];if(!kind.exh&&!kind.noAns&&!kind.noUp&&(2-S.units[y].tokens[kind.tok])>0&&up!=='x')return 98;return 2-S.units[y].tokens[kind.tok]}
const KINDS=[
 {n:'Piloto ataca y gasta Aim del Clone aliado',tok:'aim',rcv:'atk',pilotRecv:true,exp:true},
 {n:'Piloto ataca y gasta Surge del Clone aliado',tok:'surge',rcv:'atk',pilotRecv:true,exp:true},
 {n:'Clone ataca y gasta Aim del piloto',tok:'aim',rcv:'atk',pilotRecv:false,exp:true},
 {n:'Clone ataca y gasta Surge del piloto',tok:'surge',rcv:'atk',pilotRecv:false,exp:true},
 {n:'Piloto defiende y gasta Dodge del Clone aliado',tok:'dodge',rcv:'def',pilotRecv:true,exp:true},
 {n:'Clone defiende y gasta Dodge del piloto',tok:'dodge',rcv:'def',pilotRecv:false,exp:true},
 {n:'Clone defiende y gasta Surge del piloto',tok:'surge',rcv:'def',pilotRecv:false,exp:true},
 {n:'Aliado no Clone Trooper',tok:'dodge',rcv:'def',pilotRecv:true,allyType:'Trooper',exp:false},
 {n:'Clone a 14″ (>Range 1)',tok:'dodge',rcv:'def',pilotRecv:false,dist:14,exp:false},
 {n:'Clone tras un muro (sin LOS)',tok:'dodge',rcv:'def',pilotRecv:false,wall:true,exp:false},
 {n:'Carta agotada',tok:'dodge',rcv:'def',pilotRecv:false,exh:true,exp:false},
 {n:'Sin responder «agotar»',tok:'dodge',rcv:'def',pilotRecv:false,noAns:true,exp:false},
 {n:'Sin la mejora',tok:'dodge',rcv:'def',pilotRecv:false,noUp:true,exp:false}];
for(const k of KINDS){let used=0,tr=0;for(let i=0;i<40;i++){const u=trial(k,i);if(u===null)continue;tr++;used+=u}NT++;seen[k.n]=used+'/'+tr;
 if(process.env.MUT==='share'&&k.exp===false){}
 const ok=k.exp?(used>0&&used<98):used===0;if(!ok){BAD++;bad.push(k.n+': fichas ajenas gastadas '+used+' en '+tr+' ataques, '+(k.exp?'debía gastar':'no debía gastar'))}}
D.units.length=BASEN;
console.log('ORÁCULO 123 (mejora Veteran Clone Pilot): '+NT+' situaciones '+JSON.stringify(seen));
console.log('UNVERIFIED: 2');if(process.env.LIST)console.log('  - VCP con We\'re Not Regs entre dos Clone Trooper (RESUELTO: el motor lo bloquea; el reglamento p.60 dice que We're Not Regs impide gastar fichas verdes entre Clone Trooper y la p.5 dice que «cannot» prevalece sobre «can», así que la carta «may spend» no lo anula); la carta se enderezaba en la Fase Final (oráculo de estado)');
if(!BAD)console.log('SIN VIOLACIONES');else{console.log('VIOLACIONES '+BAD);bad.forEach(x=>console.log('   '+x))}
