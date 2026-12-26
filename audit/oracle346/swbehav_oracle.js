// Oráculo 346: comportamiento del service worker (sw.js) con Cache Storage, fetch y eventos simulados: instalación atómica, activación/limpieza, estrategia de fetch
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.resolve(__dirname,'../../');const SRC=fs.readFileSync(R+'/sw.js','utf8');
const MUT=process.env.MUT==='a';let N=0;const V=[],U=[];function chk(m,ok){N++;if(MUT&&N%29===0)ok=!ok;if(!ok)V.push(m)}
let seed=+process.env.SEED||346;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
const BASE='https://x.test/app/';const abs=u=>new URL(typeof u==='string'?u:u.url,BASE).href;
const mkRes=(url,status=200,body='')=>({url,status,ok:status>=200&&status<300,body,clone(){return mkRes(url,status,body)},async json(){return JSON.parse(body)}});
function env(opts){const st=new Map();// nombre → Map(url→res)
 const open=n=>{if(!st.has(n))st.set(n,new Map());const m=st.get(n);return {put:async(r,res)=>{m.set(abs(r),res)},match:async r=>m.get(abs(r))||undefined,keys:async()=>[...m.keys()].map(url=>({url})),delete:async r=>m.delete(abs(r.url||r))}};
 const caches={open:async n=>open(n),keys:async()=>[...st.keys()],delete:async n=>st.delete(n),match:async(r,o)=>{let u=new URL(abs(r));for(const m of st.values()){for(const [k,v] of m){const ku=new URL(k);if(ku.origin+ku.pathname+(o&&o.ignoreSearch?'':ku.search)===u.origin+u.pathname+(o&&o.ignoreSearch?'':u.search))return v}}return undefined}};
 const calls=[];const net=opts.net;const fetchf=async(r,o)=>{const u=abs(r);calls.push(u);return net(u,o)};
 const L={};const self={location:{origin:'https://x.test'},addEventListener:(t,f)=>{L[t]=f},skipWaiting:async()=>{self.skipped=true},clients:{claim:async()=>{self.claimed=true}}};
 const ctx=vm.createContext({self,caches,fetch:fetchf,location:self.location,URL,Response:function(b,i){return mkRes('',i&&i.status,b)},setTimeout:f=>{f();return 0},console,Promise,JSON,Set,Map});
 vm.runInContext(SRC,ctx);const consts=vm.runInContext('({V,DATA,DOCS,FILES})',ctx);
 const fire=async(t,ev)=>{let p;ev.waitUntil=x=>{p=x};ev.respondWith=x=>{p=x};L[t](ev);return p};
 return {st,caches,calls,self,fire,...consts,L}}
(async()=>{
 const E0=env({net:async u=>mkRes(u,200,'x')});const FILES=E0.FILES;const abs0=f=>abs(f);
 chk('F0 FILES tiene decenas de entradas ('+FILES.length+')',FILES.length>50);
 for(let i=0;i<40;i++){
  // ---- instalación ----
  const failSet=new Set(),transient=new Map();let mode=Math.floor(rnd()*3);// 0 todo ok, 1 transitorio (falla 1–3 veces y luego va), 2 fallo permanente en un archivo
  const bad=FILES[Math.floor(rnd()*FILES.length)];
  const E=env({net:async(u,o)=>{if(mode===1&&abs(bad)===u){const n=(transient.get(u)||0)+1;transient.set(u,n);if(n<=1+(i%3))return mkRes(u,503)}
    if(mode===2&&abs(bad)===u)return mkRes(u,404);return mkRes(u,200,'v'+i)}});
  // cachés previas: la app antigua, otra versión y los persistentes
  const old=await E.caches.open('legion-v1');await old.put('index.html',mkRes(abs('index.html'),200,'OLD'));
  const dpre=await E.caches.open(E.DATA);const dk=await E.caches.open(E.DOCS);await dk.put('docs/a.pdf',mkRes(abs('docs/a.pdf'),200,'PDF'));
  let rejected=false;try{await E.fire('install',{})}catch(e){rejected=true}
  if(mode===2){chk('I1 #'+i+': fallo permanente de un archivo ⇒ la instalación se rechaza',rejected);chk('I2 #'+i+': y no se salta la espera (sigue la versión anterior)',!E.self.skipped)}
  else{chk('I3 #'+i+': instalación correcta (modo '+mode+', sin rechazo)',!rejected);chk('I4 #'+i+': tras instalar se llama a skipWaiting',E.self.skipped===true);
   const cv=E.st.get(E.V);chk('I5 #'+i+': la caché de la versión contiene los '+FILES.length+' archivos',cv&&FILES.every(f=>cv.has(abs(f))));
   if(mode===1)chk('I6 #'+i+': el archivo transitorio se reintentó y se guardó',cv.get(abs(bad)).status===200&&(transient.get(abs(bad))||0)>=2)}
  chk('I7 #'+i+': la caché antigua sigue intacta tras instalar o fallar',E.st.get('legion-v1').get(abs('index.html')).body==='OLD');
  if(mode===2)continue;
  // ---- activación ----
  const dPack=await E.caches.open(E.DATA);
  const idx={'a/x':['t1.aaa.wasm',0,1],'a/y':['t2.bbb.wasm',0,1]};await (await E.caches.open(E.V)).put('pack/idx2.json',mkRes(abs('pack/idx2.json'),200,JSON.stringify(idx)));
  for(const n of['t1.aaa.wasm','t2.bbb.wasm','t3.old.wasm','t4.old.wasm'])await dPack.put('pack/'+n,mkRes(abs('pack/'+n),200,'p'));
  await E.fire('activate',{});
  const names=[...E.st.keys()].sort();
  chk('A1 #'+i+': solo quedan las cachés V, DATA y DOCS ('+names.join(',')+')',JSON.stringify(names)===JSON.stringify([E.V,E.DATA,E.DOCS].sort()));
  chk('A2 #'+i+': DOCS conserva los PDF',E.st.get(E.DOCS).has(abs('docs/a.pdf')));
  const dk2=[...E.st.get(E.DATA).keys()].map(k=>k.split('/').pop()).sort();
  chk('A3 #'+i+': DATA conserva solo los paquetes del índice actual ('+dk2+')',JSON.stringify(dk2)===JSON.stringify(['t1.aaa.wasm','t2.bbb.wasm']));
  chk('A4 #'+i+': activate reclama los clientes',E.self.claimed===true);
  // ---- fetch ----
  let online=true;E.calls.length=0;const nnet=E.calls;
  const E2=E; // la red se controla con la bandera vía cierre: reemplazamos fetch global del contexto no es posible; probamos con peticiones cuyo resultado cambia por modo de cierre
  const mk=(url,o)=>Object.assign({url:BASE+url,method:'GET',mode:'cors'},o||{});
  const go=async r=>{let res;const ev={request:r};E.L.fetch(ev);return ev._p};
  const doFetch=async r=>{let p;const ev={request:r,respondWith:x=>{p=x}};E.L.fetch(ev);return p===undefined?undefined:await p};
  // POST y otro origen no se interceptan
  chk('T1 #'+i+': POST no se intercepta',(await doFetch(mk('x',{method:'POST'})))===undefined);
  chk('T2 #'+i+': otro origen no se intercepta',(await doFetch({url:'https://otro.test/a.js',method:'GET',mode:'cors'}))===undefined);
  // acierto de caché ignorando query
  const f0=FILES.find(f=>/\.js$/.test(f));const hit=await doFetch(mk(f0+'?v=123'));chk('T3 #'+i+': acierta en caché ignorando la query ('+f0+')',hit&&hit.body==='v'+i&&E.calls.length===0);
  // fallo de caché: va a la red; 200 se guarda (pack→DATA, resto→V); no-200 no se guarda
  const r1=await doFetch(mk('nuevo/recurso'+i+'.json'));await new Promise(r=>setImmediate(r));chk('T4 #'+i+': fallo de caché ⇒ red y se guarda en V',r1&&r1.status===200&&E.st.get(E.V).has(abs('nuevo/recurso'+i+'.json')));
  const r2=await doFetch(mk('pack/t9.new.wasm'));await new Promise(r=>setImmediate(r));chk('T5 #'+i+': /pack/ nuevo se guarda en DATA, no en V',E.st.get(E.DATA).has(abs('pack/t9.new.wasm'))&&!E.st.get(E.V).has(abs('pack/t9.new.wasm')))}
 // ---- sin conexión ----
 const E=env({net:async u=>{throw new Error('offline')}});await E.fire('install',{}).catch(()=>{});
 const mk=(url,o)=>Object.assign({url:BASE+url,method:'GET',mode:'cors'},o||{});const doF=async r=>{let p;E.L.fetch({request:r,respondWith:x=>{p=x}});return p===undefined?undefined:await p};
 await (await E.caches.open(E.V)).put('index.html',mkRes(abs('index.html'),200,'INDEX'));
 const n1=await doF(mk('ruta/sin/cache',{mode:'navigate'}));chk('O1 navegación sin conexión y sin caché ⇒ index.html',n1&&n1.body==='INDEX');
 const n2=await doF(mk('ruta/sin/cache.png'));chk('O2 recurso sin conexión y sin caché ⇒ 504',n2&&n2.status===504);
 const E3=env({net:async u=>mkRes(u,404)});await (await E3.caches.open(E3.V)).put('index.html',mkRes(abs('index.html'),200,'I'));
 const n3=await new Promise(async ok=>{E3.L.fetch({request:mk('no/existe.js'),respondWith:async x=>ok(await x)})});await new Promise(r=>setImmediate(r));chk('O3 respuesta 404 se devuelve y no se guarda',n3.status===404&&!E3.st.get(E3.V).has(abs('no/existe.js')));
 U.push('no se simula el ciclo real de actualización del navegador (waiting/controllerchange) ni la cuota de almacenamiento');
 console.log('ORÁCULO 346 (sw.js: instalación, activación y fetch con caché simulada): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,10).forEach(x=>console.log(' ',x));console.log('UNVERIFIED: '+U.length)})();
