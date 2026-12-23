const fs=require('fs'),cp=require('child_process');const src=__dirname+'/../../data/data.json';const D0=fs.readFileSync(src,'utf8');
const T='/tmp/d62.json';const U=(d,i)=>d.units.find(x=>x.id===i);
const M=[
['heridas #5',d=>{U(d,5).w=6}],
['coraje #62',d=>{U(d,62).courage=3}],
['resistencia #14',d=>{U(d,14).res=7}],
['heridas 9→8 #145',d=>{U(d,145).w=8}],
['imagen ajena #27',d=>{U(d,27).img=U(d,5).img}],
['coraje #220',d=>{U(d,220).courage=1}],
['heridas #89',d=>{U(d,89).w=2}],
['heridas #145 a 10',d=>{U(d,145).w=10}],
];
let ok=0;for(const[n,f]of M){const d=JSON.parse(D0);f(d);fs.writeFileSync(T,JSON.stringify(d));const o=cp.spawnSync('node',[__dirname+'/stat_oracle.js'],{env:{...process.env,DATA:T}}).stdout.toString();const det=/VIOLACIONES/.test(o)&&!/SIN VIOL/.test(o);console.log((det?'OK  ':'FALLA ')+n);if(det)ok++}
console.log(`mutaciones detectadas ${ok}/${M.length}`);
