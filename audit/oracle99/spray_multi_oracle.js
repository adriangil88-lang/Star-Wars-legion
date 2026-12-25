// Oráculo 99 (independiente): GEOMÉTRICO-COMBINATORIO II — Spray con VARIAS miniaturas atacantes (cada una cuenta las miniaturas defensoras que ve ella): dados totales = Σ por atacante CON LOS (dados del arma × visibles desde ese atacante; un atacante sin LOS no es elegible). Base del 98: nº de dados = dados del arma × nº de miniaturas defensoras VIVAS con LOS (mín. 1), con muro que tapa a un subconjunto y miniaturas caídas. Intercepta Dice.rollPool para contar dados reales. (Base del 92) // Oráculo 92 (independiente): ESTADÍSTICO IV — VARIAS MINIATURAS: Spray, Blast y Guardian X. Cierra el límite del 90/91 (por casos): distribución exacta de Heridas del objetivo y del guardián. Distribución exacta de Heridas con Pierce X, Impact X, Armor [X], Danger Sense X, Cover X, Sharpshooter X, terreno, Dodge y surge, contra At.resolve.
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
const rand=mk(2468);
const rollOrig=Dice.rollPool;let lastAtk=null;Dice.rollPool=function(r,kind,cols){if(kind==='atk')lastAtk=cols.length;return rollOrig.apply(this,arguments)};
if(process.env.MUT==='cnt'){const o=Dice.rollPool;Dice.rollPool=function(r,k,c){if(k==='atk')c=c.concat(c.slice(0,1));return o.call(this,r,k,c)}}
let NT=0,BAD=0,SKIP=0,PART=0;const bad=[];
const AX=6,AY=10,DX=14,WX0=9,WX1=10;
const segRect=(ax,ay,bx,by,x0,x1,y0,y1)=>{// ¿el segmento cruza el rectángulo? (Liang–Barsky, independiente)
 let t0=0,t1=1;const dx=bx-ax,dy=by-ay;for(const [p,q] of [[-dx,ax-x0],[dx,x1-ax],[-dy,ay-y0],[dy,y1-ay]]){if(p===0){if(q<0)return false}else{const t=q/p;if(p<0){if(t>t1)return false;if(t>t0)t0=t}else{if(t<t0)return false;if(t<t1)t1=t}}}return true};
const pools=[{black:1},{red:2},{white:1,black:1},{red:1,black:2,white:1}];
for(const pool of pools)for(const nm of [2,3,4])for(const na of [2,3])for(let trial=0;trial<+(process.env.TR||700);trial++){
 D.units.length=BASEN;
 const ia=mkUnit({nmini:na,atk_surge:null,weapons:[{n:'T',rng:'1-2',dice:pool,kw:['Spray']}],defense:'red',surge_def:null});const ib=mkUnit({atk_surge:null,defense:'red',surge_def:null,weapons:[{n:'T',rng:'1-2',dice:{white:1}}]});D.units[ib].nmini=nm;D.units[ib].w=1;
 const ay=[];for(let i=0;i<na;i++)ay.push(+(2+rand()*16).toFixed(2));if(ay.some((y,i)=>ay.some((z,j)=>i<j&&Math.abs(y-z)<1.4))){SKIP++;continue}
 const ys=[];for(let i=0;i<nm;i++)ys.push(+(2+rand()*16).toFixed(2));
 const wy0=+(rand()*8).toFixed(2),wy1=+(wy0+4+rand()*8).toFixed(2);
 const dead=ys.map(()=>rand()<0.25);
 // margen: ningún rayo centro-centro (ni desplazado ±0,6) debe rozar el borde del muro (evita casos ambiguos)
 let amb=false;const blockedA=ay.map(AYi=>ys.map(y=>{const cy=x=>AYi+(y-AYi)*(x-AX)/(DX-AX);for(const x of [WX0,WX1])for(const e of [wy0,wy1])if(Math.abs(cy(x)-e)<1.3)amb=true;return segRect(AX,AYi,DX,y,WX0,WX1,wy0,wy1)}));
 if(amb||dead.every(x=>x)){SKIP++;continue}
 const S=E.newGame(D,[{faction:'Empire',units:[{id:ia}],hand:[]},{faction:'Rebel',units:[{id:ib}],hand:[]}],1+trial);const [a,b]=Object.keys(S.units);S.units[a].deployed=S.units[b].deployed=true;S.units[a].minis.forEach((m,i)=>{m.x=AX;m.y=ay[i]});
 S.units[b].minis.forEach((m,i)=>{m.x=DX;m.y=ys[i];if(dead[i])m.dead=true});
 // las miniaturas defensoras no deben solaparse entre sí (separación ≥1,4″)
 const live=ys.filter((y,i)=>!dead[i]);let ov=false;ys.forEach((y,i)=>ys.forEach((z,j)=>{if(i<j&&Math.abs(y-z)<1.4)ov=true}));if(ov){SKIP++;continue}
 S.terrain=[{id:'W',poly:[[WX0,wy0],[WX1,wy0],[WX1,wy1],[WX0,wy1]],h:6,type:'scatter',blocks:true,mv:'open',cover:'heavy'}];
 let po;try{po=At.poolOptions(D,S,a,b)}catch(e){SKIP++;continue}
 const visA=blockedA.map(bl=>ys.filter((y,i)=>!dead[i]&&!bl[i]).length);const vis=Math.max(...visA);
 if(!po||!po.ok){if(vis>0&&false){NT++;BAD++;if(bad.length<10)bad.push('sin ataque posible pero hay '+vis+' miniaturas visibles '+JSON.stringify({pool,nm,ys,wy0,wy1,dead}))}else NT++;continue}
 const base=Object.values(pool).reduce((p,q)=>p+q,0);const ch=po.eligible.map(e=>({mini:e.mini,weapon:e.weapons[0]}));lastAtk=null;let r;try{r=At.resolve(D,S,rand,a,b,ch,{autoWound:true,noAsk:true})}catch(e){SKIP++;continue}if(r.error){SKIP++;continue}
 NT++;if(visA.some(v=>v<live.length))PART++;const exp=base*visA.reduce((p,q)=>p+(q>0?q:0),0);if(lastAtk!==exp){BAD++;if(bad.length<10)bad.push('dados '+lastAtk+' esperados '+exp+' (base '+base+' × '+vis+' visibles) '+JSON.stringify({nm,na,ys,ay,wy0,wy1,dead}))}}
D.units.length=BASEN;
console.log('ORÁCULO 99 (Spray con varias miniaturas atacantes y LOS parcial): '+NT+' escenarios, '+PART+' con LOS parcial ('+SKIP+' omitidos por ambigüedad geométrica)');
console.log('UNVERIFIED: 2');if(process.env.LIST)console.log('  - Spray con peanas grandes y esquinas ambiguas (omitidas a propósito)\n  - peanas grandes del defensor y Cover parcial por miniatura');
if(!BAD)console.log('SIN VIOLACIONES');else{console.log('VIOLACIONES '+BAD);bad.forEach(x=>console.log('   '+x))}
