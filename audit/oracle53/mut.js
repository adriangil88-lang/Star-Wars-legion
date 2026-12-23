const fs=require('fs'),cp=require('child_process');
const P=__dirname+'/../../';const base=JSON.parse(fs.readFileSync(P+'data/data.json','utf8'));
const run=(env)=>{try{return cp.execSync('node upgrade_oracle.js',{cwd:__dirname,env:{...process.env,...env},encoding:'utf8'})}catch(e){return e.stdout||''}};
const w=(f)=>{fs.writeFileSync('/tmp/d53.json',JSON.stringify(f));return {DATA:'/tmp/d53.json'}};
const U=(d,i)=>d.upgrades.find(u=>u.i===i);
const M=[
['txt antiguo #128',d=>{U(d,128).txt='Ewok Slingers Only. Add 4 Ewok Slinger miniatures. This unit gains Indomitable. This unit is in cohesion if all miniatures are at Range 1 of the unit leader instead of at Range 1/2. This unit cannot be deployed or issued orders using the Transport keyword.'}],
['quitar frase even if #214',d=>{U(d,214).txt=U(d,214).txt.replace(' This unit has this rule even if these miniatures are defeated.','')}],
['txt_es sin aunque #289',d=>{U(d,289).txt_es=U(d,289).txt_es.replace(/ aunque estas miniaturas sean derrotadas/g,'')}],
['imagen vieja #300',d=>{U(d,300).img='img/s300.webp';U(d,300).imgEn='img/g300.webp'}],
['borrar #470',d=>{d.upgrades=d.upgrades.filter(u=>u.i!==470)}],
['imagen cambiada #11->#16',d=>{U(d,11).img='img/g16.webp';U(d,11).imgEn=null}],
['escuadrón nuevo con texto viejo',d=>{U(d,16).txt=U(d,16).txt.replace(/ This unit has this keyword even if these miniatures are defeated\./,'')}],
['Range 1 antiguo #470',d=>{U(d,470).txt=U(d,470).txt.replace('within Range 1 of','at Range 1 of')}],
];
let ok=0;for(const [n,f] of M){const d=JSON.parse(JSON.stringify(base));f(d);const o=run(w(d));const hit=/VIOLACIONES/.test(o)&&!/SIN VIOLACIONES/.test(o);if(hit)ok++;console.log((hit?'OK  ':'FALLA ')+n)}
console.log(`mutaciones detectadas ${ok}/${M.length}`);
