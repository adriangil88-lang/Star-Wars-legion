const fs=require('fs'),cp=require('child_process');const R=__dirname+'/../..';
const run=env=>cp.spawnSync('node',[__dirname+'/cmd_img_oracle.js'],{env:{...process.env,LIST:'',...env},timeout:590000}).stdout.toString();
const D0=JSON.parse(fs.readFileSync(R+'/data/data.json','utf8'));const cmd=(d,n)=>d.commands.find(x=>x.name===n);
let miss=0;const rep=(k,o,re=/VIOLACIONES \d/)=>{const hit=re.test(o);if(!hit)miss++;console.log(k,hit?'detectada':'NO DETECTADA')};
const M={swap:d=>{cmd(d,'Pulse Scan').img=cmd(d,'Hold at Any Cost').img},noimg:d=>{cmd(d,'Sacrifice').img='img/nada.webp'},dup:d=>{cmd(d,'Close Call').img=cmd(d,'Sneaky Scouting').img}};
for(const k in M){const d=JSON.parse(JSON.stringify(D0));M[k](d);fs.writeFileSync('/tmp/d51.json',JSON.stringify(d));rep(k,run({DATA:'/tmp/d51.json'}))}
// imagen vieja (git HEAD~) de 3 mandos
fs.rmSync('/tmp/i51',{recursive:true,force:true});fs.mkdirSync('/tmp/i51/img',{recursive:true});fs.mkdirSync('/tmp/i51/data',{recursive:true});
for(const c of D0.commands)if(c.img&&fs.existsSync(R+'/'+c.img))fs.copyFileSync(R+'/'+c.img,'/tmp/i51/'+c.img);
fs.copyFileSync(R+'/data/data.json','/tmp/i51/data/data.json');
fs.copyFileSync('/tmp/i51/'+cmd(D0,'Hold at Any Cost').img,'/tmp/i51/'+cmd(D0,'Sorry About the Mess').img);
rep('imgvieja',run({IMGDIR:'/tmp/i51/'}));
console.log('fallos',miss);
