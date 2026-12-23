const fs=require('fs'),cp=require('child_process');const src=__dirname+'/../../data/data.json';const D0=fs.readFileSync(src,'utf8');
const T='/tmp/d64.json';const U=(d,i)=>d.units.find(x=>x.id===i);
const M=[
['defensa #5',d=>{U(d,10).defense='white'}],
['defensa #6',d=>{U(d,12).defense='red'}],
['Tarkin a rojo',d=>{U(d,96).defense='red'}],
['Surge ataque quitado #14',d=>{U(d,89).atk_surge=U(d,89).atk_surge?null:'hit'}],
['Surge ataque hit→crit #197',d=>{const u=U(d,197);u.atk_surge=u.atk_surge==='hit'?'crit':'hit'}],
['Surge defensa quitado #14',d=>{U(d,14).surge_def=U(d,14).surge_def?null:'block'}],
['Surge defensa añadido #6',d=>{U(d,12).surge_def='block'}],
['Boba sin surge def #53',d=>{U(d,53).surge_def=null}],
['imagen ajena #27',d=>{U(d,27).img=U(d,96).img}],
];
let ok=0;for(const[n,f]of M){const d=JSON.parse(D0);f(d);fs.writeFileSync(T,JSON.stringify(d));const o=cp.spawnSync('node',[__dirname+'/def_oracle.js'],{env:{...process.env,DATA:T}}).stdout.toString();const det=/VIOLACIONES/.test(o)&&!/SIN VIOL/.test(o);console.log((det?'OK  ':'FALLA ')+n);if(det)ok++}
console.log(`mutaciones detectadas ${ok}/${M.length}`);
