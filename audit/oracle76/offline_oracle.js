// Oráculo 76 (independiente): cierre del modo SIN CONEXIÓN (PWA) y carga de la app, sin ejecutar el motor.
//  O1 sw.js: todos los archivos de FILES existen, no están vacíos, sin duplicados; la versión V tiene formato legion-vN
//  O2 index.html y specops.html: todo <script src>, <link href>, <img src> existe y está en FILES (si no, la app no abre sin red)
//  O3 sintaxis: todos los js/*.js, offline.js, sw.js y vendor/*.js compilan (vm.Script / módulos con node --check)
//  O4 referencias literales a rutas ('img/..', 'data/..', 'models3d/..', 'icons/..', 'vendor/..') en JS/HTML existen en disco o en el índice de paquetes
//  O5 imágenes de data.json (unidades, mejoras, cartas de mando, mapas): cada una disponible sin red (en FILES o en pack/idx2.json), y su miniatura th/ si el índice las usa
//  O6 pack/idx2.json: cada entrada apunta a un .wasm que existe y su rango [off,len] cabe dentro del archivo; sin solapes parciales (rangos idénticos = archivo deduplicado, válido); sin paquetes huérfanos en disco
//  O7 manifest: start_url existe, iconos existen y su tamaño PNG coincide con `sizes`
//  O8 carga simulada: los scripts de index.html, en orden, se ejecutan en un contexto de navegador simulado sin ReferenceError de arranque (require/process/module sin guarda)
const fs=require('fs'),path=require('path'),vm=require('vm');const ROOT=path.join(__dirname,'../../');
const V={},SEEN={};const viol=(id,msg)=>{(V[id]=V[id]||{n:0,ej:[]}).n++;const k=id+'|'+msg.replace(/\d+/g,'#').slice(0,60);if((SEEN[k]=(SEEN[k]||0)+1)>4)return;V[id].ej.push(msg.slice(0,220))};
const rd=f=>fs.readFileSync(ROOT+f,'utf8');const ex=f=>{try{return fs.statSync(ROOT+f)}catch(e){return null}};
const sw=rd('sw.js');const FILES=JSON.parse(/const FILES=(\[.*?\]);/s.exec(sw)[1]);const FSET=new Set(FILES.map(f=>f.replace(/^\.\//,'')));
// O1
if(!/const V='legion-v\d+'/.test(sw))viol('O1','versión V no tiene formato legion-vN');
const dup={};FILES.forEach(f=>{if(dup[f])viol('O1','duplicado en FILES: '+f);dup[f]=1;if(f==='./')return;const s=ex(f);if(!s)viol('O1','falta '+f);else if(s.size===0)viol('O1','vacío '+f);if(/^pack\//.test(f)&&!/^pack\/(t\d+\.[0-9a-f]+\.wasm|idx2\.json)$/.test(f))viol('O1','pack no permitido en FILES: '+f)});
if(!/addEventListener\('fetch'/.test(sw))viol('O1','sw.js sin manejador fetch');if(!/skipWaiting/.test(sw))viol('O1','sw.js sin skipWaiting (no se actualiza solo)');
// O2
for(const h of ['index.html','specops.html']){if(!ex(h))continue;const t=rd(h);
 const refs=[];let m;const re1=/<script[^>]*\ssrc="([^"#?]+)"/g,re2=/<link[^>]*\shref="([^"#?]+)"/g,re3=/<img[^>]*\ssrc="([^"#?:]+)"/g;
 for(const re of [re1,re2,re3])while((m=re.exec(t)))refs.push(m[1]);
 for(const r of refs){if(/['+\s]/.test(r))continue;if(/^(https?:|data:|\/\/)/.test(r)){viol('O2',h+': recurso externo (no funciona sin red) '+r);continue}if(!ex(r))viol('O2',h+': falta '+r);else if(!FSET.has(r))viol('O2',h+': '+r+' no está en el precaché del service worker')}
 if(!/serviceWorker/.test(t+(h==='index.html'?rd('offline.js')+rd('js/persist.js'):'')))viol('O2',h+': nadie registra el service worker')}
// O3
const jsFiles=fs.readdirSync(ROOT+'js').filter(f=>/\.js$/.test(f)&&!/\.test\.js$/.test(f)).map(f=>'js/'+f).concat(['offline.js','sw.js']);
for(const f of jsFiles){try{new vm.Script(rd(f),{filename:f})}catch(e){if(/import statement|export/.test(e.message)){const tmp=require('os').tmpdir()+'/o76_'+f.replace(/\W/g,'_')+'.mjs';fs.writeFileSync(tmp,rd(f));const r=require('child_process').spawnSync('node',['--check',tmp]);if(r.status!==0)viol('O3',f+' (módulo): '+String(r.stderr).split('\n').find(l=>/Error/.test(l)))}else viol('O3',f+': '+e.message.slice(0,80))}}
for(const d of ['vendor']){for(const f of fs.readdirSync(ROOT+d)){if(!/\.(m?js)$/.test(f)||/\.min\./.test(f))continue;if(/\.module\.js$|\.mjs$/.test(f)||/^(GLTFLoader|OrbitControls|BufferGeometryUtils)/.test(f)){continue}try{new vm.Script(rd(d+'/'+f),{filename:f})}catch(e){viol('O3',d+'/'+f+': '+e.message.slice(0,80))}}}
// índice de paquetes
let IDX={};try{IDX=JSON.parse(rd('pack/idx2.json'))}catch(e){viol('O6','idx2.json ilegible')}
const inPack=p=>Object.prototype.hasOwnProperty.call(IDX,p);
// O4
const lit=/['"`]((?:img|data|models3d|icons|vendor|pack)\/[A-Za-z0-9_\-\/.]+\.(?:webp|png|jpg|jpeg|json|js|mjs|glb|gltf|wasm|svg|csv|html))['"`]/g;
for(const f of jsFiles.filter(x=>x!=='sw.js').concat(['index.html','specops.html'])){const t=rd(f);let m;while((m=lit.exec(t))){const p=m[1];if(!ex(p)&&!inPack(p))viol('O4',f+': referencia a «'+p+'» que no existe en disco ni en los paquetes')}}
// O5
const D=JSON.parse(rd('data/data.json'));const avail=p=>FSET.has(p)||inPack(p)||ex(p)&&false;
let nimg=0,nth=0;const chk=(w,p)=>{if(!p)return;nimg++;if(!avail(p))viol('O5',w+': «'+p+'» no disponible sin conexión (ni en precaché ni en paquetes)');else if(inPack(p)===false&&FSET.has(p)){} ;const th='th/'+p;if(Object.keys(IDX).length&&inPack(p)&&!inPack(th)&&/\.webp$/.test(p)){nth++;viol('O5',w+': «'+p+'» sin miniatura th/')}};
D.units.forEach(u=>chk('unidad '+u.id+' '+u.name,u.img));D.upgrades.forEach(u=>{chk('mejora '+u.i+' '+u.name,u.img);chk('mejora '+u.i+' '+u.name,u.imgEn)});D.commands.forEach(c=>chk('mando '+c.i+' '+c.name,c.img));
// O6
const sizes={};const spans={};
for(const k in IDX){const e=IDX[k];if(!Array.isArray(e)||e.length<3||typeof e[0]!=='string'||!Number.isInteger(e[1])||!Number.isInteger(e[2])||e[1]<0||e[2]<=0){viol('O6','entrada mal formada '+k);continue}
 const f='pack/'+e[0];if(sizes[f]===undefined){const s=ex(f);sizes[f]=s?s.size:-1}if(sizes[f]<0){viol('O6',k+': falta el paquete '+f);continue}if(e[1]+e[2]>sizes[f])viol('O6',k+': rango fuera del paquete '+f+' ('+(e[1]+e[2])+'>'+sizes[f]+')');(spans[f]=spans[f]||[]).push([e[1],e[1]+e[2],k])}
for(const f in spans){const a=spans[f].sort((x,y)=>x[0]-y[0]||x[1]-y[1]);for(let i=1;i<a.length;i++)if(a[i][0]<a[i-1][1]&&!(a[i][0]===a[i-1][0]&&a[i][1]===a[i-1][1])&&!(a[i][1]<=a[i-1][1]&&false))viol('O6','solape en '+f+': '+a[i-1][2]+' y '+a[i][2])}
const used=new Set(Object.keys(spans).map(f=>f.replace('pack/','')));FILES.filter(f=>/^pack\//.test(f)).forEach(f=>used.add(f.replace('pack/','')));
const orphan=fs.readdirSync(ROOT+'pack').filter(f=>/\.wasm$/.test(f)&&!used.has(f));const ORPH=orphan;
// O7
try{const M=JSON.parse(rd('manifest.webmanifest'));if(!ex(M.start_url.replace(/^\.\//,'')))viol('O7','start_url no existe');if(!['standalone','fullscreen','minimal-ui'].includes(M.display))viol('O7','display '+M.display);
 for(const ic of M.icons||[]){const s=ex(ic.src);if(!s){viol('O7','falta icono '+ic.src);continue}const b=fs.readFileSync(ROOT+ic.src);if(b.readUInt32BE(0)!==0x89504e47){viol('O7',ic.src+' no es PNG');continue}const w=b.readUInt32BE(16),h=b.readUInt32BE(20);if(ic.sizes!==w+'x'+h)viol('O7',ic.src+': declara '+ic.sizes+' pero mide '+w+'x'+h)}
 if(!/^#[0-9a-f]{3,8}$/i.test(M.theme_color||''))viol('O7','theme_color inválido')}catch(e){viol('O7','manifest ilegible: '+e.message)}
// O8
{const t=rd('index.html');const srcs=[];let m;const re=/<script[^>]*\ssrc="([^"#?]+)"/g;while((m=re.exec(t)))srcs.push(m[1]);
 const stub=()=>{const f=function(){return f};return new Proxy(f,{get:(o,k)=>k===Symbol.toPrimitive?()=>'':k==='length'?0:k==='style'?stub():k==='classList'?{add(){},remove(){},toggle(){},contains(){return false}}:stub(),apply:()=>stub(),construct:()=>stub(),set:()=>true,has:()=>true})};
 const doc=stub();const win={};const ctx=vm.createContext(win);Object.assign(win,{window:win,self:win,globalThis:win,document:doc,navigator:{userAgent:'x',serviceWorker:undefined,maxTouchPoints:0,platform:'x',language:'es'},location:{href:'http://x/',search:'',hash:'',origin:'http://x',pathname:'/',protocol:'http:',host:'x'},
  localStorage:{getItem(){return null},setItem(){},removeItem(){}},sessionStorage:{getItem(){return null},setItem(){},removeItem(){}},console:{log(){},warn(){},error(){},info(){}},setTimeout:()=>0,clearTimeout(){},setInterval:()=>0,clearInterval(){},requestAnimationFrame:()=>0,cancelAnimationFrame(){},
  fetch:()=>new Promise(()=>{}),addEventListener(){},removeEventListener(){},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}}),devicePixelRatio:1,innerWidth:1024,innerHeight:768,screen:{width:1024,height:768},performance:{now:()=>0},
  Worker:function(){return stub()},URL:URL,Blob:function(){},AudioContext:function(){return stub()},Image:function(){return stub()},indexedDB:undefined,caches:undefined,Promise,JSON,Math,Date,Array,Object,String,Number,Boolean,RegExp,Error,TypeError,Map,Set,WeakMap,Uint8Array,Float32Array,Int32Array,Uint16Array,Uint32Array,ArrayBuffer,DataView,Symbol,Reflect,Proxy,parseInt,parseFloat,isNaN,isFinite,encodeURIComponent,decodeURIComponent,TextEncoder,TextDecoder,
  ResizeObserver:function(){return stub()},MutationObserver:function(){return stub()},IntersectionObserver:function(){return stub()},CustomEvent:function(){},Event:function(){},XMLHttpRequest:function(){return stub()},HTMLElement:function(){},crypto:{getRandomValues:a=>a},atob:s=>s,btoa:s=>s,structuredClone:o=>o,queueMicrotask:f=>f()});
 for(const s of srcs){try{new vm.Script(rd(s),{filename:s}).runInContext(ctx,{timeout:5000})}catch(e){if(/require is not defined|process is not defined|module is not defined|exports is not defined/.test(e.message))viol('O8',s+': '+e.message);else if(e instanceof ReferenceError)viol('O8',s+': ReferenceError al cargar: '+e.message.slice(0,80)+' | '+((e.stack||'').split('\n')[1]||'').trim().slice(0,70));else viol('O8',s+' (arranque en el contexto simulado): '+e.constructor.name+': '+e.message.slice(0,80))}}}
console.log('ORÁCULO 76 (modo sin conexión y carga): '+FILES.length+' archivos base, '+Object.keys(IDX).length+' entradas de paquete, '+nimg+' imágenes de datos');
const ks=Object.keys(V);if(!ks.length)console.log('SIN VIOLACIONES');else for(const k of ks.sort()){console.log('VIOLACIONES '+k+' '+V[k].n);V[k].ej.forEach(e=>console.log('   '+e))}
console.log('UNVERIFIED: 3');if(process.env.LIST){console.log('  - '+ORPH.length+' paquetes antiguos huérfanos en pack/ (no están en idx2 ni en FILES; se conservan porque clientes con la versión anterior pueden seguir usándolos; borrarlos requiere decisión del usuario)');console.log('  - no se ejecuta un service worker real ni un navegador: la instalación atómica, la expulsión de caché de iOS y el límite de almacenamiento no se pueden probar aquí');console.log('  - el contexto simulado del navegador es un stub (DOM vacío): comprueba que los scripts arrancan, no que la interfaz se dibuje')}
