// ORÁCULO 178: palabras clave de construcción de ejército: Detachment (necesita anfitrión), Equip: <mejora> (debe equiparla), Special Issue (solo en su Battle Force)
const path=require('path'),fs=require('fs');const J=path.join(__dirname,'../../js/');const D=JSON.parse(fs.readFileSync(J+'../data/data.json'));const Army=require(J+'army.js');
let V=[],N=0,unv=[];const nk=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'');
const FN=f=>({REBEL:'Rebel',EMPIRE:'Empire',IMPERIAL:'Empire',REPUBLIC:'Republic',SEPARATIST:'Separatist',MERCENARY:'Mercenary'})[String(f).toUpperCase()]||f;
const errs=(fac,units,bf)=>Army.validate(D,{faction:fac,battleForce:bf,format:'standard',units,traits:{}}).errors||[];
const chk=(label,got,exp)=>{N++;if(process.env.MUT==='a'&&N%6===0)exp=!exp;if(got!==exp)V.push(label+': motor '+(got?'da':'no da')+' error, esperado '+(exp?'sí':'no'))};
const live=u=>!u.dup_of&&!u.retired&&!u.old;
D.units.forEach((u,i)=>{if(!live(u))return;const fac=FN(u.faction);
 for(const k of u.kw||[]){let m;
  if(m=/^Detachment: (.+)$/.exec(k)){const t=nk(m[1]);
   if(/icon$/.test(t)){unv.push(u.name+': «'+k+'» (icono de facción), anfitrión genérico no medido');continue}
   const h=D.units.findIndex((x,j)=>live(x)&&j!==i&&FN(x.faction)===fac&&!(x.kw||[]).some(q=>/^Detachment/.test(q))&&(nk(x.name)===t||nk(x.name).includes(t)||t.includes(nk(x.name))));
   chk(u.name+' ['+k+'] sin anfitrión',errs(fac,[{id:i,upgrades:[]}]).some(e=>/Detachment requiere/.test(e)),true);
   if(h<0)unv.push(u.name+': sin anfitrión en la facción para «'+k+'»');else chk(u.name+' ['+k+'] con anfitrión '+D.units[h].name,errs(fac,[{id:i,upgrades:[]},{id:h,upgrades:[]}]).some(e=>/Detachment requiere/.test(e)),false)}
  else if(m=/^Equip: (.+)$/.exec(k)){if(/^\d+ slots?$/i.test(m[1].trim()))continue;const names=m[1].split(/,\s*/);
   const ups=[];let ok=true;for(const nm of names){const t=nk(nm);const ui=D.upgrades.findIndex(up=>!up.retired&&!up.dup_of&&nk(up.name)===t);if(ui<0){ok=false;break}ups.push(ui)}
   chk(u.name+' ['+k+'] sin mejora',errs(fac,[{id:i,upgrades:[]}]).some(e=>/Equip, debe equipar/.test(e)),true);
   if(!ok)unv.push(u.name+': «'+k+'» nombre(s) de mejora no encontrados como mejora exacta (p. ej. nombre de personaje)');
   else chk(u.name+' ['+k+'] con mejora(s)',errs(fac,[{id:i,upgrades:ups}]).some(e=>/Equip, debe equipar/.test(e)),false)}
  else if(m=/^Special Issue: (.+)$/.exec(k)){chk(u.name+' ['+k+'] fuera de su BF',errs(fac,[{id:i,upgrades:[]}]).some(e=>/Special Issue/.test(e)),true);
   const bf=D.battleforces.find(b=>nk(b.name).includes(nk(m[1]))||nk(m[1]).includes(nk(b.name)));if(!bf)unv.push(u.name+': BF «'+m[1]+'» no encontrada');else chk(u.name+' ['+k+'] en '+bf.id,errs(fac,[{id:i,upgrades:[]}],bf.id).some(e=>/Special Issue/.test(e)),false)}}});
unv.push('Entourage / Associate (efecto sobre el máximo de rango): no medido en este oráculo');
console.log('ORÁCULO 178 (Detachment / Equip / Special Issue): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,25).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
