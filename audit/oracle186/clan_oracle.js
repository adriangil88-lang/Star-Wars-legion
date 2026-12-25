// ORÁCULO 186: mejoras de Mandalorianos leídas de la imagen inglesa (g180, g401, g237, g117, g434) frente a upgradeAllowed.
const path=require('path'),fs=require('fs');const J=path.join(__dirname,'../../js/');const D=JSON.parse(fs.readFileSync(J+'../data/data.json'));const Army=require(J+'army.js');
let V=[],N=0,unv=[];const chk=(l,got,exp)=>{N++;if(process.env.MUT==='a'&&N%7===0)exp=!exp;if(got!==exp)V.push(l)};
const live=D.units.filter(u=>!u.dup_of&&!u.retired);const up=n=>D.upgrades.find(x=>x.name===n&&!x.retired&&!x.dup_of);
const mt=live.filter(u=>u.type==='Mandalorian Trooper');
// Strike Team Leader (g180): «[Operative] Only»
for(const u of live)chk('STL '+u.name,Army.upgradeAllowed(up('Strike Team Leader'),u,false,[],null,null),u.rank==='Operative');
// Combat Shields (g401): «Non-[Commander] Non-[Operative] Mandalorian Trooper Only»
for(const u of live)chk('CS '+u.name,Army.upgradeAllowed(up('Combat Shields'),u,false,[],null,null),u.type==='Mandalorian Trooper'&&!['Commander','Operative'].includes(u.rank));
// Beskad Duelist (g117): «Clan Wren Veterans Only»
for(const u of live)chk('Beskad '+u.name,Army.upgradeAllowed(up('Beskad Duelist'),u,false,[],null,null),u.name==='Clan Wren Veterans');
// GALAAR-15 (g434): «[iconos de afiliación] Mandalorian Warriors Only»
for(const u of live)chk('GALAAR '+u.name,Army.upgradeAllowed(up('GALAAR-15 Carbines'),u,false,[],null,null),u.name==='Mandalorian Warriors');
// Din Djarin (g237): icono de afiliación Only (el motor: Initiates/Warriors)
unv.push('Din Djarin / Ursa Wren / Sabine Wren / Tristan Wren: el icono de afiliación de la imagen no se distingue por texto; el motor usa listas de unidades');
unv.push('GALAAR-15: los 4 iconos de afiliación (se compara solo el nombre Mandalorian Warriors)');
console.log('ORÁCULO 186 (mejoras Mandalorianas por imagen): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,20).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
