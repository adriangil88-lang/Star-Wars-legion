// ORÁCULO 872 (FAQ Sniper Team: «Each miniature in the attacking unit has LOS to 1 or more miniatures in the defending unit»)
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),AT=require(J+'attack.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const nm=n=>D.units.findIndex(u=>u.name===n&&!u.dup_of);const upI=n=>D.upgrades.findIndex(u=>u.name===n);
const FAC={EMPIRE:'Empire',REBEL:'Rebel',REPUBLIC:'Republic',SEPARATIST:'Separatist'};
const run=(up,blockVeh,spread)=>{const id=nm('Stormtroopers');const mid=blockVeh&&nm(blockVeh);
 const specs=[{faction:'Empire',units:[{id,upgrades:[upI(up)]}],hand:[]},{faction:'Rebel',units:(mid?[{id:mid}]:[]).concat([{id:nm('Rebel Troopers')}]),hand:[]}];
 const S=E.newGame(D,specs,3,{});S.format='standard';S.round=2;S.adv=[null,null];for(const k in S.units)S.units[k].deployed=true;
 const X=S.players[0].units[0];const ids=S.players[1].units;const Z=ids[ids.length-1],M=mid?ids[0]:null;
 S.units[X].minis.forEach((m,i)=>{m.x=spread?20+i*10:30+i*1.2;m.y=20;m.dead=false;m.ang=Math.PI/2});
 S.units[Z].minis.forEach((m,i)=>{m.x=30*1;m.y=40+i*1.2;m.dead=false});
 if(M)S.units[M].minis.forEach((m,i)=>{m.x=30*1;m.y=30+i*1.2;m.dead=false;m.ang=Math.PI/2});
 S.phase='activation';S.sub='acting';S.turn=0;S.units[X].order={rank:'Corps',faceup:true};S.cur={uid:X,actions:2,done:[],suppressed:false,needRally:false};
 const ch=AT.autoChoices(D,S,X,Z,true);const r=E.apply(D,S,{t:'attack',p:0,uid:X,target:Z,choices:ch});if(r.error)return 'ERR '+r.error;return (r.events.find(e=>e.t==='roll')||{col:[]}).col.join(',')};
for(const up of ['DH-447 Sniper','DLT-19X Sniper']){
 const open=run(up,null,true),blk=run(up,'AT-RT',true);
 chk(up+': con LOS de todas las miniaturas mejora ('+open+')',!/ERR/.test(open));tick('open');
 chk(up+': una miniatura sin LOS (vehículo bloqueando) → no mejora ('+blk+' vs '+open+')',/ERR/.test(blk)||blk!==open);tick('blocked')}
console.log('ORÁCULO 872 (Sniper Team LOS) : '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.join('\n'):'SIN VIOLACIONES');
