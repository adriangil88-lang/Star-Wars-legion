const D=require('../data/data.json'),E=require('./state.js'),A=require('./attack.js');
let f=0;const ok=(c,m)=>{if(!c){f++;console.log('FALLO',m)}};
const id=n=>D.units.findIndex(u=>u.name===n&&!u.dup_of);const up=n=>D.upgrades.findIndex(u=>u.name===n&&!u.retired);
const S=E.newGame(D,[{faction:'Mercenary',units:[{id:id('IG-88'),upgrades:[up('Focused on the Kill')]},{id:id('Bossk')}],hand:[]},{faction:'Rebel',units:[{id:id('Rebel Troopers')}],hand:[]}],5,{});
const g=S.units[S.players[0].units[0]];
ok(A.upHas(D,g,'Focused on the Kill'),'IG-88 lleva la mejora');
const ev=[];A.woundUnit(D,g,9,ev,'x');
ok(!g.defeated&&!g.minis[0].dead,'no cae al alcanzar el umbral (heridas '+g.minis[0].wounds+')');
ok(g.minis[0].wounds===A.wThr(D,g,0),'heridas limitadas al umbral');
// bounty bloquea fichas del defensor
const b=S.units[S.players[1].units[0]];b.tokens.bounty=1;b.tokens.dodge=2;
g.deployed=true;
console.log(f?'FALLOS':'fotk ok');process.exit(f?1:0)
