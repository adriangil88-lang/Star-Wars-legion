const fs=require('fs'),cp=require('child_process');const R=__dirname+'/../..';
const run=env=>cp.spawnSync('node',[__dirname+'/unit_cover_oracle.js'],{env:{...process.env,LIST:'',...env}}).stdout.toString();
const D0=JSON.parse(fs.readFileSync(R+'/data/data.json','utf8'));let miss=0;
const rep=(k,o)=>{const h=/VIOLACIONES \d/.test(o);if(!h)miss++;console.log(k,h?'detectada':'NO DETECTADA')};
const M={
 delunit:d=>{d.units=d.units.filter(u=>u.name!=='Fifth Brother')},
 title:d=>{d.units.forEach(u=>{if(u.name==='Jyn Erso')u.title='Rebel Hero'})},
 delcounter:d=>{d.upgrades=d.upgrades.filter(u=>!/Grogu the Child/.test(u.name))},
 delid10:d=>{d.upgrades=d.upgrades.filter(u=>!/ID10/.test(u.name))},
 renameAtrt:d=>{d.units.forEach(u=>{if(u.name==='AT-RT')u.name='Walker'})},
 delcmd:d=>{d.commands=d.commands.filter(c=>c.name!=='Drive Them Out')},
 renameMag:d=>{d.units.forEach(u=>{if(/MagnaGuard/.test(u.name))u.name='Guard Droid'})},
};
for(const k in M){const d=JSON.parse(JSON.stringify(D0));M[k](d);fs.writeFileSync('/tmp/d52.json',JSON.stringify(d));rep(k,run({DATA:'/tmp/d52.json'}))}
{const O=JSON.parse(fs.readFileSync(__dirname+'/cards_ocr50.json','utf8'));O.DOC61_Fake='ZZZ QQQ VENTURA THE UNSEEN WARRIOR TROOPER ©LFL ©AMG Some Artist';fs.writeFileSync('/tmp/o52.json',JSON.stringify(O));rep('cartaNueva',run({OCR:'/tmp/o52.json'}))}
console.log('fallos',miss);
