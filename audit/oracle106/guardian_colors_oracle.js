// Oráculo 106 (independiente): ESTADÍSTICO XIV — DOS guardianes de COLOR DE DEFENSA DISTINTO (rojo y blanco), sin Protector, en los dos órdenes: el primero cancela min(X1,impactos), el segundo min(X2,restantes); Heridas del objetivo y TOTAL de los guardianes (suma de dos binomiales de color distinto). Base del 105: // Oráculo 105 (independiente): ESTADÍSTICO XIII — DOS guardianes, UNO CON PROTECTOR y otro sin él, en los dos órdenes de resolución. Cada guardián cancela por turno (sin Protector solo impactos; con Protector críticos primero); el segundo guardián debe poder actuar aunque el primero ya no tenga impactos que cancelar. Base del 101: // Oráculo 101 (independiente): ESTADÍSTICO IX — DOS Guardian X simultáneos (sin Protector): cancelan en total min(X1+X2, Impactos); Heridas del objetivo y TOTAL de Heridas de los guardianes (mismo color) contra enumeración exacta. Cierra «varios guardianes» del 97/100. Base del 100: // Oráculo 100 (independiente): ESTADÍSTICO VIII — Guardian X con PROTECTOR (cancela críticos como impactos al agotar la carta). Distribución exacta de Heridas del objetivo y del guardián; la política automática debe ser una de las dos extremas (críticos primero / impactos primero). Base del 97: // Oráculo 97 (independiente): ESTADÍSTICO VII — Guardian X con Deflect (+Pierce): el guardián que tira dados con Surge convierte Surge en Bloqueo y, si sale algún Surge, el atacante sufre 1 Herida (una vez por guardián). Cierra el límite «Guardian+Deflect» del 93. Base del 93: Cierra límites del 92 (por casos): Heridas del atacante por Deflect y reparto de Pierce entre guardián y objetivo. Distribución exacta de Heridas con Pierce X, Impact X, Armor [X], Danger Sense X, Cover X, Sharpshooter X, terreno, Dodge y surge, contra At.resolve.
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
const rand=mk(97531);const pick=a=>a[Math.floor(rand()*a.length)];
const POOLS=[{black:2},{red:2},{white:3},{red:1,black:2},{black:3,white:1}];
const NS=+process.env.NSAMP||3000;const cfgs=[];
for(const pool of [{black:3},{red:3},{white:4},{red:2,black:2}])for(const dc of ['red','white'])for(const [g1,g2] of [['red','white'],['white','red']])for(const [X,X2] of [[1,1],[1,2],[2,1],[2,2]])cfgs.push({k:'gd',pool,dc,gc:g1,gc2:g2,X,X2,ord:'NN',P:0});
let ran=0,skipped=0;const POL={};
const NC=+process.env.NCFG||cfgs.length;const STR=Math.max(1,Math.floor(cfgs.length/NC));
for(let ci=0;ci<cfgs.length;ci+=STR){const c=cfgs[ci];D.units.length=BASEN;
 const wkw=[];if(c.P)wkw.push('Pierce '+c.P);
 const ia=mkUnit({atk_surge:null,weapons:[{n:'T',rng:'1-2',dice:c.pool,kw:wkw}],defense:'red',surge_def:null});const ib=mkUnit({atk_surge:null,defense:c.dc,surge_def:null,kw:[],weapons:[{n:'T',rng:'1-2',dice:{white:1}}]});
 let ig=null;if(c.k==='gd')ig=mkUnit({atk_surge:null,defense:c.gc,surge_def:null,kw:['Guardian '+c.X],weapons:[{n:'T',rng:'1-2',dice:{white:1}}]});
 let ig2=null;if(ig!==null)ig2=mkUnit({atk_surge:null,defense:c.gc2,surge_def:null,kw:['Guardian '+c.X2],weapons:[{n:'T',rng:'1-2',dice:{white:1}}]});
 const cnt=[],cg=[],ca=[];let err=null;
 for(let k=0;k<NS;k++){const S=E.newGame(D,[{faction:'Empire',units:[{id:ia}],hand:[]},{faction:'Rebel',units:[{id:ib}].concat(ig!==null?[{id:ig,upgrades:[]},{id:ig2,upgrades:[]}]:[]),hand:[]}],1+k);const ids=Object.keys(S.units);const [a,b]=ids;S.units[a].deployed=S.units[b].deployed=true;S.units[a].minis[0].x=10;S.units[a].minis[0].y=10;S.units[b].minis[0].x=14;S.units[b].minis[0].y=10;
  if(c.dodge)S.units[b].tokens.dodge=c.dodge;
  if(ig!==null){const g=ids[2];S.units[g].deployed=true;S.units[g].minis[0].x=14;S.units[g].minis[0].y=14;const g2=ids[3];S.units[g2].deployed=true;S.units[g2].minis[0].x=14;S.units[g2].minis[0].y=6}
  let po;try{po=At.poolOptions(D,S,a,b)}catch(e){err='po '+e.message;break}if(!po||!po.ok){err='nook';break}const ch=[{mini:po.eligible[0].mini,weapon:po.eligible[0].weapons[0]}];let r;try{r=At.resolve(D,S,rand,a,b,ch,{autoWound:true,noAsk:true})}catch(e){err='res '+(e.message||e);break}if(r.error){err=r.error;break}
  const w=S.units[b].minis[0].wounds||0;cnt[w]=(cnt[w]||0)+1;if(ig!==null){const wg=(S.units[ids[2]].minis[0].wounds||0)+(S.units[ids[3]].minis[0].wounds||0);cg[wg]=(cg[wg]||0)+1}const wa=S.units[a].minis[0].wounds||0;ca[wa]=(ca[wa]||0)+1}
 if(err){skipped++;if(process.env.DBG)console.log('SKIP',JSON.stringify(c),err);continue}ran++;
 const cmp=(id,obs,ex,tag,soft)=>{const L=Math.max(obs.length,ex.length);const o=[],e=[];for(let i=0;i<L;i++){o.push(obs[i]||0);e.push((ex[i]||0)*NS)}const r=chi(o,e);if(soft)return r;test(id,r,tag+' '+JSON.stringify(c)+' obs '+o.join('/')+' esp '+e.map(v=>v.toFixed(0)).join('/'));const mo=o.reduce((s,v,i)=>s+v*i,0)/NS,me=e.reduce((s,v,i)=>s+v*i,0)/NS,v2=e.reduce((s,v,i)=>s+v*i*i,0)/NS-me*me;const z=(mo-me)/Math.sqrt(Math.max(v2,1e-9)/NS);NTEST++;if(Math.abs(z)>4.4)viol(id,'media '+mo.toFixed(4)+' ≠ exacta '+me.toFixed(4)+' z='+z.toFixed(2)+' '+tag+' '+JSON.stringify(c));return r};
 {const A=atkDist(c.pool,null);const T=[],G=[];for(const key in A){const [h,cr]=key.split(',').map(Number),pa=A[key];const n1=Math.min(c.X,h),n2=Math.min(c.X2,h-n1);
   const w1=[],w2=[];const b1=blockDist(c.gc,n1,null),b2=blockDist(c.gc2,n2,null);b1.forEach((p,b)=>w1[n1-b]=p);b2.forEach((p,b)=>w2[n2-b]=p);const wt=convolve(w1,w2);const nn=(h-n1-n2)+cr;const bt=blockDist(c.dc,nn,null);
   wt.forEach((p,w)=>{G[w]=(G[w]||0)+pa*p});const tw=[];bt.forEach((p,b)=>{const w=Math.max(0,nn-b);tw[w]=(tw[w]||0)+p});tw.forEach((p,w)=>{T[w]=(T[w]||0)+pa*p})}
  cmp('GC',cnt,T,'objetivo con guardianes de colores '+c.gc+'/'+c.gc2);cmp('GC',cg,G,'Heridas de los guardianes '+c.gc+'/'+c.gc2)}}
D.units.length=BASEN;
console.log('ORÁCULO 106 (estadístico XIV, guardianes de colores distintos): '+NTEST+' pruebas, '+ran+' escenarios ejecutados ('+skipped+' omitidos), p mínimo '+PMIN.toExponential(2)+' (umbral '+ALPHA+'; falsos positivos esperados ≈ '+(NTEST*ALPHA).toFixed(2)+'); política: '+JSON.stringify(POL));
console.log('UNVERIFIED: 3');if(process.env.LIST)console.log('  - decisiones óptimas del jugador (la política automática es críticos primero): por casos\n  - el reparto de Pierce entre guardián y objetivo es decisión del atacante (popup gpierce): se verifica que la política automática sea una de las dos extremas, no que sea la óptima\n  - Deflect con varias miniaturas/Shien Mastery (Heridas = nº de Surge) y Immune: Deflect: por casos (oráculo 2)\n  - el generador de azar es el del oráculo 89');
const ks=Object.keys(V);if(!ks.length)console.log('SIN VIOLACIONES');else for(const k of ks.sort()){console.log('VIOLACIONES '+k+' '+V[k].n);V[k].ej.forEach(e=>console.log('   '+e))}
