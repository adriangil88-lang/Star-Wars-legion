const fs=require('fs'),cp=require('child_process'),crypto=require('crypto');
const R=__dirname+'/../../';const base=JSON.parse(fs.readFileSync(R+'data/data.json','utf8'));
const run=env=>{try{return cp.execSync('node unit_img_oracle.js',{cwd:__dirname,env:{...process.env,...env},encoding:'utf8'})}catch(e){return e.stdout||''}};
const H=JSON.parse(fs.readFileSync(__dirname+'/unit_head57.json','utf8'));
const M=[
['imagen de otra unidad (#50←#1)',d=>{d.units[50].img=d.units[1].img},null],
['imagen duplicada #18←#27',d=>{d.units[18].img=d.units[27].img},null],
['nombre cambiado #5',d=>{d.units[5].name='Gar Saxon'},null],
['título cambiado #24',d=>{d.units[24].title='Hero of Mandalore Prime'},null],
['título cambiado #21',d=>{d.units[21].title='Greedy Smuggler Boss'},null],
['OCR ajeno',null,h=>{h['20']=h['80']}],
['archivo ausente #7',d=>{d.units[7].img='img/noexiste.webp'},null],
['imagen compartida #79←#18',d=>{d.units[79].img=d.units[18].img},null],
];
let ok=0;for(const [n,f,g] of M){const d=JSON.parse(JSON.stringify(base));if(f)f(d);const h=JSON.parse(JSON.stringify(H));if(g)g(h);fs.writeFileSync('/tmp/d57.json',JSON.stringify(d));fs.writeFileSync('/tmp/h57.json',JSON.stringify(h));const o=run({DATA:'/tmp/d57.json',HEAD:'/tmp/h57.json'});const hit=/VIOLACIONES/.test(o)&&!/SIN VIOLACIONES/.test(o);if(hit)ok++;console.log((hit?'OK  ':'FALLA ')+n)}
console.log(`mutaciones detectadas ${ok}/${M.length}`);
