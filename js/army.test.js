const D=require('../data/data.json'),A=require('./army.js');
// 1) cobertura de restricciones: cada upgrade con include.unit debe casar con >=1 unidad
let miss=[];D.upgrades.forEach(u=>{const m=u.restr&&u.restr.include&&u.restr.include.unit;if(m)for(const n of m){const a=require('./army.js');if(!D.units.some(x=>a.unitMatches(x,{unit:[n]})))miss.push(n)}});
console.log('nombres de unidad en restricciones sin unidad:',[...new Set(miss)].length,[...new Set(miss)].slice(0,15));
// 2) ejército de prueba
const find=n=>D.units.findIndex(u=>u.name===n&&u.img);
const ids=['Luke Skywalker','Rebel Troopers','Rebel Troopers','Rebel Troopers','Rebel Commandos'].map(find);console.log(ids);
const r=A.validate(D,{format:'standard',faction:'Rebel',units:ids.map(id=>({id,upgrades:[]}))});console.log(r);
const bf=A.validate(D,{format:'standard',battleForce:'501',units:[]});console.log(bf.errors.slice(0,3));
