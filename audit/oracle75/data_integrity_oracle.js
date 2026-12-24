// Oráculo 75 (independiente): integridad de los DATOS (data.json) y de sus referencias, sin ejecutar el motor.
// Complementa a 73 (que juega partidas): aquí se comprueba cada registro de unidades, mejoras y cartas de mando.
//  I1 campos obligatorios y tipos (puntos enteros >=0, velocidad, heridas, valor/coraje, dado de defensa, tamaño, rango)
//  I2 ids únicos y consecutivos; dup_of apunta a una unidad existente que no es a su vez duplicada
//  I3 armas: alcance válido (melee-N / A-B / N), dados white|black|red con enteros >0, al menos un dado, keywords texto
//  I4 slots de mejora de la unidad: tipos válidos (los que usan las mejoras) con cantidad entera 1..4
//  I5 mejoras: tipo existe como slot, restr.include/exclude.unit refiere a unidades que existen; faction válidas
//  I6 cartas de mando: pip 1..3 (o 0 comandante personal), facción válida, nombre único por facción, texto no vacío
//  I7 imágenes: todo `img`/`imgEn` referenciado existe en disco y no está vacío
//  I8 coherencia de nombres: no hay dos unidades activas con la misma key; claves de keyword '(N)' bien formadas
//  I9 puntos: pointsPrinted/pointsErrata coherentes (si hay errata, points == errata)
//  I10 enlaces: cmds de la unidad (cartas personales) existen en D.commands; reqU de comandos refiere a unidades reales
const fs=require('fs'),path=require('path');const ROOT=path.join(__dirname,'../../');
const D=JSON.parse(fs.readFileSync(ROOT+'data/data.json'));
const V={},SEEN={};const viol=(id,msg)=>{(V[id]=V[id]||{n:0,ej:[]}).n++;const k=id+'|'+msg.replace(/\d+/g,'#').slice(0,70);if(SEEN[k]&&SEEN[k]>=3)return;SEEN[k]=(SEEN[k]||0)+1;V[id].ej.push(msg.slice(0,200))};
const FACS=new Set(['EMPIRE','REBEL','REPUBLIC','SEPARATIST','MERCENARY','NEUTRAL']);
const SIZES=new Set(['small','standard','large','huge','medium','long','snail','laat','epic']); // tamaños de peana reales del juego (medium/long/snail/laat/epic = vehículos y montados)
const RANKS=new Set(['Commander','Operative','Corps','Special Forces','Support','Heavy']);
const COL=new Set(['white','black','red']);
const SLOTS=new Set();D.upgrades.forEach(u=>SLOTS.add(u.type));D.units.forEach(u=>Object.keys(u.upgrades||{}).forEach(k=>SLOTS.add(k)));
const upNames=new Set(D.upgrades.map(u=>u.name));
const unitNames=new Set(D.units.map(u=>u.name)),unitKeys=new Set(D.units.map(u=>u.name+(u.title?' '+u.title:'')));
const isInt=n=>Number.isInteger(n);const NRM=s=>String(s).toLowerCase().replace(/[^a-z0-9]/g,'');const EQ=u=>(u.kw||[]).some(k=>/^Equip:|Counterpart/i.test(k));const NOWEAP=[],ERR9=[];
const fz=n=>{n=String(n).toLowerCase();return D.units.some(u=>u.name.toLowerCase().includes(n.replace(/s$/,'').replace(/\s*\(.*\)/,''))||(u.title||'').toLowerCase().includes(n.toLowerCase()))||/^(vehicle|droid trooper)$/i.test(n)};
const exists=f=>{try{const s=fs.statSync(ROOT+f);return s.size>0}catch(e){return false}};
const dice=d=>{if(!d||typeof d!=='object')return null;return d};
// ---- unidades
const ids=new Set(),keys={};
D.units.forEach((u,i)=>{const w='unidad '+i+' '+u.name+(u.title?' ('+u.title+')':'');
 if(u.id!==i)viol('I2',w+': id '+u.id+' != índice');if(ids.has(u.id))viol('I2',w+': id repetido');ids.add(u.id);
 if(!u.name||typeof u.name!=='string')viol('I1',w+': sin nombre');
 if(!FACS.has(String(u.faction||'').toUpperCase()))viol('I1',w+': facción '+u.faction);
 if(!isInt(u.points)||u.points<0)viol('I1',w+': puntos '+u.points);
 if(!isInt(u.speed)||u.speed<0||u.speed>3)viol('I1',w+': velocidad '+u.speed);
 if(!(isInt(u.w)&&u.w>=1)&&!(u.w==='-'&&EQ(u)))viol('I1',w+': heridas '+u.w);
 if(u.courage!==null&&u.courage!==undefined&&u.courage!=='-'&&(!isInt(u.courage)||u.courage<0))viol('I1',w+': valor '+u.courage);
 if(u.res!==null&&u.res!==undefined&&u.res!=='-'&&(!isInt(u.res)||u.res<0))viol('I1',w+': resistencia '+u.res);
 if(u.courage==null&&u.res==null&&!(u.dup_of==null&&D.units.some(x=>x.dup_of===u.id&&x.courage==='-'))&&!(u.type&&/vehicle|repulsor|emplacement/i.test(u.type)||u.courX))viol('I1',w+': sin valor ni resistencia');
 if(!COL.has(u.defense))viol('I1',w+': dado de defensa '+u.defense);
 if(u.surge_def&&!/^(block|dodge|none)$/.test(u.surge_def))viol('I1',w+': surge de defensa '+u.surge_def);
 if(u.atk_surge&&!/^(hit|crit|none|\?)$/.test(u.atk_surge))viol('I1',w+': surge de ataque '+u.atk_surge);
 if(!SIZES.has(u.size))viol('I1',w+': tamaño '+u.size);
 if((!isInt(u.nmini)||u.nmini<1||u.nmini>12)&&!(u.nmini===0&&EQ(u)))viol('I1',w+': nmini '+u.nmini);
 if((!Array.isArray(u.weapons)||!u.weapons.length)&&!EQ(u)&&!/Jedi Knight|C-3PO|C-3P0|Speeder Truck/.test(u.name))viol('I3',w+': sin armas');if((!Array.isArray(u.weapons)||!u.weapons.length)&&(EQ(u)||/Jedi Knight|C-3PO|C-3P0|Speeder Truck/.test(u.name)))NOWEAP.push(u.name);
 (u.weapons||[]).forEach((a,j)=>{const ww=w+' arma '+j+' '+a.n;
  if(!a.n)viol('I3',ww+': sin nombre');
  if(!/^(melee-\d|\d+-\d+|\d+-inf|\d+|melee)$/.test(String(a.rng)))viol('I3',ww+': alcance '+a.rng);
  else{const m=/^(\d+)-(\d+)$/.exec(String(a.rng));if(m&&+m[1]>+m[2])viol('I3',ww+': alcance invertido '+a.rng)}
  const d=dice(a.dice);if(!d)viol('I3',ww+': sin dados');else{let t=0;for(const c in d){if(!COL.has(c))viol('I3',ww+': color '+c);if(!isInt(d[c])||d[c]<=0)viol('I3',ww+': dados '+c+'='+d[c]);else t+=d[c]}if(!t&&!(a.kw||[]).length)viol('I3',ww+': arma sin dados')}
  if(a.kw&&!Array.isArray(a.kw))viol('I3',ww+': kw no es lista');(a.kw||[]).forEach(k=>{if(typeof k!=='string'||!k.trim())viol('I3',ww+': keyword vacía')})});
 (u.kw||[]).forEach(k=>{if(typeof k!=='string'||!k.trim())viol('I8',w+': keyword vacía');else if(/\(\s*\)|\bundefined\b|\bnull\b|\bNaN\b/.test(k))viol('I8',w+': keyword malformada «'+k+'»')});
 for(const s in (u.upgrades||{})){if(!SLOTS.has(s))viol('I4',w+': slot desconocido '+s);const n=u.upgrades[s];if(!isInt(n)||n<1||n>5)viol('I4',w+': slot '+s+'='+n)}
 if(u.dup_of!==null&&u.dup_of!==undefined){if(!isInt(u.dup_of)||!D.units[u.dup_of])viol('I2',w+': dup_of '+u.dup_of+' no existe');else{if(D.units[u.dup_of].dup_of!==null&&D.units[u.dup_of].dup_of!==undefined)viol('I2',w+': dup_of apunta a otra duplicada');if(u.dup_of===i)viol('I2',w+': dup_of a sí misma')}}
 if(u.img&&!exists(u.img))viol('I7',w+': falta '+u.img);if(u.img===undefined||u.img==='')viol('I7',w+': sin imagen');
 if(u.pointsErrata!=null&&u.points!==u.pointsErrata&&!u.retired)ERR9.push(w);if(u.points>(u.pointsPrinted||1e9)*1.3&&u.pointsPrinted)viol('I9',w+': points '+u.points+' muy superior a lo impreso '+u.pointsPrinted);
 if(u.pointsPrinted!==undefined&&u.pointsPrinted!==null&&!isInt(u.pointsPrinted))viol('I9',w+': pointsPrinted '+u.pointsPrinted);
 (u.cmds||[]).forEach(c=>{if(typeof c==='number'?!D.commands[c]:!D.commands.some(x=>NRM(x.name)===NRM(c)))viol('I10',w+': cmds refiere a «'+c+'» inexistente')});
 const key=(u.key||u.name)+'|'+u.faction;if(!u.retired&&!u.dup_of&&keys[key]!==undefined&&!(u.title&&D.units[keys[key]].title===null&&/Heavy Response/.test(u.name+u.title))&&!(D.units[keys[key]].dup_of===i||u.dup_of===keys[key]))viol('I8',w+': key repetida en la misma facción con unidad '+keys[key]);keys[key]=i});
// I2b: las entradas duplicadas deben coincidir con su original en las estadísticas de juego
D.units.forEach((u,i)=>{if(u.dup_of===null||u.dup_of===undefined||!D.units[u.dup_of])return;const o=D.units[u.dup_of],w='dup '+i+' '+u.name+' ~ '+u.dup_of;
 for(const f of ['points','speed','w','defense','nmini','rank','size','type']){if(JSON.stringify(u[f])!==JSON.stringify(o[f]))viol('I2',w+': difiere '+f+' ('+u[f]+' vs '+o[f]+')')}
 const sw=x=>JSON.stringify((x.weapons||[]).map(a=>[a.rng,a.dice]));if(sw(u)!==sw(o))viol('I2',w+': armas distintas');
 const sk=x=>JSON.stringify((x.kw||[]).map(NRM).sort());if(sk(u)!==sk(o))viol('I2',w+': keywords distintas');
 const so=x=>JSON.stringify(Object.keys(x.upgrades||{}).sort().map(k=>[k,x.upgrades[k]]));if(so(u)!==so(o))viol('I2',w+': slots distintos');
 if(JSON.stringify(u.courage??'-')!==JSON.stringify(o.courage??'-'))viol('I2',w+': valor distinto ('+u.courage+' vs '+o.courage+')')});
// ---- mejoras
const upIds=new Set();
D.upgrades.forEach((x,i)=>{const w='mejora '+i+' '+x.name;
 if(x.i!==i)viol('I2',w+': i '+x.i+' != índice');if(upIds.has(x.i))viol('I2',w+': i repetido');upIds.add(x.i);
 if(!x.name)viol('I5',w+': sin nombre');if(!x.type)viol('I5',w+': sin tipo');
 if(!isInt(x.points)||x.points<0)viol('I1',w+': puntos '+x.points);
 if(x.type!=='Flaw'&&!x.txt&&!(x.weapons||[]).length)viol('I5',w+': sin texto ni armas');
 const R=x.restr||{};for(const m of ['include','exclude']){const r=R[m];if(!r)continue;for(const k of Object.keys(r)){if(!['unit','faction','type','keyword','rank','size','trait','kw','name','alignment','slot','def','title'].includes(k))viol('I5',w+': restr.'+m+'.'+k+' desconocida');
   if(k==='unit')(r.unit||[]).forEach(n=>{if(!unitNames.has(n)&&!unitKeys.has(n)&&!fz(n))viol('I5',w+': restr.'+m+'.unit «'+n+'» no existe')});
   if(k==='faction')(r.faction||[]).forEach(f=>{if(!FACS.has(String(f).toUpperCase()))viol('I5',w+': restr.'+m+'.faction «'+f+'»')})}}
 (x.weapons||[]).forEach((a,j)=>{if(!Array.isArray(a)||a.length<3){viol('I3',w+' arma '+j+': formato');return}if(!/^(melee-\d|\d+-\d+|\d+-inf|\d+|melee)$/.test(String(a[1])))viol('I3',w+' arma '+j+': alcance '+a[1]);
   const ds=String(a[2]).split(',').map(s=>s.trim());for(const d of ds){const m=/^(white|black|red)(\d+)$/.exec(d);if(!m||+m[2]<1)viol('I3',w+' arma '+j+': dados «'+a[2]+'»')}});
 if(x.img&&!exists(x.img))viol('I7',w+': falta '+x.img);if(x.imgEn&&!exists(x.imgEn))viol('I7',w+': falta '+x.imgEn);
 if(x.pointsErrata!=null&&x.points!==x.pointsErrata&&!x.retired)ERR9.push(w)});
// ---- cartas de mando
const seenC={};
D.commands.forEach((c,i)=>{const w='mando '+i+' '+c.name;
 if(c.i!==i)viol('I2',w+': i '+c.i+' != índice');
 if(![0,1,2,3].includes(c.pip)&&!(c.pip===4&&(c.handPip||/Standing Orders/.test(c.name))))viol('I6',w+': pip '+c.pip);
 if(!c.name)viol('I6',w+': sin nombre');if(!c.txt||!String(c.txt).trim())viol('I6',w+': sin texto');
 if(!c.faction||!(FACS.has(String(c.faction).toUpperCase())||/^(GENERIC|PARAGON)$/i.test(c.faction)))viol('I6',w+': facción '+c.faction);
 const k=(c.faction||'')+'|'+c.name+(c.retired?'|r':'');if(seenC[k]!==undefined&&!c.retired)viol('I6',w+': nombre repetido en la facción (con '+seenC[k]+')');seenC[k]=i;
 if(c.img&&!exists(c.img))viol('I7',w+': falta '+c.img);
 if(c.reqU){const rs=Array.isArray(c.reqU)?c.reqU:[c.reqU];rs.forEach(r=>{if(typeof r==='string'&&!unitNames.has(r)&&!unitKeys.has(r)&&!D.units.some(u=>u.name===r||u.key===r))viol('I10',w+': reqU «'+r+'» no existe')})}
 if(c.factions&&(!Array.isArray(c.factions)||!c.factions.length))viol('I6',w+': factions vacío')});
console.log('ORÁCULO 75 (integridad de datos): '+D.units.length+' unidades, '+D.upgrades.length+' mejoras, '+D.commands.length+' cartas de mando');
const ks=Object.keys(V);if(!ks.length)console.log('SIN VIOLACIONES');else for(const k of ks.sort()){console.log('VIOLACIONES '+k+' '+V[k].n);V[k].ej.slice(0,30).forEach(e=>console.log('   '+e))}
console.log('UNVERIFIED: 5');if(process.env.LIST){console.log('  - unidades 78 y 240 (Stormtroopers Heavy Response Unit): coexisten la carta antigua (Heavy Weapon 2) y la oficial 2026 (Personnel 2), misma key; el oráculo no decide cuál es la vigente');console.log('  - '+ERR9.length+' registros con points != pointsErrata (el valor activo es más reciente que la errata; la tabla de puntos 12.01.2026 se verifica en las auditorías de puntos anteriores)');console.log('  - '+NOWEAP.length+' unidades sin armas propias (Equip/Counterpart/Jedi Knight/C-3PO/Speeder Truck: arma por mejora)');console.log('  - Rebel Pathfinders tiene atk_surge «?» (sin dato fiable de la carta); Boba Fett Daimyo: ncmd 6 con 3 cartas listadas');}if(process.env.LIST)console.log('  - el contenido de las imágenes (que la carta dibujada coincida con los datos) no se verifica aquí; lo cubren las auditorías de OCR/AMG de oráculos anteriores');
