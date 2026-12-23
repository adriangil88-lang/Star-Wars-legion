const fs=require('fs'),cp=require('child_process');const R=__dirname+'/../..';
const run=env=>cp.spawnSync('node',[__dirname+'/cover_oracle.js'],{env:{...process.env,LIST:'',...env}}).stdout.toString();
const D0=JSON.parse(fs.readFileSync(R+'/data/data.json','utf8'));
const cmd=(d,n)=>d.commands.find(x=>x.name===n);
const M={
 delnew:d=>{d.commands=d.commands.filter(x=>x.name!=='Sneaky Scouting')},
 pip:d=>{cmd(d,'Close Formation').pip=3},
 fac:d=>{cmd(d,'Close Call').faction='Mercenary'},
 units:d=>{cmd(d,'Vengeful Strike').units='ROOK KAST'},
 txt:d=>{cmd(d,'Death Before Defeat').txt=cmd(d,'Death Before Defeat').txt.replace('Ram 1','Ram 2')},
 txtwrong:d=>{cmd(d,'Courageous Counterattack').txt=cmd(d,'Courageous Counterattack').txt.replace('white attack die','red attack die')},
 es:d=>{cmd(d,'Out of the Shadows').txt_es=''},
 img:d=>{cmd(d,'We Protect Our Own').img='img/devc_198.webp'},
 noimg:d=>{cmd(d,'Make the Impossible Possible').img='img/nada.webp'},
 dup:d=>{d.commands.push({...cmd(d,'Close Call'),i:999})},
 delold:d=>{d.commands=d.commands.filter(x=>x.name!=='Arboreal Assault'&&x.name!=='Log Traps')},
 delold2:d=>{d.commands=d.commands.filter(x=>x.name!=='Pulse Scan')},
 delup:d=>{d.upgrades=d.upgrades.filter(x=>x.name!=='Beskar Spear')},
};
let miss=0;
for(const k in M){const d=JSON.parse(JSON.stringify(D0));M[k](d);fs.writeFileSync('/tmp/d50.json',JSON.stringify(d));const o=run({DATA:'/tmp/d50.json'});const hit=/VIOLACIONES \d/.test(o);if(!hit)miss++;console.log(k,hit?'detectada':'NO DETECTADA')}
{const O=JSON.parse(fs.readFileSync(__dirname+'/cards_ocr50.json','utf8'));const k=Object.keys(O).find(x=>/MandalorianClansCards_4_30/.test(x));O['DOC61_FakeCard']='Heavy Barrage This Round, each time an allied Trooper unit makes an attack against a unit that has a faceup Order token, after that attack that unit gains 3 Suppression tokens. Choose an enemy unit within Range 3 and it suffers 2 Wounds during the Activation Phase.';fs.writeFileSync('/tmp/o50.json',JSON.stringify(O));const o=run({OCR:'/tmp/o50.json'});const hit=/VIOLACIONES \d/.test(o);if(!hit)miss++;console.log('cartaPDFnueva',hit?'detectada':'NO DETECTADA')}
{const D=JSON.parse(JSON.stringify(D0));D.commands=D.commands.filter(x=>!['Close Formation','Out of the Shadows'].includes(x.name));fs.writeFileSync('/tmp/d50.json',JSON.stringify(D));const o=run({DATA:'/tmp/d50.json'});const hit=/sin carta en los datos/.test(o);if(!hit)miss++;console.log('cobertura-sin-esperado',hit?'detectada':'NO DETECTADA')}
console.log('fallos',miss);
