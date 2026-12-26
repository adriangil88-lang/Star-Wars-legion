// Oráculo 314: todo recurso local que la app pide (fetch/import/script/link/Worker/img literal) está en el precaché de sw.js (clase del bug #37)
const fs=require('fs'),path=require('path');
const R=path.resolve(__dirname,'../../')+'/';const MUT=process.env.MUT==='a';
let N=0;const V=[],U=[];function chk(m,ok){N++;if(MUT&&N%43===0)ok=!ok;if(!ok)V.push(m)}
const sw=fs.readFileSync(R+'sw.js','utf8');
const FILES=new Set(JSON.parse(sw.match(/const FILES=(\[[^\]]*\])/)[1]));
chk('F0 FILES con ≥60 entradas',FILES.size>=60);
const norm=p=>p.replace(/^\.\//,'').replace(/\?.*$/,'').replace(/#.*$/,'');
const isLocal=u=>u&&/\.[a-z0-9]+$/i.test(u)&&!/^(https?:|data:|blob:|\/\/|mailto:|javascript:)/.test(u)&&!/[+`${}]/.test(u);
const srcFiles=['index.html','specops.html',...fs.readdirSync(R+'js').filter(f=>/\.js$/.test(f)&&!/\.test\.js$/.test(f)&&!/^(selfplay|train|trainworker)\.js$/.test(f)).map(f=>'js/'+f),'sw.js'];
const refs=new Map();function add(u,from,kind){u=norm(u);if(!isLocal(u))return;if(!refs.has(u))refs.set(u,new Set());refs.get(u).add(from+':'+kind)}
for(const f of srcFiles){const s=fs.readFileSync(R+f,'utf8');
 for(const m of s.matchAll(/fetch\(\s*['"]([^'"]+)['"]\s*[,)]/g))add(m[1],f,'fetch');
 for(const m of s.matchAll(/<script[^>]+src=["']([^"']+)["']/g))add(m[1],f,'script');
 for(const m of s.matchAll(/<link[^>]+href=["']([^"']+)["']/g))add(m[1],f,'link');
 for(const m of s.matchAll(/(?:^|[^\w.])import\s*(?:\(|[^'"(]*from\s*)\s*['"](\.{0,2}\/?[^'"]+\.(?:js|mjs))['"]/g)){let u=m[1];if(f.startsWith('js/')&&/^\.\//.test(u))u='js/'+u.slice(2);else if(f.startsWith('js/')&&!/^\.\.\//.test(u)&&!u.startsWith('vendor')&&!u.startsWith('js/'))u='js/'+u;add(u.replace(/^\.\.\//,''),f,'import')}
 for(const m of s.matchAll(/new Worker\(\s*['"]([^'"]+)['"]/g))add(m[1],f,'worker');
 for(const m of s.matchAll(/(?:src|href)=["']((?:img|icons|js|vendor|models3d|data|docs)\/[^"']+)["']/g))add(m[1],f,'attr')}
chk('R0 se encontraron ≥25 referencias locales',refs.size>=25);
const missing=[],extra=[];
for(const [u,from] of refs){
 chk('R1 el recurso «'+u+'» existe en disco',fs.existsSync(R+u)||u==='');
 const inSW=FILES.has(u)||FILES.has('./'+u)||(u===''&&FILES.has('./'));
 // pack/* y fotos grandes se cachean a demanda (runtime); no exigimos precaché
 const lazy=/^(pack\/|img\/|docs\/|models3d\/(?!map\.json|hq\.json)|icons\/(?!icon-))/.test(u);
 if(lazy){chk('R2 «'+u+'» (carga a demanda) existe',fs.existsSync(R+u));continue}
 chk('R2 el recurso «'+u+'» ('+[...from].join(', ')+') está en el precaché de sw.js',inSW);if(!inSW)missing.push(u)}
// pesos de IA aprendidos de Spec-Ops: cada misión entrenada (data/specops_ai_<misión>.json) se carga en specops.html y está precacheada
const soHtml=fs.readFileSync(R+'specops.html','utf8');const SO=require(R+'js/specops.js');const W0=SO.AI.W0;
for(const f of fs.readdirSync(R+'data').filter(f=>/^specops_ai_[a-z]+\.json$/.test(f))){const mis=f.replace(/^specops_ai_|\.json$/g,'');
 chk('W1 '+f+' se pide en specops.html',soHtml.includes("'data/"+f+"'"));chk('W2 '+f+' está en el precaché',FILES.has('data/'+f));
 const d=JSON.parse(fs.readFileSync(R+'data/'+f,'utf8'));chk('W3 '+f+': ambusher (peso del rival IA, asiento 1) tiene pesos finitos de W0',d.ambusher&&Object.keys(d.ambusher).length>10&&Object.entries(d.ambusher).every(([k,v])=>Number.isFinite(v)&&(k in W0||k==='eps'||k==='net'||/^ld/.test(k))));
 chk('W4 specops.html usa los pesos de la misión «'+mis+'» para el rival IA',mis==='vehicle'?/MS==='vehicle'\)\{AIW=WV\}/.test(soHtml):new RegExp('AIM\\[MS\\]&&AIM\\[MS\\]\\.ambusher').test(soHtml)&&soHtml.includes('AIM.'+mis+'='))}
// al revés: los .js y .json de FILES que nadie referencia
const referenced=new Set(refs.keys());let unref=[];
for(const f of FILES){if(!/\.(js|json)$/.test(f))continue;chk('R3 «'+f+'» del precaché existe',fs.existsSync(R+f));if(!referenced.has(f)&&!/^(vendor\/|sw\.js)/.test(f))unref.push(f)}
// scripts de index.html y specops.html todos en FILES
for(const h of ['index.html','specops.html']){const s=fs.readFileSync(R+h,'utf8');for(const m of s.matchAll(/<script[^>]+src=["']([^"']+)["']/g)){const u=norm(m[1]);if(isLocal(u))chk('H1 '+h+' script «'+u+'» en precaché',FILES.has(u))}}
chk('H2 specops.html y su 3D están en el precaché',FILES.has('specops.html'));
U.push('Ficheros .js/.json del precaché sin referencia literal en el código (cargados por nombre dinámico o heredados): '+unref.length+(unref.length?' → '+unref.join(', '):''));
U.push('Rutas construidas dinámicamente (con +, plantillas o variables: p. ej. pack/'+"'+e[0]"+', BASE+…) no se analizan; las cubren oráculos 298–300');
U.push('Ficheros de datos sin usar por la app y fuera del precaché (herramientas): '+['data/so_dups.json','data/map_photos.json','data/ai_brain.json'].filter(f=>fs.existsSync(R+f)&&!referenced.has(f)&&!FILES.has(f)).join(', '));
const out=['ORÁCULO 314 (recursos locales pedidos vs precaché de sw.js): '+N+' comprobaciones',V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES'];V.slice(0,40).forEach(v=>out.push('  '+v));
out.push('UNVERIFIED: '+U.length);if(process.env.LIST)U.forEach(u=>out.push('  - '+u.slice(0,800)));console.log(out.join('\n'));
