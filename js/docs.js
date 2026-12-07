/* Visor de documentos PDF (reglamento, errata, Spec-Ops, Recon, Tour of Duty, cartas…) con desplegable y buscador.
   Funciona sin conexión: cada PDF se descarga entero una vez y se guarda en la caché persistente «legion-docs». */
(function(){
const BASE=document.currentScript?document.currentScript.src:location.href;
const DOCS=[
 ['Reglas y ayudas',[
  ['reglamento','Reglamento (Star Wars Legion)','docs/reglamento.pdf'],
  ['errata','Errata y referencia de reglas','docs/errata.pdf'],
  ['specops','Operaciones Especiales (Spec-Ops)','docs/specops.pdf'],
  ['recon','Reglamento Recon','docs/recon.pdf'],
  ['tod','Reglamento Tour of Duty','docs/tod.pdf'],
  ['conquista','Evento Galactic Conquest','docs/conquista.pdf'],
  ['peligrosos','Entornos peligrosos','docs/peligrosos.pdf'],
  ['terreno','Cartas de disposición de terreno','docs/terreno.pdf']]],
 ['Cartas',[
  ['c_imperio','Cartas: Imperio Galáctico','docs/c_imperio.pdf'],
  ['c_rebeldes','Cartas: Alianza Rebelde','docs/c_rebeldes.pdf'],
  ['c_republica','Cartas: República Galáctica','docs/c_republica.pdf'],
  ['c_separatistas','Cartas: Alianza Separatista','docs/c_separatistas.pdf'],
  ['c_mercenarios','Cartas: Mercenarios','docs/c_mercenarios.pdf'],
  ['c_sombras','Cartas: Colectivo Sombra','docs/c_sombras.pdf'],
  ['c_mandalorianos','Cartas: Clanes Mandalorianos','docs/c_mandalorianos.pdf'],
  ['c_bright_tree','Cartas: Bright Tree Village','docs/c_bright_tree.pdf'],
  ['c_mejoras_base','Cartas de mejora (base)','docs/c_mejoras_base.pdf'],
  ['c_mejoras_pack','Cartas de mejora (packs)','docs/c_mejoras_pack.pdf'],
  ['c_batalla_mazos','Mazos de batalla','docs/c_batalla_mazos.pdf'],
  ['c_fuerzas_batalla','Fuerzas de batalla','docs/c_fuerzas_batalla.pdf'],
  ['c_actualizacion_dev','Cartas: actualización de desarrollo','docs/c_actualizacion_dev.pdf'],
  ['c_tour_of_duty','Cartas: Tour of Duty','docs/c_tour_of_duty.pdf']]]];
const FLAT=[].concat.apply([],DOCS.map(g=>g[1]));
const norm=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
let pdfjs=null,ov=null,cur=null,pdf=null,page=1,scale=1.0,tx={},hits=[],hitI=-1,hl='';
const LOADED={};/* id → {pdf} */
async function lib(){if(pdfjs)return pdfjs;pdfjs=await import(new URL('../vendor/pdfjs/pdf.min.mjs',BASE).href);pdfjs.GlobalWorkerOptions.workerSrc=new URL('../vendor/pdfjs/pdf.worker.min.mjs',BASE).href;return pdfjs}
async function bytes(url,prog){const cn='legion-docs';let c=null;try{c=await caches.open(cn);const r=await c.match(url);if(r)return await r.arrayBuffer()}catch(e){}
 const r=await fetch(url);if(!r.ok)throw new Error('No se pudo cargar '+url);const len=+r.headers.get('content-length')||0;let buf;
 if(r.body&&len&&prog){const rd=r.body.getReader(),ch=[];let got=0;for(;;){const x=await rd.read();if(x.done)break;ch.push(x.value);got+=x.value.length;prog(got/len)}const all=new Uint8Array(got);let o=0;ch.forEach(a=>{all.set(a,o);o+=a.length});buf=all.buffer}else buf=await r.arrayBuffer();
 try{if(c)await c.put(url,new Response(buf.slice(0),{headers:{'content-type':'application/pdf'}}))}catch(e){}return buf}
async function open(id,prog){if(LOADED[id])return LOADED[id];const d=FLAT.find(x=>x[0]===id);const L=await lib();const b=await bytes(d[2],prog);const p=await L.getDocument({data:b}).promise;return LOADED[id]=p}
async function pageText(p,n){const k=p.fingerprints?p.fingerprints[0]:'';const key=k+':'+n;if(tx[key]!==undefined)return tx[key];const pg=await p.getPage(n);const c=await pg.getTextContent();const s=c.items.map(i=>i.str).join(' ');return tx[key]=s}
const $=(s,r)=>(r||ov).querySelector(s);
function ui(){if(ov)return;ov=document.createElement('div');ov.id='docsOv';ov.style.cssText='position:fixed;inset:0;z-index:2147483000;background:#10141b;color:#e8ecf2;display:none;flex-direction:column;font:14px system-ui;padding-top:env(safe-area-inset-top)';
 ov.innerHTML=`<style>#docsOv button,#docsOv select,#docsOv input{font:inherit;padding:7px 9px;margin:2px;border-radius:8px;border:1px solid #3a4658;background:#1d2531;color:#e8ecf2}#docsOv button:disabled{opacity:.4}#docsOv .bar{display:flex;flex-wrap:wrap;align-items:center;gap:2px;padding:4px 6px;background:#161c26;border-bottom:1px solid #2a3340}#docsOv .res{max-height:26vh;overflow:auto;background:#141a23;border-bottom:1px solid #2a3340;display:none}#docsOv .res div{padding:7px 10px;border-bottom:1px solid #222b38;cursor:pointer;font-size:13px}#docsOv .res div:active{background:#26324a}#docsOv mark{background:#ffd24a;color:#000}#docsOv .view{flex:1;overflow:auto;-webkit-overflow-scrolling:touch;text-align:center;background:#0b0e14;padding:6px}#docsOv canvas{background:#fff;max-width:none}</style>
<div class=bar><select id=dSel style="max-width:62vw;flex:1"></select><button id=dX title=Cerrar>✕</button></div>
<div class=bar><input id=dQ type=search placeholder="Buscar palabra…" style="flex:1;min-width:110px"><button id=dGo>🔍</button><button id=dPv title="Resultado anterior">▲</button><button id=dNx title="Resultado siguiente">▼</button><label style="font-size:12px"><input type=checkbox id=dAll style="margin:0 3px"> todos los PDF</label></div>
<div class=bar><button id=dP1>◀</button><span id=dPg style="min-width:70px;text-align:center"></span><button id=dP2>▶</button><button id=dZ1>−</button><button id=dZ2>＋</button><button id=dOff title="Descarga todos los PDF para consultarlos sin conexión">⬇ Offline</button><span id=dSt style="font-size:12px;color:#9fb"></span></div>
<div class=res id=dRes></div><div class=view id=dView><canvas id=dCv></canvas></div>`;
 document.body.appendChild(ov);const sel=$('#dSel');sel.innerHTML=DOCS.map(g=>`<optgroup label="${g[0]}">${g[1].map(d=>`<option value="${d[0]}">${d[1]}</option>`).join('')}</optgroup>`).join('');
 sel.onchange=()=>load(sel.value,1);$('#dX').onclick=()=>{ov.style.display='none'};$('#dP1').onclick=()=>go(page-1);$('#dP2').onclick=()=>go(page+1);$('#dZ1').onclick=()=>{scale=Math.max(.5,scale/1.25);render()};$('#dZ2').onclick=()=>{scale=Math.min(4,scale*1.25);render()};
 $('#dGo').onclick=()=>search();$('#dQ').onkeydown=e=>{if(e.key==='Enter')search()};$('#dNx').onclick=()=>stepHit(1);$('#dPv').onclick=()=>stepHit(-1);$('#dOff').onclick=offline;
 let sx=0;$('#dView').addEventListener('touchstart',e=>{sx=e.touches.length===1?e.touches[0].clientX:null},{passive:true});$('#dView').addEventListener('touchend',e=>{if(sx===null||!e.changedTouches[0])return;const d=e.changedTouches[0].clientX-sx;const v=$('#dView');if(Math.abs(d)>90&&v.scrollWidth<=v.clientWidth+4)go(page+(d<0?1:-1))},{passive:true})}
function st(t){const e=$('#dSt');if(e)e.textContent=t||''}
async function load(id,n,term){cur=id;$('#dSel').value=id;st('Cargando…');try{pdf=await open(id,f=>st('Descargando '+Math.round(f*100)+'%'))}catch(e){st('Error: '+e.message);return}st('');hl=term||hl;await go(n||1)}
async function go(n){if(!pdf)return;page=Math.max(1,Math.min(pdf.numPages,n));await render()}
let rtok=0;
async function render(){if(!pdf)return;const tok=++rtok;const pg=await pdf.getPage(page);const v=$('#dView');const base=pg.getViewport({scale:1});const fit=(v.clientWidth-12)/base.width;const css=fit*scale,dpr=Math.min(2.5,window.devicePixelRatio||1);const vp=pg.getViewport({scale:css*dpr});const cv=$('#dCv');if(tok!==rtok)return;cv.width=vp.width;cv.height=vp.height;cv.style.width=vp.width/dpr+'px';cv.style.height=vp.height/dpr+'px';const g=cv.getContext('2d');
 $('#dPg').textContent=page+' / '+pdf.numPages;$('#dP1').disabled=page<=1;$('#dP2').disabled=page>=pdf.numPages;
 await pg.render({canvasContext:g,viewport:vp}).promise;if(tok!==rtok)return;
 if(hl){const c=await pg.getTextContent();const q=norm(hl);g.fillStyle='rgba(255,210,0,.45)';for(const it of c.items){const s=it.str;if(!s)continue;const ns=norm(s);if(ns.length!==s.length&&false)continue;let i=ns.indexOf(q);while(i>=0){const t=pdfjs.Util.transform(vp.transform,it.transform);const w=it.width*vp.scale,h=Math.hypot(t[2],t[3]);const x=t[4]+w*i/ns.length,ww=Math.max(4,w*q.length/ns.length);g.fillRect(x,t[5]-h,ww,h*1.15);i=ns.indexOf(q,i+1)}}}}
async function search(){const q=$('#dQ').value.trim();if(q.length<2){return}hl=q;const nq=norm(q),all=$('#dAll').checked;const ids=all?FLAT.map(d=>d[0]):[cur];hits=[];hitI=-1;const R=$('#dRes');R.style.display='block';R.innerHTML='<div>Buscando…</div>';
 for(const id of ids){let p;try{st('Indexando '+(FLAT.find(d=>d[0]===id)||[])[1]);p=await open(id,f=>st('Descargando '+Math.round(f*100)+'%'))}catch(e){continue}
  for(let n=1;n<=p.numPages;n++){const t=await pageText(p,n);const nt=norm(t);let i=nt.indexOf(nq),k=0;while(i>=0&&k<3){const a=Math.max(0,i-40),b=Math.min(t.length,i+q.length+60);hits.push({id,n,snip:t.slice(a,i)+'\u0001'+t.slice(i,i+q.length)+'\u0002'+t.slice(i+q.length,b)});i=nt.indexOf(nq,i+q.length);k++}}
  R.innerHTML=hits.length?'':'<div>Sin resultados todavía…</div>';list()}
 st('');if(!hits.length)R.innerHTML='<div>Sin resultados para «'+q.replace(/</g,'&lt;')+'»</div>';else{list();stepHit(1)}}
function list(){const R=$('#dRes');const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');R.innerHTML=`<div style="color:#9fb;cursor:default">${hits.length} resultado(s)${hits.length>=400?' (límite)':''}</div>`+hits.slice(0,400).map((h,i)=>`<div data-i="${i}">${esc((FLAT.find(d=>d[0]===h.id)||[])[1]||'')} · p.${h.n}<br>…${esc(h.snip).replace('\u0001','<mark>').replace('\u0002','</mark>')}…</div>`).join('');R.querySelectorAll('div[data-i]').forEach(d=>d.onclick=()=>{hitI=+d.dataset.i;goHit()})}
function stepHit(d){if(!hits.length)return;hitI=(hitI+d+hits.length)%hits.length;goHit()}
async function goHit(){const h=hits[hitI];if(!h)return;if(h.id!==cur)await load(h.id,h.n,hl);else await go(h.n);const R=$('#dRes');const e=R.querySelector('div[data-i="'+hitI+'"]');if(e){e.scrollIntoView({block:'nearest'});R.querySelectorAll('div[data-i]').forEach(x=>x.style.background='');e.style.background='#26324a'}$('#dView').scrollTop=0}
async function offline(){const b=$('#dOff');b.disabled=true;let n=0;for(const d of FLAT){st('Guardando '+(++n)+'/'+FLAT.length+' · '+d[1]);try{await bytes(d[2],null)}catch(e){}}st('Listo: '+FLAT.length+' PDF guardados para uso sin conexión');b.disabled=false}
function show(id,n){ui();ov.style.display='flex';if(!pdf||id)load(id||cur||'reglamento',n||1);else render()}
window.LegionDocs={open:show,list:()=>FLAT.map(d=>d.slice())};
function btn(){if(document.getElementById('docsBtn'))return;const b=document.createElement('button');b.id='docsBtn';b.textContent='📖 Reglas';b.title='Reglamento, ayudas y PDFs con buscador';b.style.cssText='position:fixed;right:8px;bottom:calc(8px + env(safe-area-inset-bottom));z-index:2147482000;background:#234;color:#fff;border:0;padding:7px 11px;border-radius:14px;font:13px system-ui;opacity:.92';b.onclick=()=>show();document.body.appendChild(b)}
if(document.readyState!=='loading')btn();else document.addEventListener('DOMContentLoaded',btn)})();
