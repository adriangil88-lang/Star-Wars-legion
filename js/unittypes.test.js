// Tipo impreso en la carta de unidad (leído de las imágenes): Sabine/Boba/Din/Saxon "TROOPER" vs "MANDALORIAN TROOPER"
const D=require('../data/data.json'),A=require('./army.js');let fail=0;const ok=(c,m)=>{if(!c){console.log('FALLO',m);fail++}};
const PRINTED={28:'Trooper',108:'Trooper',37:'Trooper',53:'Trooper',91:'Trooper',214:'Trooper',226:'Trooper',
 202:'Mandalorian Trooper',220:'Mandalorian Trooper',51:'Mandalorian Trooper',109:'Mandalorian Trooper',231:'Mandalorian Trooper',0:'Mandalorian Trooper',217:'Mandalorian Trooper',232:'Mandalorian Trooper',233:'Mandalorian Trooper',223:'Mandalorian Trooper'};
for(const i in PRINTED)ok(D.units[i].type===PRINTED[i],`#${i} ${D.units[i].name}: tipo ${D.units[i].type} ≠ impreso ${PRINTED[i]}`);
const fp=D.upgrades.find(x=>x.name==='Flame Projector'&&!x.retired);
ok(!A.upgradeAllowed(fp,D.units[37]),'Sabine (Trooper) no puede llevar mejoras «Mandalorian Trooper Only»');
ok(A.upgradeAllowed(fp,D.units[202]),'Sabine (Mandalorian Trooper) sí');
console.log(fail?'unittypes FALLOS '+fail:'unittypes ok');process.exit(fail?1:0)
