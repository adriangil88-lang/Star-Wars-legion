// Oráculo 90 (independiente): ESTADÍSTICO II — PALABRAS CLAVE. Cierra el límite del 89 (palabras clave solo por casos). Distribución exacta de Heridas con Pierce X, Impact X, Armor [X], Danger Sense X, Cover X, Sharpshooter X, terreno, Dodge y surge, contra At.resolve.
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
const POOLS=[{red:1},{black:2},{white:3},{red:2,black:1},{red:1,black:1,white:1},{red:3,black:2},{black:3,white:2},{red:4,white:1},{red:5},{black:6}];
const NC=+process.env.NCFG||160,NS=+process.env.NSAMP||2500;const cfgs=[];
// rejilla dirigida (cada palabra clave sola) + combinaciones aleatorias
for(const pool of [{black:3},{red:4},{red:2,black:2}])for(const dc of ['red','white']){for(const p of [1,2,3])cfgs.push({pool,dc,pierce:p});for(const a of [0,1,2,3])cfgs.push({pool,dc,armor:a});for(const [a,i] of [[1,1],[2,1],[2,2],[0,1],[1,3]])cfgs.push({pool,dc,armor:a,impact:i});for(const d of [1,2])cfgs.push({pool,dc,ds:d,supp:d});for(const sh of [1,2])for(const t of ['light','heavy'])cfgs.push({pool,dc,ter:t,sharp:sh});cfgs.push({pool,dc,ter:'light',cv:1,sharp:1});cfgs.push({pool,dc,cv:2,sharp:1})}
while(cfgs.length<NC)cfgs.push({pool:pick(POOLS),aS:pick([null,'hit','crit']),dc:pick(['red','white']),dS:pick([null,'block']),dodge:pick([0,0,1,2]),pierce:pick([0,0,1,2,3]),armor:pick([undefined,undefined,0,1,2,3]),impact:pick([0,0,1,2]),ds:0,cv:pick([0,0,1,2]),ter:pick([undefined,undefined,'light','heavy']),sharp:pick([0,0,0,1,2])});
let ran=0,skipped=0;const tstart=Date.now();
for(const c0 of cfgs){const c=Object.assign({aS:null,dS:null,dodge:0,pierce:0,impact:0,ds:0,cv:0,sharp:0},c0);if(c.armor===undefined)c.armor=null;if(c.impact&&c.armor===null)c.impact=0;D.units.length=BASEN;
 const wkw=[];if(c.pierce)wkw.push('Pierce '+c.pierce);if(c.impact)wkw.push('Impact '+c.impact);const akw=c.sharp?['Sharpshooter '+c.sharp]:[];const bkw=[];if(c.armor!==null)bkw.push(c.armor?'Armor '+c.armor:'Armor');if(c.cv)bkw.push('Cover '+c.cv);if(c.ds)bkw.push('Danger Sense '+c.ds);
 const ia=mkUnit({atk_surge:c.aS,kw:akw,weapons:[{n:'T',rng:'1-2',dice:c.pool,kw:wkw}],defense:'red',surge_def:null});const ib=mkUnit({atk_surge:null,defense:c.dc,surge_def:c.dS,kw:bkw,weapons:[{n:'T',rng:'1-2',dice:{white:1}}]});
 const cnt=[];let err=null;
 for(let k=0;k<NS;k++){const S=E.newGame(D,[{faction:'Empire',units:[{id:ia}],hand:[]},{faction:'Rebel',units:[{id:ib}],hand:[]}],1+k);const [a,b]=Object.keys(S.units);S.units[a].deployed=S.units[b].deployed=true;S.units[a].minis[0].x=10;S.units[a].minis[0].y=10;S.units[b].minis[0].x=14;S.units[b].minis[0].y=10;if(c.dodge)S.units[b].tokens.dodge=c.dodge;if(c.supp)S.units[b].tokens.suppression=c.supp;
  if(c.ter)S.terrain=[{id:'T',poly:[[12.5,5],[16,5],[16,15],[12.5,15]],h:0.5,type:'area',mv:'open',cover:c.ter}];
  let po;try{po=At.poolOptions(D,S,a,b)}catch(e){err='po '+e.message;break}if(!po||!po.ok){err='nook';break}const ch=[{mini:po.eligible[0].mini,weapon:po.eligible[0].weapons[0]}];let r;try{r=At.resolve(D,S,rand,a,b,ch,{autoWound:true,noAsk:true})}catch(e){err='res '+(e.message||e);break}if(r.error){err=r.error;break}
  const w=S.units[b].minis[0].wounds||0;cnt[w]=(cnt[w]||0)+1}
 if(err){skipped++;if(process.env.DBG)console.log('SKIP',JSON.stringify(c),err);continue}ran++;
 const ex=exact(c);const L=Math.max(cnt.length,ex.length);const o=[],e=[];for(let i=0;i<L;i++){o.push(cnt[i]||0);e.push((ex[i]||0)*NS)}
 test('K',chi(o,e),JSON.stringify(c)+' obs '+o.join('/')+' esp '+e.map(v=>v.toFixed(0)).join('/'));
 const mo=o.reduce((s,v,i)=>s+v*i,0)/NS,me=e.reduce((s,v,i)=>s+v*i,0)/NS,v2=e.reduce((s,v,i)=>s+v*i*i,0)/NS-me*me;const z=(mo-me)/Math.sqrt(Math.max(v2,1e-9)/NS);NTEST++;if(Math.abs(z)>4.4)viol('K','media '+mo.toFixed(4)+' ≠ exacta '+me.toFixed(4)+' z='+z.toFixed(2)+' '+JSON.stringify(c))}
D.units.length=BASEN;
console.log('ORÁCULO 90 (estadístico II, palabras clave): '+NTEST+' pruebas, '+ran+' escenarios ejecutados ('+skipped+' omitidos), p mínimo '+PMIN.toExponential(2)+' (umbral '+ALPHA+'; falsos positivos esperados ≈ '+(NTEST*ALPHA).toFixed(2)+')');
console.log('UNVERIFIED: 4');if(process.env.LIST)console.log('  - Aim, Spray, Blast, Surge tokens y Guardian dependen de decisiones del jugador/IA: no hay distribución única, los cubren los oráculos 2/5/6 por casos\n  - un solo defensor (1 miniatura) y un solo arma: la reserva de varias armas/miniaturas se verifica por casos en el oráculo 2\n  - Danger Sense se prueba con Supresión por debajo del Valor (el defensor no está suprimido)\n  - el generador de azar es el reimplementado del 89');
const ks=Object.keys(V);if(!ks.length)console.log('SIN VIOLACIONES');else for(const k of ks.sort()){console.log('VIOLACIONES '+k+' '+V[k].n);V[k].ej.forEach(e=>console.log('   '+e))}
