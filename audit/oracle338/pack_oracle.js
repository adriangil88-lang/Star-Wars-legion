// Oráculo 338: pack/idx2.json (ruta → [paquete, offset, longitud]) vs los paquetes reales y los archivos sueltos
const fs=require('fs'),path=require('path');const R=path.resolve(__dirname,'../..');
const MUT=process.env.MUT==='a';let N=0;const V=[];const U=[];
function chk(m,ok){N++;if(MUT&&N%997===0)ok=!ok;if(!ok)V.push(m)}
const idx=JSON.parse(fs.readFileSync(R+'/pack/idx2.json','utf8'));const keys=Object.keys(idx);
const size={},fd={};const open=f=>fd[f]??(fd[f]=fs.openSync(R+'/pack/'+f,'r'));const sz=f=>size[f]??(size[f]=fs.statSync(R+'/pack/'+f).size);
const by={};let cmp=0,magic=0,miss=0;
for(const k of keys){const [f,o,l]=idx[k];
 chk(k+': entrada [paquete,offset,longitud] bien formada',typeof f==='string'&&Number.isInteger(o)&&Number.isInteger(l)&&o>=0&&l>0);
 if(!fs.existsSync(R+'/pack/'+f)){chk(k+': existe el paquete '+f,false);continue}
 chk(k+': dentro del paquete (offset+longitud ≤ tamaño)',o+l<=sz(f));(by[f]=by[f]||[]).push([o,l,k])}
// solapes dentro de cada paquete
let ov=0,dup=0;for(const f in by){const a=by[f].sort((x,y)=>x[0]-y[0]||x[1]-y[1]);for(let i=1;i<a.length;i++){const p=a[i-1];if(a[i][0]===p[0]&&a[i][1]===p[1]){dup++;continue} // mismo rango = contenido deduplicado (varias rutas, mismo archivo)
 if(a[i][0]<p[0]+p[1]){ov++;chk(f+': '+a[i][2]+' solapa parcialmente '+p[2],false)}}}chk('sin solapes parciales entre entradas de un mismo paquete',ov===0);U.push(dup+' rutas comparten exactamente el mismo rango que otra (contenido deduplicado)');
// contenido = archivo suelto; cabeceras mágicas
const MG={webp:b=>b.slice(0,4).toString()==='RIFF'&&b.slice(8,12).toString()==='WEBP',png:b=>b.slice(1,4).toString()==='PNG',jpg:b=>b[0]===0xff&&b[1]===0xd8,jpeg:b=>b[0]===0xff&&b[1]===0xd8,glb:b=>b.slice(0,4).toString()==='glTF',json:b=>/^\s*[\[{]/.test(b.slice(0,20).toString()),pdf:b=>b.slice(0,4).toString()==='%PDF'};
for(const k of keys){const [f,o,l]=idx[k];if(!by[f]||o+l>sz(f))continue;const ext=k.split('.').pop().toLowerCase();
 const head=Buffer.alloc(Math.min(l,32));fs.readSync(open(f),head,0,head.length,o);if(MG[ext]){magic++;chk(k+': cabecera de '+ext+' correcta',MG[ext](head))}
 const orig=R+'/'+k;if(fs.existsSync(orig)){const st=fs.statSync(orig);cmp++;chk(k+': longitud = tamaño del archivo suelto',st.size===l);if(st.size===l){const a=Buffer.alloc(l);fs.readSync(open(f),a,0,l,o);chk(k+': contenido idéntico al archivo suelto',a.equals(fs.readFileSync(orig)))}}else miss++}
const inIdx=new Set(Object.values(idx).map(v=>v[0]));const orph=fs.readdirSync(R+'/pack').filter(f=>/\.wasm$/.test(f)&&!inIdx.has(f));
if(orph.length)U.push(orph.length+' paquetes en pack/ no referenciados por idx2.json ('+(orph.reduce((s,f)=>s+fs.statSync(R+'/pack/'+f).size,0)/1e6).toFixed(1)+' MB): '+orph.slice(0,4).join(', ')+'…');
U.push(miss+' entradas sin archivo suelto equivalente (miniaturas th/…, solo existen dentro del paquete): su contenido solo se valida por cabecera mágica');
console.log('ORÁCULO 338 (pack/idx2.json vs paquetes): '+N+' comprobaciones ('+keys.length+' entradas, '+cmp+' comparadas con el archivo suelto, '+magic+' cabeceras)');
console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,10).forEach(x=>console.log(' ',x));console.log('UNVERIFIED: '+U.length);if(process.env.LIST)U.forEach(u=>console.log('  - '+u));
