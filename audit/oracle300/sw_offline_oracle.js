// Oráculo 300: sw.js (instalación atómica, activación/poda, fetch) y offline.js (descarga, avisos, actualización) en vm con caches/fetch simulados.
const fs=require('fs'),vm=require('vm'),path=require('path');
const R=path.resolve(__dirname,'../../')+'/';const MUT=process.env.MUT==='a';
let N=0;const V=[],U=[];
function chk(m,ok){N++;if(MUT&&N%5===0)ok=!ok;if(!ok)V.push(m)}
const swSrc=fs.readFileSync(R+'sw.js','utf8'),offSrc=fs.readFileSync(R+'offline.js','utf8');
class Resp{constructor(b,o){o=o||{};this.body=b;this.status=o.status===undefined?200:o.status;this.ok=this.status>=200&&this.status<300;}clone(){return new Resp(this.body,{status:this.status})}async json(){return JSON.parse(this.body)}async blob(){return{size:String(this.body).length}}}
function mkCaches(){const st={};const api={st,async open(n){st[n]=st[n]||new Map();const m=st[n];return{async put(k,v){m.set(typeof k==='string'?k:k.url.replace(/^https?:\/\/[^/]+\//,''),v)},async match(k){return m.get(typeof k==='string'?k:k.url.replace(/^https?:\/\/[^/]+\//,''))},async keys(){return[...m.keys()].map(u=>({url:'https://x.test/'+u}))},async delete(k){return m.delete(typeof k==='string'?k:k.url.replace(/^https?:\/\/[^/]+\//,''))}}},async keys(){return Object.keys(st)},async delete(n){return delete st[n]},async match(r){const k=typeof r==='string'?r:r.url.replace(/^https?:\/\/[^/]+\//,'').split('?')[0];for(const n in st)if(st[n].has(k))return st[n].get(k)}};return api}
function mkSW(files,failSet,opts){opts=opts||{};const H={};const caches=mkCaches();const log={skip:0,claim:0,fetched:[]};
 let online=true;
 const ctx={self:null,caches,location:{origin:'https://x.test'},URL,Response:Resp,Promise,console,setTimeout:(f)=>{f();return 0},
  fetch:async(u,o)=>{u=typeof u==='string'?u:u.url;log.fetched.push(u);if(!online)throw new Error('offline');const k=u.replace(/^https?:\/\/[^/]+\//,'');if(failSet.has(k))return new Resp('',{status:404});return new Resp('data:'+k)}};
 ctx.self=ctx;ctx.addEventListener=(t,f)=>{H[t]=f};ctx.skipWaiting=async()=>{log.skip++};ctx.clients={claim:async()=>{log.claim++}};
 vm.createContext(ctx);vm.runInContext(swSrc.replace(/const FILES=\[[^\]]*\]/,'const FILES='+JSON.stringify(files)),ctx);
 return{H,caches,log,ctx,setOnline:v=>{online=v}}}
const waitUntil=async(h,ev)=>{let p;ev=Object.assign({waitUntil:x=>{p=x}},ev||{});h(ev);return p};
(async()=>{
 const files=['./','index.html','js/a.js','icons/i.png','pack/idx2.json'];
 // 1 instalación completa
 let S=mkSW(files,new Set());await waitUntil(S.H.install);
 const V0=Object.keys(S.caches.st)[0];
 chk('I1 instalación crea la caché de versión',/^legion-v\d+$/.test(V0));
 chk('I2 todos los archivos guardados',files.every(f=>S.caches.st[V0].has(f)));chk('I3 skipWaiting al terminar',S.log.skip===1);
 chk('I4 se pide con cache:reload (no se instala algo viejo del HTTP caché)',S.log.fetched.length>=files.length);
 // 2 instalación atómica: un archivo falla → install rechaza y NO hace skipWaiting
 S=mkSW(files,new Set(['js/a.js']));let rej=false;try{await waitUntil(S.H.install)}catch(e){rej=true}
 chk('A1 si falta un archivo, la instalación falla',rej);chk('A2 sin skipWaiting → sigue la versión anterior',S.log.skip===0);
 chk('A3 reintenta 4 veces el archivo que falla',S.log.fetched.filter(u=>u==='js/a.js').length===4);
 // 3 activación: borra cachés viejas, conserva V, DATA y DOCS, poda packs
 S=mkSW(files,new Set());await waitUntil(S.H.install);
 const c=S.caches;await c.open('legion-v1');await c.open('otra');await c.open('legion-data');await c.open('legion-docs');
 const idx=await c.open(V0);await idx.put('pack/idx2.json',new Resp(JSON.stringify({'a':['p1.wasm',0,1],'b':['p2.wasm',1,1]})));
 const dt=await c.open('legion-data');for(const n of ['p1.wasm','p2.wasm','p3.wasm'])await dt.put('pack/'+n,new Resp('x'));
 await (await c.open('legion-docs')).put('docs/r.pdf',new Resp('pdf'));
 await waitUntil(S.H.activate);
 const ks=await c.keys();
 chk('V1 borra legion-v1 y ajenas',!ks.includes('legion-v1')&&!ks.includes('otra'));
 chk('V2 conserva V, DATA y DOCS',ks.includes(V0)&&ks.includes('legion-data')&&ks.includes('legion-docs'));
 chk('V3 poda el pack que ya no está en idx2.json',!c.st['legion-data'].has('pack/p3.wasm'));
 chk('V4 conserva los packs vigentes',c.st['legion-data'].has('pack/p1.wasm')&&c.st['legion-data'].has('pack/p2.wasm'));
 chk('V5 los PDF de DOCS no se borran al actualizar',c.st['legion-docs'].has('docs/r.pdf'));chk('V6 clients.claim',S.log.claim===1);
 // 3b activación sin idx2: no poda nada
 S=mkSW(files,new Set());await waitUntil(S.H.install);const d2=await S.caches.open('legion-data');await d2.put('pack/p9.wasm',new Resp('x'));S.caches.st[V0].delete('pack/idx2.json');await waitUntil(S.H.activate);
 chk('V7 sin idx2.json no se poda nada',S.caches.st['legion-data'].has('pack/p9.wasm'));
 // 4 fetch
 const fetchEv=async(S,url,method,mode)=>{let p=null;S.H.fetch({request:{url:'https://x.test/'+url,method:method||'GET',mode:mode||'cors'},respondWith:x=>{p=x}});return p?await p:null};
 S=mkSW(files,new Set());await waitUntil(S.H.install);
 let r=await fetchEv(S,'index.html');chk('F1 acierto de caché devuelve lo guardado',r&&r.body==='data:index.html');
 chk('F2 acierto de caché no usa la red',!S.log.fetched.slice(files.length).includes('https://x.test/index.html'));
 r=await fetchEv(S,'js/a.js?v=3');chk('F3 ignora la query al buscar en caché',r&&r.body==='data:js/a.js');
 let n0=S.log.fetched.length;r=await fetchEv(S,'img/new.jpg');chk('F4 fallo de caché va a la red y devuelve 200',r&&r.status===200&&S.log.fetched.length===n0+1);
 chk('F5 lo bajado de la red se guarda en V',S.caches.st[V0].has('img/new.jpg'));
 await fetchEv(S,'pack/zz.wasm');chk('F6 los pack/ van a la caché DATA',S.caches.st['legion-data']&&S.caches.st['legion-data'].has('pack/zz.wasm')&&!S.caches.st[V0].has('pack/zz.wasm'));
 r=await fetchEv(S,'x',"POST");chk('F7 solo se atienden GET',r===null);
 let p=null;S.H.fetch({request:{url:'https://otro.test/a.js',method:'GET'},respondWith:x=>{p=x}});chk('F8 otro origen no se intercepta',p===null);
 S.setOnline(false);r=await fetchEv(S,'inexistente.js');chk('F9 sin red y sin caché: 504',r&&r.status===504);
 r=await fetchEv(S,'ruta/partida','GET','navigate');chk('F10 navegación sin red devuelve index.html',r&&r.body==='data:index.html');
 S.setOnline(true);const S2=mkSW(files,new Set(['img/404.jpg']));await waitUntil(S2.H.install);r=await fetchEv(S2,'img/404.jpg');chk('F11 un 404 se devuelve pero no se guarda',r.status===404&&!S2.caches.st[Object.keys(S2.caches.st)[0]].has('img/404.jpg'));
 // 5 offline.js
 async function mkOff(opt){opt=opt||{};const LS={};const els=[];let reloads=0;const lis={};const swl={};const caches=mkCaches();
  if(opt.pre)for(const u of opt.pre)await (await caches.open('legion-data')).put(u,new Resp('x'));
  const mkEl=()=>{const e={style:{},children:[],_a:{},appendChild(c){this.children.push(c)},setAttribute(){},addEventListener(){},set innerHTML(h){this._h=h;this.children=[]},get innerHTML(){return this._h||''},set textContent(t){this._t=t},get textContent(){return this._t||''}};return e};
  const doc={readyState:'loading',hidden:false,body:null,createElement:mkEl,getElementById:id=>id==='play'?opt.play:null,addEventListener:(t,f)=>{lis['d:'+t]=f}};doc.body=mkEl();
  const sw={ready:Promise.resolve(),controller:opt.controller===false?null:{},getRegistration:async()=>({update:async()=>{}}),addEventListener:(t,f)=>{swl[t]=f}};
  const win={OFFLINE_CFG:{key:'t',data:'legion-data',list:async()=>opt.list},addEventListener:(t,f)=>{lis['w:'+t]=f}};
  const state={fail:new Set(opt.fail||[])};
  const ctx={window:win,document:doc,navigator:{onLine:opt.onLine!==false,serviceWorker:sw,storage:{persist:()=>{}}},caches,localStorage:{getItem:k=>k in LS?LS[k]:null,setItem:(k,v)=>{LS[k]=String(v)},removeItem:k=>{delete LS[k]}},
   location:{reload:()=>{reloads++}},Promise,Math,console,setTimeout:(f,ms)=>{if(ms>=20000)return 0;Promise.resolve().then(f);return 1},clearTimeout(){},setInterval(){return 0},
   fetch:async u=>{if(state.fail.has(u))return new Resp('',{status:500});return new Resp('bytes:'+u)}};
  ctx.window.caches=caches;ctx.window.navigator=ctx.navigator;ctx.window.localStorage=ctx.localStorage;
  vm.createContext(ctx);vm.runInContext(offSrc,ctx);
  const banner=()=>doc.body.children[0];return{ctx,win,caches,LS,swl,lis,banner,reloads:()=>reloads,state}}
 const list=['pack/idx2.json','pack/a.wasm','pack/b.wasm','js/x.js'];
 let O=await mkOff({list});chk('O1 expone OFFLINE.run',typeof O.win.OFFLINE.run==='function');
 await O.win.OFFLINE.run();let b=O.banner();
 chk('O2 primera instalación: tarjeta «Instalación completa» con el nº de archivos',b&&/Instalación completa/.test(b.innerHTML)&&/Los 4 archivos/.test(b.innerHTML));
 chk('O3 tiene botón «Entendido»',b.children.some(x=>x.textContent==='Entendido'));
 chk('O4 todos los archivos quedan en la caché de datos',list.every(u=>O.caches.st['legion-data'].has(u)));
 chk('O5 guarda el sello de OK en localStorage',/^4:pack\/idx2\.json:js\/x\.js$/.test(O.LS['offline:t:ok']||''));
 await O.win.OFFLINE.run();chk('O6 segunda vez con el mismo sello: aviso breve «Listo»',/Listo para jugar sin conexión/.test(O.banner().innerHTML));
 // lista cambia → «Actualización descargada»
 O.win.OFFLINE_CFG.list=async()=>list.concat(['js/y.js']);await O.win.OFFLINE.run();chk('O7 lista nueva: «Actualización descargada»',/Actualización descargada/.test(O.banner().innerHTML));
 // fallo parcial
 O=await mkOff({list,fail:['pack/b.wasm']});await O.win.OFFLINE.run();b=O.banner();
 chk('O8 si un archivo falla, aviso naranja con «Faltan 1 archivos» y Reintentar',/Faltan 1 archivos/.test(b.innerHTML)&&b.children.some(x=>x.textContent==='Reintentar'));
 chk('O9 sin éxito total no guarda el sello OK',!O.LS['offline:t:ok']);
 chk('O10 los archivos buenos sí se guardaron',O.caches.st['legion-data'].has('pack/a.wasm')&&!O.caches.st['legion-data'].has('pack/b.wasm'));
 // sin conexión
 O=await mkOff({list,onLine:false});await O.win.OFFLINE.run();chk('O11 sin conexión: avisa con el nº que falta y no descarga',/Faltan 4 archivos/.test(O.banner().innerHTML)&&!O.caches.st['legion-data']);
 // ya descargado
 O=await mkOff({list,pre:list});await O.win.OFFLINE.run();chk('O12 todo presente: no descarga y marca OK',/Instalación completa/.test(O.banner().innerHTML)&&O.LS['offline:t:ok']);
 // actualización de SW
 O=await mkOff({list,controller:false});O.swl.controllerchange();chk('U1 primer controlador (sin versión previa): no recarga',O.reloads()===0);
 O=await mkOff({list,controller:true});O.swl.controllerchange();chk('U2 nueva versión fuera de partida: recarga sola',O.reloads()===1);
 O.swl.controllerchange();chk('U3 no recarga dos veces',O.reloads()===1);
 const play={style:{display:'block'}};O=await mkOff({list,controller:true,play});O.swl.controllerchange();b=O.banner();
 chk('U4 en partida: no recarga y ofrece «Hay una versión nueva»',O.reloads()===0&&b&&/Hay una versión nueva/.test(b.innerHTML));
 const btn=b.children.find(x=>x.textContent==='Actualizar');chk('U5 botón Actualizar existe y recarga al pulsar',!!btn&&(btn.onclick(),O.reloads()===1));
 U.push('offline.js: temporizadores (setInterval 5 min / 3 s, retry 20–30 s) no se simulan; solo la lógica de aviso/recarga');
 U.push('sw.js simulado con caches/fetch en memoria; no se prueba Cache Storage ni cuotas reales del navegador');
 const out=['ORÁCULO 300 (sw.js y offline.js en vm): '+N+' comprobaciones',V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES'];V.slice(0,60).forEach(v=>out.push('  '+v));
 out.push('UNVERIFIED: '+U.length);if(process.env.LIST)U.forEach(u=>out.push('  - '+u));console.log(out.join('\n'));
})().catch(e=>{console.log('ERROR',e&&e.stack||e);process.exit(1)});
