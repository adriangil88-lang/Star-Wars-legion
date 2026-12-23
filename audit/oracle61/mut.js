const fs=require('fs'),cp=require('child_process');const src=__dirname+'/../../data/data.json';const D0=fs.readFileSync(src,'utf8');
const T='/tmp/d61.json';const U=(d,i)=>d.units.find(x=>x.id===i);
const M=[
['kw ajena #5',d=>{U(d,5).kw.push('Deflect')}],
['kw cambiada #1',d=>{U(d,1).kw[1]='Scout 3'}],
['arma renombrada #5',d=>{U(d,5).weapons[0].n='Plasma Blade'}],
['tipo cambiado #5',d=>{U(d,5).type='Repulsor Vehicle'}],
['imagen ajena #7',d=>{U(d,7).img=U(d,5).img}],
['cifra de kw #5',d=>{U(d,5).kw=U(d,5).kw.map(k=>k==='Jump 2'?'Jump 3':k)}],
['kw ajena en unidad con excepción #4',d=>{U(d,4).kw.push('Gentle Touch')}],
['arma ajena en excepción #27',d=>{U(d,27).weapons[0].n='Space Hammer'}],
['kw omitida #236',d=>{U(d,236).kw=U(d,236).kw.filter(k=>!/Special/.test(k))}],
['kw omitida #5',d=>{U(d,5).kw=U(d,5).kw.filter(k=>k!=='Impervious'&&!/^Charge/.test(k))}],
];
let ok=0;for(const[n,f]of M){const d=JSON.parse(D0);f(d);fs.writeFileSync(T,JSON.stringify(d));const o=cp.spawnSync('node',[__dirname+'/unit_oracle.js'],{env:{...process.env,DATA:T}}).stdout.toString();const det=/VIOLACIONES/.test(o)&&!/SIN VIOL/.test(o);console.log((det?'OK  ':'FALLA ')+n);if(det)ok++}
console.log(`mutaciones detectadas ${ok}/${M.length}`);
