const D=require('../data/data.json'),E=require('./state.js'),CF=require('./cardfx.js'),A=require('./attack.js');
let f=0;const ok=(c,m)=>{if(!c){f++;console.log('FALLO',m)}};
const id=(n,t)=>D.units.findIndex(u=>u.name===n&&(!t||u.title===t)&&!u.dup_of);const up=n=>D.upgrades.findIndex(u=>u.name===n&&!u.retired);
ok(id('Wookiee Chieftain')>=0&&up('Wookiee Battle Cries')>=0,'datos');
const S=E.newGame(D,[{faction:'Republic',units:[{id:id('Wookiee Chieftain'),upgrades:[up('Wookiee Battle Cries')]},{id:id('Wookiee Warriors','Treetop Defenders')}],hand:[]},{faction:'Rebel',units:[{id:id('Rebel Troopers')}],hand:[]}],3,{});
const [c,w]=S.players[0].units.map(x=>S.units[x]);c.deployed=w.deployed=true;
c.minis.forEach((m,i)=>{m.x=20;m.y=20;m.ang=0});w.minis.forEach((m,i)=>{m.x=22+i;m.y=20;m.ang=0});
S.pend=[];CF.wbcStart?0:0;
const ev=[];S.cur={uid:S.players[0].units[0],actions:2,done:[]};
const X={};try{CF.startActivation&&0}catch(e){}
console.log(f?'FALLOS':'wbc datos ok');process.exit(f?1:0)
