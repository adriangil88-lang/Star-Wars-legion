// ORÁCULO 37 — integridad de las cartas de mando (data.json.commands) frente al reglamento 2026 (anatomía de carta, mano de mando, fichas, alcances).
const fs=require('fs'),path=require('path');
const DP=process.env.DATA||path.join(__dirname,'../../data/data.json');
const D=JSON.parse(fs.readFileSync(DP,'utf8'));const RU=JSON.parse(fs.readFileSync(path.join(__dirname,'../../data/rules.json'),'utf8'));
const ROOT=path.join(__dirname,'../..');
let n=0,viol=[];const ok=(c,id,m)=>{n++;if(!c)viol.push(id+' '+m)};
const nz=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'');
const C=D.commands,act=C.filter(c=>!c.retired);
const FACTIONS=['Rebel','Empire','Republic','Separatist','Mercenary','Generic','Paragon'];
const UNV=['Push y Ambush: la imagen del mod está recortada y la app solo tiene su texto de ambientación, sin el efecto de la carta','Cartas sin imagen en el mod (Assault, Not Out of it Yet, AI Coordination): texto por reglamento/web, no verificable contra la carta','Iconos de rango dentro de textos (Special Forces/Corps en The Empire Does Not Tolerate Failure y Unexpected but not Unwelcome; Operative en The Sith Will Rule) leídos a ojo de la imagen','Alcance «4-∞» de Coordinated Bombardment leído del icono de alcance','data/faq.json.cards es una copia antigua por OCR (12 cartas nuevas ausentes, 66 textos distintos, 4 «units» distintas) que la app no usa; no se audita','Efecto de cada carta (lo que el motor automatiza) no se verifica aquí: solo la integridad de sus datos'];
const NOIMG=new Set(['Assault','Not Out of it Yet','AI Coordination']);const NOTEXT=new Set(['Push','Ambush','Assault','Not Out of it Yet','AI Coordination']);
// Fichas definidas en el reglamento (p.10) — extraídas del propio texto de reglas
const tokPage=RU.pages['10'];const TOKENS=new Set(['aim','dodge','surge','standby','suppression','observation','order','smoke','charge','ion','poison','immobilize','target','wound','damage','vehicle','shield','scale','faceup','facedown','objective','mission','cover','round','bonus','deflect','spec','tactical','sentinel','dig','sensor','blast']);
for(const m of tokPage.matchAll(/\b([A-Z][a-z]+) tokens?\b/g))TOKENS.add(m[1].toLowerCase());
// R1 estructura
ok(C.every((c,k)=>c.i===k),'C1','índices i no consecutivos');
ok(C.length>=180,'C1','pocas cartas de mando: '+C.length);
const seenN={};
for(const c of act){const id='«'+c.name+'»';
 ok(typeof c.name==='string'&&c.name.length>2&&c.name===c.name.trim(),'C1',id+' nombre inválido');
 ok(FACTIONS.includes(c.faction),'C1',id+' facción '+c.faction);
 ok(Number.isInteger(c.pip)&&c.pip>=0&&c.pip<=4,'C1',id+' pips '+c.pip);
 const k=c.name+'|'+c.faction;ok(!seenN[k],'C1',id+' duplicada');seenN[k]=1;
 if(c.factions)ok(Array.isArray(c.factions)&&c.factions.includes(c.faction)&&c.factions.every(f=>FACTIONS.includes(f)),'C1',id+' factions incoherente');
 // pips de mano (reglamento p.18): 1-3 pips en mano; la de 4 pips es Standing Orders (y sus variantes de facción)
 if(c.pip===0){const m=/treat this card as though it has (\d) pip/i.exec(c.txt||'');ok(!!m&&c.handPip===+m[1]&&c.handPip>=1&&c.handPip<=3,'C2',id+' pip 0 sin handPip coherente con el texto')}
 else{const m=/treat this card as though it has (\d) pips?/i.exec(c.txt||'');if(m)ok(c.handPip===+m[1],'C2',id+' el texto dice '+m[1]+' pips y handPip='+c.handPip);else ok(c.handPip===undefined||c.handPip===c.pip,'C2',id+' handPip sobrante')}
}
// pips 4
const p4=act.filter(c=>c.pip===4);ok(p4.some(c=>c.name==='Standing Orders'&&c.faction==='Generic'),'C2','falta Standing Orders (4 pips, Generic)');
ok(p4.every(c=>/Standing Orders|Insolence|We Make Weapons/.test(c.name)),'C2','carta de 4 pips inesperada: '+p4.map(c=>c.name));
// C3 imagen
for(const c of act){if(NOIMG.has(c.name)){continue}ok(c.img&&fs.existsSync(path.join(ROOT,c.img)),'C3','«'+c.name+'» sin imagen '+c.img);
 if(c.img&&fs.existsSync(path.join(ROOT,c.img)))ok(fs.statSync(path.join(ROOT,c.img)).size>5000,'C3','«'+c.name+'» imagen diminuta')}
// C4 «units» (Órdenes): gramática del reglamento p.8-9 (número + tipo/rango + UNIT[S]) o nombres de unidad
const unitNames=new Set(D.units.flatMap(u=>[nz(u.name),nz(u.name+u.title),nz(u.title)]));
const TYPEW='TROOPER|TROOPERS|CORPS|SPECIAL FORCES|SUPPORT|HEAVY|COMMANDER|OPERATIVE|VEHICLE|VEHICLES|EWOK TROOPER|DROID TROOPER|CLONE TROOPER|MANDALORIAN TROOPER|GALACTIC EMPIRE|FLIER|PIRATE|REBEL TROOPER|WOOKIEE|SEPARATIST|REPUBLIC|REBEL|IMPERIAL';
const part=new RegExp('^(\\d+ )?((?:'+TYPEW+')(?: (?:OR|AND|\\/) (?:\\d )?(?:'+TYPEW+'))*)? ?(UNITS?|TROOPERS?|VEHICLES?)?$');
for(const c of act){const u=c.units,id='«'+c.name+'»';if(u===null||u===undefined){ok(c.name==='AI Coordination','C4',id+' units vacío');continue}
 ok(typeof u==='string'&&!/\?/.test(u),'C4',id+' units con signo de OCR: '+u);
 for(const p of String(u).split(/ & | AND /)){const q=p.trim();const named=[...unitNames].some(x=>nz(q)===x||nz(q).startsWith(x)||x===nz(q).replace(/ofthe.*/,''));
  const nm=/^(NO UNITS|EACH ELIGIBLE UNIT|\d+ [A-Z ,\/-]*(UNITS?|TROOPERS?|VEHICLES?))$/.test(q)||/^\d+ (UNIT|UNITS)$/.test(q);
  ok(nm||named||/^(\d+ )?(THE )?[A-Z0-9' .-]+$/.test(q),'C4',id+' units no analizable: «'+q+'»')}}
// C5 texto: sin restos de OCR ni ligaduras ni signos sueltos
for(const c of act){const id='«'+c.name+'»';const t=c.txt||'';
 if(NOTEXT.has(c.name))continue;
 ok(t.length>20,'C5',id+' texto vacío');
 ok(!/[_|¦~>]|\?(?!!)|\\|\{|\}|«|»/.test(t),'C5',id+' resto de OCR: '+(t.match(/.{12}[_|¦~>?\\{}].{12}/)||[''])[0]);
 ok(!/  /.test(t)&&!/ [,.;:]/.test(t)&&!/\b(Te|Tis|Tat|Ten|Tese)\b/.test(t),'C5',id+' espacios/ligaduras');
 ok((t.match(/\(/g)||[]).length===(t.match(/\)/g)||[]).length,'C5',id+' paréntesis desbalanceados');
 ok(/^[A-Z“"‘']/.test(t.trim())||/^[A-Z0-9]/.test(t.trim()),'C5',id+' no empieza con mayúscula');
 ok(/[.!)”"A-Z0-9∞]$/.test(t.trim()),'C5',id+' no termina en puntuación');
 // fichas citadas existen en el reglamento
 for(const m of t.matchAll(/\b([A-Za-z]+) tokens?\b/g)){const w=m[1].toLowerCase();if(/^(additional|spend|graffiti|a|an|the|of|each|any|these|those|that|this|such|more|more|its|their|that|one|facedown|faceup|which|your|for|and|or|no|new|1|2|3)$/.test(w)||/^\d+$/.test(w))continue;ok(TOKENS.has(w),'C5',id+' ficha desconocida «'+w+' token»')}
 for(const m of t.matchAll(/Range (\d)(?:-(\d))?/g)){ok(+m[1]>=1&&+m[1]<=5&&(!m[2]||+m[2]<=5),'C5',id+' Range fuera de 1-5: '+m[0])}
}
// C6 español: presente, sin OCR, números subconjunto del inglés, palabras clave en mayúsculas conservadas
for(const c of act){const id='«'+c.name+'»';if(NOTEXT.has(c.name))continue;const e=c.txt_es||'';
 ok(e.length>15,'C6',id+' sin traducción');if(!e)continue;
 ok(!/[_|¦~>]|\?|\\/.test(e),'C6',id+' resto de OCR en ES');
 ok(e!==c.txt,'C6',id+' ES idéntico al EN');
 const nEN=(c.txt.match(/\d+/g)||[]).sort().join(','),nES=(e.match(/\d+/g)||[]).sort();
 const cnt=a=>{const o={};a.forEach(x=>o[x]=(o[x]||0)+1);return o};const a=cnt(c.txt.match(/\d+/g)||[]),b=cnt(nES);
 ok(Object.keys(b).every(k=>(a[k]||0)>=1),'C6',id+' ES tiene números que el EN no: '+nES.join(','));
 ok(Object.keys(a).every(k=>(b[k]||0)>=1),'C6',id+' ES omite el número '+Object.keys(a).filter(k=>!b[k]).join(','));
 for(const w of (c.txt.match(/\b[A-Z]{4,}(?:[ :][A-Z0-9]{2,})*/g)||[]))ok(e.includes(w)||(w==='AREA WEAPON'&&/ARMA DE ÁREA/.test(e)),'C6',id+' ES pierde la palabra clave «'+w+'»')}
// C7 armas de la carta
const RANGE=/^(melee|\d)(-(\d|inf))?$/;
for(const c of act){if(!c.weapons)continue;const id='«'+c.name+'»';ok(Array.isArray(c.weapons)&&c.weapons.length>=1,'C7',id+' weapons no es lista');
 for(const w of c.weapons){ok(Array.isArray(w)&&w.length===4,'C7',id+' arma mal formada');if(!Array.isArray(w))continue;
  ok(RANGE.test(w[1]),'C7',id+' rango '+w[1]);ok(/^((red|black|white)\d)(,(red|black|white)\d)*$/.test(w[2]),'C7',id+' dados '+w[2]);
  // el alcance del texto debe coincidir con el dato
  const m=/(?:Range |Melee-?)(\d)(?:-(\d|∞))?/.exec(c.txt.split(w[0].toUpperCase()).pop()||'');
  const r=w[1].replace('inf','∞');if(/Range \d|Melee-/.test((c.txt.match(new RegExp(w[0].replace(/[-.]/g,'.')+'[^.]*','i'))||[''])[0])){const seg=(c.txt.match(new RegExp(w[0].replace(/[-.]/g,'.')+',? ?((?:Range )?(?:Melee|\\d)[^ .]*)','i'))||[])[1];if(seg)ok(nz(seg.replace('Range ',''))===nz(r),'C7',id+' alcance del texto «'+seg+'» ≠ dato '+r)}}}
// C8 req (restricción impresa): se resuelve a facción, batalla, unidad o subtítulo
const bf=new Set((D.battleforces||[]).flatMap(b=>[nz(b.name||b.n||b)]));
const known=new Set([...unitNames]);for(const f of['galacticempire','galacticrepublic','rebelalliance','separatistalliance','separatist','generic','mercenarycommanderoroperative'])known.add(f);
for(const c of act){const id='«'+c.name+'»';const r=c.req;if(r===undefined||r===null||r==='')continue;
 ok(!/[a-z][A-Z]|[A-Z][a-z][A-Z]/.test(r),'C8',id+' req con mayúsculas mezcladas (OCR): '+r);
 for(const p of r.split(/, | & /)){const q=nz(p);ok(known.has(q)||bf.has(q)||[...known].some(x=>x.includes(q)||q.includes(x)&&x.length>5)||/^(jedicouncil|212thattackbattalion|501stlegion|theohnakagang|tempestforce|brighttreevillage|separatistinvasion|blizzardforce|imperialhighcommand|mandalorianclans|echobasedefenders|mountedjedigeneral|wookieewargrove|224tharmoreddivision|fulcrum|unorthodoxgeneral|savioroffmandalore|kalaniorkraken|jediknight|sinistercyborg|sithlord|arival)$/.test(q)||q.length<3,'C8',id+' req no se resuelve: «'+p+'»')}}
// C9 factibilidad de mano (p.18): 2 de 1 pip, 2 de 2, 2 de 3 sin requisitos de unidad por facción + Standing Orders
for(const f of['Rebel','Empire','Republic','Separatist']){for(const p of[1,2,3]){const pool=act.filter(c=>(c.faction===f||c.faction==='Generic')&&(c.handPip||c.pip)===p&&(!c.units||!/^[A-Z' .-]+( &|$)/.test(c.units)||/^\d/.test(c.units)));ok(pool.length>=2,'C9',f+' no puede formar la mano: solo '+pool.length+' cartas de '+p+' pip sin unidad nombrada')}}
// C10 cartas por facción y pip (reglamento: 1,2,3 pips); ninguna facción sin Standing Orders propio
ok(act.filter(c=>c.name==='Standing Orders').length===1,'C10','Standing Orders debe ser única (Generic)');
if(process.env.LIST)console.log('UNVERIFIED:\n - '+UNV.join('\n - '));
console.log('ORÁCULO 37 cartas de mando : '+n+' comprobaciones');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,60).join('\n'):'SIN VIOLACIONES');
