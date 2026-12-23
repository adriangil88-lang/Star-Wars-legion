const fs=require('fs'),cp=require('child_process');const D0=JSON.parse(fs.readFileSync('../../data/data.json','utf8'));const O0=JSON.parse(fs.readFileSync('tod_ocr.json','utf8'));
const M={
 agneed:d=>{d.tours.agendas[3].need=d.tours.agendas[3].need===2?3:2},
 agth:d=>{d.tours.agendas[5].th=[1,9]},
 agname:d=>{d.tours.agendas[7].name='Zzzz Qqqq'},
 agpage:d=>{d.tours.agendas[0].page=12},
 agrwxp:d=>{const a=d.tours.agendas.find(x=>x.rw&&x.rw.xp);a.rw.xp=7},
 tpcount:d=>{d.tours.turning_points[0].setup.pop()},
 tpname:d=>{d.tours.turning_points[2].name='Kkkk Wwww'},
 tpvic:d=>{d.tours.turning_points[1].vic.rm='Qwerty'},
 tpoob:d=>{d.tours.turning_points[4].setup[0].x=99},
 arcfac:d=>{d.tours.arcs[0].faction='Rebeldes'},
 arc3:d=>{d.tours.agendas[0].arc='Scorched Earth'},
 arcname:d=>{d.tours.arcs[6].name='Pirate Zzz'},
 effect:d=>{d.tours.arc_effects['Unity']=d.tours.arc_effects['Unity'].replace('increases','decreases fully quickly now purple')},
 effnum:d=>{d.tours.arc_effects['Hopeful']=d.tours.arc_effects['Hopeful'].replace('by 1','by 3')},
 paragon:d=>{d.commands[191].txt=d.commands[191].txt.replace('2 Aim','5 Aim')},
 parpip:d=>{d.commands[190].pip=2},
 gc:d=>{d.tours.agendas.find(a=>a.name==='Glorious Charge').page=19}
};
let miss=0;for(const k in M){const d=JSON.parse(JSON.stringify(D0));M[k](d);fs.writeFileSync('/tmp/mut43.json',JSON.stringify(d));const o=cp.spawnSync('node',['tod_oracle.js'],{env:{...process.env,DATA:'/tmp/mut43.json'}}).stdout.toString();const hit=/VIOLACIONES/.test(o);if(!hit)miss++;console.log(k,hit?'detectada':'NO DETECTADA')}
// OCR mutation
const o2=JSON.parse(JSON.stringify(O0));o2['11']=o2['11'].replace(/progressed 3 times/g,'progressed 2 times');fs.writeFileSync('/tmp/ocr43.json',JSON.stringify(o2));
const r=cp.spawnSync('node',['tod_oracle.js'],{env:{...process.env,OCR:'/tmp/ocr43.json'}}).stdout.toString();console.log('ocr',/VIOLACIONES/.test(r)?'detectada':'NO DETECTADA');console.log('fallos',miss);
