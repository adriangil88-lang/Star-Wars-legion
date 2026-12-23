const fs=require('fs'),cp=require('child_process');const R0=__dirname+'/../..';
const run=(env)=>cp.spawnSync('node',[__dirname+'/errata_cards_oracle.js'],{env:{...process.env,LIST:'',...env},timeout:280000}).stdout.toString();
const D0=JSON.parse(fs.readFileSync(R0+'/data/data.json','utf8'));
const up=(d,i)=>d.upgrades.find(u=>(u.i??u.id)===i);
const M={
 wdice:d=>{up(d,175).weapons[0][2]='white2,black2'},wkw:d=>{up(d,175).weapons[0][3]='Lethal 1'},wname:d=>{up(d,168).weapons[0][0]='Blaster Carbine'},wrng:d=>{up(d,263).weapons[0][1]='2-4'},
 precise:d=>{up(d,168).txt+=' This unit gains Precise 1.'},w2:d=>{up(d,385).weapons[0][3]='Blast, Impact 5'},w3:d=>{up(d,113).weapons[0][2]='black2'},
 txt:d=>{up(d,378).txt=up(d,378).txt.replace('removes','adds')},txtnum:d=>{up(d,88).txt=up(d,88).txt.replace(/\b1\b/,'7')},noun:d=>{d.upgrades=d.upgrades.filter(u=>(u.i??u.id)!==113)},
 cmd:d=>{const c=d.commands.find(c=>(c.id??c.i)===143);c.txt='Something else entirely that is not on the card at all.'},
 errname:d=>{d.units.find(u=>u.name==='Droidekas').name='Droidekaz'},
};
let miss=0;
for(const k in M){const d=JSON.parse(JSON.stringify(D0));M[k](d);fs.writeFileSync('/tmp/d48.json',JSON.stringify(d));const o=run({DATA:'/tmp/d48.json'});const hit=/VIOLACIONES|Error/.test(o);if(!hit)miss++;console.log(k,hit?'detectada':'NO DETECTADA')}
// imágenes antiguas: restaura las versiones previas (git HEAD) de varias unidades en un árbol temporal
fs.rmSync('/tmp/i48',{recursive:true,force:true});fs.mkdirSync('/tmp/i48/img',{recursive:true});
for(const f of fs.readdirSync(R0+'/img').filter(f=>/^u(5|54|111|140|183|186|211|154)\.webp$/.test(f)))cp.execSync(`git -C ${R0} show HEAD:img/${f} > /tmp/i48/img/${f}`);
for(const f of fs.readdirSync(R0+'/img').filter(f=>/^u\d+\.webp$/.test(f)&&!fs.existsSync('/tmp/i48/img/'+f)))fs.copyFileSync(R0+'/img/'+f,'/tmp/i48/img/'+f);
for(const u of ['u140','u186','u5']){const o=run({IMGDIR:'/tmp/i48'});const hit=/la imagen no es la carta/.test(o);if(!hit)miss++;console.log('imgvieja',hit?'detectada':'NO DETECTADA');break}
fs.writeFileSync('/tmp/t48.txt',fs.readFileSync(__dirname+'/errata_text.txt','utf8').replace(/BOSSK, TRANDOSHAN TERROR\nReplace/,'BOSSKX\nReplace'));{const o=run({TXT:'/tmp/t48.txt'});const hit=/VIOLACIONES/.test(o);if(!hit)miss++;console.log('errata_txt',hit?'detectada':'NO DETECTADA')}
console.log('fallos',miss);
