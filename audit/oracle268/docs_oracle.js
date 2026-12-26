// ORÁCULO 268: visor de documentos (js/docs.js) y los PDF de docs/
// L1 cada entrada de DOCS apunta a un PDF que existe, con cabecera %PDF y marca %%EOF al final · L2 ids y títulos únicos; ningún PDF de docs/ queda sin listar (no se podría consultar) y ninguno listado falta · L3 norm(): quita acentos y mayúsculas (búsqueda sin acentos) con casos de prueba reales (á é í ó ú ü ñ, mayúsculas, ß)
// L4 todos los PDF abren con PyMuPDF, ≥1 página, sin cifrar · L5 tienen capa de texto (si no, el buscador no encuentra nada): por documento páginas con texto / muestra; sin texto → UNVERIFIED (se necesitaría OCR) · L6 tamaño total ≤ 250 MB y ninguno > 60 MB (descarga entera antes de abrir, cuota de caché en iOS)
// L7 el id del desplegable es seguro como atributo (solo [a-z_0-9]) · L8 los títulos no tienen HTML ni comillas (se inyectan con innerHTML)
const fs=require('fs'),path=require('path'),cp=require('child_process');const R=path.join(__dirname,'../../');
let N=0,V=[],unv=[];const chk=(l,ok)=>{N++;if(process.env.MUT==='a'&&N%7===0)ok=!ok;if(!ok)V.push(l)};
const src=fs.readFileSync(R+'js/docs.js','utf8');const ents=[...src.matchAll(/\['([a-z_0-9]+)','([^']+)','(docs\/[^']+\.pdf)'\]/g)].map(m=>({id:m[1],t:m[2],f:m[3]}));
chk('L2 entradas leídas '+ents.length,ents.length>=20);
const ids=ents.map(e=>e.id),ts=ents.map(e=>e.t);chk('L2 ids duplicados',new Set(ids).size===ids.length);chk('L2 títulos duplicados',new Set(ts).size===ts.length);
for(const e of ents){chk('L7 id no seguro '+e.id,/^[a-z_0-9]+$/.test(e.id));chk('L8 título con HTML/comillas '+e.t,!/[<>"&]/.test(e.t));const p=R+e.f;const ex=fs.existsSync(p);chk('L1 falta '+e.f,ex);if(!ex)continue;const b=fs.readFileSync(p);chk('L1 sin cabecera %PDF '+e.f,b.slice(0,5).toString()==='%PDF-');chk('L1 sin %%EOF final '+e.f,b.slice(-1100).toString('latin1').includes('%%EOF'));chk('L6 '+e.f+' pesa '+(b.length/1e6).toFixed(1)+' MB > 60',b.length<=60e6)}
const onDisk=fs.readdirSync(R+'docs').filter(f=>/\.pdf$/i.test(f));const listed=new Set(ents.map(e=>path.basename(e.f)));
const unl=onDisk.filter(f=>!listed.has(f));chk('L2 PDF en docs/ sin listar en el visor: '+unl.join(','),unl.length===0);
chk('L6 total docs',onDisk.reduce((s,f)=>s+fs.statSync(R+'docs/'+f).size,0)<=250e6);
// L3 norm
const nl=/const norm=([^\n]+)\n/.exec(src);let norm;try{norm=eval(nl[1].replace(/;$/,''))}catch(e){}chk('L3 norm no evaluable',typeof norm==='function');
if(norm){const T=[['Árbol Ñandú','arbol nandu'],['ÉÍÓÚ üÜ','eiou uu'],['Reagrupación','reagrupacion'],['Strauß','strauß'],['Dodge','dodge'],['Ataque ÁÉ','ataque ae']];for(const [a,b] of T)chk('L3 norm("'+a+'")='+norm(a)+' ≠ '+b,norm(a)===b)}
// L4/L5 PyMuPDF
const py=`import fitz,json,sys,os
out={}
for f in sys.argv[1:]:
  try:
    d=fitz.open(f);n=len(d);s=range(0,n,max(1,n//12));t=sum(1 for i in s if len(d[i].get_text().strip())>20)
    out[os.path.basename(f)]=[n,t,len(list(s)),d.is_encrypted]
  except Exception as e: out[os.path.basename(f)]=[0,0,0,str(e)]
print(json.dumps(out))`;
let info={};try{info=JSON.parse(cp.execFileSync('python3',['-W','ignore','-c',py,...onDisk.map(f=>R+'docs/'+f)],{encoding:'utf8',maxBuffer:1e7,timeout:240000}).trim().split('\n').pop())}catch(e){unv.push('PyMuPDF no disponible o falló: '+e.message.slice(0,80))}
const notext=[];for(const f of onDisk){const i=info[f];if(!i)continue;chk('L4 '+f+' no abre: '+i[3],i[0]>=1&&i[3]===false);if(i[0]>=1&&i[1]===0)notext.push(f+' ('+i[0]+' págs)')}
if(notext.length)unv.push('L5 PDF sin capa de texto (el buscador no encuentra nada dentro; haría falta OCR): '+notext.join(', '));
unv.push('no se ejecuta pdf.js en un navegador: render, resaltado de resultados, gestos táctiles y la descarga en la caché legion-docs no se prueban; la búsqueda global ("todos") sobre ~'+Object.values(info).reduce((s,i)=>s+i[0],0)+' páginas no se mide en tiempo');
console.log('ORÁCULO 268 (visor de PDF): '+N+' comprobaciones; '+onDisk.length+' PDF');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,30).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
