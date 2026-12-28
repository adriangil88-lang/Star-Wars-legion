// ORÁCULO 736 («X Only» de las mejoras vs AR.upgradeAllowed). Independiente: se analiza la primera frase del texto de cada mejora («A or B Only.») y se compara, para TODAS las unidades, quién cumple el texto con lo que permite el motor.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),AR=require(J+'army.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const units=D.units.filter(u=>u.dup_of==null);
const N=s=>String(s).toLowerCase().replace(/[’']/g,"'").trim();
const unv=[];
for(const up of D.upgrades){if(up.retired)continue;const m=/^([A-Z][^.\[\]]*?) Only\./.exec(up.txt||'');if(!m)continue;const head=m[1];
 if(/Dark Side|Light Side|Unit with Transport|Vehicle$|Corps|Special Forces|Support|Heavy|Commander|Operative|Trooper$/.test(head)&&!/Clone Trooper|Mandalorian Trooper|Droid Trooper|Dark Trooper/.test(head)){unv.push(up.name+': «'+head+'» (categoría)');continue}
 if(/Strike Team|^War Grove/.test(head+up.name)||((up.txt||'').match(/ Only\./g)||[]).length>1||JSON.stringify(up.restr||{}).includes('"title"')){unv.push(up.name+': Battle Force/título/2.ª restricción («'+head+'»)');continue}
 const toks=head.split(/,\s*(?:or\s+)?|\s+or\s+|\s+and\s+/).map(N).filter(Boolean);
 // el oráculo solo comprueba la parte nominal: una unidad con ese NOMBRE exacto
 const named=units.filter(u=>toks.includes(N(u.name)));
 if(!named.length){unv.push(up.name+': «'+head+'» (sin nombre exacto)');continue}
 for(const u of named){tick('name');const ok=AR.upgradeAllowed(up,u);
  // además de la restricción nominal pueden existir otras (Facción/Afiliación/otra frase); solo exigimos lo mínimo: si la mejora tiene hueco para el tipo de la unidad
  const slot=(u.upgrades||{})[up.type]>0;if(!slot){tick('noslot');continue}
  chk(up.name+' («'+head+'»): '+u.name+' ('+u.faction+') con hueco '+up.type+' debe poder equiparla',ok)}
 // negativo: unidades sin ese nombre ni en ninguna otra lista y con hueco → no pueden (solo si todos los tokens son nombres exactos de alguna unidad)
 if(toks.every(t=>units.some(u=>N(u.name)===t))){const EXC={"din djarin (cotw)":1,"stormtroopers heavy response unit":1};const bad=units.filter(u=>!toks.includes(N(u.name))&&!(EXC[N(u.name)]&&(up.restr&&up.restr.include&&up.restr.include.unit||[]).map(N).includes(N(u.name)))&&(u.upgrades||{})[up.type]>0&&AR.upgradeAllowed(up,u));tick('neg');chk(up.name+' («'+head+'»): unidades que NO deberían poder equiparla: '+bad.slice(0,4).map(u=>u.name+'('+u.faction+')').join(', ')+(bad.length>4?' …':''),bad.length===0)}}
// Parte 2: cláusulas de restr (include.rank/faction/type/kw, exclude.type, override, or), comprobadas contra su contenido sin reimplementar el motor
const tyOf=u=>String(u.type||'').trim().toLowerCase();
for(const up of D.upgrades){if(up.retired||!up.restr)continue;const r=up.restr,inc=r.include||{};const slot=u=>(u.upgrades||{})[up.type]>0;
 if(inc.rank)for(const u of units.filter(slot)){if(!inc.rank.includes(u.rank)){tick('rank');chk(up.name+': rango '+u.rank+' ('+u.name+') fuera de '+inc.rank.join('/')+' no puede',!AR.upgradeAllowed(up,u))}}
 if(inc.faction&&!/Mercenary/i.test(JSON.stringify(inc.faction)))for(const u of units.filter(slot)){if(!inc.faction.map(N).includes(N(u.faction))&&!(u.kw||[]).some(k=>/^Mercenary/i.test(k))){tick('fac');chk(up.name+': facción '+u.faction+' ('+u.name+') fuera de '+inc.faction.join('/')+' no puede',!AR.upgradeAllowed(up,u))}}
 if(inc.kw)for(const u of units.filter(slot)){const has=(u.kw||[]).some(k=>inc.kw.some(w=>N(k).startsWith(N(w))));if(!has){tick('kw');chk(up.name+': '+u.name+' sin keyword '+inc.kw.join('/')+' no puede',!AR.upgradeAllowed(up,u))}}
 if(r.exclude&&r.exclude.type)for(const u of units.filter(x=>slot(x)&&r.exclude.type.some(t=>tyOf(x).endsWith(N(t))))){tick('excl');chk(up.name+': '+u.name+' ('+u.type+') excluida por tipo '+r.exclude.type.join('/')+' no puede',!AR.upgradeAllowed(up,u))}
 if(r.override&&r.override.unit)for(const u of units.filter(x=>r.override.unit.map(N).includes(N(x.name))&&slot(x))){tick('over');chk(up.name+': override '+u.name+' ('+u.faction+') debe poder',AR.upgradeAllowed(up,u))}
 if(r.or){const nms=[].concat(...r.or.filter(m=>!m.title).map(m=>m.unit||[])).map(N);for(const u of units.filter(x=>nms.includes(N(x.name))&&slot(x))){tick('or');chk(up.name+': (or) '+u.name+' ('+u.faction+') debe poder',AR.upgradeAllowed(up,u))}}
 if(r.aff)for(const u of units.filter(x=>slot(x)&&(!inc.unit||inc.unit.map(N).includes(N(x.name))))){if(!(u.aff&&r.aff.map(N).includes(N(u.aff)))&&u.faction!=='MERCENARY'&&!(u.kw||[]).some(k=>/^Mercenary/i.test(k))){tick('aff');chk(up.name+': afiliación '+u.aff+' ('+u.name+') fuera de '+r.aff.join('/')+' no puede',!AR.upgradeAllowed(up,u))}}}
// Override: «B1 Battle Droids units can equip this card even though they do not have a Gear upgrade slot» → AR.validate no da error de ranuras
for(const nm of ['Portable Scanner','Electrobinoculars']){const ix=D.upgrades.findIndex(x=>x.name===nm);const b1=D.units.findIndex(u=>u.name==='B1 Battle Droids'&&u.dup_of==null);const er=AR.validate(D,{faction:'Separatist',format:'standard',limit:3000,units:[{id:b1,upgrades:[ix]}]}).errors;tick('ovv');chk(nm+': B1 la equipa sin ranura Gear → sin error de ranuras ('+er.filter(e=>/ranuras|permitida/.test(e)).join(';')+')',!er.some(e=>/ranuras|permitida/.test(e)))}
{const ix=D.upgrades.findIndex(x=>x.name==='Portable Scanner');const dd=D.units.findIndex(u=>u.name==='B2 Super Battle Droids'&&u.dup_of==null);const hasGear=(D.units[dd].upgrades||{}).Gear>0;if(!hasGear){const er=AR.validate(D,{faction:'Separatist',format:'standard',limit:3000,units:[{id:dd,upgrades:[ix]}]}).errors;tick('ovv');chk('Portable Scanner: B2 (sin Gear) NO puede equiparla',er.some(e=>/ranuras|permitida/.test(e)))}}
chk('cobertura '+JSON.stringify(cnt),cnt.name>50&&cnt.neg>30&&cnt.excl>0&&cnt.rank>0&&cnt.or>0&&cnt.ovv>=2);
console.log('ORÁCULO 736 («X Only» vs upgradeAllowed): '+nchk+' comprobaciones '+JSON.stringify(cnt)+'; UNVERIFIED (no nominales, '+unv.length+')');console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,25).forEach(x=>console.log('  '+x));
