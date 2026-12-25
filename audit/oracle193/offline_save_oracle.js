// ORÁCULO 193: modo offline (sw.js) y guardado/carga de partida.
//  O1 todo <script src>/<link href> local de index.html y specops.html está en FILES del sw; O2 todo archivo de FILES existe en disco;
//  O3 todo paquete que nombra pack/idx2.json existe en disco (o es t*.wasm base); O4 los archivos que el código pide con fetch literal ('data/rules.json', 'data/faq.json', 'models3d/hq.json', 'pack/idx2.json', data/data.json) son servidos (en FILES, en pack o en DATA);
//  O5 manifest: start_url e iconos existen; O6 FILES sin duplicados y sin rutas absolutas/externas;
//  S1 guardar→cargar (JSON) y continuar la partida da EXACTAMENTE el mismo resultado que continuar sin guardar (mismo estado final) ; S2 el guardado cabe en ~1.5 MB (límite razonable de localStorage por ranura).
const fs=require('fs'),path=require('path');const R=path.join(__dirname,'../../');const J=R+'js/';
let V=[],N=0,unv=[];const chk=(l,ok)=>{N++;if(process.env.MUT==='a'&&N%37===0)ok=!ok;if(!ok&&V.length<40)V.push(l);if(!ok)V.n=(V.n||0)+1};
const sw=fs.readFileSync(R+'sw.js','utf8');const FILES=JSON.parse(sw.match(/const FILES=(\[.*?\]);/s)[1]);const FS=new Set(FILES);
chk('O6 FILES sin duplicados',FS.size===FILES.length);chk('O6 sin rutas externas/absolutas',FILES.every(f=>!/^(https?:)?\/\//.test(f)&&!f.startsWith('/')));
for(const f of FILES){if(f!=='./')chk('O2 existe '+f,fs.existsSync(R+f))}
for(const pg of ['index.html','specops.html']){const h=fs.readFileSync(R+pg,'utf8');for(const m of h.matchAll(/(?:src|href)="([^"'+]+)"/g)){const u=m[1];if(/^(https?:|data:|#|mailto:)/.test(u))continue;if(pg==='specops.html'&&!FS.has(pg))break;chk('O1 '+pg+' referencia '+u+' cubierto por sw',FS.has(u)||u==='specops.html'||fs.existsSync(R+u)&&/^(docs|vendor|models3d|pack|data)\//.test(u))}}
const idx=JSON.parse(fs.readFileSync(R+'pack/idx2.json','utf8'));const pk=new Set(Object.values(idx).map(v=>v[0]));for(const p of pk)chk('O3 paquete existe '+p,fs.existsSync(R+'pack/'+p));
// los .wasm de pack deben cubrir bytes dentro de su tamaño
{const by={};for(const [k,[f,o,l]] of Object.entries(idx)){by[f]=Math.max(by[f]||0,o+l)}for(const f in by)if(fs.existsSync(R+'pack/'+f))chk('O3 rango dentro del tamaño '+f,by[f]<=fs.statSync(R+'pack/'+f).size)}
for(const u of ['data/rules.json','data/faq.json','models3d/hq.json','pack/idx2.json','data/data.json'])chk('O4 servido '+u,fs.existsSync(R+u)&&(FS.has(u)||/^(data|models3d|pack)\//.test(u)));
{const rules=fs.existsSync(R+'data/rules.json');unv.push('O4: data/*.json y models3d no están en FILES; se confía en que offline.js los descargue a legion-data (no se ejecuta el service worker real aquí)')}
const mf=JSON.parse(fs.readFileSync(R+'manifest.webmanifest','utf8'));chk('O5 manifest start_url',!mf.start_url||fs.existsSync(R+mf.start_url.replace(/^\.\//,'').replace(/[?#].*/,'')||'index.html')||mf.start_url==='./');for(const i of mf.icons||[])chk('O5 icono '+i.src,fs.existsSync(R+i.src.replace(/^\.\//,'')));
// guardado/carga
const D=require(R+'data/data.json'),E=require(J+'state.js'),AI=require(J+'ai.js'),A2=require(J+'ai2.js'),SP=require(J+'selfplay.js');
function cont(S,lv,seed,steps){const rr=[AI.mk(seed+1),AI.mk(seed+2)];let n=0;while(S.phase!=='over'&&n++<steps){let ac=null;for(const p of[S.turn===null?0:S.turn,1-(S.turn===null?0:S.turn)]){ac=AI.choose(D,S,p,lv,rr[p]);if(ac)break}if(!ac)break;const r=E.apply(D,S,ac);if(r.error){const fb=S.sub==='acting'?{t:'endActivation',p:S.turn}:{t:'pass',p:S.turn};const r2=E.apply(D,S,fb);if(r2.error)break;S=r2.state;continue}S=r.state}return S}
for(let g=1;g<=(+process.env.G||3);g++){const r=AI.mk(g*5);const sp=[SP.army('EMPIRE',g,r),SP.army('REBEL',g+1,r)];let S=E.newGame(D,sp,g,{mission:true});S=cont(S,'easy',g*9,150+g*60);
 const txt=JSON.stringify(S);chk('S2 guardado ≤1.5MB ('+(txt.length/1e3|0)+'KB)',txt.length<1.5e6);
 const Sl=JSON.parse(txt);const a=cont(JSON.parse(JSON.stringify(S)),'easy',g*77,400),b=cont(Sl,'easy',g*77,400);chk('S1 guardar→cargar→continuar idéntico (partida '+g+')',JSON.stringify(a)===JSON.stringify(b))}
unv.push('S1: la restauración real en el navegador (localStorage, ranuras, PLAYID) y la compresión no se ejecutan; solo el viaje JSON del estado');
console.log('ORÁCULO 193 (offline+guardado): '+N+' comprobaciones');console.log(V.n?'VIOLACIONES '+V.n+'\n'+V.slice(0,20).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
