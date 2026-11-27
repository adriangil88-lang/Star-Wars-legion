const D=require('../data/data.json'),E=require('./state.js'),B=require('./builder.js');
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FALLO',m)}};
const ui=(n)=>D.units.findIndex(u=>u.name===n&&u.img&&!u.dup_of);
const S=E.newGame(D,[{faction:'Empire',units:[{id:ui('DF-90 Mortar Trooper')},{id:ui('Stormtroopers')},{id:ui('DF-90 Mortar Trooper')}],hand:[]},{faction:'Rebel',units:[{id:ui('Rebel Troopers')}],hand:[]}],3,{});
const [a,b,c]=S.players[0].units;
S.pend=[{k:'place',p:0,eff:'prepDeploy',uid:a,r:1,optional:true,c:{terr:'allied',p:0},data:{}},{k:'place',p:1,eff:'prepDeploy',uid:S.players[1].units[0],r:1,optional:true,c:{terr:'allied',p:1},data:{}},{k:'place',p:0,eff:'prepDeploy',uid:c,r:1,optional:false,c:{terr:'allied',p:0},data:{}}];
let r=E.apply(D,S,{t:'prepPick',p:0,uid:c});ok(!r.error,'prepPick válido: '+r.error);
ok(r.state.pend[0].uid===c&&r.state.pend[2].uid===a,'se intercambian los turnos de despliegue');
ok(r.state.pend[0].optional===false&&r.state.pend[2].optional===true,'se intercambia también la opcionalidad');
r=E.apply(D,S,{t:'prepPick',p:0,uid:b});ok(!!r.error,'unidad no encolada rechazada');
r=E.apply(D,S,{t:'prepPick',p:1,uid:c});ok(!!r.error,'no puede el otro jugador');
// jugable con exceso de puntos
const army={faction:'Empire',format:'standard',limit:100,units:[{id:ui('Stormtroopers'),upgrades:[]}]};
const AR=require('./army.js');const v=AR.validate(D,army);
console.log(fails?'FALLOS':'prep ok',v.errors.slice(0,2));
process.exit(0);
