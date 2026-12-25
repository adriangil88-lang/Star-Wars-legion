// Oráculo 112 (independiente): SQUADRON LEADER — QUÉ DADO se relanza: con la reserva roja+negra+blanca+blanca y respuestas explícitas (permutaciones de índices), los relanzamientos extra deben llamarse con los colores de los dados elegidos, en el orden respondido. Base del 111: // Oráculo 111 (independiente): COMBINATORIO — SQUADRON LEADER con respuestas del jugador: nº de relanzamientos = Σ (líderes aliados con la mejora, el atacante mismo o a ≤6″) × (otras unidades Squadron aliadas a ≤6″ del atacante), cada uno sobre el dado elegido por el jugador (respuesta explícita) y solo ese dado cambia. Intercepta Dice.rollDie. Base del 92: // Oráculo 92 (independiente): ESTADÍSTICO IV — VARIAS MINIATURAS: Spray, Blast y Guardian X. Cierra el límite del 90/91 (por casos): distribución exacta de Heridas del objetivo y del guardián. Distribución exacta de Heridas con Pierce X, Impact X, Armor [X], Danger Sense X, Cover X, Sharpshooter X, terreno, Dodge y surge, contra At.resolve.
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
const rand=mk(777);
const SL=D.upgrades.findIndex(x=>x&&x.name==='Squadron Leader');if(SL<0){console.log('sin mejora Squadron Leader');process.exit(2)}
let calls=0;let CL=[];const rd=Dice.rollDie;Dice.rollDie=function(r,k,c){calls++;CL.push(k+':'+c);return rd.apply(this,arguments)};
if(process.env.MUT==='sq'){const rd2=Dice.rollDie;Dice.rollDie=function(){calls+= (calls%7===0)?1:0;return rd2.apply(this,arguments)}}
let NT=0,BAD=0;const bad=[];
const place=(S,id,x,y)=>{const u=S.units[id];u.deployed=true;u.minis.forEach((m,i)=>{m.x=x+i*1.2;m.y=y;m.ang=0})};
let ANSW=[0,1,2,3];function run(cfg,withLeader){D.units.length=BASEN;
 const ia=mkUnit({atk_surge:null,weapons:[{n:'T',rng:'1-2',dice:{red:1,black:1,white:2},kw:[]}],defense:'red',surge_def:null});const il=mkUnit({atk_surge:null,weapons:[{n:'T',rng:'1-2',dice:{white:1}}],defense:'red',surge_def:null});const io=mkUnit({atk_surge:null,weapons:[{n:'T',rng:'1-2',dice:{white:1}}],defense:'red',surge_def:null});const ib=mkUnit({atk_surge:null,defense:'white',surge_def:null,weapons:[{n:'T',rng:'1-2',dice:{white:1}}]});D.units[ib].nmini=1;
 const others=[];for(let k=0;k<cfg.others;k++)others.push(mkUnit({atk_surge:null,weapons:[{n:'T',rng:'1-2',dice:{white:1}}],defense:'red',surge_def:null}));
 const specA=[{id:ia,upgrades:withLeader&&cfg.selfLeader?[SL]:[]}];if(cfg.leaderUnit)specA.push({id:il,upgrades:withLeader?[SL]:[]});others.forEach(o=>specA.push({id:o}));
 const S=E.newGame(D,[{faction:'Empire',units:specA,hand:[]},{faction:'Rebel',units:[{id:ib}],hand:[]}],1+cfg.seed);const ids=Object.keys(S.units);const a=ids[0],b=ids[ids.length-1];
 place(S,a,10,10);place(S,b,14,10);let k=1;
 if(cfg.leaderUnit){place(S,ids[k],10,(cfg.leaderFar?25:14));S.units[ids[k]].squadron=!!cfg.leaderIsSq;k++}
 for(let i=0;i<cfg.others;i++){place(S,ids[k],7+i*0.0,(cfg.oFar&&i===0?27:6));S.units[ids[k]].squadron=true;k++}
 S.units[a].squadron=true;
 const po=At.poolOptions(D,S,a,b);if(!po||!po.ok)return null;const ch=[{mini:po.eligible[0].mini,weapon:po.eligible[0].weapons[0]}];
 const seq=At.ASK.seq;S.atkAns={};for(let i=0;i<4;i++)S.atkAns['sq'+i+seq]=String(ANSW[i]);
 calls=0;CL=[];const r=At.resolve(D,S,rand,a,b,ch,{autoWound:true,noAsk:true});if(r.error)return null;return CL.slice()}
const COL=['red','black','white','white'];
const CF=[{others:2,selfLeader:true,leaderUnit:false,leaderFar:false,oFar:false,leaderIsSq:false},{others:3,selfLeader:true,leaderUnit:false,leaderFar:false,oFar:false,leaderIsSq:false},{others:2,selfLeader:true,leaderUnit:true,leaderFar:false,oFar:false,leaderIsSq:false},{others:1,selfLeader:true,leaderUnit:true,leaderFar:false,oFar:false,leaderIsSq:false}];
const PERM=[[0,1,2,3],[3,2,1,0],[1,0,3,2],[2,2,0,1],[1,3,0,2],[0,0,0,0],[3,3,1,1]];
let seed=0;
for(const cfg of CF)for(const pm of PERM){cfg.seed=++seed;ANSW=pm;const base=run(cfg,false),lead=run(cfg,true);if(base===null||lead===null)continue;
 const near=cfg.others;const leaders=(cfg.selfLeader?1:0)+(cfg.leaderUnit&&!cfg.leaderFar?1:0);const n=Math.min(4,leaders*near);
 const extra=lead.slice(base.length);const exp=[];const used=new Set();for(let k=0;k<n;k++){const j=pm[k];if(used.has(j))break;used.add(j);exp.push('atk:'+COL[j])}
 NT++;if(process.env.MUT==='die')exp.reverse();
 if(extra.join()!==exp.join()){BAD++;if(bad.length<10)bad.push('relanzados '+extra.join('|')+' esperados '+exp.join('|')+' respuestas '+pm+' '+JSON.stringify(cfg))}}
D.units.length=BASEN;
console.log('ORÁCULO 112 (Squadron Leader, dado elegido): '+NT+' casos');
console.log('UNVERIFIED: 3');if(process.env.LIST)console.log('  - Squadron Leader con Aim de aliados/clones y relanzar el mismo dado dos veces (la mejora lo impide: un dado ya usado se omite)\n  - líder que además es Squadron y cuenta a otros líderes; Squadron con peanas grandes (gap<=6 medido entre peanas)\n  - Aim de aliados (clones/Tactical Download): por casos');
if(!BAD)console.log('SIN VIOLACIONES');else{console.log('VIOLACIONES '+BAD);bad.forEach(x=>console.log('   '+x))}
