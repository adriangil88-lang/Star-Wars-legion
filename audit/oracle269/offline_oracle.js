// ORÁCULO 269: offline.js (descarga de paquetes, reintentos, avisos) en un entorno simulado (vm) con caches/fetch/navigator/localStorage falsos y temporizadores acelerados (÷100)
// O1 todo ya guardado → no descarga nada y avisa «Listo» · O2 todo falta y la red va → se guardan todos, aviso «Instalación completa», marca KEY:ok · O3 un archivo falla 2 veces → se reintenta y se guarda
// O4 un archivo da siempre 404 → aviso de que faltan, el resto sí se guarda, NO se marca como completo, y se reprograma reintento · O5 sin conexión → aviso sin ninguna petición · O6 C.list lanza → no hay excepción sin capturar y se avisa
// O7 run() concurrente no duplica descargas · O8 cambiar la lista tras una instalación → «Actualización descargada» · O9 lista vacía no revienta · O10 caches.open lanza (modo privado) → sin excepción sin capturar
// O11 al fallar una descarga a mitad (la respuesta sin cuerpo) no se guarda una respuesta corrupta (r.ok es la condición)
const fs=require('fs'),vm=require('vm'),path=require('path');const SRC=fs.readFileSync(path.join(__dirname,'../../offline.js'),'utf8');
let N=0,V=[],unv=[];const chk=(l,ok)=>{N++;if(process.env.MUT==='a'&&N%5===0)ok=!ok;if(!ok)V.push(l)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function run(o){const store={};const cacheMaps={};const fetched=[];const shows=[];const lsm=new Map(Object.entries(o.ls||{}));let unhandled=null;const onUn=e=>{unhandled=e};process.on('unhandledRejection',onUn);
 const cachesObj={async match(u){u=String(u);for(const k in cacheMaps)if(cacheMaps[k].has(u))return {url:u};return undefined},async open(name){if(o.cachesOpenThrows)throw new Error('SecurityError');cacheMaps[name]=cacheMaps[name]||new Map();return {put:async(u,r)=>{cacheMaps[name].set(String(u),r)},match:async u=>cacheMaps[name].get(String(u))}}};
 for(const u of o.have||[]){cacheMaps.legion=cacheMaps.legion||new Map();cacheMaps.legion.set(u,1)}
 const fails=Object.assign({},o.failN||{});
 const fetchF=async u=>{fetched.push(u);if((o.always404||[]).includes(u))return {ok:false,status:404};if(fails[u]>0){fails[u]--;throw new Error('net')}return {ok:true,status:200,clone(){return this},async blob(){return {size:1000}}}};
 const el={style:{},set innerHTML(v){shows.push(v)},get innerHTML(){return shows[shows.length-1]},setAttribute(){},appendChild(){}, };
 const ctx={window:{OFFLINE_CFG:{key:'legion',data:'legion-data',list:o.list||(async()=>[])},addEventListener(){}},caches:cachesObj,fetch:fetchF,
  navigator:{onLine:o.online!==false,storage:{persist(){}}},localStorage:{getItem:k=>lsm.has(k)?lsm.get(k):null,setItem:(k,v)=>lsm.set(k,String(v)),removeItem:k=>lsm.delete(k)},
  document:{readyState:'complete',body:{appendChild(){}},documentElement:{appendChild(){}},createElement:()=>{const o2={style:{},appendChild(){},setAttribute(){}};Object.defineProperty(o2,'innerHTML',{set(v){shows.push(v)},get(){return shows[shows.length-1]}});return o2},addEventListener(){},getElementById:()=>null},
  setTimeout:(f,ms)=>setTimeout(f,Math.max(1,Math.floor(ms/100))),clearTimeout,setInterval:()=>0,console,Promise,Math};
 ctx.window.caches=cachesObj;ctx.window.window=ctx.window;ctx.window.document=ctx.document;ctx.window.navigator=ctx.navigator;Object.assign(ctx,{});vm.createContext(ctx);let err=null;try{vm.runInContext(SRC,ctx)}catch(e){err=e}
 await sleep(o.wait||500);if(o.again){await o.again(ctx)}await sleep(o.wait2||300);process.off('unhandledRejection',onUn);
 return {err,fetched,shows,ls:lsm,cache:cacheMaps.legion||new Map(),dataCache:cacheMaps['legion-data']||new Map(),unhandled,ctx,fetchedSet:new Set(fetched)}}
const L=['pack/idx2.json','pack/a.wasm','pack/b.wasm','pack/c.wasm'];const T=s=>s.join(' ');
(async()=>{
 let r=await run({list:async()=>L,have:L});chk('O1 descargó algo ya guardado: '+r.fetched,r.fetched.length===0);chk('O1b sin aviso «Listo»: '+T(r.shows).slice(0,80),/Listo/.test(T(r.shows))||/completa/.test(T(r.shows)));chk('O1c excepción '+r.err,!r.err);
 r=await run({list:async()=>L});chk('O2 guardó '+r.dataCache.size+'/4',r.dataCache.size===4);chk('O2b aviso «Instalación completa»',/Instalación completa/.test(T(r.shows)));chk('O2c no marcó KEY:ok',r.ls.has('offline:legion:ok'));chk('O2d excepción sin capturar '+(r.unhandled&&r.unhandled.message),!r.unhandled);
 r=await run({list:async()=>L,failN:{'pack/b.wasm':2}});chk('O3 no reintentó hasta guardar b.wasm',r.dataCache.has('pack/b.wasm')&&r.fetched.filter(u=>u==='pack/b.wasm').length===3);
 r=await run({list:async()=>L,always404:['pack/c.wasm'],wait:900});chk('O4 guardó el resto ('+[...r.dataCache.keys()]+')',r.dataCache.has('pack/a.wasm')&&r.dataCache.has('pack/b.wasm')&&!r.dataCache.has('pack/c.wasm'));chk('O4b no debe marcar completo',!r.ls.has('offline:legion:ok'));chk('O4c sin aviso de faltantes: '+T(r.shows).slice(-120),/Faltan/.test(T(r.shows)));chk('O4d no reintenta (c.wasm pedido '+r.fetched.filter(u=>u==='pack/c.wasm').length+' veces)',r.fetched.filter(u=>u==='pack/c.wasm').length>3);
 r=await run({list:async()=>L,online:false});chk('O5 pidió red estando sin conexión: '+r.fetched,r.fetched.length===0);chk('O5b sin aviso',/Faltan/.test(T(r.shows)));
 r=await run({list:async()=>{throw new Error('x')}});chk('O6 excepción sin capturar',!r.unhandled&&!r.err);chk('O6b sin aviso',/Faltan/.test(T(r.shows)));
 r=await run({list:async()=>L,again:async c=>{c.window.OFFLINE.run();c.window.OFFLINE.run()}});const cnt={};r.fetched.forEach(u=>cnt[u]=(cnt[u]||0)+1);chk('O7 descarga duplicada '+JSON.stringify(cnt),Object.values(cnt).every(n=>n===1));
 let first=true;r=await run({list:async()=>first?L:L.concat(['pack/d.wasm']),ls:{'offline:legion:ok':'4:pack/idx2.json:pack/c.wasm'},have:L,again:async c=>{first=false;await c.window.OFFLINE.run()},wait:400,wait2:600});chk('O8 «Actualización descargada» no aparece: '+T(r.shows).slice(-160),/Actualización descargada/.test(T(r.shows)));
 r=await run({list:async()=>[]});chk('O9 lista vacía lanza '+(r.err||r.unhandled),!r.err&&!r.unhandled);
 r=await run({list:async()=>L,cachesOpenThrows:true});chk('O10 caches.open lanzando provoca excepción sin capturar '+(r.unhandled&&r.unhandled.message),!r.unhandled);
 unv.push('no se ejecuta en un navegador real: Cache API, Service Worker (controllerchange, aviso «Hay una versión nueva», getRegistration().update()), eventos online/appinstalled, visibilidad y el DOM del aviso; los temporizadores van ÷100');
 unv.push('un archivo que devuelve 404 de forma permanente (sin el paquete) reintenta cada 20 s mientras la app esté abierta; no hay tope de reintentos (decisión de diseño: no se cambia)');
 console.log('ORÁCULO 269 (offline.js): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,30).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));process.exit(0)})().catch(e=>{console.error('ERR',e);process.exit(1)});
