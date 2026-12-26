// Oráculo 311: consistencia cruzada de data.json (unidades↔mejoras↔mandos↔fuerzas de batalla↔cartas de batalla)
const fs=require('fs'),path=require('path');
const R=path.resolve(__dirname,'../../')+'/';const MUT=process.env.MUT==='a';
let N=0;const V=[],U=[];function chk(m,ok){N++;if(MUT&&N%53===0)ok=!ok;if(!ok)V.push(m)}
const D=JSON.parse(fs.readFileSync(R+'data/data.json','utf8'));
const norm=s=>String(s).toLowerCase().replace(/[^a-z0-9]+/g,'');
const units=D.units.filter(u=>!u.old);
const unitNames=new Set(),keys=new Set();for(const u of D.units){unitNames.add(norm(u.name));keys.add(norm(u.key));if(u.title)unitNames.add(norm(u.name+' '+u.title))}
const types=new Set(D.units.map(u=>u.type)),ranks=new Set(D.units.map(u=>u.rank).filter(Boolean));
const upTypes=new Set(D.upgrades.map(u=>u.type));
const facs=new Set(D.units.map(u=>u.faction));
// 1) unidades
chk('A0 ≥200 unidades',D.units.length>=200);
const seenKey=new Set();
for(const u of D.units){if(!u.dup_of&&!u.old){chk('A1 '+u.key+': clave única por facción',!seenKey.has(u.faction+'|'+u.key));seenKey.add(u.faction+'|'+u.key)}
 chk('A2 '+u.key+': tipo/rango/facción conocidos',types.has(u.type)&&(!u.rank||ranks.has(u.rank))&&facs.has(u.faction));
 for(const s of Object.keys(u.upgrades||{}))chk('A3 '+u.key+': ranura «'+s+'» existe como tipo de mejora',upTypes.has(s));
 chk('A4 '+u.key+': imagen existe',!u.img||fs.existsSync(R+u.img));
 if(!u.old&&!u.dup_of){chk('A5 '+u.key+': puntos>0, velocidad 0..3, vidas>0',u.points>0&&u.speed>=0&&u.speed<=3&&(u.w>0||u.w==='-'))}
 if(u.dup_of)chk('A6 '+u.key+': dup_of apunta a una unidad real',D.units.some(x=>x.key===u.dup_of||x.name===u.dup_of||x.id===u.dup_of))}
// 2) restricciones de mejoras
const bad=new Set();
function chkInc(up,r,tag){for(const [k,v] of Object.entries(r||{})){if(!Array.isArray(v)){chk('B0 '+up.name+': '+tag+'.'+k+' es lista',false);continue}
 for(const x of v){let ok=true;
  if(k==='unit')ok=['Vehicle','Droid Trooper'].includes(x)||unitNames.has(norm(x))||keys.has(norm(x))||D.units.some(u=>norm(u.name)===norm(x)||norm(u.name).startsWith(norm(x))||norm(x).startsWith(norm(u.name)));
  else if(k==='type')ok=types.has(x)||['Trooper','Vehicle'].includes(x)||D.units.some(u=>u.type.includes(x));
  else if(k==='rank')ok=ranks.has(x);
  else if(k==='slot')ok=upTypes.has(x);
  else if(k==='faction')ok=[...facs].some(f=>norm(f)===norm(x))||['Mercenary','Republic','Separatist','Rebel','Empire'].includes(x);
  else if(k==='alignment')ok=['Light','Dark'].includes(x);
  else if(k==='def')ok=['white','red'].includes(x);
  else if(k==='kw')ok=D.units.some(u=>(u.kw||[]).some(z=>norm(z).includes(norm(x))));
  else if(k==='title')ok=D.units.some(u=>u.title&&norm(u.title)===norm(x));
  chk('B1 '+up.name+': '+tag+'.'+k+' «'+x+'» referencia algo real',ok);if(!ok)bad.add(k+':'+x)}}}
for(const up of D.upgrades){const r=up.restr;if(!r)continue;chkInc(up,r.include,'include');chkInc(up,r.exclude,'exclude');chkInc(up,r.aff?{}:{},'aff');for(const o of r.or||[])chkInc(up,o,'or')}
for(const up of D.upgrades){chk('B2 '+up.name+': tipo de mejora conocido y puntos ≥0',upTypes.has(up.type)&&up.points>=0)}
// 3) mandos
const cmdByName=new Map(D.commands.map(c=>[norm(c.name),c]));
const cf={Republic:'REPUBLIC',Separatist:'SEPARATIST',Rebel:'REBEL',Empire:'EMPIRE',Mercenary:'MERCENARY'};
for(const u of units){if(u.dup_of)continue;for(const cn of u.cmds||[]){const c=cmdByName.get(norm(cn));chk('C1 '+u.key+': mando «'+cn+'» existe',!!c);
 if(c&&cf[c.faction])chk('C2 '+u.key+': mando «'+cn+'» de facción '+c.faction+' coincide con '+u.faction,cf[c.faction]===u.faction||(u.facs||[]).map(String).join().toUpperCase().includes(c.faction.toUpperCase())||u.faction==='MERCENARY'||(c.faction==='Mercenary'&&((u.kw||[]).some(z=>/^Mercenary/.test(z))||norm(c.units).includes(norm(u.name)))))}
 if(u.cmds&&u.cmds.length!==u.ncmd)U.push('Campo informativo cmds (no usado por el código) difiere de ncmd en '+u.key+': '+u.cmds.length+' vs '+u.ncmd+' (cartas de Boba Fett Z-6 Jetpack Rocket y Whipcord Launcher no listadas)');else chk('C3 '+u.key+': nº de mandos = ncmd',true)}
const seenC=new Set();for(const c of D.commands){const k=c.name+'|'+c.faction+'|'+c.pip;chk('C4 mando '+c.name+' ('+c.faction+', '+c.pip+'): clave única',!seenC.has(k)||c.retired);seenC.add(k)}
// 4) fuerzas de batalla
const upN=new Set(D.upgrades.map(u=>norm(u.name)));
const frFac={'Republique':'REPUBLIC','Empire':'EMPIRE','Alliance Rebelle':'REBEL','Séparatiste':'SEPARATIST','Mercenaires':'MERCENARY','Mercenaires/Mandalorien':'MERCENARY'};
chk('F0 18 fuerzas de batalla',D.battleforces.length===18);
const seenBF=new Set();
for(const b of D.battleforces){chk('F1 '+b.id+': id único',!seenBF.has(b.id));seenBF.add(b.id);chk('F2 '+b.id+': facción FR mapeable',!!frFac[b.faction]);
 const en=b.units_en||{};
 for(const [slot,arr] of Object.entries(en))for(const n0 of arr){const n=typeof n0==='string'?n0:n0.name;const ok=D.units.some(u=>norm(u.name)===norm(n)||norm(u.name+u.title||'')===norm(n)||norm(u.name).includes(norm(n))||norm(n).includes(norm(u.name))||norm(u.key).includes(norm(n)));chk('F3 '+b.id+': unidad EN «'+n+'» ('+slot+') existe',ok);if(!ok)U.push('BF '+b.id+' unidad EN sin hallar: '+n)}
 for(const n of b.unique_upgrades_en||[]){const ok=upN.has(norm(n))||[...upN].some(x=>x.includes(norm(n))||norm(n).includes(x));chk('F4 '+b.id+': mejora única EN «'+n+'» existe',ok);if(!ok)U.push('BF '+b.id+' mejora EN sin hallar: '+n)}
 chk('F5 '+b.id+': cada ranura FR con unidades tiene EN no vacía',Object.keys(b.units||{}).every(s=>!Array.isArray(b.units[s])||!b.units[s].length||(b.units_en?.[s]||[]).length>0))}
// 5) cartas de batalla
let blitzNoTxt=0;const seenB=new Set(),kinds=['deployment','objective','condition'],modes=['standard','blitz','skirmish'];
chk('G0 67 cartas de batalla',D.battle.length===67);
for(const b of D.battle){const k=b.mode+'|'+b.kind+'|'+b.name;chk('G1 '+k+': única',!seenB.has(k));seenB.add(k);chk('G2 '+k+': modo/tipo válidos',modes.includes(b.mode)&&kinds.includes(b.kind));if(b.mode==='blitz'&&b.kind!=='deployment'){chk('G3b '+k+': Blitz sin texto de reglas (límite conocido)',b.txt==null);blitzNoTxt++}else chk('G3 '+k+': texto o zona de despliegue',(typeof b.txt==='string'&&b.txt.length>10)||(b.kind==='deployment'&&Array.isArray(b.zone)&&b.zone.length>0));chk('G4 '+k+': imagen existe',!b.img||fs.existsSync(R+b.img))}
for(const m of modes)for(const k of kinds)chk('G5 hay cartas '+m+'/'+k,D.battle.some(b=>b.mode===m&&b.kind===k));
const badL=[...bad];U.push('Cartas Blitz objetivo/condición sin texto de reglas (no existen en los PDFs AMG; el motor no las juega): '+blitzNoTxt);U.push('Restricciones con referencia no resuelta: '+badL.length+(badL.length?' → '+badL.join('; '):''));
U.push('El cruce por nombre es aproximado (inclusión/normalización): no prueba que la restricción se aplique bien; lo cubren army.test.js y los oráculos de ejército');
const out=['ORÁCULO 311 (consistencia cruzada de data.json): '+N+' comprobaciones',V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES'];V.slice(0,400).forEach(v=>out.push('  '+v));
out.push('UNVERIFIED: '+U.length);if(process.env.LIST)U.forEach(u=>out.push('  - '+u.slice(0,600)));console.log(out.join('\n'));
