// ORÁCULO 267: service worker, manifest y recursos locales (modo sin conexión)
// W1 sw.js tiene V 'legion-vN', DATA y DOCS y FILES parseable · W2 todo archivo de FILES existe en disco, sin duplicados, sin rutas absolutas ni '..' · W3 todo <script src>/<link href>/import local de index.html y specops.html está en FILES (si no, falla sin conexión) o es cargado por offline.js
// W4 los js/*.js que cargan index.html/specops.html existen · W5 los archivos de js/ importados por otros módulos con import() o new Worker('…') están en FILES · W6 manifest: name, short_name, start_url, display, icons 192 y 512 existentes y del tamaño declarado, theme/background color válidos
// W7 pack/idx2.json: todo paquete referenciado existe y los referenciados por t*.wasm están en FILES; ninguno de FILES/pack es un t*.wasm huérfano · W8 tamaño total de la precarga (FILES) ≤ 60 MB (límite prudente iOS) · W9 index.html registra el service worker con ruta relativa 'sw.js'
// W10 el plan de caché no borra DOCS ni DATA al activar (ya cubierto en bug #20/#21; aquí texto)
const fs=require('fs'),path=require('path');const R=path.join(__dirname,'../../');const rd=f=>fs.readFileSync(R+f,'utf8');
let N=0,V=[],unv=[];const chk=(l,ok)=>{N++;if(process.env.MUT==='a'&&N%9===0)ok=!ok;if(!ok)V.push(l)};
const sw=rd('sw.js');const mv=/const V='(legion-v\d+)',DATA='([^']+)',DOCS='([^']+)'/.exec(sw);chk('W1 cabecera de sw.js',!!mv);
let FILES=[];try{FILES=JSON.parse(/const FILES=(\[.*?\]);/s.exec(sw)[1])}catch(e){chk('W1b FILES no parseable',false)}chk('W1c FILES vacío',FILES.length>10);
const dup=FILES.filter((f,i)=>FILES.indexOf(f)!==i);chk('W2 duplicados en FILES: '+dup.join(','),dup.length===0);
const miss=FILES.filter(f=>f!=='./'&&!fs.existsSync(R+f));chk('W2b FILES inexistentes: '+miss.join(','),miss.length===0);
chk('W2c rutas absolutas o ..',FILES.every(f=>!/^\/|\.\./.test(f)));
const inF=new Set(FILES);
function refs(file){const h=rd(file);const out=[];const re=/<(?:script|link|img)\b[^>]*?(?:src|href)\s*=\s*["']([^"'#?]+)/gi;let m;while((m=re.exec(h))){out.push(m[1])}
 return out.filter(u=>!/^(https?:|data:|blob:|mailto:|\/\/)/.test(u))}
const pageRefs={};
for(const pg of ['index.html','specops.html']){const rs=refs(pg);pageRefs[pg]=rs;for(const u of rs){chk('W4 '+pg+' referencia inexistente '+u,fs.existsSync(R+u.replace(/^\.\//,'')));
  if(/\.(js|mjs|css|json|webmanifest)$/.test(u)&&!/^icons\//.test(u))chk('W3 '+pg+' carga '+u+' pero no está en FILES (sin conexión fallaría)',inF.has(u.replace(/^\.\//,''))||u==='offline.js')}}
// W5 módulos cargados dinámicamente
const dyn=new Set();for(const f of fs.readdirSync(R+'js').filter(f=>/\.m?js$/.test(f))){const t=rd('js/'+f);let m;const re=/(?:import\(|new\s+Worker\(|importScripts\(|loadScript\(|fetch\()\s*['"`]([^'"`$]+?\.(?:js|mjs|json|wasm))['"`]/g;while((m=re.exec(t)))dyn.add(m[1].replace(/^\.\//,''))}
const dmiss=[...dyn].filter(u=>!/^(https?:|data:)/.test(u)&&!inF.has(u)&&!inF.has('js/'+u)&&!inF.has(path.normalize('js/'+u))&&!/^pack\//.test(u)&&!/^docs\//.test(u)&&!/^img\//.test(u)&&!/^models3d\//.test(u));
chk('W5 cargados dinámicamente y no precacheados: '+dmiss.join(', '),dmiss.length===0);
// W6 manifest
const mf=JSON.parse(rd('manifest.webmanifest'));chk('W6 name/short_name',!!mf.name&&!!mf.short_name);chk('W6b start_url',typeof mf.start_url==='string');chk('W6c display',['standalone','fullscreen','minimal-ui'].includes(mf.display));
chk('W6d colores',/^#[0-9a-f]{3,8}$/i.test(mf.theme_color||'')&&/^#[0-9a-f]{3,8}$/i.test(mf.background_color||''));
for(const sz of ['192x192','512x512']){const ic=(mf.icons||[]).find(i=>i.sizes===sz);chk('W6e falta icono '+sz,!!ic);if(ic){const p=ic.src.replace(/^\.\//,'');chk('W6f icono inexistente '+p,fs.existsSync(R+p));chk('W6g icono '+p+' no está en FILES',inF.has(p));
  if(fs.existsSync(R+p)){const b=fs.readFileSync(R+p);chk('W6h '+p+' no es PNG',b.slice(1,4).toString()==='PNG');if(b.slice(1,4).toString()==='PNG')chk('W6i '+p+' tamaño real '+b.readUInt32BE(16)+'x'+b.readUInt32BE(20)+' ≠ '+sz,b.readUInt32BE(16)+'x'+b.readUInt32BE(20)===sz)}}}
const idx=JSON.parse(rd('pack/idx2.json'));const refd=new Set(Object.values(idx).map(v=>v[0]));
const mp=[...refd].filter(n=>!fs.existsSync(R+'pack/'+n));chk('W7 paquetes de idx2 inexistentes: '+mp.slice(0,5).join(','),mp.length===0);
const ft=FILES.filter(f=>/^pack\/t\d+\./.test(f));const orph=ft.filter(f=>!refd.has(path.basename(f)));chk('W7b paquetes precacheados no referenciados: '+orph.join(','),orph.length===0);
const nt=[...refd].filter(n=>/^t\d+\./.test(n)&&!inF.has('pack/'+n));chk('W7c paquetes t* de idx2 sin precache: '+nt.join(','),nt.length===0);
let tot=0;for(const f of FILES)if(f!=='./'&&fs.existsSync(R+f))tot+=fs.statSync(R+f).size;chk('W8 precarga '+(tot/1e6).toFixed(1)+' MB > 60 MB',tot<=60e6);
const ix=rd('index.html');chk('W9 registro del SW',/serviceWorker\s*\.register\(\s*['"](?:\.\/)?sw\.js/.test(ix)||/register\(\s*['"](?:\.\/)?sw\.js/.test(rd('offline.js')+ix));
chk('W10 activate borra DOCS/DATA',/k!==V&&k!==DATA&&k!==DOCS/.test(sw));
unv.push('precarga: '+FILES.length+' archivos, '+(tot/1e6).toFixed(1)+' MB; el resto de pack/*.wasm lo descarga offline.js a la caché persistente (no verificado aquí que se complete sin conexión)');
unv.push('no se ejecuta el SW en un navegador: instalación atómica, activación, skipWaiting/clients.claim y aviso «Hay una versión nueva» no se prueban; estrategia cache-first con ignoreSearch (un archivo no versionado fuera de FILES queda en caché hasta subir V)');
console.log('ORÁCULO 267 (service worker y recursos): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,30).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
