const G=require('./geometry.js');const assert=require('assert');
const c=(x,y)=>G.baseShape('small',x,y,0);
assert.ok(Math.abs(G.gap(c(0,0),c(3,0))-(3-27/25.4))<1e-9);
assert.strictEqual(G.rangeBand(G.gap(c(0,0),c(27/25.4,0))),0);   // contacto
assert.strictEqual(G.rangeBand(G.gap(c(0,0),c(5,0))),1);   // 4" -> Range 1
assert.strictEqual(G.rangeBand(G.gap(c(0,0),c(7.5,0))),2); // 6.5" -> Range 2
assert.strictEqual(G.rangeBand(G.gap(c(0,0),c(40,0))),6);
assert.ok(G.withinHalf(c(0,0),c(4,0)));assert.ok(!G.withinHalf(c(0,0),c(4.3,0)));
const m=G.baseShape('snail',10,10,0);assert.ok(G.gap(c(0,10),m)>0); // círculo-pill
assert.strictEqual(G.gap(G.baseShape('large',0,0,0),G.baseShape('large',1,1,0.3)),0);              // solape
assert.ok(G.canMoveTo(c(0,0),c(5.9,0),2)); assert.ok(!G.canMoveTo(c(0,0),c(6.2,0),2)); assert.ok(Math.abs(G.templateLen(3)-175/25.4)<1e-9&&Math.abs(G.templateLen(1,true)-69/25.4)<1e-9); // herramientas 75/125/175 mm (69/119/169 con muesca)
assert.ok(G.inField(c(0.6,0.6),'standard')&&!G.inField(c(0.2,0.5),'standard'));
console.log('geometry ok');
