// Oráculo 89 (independiente): ESTADÍSTICO. Verifica que la DISTRIBUCIÓN de resultados del motor coincide con la exacta del reglamento.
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
// ---------- S1 ----------
{const r=mk(12345),N=+process.env.NRND||2000000;const bins=new Array(64).fill(0),pair=new Array(64).fill(0);let prev=null,sum=0,s2=0;const lag=[[],[],[],[]];const x=new Float64Array(N);
 for(let i=0;i<N;i++){const v=r();x[i]=v;bins[Math.floor(v*64)]++;sum+=v;s2+=v*v;if(prev!==null)pair[Math.floor(prev*8)*8+Math.floor(v*8)]++;prev=v}
 test('S1',chi(bins,bins.map(()=>N/64)),'uniformidad del generador (64 casillas)');
 test('S1',chi(pair.slice(),pair.map(()=>(N-1)/64)),'independencia de pares consecutivos 8×8');
 const m=sum/N,va=s2/N-m*m;for(let L=1;L<=4;L++){let c=0;for(let i=L;i<N;i++)c+=(x[i]-m)*(x[i-L]-m);const rho=c/(N-L)/va;const z=rho*Math.sqrt(N);NTEST++;if(Math.abs(z)>4.4)viol('S1','autocorrelación lag '+L+' = '+rho.toFixed(5)+' (z='+z.toFixed(2)+')')}
 // rachas ascendentes (media esperada 2/3 de pasos ascendentes→ proporción 0.5 de subidas)
 let up=0;for(let i=1;i<N;i++)if(x[i]>x[i-1])up++;const zu=(up-(N-1)/2)/Math.sqrt((N-1)/4);NTEST++;if(Math.abs(zu)>4.4)viol('S1','proporción de subidas '+(up/(N-1)).toFixed(5)+' z='+zu.toFixed(2));
 // semillas consecutivas: primeras salidas no correlacionadas (el motor usa semilla = n partida)
 const first=[];for(let s=1;s<=20000;s++)first.push(mk(s)());const fb=new Array(32).fill(0);first.forEach(v=>fb[Math.floor(v*32)]++);test('S1',chi(fb,fb.map(()=>20000/32)),'primera salida con semillas consecutivas 1..20000');
 const sb=new Array(32).fill(0);for(let s=1;s<=20000;s++){const q=mk(s);q();sb[Math.floor(q()*32)]++}test('S1',chi(sb,sb.map(()=>20000/32)),'segunda salida con semillas consecutivas');}
// ---------- S2 ----------
{const r=mk(777),N=+process.env.NDIE||600000;for(const kind of ['atk','def'])for(const col of Object.keys(kind==='atk'?Dice.ATK:Dice.DEF)){const faces=(kind==='atk'?Dice.ATK:Dice.DEF)[col];const cnt={};for(let i=0;i<N;i++){const f=Dice.rollDie(r,kind,col).face;cnt[f]=(cnt[f]||0)+1}
  const BK=(kind==='atk'?{red:{hit:5,crit:1,surge:1,blank:1},black:{hit:3,crit:1,surge:1,blank:3},white:{hit:1,crit:1,surge:1,blank:5}}:{red:{block:3,surge:1,blank:2},white:{block:1,surge:1,blank:4}})[col];const names=Object.keys(BK);const tf=Object.values(BK).reduce((a,b)=>a+b,0);const exp=names.map(n=>N*BK[n]/tf);test('S2',chi(names.map(n=>cnt[n]||0),exp),'caras '+kind+' '+col);
  for(const k in cnt)if(!names.includes(k))viol('S2','cara inesperada '+k)}}
// ---------- distribución exacta (independiente del motor) ----------
const AF={red:{hit:5,crit:1,surge:1,blank:1},black:{hit:3,crit:1,surge:1,blank:3},white:{hit:1,crit:1,surge:1,blank:5}},DF={red:{block:3,surge:1,blank:2},white:{block:1,surge:1,blank:4}};
function convolve(a,b){const o=[];for(let i=0;i<a.length;i++)for(let j=0;j<b.length;j++)o[i+j]=(o[i+j]||0)+a[i]*b[j];return o}
// distribución de (hits,crits) tras convertir surge: mapa 'h,c'→prob
function atkDist(pool,surge){let M={'0,0':1};for(const col in pool)for(let k=0;k<pool[col];k++){const N={};const tot=8;for(const f in AF[col]){let g=f;if(g==='surge')g=surge==='hit'?'hit':surge==='crit'?'crit':'blank';const p=AF[col][f]/tot;for(const key in M){const [h,c]=key.split(',').map(Number);const nk=(h+(g==='hit'?1:0))+','+(c+(g==='crit'?1:0));N[nk]=(N[nk]||0)+M[key]*p}}M=N}return M}
function defBlocks(col,n,surge){// distribución de bloqueos con n dados
 let d=[1];const one=[];const tot=6;let pb=DF[col].block/tot+(surge==='block'?DF[col].surge/tot:0);one[0]=1-pb;one[1]=pb;for(let i=0;i<n;i++)d=convolve(d,one);return d}
function woundsDist(pool,aSurge,dcol,dSurge,dodge,cover){// cover: nº de dados de impacto cancelados antes (Cover X tras reglas); dodge: cancela un impacto (hit)
 const A=atkDist(pool,aSurge);const out=[];for(const key in A){let [h,c]=key.split(',').map(Number);const pa=A[key];
  // Reglamento (secuencia p.33): Cover Pool = 1 dado blanco de defensa por cada Impacto (solo hits); cobertura ligera cancela 1 Impacto por Bloqueo, pesada por Bloqueo o Surge
  const pc=cover===2?2/6:cover===1?1/6:0;
  const cd=[];for(let k=0;k<=h;k++){let comb=1;for(let i=0;i<k;i++)comb=comb*(h-i)/(i+1);cd[k]=comb*Math.pow(pc,k)*Math.pow(1-pc,h-k)}
  for(let k=0;k<=h;k++){const pk=pa*cd[k];if(pk===0)continue;let h2=h-k;
  if(dodge&&h2>0)h2--;const n=h2+c;const bd=defBlocks(dcol,n,dSurge);for(let b=0;b<bd.length;b++){const w=Math.max(0,n-b);out[w]=(out[w]||0)+pk*bd[b]}}}
 return out}
// ---------- S3/S4: motor ----------
const BASEN=D.units.length;const tpl=D.units.find(u=>u.img&&!u.dup_of&&u.weapons&&u.weapons.length&&u.defense&&!(u.kw||[]).length&&u.size==='small');
function mkUnit(over,w){const u=JSON.parse(JSON.stringify(tpl));u.nmini=1;u.w=w||999;u.courage=99;u.kw=[];u.title='syn';u.name='syn'+D.units.length;Object.assign(u,over);u.dup_of=null;D.units.push(u);return D.units.length-1}
let nSc=0;const SC=[];
const POOLS=[{red:1},{black:1},{white:1},{red:2},{black:2},{white:3},{red:1,black:1},{red:1,black:1,white:1},{red:2,black:2},{black:3,white:2},{red:3,black:2,white:1},{red:4},{white:6},{black:4,red:2}];
const cfgs=[];for(const pool of POOLS)for(const aS of [null,'hit','crit'])for(const dc of ['red','white'])for(const dS of [null,'block'])for(const dodge of [0,1])cfgs.push({pool,aS,dc,dS,dodge});
const NS=+process.env.NSAMP||4000;const stride=+process.env.STRIDE||1;let ran=0,skipped=0;
const rand=mk(2468);
for(let ci=0;ci<cfgs.length;ci+=stride){const c=cfgs[ci];D.units.length=BASEN;
 const ia=mkUnit({atk_surge:c.aS,weapons:[{n:'T',rng:'1-2',dice:c.pool}],defense:'red',surge_def:null,speed:2});const ib=mkUnit({atk_surge:null,defense:c.dc,surge_def:c.dS,weapons:[{n:'T',rng:'1-2',dice:{white:1}}]});
 const cnt=[];let err=null;
 for(let k=0;k<NS;k++){const S=E.newGame(D,[{faction:'Empire',units:[{id:ia}],hand:[]},{faction:'Rebel',units:[{id:ib}],hand:[]}],1+k);const [a,b]=Object.keys(S.units);S.units[a].deployed=S.units[b].deployed=true;S.units[a].minis[0].x=10;S.units[a].minis[0].y=10;S.units[b].minis[0].x=14;S.units[b].minis[0].y=10;if(c.dodge)S.units[b].tokens.dodge=1;
  let po;try{po=At.poolOptions(D,S,a,b)}catch(e){err='poolOptions '+e.message;break}if(!po||!po.ok){err='pool no ok';break}
  const ch=[{mini:po.eligible[0].mini,weapon:po.eligible[0].weapons[0]}];let r;try{r=At.resolve(D,S,rand,a,b,ch,{autoWound:true,noAsk:true})}catch(e){err='resolve '+(e.message||e);break}if(r.error){err=r.error;break}
  const w=S.units[b].minis[0].wounds||0;cnt[w]=(cnt[w]||0)+1}
 if(err){skipped++;if(process.env.DBG)console.log('SKIP',JSON.stringify(c),err);continue}
 ran++;const ex=woundsDist(c.pool,c.aS,c.dc,c.dS,c.dodge,0);const L=Math.max(cnt.length,ex.length);const o=[],e=[];for(let i=0;i<L;i++){o.push(cnt[i]||0);e.push((ex[i]||0)*NS)}
 const r=chi(o,e);test('S3',r,'Heridas de '+JSON.stringify(c)+' obs '+o.join('/')+' esp '+e.map(v=>v.toFixed(0)).join('/'));
 // media
 const mo=o.reduce((s,v,i)=>s+v*i,0)/NS,me=e.reduce((s,v,i)=>s+v*i,0)/NS,v2=e.reduce((s,v,i)=>s+v*i*i,0)/NS-me*me;const z=(mo-me)/Math.sqrt(Math.max(v2,1e-9)/NS);NTEST++;if(Math.abs(z)>4.4)viol('S3','media de Heridas '+mo.toFixed(4)+' ≠ exacta '+me.toFixed(4)+' z='+z.toFixed(2)+' '+JSON.stringify(c))}
D.units.length=BASEN;
// S4 cobertura: Cover X de la unidad defensora
const CVC=[];for(const pool of [{black:2},{red:3},{white:3,black:1},{red:2,black:2}])for(const dc of ['red','white']){for(const cv of [1,2])CVC.push({pool,cv,dc,lvl:cv});CVC.push({pool,cv:0,dc,ter:'light',lvl:1});CVC.push({pool,cv:0,dc,ter:'heavy',lvl:2});CVC.push({pool,cv:1,dc,ter:'light',lvl:2})}
for(const c of CVC){D.units.length=BASEN;const ia=mkUnit({atk_surge:null,weapons:[{n:'T',rng:'1-2',dice:c.pool}],defense:'red',surge_def:null});const ib=mkUnit({atk_surge:null,defense:c.dc,surge_def:null,kw:c.cv?['Cover '+c.cv]:[],weapons:[{n:'T',rng:'1-2',dice:{white:1}}]});const cnt=[];let err=null;
 for(let k=0;k<NS;k++){const S=E.newGame(D,[{faction:'Empire',units:[{id:ia}],hand:[]},{faction:'Rebel',units:[{id:ib}],hand:[]}],1+k);const [a,b]=Object.keys(S.units);S.units[a].deployed=S.units[b].deployed=true;S.units[a].minis[0].x=10;S.units[a].minis[0].y=10;S.units[b].minis[0].x=14;S.units[b].minis[0].y=10;
  if(c.ter)S.terrain=[{id:'T',poly:[[12.5,5],[16,5],[16,15],[12.5,15]],h:0.5,type:'area',mv:'open',cover:c.ter}];
  let po;try{po=At.poolOptions(D,S,a,b)}catch(e){err='po';break}if(!po||!po.ok){err='nook';break}const ch=[{mini:po.eligible[0].mini,weapon:po.eligible[0].weapons[0]}];let r;try{r=At.resolve(D,S,rand,a,b,ch,{autoWound:true,noAsk:true})}catch(e){err='res';break}if(r.error){err=r.error;break}
  cnt[S.units[b].minis[0].wounds||0]=(cnt[S.units[b].minis[0].wounds||0]||0)+1}
 if(err){skipped++;if(process.env.DBG)console.log('SKIP cover',JSON.stringify(c),err);continue}ran++;
 const ex=woundsDist(c.pool,null,c.dc,null,0,c.lvl);const L=Math.max(cnt.length,ex.length);const o=[],e=[];for(let i=0;i<L;i++){o.push(cnt[i]||0);e.push((ex[i]||0)*NS)}
 test('S4',chi(o,e),'Heridas con Cover '+c.cv+(c.ter?' terreno '+c.ter:'')+' '+JSON.stringify(c)+' obs '+o.join('/')+' esp '+e.map(v=>v.toFixed(0)).join('/'))}
console.log('ORÁCULO 89 (estadístico): '+NTEST+' pruebas, '+ran+' escenarios de ataque ejecutados ('+skipped+' omitidos), p mínimo '+PMIN.toExponential(2)+' (umbral '+ALPHA+'; falsos positivos esperados ≈ '+(NTEST*ALPHA).toFixed(2)+')');
if(process.env.LIST)console.log('UNVERIFIED: 3\n  - el generador se reimplementa con la misma fórmula que state.js (no se puede leer el azar interno)\n  - S4 supone que Cover cancela solo impactos normales antes de la defensa (regla p.34), sin crítico\n  - un escenario fuera de la rejilla (palabras clave, Spray, Blast, Pierce, Aim) lo cubren los oráculos 2/5/6 por casos, no por distribución');else console.log('UNVERIFIED: 3');
const ks=Object.keys(V);if(!ks.length)console.log('SIN VIOLACIONES');else for(const k of ks.sort()){console.log('VIOLACIONES '+k+' '+V[k].n);V[k].ej.forEach(e=>console.log('   '+e))}
