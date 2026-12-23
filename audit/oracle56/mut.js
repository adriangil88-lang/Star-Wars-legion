const fs=require('fs'),cp=require('child_process');
const P=__dirname+'/../../';const base=JSON.parse(fs.readFileSync(P+'data/data.json','utf8'));
const run=env=>{try{return cp.execSync('node es_oracle.js',{cwd:__dirname,env:{...process.env,...env},encoding:'utf8'})}catch(e){return e.stdout||''}};
const U=(d,i)=>d.upgrades.find(u=>u.i===i),C=(d,i)=>d.commands.find(u=>u.i===i);
const M=[
['número cambiado ES #180',d=>{U(d,180).txt_es=U(d,180).txt_es.replace('alcance 2','alcance 3')}],
['quitar supresión ES #193',d=>{U(d,193).txt_es=U(d,193).txt_es.replace(/ficha de Supresión/,'ficha')}],
['sin txt_es #1',d=>{delete U(d,1).txt_es}],
['ES truncado #234',d=>{U(d,234).txt_es=U(d,234).txt_es.slice(0,40)}],
['ES en inglés #207',d=>{U(d,207).txt_es='This unit gains 1 Aim token or 1 Surge token and Choose an enemy.'}],
['Only sin Solo #268',d=>{U(d,268).txt_es=U(d,268).txt_es.replace('Solo ','')}],
['mando: número #14',d=>{C(d,14).txt_es=C(d,14).txt_es.replace(/1/g,'2')}],
['mando: Dodge perdido #4',d=>{C(d,4).txt_es=C(d,4).txt_es.replace(/Dodge|Esquiv\w*/gi,'X')}],
];
let ok=0;for(const [n,f] of M){const d=JSON.parse(JSON.stringify(base));f(d);fs.writeFileSync('/tmp/d56.json',JSON.stringify(d));const o=run({DATA:'/tmp/d56.json'});const hit=/VIOLACIONES/.test(o)&&!/SIN VIOLACIONES/.test(o);if(hit)ok++;console.log((hit?'OK  ':'FALLA ')+n)}
console.log(`mutaciones detectadas ${ok}/${M.length}`);
