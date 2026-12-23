const fs=require('fs'),cp=require('child_process');const D0=JSON.parse(fs.readFileSync('../../data/data.json','utf8'));
const run=env=>cp.spawnSync('node',['dev_oracle.js'],{env:{...process.env,...env}}).stdout.toString();
const M={
 txt:d=>{d.upgrades[9].txt=d.upgrades[9].txt.replace('Guardian 1','Guardian 2')},
 txtdrop:d=>{d.upgrades[467].txt=d.upgrades[467].txt.replace('increases its Courage by 1 and ','')},
 pts:d=>{d.upgrades[0].points=40},
 name:d=>{d.upgrades[504].name='Yodo'},
 img:d=>{d.upgrades[55].imgEn='img/dev_0.webp'},
 src:d=>{d.upgrades[313].amgSrc='otro'},
 note:d=>{d.upgrades[27].note='icons verify'},
 es:d=>{d.upgrades[509].txt_es=''},
 wpn:d=>{d.upgrades[0].weapons[0][3]='Pierce 3, Lethal 4'},
 rng:d=>{d.upgrades[27].weapons[0][1]='2-6'},
 num:d=>{d.upgrades[507].txt=d.upgrades[507].txt.replace('2 Observation','4 Observation')},
 extra:d=>{d.upgrades[506].txt=d.upgrades[506].txt+' Aditional rule words invented here totally now'},
};let miss=0;
for(const k in M){const d=JSON.parse(JSON.stringify(D0));M[k](d);fs.writeFileSync('/tmp/d45.json',JSON.stringify(d));const o=run({DATA:'/tmp/d45.json'});const hit=/VIOLACIONES/.test(o);if(!hit)miss++;console.log(k,hit?'detectada':'NO DETECTADA')}
const O=JSON.parse(fs.readFileSync('dev_ocr.json','utf8'));O['9'].txt=O['9'].txt.replace(/GUARDIAN/g,'X');fs.writeFileSync('/tmp/o45.json',JSON.stringify(O));const o=run({OCR:'/tmp/o45.json'});console.log('ocr',/VIOLACIONES/.test(o)?'detectada':'NO DETECTADA');console.log('fallos',miss);
