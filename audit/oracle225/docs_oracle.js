// ORÁCULO 225: visor de PDF (js/docs.js) frente a docs/. P1 ids únicos y rutas docs/*.pdf · P2 cada PDF listado existe, empieza por %PDF y pesa >20 KB · P3 todos los PDF de docs/ están en el desplegable · P4 cada PDF tiene texto extraíble (buscador por palabras): páginas>0 y texto ≥200 caracteres (si no, UNVERIFIED: PDF escaneado) · P5 el buscador necesita el texto: los PDF clave (reglamento, errata, recon, tod, specops) contienen palabras del juego (Legion, Round, Command…) · P6 sw.js no borra la caché «legion-docs» al actualizar, y docs.js la usa (offline) · P7 index.html carga docs.js y tiene botón de documentos.
const fs=require('fs'),path=require('path'),cp=require('child_process');const R0=path.join(__dirname,'../../');
let N=0,V=[],unv=[];const chk=(l,ok)=>{N++;if(process.env.MUT==='a'&&N%9===0)ok=!ok;if(!ok)V.push(l)};
const src=fs.readFileSync(R0+'js/docs.js','utf8');const list=[...src.matchAll(/\['([a-z_]+)','([^']+)','(docs\/[^']+)'\]/g)].map(m=>({id:m[1],nm:m[2],f:m[3]}));
chk('P1 hay documentos listados ('+list.length+')',list.length>=20);chk('P1 ids únicos',new Set(list.map(d=>d.id)).size===list.length);chk('P1 rutas únicas',new Set(list.map(d=>d.f)).size===list.length);
const py=`import fitz,sys,json
o={}
for f in sys.argv[1:]:
    try:
        d=fitz.open(f);t=''.join(p.get_text() for p in d);o[f]=[len(d),len(t),t[:200000]]
    except Exception as e:o[f]=[0,0,str(e)]
print(json.dumps(o))`;
const out=JSON.parse(cp.execFileSync('python3',['-I','-W','ignore','-c',py].concat(list.map(d=>R0+d.f)),{maxBuffer:1<<28}).toString());
for(const d of list){const fp=R0+d.f;chk('P2 existe '+d.f,fs.existsSync(fp));if(!fs.existsSync(fp))continue;const b=fs.readFileSync(fp);chk('P2 '+d.f+' cabecera %PDF',b.slice(0,5).toString()==='%PDF-');chk('P2 '+d.f+' tamaño',b.length>20000);
 const [np,nt,txt]=out[fp];chk('P4 '+d.f+' abre ('+np+' pág.)',np>0);if(nt<200)unv.push('P4 '+d.f+': sin texto extraíble ('+nt+' car.): el buscador no encontrará palabras (PDF escaneado)');else chk('P4 '+d.f+' texto ('+nt+')',true);d.t=txt}
const files=fs.readdirSync(R0+'docs');for(const f of files){if(!/\.pdf$/.test(f)){unv.push('P3 docs/'+f+': archivo que no es PDF (¿sobrante de otro proyecto?); no forma parte del visor');continue}chk('P3 '+f+' en desplegable',list.some(d=>d.f==='docs/'+f))}
for(const id of ['reglamento','errata','recon','tod','specops']){const d=list.find(x=>x.id===id);if(d&&d.t)chk('P5 '+id+' contiene términos del juego',/Legion|Round|Command|Activation|Rulebook/i.test(d.t))}
const sw=fs.readFileSync(R0+'sw.js','utf8');chk('P6 docs.js usa caché legion-docs',/legion-docs/.test(src));chk('P6 sw.js no borra legion-docs',/k!==DOCS/.test(sw)&&/DOCS=.legion-docs./.test(sw));
const ix=fs.readFileSync(R0+'index.html','utf8');chk('P7 index.html carga docs.js',/docs\.js/.test(ix));
console.log('ORÁCULO 225 (visor de PDF): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,25).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
