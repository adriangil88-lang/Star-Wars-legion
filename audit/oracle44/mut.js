const fs=require('fs'),cp=require('child_process');const R0=__dirname+'/../..';
const run=(env)=>cp.spawnSync('node',[__dirname+'/recon_oracle.js'],{env:{...process.env,...env},timeout:250000}).stdout.toString();
const M={
 max:['army.js',s=>s.replace("recon:{label:'Recon',max:600,default:600","recon:{label:'Recon',max:700,default:700")],
 corps:['army.js',s=>s.replace("recon:{label:'Recon',max:600,default:600,ranks:{Commander:[1,1],Operative:[0,1],Corps:[2,4]","recon:{label:'Recon',max:600,default:600,ranks:{Commander:[1,1],Operative:[0,1],Corps:[2,5]")],
 cmd:['army.js',s=>s.replace("recon:{label:'Recon',max:600,default:600,ranks:{Commander:[1,1]","recon:{label:'Recon',max:600,default:600,ranks:{Commander:[1,2]")],
 flier:['army.js',s=>s.replace("recon:{label:'Recon',max:600,default:600,ranks:{Commander:[1,1],Operative:[0,1],Corps:[2,4],'Special Forces':[0,2],Support:[0,2],Heavy:[0,1]}","recon:{label:'Recon',max:600,default:600,ranks:{Commander:[1,1],Operative:[0,1],Corps:[2,4],'Special Forces':[0,2],Support:[0,2],Heavy:[0,1],Flier:[0,1]}")],
 heavy:['army.js',s=>s.replace("Support:[0,2],Heavy:[0,1]}}\n};","Support:[0,2],Heavy:[0,2]}}\n};")],
 field:['geometry.js',s=>s.replace("recon:[36,36]","recon:[72,36]")],
 blue:['state.js',s=>s.replace("S.blue=d==='block'?0:1}","S.blue=d==='block'?1:0}")],
 bluestd:['state.js',s=>s.replace("opts.blue===undefined&&S.format==='recon'","opts.blue===undefined&&S.format==='recon'&&false")],
 noroll:['state.js',s=>s.replace("S.blueRoll=d;","")],
 mbdie:['missionbuild.js',s=>s.replace("['block','block','block','surge','blank','blank']","['block','block','surge','surge','blank','blank']")],
 mbblue:['missionbuild.js',s=>s.replace("const blue=die==='block'?0:1;","const blue=die==='block'?1:0;")],
 mbpick:['missionbuild.js',s=>s.replace("const o=pick(obj),s=pick(sec)","const o=obj[0],s=pick(sec)")],
 mbadv:['missionbuild.js',s=>s.replace("a0=pick(adv0),a1=pick(adv1)","a0=pick(adv0),a1=pick(adv0)")],
 avail:['mission.js',s=>s.replace("function available(D,fmt){","function available(D,fmt){if(fmt==='recon')return ['BUNKER ASSAULT','CLOSE THE POCKET'];")],
};
let miss=0;
for(const k in M){fs.rmSync('/tmp/m44',{recursive:true,force:true});fs.mkdirSync('/tmp/m44');cp.execSync(`cp -r ${R0}/js /tmp/m44/js && cp -r ${R0}/data /tmp/m44/data`);
 const f='/tmp/m44/js/'+M[k][0];const a=fs.readFileSync(f,'utf8'),b=M[k][1](a);if(a===b){console.log(k,'MUTACIÓN NO APLICADA');miss++;continue}fs.writeFileSync(f,b);
 const o=run({ENGINE:'/tmp/m44/js'});const hit=/VIOLACIONES|Error|error/.test(o);if(!hit)miss++;console.log(k,hit?'detectada':'NO DETECTADA')}
// datos y texto
const D0=JSON.parse(fs.readFileSync(R0+'/data/data.json','utf8'));
const DM={mapW:d=>{d.maps['recon:BUNKER ASSAULT'].W=72},grid:d=>{d.maps['recon:CLOSE THE POCKET'].t.pop()},poi:d=>{d.maps['recon:INTERCEPT SIGNALS'].poi[0]=[99,6]}};
for(const k in DM){const d=JSON.parse(JSON.stringify(D0));DM[k](d);fs.writeFileSync('/tmp/d44.json',JSON.stringify(d));const o=run({DATA:'/tmp/d44.json'});const hit=/VIOLACIONES/.test(o);if(!hit)miss++;console.log(k,hit?'detectada':'NO DETECTADA')}
const T=fs.readFileSync(__dirname+'/recon_rules.txt','utf8');
for(const [k,f] of [['txtpts',t=>t.replace('exceed 600','exceed 700')],['txtcorps',t=>t.replace('Corps: Each army must include 2-4','Corps: Each army must include 3-4')],['txtdie',t=>t.replace('result is a D','result is an E')]]){fs.writeFileSync('/tmp/t44.txt',f(T));const o=run({TXT:'/tmp/t44.txt'});const hit=/VIOLACIONES|Error/.test(o);if(!hit)miss++;console.log(k,hit?'detectada':'NO DETECTADA')}
console.log('fallos',miss);
