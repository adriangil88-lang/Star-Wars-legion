const D=require('../data/data.json'),E=require('./state.js'),At=require('./attack.js'),assert=require('assert');
{const _r=At.resolve;At.resolve=(D_,S_,r_,a_,d_,c_,o_)=>_r(D_,S_,r_,a_,d_,c_,Object.assign({autoWound:true},o_))}
const f=n=>D.units.findIndex(u=>u.name===n&&u.img&&!u.dup_of);
console.log(At.parseRange('1-3'),At.parseRange('melee'),At.parseRange('melee-2'),At.parseRange('1-inf'));
let S=E.newGame(D,[{faction:'Empire',units:[{id:f('Stormtroopers')}],hand:[]},{faction:'Rebel',units:[{id:f('Rebel Troopers')}],hand:[]}],777);
const [a,b]=Object.keys(S.units);S.units[a].deployed=S.units[b].deployed=true;
S.units[a].minis.forEach((m,i)=>{m.x=10+i*1.2;m.y=10});S.units[b].minis.forEach((m,i)=>{m.x=18+i*1.2;m.y=10});
const po=At.poolOptions(D,S,a,b);console.log('band',po.band,'elig',JSON.stringify(po.eligible));assert.ok(po.ok);
const ch=po.eligible.map(e=>({mini:e.mini,weapon:e.weapons.find(w=>D.units[S.units[a].def].weapons[w].rng==='1-3')})).filter(c=>c.weapon!==undefined);
let tot=0,N=300;for(let k=0;k<N;k++){const S2=JSON.parse(JSON.stringify(S));let seed=k;const rnd=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
 const r=At.resolve(D,S2,rnd,a,b,ch,{});assert.ok(!r.error,r.error);tot+=r.wounds}
console.log('heridas medias por ataque (4 blancos, defensa blanca):',(tot/N).toFixed(2));
assert.ok(tot/N>0&&tot/N<2);
console.log('attack ok');
