const D=require('../data/data.json'),E=require('./state.js'),B=require('./board.js'),assert=require('assert');
const f=n=>D.units.findIndex(u=>u.name===n&&u.img&&!u.dup_of);
let S=E.newGame(D,[{faction:'Empire',units:[{id:f('Stormtroopers')},{id:f('Stormtroopers')}],hand:[]},{faction:'Rebel',units:[{id:f('Rebel Troopers')}],hand:[]}],1);
const ids=Object.keys(S.units);ids.forEach(i=>S.units[i].deployed=true);
// 2 unidades apiladas en el mismo punto, la tercera lejos
S.units[ids[0]].minis.forEach(m=>{m.x=10;m.y=10});S.units[ids[1]].minis.forEach(m=>{m.x=10.3;m.y=10});S.units[ids[2]].minis.forEach(m=>{m.x=40;m.y=20});
assert.deepStrictEqual(B.candidates(D,S,10,10).sort(),[ids[0],ids[1]].sort());          // popup (2)
assert.deepStrictEqual(B.candidates(D,S,40,20),[ids[2]]);                                 // directa (1)
assert.deepStrictEqual(B.candidates(D,S,60,5),[]);                                        // nada
assert.deepStrictEqual(B.candidates(D,S,10,10,u=>u.owner===0&&u.uid===ids[1]),[ids[1]]); // filtro de elegibles -> 1 -> directa
console.log('board ok');
global.window=global.window||{SWL_NOANIM:1};global.devicePixelRatio=global.devicePixelRatio||1;
// dibujo con miniaturas fantasma (recolocar en Cohesión) sin excepciones
{const ctx=new Proxy({},{get:(t,k)=>typeof k==='string'&&k!=='canvas'?(()=>{}):undefined,set:()=>true});const cv={width:800,height:600,getContext:()=>ctx,addEventListener(){},style:{},getBoundingClientRect:()=>({width:800,height:600})};
 const Bd=B.Board||B;const S2=JSON.parse(JSON.stringify(S));const bd=new Bd(cv,D,()=>S2);bd.ghost={uid:ids[0],sel:1,pos:S2.units[ids[0]].minis.map((m,i)=>({x:10+i,y:12,ang:0}))};bd.draw();console.log('board ghost ok')}
