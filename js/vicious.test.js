const D=require('../data/data.json'),E=require('./state.js'),A=require('./attack.js');
let f=0;const ok=(c,m)=>{if(!c){f++;console.log('FALLO',m)}};
const id=n=>D.units.findIndex(u=>u.name===n&&!u.dup_of);
const S=E.newGame(D,[{faction:'Mercenary',units:[{id:id('Bossk')}],hand:[]},{faction:'Rebel',units:[{id:id('Rebel Troopers')}],hand:[]}],5,{});
const a=S.players[0].units[0],b=S.players[1].units[0];
S.units[a].minis[0].x=10;S.units[a].minis[0].y=10;S.units[b].minis.forEach((m,i)=>{m.x=14+i*.5;m.y=10;m.dead=false});S.units[a].deployed=S.units[b].deployed=true;
ok(A.ukw(D,S.units[a]).includes('Vicious 2'),'Bossk Vicious 2');
ok(D.units[id('Cad Bane')].kw.includes('Uncanny Luck 3')&&D.units[id('IG-88')].kw.includes('Relentless'),'datos nuevos');
ok(D.units[id('Bossk')].weapons[0].dice.white===3&&D.units[id('Bossk')].weapons[0].dice.black===2,'Frenzy dados');
console.log(f?'FALLOS':'vicious ok');process.exit(f?1:0)
