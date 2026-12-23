const fs=require('fs'),cp=require('child_process');
const P=__dirname+'/../../';const base=JSON.parse(fs.readFileSync(P+'data/data.json','utf8'));
const run=env=>{try{return cp.execSync('node img_oracle.js',{cwd:__dirname,env:{...process.env,...env},encoding:'utf8'})}catch(e){return e.stdout||''}};
const U=(d,i)=>d.upgrades.find(u=>u.i===i);
const IO=JSON.parse(fs.readFileSync(__dirname+'/img_ocr55.json','utf8'));
const M=[
['txt distinto #1',d=>{U(d,1).txt='Elite Guards Only. Add 1 Royal Guard miniature. This unit gains Relentless and Sentinel.'},null],
['imagen cambiada #1→#16',d=>{U(d,1).imgEn='img/g16.webp'},null],
['imagen sin OCR (nueva ruta) #36',d=>{U(d,36).imgEn='img/g37.webp'},null],
['OCR de imagen ajena',null,io=>{io['1']['img/g1.webp']=io['36'][Object.keys(io['36'])[0]]}],
['borrar mejora #43',d=>{d.upgrades=d.upgrades.filter(u=>u.i!==43)},null],
['retirar #50',d=>{U(d,50).retired=true},null],
['sin imagen #34',d=>{delete U(d,34).img;delete U(d,34).imgEn},null],
];
let ok=0;for(const [n,f,g] of M){const d=JSON.parse(JSON.stringify(base));if(f)f(d);const io=JSON.parse(JSON.stringify(IO));if(g)g(io);fs.writeFileSync('/tmp/d55.json',JSON.stringify(d));fs.writeFileSync('/tmp/io55.json',JSON.stringify(io));const o=run({DATA:'/tmp/d55.json',IMGOCR:'/tmp/io55.json'});const hit=/VIOLACIONES/.test(o)&&!/SIN VIOLACIONES/.test(o);if(hit)ok++;console.log((hit?'OK  ':'FALLA ')+n)}
console.log(`mutaciones detectadas ${ok}/${M.length}`);
