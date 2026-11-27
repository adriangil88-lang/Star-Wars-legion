const G=require('./geometry.js'),L=require('./los.js'),assert=require('assert');
const mini=(x,y,u,id)=>({id,unit:u,x,y,shape:G.baseShape('small',x,y,0)});
const wall={id:'w',poly:[[9,0],[11,0],[11,20],[9,20]],h:6,type:'obstacle',cover:'heavy'};
const W={terrain:[wall],blockers:[]};
assert.ok(!L.hasLOS(mini(5,10,1,'a'),mini(15,10,2,'b'),W));           // muro alto bloquea
assert.ok(L.hasLOS(mini(5,30,1,'a'),mini(15,30,2,'b'),W));            // fuera del muro
const low={id:'l',poly:[[9,0],[11,0],[11,20],[9,20]],h:0.8,type:'scatter',cover:'light'};
assert.ok(L.hasLOS(mini(5,10,1,'a'),mini(15,10,2,'b'),{terrain:[low]})); // bajo: se ve por encima
// obscured por terreno cercano al defensor
const crate={id:'c',poly:[[13,8],[14.5,8],[14.5,12],[13,12]],h:2.2,type:'scatter',cover:'light'};
const A=mini(5,10,1,'a'),D=[mini(16,10,2,'d1'),mini(16,16,2,'d2')];
const c=L.coverOf(A,D,{terrain:[crate]});console.log(c);
assert.ok(c.obscured>=1);
// vehículo bloquea LOS
const veh={id:'v',unit:3,shape:G.baseShape('huge',10,10,0),h:3.5};
assert.ok(!L.hasLOS(mini(2,10,1,'a'),mini(18,10,2,'b'),{terrain:[],blockers:[veh]}));
// tropas no bloquean
assert.ok(L.hasLOS(mini(2,10,1,'a'),mini(18,10,2,'b'),{terrain:[],blockers:[]}));
console.log('los ok');
// --- Auditoría 23-nov: rayo exacto contra muros finos (antes un muro de 0,05" se colaba por el paso de 0,2") ---
{const Los=require('./los.js'),G=require('./geometry.js');
 const A={id:'a',unit:'ua',shape:{t:'c',x:10,y:10,r:0.5}},B={id:'b',unit:'ub',shape:{t:'c',x:16,y:10,r:0.5}};
 const wall={id:'w',h:5,type:'obstacle',blocks:true,cover:'heavy',poly:[[13,-20],[13.05,-20],[13.05,40],[13,40]]};
 const assert=require('assert');
 assert.strictEqual(Los.hasLOS(A,B,{terrain:[wall]}),false,'muro fino alto bloquea LOS');
 const low={...wall,h:0.1};assert.strictEqual(Los.hasLOS(A,B,{terrain:[low]}),true,'muro de 0,1" no bloquea (la silueta es más alta)');
 const bar={id:'w2',h:5,type:'obstacle',blocks:true,poly:[[13,5],[13.05,5],[13.05,15],[13,15]]};
 assert.strictEqual(Los.hasLOS(A,B,{terrain:[bar]}),false,'un poste fino y alto de 10" que cubre toda la anchura de las siluetas bloquea');
 const post={id:'w3',h:5,type:'obstacle',blocks:true,poly:[[13,9.9],[13.05,9.9],[13.05,10.1],[13.05,10.1]]};
 assert.strictEqual(Los.hasLOS(A,B,{terrain:[post]}),true,'un poste de 0,2" no oculta una peana de 1" de diámetro: hay rayos libres a los lados');
 console.log('los exacto ok')}
