// ORÁCULO 183: restricciones «X Only» leídas de la IMAGEN de la carta inglesa (imgEn) para las frases no resueltas por el oráculo 181:
//  Lying in Wait («Trooper Unit with Infiltrate or Prepared Position Only»), Call to Arms y Forest Dwellers («[icono Ewok] Trooper Only»), Clone Captain («Clone Trooper Only»), Dug In
const path=require('path'),fs=require('fs');const J=path.join(__dirname,'../../js/');const D=JSON.parse(fs.readFileSync(J+'../data/data.json'));const Army=require(J+'army.js');
let V=[],N=0,unv=[];const live=D.units.filter(u=>!u.dup_of&&!u.retired);
const up=n=>D.upgrades.find(x=>x.name===n&&!x.retired&&!x.dup_of);
const adm=(U,u)=>Army.upgradeAllowed(U,u,false,[],null,null);
const exp=(label,U,pred)=>{for(const u of live){if(!((u.upgrades||{})[U.type]>0))continue;N++;let e=pred(u);if(process.env.MUT==='a'&&N%9===0)e=!e;const g=adm(U,u);if(g!==e)V.push(label+': '+u.name+(u.title?' / '+u.title:'')+' → motor '+(g?'admite':'rechaza')+', la carta '+(e?'admite':'rechaza'))}};
const isTrooper=u=>/Trooper$/.test(String(u.type).trim());
// Lying in Wait: «Trooper Unit with Infiltrate or Prepared Position Only.» (imagen g261)
exp('Lying in Wait',up('Lying in Wait'),u=>isTrooper(u)&&(u.kw||[]).some(k=>/^(Infiltrate|Prepared Position)/.test(k)));
// Call to Arms y Forest Dwellers: «[icono Ewok] Trooper Only.» (imágenes g201 y g191): unidades Ewok = Slingers, Skirmishers, Wicket, Logray
const EW=['Ewok Slingers','Ewok Skirmishers','Wicket','Logray'];
exp('Call to Arms',up('Call to Arms'),u=>EW.includes(u.name));exp('Forest Dwellers',up('Forest Dwellers'),u=>EW.includes(u.name));
// Clone Captain: «Clone Trooper Only.» (imagen g145): cualquier unidad de tipo Clone Trooper con ranura Squad Leader
exp('Clone Captain',up('Clone Captain'),u=>/Clone Trooper$/.test(String(u.type).trim()));
// Dug In: «Emplacement Trooper or Trooper Unit with Prepared Position Only.»
exp('Dug In',up('Dug In'),u=>/Emplacement Trooper$/.test(String(u.type).trim())||(isTrooper(u)&&(u.kw||[]).some(k=>/^Prepared Position/.test(k))));
unv.push('Guerrilla/Guerilla Troopers: el nombre de la unidad en los datos («Guerilla») difiere de la carta («Guerrilla»); la admisión es correcta y solo cambia la grafía');
unv.push('Yoda (Heavy Weapon, DevUpdate nov-2026) sin imagen en los datos: «Clone Trooper Infantry or Wookiee Trooper Only» (texto) frente a restr por tipo Clone Trooper (admite también Marksmen/ARC/ARF/Bad Batch con ranura): no verificable sin imagen');
unv.push('Afiliaciones Clan Wren/Clan Saxon, Phase I Clone Troopers, Strike Team Leader, Hit the Dirt, etc.: ver LIST del oráculo 181');
console.log('ORÁCULO 183 (frases «Only» leídas de la imagen de la carta): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,30).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
