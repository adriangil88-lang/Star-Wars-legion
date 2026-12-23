const fs=require('fs'),cp=require('child_process');const R0=__dirname+'/../..';
const run=(env)=>cp.spawnSync('node',[__dirname+'/unit_oracle.js'],{env:{...process.env,...env},timeout:250000}).stdout.toString();
const D0=JSON.parse(fs.readFileSync(R0+'/data/data.json','utf8'));
const M={
 w:d=>{d.units[100].w=6},cour:d=>{d.units[80].courage=2},def:d=>{d.units[66].defense='white'},sd:d=>{d.units[100].surge_def=null},as:d=>{d.units[10].atk_surge='crit'},
 nm:d=>{d.units[240].nmini=4},kw:d=>{d.units[222].kw=d.units[222].kw.filter(k=>k!=='Relentless')},kwn:d=>{d.units[177].kw[6]='Uncanny Luck 2'},
 wdice:d=>{d.units[66].weapons[1].dice={white:3,black:2}},wrng:d=>{d.units[10].weapons[0].rng='melee-3'},wkw:d=>{d.units[10].weapons[1].kw=[]},wname:d=>{d.units[239].weapons=[{n:'X',rng:'1-2',dice:{white:1}}]},
 fac:d=>{d.units[237].faction='REBEL'},dup:d=>{d.units[190].w=8},title:d=>{d.units[241].title='Alpha Squad'},rank:d=>{d.units[241].rank='Corps'},
 utxt:d=>{d.upgrades[493].txt=d.upgrades[493].txt.replace('up to 2 Wound','up to 3 Wound')},ures:d=>{d.upgrades[494].restr={include:{unit:['Bossk']}}},upts:d=>{d.upgrades[495].points=5},
 ues:d=>{d.upgrades[496].txt_es=d.upgrades[496].txt_es.replace('1 o más','2 o más')},utype:d=>{d.upgrades[495].type='Gear'},uonly:d=>{d.upgrades[496].txt=d.upgrades[496].txt.replace('IG-88 Only.','IG-11 Only.')},
};
let miss=0;
for(const k in M){const d=JSON.parse(JSON.stringify(D0));M[k](d);fs.writeFileSync('/tmp/d47.json',JSON.stringify(d));const o=run({DATA:'/tmp/d47.json'});const hit=/VIOLACIONES|Error/.test(o);if(!hit)miss++;console.log(k,hit?'detectada':'NO DETECTADA')}
// imagen: OCR con corr bajo (imagen antigua)
const O=JSON.parse(fs.readFileSync(__dirname+'/units_ocr.json','utf8'));O['10'].corr=0.78;fs.writeFileSync('/tmp/o47.json',JSON.stringify(O));{const o=run({OCR:'/tmp/o47.json'});const hit=/VIOLACIONES/.test(o);if(!hit)miss++;console.log('imgvieja',hit?'detectada':'NO DETECTADA')}
const T=fs.readFileSync(__dirname+'/merc_pdf_ocr.txt','utf8');fs.writeFileSync('/tmp/t47.txt',T.replace(/Self.?Destruct/gi,'Selfx'));{const o=run({TXT:'/tmp/t47.txt'});const hit=/VIOLACIONES/.test(o);if(!hit)miss++;console.log('pdftxt',hit?'detectada':'NO DETECTADA')}
console.log('fallos',miss);
