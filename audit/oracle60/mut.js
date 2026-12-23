const fs=require('fs'),cp=require('child_process');const src=__dirname+'/../../data/data.json';const D0=fs.readFileSync(src,'utf8');
const T='/tmp/d60.json';const M=[
['texto alterado #137',d=>{C(d,137).txt='When a unit is issued an Order with this card, it may make a Speed-2 Move and gain 1 Aim token.'}],
['texto vaciado de palabras #162',d=>{C(d,162).txt='When a unit is issued an Order with this card, it gains 1 Surge token.'}],
['imagen ajena #140',d=>{C(d,140).img=C(d,137).img}],
['imagen ajena #162',d=>{C(d,162).img='img/cc_Rebel_04_1.webp'}],
['texto ajeno #16',d=>{C(d,16).txt=C(d,41).txt}],
['duplicado nuevo',d=>{C(d,140).txt=C(d,137).txt}],
['sin OCR (imagen nueva)',d=>{C(d,140).img='img/c2.webp';}],
['palabra extra en imagen',d=>{C(d,16).txt='Tactical planning shuffle.'}],
];
function C(d,i){return d.commands.find(x=>x.i===i)}
let ok=0;for(const[n,f]of M){const d=JSON.parse(D0);f(d);fs.writeFileSync(T,JSON.stringify(d));const o=cp.spawnSync('node',[__dirname+'/cmd_oracle.js'],{env:{...process.env,DATA:T}}).stdout.toString();const det=/VIOLACIONES/.test(o)&&!/SIN VIOL/.test(o);console.log((det?'OK  ':'FALLA ')+n);if(det)ok++}
console.log(`mutaciones detectadas ${ok}/${M.length}`);
