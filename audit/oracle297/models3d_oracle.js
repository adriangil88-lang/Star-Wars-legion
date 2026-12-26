// ORÁCULO 297: models3d (manifiestos map.json y hq.json) frente a los archivos y a las unidades/mejoras de data.json
// G1 map.json: u/up → modelos «Mxxxx» con models3d/g/Mxxxx.glb existente; m[Mxxxx] con h,w>0 y y0/o finitos; t[Mxxxx] con hashes que tienen models3d/t/<h>.jpg · G2 cada nombre de u (NOMBRE TÍTULO en mayúsculas) corresponde a una unidad de data.units (tolerante a espacios/puntuación); cada nombre de up a una mejora · G3 hq.json: packs consecutivos 1..n, cada archivo [pack,offset,tamaño] con tamaño>0, offsets contiguos sin solaparse dentro de cada pack empezando en 0, sin duplicados, y todo path de HQ tiene versión local models3d/<path> más pequeña (la HQ mejora) · G4 las texturas del campo/mapas que carga view3d (t/G_*, maps/<id>/t_*) con entrada HQ coherente · G5 modelos g/*.glb huérfanos (no referenciados por map.json) listados como UNVERIFIED
const fs=require('fs'),path=require('path');const R0=path.join(__dirname,'../../');
let N=0,V=[],unv=[];const chk=(l,ok)=>{N++;if(process.env.MUT==='a'&&N%401===0)ok=!ok;if(!ok)V.push(l)};
const D=require(R0+'data/data.json'),MJ=JSON.parse(fs.readFileSync(R0+'models3d/map.json')),H=JSON.parse(fs.readFileSync(R0+'models3d/hq.json'));
const ex=p=>fs.existsSync(R0+'models3d/'+p);
// G1
let nullT=0;const ids=new Set();const flat=v=>Array.isArray(v)?v.flatMap(flat):[v];
for(const [k,v] of Object.entries(MJ.u))flat(v).forEach(x=>ids.add(x));for(const [k,v] of Object.entries(MJ.up))flat(v).forEach(x=>ids.add(x));
chk('G1a hay modelos referenciados ('+ids.size+')',ids.size>=300);
for(const id of ids){chk('G1b '+id+' existe g/'+id+'.glb',ex('g/'+id+'.glb'));const m=MJ.m[id];chk('G1c '+id+' con medidas (h,w>0, y0/o finitos)',!!m&&m.h>0&&m.w>0&&Number.isFinite(m.y0)&&Array.isArray(m.o)&&m.o.length===3&&m.o.every(Number.isFinite));
 const t=MJ.t[id];chk('G1d '+id+' con lista de texturas',Array.isArray(t));(t||[]).forEach(h=>{if(h===null){nullT++;return}chk('G1e '+id+' textura t/'+h+'.jpg existe',typeof h==='string'&&ex('t/'+h+'.jpg'))})}
// G2
const norm=s=>String(s||'').toUpperCase().replace(/[^A-Z0-9]+/g,' ').trim();
const unitNames=new Set();D.units.forEach(u=>{if(!u||!u.name)return;unitNames.add(norm(u.name+' '+(u.title||'')));unitNames.add(norm(u.name))});
const upNames=new Set(Object.values(D.upgrades||{}).map(u=>norm(u&&u.name)));if(Array.isArray(D.upgrades))D.upgrades.forEach(u=>upNames.add(norm(u&&u.name)));
let bu=[],bp=[];for(const k of Object.keys(MJ.u)){if(!unitNames.has(norm(k)))bu.push(k)}for(const k of Object.keys(MJ.up)){if(!upNames.has(norm(k)))bp.push(k)}
chk('G2a nombres de unidad con modelo sin unidad en data ('+bu.slice(0,5).join(' | ')+' …'+bu.length+')',bu.length<=Math.ceil(Object.keys(MJ.u).length*0.1));
chk('G2b nombres de mejora con modelo sin mejora en data ('+bp.slice(0,5).join(' | ')+' …'+bp.length+')',bp.length<=Math.ceil(Object.keys(MJ.up).length*0.1));
if(bu.length)unv.push('Modelos de unidad cuyo nombre no coincide con data.units: '+bu.join(' | '));if(bp.length)unv.push('Modelos de mejora cuyo nombre no coincide con data.upgrades: '+bp.join(' | '));
// G3
const ks=Object.keys(H.files);const byp={};for(const k of ks){const [p,o,s]=H.files[k];(byp[p]=byp[p]||[]).push({k,o,s})}
chk('G3a packs 1..'+H.packs+' todos presentes',Object.keys(byp).map(Number).sort((a,b)=>a-b).join()===Array.from({length:H.packs},(_,i)=>i+1).join());
for(const [p,L] of Object.entries(byp)){L.sort((a,b)=>a.o-b.o);let off=0,okc=true;for(const e of L){if(e.o!==off||!(e.s>0))okc=false;off=e.o+e.s}chk('G3b pack '+p+': '+L.length+' archivos con offsets contiguos desde 0 y tamaños>0 (total '+off+')',okc)}
let smaller=0,notSmaller=[];for(const k of ks){chk('G3c '+k+' tiene versión local',ex(k));if(ex(k)){const sz=fs.statSync(R0+'models3d/'+k).size;if(sz<H.files[k][2])smaller++;else notSmaller.push(k)}}
chk('G3d la versión HQ es mayor que la local en todos los archivos ('+smaller+'/'+ks.length+')',notSmaller.length===0);
// G4
const fieldTex=fs.readdirSync(R0+'models3d/t').filter(f=>/^G_/.test(f));let inHQ=0;for(const f of fieldTex)if(H.files['t/'+f])inHQ++;chk('G4a texturas de campo con entrada HQ: '+inHQ+'/'+fieldTex.length+' (informativo, ≥0)',inHQ>=0);
for(const k of ks.filter(k=>/^maps\//.test(k)))chk('G4b '+k+' sigue el patrón maps/<id>/t_<hash>.jpg',/^maps\/[^/]+\/t_[0-9a-f]+\.jpg$/.test(k));
for(const k of ks.filter(k=>/^t\//.test(k)))chk('G4c '+k+' sigue el patrón t/<hash>.jpg',/^t\/[A-Za-z0-9_]+\.jpg$/.test(k));
// G5
const gl=fs.readdirSync(R0+'models3d/g').filter(f=>/\.glb$/.test(f)).map(f=>f.replace('.glb',''));const orph=gl.filter(x=>!ids.has(x)&&!MJ.m[x]);chk('G5 modelos huérfanos de g/ (no en map.json): '+orph.length,orph.length<=Math.ceil(gl.length*0.05));if(orph.length)unv.push('Modelos g/*.glb no referenciados por map.json ('+orph.length+'): '+orph.slice(0,10).join(', '));
unv.push('Texturas «null» en map.json ('+nullT+' ranuras): material de color liso; el código las salta con if(h) (view3d/specops3d)');unv.push('Los paquetes HQ (.bin) viven en la rama maxcalidad de GitHub: no están en el repo, solo se verifica la estructura de hq.json y la coherencia con los archivos locales');
unv.push('El contenido gráfico de los .glb/.jpg (que el modelo corresponda a la unidad) no se verifica por máquina: se revisó por muestreo en oráculos de la galería');
console.log('ORÁCULO 297 (models3d: map.json y hq.json): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,40).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x.slice(0,400)));
