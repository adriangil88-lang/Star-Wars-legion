const fs=require('fs'),cp=require('child_process');const R0=__dirname+'/../..';
const run=(env)=>cp.spawnSync('node',[__dirname+'/dev2_oracle.js'],{env:{...process.env,...env},timeout:250000}).stdout.toString();
const D0=JSON.parse(fs.readFileSync(R0+'/data/data.json','utf8'));
const M={
 pts:d=>{d.upgrades[498].points=25},
 pts2:d=>{d.upgrades[500].points=29},
 txt:d=>{d.upgrades[498].txt=d.upgrades[498].txt.replace('Overrun 2','Overrun 3')},
 req:d=>{d.upgrades[501].txt=d.upgrades[501].txt.replace('Wookiee War Grove Only','Only')},
 cmdpip:d=>{d.commands[195].pip=3},
 cmdfac:d=>{d.commands[197].faction='Republic';d.commands[197].factions=['Republic']},
 cmdreq:d=>{d.commands[194].req='224th Armored Division'},
 noimg:d=>{d.upgrades[498].imgEn='img/dev497.webp'},
 cmdtxt:d=>{d.commands[199].txt=(d.commands[199].txt||'').replace(/\d/,'9')},
};
let miss=0;
for(const k in M){const d=JSON.parse(JSON.stringify(D0));M[k](d);fs.writeFileSync('/tmp/d46.json',JSON.stringify(d));const o=run({DATA:'/tmp/d46.json'});const hit=/VIOLACIONES|Error/.test(o);if(!hit)miss++;console.log(k,hit?'detectada':'NO DETECTADA')}
console.log('fallos',miss);
