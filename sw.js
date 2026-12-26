// Service worker: la app completa funciona sin conexión. GENERADO por tools/mk_sw.py (no editar a mano).
//  - V (versión): archivos base. La instalación es ATÓMICA: si falta cualquiera no se instala y se sigue
//    usando la versión anterior (antes un fallo de red dejaba la caché nueva vacía y borraba la buena).
//  - DATA (persistente): paquetes pack/*.wasm (cartas, mapas, modelos). NO se borra al actualizar la app;
//    solo se eliminan los paquetes que ya no figuran en pack/idx2.json.
const V='legion-v552',DATA='legion-data',DOCS='legion-docs'; // DOCS: PDF del visor guardados para uso sin conexión; no se borra al actualizar
const FILES=["./", "index.html", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "js/view3d.js", "js/maps.js", "vendor/three.module.js", "vendor/GLTFLoader.js", "vendor/OrbitControls.js", "vendor/BufferGeometryUtils.js", "vendor/meshopt_decoder.module.js", "models3d/map.json", "data/data.json", "data/faq.json", "js/ai.js", "js/aibrain.js", "js/ai2.js", "js/net.js", "js/cardcmd.js", "js/missionbuild.js", "js/builder.js", "js/persist.js", "js/calamity.js", "js/specops.js", "js/specops3d.js", "js/hq.js", "js/gallery3d.js", "js/basefix.js", "models3d/hq.json", "specops.html", "data/specops.json", "js/event.js", "js/eventui.js", "js/ux.js", "js/uiplus.js", "js/trainworker.js", "js/docs.js", "vendor/pdfjs/pdf.min.mjs", "vendor/pdfjs/pdf.worker.min.mjs", "js/army.js", "js/attack.js", "js/board.js", "js/cardfx.js", "js/cards.js", "js/cardsec.js", "js/dice.js", "js/geometry.js", "js/los.js", "js/terrain.js", "js/mission.js", "js/play.js", "js/tours.js", "js/tfx.js", "js/toursui.js", "js/state.js", "data/ai_weights.json", "js/hud.js", "data/rules.json", "data/kw_es.json", "offline.js", "pack/idx2.json", "pack/t0.79448.wasm", "pack/t0.8102a.wasm", "pack/t1.79448.wasm", "pack/t1.8102a.wasm", "pack/t2.79448.wasm", "pack/t2.8102a.wasm", "pack/t3.8102a.wasm", "pack/t3.79448.wasm", "pack/t4.8102a.wasm", "pack/t4.79448.wasm", "pack/t5.8102a.wasm", "pack/t5.79448.wasm", "pack/t6.8102a.wasm", "pack/t6.79448.wasm", "pack/t7.79448.wasm", "pack/t7.8102a.wasm", "pack/t8.8102a.wasm", "pack/t8.79448.wasm", "pack/t9.8102a.wasm", "pack/t9.79448.wasm", "pack/t10.79448.wasm", "pack/t10.8102a.wasm", "pack/t11.8102a.wasm", "pack/t11.79448.wasm", "pack/t12.79448.wasm", "pack/t12.8102a.wasm", "pack/t13.79448.wasm", "pack/t13.8102a.wasm", "pack/t14.8102a.wasm", "pack/t14.79448.wasm", "pack/t15.8102a.wasm", "pack/t15.79448.wasm", "pack/t16.8102a.wasm", "pack/t16.79448.wasm", "pack/t17.79448.wasm", "pack/t17.8102a.wasm", "pack/t18.8102a.wasm", "pack/t18.79448.wasm", "pack/t900.d983e.wasm", "pack/t900.d76fc.wasm", "pack/t900.d7712.wasm", "pack/t901.d983e.wasm", "pack/t901.d76fc.wasm", "pack/t902.d76fc.wasm", "pack/t903.d76fc.wasm", "pack/t904.d76fc.wasm", "pack/t905.d76fc.wasm", "pack/t906.d76fc.wasm"];
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function getOk(u){let last;for(let i=0;i<4;i++){try{const r=await fetch(u,{cache:'reload'});if(r.ok)return r;last=new Error(u+' '+r.status)}catch(e){last=e}await sleep(400*(i+1))}throw last}
self.addEventListener('install',e=>{e.waitUntil((async()=>{const c=await caches.open(V);const q=FILES.slice();
  const w=async()=>{while(q.length){const u=q.shift();await c.put(u,await getOk(u))}};
  await Promise.all([w(),w(),w(),w()]);
  await self.skipWaiting()})())});
async function prune(){try{const r=await (await caches.open(V)).match('pack/idx2.json');if(!r)return;const ix=await r.json();const ok=new Set();
  for(const k in ix)ok.add(ix[k][0]);const d=await caches.open(DATA);
  for(const q of await d.keys()){const n=new URL(q.url).pathname.split('/').pop();if(!ok.has(n))await d.delete(q)}}catch(_){}}
self.addEventListener('activate',e=>{e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k!==V&&k!==DATA&&k!==DOCS)await caches.delete(k);
  await prune();await self.clients.claim()})())});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==location.origin)return;
  e.respondWith((async()=>{const hit=await caches.match(r,{ignoreSearch:true});if(hit)return hit;
    try{const res=await fetch(r);if(res.status===200){const into=/\/pack\//.test(u.pathname)?DATA:V;const cp=res.clone();caches.open(into).then(c=>c.put(r,cp)).catch(()=>{})}return res}
    catch(_){if(r.mode==='navigate'){const h=(await caches.match('index.html'))||(await caches.match('./'));if(h)return h}
      return new Response('',{status:504,statusText:'Sin conexion'})}})())});
