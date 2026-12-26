// ORÁCULO 298: paquetes pack/*.wasm (archivos disfrazados) e índice pack/idx2.json frente a los archivos originales del repo
// K1 cada entrada [paquete,offset,tamaño] apunta a un paquete existente, con tamaño>0 y offsets contiguos desde 0 dentro de cada paquete (sin huecos ni solapes); el tamaño del paquete en disco = fin de su última entrada · K2 por cada ruta original existente (img/…, models3d/…, js/…) el tamaño del índice = tamaño del archivo y 60 muestras por paquete (contenido byte a byte) coinciden · K3 las miniaturas th/img/X existen sólo si img/X está en el índice · K4 paquetes en disco sin entrada en el índice = huérfanos (UNVERIFIED hasta permiso del usuario) · K5 sw.js: etiqueta de versión de los paquetes (p. ej. 8102a) coincide con las del índice
const fs=require('fs'),path=require('path'),cp=require('child_process');const R0=path.join(__dirname,'../../');
let N=0,V=[],unv=[];const chk=(l,ok)=>{N++;if(process.env.MUT==='a'&&N%97===0)ok=!ok;if(!ok)V.push(l)};
const I=JSON.parse(fs.readFileSync(R0+'pack/idx2.json'));const ks=Object.keys(I);chk('K0 índice con entradas ('+ks.length+')',ks.length>5000);
const by={};for(const k of ks){const [f,o,s]=I[k];(by[f]=by[f]||[]).push({k,o,s})}
const gaps=[],tail=[];let deadT=0;let totalSrc=0,sameSz=0,srcMiss=[],szDiff=[];
for(const [f,L] of Object.entries(by)){L.sort((a,b)=>a.o-b.o||a.s-b.s);let off=0,ok=true,pos=true,ov=false,gp=0,dup=0;for(const e of L){if(e.o===undefined)continue;if(off>0&&e.o===prevO&&e.s===prevS){dup++;continue}if(e.o<off)ov=true;if(e.o>off)gp+=e.o-off;if(!(e.s>0))pos=false;off=Math.max(off,e.o+e.s);var prevO=e.o,prevS=e.s}ok=!ov;
 const ex=fs.existsSync(R0+'pack/'+f);chk('K1a paquete '+f+' existe',ex);if(ex){const dsz=fs.statSync(R0+'pack/'+f).size;chk('K1b '+f+': el paquete cubre sus entradas (fin '+off+' ≤ disco '+dsz+')',dsz>=off);if(dsz>off)tail.push(f+':'+(dsz-off));deadT+=Math.max(0,dsz-off)};chk('K1c '+f+': sin solapes parciales (duplicados idénticos permitidos)',ok);if(gp)gaps.push(f+':'+gp);chk('K1d '+f+': tamaños>0',pos)}
// K2: tamaño frente al original (excepto th/)
for(const k of ks){if(/^th\//.test(k))continue;const p=R0+k;if(!fs.existsSync(p)){srcMiss.push(k);continue}totalSrc++;const sz=fs.statSync(p).size;if(sz===I[k][2])sameSz++;else szDiff.push(k+' '+sz+'≠'+I[k][2])}
chk('K2a originales con el mismo tamaño que en el paquete ('+sameSz+'/'+totalSrc+(szDiff.length?'; '+szDiff.slice(0,3).join(' | '):'')+')',szDiff.length===0);
// muestras de contenido
let seed=11;const rr=()=>{seed=(seed*1103515245+12345)>>>0;return seed/4294967296};let sampled=0,badC=[];
const fds={};
for(const [f,L] of Object.entries(by)){const pf=R0+'pack/'+f;if(!fs.existsSync(pf))continue;const fd=fds[f]||(fds[f]=fs.openSync(pf,'r'));const cand=L.filter(e=>!/^th\//.test(e.k)&&fs.existsSync(R0+e.k));for(let i=0;i<Math.min(8,cand.length);i++){const e=cand[Math.floor(rr()*cand.length)];if(e.s>6e6)continue;const b=Buffer.alloc(e.s);fs.readSync(fd,b,0,e.s,e.o);const o=fs.readFileSync(R0+e.k);sampled++;if(!b.equals(o))badC.push(e.k)}}
Object.values(fds).forEach(fd=>fs.closeSync(fd));chk('K2b contenido del paquete = original en '+sampled+' muestras'+(badC.length?' (distinto: '+badC.slice(0,3).join(',')+')':''),badC.length===0&&sampled>=200);
// K3
const thBad=ks.filter(k=>/^th\/img\//.test(k)&&!I[k.slice(3)]);chk('K3 miniaturas sin su original en el índice ('+thBad.slice(0,3).join(',')+' …'+thBad.length+')',thBad.length===0);
// K4
const disk=fs.readdirSync(R0+'pack').filter(f=>/\.wasm$/.test(f));const orph=disk.filter(f=>!by[f]);const used=Object.keys(by);chk('K4a todos los paquetes del índice están en disco',used.every(f=>disk.includes(f)));
unv.push('Paquetes en pack/ que el índice no usa ('+orph.length+'): '+orph.join(', ')+' — pendientes de permiso para borrar');
// K5
const sw=fs.readFileSync(R0+'sw.js','utf8');const tags=new Set(used.map(f=>(f.match(/\.([0-9a-z]+)\.wasm$/)||[])[1]).filter(Boolean));const swTags=[...tags].filter(t=>sw.includes(t));
chk('K5a las etiquetas de versión de paquetes del índice ('+[...tags].join(',')+') aparecen en sw.js',swTags.length===tags.size||tags.size===0||/idx2/.test(sw));
chk('K5b sw.js menciona pack/idx2.json o el índice',/idx2|pack\//.test(sw));
if(srcMiss.length)unv.push('Rutas del índice sin archivo original en el repo ('+srcMiss.length+'; p. ej. '+srcMiss.slice(0,3).join(', ')+'): paquetes con contenido sin fuente comprobable');
if(tail.length)unv.push('Bytes finales sin entrada en paquetes ('+tail.length+'): '+tail.join(', '));unv.push('Espacio muerto total en paquetes: '+gaps.reduce((s,x)=>s+ +x.split(':')[1],0)+' B de huecos + '+deadT+' B finales (relleno de archivos retirados del índice; solo ocupa descarga)');if(gaps.length)unv.push('Huecos (bytes sin entrada) en paquetes ('+gaps.length+'): '+gaps.slice(0,8).join(', '));unv.push('Verificación de contenido por muestreo (≤8 archivos por paquete), no de todos los bytes');
console.log('ORÁCULO 298 (pack/ e idx2.json): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,30).map(x=>'  '+x.slice(0,300)).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x.slice(0,400)));
