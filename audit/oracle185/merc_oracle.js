// ORÁCULO 185: (a) alineación de las unidades Mercenary en Battle Force (hoja de Battle Forces: «A Shadow Collective Battle Force is aligned with the Dark Side»; Ohnaka Gang y Mandalorian Clans eligen Lado Oscuro/Luminoso al montar) frente a las mejoras «Dark/Light Side Only»; (b) Hit the Dirt (imagen g253): «Non-Droid Trooper Only. Trooper Only. [dado blanco] Only.»
const path=require('path'),fs=require('fs');const J=path.join(__dirname,'../../js/');const D=JSON.parse(fs.readFileSync(J+'../data/data.json'));const Army=require(J+'army.js');
let V=[],N=0,unv=[];const chk=(label,got,exp)=>{N++;if(process.env.MUT==='a'&&N%6===0)exp=!exp;if(got!==exp)V.push(label+': motor '+(got?'admite':'rechaza')+', esperado '+(exp?'admitir':'rechazar'))};
const live=D.units.filter(u=>!u.dup_of&&!u.retired);
const dark=D.upgrades.filter(u=>!u.retired&&!u.dup_of&&u.restr&&u.restr.include&&u.restr.include.alignment&&u.restr.include.alignment[0]==='Dark');
const light=D.upgrades.filter(u=>!u.retired&&!u.dup_of&&u.restr&&u.restr.include&&u.restr.include.alignment&&u.restr.include.alignment[0]==='Light');
const merc=live.filter(u=>u.faction==='MERCENARY'&&(u.upgrades||{}).Force>0);
if(!merc.length||!dark.length||!light.length)unv.push('sin Mercenary con ranura Force o sin cartas de alineación');
for(const m of merc)for(const up of dark.slice(0,3)){const slotOk=(m.upgrades[up.type]||0)>0;if(!slotOk)continue;
  chk('Shadow Collective: '+m.name+' + '+up.name+' (Dark)',Army.upgradeAllowed(up,m,false,[],'shadow',null),true);
  for(const bf of ['ohnaka','mando'])chk(bf+': '+m.name+' + '+up.name+' (Dark)',Army.upgradeAllowed(up,m,false,[],bf,null),true)}
for(const m of merc)for(const up of light.slice(0,3)){if(!(m.upgrades[up.type]>0))continue;
  chk('Shadow Collective: '+m.name+' + '+up.name+' (Light)',Army.upgradeAllowed(up,m,false,[],'shadow',null),false);
  for(const bf of ['ohnaka','mando'])chk(bf+': '+m.name+' + '+up.name+' (Light)',Army.upgradeAllowed(up,m,false,[],bf,null),true)}
unv.push('Mercenary en un ejército de Facción: el reglamento (Apéndice C) dice que no forman parte de la Facción y no da alineación; el motor las rechaza en «Dark/Light Side Only» (decisión pendiente de FAQ)');
// Hit the Dirt: cualquier unidad (con o sin ranura Training) Trooper no Droid con dado de defensa blanco
const htd=D.upgrades.find(x=>x.name==='Hit the Dirt'&&!x.retired&&!x.dup_of);
for(const u of live){const ty=String(u.type).trim();const e=/Trooper$/.test(ty)&&!/Droid/.test(ty)&&u.defense==='white';chk('Hit the Dirt: '+u.name+(u.title?' / '+u.title:''),Army.upgradeAllowed(htd,u,false,[],null,null),e)}
console.log('ORÁCULO 185 (alineación Mercenary en Battle Force y Hit the Dirt): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,30).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
