// ORÁCULO 871 (FAQ Sniper Team: mejora los dados solo si «la unidad no ha hecho un Movimiento durante esta Activación» y cada miniatura tiene LOS)
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),AT=require(J+'attack.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const nm=n=>D.units.findIndex(u=>u.name===n&&!u.dup_of);
const upI=n=>D.upgrades.findIndex(u=>u.name===n);
const run=(up,mode,los)=>{const id=nm('Stormtroopers');const S=E.newGame(D,[{faction:'Empire',units:[{id,upgrades:[upI(up)]}],hand:[]},{faction:'Rebel',units:[{id:nm('Rebel Troopers')}],hand:[]}],3,{});
 for(const k in S.units)S.units[k].deployed=true;const X=S.players[0].units[0],Z=S.players[1].units[0];
 S.units[X].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=20;m.dead=false;m.ang=Math.PI/2});S.units[Z].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=40;m.dead=false});
 S.phase='activation';S.sub='acting';S.turn=0;S.units[X].order={rank:'Corps',faceup:true};S.cur={uid:X,actions:2,done:[],suppressed:false,needRally:false};
 if(mode==='free')S.cur.nMoves=1;if(mode==='done')S.cur.done=['move'];
 const ch=AT.autoChoices(D,S,X,Z,true);const r=E.apply(D,S,{t:'attack',p:0,uid:X,target:Z,choices:ch});if(r.error)return 'ERR '+r.error;return (r.events.find(e=>e.t==='roll')||{col:[]}).col.join(',')};
for(const up of ['DH-447 Sniper','DLT-19X Sniper']){
 const a=run(up,'none'),b=run(up,'done'),c=run(up,'free');
 chk(up+': sin mover y con LOS mejora ('+a+')',a!==b&&!/ERR/.test(a));tick('none');
 chk(up+': tras Movimiento estándar no mejora ('+b+')',!/ERR/.test(b)&&b!==a);tick('std');
 chk(up+': tras Movimiento libre (nMoves) no mejora: igual que estándar ('+c+' vs '+b+')',c===b);tick('free')}
console.log('ORÁCULO 871 (Sniper Team) : '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.join('\n'):'SIN VIOLACIONES');
