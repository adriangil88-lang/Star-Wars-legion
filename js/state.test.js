const D=require('../data/data.json'),E=require('./testprio.js')(require('./state.js')),assert=require('assert');
const f=n=>D.units.findIndex(u=>u.name===n&&u.img&&!u.dup_of);
const hand=names=>names.map(n=>D.commands.findIndex(c=>c.name===n));
console.log(E.parseOrders('3 TROOPER UNITS'),E.parseOrders('1 UNIT'),E.parseOrders('NO UNITS'));
const A={name:'A',faction:'Empire',units:[{id:f('Darth Vader')},{id:f('Stormtroopers')},{id:f('Stormtroopers')}],hand:hand(['Standing Orders','Ambush','Push'])};
const B={name:'B',faction:'Rebel',units:[{id:f('Luke Skywalker')},{id:f('Rebel Troopers')}],hand:hand(['Standing Orders','Ambush','Push'])};
let S=E.newGame(D,[A,B],12345);
const step=a=>{const r=E.apply(D,S,a);if(r.error)throw new Error(JSON.stringify(a)+' -> '+r.error);S=r.state;return r.events};
const amb=hand(['Ambush'])[0];
console.log(step({t:'selectCard',p:0,card:amb}),step({t:'selectCard',p:1,card:hand(['Push'])[0]}));
assert.strictEqual(S.priority,0);                         // 1 pip < 2 pips
const vader=S.players[0].units[0],luke=S.players[1].units[0];
step({t:'nominate',p:1,uid:luke});step({t:'nominate',p:0,uid:vader});
assert.ok(E.apply(D,S,{t:'issue',p:0,uids:[]}).error);     // debe emitir las órdenes posibles
step({t:'issue',p:0,uids:[S.players[0].units[1]]});
step({t:'issue',p:1,uids:[S.players[1].units[1],luke]});
assert.strictEqual(S.phase,'activation');
console.log('pools',S.players.map(p=>p.pool),'pass',S.players.map(p=>p.pass));
// activar la unidad con orden y moverla (despliegue)
const st=S.players[0].units[1];step({t:'activate',p:0,uid:st});
const def=D.units[S.units[st].def];console.log('speed',def.speed,'nmini',S.units[st].minis.length);
const pos=S.units[st].minis.map((_,i)=>({x:30+i*1.2,y:2+(i?0.5:0)}));
step({t:'move',p:0,uid:st,speed:1,pos});
assert.ok(S.units[st].deployed);
step({t:'endActivation',p:0});
console.log('turno',S.turn,'sub',S.sub);

// --- acciones de combate: Aim, Standby, Attack ---
S.units[S.players[1].units[1]].deployed=true;S.units[S.players[1].units[1]].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=14});
const st2=S.players[0].units[2];
// turno del jugador 1: activa su unidad con orden y apunta
const r1=S.players[1].units[1];step({t:'activate',p:1,uid:r1});
step({t:'aim',p:1,uid:r1});assert.ok(E.apply(D,S,{t:'aim',p:1,uid:r1}).error);       // Aim solo una vez
assert.strictEqual(S.units[r1].tokens.aim,1);
step({t:'standby',p:1,uid:r1});assert.strictEqual(S.units[r1].tokens.standby,1);
console.log('combat actions ok');
console.log('state ok');
