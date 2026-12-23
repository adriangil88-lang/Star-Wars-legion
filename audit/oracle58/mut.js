const fs=require('fs'),cp=require('child_process');
const R=__dirname+'/../../';const base=JSON.parse(fs.readFileSync(R+'data/data.json','utf8'));
const OC=JSON.parse(fs.readFileSync(__dirname+'/ocr58.json','utf8'));
const run=env=>{try{return cp.execSync('node name_oracle.js',{cwd:__dirname,env:{...process.env,...env},encoding:'utf8'})}catch(e){return e.stdout||''}};
const C=(d,i)=>d.commands.find(c=>c.i===i),U=(d,i)=>d.upgrades.find(c=>c.i===i);
const M=[
['pip 2→3 #20',d=>{C(d,20).pip=C(d,20).pip===3?2:3},null],
['pip +1 #4',d=>{C(d,4).pip+=1},null],
['nombre mando cambiado #5',d=>{C(d,5).name='Orbital Strike'},null],
['imagen mando ajena #10←#11',d=>{C(d,10).img=C(d,11).img},null],
['nombre mejora cambiado #1',d=>{U(d,1).name='Thermal Detonator Pack'},null],
['imagen mejora ajena #5',d=>{U(d,5).imgEn='img/g16.webp'},null],
['OCR ajeno de mando',null,o=>{const cs=o.filter(r=>r[0]=='c');cs[3][3]=cs[9][3]}],
['Onward to Victory con imagen de Herbal Medicine #35',d=>{U(d,35).imgEn=U(d,194).imgEn;U(d,35).img=U(d,194).img},null],
['imagen mando de otra facción #50←#150',d=>{C(d,50).img=C(d,150).img},null],
];
let ok=0;for(const [n,f,g] of M){const d=JSON.parse(JSON.stringify(base));if(f)f(d);const o=JSON.parse(JSON.stringify(OC));if(g)g(o);fs.writeFileSync('/tmp/d58.json',JSON.stringify(d));fs.writeFileSync('/tmp/o58.json',JSON.stringify(o));const out=run({DATA:'/tmp/d58.json',OCR58:'/tmp/o58.json'});const hit=/VIOLACIONES/.test(out)&&!/SIN VIOLACIONES/.test(out);if(hit)ok++;console.log((hit?'OK  ':'FALLA ')+n)}
console.log(`mutaciones detectadas ${ok}/${M.length}`);
