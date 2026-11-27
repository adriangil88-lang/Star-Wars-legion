const D=require('../data/data.json'),E=require('./state.js'),CF=require('./cardfx.js');
let f=0;const ok=(c,m)=>{if(!c){f++;console.log('FALLO',m)}};
const id=n=>D.units.findIndex(u=>u.name===n&&!u.dup_of&&(D.units.find(x=>x.name===n&&!x.dup_of).faction));
const S=E.newGame(D,[{faction:'Republic',bf:'custclone',units:[{id:D.units.findIndex(u=>u.name==='Clone Trooper Infantry'&&!u.dup_of)}],hand:[]},{faction:'Rebel',units:[{id:D.units.findIndex(u=>u.name==='Rebel Troopers'&&!u.dup_of)}],hand:[]}],3,{});
const ci=D.commands.findIndex(c=>c.name==='Assault'&&!c.retired);const ci2=D.commands.findIndex(c=>c.name==='Aggression');
S.players[0].played=ci;S.players[1].played=ci2;CF.bfRevealed(D,S,[3,2]);
ok(CF.atReady(S,0),'At the Ready con Assault');ok(!CF.atReady(S,1),'rival no');
S.round++;ok(!CF.atReady(S,0),'termina con la Ronda');
S.players[0].played=ci2;CF.bfRevealed(D,S,[2,2]);ok(!CF.atReady(S,0),'Aggression no activa');
console.log(f?'FALLOS':'atready ok');process.exit(f?1:0)
