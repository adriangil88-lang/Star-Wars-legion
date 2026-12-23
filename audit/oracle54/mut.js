const fs=require('fs'),cp=require('child_process');
const P=__dirname+'/../../';const base=JSON.parse(fs.readFileSync(P+'data/data.json','utf8'));
const run=env=>{try{return cp.execSync('node weapon_oracle.js',{cwd:__dirname,env:{...process.env,...env},encoding:'utf8'})}catch(e){return e.stdout||''}};
const U=(d,i)=>d.upgrades.find(u=>u.i===i);
const M=[
['Impact 1→2 #56',d=>{U(d,56).weapons[0][3]='Impact 2'}],
['quitar Impact #247',d=>{U(d,247).weapons[0][3]=''}],
['Critical 1→2 #50',d=>{U(d,50).weapons[0][3]='Critical 2'}],
['Critical 2→1 #148',d=>{U(d,148).weapons[0][3]='Critical 1'}],
['quitar Critical #43',d=>{U(d,43).weapons[0][3]=''}],
['Immobilize→Poison #90',d=>{U(d,90).weapons[0][3]='Poison 1, Suppressive'}],
['quitar Suppressive #90',d=>{U(d,90).weapons[0][3]='Immobilize 1'}],
['Overrun 2→1 #121',d=>{U(d,121).weapons[0][3]='Overrun 1, Suppressive'}],
['Impact 4→2 #122',d=>{U(d,122).weapons[0][3]='Impact 2'}],
['quitar Pierce #272',d=>{U(d,272).weapons[0][3]='Suppressive'}],
];
let ok=0;for(const [n,f] of M){const d=JSON.parse(JSON.stringify(base));f(d);fs.writeFileSync('/tmp/d54.json',JSON.stringify(d));const o=run({DATA:'/tmp/d54.json'});const hit=/VIOLACIONES/.test(o)&&!/SIN VIOLACIONES/.test(o);if(hit)ok++;console.log((hit?'OK  ':'FALLA ')+n)}
console.log(`mutaciones detectadas ${ok}/${M.length}`);
