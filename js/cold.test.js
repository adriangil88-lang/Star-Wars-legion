const D=require('../data/data.json'),E=require('./state.js'),A=require('./attack.js');
let f=0;const ok=(c,m)=>{if(!c){f++;console.log('FALLO',m)}};
const id=n=>D.units.findIndex(u=>u.name===n&&!u.dup_of);const up=n=>D.upgrades.findIndex(u=>u.name===n&&!u.retired);
const S=E.newGame(D,[{faction:'Mercenary',units:[{id:id('Bossk'),upgrades:[up('Cold Blooded')]}],hand:[]},{faction:'Rebel',units:[{id:id('Rebel Troopers')}],hand:[]}],3,{});
const b=S.units[S.players[0].units[0]],t=S.units[S.players[1].units[0]];b.deployed=t.deployed=true;
b.minis.forEach((m,i)=>{m.x=20+i*3;m.y=20;m.ang=0});
let placed=false;for(let d=0.6;d<=2.5&&!placed;d+=0.05){t.minis.forEach((m,i)=>{m.x=20+d;m.y=20+i*3;m.ang=0});if(A.isEngaged(D,S,b)){placed=true}}
ok(placed,'contacto de base');
const bid=S.players[0].units[0],tid=S.players[1].units[0];
const trig=ids=>{S.pend=[];S.cur={uid:bid,rngTgt:ids,actions:1,done:[]};E.coldTrigger(D,S,bid,[]);return S.pend.filter(p=>p.data&&p.data.card!=='x')};
ok(trig([]).length===0,'sin ataque a distancia previo no hay Ataque gratuito');
let p=trig([tid]);ok(p.length===1&&p[0].eff==='charge'&&p[0].data.tr===tid,'Cold Blooded ofrece Ataque gratuito contra la unidad atacada a distancia');
b.upgrades=[];p=trig([tid]);ok(p.length===0,'sin la mejora no hay ofrecimiento');
console.log(f?'FALLOS':'cold ok');process.exit(f?1:0)
