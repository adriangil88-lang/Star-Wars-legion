const fs=require('fs'),cp=require('child_process');
const R=__dirname+'/../../';const base=JSON.parse(fs.readFileSync(R+'data/data.json','utf8'));
const run=env=>{try{return cp.execSync('node txt_oracle.js',{cwd:__dirname,env:{...process.env,...env},encoding:'utf8'})}catch(e){return e.stdout||''}};
const U=(d,i)=>d.upgrades.find(u=>u.i===i);
const OC=JSON.parse(fs.readFileSync(__dirname+'/up_ocr59.json','utf8'));
const M=[
['texto de Herbal en Onward #35',d=>{U(d,35).txt=U(d,194).txt}],
['texto de otra carta #16←#252',d=>{U(d,16).txt=U(d,252).txt}],
['texto copiado #100←#330',d=>{U(d,100).txt=U(d,330).txt}],
['texto copiado #150←#20',d=>{U(d,150).txt=U(d,20).txt}],
['imagen ajena #100',d=>{U(d,100).imgEn='img/g252.webp'}],
['imagen ajena #300←#301',d=>{U(d,300).imgEn=U(d,301).imgEn;U(d,300).img=U(d,301).img}],
['sin OCR caché',d=>{U(d,60).imgEn='img/g60b.webp'}],
['texto inventado #200',d=>{U(d,200).txt='Only. This unit gains Cunning 3 and Brutal 2 and Cleave 4 and Overwatch 2.'}],
['dos nombres mismo texto',d=>{U(d,41).name='Clone Medic II';U(d,41).txt=U(d,252).txt;U(d,41).img=U(d,252).img;U(d,41).imgEn=U(d,252).imgEn}],
];
let ok=0;for(const [n,f] of M){const d=JSON.parse(JSON.stringify(base));f(d);fs.writeFileSync('/tmp/d59.json',JSON.stringify(d));const o=run({DATA:'/tmp/d59.json'});const hit=/VIOLACIONES/.test(o)&&!/SIN VIOLACIONES/.test(o);if(hit)ok++;console.log((hit?'OK  ':'FALLA ')+n)}
console.log(`mutaciones detectadas ${ok}/${M.length}`);
