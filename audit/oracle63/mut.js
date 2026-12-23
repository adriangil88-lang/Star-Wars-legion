const fs=require('fs'),cp=require('child_process');const src=__dirname+'/../../data/data.json';const D0=fs.readFileSync(src,'utf8');
const T='/tmp/d63.json';const U=(d,i)=>d.units.find(x=>x.id===i);
const M=[
['miniaturas #6',d=>{U(d,6).nmini=3}],
['miniaturas #5',d=>{U(d,5).nmini=2}],
['miniaturas #27',d=>{U(d,27).nmini=3}],
['Bad Batch con 1',d=>{U(d,49).nmini=1}],
['rango #5',d=>{U(d,5).rank='Commander'}],
['rango #6',d=>{U(d,6).rank='Heavy'}],
['rango #14',d=>{U(d,14).rank='Operative'}],
['imagen ajena #27',d=>{U(d,27).img=U(d,6).img}],
];
let ok=0;const run=(n,f)=>{const d=JSON.parse(D0);f(d);fs.writeFileSync(T,JSON.stringify(d));const o=cp.spawnSync('node',[__dirname+'/mini_oracle.js'],{env:{...process.env,DATA:T}}).stdout.toString();const det=/VIOLACIONES/.test(o)&&!/SIN VIOL/.test(o);console.log((det?'OK  ':'FALLA ')+n);return det};
for(const[n,f]of M)if(run(n,f))ok++;
// mutación del motor: miniatura base de más con carta de 0 miniaturas
const sp=__dirname+'/../../js/state.js';const s0=fs.readFileSync(sp,'utf8');
try{fs.writeFileSync(sp,s0.replace('def.nmini===0?0:(def.nmini||1)','def.nmini||1'));const o=cp.spawnSync('node',[__dirname+'/mini_oracle.js']).stdout.toString();const det=/VIOLACIONES/.test(o)&&!/SIN VIOL/.test(o);console.log((det?'OK  ':'FALLA ')+'motor: miniatura base de más');if(det)ok++}finally{fs.writeFileSync(sp,s0)}
console.log(`mutaciones detectadas ${ok}/${M.length+1}`);
