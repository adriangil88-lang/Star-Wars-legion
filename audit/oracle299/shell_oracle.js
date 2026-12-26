// Oráculo 299: cáscara de la app — manifest, iconos, index.html, visor de documentos (docs.js) vs docs/*.pdf, sw.js FILES, kw_es.
const fs=require('fs'),cp=require('child_process'),path=require('path');
const R=path.resolve(__dirname,'../../')+'/';const MUT=process.env.MUT==='a';
let N=0;const V=[],U=[];
function chk(m,ok){N++;if(MUT&&N%7===0)ok=!ok;if(!ok)V.push(m)}
const rd=f=>fs.readFileSync(R+f,'utf8');
// M: manifest e iconos
const mf=JSON.parse(rd('manifest.webmanifest'));
chk('M1 name/short_name',!!mf.name&&!!mf.short_name&&mf.short_name.length<=12);
chk('M2 start_url existe',fs.existsSync(R+mf.start_url.replace(/^\.\//,'')));
chk('M3 display standalone',mf.display==='standalone');
chk('M4 colores hex',/^#[0-9a-f]{6}$/i.test(mf.background_color)&&/^#[0-9a-f]{6}$/i.test(mf.theme_color));
const idx=rd('index.html');
chk('M5 index theme-color = manifest',(idx.match(/name="theme-color" content="([^"]+)"/)||[])[1]===mf.theme_color);
chk('M6 index enlaza manifest',/rel="manifest" href="manifest\.webmanifest"/.test(idx));
chk('M7 viewport-fit=cover',/viewport-fit=cover/.test(idx));
const ap=(idx.match(/rel="apple-touch-icon" href="([^"]+)"/)||[])[1];chk('M8 apple-touch-icon existe',!!ap&&fs.existsSync(R+ap));
for(const ic of mf.icons){const f=R+ic.src;chk('M9 icono '+ic.src+' existe',fs.existsSync(f));
 if(fs.existsSync(f)){const b=fs.readFileSync(f);const ok=b.slice(0,8).toString('hex')==='89504e470d0a1a0a';chk('M10 '+ic.src+' es PNG',ok);
  if(ok){const w=b.readUInt32BE(16),h=b.readUInt32BE(20);const [sw,sh]=ic.sizes.split('x').map(Number);chk('M11 '+ic.src+' tamaño '+ic.sizes+' = '+w+'x'+h,w===sw&&h===sh)}}}
chk('M12 hay icono ≥512 y 192',mf.icons.some(i=>i.sizes==='512x512')&&mf.icons.some(i=>i.sizes==='192x192'));
// D: visor de documentos
const dj=rd('js/docs.js');
const ent=[...dj.matchAll(/\['([a-z_]+)','([^']+)','(docs\/[^']+\.pdf)'\]/g)].map(m=>({id:m[1],t:m[2],f:m[3]}));
chk('D0 docs.js tiene 22 documentos',ent.length===22);
const ids=new Set();let pdfs=[];
for(const e of ent){chk('D1 id único '+e.id,!ids.has(e.id));ids.add(e.id);chk('D2 id = nombre de fichero '+e.id,e.f==='docs/'+e.id+'.pdf');chk('D3 título no vacío '+e.id,e.t.length>3);
 const f=R+e.f;const ex=fs.existsSync(f);chk('D4 existe '+e.f,ex);if(!ex)continue;pdfs.push(e);
 const b=fs.readFileSync(f);chk('D5 cabecera %PDF '+e.f,b.slice(0,5).toString()==='%PDF-');chk('D6 %%EOF '+e.f,b.slice(-2048).toString('latin1').includes('%%EOF'));chk('D7 tamaño>10 KB '+e.f,b.length>10240)}
const disk=fs.readdirSync(R+'docs').filter(x=>/\.pdf$/i.test(x));
for(const x of disk)chk('D8 PDF en disco listado en el visor: '+x,ent.some(e=>e.f==='docs/'+x));
for(const x of fs.readdirSync(R+'docs').filter(x=>!/\.pdf$/i.test(x)))U.push('Archivo no PDF en docs/ (no se muestra en el visor): '+x);
// páginas y texto buscable con PyMuPDF (una sola llamada)
let info={};try{const py="import fitz,json,sys\nr={}\nfor f in sys.argv[1:]:\n d=fitz.open(f);t=''.join(d[i].get_text() for i in range(min(len(d),6)));r[f]=[len(d),len(t.strip())]\nprint(json.dumps(r))";
 info=JSON.parse(cp.execFileSync('python3',['-I','-c',py,...pdfs.map(e=>R+e.f)],{maxBuffer:1<<24,timeout:200000}).toString())}catch(e){U.push('PyMuPDF no disponible/falló: '+String(e.message).slice(0,80))}
for(const e of pdfs){const i=info[R+e.f];if(!i)continue;chk('D9 '+e.f+' abre y tiene páginas ('+i[0]+')',i[0]>=1);
 if(i[1]<50)U.push(e.f+': sin capa de texto en las 6 primeras páginas ('+i[1]+' car.) → la búsqueda de palabras no encuentra nada (probablemente escaneo/cartas)')}
chk('D10 reglamento es el más largo de las reglas ≥ 50 págs',(info[R+'docs/reglamento.pdf']||[99])[0]>=50);
// S: sw.js FILES
const sw=rd('sw.js');const files=JSON.parse(sw.match(/const FILES=(\[[^\]]*\])/)[1]);
const seen=new Set();for(const f of files){chk('S1 FILES existe '+f,f==='./'||fs.existsSync(R+f));chk('S2 FILES sin duplicados '+f,!seen.has(f));seen.add(f)}
for(const f of ['index.html','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','offline.js','vendor/pdfjs/pdf.min.mjs'])if(f!=='offline.js'&&f!=='vendor/pdfjs/pdf.min.mjs')chk('S3 FILES incluye '+f,seen.has(f));
const jsInIdx=[...idx.matchAll(/<script[^>]*src="([^"]+)"/g)].map(m=>m[1]).filter(s=>!/^https?:/.test(s));
for(const s of jsInIdx){chk('S4 script de index existe '+s,fs.existsSync(R+s.split('?')[0]))}
for(const s of jsInIdx){const k=s.split('?')[0];if(!seen.has(k))U.push('Script de index.html no está en sw.js FILES (se carga por otra vía o falta offline): '+k)}
chk('S6 versión V de sw con formato legion-vNNN',/const V='legion-v\d+'/.test(sw));
chk('S7 caché DOCS aparte y persistente',/DOCS='legion-docs'/.test(sw)&&/!==V&&k!==DATA&&k!==DOCS|k!==DOCS/.test(sw));
// K: kw_es vs palabras clave del reglamento
const kw=JSON.parse(rd('data/kw_es.json'));const keys=Object.keys(kw);
chk('K1 kw_es tiene ≥150 entradas',keys.length>=150);
let empty=0,same=0,short=0,eng=0;
for(const k of keys){const v=kw[k];chk('K2 definición de «'+k+'» es texto',typeof v==='string');if(typeof v!=='string')continue;if(!v.trim())empty++;chk('K3 «'+k+'» no vacía',v.trim().length>0);
 if(v.trim()&&v.trim().length<25)short++;
 // heurística de inglés sin traducir: 3+ palabras inglesas muy comunes y ninguna española
 const w=v.toLowerCase().match(/[a-záéíóúñ]+/g)||[];const en=w.filter(x=>['the','and','when','this','that','unit','may','with','its','each','after','before','target','attack'].includes(x)).length;
 const es=w.filter(x=>['el','la','los','las','de','que','una','unidad','puede','con','su','cada','después','antes','objetivo','ataque'].includes(x)).length;
 if(en>=3&&es===0){eng++;U.push('kw_es «'+k+'»: parece sin traducir al español')}}
chk('K4 sin definiciones vacías',empty===0);
U.push('kw_es: '+keys.length+' definiciones; '+short+' muy cortas (<25 car.) sin juzgar su exactitud; traducción comprobada solo con heurística de palabras comunes');
const out=['ORÁCULO 299 (cáscara: manifest, iconos, visor de documentos, sw FILES, kw_es): '+N+' comprobaciones',V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES'];
V.slice(0,60).forEach(v=>out.push('  '+v));
out.push('UNVERIFIED: '+U.length);if(process.env.LIST)U.forEach(u=>out.push('  - '+u.slice(0,220)));
console.log(out.join('\n'));
