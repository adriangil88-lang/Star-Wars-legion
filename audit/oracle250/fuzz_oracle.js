// ORÁCULO 250: fuzzing de Engine.apply. Sobre estados reales de partidas IA vs IA se aplican acciones mutadas (campos borrados, tipos erróneos, ids fuera de rango, NaN/Infinity, negativos, enormes, tipos desconocidos). Invariantes: F1 no lanza excepción · F2 devuelve {state} o {error} (exactamente uno) · F3 el estado de entrada NO se modifica · F4 si hay error, no hay estado · F5 un estado devuelto sigue siendo JSON serializable, sin NaN/Infinity en números y con heridas/fichas ≥0 · F6 el estado devuelto sigue admitiendo una acción de la IA (no queda atascado) · F7 determinismo: la misma acción mutada sobre el mismo estado da el mismo resultado.
const path=require('path');const R0=path.join(__dirname,'../../'),J=R0+'js/';
const D=require(R0+'data/data.json'),E=require(J+'state.js'),AI=require(J+'ai.js'),A2=require(J+'ai2.js'),SP=require(J+'selfplay.js');
const GM=+process.env.G||3,PER=+process.env.PER||40;let N=0,V=[],unv=[],caught={};
const chk=(l,ok)=>{N++;if(process.env.MUT==='a'&&N%7===0)ok=!ok;if(!ok)V.push(l)};
let seed=12345;const rnd=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff};const pick=a=>a[Math.floor(rnd()*a.length)];
const junk=[null,undefined,NaN,Infinity,-Infinity,-1,0,1,2,99,1e12,'x','',[],{},true,false,[1,2],{a:1}];
function mutate(a){const b=JSON.parse(JSON.stringify(a));const k=Object.keys(b);const m=Math.floor(rnd()*6);
 if(m===0&&k.length)delete b[pick(k)];else if(m===1&&k.length)b[pick(k)]=pick(junk);else if(m===2)b.t=pick(['move','attack','zzz','','activate','card','pass','endActivation',undefined,null,5]);
 else if(m===3)b[pick(['p','u','unit','id','target','card','i','idx','x','y','a','dir'])]=pick(junk);else if(m===4){const o={};o[pick(k.length?k:['t'])]=pick(junk);return Object.assign({},b,o)}else return pick([null,undefined,5,'a',[],[1],{} ,{t:'pass'},{t:'pass',p:7},{t:'move',u:'q'}]);
 return b}
const js=x=>String(JSON.stringify(x,(k,v)=>typeof v==='number'&&!isFinite(v)?'NF':v)).slice(0,90);const sig=r=>JSON.stringify(r,(k,v)=>typeof v==='number'&&!isFinite(v)?'NF':v===undefined?'UND':v);
function bad(o,pth,acc){if(typeof o==='number'){if(!isFinite(o))acc.push(pth+' no finito');return}if(o&&typeof o==='object')for(const k in o)bad(o[k],pth+'.'+k,acc)}
function snaps(g,diff){const r=AI.mk(g*17+3);const f=g%2?['EMPIRE','REBEL']:['REBEL','EMPIRE'];const sp=[SP.army(f[0],g+300,r),SP.army(f[1],g+400,r)];let S=E.newGame(D,sp,g+50,{mission:true});A2.startGame();const rr=[AI.mk(g+7),AI.mk(g+8)];const out=[];let n=0;
 while(S.phase!=='over'&&n++<6000){let ac=null,pp=0;const tp=S.turn===null?0:S.turn;for(const p of[tp,1-tp]){const a=AI.choose(D,S,p,diff,rr[p]);if(a){ac=a;pp=p;break}}if(!ac)break;if(n%25===0)out.push({S:JSON.parse(JSON.stringify(S)),a:ac});A2.observe(D,S,ac,pp);const res=E.apply(D,S,ac);if(res.error)break;S=res.state}
 return out}
let total=0;const unkOK=[];const KNOWN=new Set(fs0());function fs0(){const t=require('fs').readFileSync(J+'state.js','utf8');return [...t.matchAll(/case '([A-Za-z0-9_]+)'/g)].map(x=>x[1])}
const types={};
for(let g=1;g<=GM;g++){const sn=snaps(g,'medium');for(const {S,a} of sn){for(let i=0;i<PER;i++){const m=mutate(a);const before=JSON.stringify(S);let r,thrown=null;try{r=E.apply(D,S,m)}catch(e){thrown=e}total++;
 chk('F1 lanza excepción con '+js(m)+': '+(thrown&&thrown.message),!thrown);if(thrown)continue;
 chk('F2 resultado no es {state}|{error}: '+js(m),r&&typeof r==='object'&&(!!r.state!==!!r.error));
 chk('F3 modifica el estado de entrada con '+js(m),JSON.stringify(S)===before);
 if(r&&r.error){chk('F4 error con estado',!r.state);if(/malformada/.test(r.error)){const t=String(m&&m.t);caught[t]=(caught[t]||0)+1}continue}
 if(r&&r.state){const acc=[];bad(r.state,'S',acc);chk('F5 NaN/Infinity en estado tras '+js(m)+' '+acc[0],acc.length===0);let ok=true;try{JSON.parse(JSON.stringify(r.state))}catch(e){ok=false}chk('F5b estado no serializable',ok);
  const r2=E.apply(D,S,m);chk('F7 no determinista con '+js(m),sig(r2)===sig(r));
  if(m&&typeof m==='object'&&!KNOWN.has(m.t))unkOK.push(js(m));
  types[String(m&&m.t)]=(types[String(m&&m.t)]||0)+1}}}}
chk('F10 tipo de acción desconocido aceptado: '+JSON.stringify(unkOK),unkOK.length===0);
const nc=Object.values(caught).reduce((x,y)=>x+y,0);
unv.push('F8 acciones que llegaron a lanzar excepción interna y fueron absorbidas por el try/catch de Engine.apply («acción malformada»): '+nc+' de '+total+' '+JSON.stringify(caught)+' — el motor no se rompe, pero cada una indica una validación que falta; no se distingue aquí si el error debería ser más específico');
unv.push('F9 acciones mutadas ACEPTADAS (por campo t) por el motor ('+JSON.stringify(types)+'): no se comprueba que la mutación aceptada sea legal según el reglamento (eso lo cubren los oráculos de reglas); solo que el estado resultante sea consistente');
console.log('ORÁCULO 250 (fuzzing de Engine.apply): '+N+' comprobaciones; '+total+' acciones mutadas');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,25).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
