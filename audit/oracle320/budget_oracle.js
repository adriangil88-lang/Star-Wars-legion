// Oráculo 320: presupuestos de tamaño/rendimiento para iPhone (precaché, ficheros individuales, JS bloqueante del arranque, JSON de datos) y tamaño del sitio publicado
const fs=require('fs'),path=require('path'),cp=require('child_process');
const R=path.resolve(__dirname,'../../')+'/';const MUT=process.env.MUT==='a';
let N=0;const V=[],U=[];function chk(m,ok){N++;if(MUT&&N%13===0)ok=!ok;if(!ok)V.push(m)}
const sw=fs.readFileSync(R+'sw.js','utf8');const FILES=JSON.parse(sw.match(/const FILES=(\[[^\]]*\])/)[1]);
const size=f=>fs.statSync(R+f).size;
let tot=0;const big=[];
for(const f of FILES){if(f==='./')continue;const s=size(f);tot+=s;chk('B1 «'+f+'» ≤ 5 MB ('+(s/1e6).toFixed(2)+' MB)',s<=5e6);if(s>1e6)big.push(f+' '+(s/1e6).toFixed(2)+' MB')}
chk('B2 precaché total ≤ 40 MB ('+(tot/1e6).toFixed(1)+' MB; la cuota de Cache API en Safari/iOS es muy superior, pero la primera instalación debe ser razonable por red móvil)',tot<=40e6);
const html=fs.readFileSync(R+'index.html','utf8');
const scripts=[...html.matchAll(/<script[^>]+src="([^"]+)"[^>]*>/g)].map(m=>m[1]).filter(u=>!/^https?:/.test(u));
let blk=0;const lst=[];for(const u of scripts){const s=size(u);blk+=s;lst.push([s,u])}
lst.sort((a,b)=>b[0]-a[0]);
chk('J1 JS bloqueante del arranque (index.html, sin defer) ≤ 6 MB ('+(blk/1e6).toFixed(2)+' MB en '+scripts.length+' scripts)',blk<=6e6);
for(const [s,u] of lst)chk('J2 script «'+u+'» ≤ 4 MB ('+(s/1e6).toFixed(2)+' MB)',s<=4e6);
chk('J3 index.html ≤ 1 MB ('+(size('index.html')/1e6).toFixed(2)+' MB)',size('index.html')<=1e6);
for(const f of ['data/data.json','data/faq.json','data/rules.json','data/kw_es.json','data/specops.json'])chk('D1 «'+f+'» ≤ 2 MB y JSON válido',size(f)<=2e6&&!!JSON.parse(fs.readFileSync(R+f,'utf8')));
chk('D2 data.json se pide una sola vez en index.html',(html.match(/fetch\('data\/data\.json'\)/g)||[]).length<=1);
chk('D3 el SW no precachea ficheros > 5 MB duplicados (sin entradas repetidas)',new Set(FILES).size===FILES.length);
// versión de caché del sw cambia con el contenido (mk_sw): V presente
chk('V1 sw.js declara una versión de caché legion-vNNN',/const V='legion-v\d+'/.test(sw));
// sitio publicado
let site=0,cnt=0;try{const out=cp.execSync('git ls-files -z',{cwd:R,maxBuffer:1<<28});for(const f of out.toString().split('\0')){if(!f)continue;try{site+=fs.statSync(R+f).size;cnt++}catch(e){}}}catch(e){}
U.push('Tamaño de los ficheros versionados: '+(site/1e9).toFixed(2)+' GB en '+cnt+' ficheros (pack/img/models3d/docs son los grandes). GitHub Pages recomienda ≤ 1 GB de sitio publicado y limita el despliegue a 1 GB: NO se puede verificar desde aquí el estado del despliegue (la API de Pages está bloqueada); comprobar en Settings → Pages que el último despliegue es correcto');
U.push('JS bloqueante del arranque: '+(blk/1e6).toFixed(2)+' MB sin defer/async; mayor: '+lst.slice(0,3).map(x=>x[1]+' '+(x[0]/1e6).toFixed(2)+' MB').join(', ')+'; el tiempo real de análisis en iPhone no se mide aquí');
U.push('Ficheros del precaché > 1 MB: '+big.join('; '));
const out=['ORÁCULO 320 (presupuestos de tamaño y rendimiento): '+N+' comprobaciones',V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES'];V.slice(0,40).forEach(v=>out.push('  '+v));
out.push('UNVERIFIED: '+U.length);if(process.env.LIST)U.forEach(u=>out.push('  - '+u.slice(0,700)));console.log(out.join('\n'));
