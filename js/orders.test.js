// Órdenes: cada cadena "units" de cada carta de mando se interpreta sin ambigüedad (n, filtro, grupos, nombradas)
const E=require('./state.js'),D=require('../data/data.json');let fail=0;const ok=(c,m)=>{if(!c){console.log('FALLO',m);fail++}};
const seen=new Set();
for(const c of D.commands){if(c.retired||!c.units||seen.has(c.units))continue;seen.add(c.units);const o=E.parseOrders(c.units);
 ok(!o.unknown,c.name+' cadena no interpretada: '+c.units);
 ok(o.n>0||o.named.length>0||/^NO UNITS$/i.test(c.units),c.name+' sin órdenes: '+c.units);
 if(o.groups)ok(o.groups.reduce((a,g)=>a+g.n,0)===o.n,c.name+' grupos');}
const p=s=>E.parseOrders(s);
ok(p('1 COMMANDER AND 2 CORPS? UNITS').n===3&&p('1 COMMANDER AND 2 CORPS? UNITS').groups.length===2,'Commander AND 2 Corps');
ok(p('1 SPECIAL FORCES UNIT OR 1 SUPPORT? UNIT').n===1,'1 SF o 1 Support = 1 orden');
ok(p('3 TROOPER UNITS').n===3&&p('NO UNITS').n===0&&p('2 UNITS').filter===null,'básicos');
ok(p('GAR SAXON & 2 TROOPER UNITS').n===2&&p('GAR SAXON & 2 TROOPER UNITS').named.length===1,'nombrada + 2');
console.log(fail?'orders FALLOS '+fail:'orders ok ('+seen.size+' cadenas)');process.exit(fail?1:0)
