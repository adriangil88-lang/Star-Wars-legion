const fs=require('fs'),cp=require('child_process');const R0=__dirname+'/../..';
const run=(env)=>cp.spawnSync('node',[__dirname+'/pdf_units_oracle.js'],{env:{...process.env,LIST:'',...env},timeout:280000}).stdout.toString();
const D0=JSON.parse(fs.readFileSync(R0+'/data/data.json','utf8'));
const M={dup:d=>{d.units[184].dup_of=172},kw:d=>{d.units[184].kw=d.units[184].kw.map(k=>k==='Arsenal 3'?'Arsenal 2':k)},transport:d=>{d.units[184].kw.push('Transport')},surge:d=>{d.units[184].atk_surge='hit'},
 wdice:d=>{d.units[184].weapons[1].dice={red:1,white:1,black:1}},wname:d=>{d.units[184].weapons[1].n='Ion Cannons'},w197:d=>{d.units[197].weapons[1].dice={white:1}},s197:d=>{d.units[197].surge_def=null},
 kwsaxon:d=>{d.units[220].kw=d.units[220].kw.slice(1)},wsab:d=>{d.units[202].weapons[0].n='Foo Bar Baz'},title:d=>{d.units[180].title='Zzz Qqq'},bfmiss:d=>{d.units[174].retired=true},name:d=>{d.units[226].name='Gar Saxxon Xx'}};
let miss=0;for(const k in M){const d=JSON.parse(JSON.stringify(D0));M[k](d);fs.writeFileSync('/tmp/d49.json',JSON.stringify(d));const o=run({DATA:'/tmp/d49.json'});const hit=/VIOLACIONES|Error/.test(o);if(!hit)miss++;console.log(k,hit?'detectada':'NO DETECTADA')}
// imagen antigua de u184
fs.rmSync('/tmp/i49',{recursive:true,force:true});fs.mkdirSync('/tmp/i49/img',{recursive:true});fs.mkdirSync('/tmp/i49/data',{recursive:true});
for(const f of fs.readdirSync(R0+'/img').filter(f=>/^u\d+\.webp$/.test(f)))fs.copyFileSync(R0+'/img/'+f,'/tmp/i49/img/'+f);fs.copyFileSync(R0+'/img/u172.webp','/tmp/i49/img/u184.webp');fs.copyFileSync(R0+'/data/data.json','/tmp/i49/data/data.json');
{const o=run({IMGDIR:'/tmp/i49'});const hit=/la imagen no es la carta/.test(o);if(!hit)miss++;console.log('imgvieja',hit?'detectada':'NO DETECTADA')}
fs.writeFileSync('/tmp/t49.txt',fs.readFileSync(__dirname+'/battleforces_rules.txt','utf8').replace('Persuader-class Tank Droid (Prototype Tank Droid)','Persuader-class Tank Droid (Inventado Zzz Titulo)'));{const o=run({TXT:'/tmp/t49.txt'});const hit=/VIOLACIONES/.test(o);if(!hit)miss++;console.log('bftxt',hit?'detectada':'NO DETECTADA')}
console.log('fallos',miss);
