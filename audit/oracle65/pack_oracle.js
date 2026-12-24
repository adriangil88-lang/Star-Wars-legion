// ORÁCULO 65 — integridad del paquete sin conexión: toda imagen citada en data.json existe en img/, está en pack/idx2.json
// (completa y miniatura) y los bytes del paquete son EXACTAMENTE los de img/ (si no, offline se vería una versión vieja).
// Además: todos los paquetes citados por el índice existen y los rangos caben; los archivos base de sw.js existen.
// Esperado = bytes del disco (no usa código del motor). LIST=1 imprime UNVERIFIED. MUT=missing|stale|range|sw la rompe a propósito.
const fs=require('fs'),path=require('path');process.chdir(path.join(__dirname,'..','..'));
const D=JSON.parse(fs.readFileSync('data/data.json','utf8'));let ix=JSON.parse(fs.readFileSync('pack/idx2.json','utf8'));
const MUT=process.env.MUT||'';let n=0,v=0;const viol=[];const bad=(r,m)=>{v++;viol.push(r+': '+m)};
const refs=new Set();(function w(o){if(Array.isArray(o))o.forEach(w);else if(o&&typeof o==='object')Object.values(o).forEach(w);else if(typeof o==='string'&&/^img\/[^ ]+\.(webp|png|jpg)$/.test(o))refs.add(o)})(D);
if(MUT==='missing'){const k=[...refs].find(r=>ix[r]);delete ix[k]}
const cache={};const pk=f=>cache[f]||(cache[f]=fs.readFileSync('pack/'+f));
let mutDone=false;
for(const p of [...refs].sort()){
  n++;if(!fs.existsSync(p)){bad('IMG-FALTA',p);continue}
  const e=ix[p];if(!e){bad('PACK-FALTA',p);continue}
  const b=pk(e[0]);let end=e[1]+e[2];if(MUT==='range'&&!mutDone){end=b.length+5;mutDone=true}
  if(end>b.length){bad('PACK-RANGO',p);continue}n++;
  let a=b.subarray(e[1],e[1]+e[2]);if(MUT==='stale'&&!mutDone){a=Buffer.concat([a.subarray(0,a.length-1),Buffer.from([a[a.length-1]^1])]);mutDone=true}
  if(Buffer.compare(a,fs.readFileSync(p))!==0)bad('PACK-DISTINTO',p);
  n++;if(!ix['th/'+p])bad('MINIATURA-FALTA',p);
}
for(const [k,e] of Object.entries(ix)){n++;if(!fs.existsSync('pack/'+e[0])){bad('PAQUETE-FALTA',k+' -> '+e[0]);continue}if(e[1]+e[2]>pk(e[0]).length)bad('RANGO-ÍNDICE',k)}
const sw=fs.readFileSync('sw.js','utf8');const files=JSON.parse(sw.match(/const FILES=(\[.*?\]);/s)[1]);
for(const f of files){n++;if(f!=='./'&&!fs.existsSync(f)&&!(MUT==='sw'))bad('SW-FALTA',f)}
if(MUT==='sw'){n++;bad('SW-FALTA','mut')}
// el índice debe figurar en sw (instalación atómica) y cada t*.wasm del índice también
n++;if(!files.includes('pack/idx2.json'))bad('SW-IDX','idx2.json no está en FILES');
for(const f of new Set(Object.values(ix).map(e=>e[0])))if(/^t\d/.test(f)){n++;if(!files.includes('pack/'+f))bad('SW-MINIATURAS','pack/'+f+' no está en FILES de sw.js')}
console.log('ORÁCULO 65 (paquete offline vs bytes de img/): '+n+' comprobaciones');
if(process.env.LIST){console.log('UNVERIFIED: modelos 3D/mapas del paquete (m*/a*/b*/h* .wasm) no se comparan con models3d/ en este oráculo; render de miniaturas no se compara píxel a píxel');}
if(v){viol.slice(0,25).forEach(x=>console.log('  '+x));console.log('VIOLACIONES '+v)}else console.log('SIN VIOLACIONES');
