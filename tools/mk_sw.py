#!/usr/bin/env python3
"""Genera sw.js (service worker con modo sin conexión robusto). USAR SIEMPRE ESTE SCRIPT para regenerarlo.

  python3 tools/mk_sw.py            # sube V (legion-vN -> N+1) y regenera
  python3 tools/mk_sw.py --keep     # regenera sin cambiar V

La lista de archivos base sale del sw.js actual (sin los pack/...) más los pack/t*.wasm y pack/idx2.json que
existan en disco (cambian de nombre en cada build de paquetes). El resto de pack/*.wasm NO va aquí: los
descarga offline.js a la caché persistente `legion-data`.
Instalación atómica: si falta un archivo base la versión nueva no se instala y se conserva la anterior."""
import re, sys, os, glob
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sw = open(os.path.join(root, 'sw.js'), encoding='utf-8').read()
m = re.search(r"const V='([^']*?)(\d+)',DATA|const V='([^']*?)(\d+)';", sw)
prefix, num = (m.group(1), m.group(2)) if m.group(1) is not None else (m.group(3), m.group(4))
files = re.search(r'const FILES=(\[.*?\]);', sw, re.S).group(1)
files = [f for f in re.findall(r'"([^"]+)"', files) if not f.startswith('pack/') and f != 'offline.js']
os.chdir(root)
# Solo los paquetes t*.wasm que idx2.json referencia (en disco pueden quedar paquetes viejos de builds anteriores: no se descargan)
import json
_ref = {v[0] for v in json.load(open('pack/idx2.json')).values()}
files += ['offline.js', 'pack/idx2.json'] + sorted([f for f in glob.glob('pack/t*.wasm') if os.path.basename(f) in _ref], key=lambda s: int(re.search(r'/t(\d+)\.', s).group(1)))
missing = [f for f in files if f != './' and not os.path.exists(f)]
if missing: sys.exit('Faltan archivos base: %s' % missing)
V = prefix + (num if '--keep' in sys.argv else str(int(num) + 1))
TEMPLATE = r'''// Service worker: la app completa funciona sin conexión. GENERADO por tools/mk_sw.py (no editar a mano).
//  - V (versión): archivos base. La instalación es ATÓMICA: si falta cualquiera no se instala y se sigue
//    usando la versión anterior (antes un fallo de red dejaba la caché nueva vacía y borraba la buena).
//  - DATA (persistente): paquetes pack/*.wasm (cartas, mapas, modelos). NO se borra al actualizar la app;
//    solo se eliminan los paquetes que ya no figuran en pack/idx2.json.
const V='@V@',DATA='legion-data',DOCS='legion-docs'; // DOCS: PDF del visor guardados para uso sin conexión; no se borra al actualizar
const FILES=@FILES@;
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
'''
import json
out = TEMPLATE.replace('@V@', V).replace('@FILES@', json.dumps(files))
open('sw.js', 'w', encoding='utf-8').write(out)
print('sw.js generado: %s, %d archivos base' % (V, len(files)))
