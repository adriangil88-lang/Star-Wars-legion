// Oráculo 78 (independiente): rendimiento y escalabilidad (iPhone 14 Pro / tablet), no reglas.
//  P1 latencia de la IA: p99 de AI.choose y máximo por nivel (easy/medium/hard) bajo presupuesto (en Node; el móvil es ~3-5x más lento)
//  P2 latencia de E.apply: p99 y máximo
//  P3 tamaño del estado serializado (guardado/red): máximo < 1,5 MB y crecimiento acotado entre la ronda 2 y el final
//  P4 las partidas terminan (S.over) dentro de un número razonable de acciones (sin bucles de acciones vacías)
//  P5 sin fugas: ningún array del estado supera 4000 elementos y ninguna cadena 200 kB
//  P6 newGame con ejércitos grandes (>=1000 pts por lado) bajo presupuesto
//  P7 memoria: el heap tras las partidas no crece sin límite (partida 1 vs última, con GC si está disponible)
const fs=require('fs'),path=require('path');const J=path.join(__dirname,'../../js/');
const D=JSON.parse(fs.readFileSync(J+'../data/data.json'));const E=require(J+'state.js'),AI=require(J+'ai.js'),B=require(J+'builder.js');
const A2=require(J+'ai2.js');try{A2.importBrain(JSON.parse(fs.readFileSync(J+'../data/ai_brain.json','utf8')))}catch(e){}
const GAMES=+process.env.GAMES||9,MAXSTEP=+process.env.MAXSTEP||1500,K=+process.env.SLOW||1; // K multiplica los presupuestos (máquinas lentas)
const BUD={choose:{p99:350*K,max:2500*K,hardP99:3500*K,hardMax:14000*K},apply:{p99:120*K,max:1200*K},newGame:2500*K,size:1.5e6,arr:4000,str:2e5,steps:1500};
const V={},SEEN={};const viol=(id,msg)=>{(V[id]=V[id]||{n:0,ej:[]}).n++;const k=id+'|'+msg.replace(/\d+/g,'#').slice(0,50);if((SEEN[k]=(SEEN[k]||0)+1)>3)return;V[id].ej.push(msg.slice(0,230))};
const FACS=['Empire','Rebel','Republic','Separatist'];
const army=(f,r,pts)=>{const a=B.gen(D,f,'standard',0,r);const units=a.units.map(e=>({id:e.id,upgrades:(e.upgrades||[]).slice()}));return {faction:f,traitRec:null,bf:null,units,hand:AI.buildHand(D,f,r,units.map(e=>e.id)),pcards:[],assets:[]}};
const pct=(a,p)=>{if(!a.length)return 0;const s=a.slice().sort((x,y)=>x-y);return s[Math.min(s.length-1,Math.floor(s.length*p))]};
const T={easy:{c:[],a:[]},medium:{c:[],a:[]},hard:{c:[],a:[]}};const sizes=[],ng=[];let steps=[],maxArr=0,maxStr=0,over=0,heap=[];
function scan(o,p,d){if(d>30)return;if(typeof o==='string'){if(o.length>maxStr){maxStr=o.length;if(o.length>BUD.str)viol('P5','cadena de '+o.length+' en '+p)}return}if(Array.isArray(o)){if(o.length>maxArr){maxArr=o.length;}if(o.length>BUD.arr)viol('P5','array de '+o.length+' en '+p);for(let i=0;i<Math.min(o.length,50);i++)scan(o[i],p+'[]',d+1);return}if(o&&typeof o==='object')for(const k in o)scan(o[k],p+'.'+k,d+1)}
const t0=Date.now();
for(let g=0;g<GAMES;g++){const seed=300+g,lvN=['easy','medium','hard'][g%3];const r=AI.mk(seed*7919);const f1=FACS[g%4],f2=FACS[(g+1+(g>>2))%4===g%4?(g+2)%4:(g+1+(g>>2))%4];
 const sp=[army(f1,r),army(f2,r)];let t=Date.now();let S=E.newGame(D,sp,seed*1000+3,{mission:true,secondary:true});A2.startGame();const dt=Date.now()-t;ng.push(dt);if(dt>BUD.newGame)viol('P6','newGame '+dt+' ms');
 const rr=[AI.mk(seed+1),AI.mk(seed+2)];let n=0,sz2=null,szEnd=0;
 while(S.phase!=='over'&&!S.over&&n<MAXSTEP){let a=null,pl=0;for(const p of [S.turn===null?0:S.turn,1-(S.turn===null?0:S.turn)]){const c0=process.hrtime.bigint();try{a=AI.choose(D,S,p,lvN,rr[p])}catch(e){viol('P4','AI.choose lanzó '+e.message.slice(0,60));S.over=true;break}T[lvN].c.push(Number(process.hrtime.bigint()-c0)/1e6);if(a){pl=p;break}}
  if(!a)break;const a0=process.hrtime.bigint();const res=E.apply(D,S,a);T[lvN].a.push(Number(process.hrtime.bigint()-a0)/1e6);if(res.error){viol('P4','acción rechazada '+a.t+': '+res.error);break}S=res.state;n++;
  if(n%25===0){const sz=JSON.stringify(S).length;sizes.push(sz);if(sz>BUD.size)viol('P3','estado de '+sz+' bytes en el paso '+n);if(S.round>=2&&sz2===null)sz2=sz;szEnd=sz;if(n%100===0)scan(S,'S',0)}}
 steps.push(n);if(S.over||S.phase==='over')over++;else viol('P4','partida '+seed+' ('+lvN+') sin terminar tras '+n+' acciones (ronda '+S.round+')');
 if(sz2&&szEnd>sz2*3.5&&szEnd>400000)viol('P3','partida '+seed+': el estado crece de '+sz2+' a '+szEnd+' bytes (ronda 2 → final)');
 if(g===1||g===GAMES-1){if(global.gc)global.gc();heap.push(process.memoryUsage().heapUsed)}}
// P6 ejércitos grandes
try{const r=AI.mk(5);const big=f=>{const a=B.gen(D,f,'standard',0,r);const us=a.units.map(e=>({id:e.id,upgrades:(e.upgrades||[]).slice()}));const extra=D.units.filter(u=>!u.dup_of&&/^(Corps|Special Forces)$/.test(u.rank)&&u.faction.toLowerCase()===f.toLowerCase()).slice(0,14).map(u=>({id:u.id,upgrades:[]}));return {faction:f,traitRec:null,bf:null,units:us.concat(extra),hand:AI.buildHand(D,f,r,us.map(e=>e.id)),pcards:[],assets:[]}};
 const t=Date.now();const S=E.newGame(D,[big('Rebel'),big('Empire')],77,{mission:true,secondary:true});const dt=Date.now()-t;ng.push(dt);if(dt>BUD.newGame)viol('P6','newGame con ejércitos grandes '+dt+' ms');
 let n=0;const ts=[];let S2=S;while(!S2.over&&n<60){const c0=Date.now();const a=AI.choose(D,S2,S2.turn===null?0:S2.turn,'hard',AI.mk(n));ts.push(Date.now()-c0);if(!a)break;const res=E.apply(D,S2,a);if(res.error)break;S2=res.state;n++}
 if(Math.max(0,...ts)>BUD.choose.max)viol('P1','ejércitos grandes: AI.choose tardó '+Math.max(...ts)+' ms')}catch(e){viol('P6','ejércitos grandes: '+e.message.slice(0,90))}
console.log('ORÁCULO 78 (rendimiento): '+GAMES+' partidas, '+over+' terminadas, '+Math.round((Date.now()-t0)/1000)+' s; acciones/partida '+Math.round(steps.reduce((a,b)=>a+b,0)/steps.length)+'; newGame '+Math.round(pct(ng,.5))+'/'+Math.max(...ng)+' ms; estado máx '+Math.max(...sizes)+' B; array máx '+maxArr+'; cadena máx '+maxStr);
for(const lv of ['easy','medium','hard']){const c=T[lv].c,a=T[lv].a;if(!c.length)continue;const p99=pct(c,.99),mx=Math.max(...c),ap99=pct(a,.99),amx=Math.max(...a);
 console.log('  '+lv+': choose p50 '+pct(c,.5).toFixed(1)+' p99 '+p99.toFixed(0)+' máx '+mx.toFixed(0)+' ms | apply p99 '+ap99.toFixed(0)+' máx '+amx.toFixed(0)+' ms ('+c.length+' decisiones)');
 const bp=lv!=='easy'?BUD.choose.hardP99:BUD.choose.p99,bm=lv!=='easy'?BUD.choose.hardMax:BUD.choose.max;if(p99>bp)viol('P1',lv+': p99 de AI.choose '+p99.toFixed(0)+' ms > '+bp);if(mx>bm)viol('P1',lv+': máximo de AI.choose '+mx.toFixed(0)+' ms > '+bm);
 if(ap99>BUD.apply.p99)viol('P2',lv+': p99 de apply '+ap99.toFixed(0)+' ms > '+BUD.apply.p99);if(amx>BUD.apply.max)viol('P2',lv+': máximo de apply '+amx.toFixed(0)+' ms > '+BUD.apply.max)}
if(heap.length===2&&global.gc&&heap[1]>heap[0]*2.5&&heap[1]-heap[0]>120e6)viol('P7','heap '+Math.round(heap[0]/1e6)+' MB → '+Math.round(heap[1]/1e6)+' MB');
const ks=Object.keys(V);if(!ks.length)console.log('SIN VIOLACIONES');else for(const k of ks.sort()){console.log('VIOLACIONES '+k+' '+V[k].n);V[k].ej.forEach(e=>console.log('   '+e))}
console.log('UNVERIFIED: 4');if(process.env.LIST){console.log('  - LÍMITE CONOCIDO: las IA «media» y «difícil» (usan ai2.js, con simulación) tardan hasta ~4-8 s por decisión en Node (p99 ~1,8-2,2 s) en acciones de ataque/movimiento con muchos candidatos (perfil: geometría de bases, línea de visión, Pánico, simulación con apply); en el iPhone sería varias veces más. Los presupuestos de los niveles media y difícil (p99 '+BUD.choose.hardP99+' ms, máx '+BUD.choose.hardMax+' ms) son un tope de regresión, no un objetivo');console.log('  - los tiempos se miden en Node en esta máquina; el iPhone 14 Pro es entre 3 y 5 veces más lento (presupuestos con ese margen) y no hay medición real en dispositivo');console.log('  - no se mide el coste de dibujo 3D/WebGL ni la carga de modelos (fuera del motor)');console.log('  - P7 solo se evalúa si se ejecuta con --expose-gc');}
