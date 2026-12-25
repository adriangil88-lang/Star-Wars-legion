// ORÁCULO 182: restricciones «Nombre, Título Only» de la carta (p. ej. «Rebel Commandos, Strike Team Only», «General Grievous, Wheel Bike Warlord and TSMEU-6 Wheel Bikes Only»): la convención «Nombre, Título» designa UNA carta; el motor debe admitir solo las cartas de ese nombre con ese título
const path=require('path'),fs=require('fs');const J=path.join(__dirname,'../../js/');const D=JSON.parse(fs.readFileSync(J+'../data/data.json'));const Army=require(J+'army.js');
let V=[],N=0,unv=[];
const live=D.units.map((u,i)=>[u,i]).filter(([u])=>!u.dup_of&&!u.retired);
const titles=new Set(live.map(([u])=>u.title).filter(Boolean));
for(const up of D.upgrades){if(up.retired||up.dup_of)continue;const T=String(up.txt||'').replace(/’/g,"'");const m=/^(.*?) Only\./.exec(T);if(!m)continue;const phrase=m[1];
 for(const [u0] of live){if(!u0.title||!phrase.includes(u0.name+', '+u0.title)&&!(phrase.includes(u0.name+', ')&&phrase.includes(', '+u0.title+' Only')===false&&phrase.endsWith(', '+u0.title)&&phrase.includes(u0.name)))continue;
  // dueño de la frase «Nombre, Título»: todas las cartas con ese nombre
  const cards=live.filter(([u])=>u.name===u0.name);const slotType=up.type;
  for(const [u] of cards){if(!((u.upgrades||{})[slotType]>0))continue;N++;let got=Army.upgradeAllowed(up,u,false,[],null,null);const exp=u.title===u0.title;let g=got;if(process.env.MUT==='a'&&N%4===0)g=!g;
   if(g!==exp)V.push(up.name+': «'+phrase+' Only» → '+u.name+(u.title?' / '+u.title:'')+' (ranura '+slotType+'): motor '+(got?'admite':'rechaza')+', esperado '+(exp?'admitir':'rechazar'))}}}
if(!N)unv.push('sin casos detectados');
unv.push('Convención «Nombre, Título» (una carta concreta) deducida de la carta inglesa y de Turbo-Charge; no hay regla escrita que la confirme explícitamente: corregida como fallo real nº 7 por «lo que digan las cartas al 100% exacto»');
console.log('ORÁCULO 182 («Nombre, Título Only»): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,30).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
