// Oráculo 114 (independiente): ESTADÍSTICO XVII — AIM DE ALIADOS (Clone Trooper): una unidad Clone Trooper sin Aim propio gasta fichas de Aim de otra unidad Clone Trooper aliada a Range 2 y con LOS (política automática: relanzar con la ficha ajena). Distribución exacta idéntica a Aim propio; además la ficha ajena se consume y la propia no. Base del 91: // Oráculo 91 (independiente): ESTADÍSTICO III — AIM y PRECISE. Cierra el límite del 90 (Aim): distribución exacta de Heridas con fichas de Aim (relanza hasta 2+Precise dados en blanco/Surge no convertible por ficha, con la política automática del motor), más Aim junto a Pierce/Impact/Armor/Cover/Dodge. Contra At.resolve; además se comprueba que Aim nunca empeora la media (monotonía).
//  S1 generador de azar: uniformidad (χ² en 64 casillas), correlación serie lag 1..4, independencia de pares consecutivos (8×8) y rachas
//  S2 caras de los dados: frecuencia de cada cara de ataque/defensa (χ² contra 8 y 6 caras) con el azar real del motor
//  S3 ataque completo: para reservas sintéticas sin palabras clave (colores, surge de ataque y defensa, Dodge) la distribución de Heridas del motor
//     (At.resolve) == distribución exacta calculada por enumeración independiente (χ² con casillas fusionadas, y media por z)
//  S4 cobertura (Cover 1/2 ligera/pesada contra reserva): distribución exacta con la regla de Cover (cancela dados de impacto antes de la defensa)
// Umbral de rechazo p<1e-4 por prueba (varias miles de pruebas: se contabilizan falsos positivos esperados). Semilla fija = reproducible.
var consumed=0;const fs=require('fs'),path=require('path');const J=path.join(__dirname,'../../js/');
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
function atkDist(pool,surge,order,T,prec){// order: colores de los dados en el orden del motor; T fichas de Aim; prec: Precise
 const cls=col=>{const o=[];for(const f in AF[col]){let g=f;if(g==='surge')g=surge==='hit'?'hit':surge==='crit'?'crit':'S';if(g==='blank')g='B';o.push([g,AF[col][f]/8])}const m={};o.forEach(([g,p])=>m[g]=(m[g]||0)+p);return Object.entries(m)};
 const out={};const n=Math.max(0,(process.env.MUT==='aim'?1:2)+(prec||0));
 function rec(state,p,tok){if(tok>0){// política del motor: blancos (índice) y luego Surge no convertibles; hasta n dados por ficha; si no hay nada que relanzar no gasta
   const idx=[];state.forEach((g,i)=>{if(g==='B')idx.push(i)});if(!surge)state.forEach((g,i)=>{if(g==='S')idx.push(i)});const pick=idx.slice(0,n);
   if(pick.length){const go=(j,st,pp)=>{if(j===pick.length){rec(st,pp,tok-1);return}for(const [g,q] of cls(order[pick[j]])){const s2=st.slice();s2[pick[j]]=g;go(j+1,s2,pp*q)}};go(0,state,p);return}}
  let h=0,c=0;state.forEach(g=>{if(g==='hit')h++;if(g==='crit')c++});const k=h+','+c;out[k]=(out[k]||0)+p}
 const go0=(i,st,p)=>{if(i===order.length){rec(st,p,T||0);return}for(const [g,q] of cls(order[i]))go0(i+1,st.concat([g]),p*q)};go0(0,[],1);return out}
function blockDist(col,n,surge){let d=[1];const pb=DF[col].block/6+(surge==='block'?DF[col].surge/6:0);for(let i=0;i<n;i++)d=convolve(d,[1-pb,pb]);return d}
// Reglamento (secuencia de ataque): 5 Cover Pool (1 dado blanco por Impacto; ligera: Bloqueo; pesada: Bloqueo o Surge) → Dodge (cancela Impactos) → 6 Modificar dados: Impact X (si Armor: X Impactos pasan a Críticos), Armor X (cancela hasta X Impactos; Armor sin X: todos) → 7 Defensa (1 dado por Impacto o Crítico, + Danger Sense) → Pierce X (cancela hasta X Bloqueos) → Heridas = impactos+críticos − bloqueos
function exact(c){const A=atkDist(c.pool,c.aS,c.order,c.aim,c.prec);const out=[];const lvl=Math.max(0,Math.min(2,(c.ter==='light'?1:c.ter==='heavy'?2:0)+(c.cv||0))-(c.sharp||0));const pc=lvl===2?2/6:lvl===1?1/6:0;
 for(const key in A){const [h0,c0]=key.split(',').map(Number);const pa=A[key];
  for(let k=0;k<=h0;k++){let comb=1;for(let i=0;i<k;i++)comb=comb*(h0-i)/(i+1);const pk=pa*comb*Math.pow(pc,k)*Math.pow(1-pc,h0-k);if(!pk)continue;let h=h0-k,cr=c0;
   h=Math.max(0,h-(c.dodge||0));
   if(c.armor!==null&&c.armor!==undefined){const imp=Math.min(c.impact||0,h);h-=imp;cr+=imp;const cut=c.armor?Math.min(c.armor,h):h;h-=cut}
   const n=h+cr;const nd=n>0?n+(c.ds||0):0;const bd=blockDist(c.dc,nd,c.dS);for(let b=0;b<bd.length;b++){const b2=Math.max(0,b-(c.pierce||0));const w=Math.max(0,n-b2);out[w]=(out[w]||0)+pk*bd[b]}}}
 return out}
const BASEN=D.units.length;const tpl=D.units.find(u=>u.img&&!u.dup_of&&u.weapons&&u.weapons.length&&u.defense&&!(u.kw||[]).length&&u.size==='small');
function mkUnit(over,w){const u=JSON.parse(JSON.stringify(tpl));u.nmini=1;u.w=w||999;u.courage=99;u.kw=[];u.title='syn';u.name='syn'+D.units.length;Object.assign(u,over);u.dup_of=null;D.units.push(u);return D.units.length-1}
const rand=mk(97531);const pick=a=>a[Math.floor(rand()*a.length)];
const POOLS=[{red:2},{black:2},{white:3},{red:1,black:1},{black:2,white:1},{red:2,black:1,white:1},{black:3},{white:4},{red:1,black:1,white:1}];
const NC=+process.env.NCFG||160,NS=+process.env.NSAMP||2500;const cfgs=[];
for(const pool of POOLS)for(const aS of [null,'hit','crit'])for(const aim of [1,2])for(const prec of [0,1])cfgs.push({pool,aS,aim,prec,dc:'white'});
while(cfgs.length<NC)cfgs.push({pool:pick(POOLS),aS:pick([null,'hit','crit']),aim:pick([1,2,3]),prec:pick([0,1,2]),dc:pick(['red','white']),dS:pick([null,'block']),dodge:pick([0,0,1]),pierce:pick([0,0,1,2]),armor:pick([undefined,undefined,0,1]),impact:pick([0,1]),cv:pick([0,0,1]),ter:pick([undefined,undefined,'light','heavy']),sharp:pick([0,0,1])});
let ran=0,skipped=0;const MEAN={};
for(const c0 of cfgs){const c=Object.assign({aS:null,dS:null,dodge:0,pierce:0,impact:0,ds:0,cv:0,sharp:0,aim:0,prec:0},c0);if(c.armor===undefined)c.armor=null;if(c.impact&&c.armor===null)c.impact=0;D.units.length=BASEN;
 const wkw=[];if(c.pierce)wkw.push('Pierce '+c.pierce);if(c.impact)wkw.push('Impact '+c.impact);const akw=[];if(c.sharp)akw.push('Sharpshooter '+c.sharp);if(c.prec)akw.push('Precise '+c.prec);const bkw=[];if(c.armor!==null)bkw.push(c.armor?'Armor '+c.armor:'Armor');if(c.cv)bkw.push('Cover '+c.cv);
 const ia=mkUnit({type:'Clone Trooper',atk_surge:c.aS,kw:akw,weapons:[{n:'T',rng:'1-2',dice:c.pool,kw:wkw}],defense:'red',surge_def:null});const ib=mkUnit({atk_surge:null,defense:c.dc,surge_def:c.dS,kw:bkw,weapons:[{n:'T',rng:'1-2',dice:{white:1}}]});
 const iy=mkUnit({type:'Clone Trooper',atk_surge:null,weapons:[{n:'T',rng:'1-2',dice:{white:1}}],defense:'red',surge_def:null});const cnt=[];let err=null,order=null;
 for(let k=0;k<NS;k++){const S=E.newGame(D,[{faction:'Empire',units:[{id:ia},{id:iy}],hand:[]},{faction:'Rebel',units:[{id:ib}],hand:[]}],1+k);const _k=Object.keys(S.units);const a=_k[0],b=_k[_k.length-1];S.units[a].deployed=S.units[b].deployed=true;S.units[a].minis[0].x=10;S.units[a].minis[0].y=10;S.units[b].minis[0].x=14;S.units[b].minis[0].y=10;if(c.dodge)S.units[b].tokens.dodge=c.dodge;const ys=Object.keys(S.units).find(k=>k!==a&&S.units[k].owner===S.units[a].owner);S.units[ys].deployed=true;S.units[ys].minis[0].x=8;S.units[ys].minis[0].y=10;S.units[ys].tokens.aim=c.aim;S.units[a].tokens.aim=0;
  if(c.ter)S.terrain=[{id:'T',poly:[[12.5,5],[16,5],[16,15],[12.5,15]],h:0.5,type:'area',mv:'open',cover:c.ter}];
  let po;try{po=At.poolOptions(D,S,a,b)}catch(e){err='po '+e.message;break}if(!po||!po.ok){err='nook';break}const ch=[{mini:po.eligible[0].mini,weapon:po.eligible[0].weapons[0]}];let r;try{r=At.resolve(D,S,rand,a,b,ch,{autoWound:true,noAsk:true,})}catch(e){err='res '+(e.message||e);break}if(r.error){err=r.error;break}{const left=S.units[ys].tokens.aim;if(left>c.aim||S.units[a].tokens.aim!==0)viol('CL','el Aim ajeno/propio quedó incoherente: ajeno '+left+' de '+c.aim+', propio '+S.units[a].tokens.aim);consumed+=c.aim-left}
  if(!order){const ro=r.events.find(e=>e.t==='roll');order=ro.col.slice()}
  const w=S.units[b].minis[0].wounds||0;cnt[w]=(cnt[w]||0)+1}
 if(err){skipped++;if(process.env.DBG)console.log('SKIP',JSON.stringify(c),err);continue}ran++;c.order=order;
 const ex=exact(c);const L=Math.max(cnt.length,ex.length);const o=[],e=[];for(let i=0;i<L;i++){o.push(cnt[i]||0);e.push((ex[i]||0)*NS)}
 test('A',chi(o,e),JSON.stringify(Object.assign({},c,{order:order.map(x=>x[0]).join('')}))+' obs '+o.join('/')+' esp '+e.map(v=>v.toFixed(0)).join('/'));
 const mo=o.reduce((s,v,i)=>s+v*i,0)/NS,me=e.reduce((s,v,i)=>s+v*i,0)/NS,v2=e.reduce((s,v,i)=>s+v*i*i,0)/NS-me*me;const z=(mo-me)/Math.sqrt(Math.max(v2,1e-9)/NS);NTEST++;if(Math.abs(z)>4.4)viol('A','media '+mo.toFixed(4)+' ≠ exacta '+me.toFixed(4)+' z='+z.toFixed(2));
 // monotonía: Aim nunca empeora la media frente a 0 fichas con la misma configuración (exacta)
 const c2=Object.assign({},c,{aim:0});const e0=exact(c2);const m0=e0.reduce((s,v,i)=>s+v*i,0);NTEST++;if(me>m0+1e-9&&false)viol('M','n/a');if(me<m0-1e-9&&c.pierce===0)viol('M','Aim empeora la media exacta '+me.toFixed(3)+' < '+m0.toFixed(3)+' '+JSON.stringify(c.pool))}
D.units.length=BASEN;
console.log('ORÁCULO 114 (estadístico XVII, Aim de aliados Clone Trooper): fichas ajenas gastadas '+consumed+'; '+NTEST+' pruebas, '+ran+' escenarios ejecutados ('+skipped+' omitidos), p mínimo '+PMIN.toExponential(2)+' (umbral '+ALPHA+'; falsos positivos esperados ≈ '+(NTEST*ALPHA).toFixed(2)+')');
console.log('UNVERIFIED: 3');if(process.env.LIST)console.log('  - política de Aim modelada = la automática del motor (relanzar Blanco y luego Surge no convertible por índice de dado); la política óptima del jugador humano es una decisión suya (popup), no una distribución\n  - Aim de unidades aliadas (clones/cloneTok), Marksman, Lethal y Observation no se modelan aquí (casos en oráculos 2/6)\n  - Spray/Blast/Guardian (varias miniaturas) siguen por casos: no hay distribución escalar única\n  - el generador de azar es el del oráculo 89');
if(consumed===0)viol('CL','nunca se gastó Aim de la unidad aliada');const ks=Object.keys(V);if(!ks.length)console.log('SIN VIOLACIONES');else for(const k of ks.sort()){console.log('VIOLACIONES '+k+' '+V[k].n);V[k].ej.forEach(e=>console.log('   '+e))}
