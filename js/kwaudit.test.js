const D=require('../data/data.json'),Army=require('./army.js'),assert=require('assert');
const id=n=>D.units.findIndex(u=>u.name===n);
// Flexible Response 2: sin 2 mejoras -> error
const g=id('Guerilla Troopers');assert(g>=0);
const r=Army.validate(D,{faction:'Rebel',units:[{id:g,upgrades:[]}]});
assert(r.errors.some(e=>/Flexible Response/.test(e)),'Flexible Response debe exigir mejoras');
// Associate: la hermana no cuenta su rango si está Fifth Brother
const s7=id('Seventh Sister'),fb=id('Fifth Brother');
if(s7>=0&&fb>=0){const a=Army.validate(D,{faction:'Empire',units:[{id:s7,upgrades:[]},{id:fb,upgrades:[]}]}),b=Army.validate(D,{faction:'Empire',units:[{id:s7,upgrades:[]}]});
 const mx=r=>r.errors.filter(e=>/Rango Operative: \d+>/.test(e)).length;assert(mx(a)<=mx(b))}
console.log('kwaudit ok');
