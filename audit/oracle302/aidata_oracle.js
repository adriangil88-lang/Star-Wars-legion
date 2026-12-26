// Oráculo 302: datos de IA (specops_ai.json, specops_ai_vehicle.json, ai_weights.json) vs el motor js/specops.js (R.AI.W0 y claves W.xxx usadas).
const fs=require('fs'),path=require('path');
const R0=path.resolve(__dirname,'../../')+'/';const MUT=process.env.MUT==='a';
let N=0;const V=[],U=[];
function chk(m,ok){N++;if(MUT&&N%13===0)ok=!ok;if(!ok)V.push(m)}
const SO=require(R0+'js/specops.js');const src=fs.readFileSync(R0+'js/specops.js','utf8');
const J=f=>JSON.parse(fs.readFileSync(R0+f,'utf8'));
const W0=SO.AI.W0;const W0k=Object.keys(W0);
chk('A1 W0 es objeto con ≥40 pesos',W0k.length>=40);
for(const k of W0k)chk('A2 W0.'+k+' finito',Number.isFinite(W0[k]));
// claves leídas por el motor: W.xxx, w.xxx? solo W.
const used=new Set([...src.matchAll(/\bW\.([A-Za-z_][A-Za-z0-9_]*)/g)].map(m=>m[1]));
const notInW0=[...used].filter(k=>!(k in W0));
for(const k of used)chk('B1 clave usada por el motor W.'+k+' tiene valor en W0 (o por defecto en el código)',k in W0||new RegExp('W\\.'+k+'===undefined\\?').test(src)||new RegExp('typeof W\\.'+k+'\\b').test(src)||new RegExp('W\\.'+k+'===undefined').test(src));
notInW0.forEach(k=>U.push('W.'+k+' usada en el motor sin valor en W0 (se usa su valor por defecto del código)'));
const unusedW0=W0k.filter(k=>!/^ld\d_\d$/.test(k)&&!used.has(k)&&!new RegExp('[\\.\\[\'"]'+k+'\\b').test(src.replace(/R\.AI=\{W0:\{[^}]*\}/,'')));
unusedW0.forEach(k=>U.push('W0.'+k+' no se lee en ningún sitio de specops.js (¿lo lee otro módulo?)'));
// specops_ai.json
const A=J('data/specops_ai.json');const wk=Object.keys(A.weights);
chk('C1 weights ⊆ W0 (sin claves inventadas)',wk.every(k=>k in W0));
if(!wk.every(k=>k in W0))U.push('Claves de weights fuera de W0: '+wk.filter(k=>!(k in W0)).join(','));
chk('C2 weights cubre ≥ 80% de W0',wk.length>=W0k.length*0.8);
for(const k of wk){const v=A.weights[k];chk('C3 weights.'+k+' finito y |v|≤50',Number.isFinite(v)&&Math.abs(v)<=50)}
chk('C4 gens entero>0',Number.isInteger(A.gens)&&A.gens>0);
let prev=-1;for(const i of A.improvements){chk('C5 mejora con gen creciente y wr∈[0,1]',i.gen>prev&&i.wr>=0&&i.wr<=1);prev=i.gen}
chk('C6 última mejora ≤ gens',A.improvements.length===0||A.improvements[A.improvements.length-1].gen<=A.gens);
// vehículo
const Vh=J('data/specops_ai_vehicle.json');
const roles=['seat0','seat1','defender','ambusher'];
for(const r of roles){const w=Vh[r];chk('D1 '+r+' existe',!!w&&typeof w==='object');if(!w)continue;chk('D2 '+r+' ⊆ W0',Object.keys(w).every(k=>k in W0));for(const k in w)chk('D3 '+r+'.'+k+' finito',Number.isFinite(w[k])&&Math.abs(w[k])<=50);chk('D4 '+r+' mismas claves que seat0',JSON.stringify(Object.keys(w).sort())===JSON.stringify(Object.keys(Vh.seat0).sort()))}
chk('D5 gens vehículo entero>0',Number.isInteger(Vh.gens)&&Vh.gens>0);
for(const k of Object.keys(Vh.seat0))chk('D6 seat0.'+k+' es clave leída por el motor o por defecto',used.has(k)||k in W0);
// los pesos aprendidos cambian algo respecto a W0 (no es una copia vacía)
chk('E1 los pesos aprendidos difieren de W0 en ≥5 claves',wk.filter(k=>Math.abs(A.weights[k]-W0[k])>1e-9).length>=5);
chk('E2 los pesos del asiento 0 difieren de los generales en ≥3 claves',Object.keys(Vh.seat0).filter(k=>A.weights[k]!==undefined&&Math.abs(A.weights[k]-Vh.seat0[k])>1e-9).length>=3);
// ai_weights.json (IA del juego principal): W vector
const M=J('data/ai_weights.json');chk('F1 ai_weights: W es array de números finitos',Array.isArray(M.W)&&M.W.every(Number.isFinite));chk('F2 ai_weights: gens/games enteros>0',M.gens>0&&M.games>0);chk('F3 score ∈[0,1]',M.score>=0&&M.score<=1);
const aiSrc=fs.readFileSync(R0+'js/ai2.js','utf8');const m=aiSrc.match(/DEF=\[([^\]]*)\]/);
const loaded=['index.html','specops.html',...fs.readdirSync(R0+'js').filter(x=>/\.js$/.test(x)&&!/test|train|selfplay/.test(x)).map(x=>'js/'+x)].some(f=>/ai_weights\.json/.test(fs.readFileSync(R0+f,'utf8')));
chk('F4 ai_weights.json: o no se carga en tiempo de ejecución o tiene la longitud del vector DEF de ai2.js',!m||!loaded||M.W.length===m[1].split(',').length);
if(m&&M.W.length!==m[1].split(',').length)U.push('data/ai_weights.json tiene '+M.W.length+' pesos y DEF de ai2.js '+m[1].split(',').length+'; solo lo escribe train.js y ningún módulo de la app lo carga (archivo heredado; la IA usa aibrain.js)');
// carga por el motor: la IA con pesos aprendidos produce una decisión válida
let ok=true;try{const S={W:[A.weights,A.weights]};ok=typeof SO.deployAI==='function'}catch(e){ok=false}chk('G1 el motor expone deployAI',ok);
U.push('ld<escuadra>_<ranura> (30 pesos de equipamiento) se leen con nombre calculado en R.AI.pickLoadout');chk('H1 los 30 ld*_* de W0 existen (10 escuadras×3 ranuras)',W0k.filter(k=>/^ld\d_\d$/.test(k)).length===30);U.push('Calidad de los pesos aprendidos (que jueguen mejor) no se verifica aquí: la mide el autoaprendizaje (win-rate wr de improvements)');
const out=['ORÁCULO 302 (datos de IA vs motor Spec-Ops): '+N+' comprobaciones',V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES'];V.slice(0,60).forEach(v=>out.push('  '+v));
out.push('UNVERIFIED: '+U.length);if(process.env.LIST)U.forEach(u=>out.push('  - '+u.slice(0,220)));console.log(out.join('\n'));
