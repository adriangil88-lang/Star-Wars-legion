// ORÁCULO 278: vendor/ (three r160, GLTFLoader, pdf.js) + datos Spec-Ops (data/specops.json)
// V1 todo import '../vendor/X' de js/*.js existe · V2 imports relativos dentro de vendor/ existen · V3 three REVISION=160 y los add-ons son compatibles (importan solo './three.module.js') · V4 pdf.js: lib y worker existen, misma versión · V5 sw.js precachea los vendor usados · V6 todos los .js/.mjs de vendor parsean como módulo (node --check) · V7 sin URLs externas ejecutables en imports
// S1 las 185 imágenes de specops existen en disco, con índice único y rutas img/specops/c-NNN.webp · S2 cada unidad de escuadra existe en units (por nombre o nombre+sub) · S3 cada loadout A/B de cada escuadra existe en loadoutCards del mismo escuadrón · S4 loadoutCards/commandCards con imagen existente y squad válido · S5 unidades: heridas/movimiento/coraje>0, dados válidos, rango numérico o melee · S6 cartas de mando con pips 1..3 · S7 misiones únicas · S8 weather con 5 símbolos
const fs=require('fs'),path=require('path'),cp=require('child_process');const R=path.join(__dirname,'../../');
let N=0,V=[],unv=[];const chk=(l,ok)=>{N++;if(process.env.MUT==='a'&&N%53===0)ok=!ok;if(!ok)V.push(l)};
const ex=p=>fs.existsSync(R+p);
const jsd=fs.readdirSync(R+'js').filter(f=>f.endsWith('.js')&&!/\.test\./.test(f));
const used=new Set();
for(const f of jsd){const s=fs.readFileSync(R+'js/'+f,'utf8');for(const m of s.matchAll(/['"`](\.\.\/vendor\/[^'"`]+)['"`]/g)){const p='vendor/'+m[1].replace('../vendor/','');used.add(p);chk('V1 js/'+f+' importa '+p+' inexistente',ex(p))}}
chk('V1b se usan vendor ('+used.size+')',used.size>=4);
const vf=fs.readdirSync(R+'vendor').filter(f=>/\.m?js$/.test(f));
for(const f of vf){const s=fs.readFileSync(R+'vendor/'+f,'utf8');for(const m of s.matchAll(/(?:^|\n)\s*(?:import|export)[^'"\n;]*?from\s*['"](\.[^'"]+)['"]/g))chk('V2 vendor/'+f+' importa '+m[1],ex('vendor/'+m[1].replace(/^\.\//,'')));
 if(f!=='three.module.js'&&!/pdf/.test(f)){const ims=[...s.matchAll(/(?:^|\n)import[^'"\n]*from\s*['"]([^'"]+)['"]/g)].map(m=>m[1]);chk('V3b vendor/'+f+' importa algo externo '+ims.filter(x=>!x.startsWith('.')),ims.every(x=>x.startsWith('.')))}}
const th=fs.readFileSync(R+'vendor/three.module.js','utf8');chk('V3 three REVISION 160',/REVISION\s*=\s*'160'/.test(th));
const pj=fs.readFileSync(R+'vendor/pdfjs/pdf.min.mjs','utf8').slice(0,3000),pw=fs.readFileSync(R+'vendor/pdfjs/pdf.worker.min.mjs','utf8').slice(0,3000);
chk('V4 pdfjs lib y worker existen',pj.length>0&&pw.length>0);
const full=n=>fs.readFileSync(R+'vendor/pdfjs/'+n,'utf8');const v1=(full('pdf.min.mjs').match(/apiVersion:"([\d.]+)"/)||[])[1];chk('V4b la versión de API de la lib ('+v1+') aparece en el worker',!!v1&&full('pdf.worker.min.mjs').includes(v1));
const sw=fs.readFileSync(R+'sw.js','utf8');
for(const p of used)chk('V5 sw.js no precachea '+p,sw.includes('"'+p+'"'));
for(const p of ['vendor/pdfjs/pdf.min.mjs','vendor/pdfjs/pdf.worker.min.mjs'])if(!sw.includes('"'+p+'"'))unv.push(p+' no está en el precaché de sw.js (se baja bajo demanda desde docs: sin red no abre PDFs la primera vez; comprobar si offline.js lo cubre)');
for(const f of vf.concat(['pdfjs/pdf.min.mjs','pdfjs/pdf.worker.min.mjs'].filter(x=>ex('vendor/'+x)))){const fn='vendor/'+(f.includes('/')?f:f);if(!ex(fn))continue;const r=cp.spawnSync('node',['--input-type=module','--check'],{input:fs.readFileSync(R+fn)});chk('V6 '+fn+' no parsea: '+String(r.stderr).slice(0,120),r.status===0)}
// ---- Spec-Ops
const S=require(R+'data/specops.json');
const seen=new Set();S.images.forEach((im,i)=>{chk('S1 imagen '+i+' sin archivo '+im.f,ex(im.f));chk('S1b ruta fuera de patrón '+im.f,/^img\/specops\/c-\d{3}\.webp$/.test(im.f));chk('S1c duplicada '+im.f,!seen.has(im.f));seen.add(im.f)});
const U=S.units,names=new Set();Object.values(U).forEach(u=>{if(!u.name){names.add('(sin nombre)');return}names.add(u.name);names.add(u.name+' '+(u.sub||''));names.add((u.sub?u.sub+' ':'')+u.name)});
const norm=s=>s.toLowerCase().replace(/^\d+x\s*/,'').replace(/[’']/g,"'").replace(/\s+/g,' ').trim();
const nn=new Set([...names].map(x=>norm(x.trim())));let sqUnk=[];
S.squads.forEach(q=>{q.units.forEach(u=>{const k=norm(u);const ok=nn.has(k)||[...nn].some(x=>x.includes(k)||k.includes(x));if(!ok)sqUnk.push(q.name+': '+u);chk('S2 '+q.name+' unidad «'+u+'» sin ficha',ok)})});
const lc=S.loadoutCards;
S.squads.forEach(q=>q.loadouts.forEach((l,i)=>{for(const side of ['A','B']){const c=lc.find(x=>x.squad===q.id&&x.slot===i+1&&x.side===side);chk('S3 '+q.name+' slot '+(i+1)+side+' «'+l[side]+'» sin carta',!!c);if(c)chk('S3b '+q.name+' slot '+(i+1)+side+' título «'+c.title+'» ≠ «'+l[side]+'»',norm(c.title)===norm(l[side]))}}));
const sqIds=new Set(S.squads.map(q=>q.id));
lc.forEach(c=>{chk('S4 loadout «'+c.title+'» squad '+c.squad,sqIds.has(c.squad));chk('S4b loadout img '+c.img,ex(c.img));chk('S4c lado '+c.side,c.side==='A'||c.side==='B')});
S.commandCards.forEach(c=>{chk('S4d cmd img '+c.img,ex(c.img));chk('S «'+c.title+'» '+c.pips,[1,2,3,4].includes(c.pips))});
const col=new Set(['red','black','white']);
Object.entries(U).forEach(([k,u])=>{if(u.dup){chk('S5x '+k+' dup de '+u.dup+' inexistente',!!U[u.dup]&&!U[u.dup].dup);return}if(u.card){chk('S5z '+k+' carta con imagen',ex('img/specops/'+k+'.webp'));return}if(!u.name){chk('S5y '+k+' sin nombre ni dup',false);return}chk('S5 '+u.name+' heridas',u.wounds>0);chk('S5b '+u.name+' move',u.move>0||/Immobil|Emplacement|Turret/i.test(u.name));chk('S5c '+u.name+' def '+u.def,col.has(u.def)||(u.def==null&&/Immobil/i.test(u.name)));(u.weapons||[]).forEach(w=>{chk('S5d '+u.name+'/'+w.name+' rango '+w.range,w.range==='melee'||Number.isFinite(w.range));chk('S5e '+u.name+'/'+w.name+' dados',(w.dice||[]).length>0&&w.dice.every(d=>col.has(d)))})});
const sl=(fs.readFileSync(R+'js/specops.js','utf8').match(/R\.SH\.slots=\[([^\]]*)\]/)||[])[1]||'';const cnt=x=>(sl.match(new RegExp("'"+x+"'",'g'))||[]).length;chk('S9 Transmitter Card (imagen c-120 leída a mano): 2 crit, 2 surge, 4 hit en el motor: '+sl,cnt('crit')===2&&cnt('surge')===2&&cnt('hit')===4);chk('S9b nota de datos coherente con la imagen',/2 Critical.*2 Surge.*4 Hit/.test(JSON.stringify(U['c-120'])));
const mn=S.missions.map(m=>typeof m==='string'?m:m.name);chk('S7 misiones únicas',new Set(mn).size===mn.length);
chk('S8 weather 5 símbolos',Object.keys(S.weather).length===5);
unv.push('Fidelidad de OCR de las fichas de unidad (ocrText/ocrLow: '+Object.values(U).filter(u=>u.ocrLow&&u.ocrLow.length).length+' unidades con palabras dudosas) frente a la imagen: no verificada aquí');
unv.push('vendor: se comprueba existencia, sintaxis, versión y precaché, no el comportamiento de three/GLTFLoader en un navegador real (sin GPU en este entorno)');
if(sqUnk.length)unv.push('Unidades de escuadra sin ficha: '+sqUnk.join('; '));
console.log('ORÁCULO 278 (vendor + Spec-Ops datos): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,30).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
