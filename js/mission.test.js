const D=require('../data/data.json'),E=require('./state.js'),M=require('./mission.js'),assert=require('assert');
const f=n=>D.units.findIndex(u=>u.name===n&&u.img&&!u.dup_of);
const mk=(name,blue)=>{const sp=[{faction:'Empire',units:[{id:f('Stormtroopers')},{id:f('Stormtroopers')},{id:f('Darth Vader')}],hand:[]},{faction:'Rebel',units:[{id:f('Rebel Troopers')},{id:f('Rebel Troopers')},{id:f('Luke Skywalker')}],hand:[]}];
 const S=E.newGame(D,sp,7,{mission:name,blue,cards:false});S.units&&Object.values(S.units).forEach(u=>{u.deployed=true});return S};
const put=(S,uid,x,y)=>{S.units[uid].minis.forEach((m,i)=>{m.x=x+i*1.3;m.y=y;m.ang=0})};
// orientación: azul arriba si blue=0, abajo si blue=1
let S=mk('PAYLOAD',0);assert.strictEqual(M.cell(S,10,3),'B');assert.strictEqual(M.cell(S,10,33),'R');
S=mk('PAYLOAD',1);assert.strictEqual(M.cell(S,10,3),'R');assert.strictEqual(M.cell(S,10,33),'B');
// Recon: azul a la derecha -> se gira para quedar arriba
S=E.newGame(D,[{faction:'Empire',units:[{id:f('Stormtroopers')}],hand:[]},{faction:'Rebel',units:[{id:f('Rebel Troopers')}],hand:[]}],1,{mission:'BUNKER ASSAULT',blue:0,format:'skirmish',cards:false});
assert.strictEqual(S.mission.W,36);assert.ok(S.mission.poi.length===4);assert.strictEqual(M.cell(S,18,1)+M.cell(S,18,34),'BR');
// Breakthrough: puntos de un Checkpoint en territorio aliado sin contestar, y 2 VP por uno asegurado en territorio enemigo
S=mk('BREAKTHROUGH',0);const m=S.mission;console.log(m.poi.map(p=>p.x+','+p.y+':'+M.terrOfPoi(S,p,0)).join(' '));
const ids=Object.keys(S.units);// u1,u2 imperio(0), u3 vader; u4,u5 rebeldes, u6 luke
Object.values(S.units).forEach(u=>put(S,u.uid,5,34)); // lejos de todo, salvo ya colocados
const aly=m.poi.find(p=>M.terrOfPoi(S,p,0)==='ally'),eny=m.poi.find(p=>M.terrOfPoi(S,p,0)==='enemy');
assert.ok(aly&&eny);
put(S,'u1',eny.x+2.5,eny.y);   // J0 contesta un Checkpoint en territorio enemigo -> lo asegura
S.round=2;const ev=[];M.scoreEndPhase(D,S,ev);
console.log(ev);assert.ok(S.vp[0]>=2);
// contestado por enemigo: el aliado no puntúa
S=mk('BREAKTHROUGH',0);Object.values(S.units).forEach(u=>put(S,u.uid,5,34));const a2=S.mission.poi.find(p=>M.terrOfPoi(S,p,0)==='ally');
S.round=2;let e2=[];M.scoreEndPhase(D,S,e2);const base=S.vp[0];assert.ok(base>=1); // sin contestar punto aliado
put(S,'u4',a2.x+2.5,a2.y);e2=[];const before=S.vp[0];M.scoreEndPhase(D,S,e2);assert.ok(S.vp[0]-before<base);
// ronda 1 no puntúa
S=mk('BREAKTHROUGH',0);S.round=1;M.scoreEndPhase(D,S,[]);assert.deepStrictEqual(S.vp,[0,0]);
// ganar por 12 VP en la Fase Final
S=mk('BREAKTHROUGH',0);S.vp=[12,3];S.phase='activation';S.players.forEach(p=>p.pool=[]);Object.values(S.units).forEach(u=>u.order=null);
const r=E.apply(D,{...S,sub:'acting',turn:0,cur:{uid:'u1',actions:0,done:[]}},{t:'endActivation',p:0});
console.log(r.error||('fase '+r.state.phase+' ganador '+r.state.winner+' '+r.state.reason));assert.strictEqual(r.state.winner,0);
console.log('mission ok');
