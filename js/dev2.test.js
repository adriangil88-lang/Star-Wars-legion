const D=require('../data/data.json'),E=require('./state.js'),A=require('./attack.js');
let f=0;const ok=(c,m)=>{if(!c){f++;console.log('FALLO',m)}};
const id=(n,t)=>D.units.findIndex(u=>u.name===n&&(!t||u.title===t)&&!u.dup_of);const up=n=>D.upgrades.findIndex(u=>u.name===n&&!u.retired);
// Waxer: 1 Surge al caer una miniatura, una vez por Turno
const S=E.newGame(D,[{faction:'Republic',units:[{id:id('Clone Trooper Infantry'),upgrades:[up('Waxer')]}],hand:[]},{faction:'Empire',units:[{id:id('Stormtroopers')}],hand:[]}],3,{});
const w=S.units[S.players[0].units[0]];w.deployed=true;w.minis.forEach((m,i)=>{m.x=20+i*2;m.y=20;m.ang=0});
let ev=[];const s0=w.tokens.surge||0;
const lead=w.minis.findIndex(m=>!m.dead);
w.minis.forEach(m=>m.wounds=0);
A.woundUnit(D,w,1,ev,S.players[0].units[0],(k,o)=>o[0],'t');
ok(w.minis.some(m=>m.dead),'cae alguna miniatura');
ok((w.tokens.surge||0)===s0+1,'Waxer: +1 Surge (una vez por Turno) tokens='+w.tokens.surge+' esperado '+(s0+1));
// Veteran Operators: tokens en la carta
const S2=E.newGame(D,[{faction:'Empire',units:[{id:id('Imperial Special Forces'),upgrades:[up('Veteran Operators')]}],hand:[]},{faction:'Rebel',units:[{id:id('Rebel Troopers')}],hand:[]}],3,{});
const v=S2.units[S2.players[0].units[0]];ok(A.upHas(D,v,'Veteran Operators'),'VO equipada');
console.log(f?'FALLOS':'dev2 ok');process.exit(f?1:0)
