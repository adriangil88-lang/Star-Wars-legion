// ORÁCULO 43 — Tours of Duty, cartas de Story Arc / Agenda / Turning Point / Paragon (D.tours.arcs, agendas, turning_points, arc_effects, paragon_cards)
// contra el OCR de las imágenes oficiales img/tod_pNN.webp (DOC61_TOD_Cards): tod_ocr.json (ocr_tod.py: página completa + mitad superior + mitad inferior girada).
// Env para mutaciones: DATA, OCR.
const fs=require('fs'),path=require('path');const R0=path.join(__dirname,'../..');
const D=JSON.parse(fs.readFileSync(process.env.DATA||R0+'/data/data.json','utf8'));const OCR=JSON.parse(fs.readFileSync(process.env.OCR||__dirname+'/tod_ocr.json','utf8'));
const T=D.tours;let n=0;const V=[],U=[];const ok=(c,m)=>{n++;if(!c)V.push(m)};
const pg=p=>{const k=String(p).padStart(2,'0');return (OCR[k]||'')+'\n'+(OCR[k+'_top']||'')+'\n'+(OCR[k+'_bot']||'')};
const sq=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'');
const tri=(h,nd)=>{const H=sq(h),N=sq(nd);if(N.length<4)return H.includes(N)?1:0;let c=0,t=0;for(let i=0;i+3<=N.length;i++){t++;if(H.includes(N.slice(i,i+3)))c++}return c/t};
const lev=(a,b)=>{const d=[];for(let i=0;i<=a.length;i++){d[i]=[i]}for(let j=0;j<=b.length;j++)d[0][j]=j;for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[a.length][b.length]};
// coincidencia difusa: ventana de la misma longitud sobre el texto sin separadores (tolera ~25% de errores de OCR)
const fz=(h,nd)=>{const H=sq(h),N=sq(nd);if(!N.length)return true;const tol=Math.floor(N.length*0.25);for(let i=0;i+N.length-tol<=H.length;i++)for(const L of [N.length-1,N.length,N.length+1]){if(i+L>H.length)continue;if(lev(H.substr(i,L),N)<=tol)return true}return false};
const words=s=>(s||'').toLowerCase().replace(/[^a-z0-9 ]/g,' ').split(/\s+/).filter(x=>x.length>2);
const NUM={one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8};
// ---- 1. arcos
ok(T.arcs.length===10,'debe haber 10 Story Arcs: '+T.arcs.length);
const FAC=['Imperio','Rebeldes','República','Separatistas'];
T.arcs.forEach((a,i)=>{ok(a.pages.length===2&&a.pages[1]===a.pages[0]+1,a.name+': páginas '+a.pages);
 ok(tri(pg(a.pages[0]),a.name)>=0.85||tri(pg(a.pages[1]),a.name)>=0.85,a.name+': el nombre del arco no aparece en sus páginas ('+a.pages+')');
 const tp=T.turning_points.find(t=>t.name===a.turning_point);ok(!!tp&&tp.arc===a.name&&a.pages.includes(tp.page),a.name+': Turning Point '+a.turning_point+' no coincide con la carta');
 ok(a.faction===(i<4?FAC[i]:'Cualquiera'),a.name+': facción '+a.faction+' (los 4 primeros arcos son por facción; el resto, para cualquiera: «Story Arcs can be played by any Faction», reglamento p.5)');
 const ag=T.agendas.filter(x=>x.arc===a.name);ok(ag.length===3,a.name+': '+ag.length+' Agendas (deben ser 3)');ok(ag.every(x=>a.agenda_pages.includes(x.page)),a.name+': Agenda en página que no es de su arco')});
ok(new Set(T.arcs.map(a=>a.name)).size===10&&new Set(T.turning_points.map(t=>t.name)).size===10,'nombres de arco/TP repetidos');
// ---- 2. agendas
ok(T.agendas.length===30&&new Set(T.agendas.map(a=>a.id)).size===30,'30 Agendas con id único');
const needsOCR={},thOCR={};
for(const p of new Set(T.agendas.map(a=>a.page))){const t=OCR[String(p).padStart(2,'0')]||'';needsOCR[p]=[...t.matchAll(/progressed\s+(\d+|one|two|three|four|five|six)\s+(?:or\s+more\s+)?times/gi)].map(m=>NUM[m[1].toLowerCase()]||+m[1]);thOCR[p]=new Set([...t.matchAll(/(\d+|two|three|four|five|six|seven) or more/gi)].map(m=>NUM[m[1].toLowerCase()]||+m[1]))}
for(const a of T.agendas){const t=pg(a.page);ok(tri(t,a.name)>=0.6||fz(t,a.name),'Agenda «'+a.name+'»: su nombre no está en la página '+a.page+' (coincidencia '+tri(t,a.name).toFixed(2)+')');
 ok(a.need>=2&&a.need<=4,a.name+': need '+a.need);
 ok((a.th||[]).every(x=>Number.isInteger(x)&&x>=1&&x<=7)&&(a.th||[]).every((x,i,ar)=>!i||x>ar[i-1]),a.name+': umbrales '+JSON.stringify(a.th));
 for(const x of a.th||[])ok(new RegExp('(^|[^0-9])'+x+'([^0-9]|$)').test(t),a.name+': el umbral '+x+' no aparece en la carta (p.'+a.page+')');
 const rw=a.rw||{};for(const f of ['xp','sp']){if(rw[f]!==undefined){const tt=pg(a.page)+'\n'+pg(a.page+1)+'\n'+pg(a.page-1);const re=new RegExp('(^|[^0-9])'+rw[f]+'\\s*(additional\\s+)?'+(f==='xp'?'Experience|XP':'SPs?'),'i');ok(re.test(tt),a.name+': la recompensa '+f+'='+rw[f]+' no aparece en la carta')}}}
for(const p in needsOCR){const d=T.agendas.filter(a=>a.page==p).map(a=>a.need).sort(),o=needsOCR[p].slice().sort();
 const cnt=(arr,v)=>arr.filter(x=>x===v).length;for(const v of new Set(o))ok(cnt(o,v)<=cnt(d,v),'p.'+p+': el OCR ve más Agendas con «progressed '+v+' times» ('+cnt(o,v)+') que los datos ('+cnt(d,v)+')');
 if(o.length>=d.length-1)for(const v of new Set(d))ok(cnt(d,v)<=cnt(o,v)+1,'p.'+p+': los datos tienen más Agendas con need '+v+' ('+cnt(d,v)+') que la imagen ('+cnt(o,v)+')')}
// la carta de Agenda y su Reward pueden estar en páginas distintas: Glorious Charge (agenda p.18, Reward p.19; verificado en la imagen)
const GC=T.agendas.find(a=>a.name==='Glorious Charge');ok(GC.page===18&&JSON.stringify(GC.pages)==='[18,19]','Glorious Charge: la carta de Agenda está en la p.18 y su Reward en la 19: '+GC.page+' '+JSON.stringify(GC.pages));
for(const a of T.agendas)ok(Array.isArray(a.pages)?a.pages.includes(a.page):true,a.name+': pages no incluye page');
// ---- 3. Turning Points
T.turning_points.forEach(tp=>{const t=pg(tp.page);const arc=T.arcs.find(a=>a.name===tp.arc);ok(!!arc&&arc.turning_point===tp.name,tp.name+': arco');ok(tri(t,tp.name)>=0.85||fz(t,tp.name),tp.name+': el nombre no está en la página '+tp.page);
 const cnt={};for(const s of tp.setup){cnt[s.type]=(cnt[s.type]||0)+1;ok(Number.isFinite(s.x)&&Number.isFinite(s.y)&&s.x>=0&&s.x<=72&&s.y>=0&&s.y<=36,tp.name+': POI fuera del tablero '+s.x+','+s.y)}
 const top=(OCR[String(tp.page).padStart(2,'0')+'_top']||'')+' '+pg(tp.page);const m=/Setup:\s*([\s\S]{0,260}?)\n\n/.exec(top);
 let setupN=0;for(const ty in cnt){const sing=ty.replace(/ /g,'\\s+'),re=new RegExp('(\\d+|one|two|three|four|five|six|seven|eight)\\s+(?:\\w+\\s+)?'+sing.replace(/y$/,'(?:y|ies)')+'s?','ig');const found=[...top.matchAll(re)].map(x=>NUM[x[1].toLowerCase()]||+x[1]);
  if(found.length){setupN++;ok(found.includes(cnt[ty]),tp.name+': el texto dice '+found+' '+ty+' y los datos tienen '+cnt[ty])}else U.push(tp.name+': nº de «'+ty+'» no legible en el OCR (datos: '+cnt[ty]+')')}
 ok(setupN>=1,tp.name+': no se pudo leer ningún conteo de Setup');
 // recompensas
 const sT=t.toLowerCase();
 if(tp.loss.k==='dice5')ok(/roll\s+5\s+red\s+defense/i.test(t)||/5\s+red\s+defense\s+dice/i.test(t),tp.name+': Loss Reward «roll 5 red defense dice» no aparece');
 if(tp.vic.k==='three')ok(/choose\s+(up\s+to\s+)?3\s+units/i.test(t),tp.name+': Victory Reward «choose 3 units» no aparece');
 for(const x of [tp.vic.rm,(tp.loss.mark||'').replace(/^Story Arc Defining Trait: /,'')].filter(Boolean))ok(tri(t,x)>=0.8||fz(t,x),tp.name+': «'+x+'» no aparece en la carta');
 for(const x of (tp.vic.traits||[]).map(s=>s.replace(/ \d+$/,'').replace(/^Eyes on the Prize: /,'')))ok(tri(t,x)>=0.8||fz(t,x)||(x==='Lauded'&&/High\s+Commendations/i.test(t)),tp.name+': rasgo «'+x+'» no aparece en la carta')});
// ---- 4. Efectos de arco (Theater of War)
const ARC_KEYS={'Bring Peace to the Galaxy':['Failure Is Not an Option','Flat Footed','Conspicuous'],'Liberate the System':['Hopeful','Compromised','Weight of Responsibility'],'Peacekeeping Mission':['Unity','War Weary','Selfless Warden'],'Root Out the Corruption':['Well Supplied','Scrambled','Embittered'],'The Weekend War':['Rapid Response','Behind Schedule','On the Back Foot'],'Birth of a Legend':['Legendary','Losing Faith','Disillusioned'],"A Pirate's Life":['Go Where the Money Is','Self-Serving','Greedy'],'Claim Jumper':['Rock Hound','Played Out','Down on Their Luck'],'Rescue Mission':['Brothers in Arms','Depleted','Spread Thin'],'Scorched Earth':['Fighting Retreat','Faltering Loyalty','Feared Not Respected']};
const ICONW=new Set(['operative','vr4','vr2','vr3','vr1','range','courage','scout','commander','trooper','vehicle','resilience','speed','wound','wounds','white','army','atk','def']);
for(const a of T.arcs){const ks=ARC_KEYS[a.name];ok(!!ks,a.name+' sin claves esperadas');if(!ks)continue;const page=a.pages.map(pg).join('\n');
 for(const k of ks){ok(T.arc_effects[k]!==undefined,'falta arc_effects['+k+']');if(!T.arc_effects[k])continue;const W=new Set(words(page)),E=words(T.arc_effects[k]).filter(x=>!ICONW.has(x));const rec=E.filter(x=>W.has(x)).length/E.length;ok(tri(page,k)>=0.8||fz(page,k)||rec>=0.85,'«'+k+'» no aparece en las páginas del arco '+a.name+' (nombre en tipografía de logo: se acepta si el texto coincide)');ok(rec>=0.74,'«'+k+'»: el texto de datos no está en la carta (recall '+rec.toFixed(2)+'); faltan: '+E.filter(x=>!W.has(x)).slice(0,10).join(' '));
  for(const num of T.arc_effects[k].match(/\b\d+\b/g)||[])ok(new RegExp('(^|[^0-9])'+num+'([^0-9]|$)').test(page)||new RegExp('\\b'+['','one','two','three','four','five','six'][+num]+'\\b','i').test(page),'«'+k+'»: el número '+num+' no aparece en la carta')}}
ok(Object.keys(T.arc_effects).length>=30,'arc_effects: '+Object.keys(T.arc_effects).length);
// ---- 5. cartas de mando del Paragon (img/tod_pc1-4)
const PC=[['The Best of Us',1,'c1'],['Enemy Down!',2,'c2'],['Objective Complete!',3,'c3'],['Standing Orders (Paragon)',4,'c4']];
ok(T.paragon_cards.length===4,'4 cartas de mando de Paragon');
PC.forEach(([nm,pip,k],i)=>{const c=D.commands[T.paragon_cards[i]];ok(c&&c.name===nm&&c.pip===pip&&c.faction==='Paragon',nm+': carta '+T.paragon_cards[i]+' '+(c&&c.name));if(!c)return;const o=OCR[k]||'';
 const W=new Set(words(o)),E=words(c.txt);const rec=E.filter(x=>W.has(x)).length/E.length;ok(rec>=0.85,nm+': texto vs imagen (recall '+rec.toFixed(2)+'): faltan '+E.filter(x=>!W.has(x)).join(' '));
 for(const x of c.txt.match(/\b\d+\b/g)||[])ok(new RegExp('(^|[^0-9])'+x+'([^0-9]|$)').test(o)||(x==='1'&&/[|Il]/.test(o)),nm+': número '+x+' no está en la imagen')});
ok(PC.every(([,,k])=>fs.existsSync(R0+'/img/tod_p'+k+'.webp')),'faltan imágenes tod_pc*');
U.push('coordenadas x,y de los POI de cada Turning Point: se comprueban solo dentro del tablero y por conteo (la posición exacta está en el dibujo del mapa)');
U.push('umbrales de Agenda y recompensas: se comprueba que cada número exista en la carta (el OCR no separa qué número va con qué Agenda); el motor de progreso de Agendas se prueba en js/tours.test.js');
U.push('iconos dentro de los textos de arco (rangos, Courage, VR): ausentes del OCR; se toleran palabras de icono');
U.push('texto de los Turning Points (Secondary Objectives, Advantages): solo recompensas, nombre y setup; el resto lo implementa js/mission.js (cubierto por oracle7 para las 10 misiones estándar, no para estos 10)');
console.log('ORÁCULO 43 (cartas de Tours of Duty: arcos, agendas, Turning Points, Paragon): '+n+' comprobaciones');
if(process.env.LIST){for(const u of U)console.log('UNVERIFIED: '+u)}
if(V.length){console.log('VIOLACIONES '+V.length);V.slice(0,50).forEach(v=>console.log(' - '+v))}else console.log('SIN VIOLACIONES');
