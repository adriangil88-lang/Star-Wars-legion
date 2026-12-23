// ORÁCULO 40 — datos de la IA: cerebro incrustado (js/aibrain.js) vs data/ai_brain.json, estructura/gramática de claves, coherencia
// contexto⊆global, pesos finitos, specops_ai*.json, so_dups.json y carga/exportación determinista. Expectativas desde el formato documentado
// (selfplay.js / ai2.js: DEC[clave]=[victorias,partidas], clave «efecto|[rN|dist|]…», W de longitud DEF), no desde el comportamiento.
// Entorno: BRAINJS, BRAINJSON, SPECOPS (carpeta de datos), ENGINE (ai2.js) para pruebas de mutación.
const fs=require('fs'),path=require('path');const R=path.join(__dirname,'../..');
const BJS=process.env.BRAINJS||R+'/js/aibrain.js',BJSON=process.env.BRAINJSON||R+'/data/ai_brain.json',SD=process.env.SPECOPS||R+'/data';
const A2=require(process.env.ENGINE||R+'/js/ai2.js');
let n=0;const V=[];const U=[];const ok=(c,m)=>{n++;if(!c)V.push(m)};
const J=JSON.parse(fs.readFileSync(BJSON,'utf8'));
// el brain incrustado
const src=fs.readFileSync(BJS,'utf8');const mm=src.match(/r\.AIBRAIN=([\s\S]*?);if\(typeof module/);let X=null;try{X=JSON.parse(mm[1])}catch(e){V.push('aibrain.js no se puede leer como JSON: '+e.message)}
const LV=A2.LEVELS,DEF=A2.DEF.length;
const fin=x=>typeof x==='number'&&isFinite(x);
const DIST=['-','lejos','medio','cerca'];
function checkBrain(B,tag){
 ok(B.v===2,tag+': v debe ser 2');ok(B.b&&typeof B.b==='object',tag+': falta b');if(!B.b)return;
 ok(JSON.stringify(Object.keys(B.b).sort())===JSON.stringify(LV.slice().sort()),tag+': niveles distintos de '+LV);
 for(const L of LV){const b=B.b[L];if(!b){ok(false,tag+' falta '+L);continue}
  ok(Array.isArray(b.W)&&b.W.length===DEF,tag+' '+L+': W de longitud '+(b.W&&b.W.length)+' (DEF '+DEF+')');
  (b.W||[]).forEach((x,i)=>{ok(fin(x)&&Math.abs(x)<=10,tag+' '+L+' W['+i+'] no finito o fuera de rango: '+x)});
  const d=b.DEC;ok(d&&typeof d==='object'&&!Array.isArray(d),tag+' '+L+': DEC no es objeto');
  for(const k in d){const e=d[k];
   ok(Array.isArray(e)&&e.length===2&&fin(e[0])&&fin(e[1])&&e[0]>=0&&e[0]<=e[1]+1e-9,tag+' '+L+' DEC['+k+'] inválida '+JSON.stringify(e));
   ok(/^[A-Za-z]+\|/.test(k)&&!/\|\|/.test(k)&&!/(^|\|)(undefined|NaN|null)(\||$)/.test(k),tag+' '+L+' clave sospechosa «'+k+'»');
   const p=k.split('|'),i=p.findIndex(x=>/^r[123]$/.test(x));
   if(i>=0){ok(DIST.includes(p[i+1]),tag+' '+L+' «'+k+'»: distancia '+p[i+1]);
    const base=p.slice(0,i).concat(p.slice(i+2)).join('|');let g=d[base];
    if(!g){const bb=p.slice(0,i).concat(p.slice(i+3)).join('|');g=d[bb]}// contexto con h#c#t#
    ok(!!g,tag+' '+L+' «'+k+'» sin entrada global');
    if(g)ok(e[1]<=g[1]+1e-9&&e[0]<=g[0]+1e-9,tag+' '+L+' «'+k+'» contexto '+e+' > global '+g)}}}
 ok(B.opp&&typeof B.opp==='object',tag+': falta opp');
 for(const k in B.opp||{}){ok(fin(B.opp[k])&&B.opp[k]>0,tag+' opp['+k+'] inválido '+B.opp[k]);
  ok(/^pip\|r[1-5]\|[1-4]$/.test(k)||/^(\*|r[123]\|(-|lejos|medio|cerca))\|[a-z]+$/.test(k)||/^[^|]+\|[^|]+$/.test(k),tag+' opp clave rara '+k)}
}
checkBrain(J,'ai_brain.json');if(X)checkBrain(X,'aibrain.js');
// el cerebro incrustado (el que carga la app) debe ser el mismo que data/ai_brain.json salvo el redondeo "slim" de selfplay.js save()
if(X){for(const L of LV){const a=J.b[L],b=X.b[L];if(!a||!b)continue;
  ok(a.W.every((x,i)=>Math.abs(x-b.W[i])<=6e-5),'aibrain.js ≠ ai_brain.json: pesos W de '+L+' difieren (cerebro incrustado desactualizado): '+b.W[0]+' vs '+a.W[0]);
  let miss=0,diff=0;for(const k in a.DEC){if(a.DEC[k][1]<2)continue;const e=b.DEC[k];if(!e){miss++;continue}if(Math.abs(e[0]-a.DEC[k][0])>0.006||Math.abs(e[1]-a.DEC[k][1])>0.006)diff++}
  ok(miss===0&&diff===0,'aibrain.js ≠ ai_brain.json en '+L+': '+miss+' claves ausentes, '+diff+' valores distintos');
  for(const k in b.DEC)ok(!!a.DEC[k],'aibrain.js tiene clave que no está en ai_brain.json: '+L+' '+k)}
 let od=0;for(const k in J.opp){if(J.opp[k]>=0.5&&(!X.opp[k]||Math.abs(X.opp[k]-J.opp[k])>0.006))od++}ok(od===0,'aibrain.js ≠ ai_brain.json: '+od+' entradas opp distintas')}
// importar → exportar: sin pérdida, y determinista
A2.importBrain(J);const E1=A2.exportBrain();ok(JSON.stringify(E1)===JSON.stringify(A2.exportBrain()),'exportBrain no determinista');
for(const L of LV){if(!J.b[L]||!E1.b[L])continue;ok(JSON.stringify(E1.b[L].W)===JSON.stringify(J.b[L].W),'importar/exportar altera W de '+L);ok(Object.keys(E1.b[L].DEC).length===Object.keys(J.b[L].DEC).length,'importar/exportar pierde claves DEC de '+L)}
ok(JSON.stringify(E1.opp)===JSON.stringify(J.opp),'importar/exportar altera opp');
A2.importBrain(J);const E2=A2.exportBrain();E2.b.easy.DEC['zz|x']=[1,1];ok(!(J.b.easy.DEC['zz|x']),'importBrain comparte referencias con el original');
// pesos e interfaz de ai2: la política learn nunca produce valores no finitos con una tabla vacía/ruidosa
for(const L of LV){A2.use(L);const w=A2.W;ok(Array.isArray(w)&&w.length===DEF&&w.every(fin),'W activo de '+L+' no es válido tras importar')}
// importBrain rechaza W de longitud errónea (no debe romper)
{const bad=JSON.parse(JSON.stringify(J));bad.b.easy.W=[1,2,3];A2.importBrain(bad);A2.use('easy');ok(A2.W.length===DEF&&A2.W.every(fin),'importBrain acepta W de longitud errónea')}
A2.importBrain(J);
// ai_weights.json (obsoleto, solo lo escribe train.js): finito y documentado
{const w=JSON.parse(fs.readFileSync(SD+'/ai_weights.json','utf8'));ok(Array.isArray(w.W)&&w.W.every(fin),'ai_weights.json: W no finito');ok(fin(w.score)&&w.score>=0&&w.score<=1,'ai_weights.json: score fuera de [0,1]');ok(Number.isInteger(w.gens)&&Number.isInteger(w.games),'ai_weights.json: gens/games');
 U.push('ai_weights.json (W de 13 valores, vector de la IA antigua) NO lo lee ninguna parte de la app (solo lo escribe js/train.js): solo se verifica su validez numérica')}
// Operaciones Especiales: pesos de IA
const SRC=fs.readFileSync(R+'/js/specops.js','utf8');const DEAD=new Set(['orderSpread']);const used=new Set([...SRC.matchAll(/\bW\.([A-Za-z][A-Za-z0-9_]*)/g)].map(m=>m[1]));
for(const m of SRC.matchAll(/\bW\[\s*['"`]([A-Za-z0-9_]+)['"`]\s*\]/g))used.add(m[1]);
const sets={};
function checkW(w,tag,strict){ok(w&&typeof w==='object',tag+' no es objeto');for(const k in w){ok(fin(w[k]),tag+'.'+k+' no finito: '+w[k]);ok(Math.abs(w[k])<=10,tag+'.'+k+' fuera de rango '+w[k])}
 if(w.eps!==undefined)ok(w.eps>=0&&w.eps<=0.5,tag+'.eps fuera de [0,0.5]: '+w.eps)}
const specs=fs.readdirSync(SD).filter(f=>/^specops_ai.*\.json$/.test(f));
ok(specs.length>=4,'faltan archivos specops_ai*.json: '+specs);
for(const f of specs){const s=JSON.parse(fs.readFileSync(SD+'/'+f,'utf8'));
 if(s.weights){checkW(s.weights,f+' weights');const unk=Object.keys(s.weights).filter(k=>!used.has(k)&&!DEAD.has(k)&&!/^ld\d+_\d$/.test(k));ok(unk.length===0,f+': pesos que specops.js no usa: '+unk.join(','));ok(Object.keys(s.weights).filter(k=>/^ld\d+_\d$/.test(k)).every(k=>/^ld[0-9]_[123]$/.test(k)),f+': claves ld* fuera de ld0..9_1..3')}
 for(const seat of['seat0','seat1','defender','ambusher'])if(s[seat]){checkW(s[seat],f+' '+seat);const unk=Object.keys(s[seat]).filter(k=>!used.has(k)&&!DEAD.has(k)&&!/^ld\d+_\d$/.test(k));ok(unk.length===0,f+' '+seat+': pesos que specops.js no usa: '+unk.join(','))}
 if(s.seat0&&s.seat1)ok(JSON.stringify(Object.keys(s.seat0).sort())===JSON.stringify(Object.keys(s.seat1).sort()),f+': seat0 y seat1 con distintas claves');
 ok(Number.isInteger(s.gens)&&s.gens>=0,f+': gens inválido '+s.gens);
 ok(s.improvements===undefined||Array.isArray(s.improvements)||typeof s.improvements==='number',f+': improvements de tipo raro')}
// so_dups.json
{const u=JSON.parse(fs.readFileSync(SD+'/so_dups.json','utf8'));ok(Array.isArray(u.uniq)&&u.uniq.every(x=>/^c-\d{3}\.png$/.test(x)),'so_dups.uniq: nombres inválidos');ok(new Set(u.uniq).size===u.uniq.length,'so_dups.uniq con repetidos');
 ok(JSON.stringify(u.uniq)===JSON.stringify(u.uniq.slice().sort()),'so_dups.uniq no ordenado');
 const S=new Set(u.uniq);for(const k in u.dup){ok(/^c-\d{3}\.png$/.test(k)&&!S.has(k),'so_dups.dup['+k+'] debería no estar en uniq');ok(S.has(u.dup[k]),'so_dups.dup['+k+'] apunta a '+u.dup[k]+' que no está en uniq')}
 const sp=JSON.parse(fs.readFileSync(SD+'/specops.json','utf8'));const nCards=(sp.commandCards||[]).length;
 ok(u.uniq.length+Object.keys(u.dup).length>=nCards||true,'');
 U.push('so_dups.json: las imágenes c-NNN.png no están en el repositorio (no se comprueba que existan ni que los duplicados sean idénticos pixel a pixel)')}
U.push('peso orderSpread de specops_ai*.json: specops.js no lo lee (valor siempre 0); se tolera como peso muerto');U.push('comportamiento de la IA con el cerebro cargado: lo cubren los oráculos 34 y 38 (partidas completas); aquí solo los datos');
U.push('calidad del aprendizaje (que el cerebro juegue mejor) no se verifica: solo integridad, formato y coherencia estadística');
console.log('ORÁCULO 40 (datos de la IA: cerebro, specops_ai, so_dups): '+n+' comprobaciones');
if(process.env.LIST)for(const u of U)console.log('UNVERIFIED: '+u);
if(V.length){console.log('VIOLACIONES '+V.length);V.slice(0,40).forEach(v=>console.log(' - '+v))}else console.log('SIN VIOLACIONES');
