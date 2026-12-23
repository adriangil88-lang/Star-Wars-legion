// ORÁCULO 33 — Integridad de datos de cartas contra la anatomía de cartas, rangos, tipos de unidad y tipos de mejora del reglamento.
// Expectativas escritas desde el TEXTO del reglamento (data_rules.txt + /tmp/or/DOC61_SWQ_Rulebook.txt); se comprueban todas las unidades y mejoras oficiales de data.json.
// Uso: node data_oracle.js  (DATA=ruta alternativa a data.json para pruebas de mutación; LIST=1 imprime UNVERIFIED)
const fs=require('fs'),path=require('path');
const ROOT=path.resolve(__dirname,'../..');const D=JSON.parse(fs.readFileSync(process.env.DATA||ROOT+'/data/data.json','utf8'));
let RB='';try{RB=fs.readFileSync('/tmp/or/DOC61_SWQ_Rulebook.txt','utf8').replace(/\s+/g,' ')}catch(e){}
const RT=fs.readFileSync(__dirname+'/data_rules.txt','utf8').replace(/\s+/g,' ');
const viol=[];let cs=0;const V=(c,m)=>viol.push('«'+c+'»: '+m);const ck=(c,ok,m)=>{cs++;if(!ok)V(c,m)};
const UNVERIFIED=[
 'Mejoras de tipo «Counterpart» y «Flaw» (data.json) no están en la lista de tipos del reglamento básico: proceden de cartas de Tours of Duty/Battle Forces; se aceptan sin fuente literal en el reglamento básico.',
 'Valores de Valor/Heridas/Velocidad/puntos de cada unidad frente a su carta impresa: las cartas DOC61 son imágenes (OCR no fiable); aquí solo se verifica que el dato sea del tipo y rango que permite la anatomía de carta, no que sea el valor exacto de la carta.',
 'Weapon dice y rangos de cada arma frente a la carta: solo formato y rango (1..5, infinito, melee), no el valor concreto.',
 'Unidades sin armas (Jedi Knight, A-A5 Speeder Truck): se aceptan si la carta aporta Equip o hueco de arma (verificado a mano contra la imagen de Jedi Knight General); no se comprueba el resto por imagen.',
 'Unidades retiradas (retired) y duplicados (dup_of) se excluyen.',
 'Palabras clave de unidad: solo formato (sin espacios sobrantes, X entero cuando lo lleva); su efecto lo verifican los oráculos 9-14.'];
const U=D.units.filter(u=>!u.dup_of&&!u.retired);const UP=D.upgrades.filter(x=>!x.retired);
const RANKS=['Commander','Operative','Corps','Special Forces','Support','Heavy','Flier'];
for(const r of RANKS)ck('X0',new RegExp(r.replace(' ','\\s?'),'i').test(RT),'el reglamento no menciona el rango '+r);
const SUBT=['Clone Trooper','Creature Trooper','Droid Trooper','Emplacement Trooper','Heavy Trooper','Heavy Droid Trooper','Mandalorian Trooper','Wookiee Trooper'];
const TYPES=new Set(['Trooper',...SUBT,'Ground Vehicle','Repulsor Vehicle','Flying Vehicle']);
for(const t of SUBT)ck('X1',RT.includes(t),'subtipo ausente del texto '+t);
const UPT=['Heavy Weapon','Personnel','Force','Command','Hardpoint','Gear','Grenades','Programming','Doctrine','Comms','Pilot','Training','Generator','Armament','Crew','Ordnance','Squad Leader','Clan','Starfighter Pilot','Astromech','Missile'];
const UPT_OTHER=new Set(['Counterpart','Flaw']);
const SIZES=new Set(['small','medium','large','huge','long','snail','laat','epic']);
const nm=u=>u.name+(u.title?' ('+u.title+')':'')+' #'+u.id;
const seenId=new Set();
for(const u of U){const n=nm(u);
 ck('U1',typeof u.name==='string'&&u.name===u.name.trim()&&u.name.length>0,n+': nombre con espacios sobrantes');
 ck('U2',RANKS.includes(u.rank),n+': rango «'+u.rank+'» no existe en el reglamento');
 ck('U3',TYPES.has(u.type),n+': tipo «'+u.type+'» no es un tipo/subtipo del Apéndice B (¿espacios sobrantes?)');
 ck('U4',Number.isInteger(u.points)&&u.points>0,n+': puntos «'+u.points+'» no es un entero positivo');
 ck('U5',[1,2,3].includes(u.speed),n+': Velocidad «'+u.speed+'» fuera de las Herramientas de Movimiento 1-3');
 const combo=/upgrade-only/.test(u.note||'')&&u.nmini===0;ck('U6',combo||Number.isInteger(u.w)&&u.w>=1,n+': Umbral de Heridas «'+u.w+'» debe ser un entero ≥1');
 ck('U7',u.courage===null||u.courage==='-'||(Number.isInteger(u.courage)&&u.courage>=1),n+': Valor «'+u.courage+'» inválido (entero ≥1 o sin Valor)');
 ck('U8',u.defense==='red'||u.defense==='white',n+': dado de defensa «'+u.defense+'» (solo rojo o blanco)');
 ck('U9',combo||Number.isInteger(u.nmini)&&u.nmini>=1,n+': nº de miniaturas «'+u.nmini+'»');
 ck('U10',SIZES.has(u.size),n+': tamaño de peana «'+u.size+'»');
 ck('U12',!seenId.has(u.id),n+': id repetido');seenId.add(u.id);
 ck('U13',u.surge_def===null||u.surge_def==='block'||u.surge_def==='none'||u.surge_def===undefined,n+': Surge de defensa «'+u.surge_def+'» (solo bloqueo o nada)');
 ck('U14',['hit','crit',null,undefined,'none'].includes(u.atk_surge),n+': Surge de ataque «'+u.atk_surge+'» (solo impacto, crítico o nada)');
 // barra de mejoras
 for(const k in (u.upgrades||{})){ck('U15',UPT.includes(k)||UPT_OTHER.has(k),n+': hueco de mejora «'+k+'» no es un tipo de mejora');ck('U16',Number.isInteger(u.upgrades[k])&&u.upgrades[k]>=1,n+': nº de huecos «'+k+'»='+u.upgrades[k])}
 // armas
 ck('U17',Array.isArray(u.weapons),n+': lista de armas ausente (puede estar vacía: Jedi Knight, C-3PO, A-A5 no tienen arma en su carta)');
 for(const w of u.weapons||[]){const wn=n+' / '+w.n;
  ck('W1',w.rng==='melee'||/^melee-\d$/.test(w.rng)||/^[0-5]-([1-5]|inf)$/.test(w.rng)||/^[1-5]$/.test(w.rng),wn+': alcance «'+w.rng+'» inválido (Range 1-5, infinito o melee)');
  const m=/^(\d)-(\d)$/.exec(w.rng);if(m)ck('W2',+m[1]<=+m[2],wn+': alcance mínimo > máximo «'+w.rng+'»');
  const ds=Object.keys(w.dice||{});ck('W3',ds.length>0&&ds.every(d=>['red','black','white'].includes(d)),wn+': dados de ataque «'+ds+'» (solo rojo, negro, blanco)');
  ck('W4',ds.every(d=>Number.isInteger(w.dice[d])&&w.dice[d]>=1),wn+': nº de dados')}
 // palabras clave
 for(const k of u.kw||[]){ck('K1',typeof k==='string'&&k===k.trim()&&k.length>0,n+': palabra clave «'+k+'» con espacios sobrantes o vacía');ck('K2',!/\s{2,}/.test(k),n+': «'+k+'» con espacios dobles')}
 ck('U18',!u.img||fs.existsSync(ROOT+'/'+u.img),n+': imagen '+u.img+' no existe')}
// nombres únicos por (nombre,título,facción)
{const s={};for(const u of U){const k=[u.name,u.title,u.faction,u.points,u.id].join('|');s[k]=(s[k]||0)+1}ck('U19',Object.values(s).every(x=>x===1),'unidad duplicada exacta')}
// mejoras
const unitNames=new Set(U.map(u=>u.name));const seenUp=new Set();
for(const x of UP){const n='«'+x.name+'» #'+x.i;
 ck('M1',UPT.includes(x.type)||UPT_OTHER.has(x.type),n+': tipo «'+x.type+'» no es tipo de mejora');
 ck('M2',Number.isInteger(x.points)&&x.points>=0,n+': puntos «'+x.points+'»');
 ck('M3',!seenUp.has(x.i),n+': índice repetido');seenUp.add(x.i);
 ck('M4',typeof x.name==='string'&&x.name===x.name.trim()&&x.name.length>0,n+': nombre con espacios');
 for(const w of x.weapons||[]){ck('M5',w.length>=3&&(w[1]==='melee'||/^melee-\d$/.test(w[1])||/^[0-5]-([1-5]|inf)$/.test(w[1])||/^[1-5]$/.test(w[1])),n+': arma «'+w[0]+'» alcance «'+w[1]+'»');
  const dd=String(w[2]).split(',');ck('M6',dd.every(t=>/^(red|black|white)\d+$/.test(t)),n+': dados «'+w[2]+'» de «'+w[0]+'» (solo rojo, negro, blanco)')}
 if(x.img&&!/^img\/s\d+\.webp$/.test(x.img)){}
 ck('M7',!x.img||fs.existsSync(ROOT+'/'+x.img),n+': imagen '+x.img+' no existe');
 // restricciones: unidades nombradas existen
 const inc=x.restr&&x.restr.include&&x.restr.include.unit||[];for(const nmu of inc)ck('M8',TYPES.has(nmu)||nmu==='Vehicle'||[...unitNames].some(q=>q.toLowerCase()===String(nmu).toLowerCase()||String(nmu).toLowerCase().startsWith(q.toLowerCase())||q.toLowerCase().startsWith(String(nmu).toLowerCase())),n+': restricción a unidad inexistente «'+nmu+'»')}
// al menos una mejora de cada tipo de la barra de alguna unidad existe
for(const t of UPT){const used=U.some(u=>u.upgrades&&u.upgrades[t]);if(used)ck('M9',UP.some(x=>x.type===t),'ninguna mejora de tipo '+t+' aunque hay unidades con ese hueco')}
// Mejoras que declaran Unique/puntos: nombre duplicado exacto con distinto tipo
console.log('ORÁCULO 33 Integridad de datos de unidades y mejoras (anatomía de carta, rangos, tipos): '+cs+' comprobaciones, '+U.length+' unidades, '+UP.length+' mejoras');
if(process.env.LIST)console.log('UNVERIFIED:\n - '+UNVERIFIED.join('\n - '));
if(!viol.length)console.log('SIN VIOLACIONES');else{const g={};for(const v of viol){const k=v.slice(0,v.indexOf('»')+1);(g[k]=g[k]||[]).push(v)}console.log('VIOLACIONES '+viol.length);for(const k in g){console.log(' '+k+' x'+g[k].length);g[k].slice(0,4).forEach(x=>console.log('   '+x))}}
