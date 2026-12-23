// ORÁCULO 36 — fidelidad del reglamento integrado (data/rules.json) frente al PDF oficial 2026.
// Esperado = bloques de texto del PDF (rules_pdf.json, extraído con extract_pdf.py), no el código del motor.
const fs=require('fs'),path=require('path');
const RP=process.env.RULES||path.join(__dirname,'../../data/rules.json');
const R=JSON.parse(fs.readFileSync(RP,'utf8'));
const P=JSON.parse(fs.readFileSync(path.join(__dirname,'rules_pdf.json'),'utf8'));
let n=0,viol=[];const ok=(c,id,m)=>{n++;if(!c)viol.push(id+' '+m)};
const lig=s=>s.replace(/ﬁ/g,'fi').replace(/ﬂ/g,'fl').replace(/ﬀ/g,'ff').replace(/ﬃ/g,'ffi').replace(/ﬄ/g,'ffl');
const fix={te:'the',tis:'this',tat:'that',ten:'then',tese:'these',tey:'they',tere:'there',tose:'those',teir:'their',afer:'after',lef:'left',ofen:'often',fifh:'fifth',tan:'than',tem:'them',ter:'ther'};
const toks=s=>lig(s).toLowerCase().replace(/’/g,"'").replace(/[^a-z' ]/g,' ').split(/\s+/).filter(Boolean).map(w=>fix[w]||w);
const tri=w=>{const g=[];for(let i=0;i<w.length-2;i++)g.push(w[i]+' '+w[i+1]+' '+w[i+2]);return g};
const TOKN={a:'Hit',b:'Crit',c:'Atk Surge',d:'Block',e:'Def Surge',1:'Range 1',2:'Range 2',3:'Range 3',4:'Range 4',5:'Range 5',6:'Beyond Range 5',7:'Half-Range',9:'Melee',h:'Free Card Action',i:'Card Action',k:'Free Card Action (exhaust)',l:'Card Action (exhaust)',p:'Commander',o:'Operative',m:'Corps',n:'Special Forces',r:'Support',q:'Heavy',t:'Empire',s:'Rebel',v:'Separatist',u:'Republic','\ue900':'Comms','\ue901':'Pilot','\ue902':'Gear','\ue903':'Hardpoint','\ue904':'Command','\ue905':'Grenades','\ue906':'Force','\ue907':'Heavy Weapon','\ue908':'Personnel','\ue909':'Training','\ue90a':'Crew','\ue90b':'Armament','\ue90c':'Generator','\ue90d':'Ordnance','\ue90e':'Programming','\ue90f':'Squad Leader','\ue910':'Courage'};
const KNOWN_GAP={6:1,16:1}; // tabla de dados y columna de iconos de rango: el texto de la app no los incluye
const NOISE={6:12,7:8,8:9,9:25,10:10,16:12,17:13,19:7,20:6,22:9,31:20,35:6,38:4,42:14,44:4,45:10,40:4,13:6,5:2,24:5,21:4,11:4}; // ruido de maquetación (columnas, cuadros) medido con el reglamento íntegro
const pages=Object.keys(R.pages).map(Number).sort((a,b)=>a-b);
// R1 páginas 5..45 completas y no vacías
for(let k=5;k<=45;k++){ok(R.pages[k]&&R.pages[k].trim().length>200,'R1','página '+k+' ausente o casi vacía');ok(!!R.pt[k],'R1','sin título pt de página '+k)}
ok(pages.length===41&&pages[0]===5&&pages[40]===45,'R1','rango de páginas '+pages[0]+'-'+pages[pages.length-1]);
const UNV=[];
let lowRec=[],lowPrec=[];
for(const k of pages){
  const A=toks(R.pages[k].replace(/\[[^\]]+\]/g,' ')),GA=new Set(tri(A));
  const blocks=P[k]||[];ok(blocks.length>0,'R2','PDF sin bloques p'+k);
  // R2 recall por bloque del PDF (bloques de ≥12 palabras): trigramas presentes en la app
  const pdfAll=[];
  for(const b of blocks){const w=toks(b);pdfAll.push(...w);if(w.length<12)continue;const g=tri(w);const rec=g.filter(x=>GA.has(x)).length/g.length;ok(rec>=0.6,'R2','p'+k+' bloque del PDF ausente en la app (recall '+rec.toFixed(2)+'): '+b.slice(0,90))}
  // R3 precisión: trigramas de la app que no existen en el PDF de esa página
  const GP=new Set();for(const b of blocks)for(const g of tri(toks(b)))GP.add(g);for(const g of tri(pdfAll))GP.add(g);const ga=[];for(const para of R.pages[k].split('\n'))ga.push(...tri(toks(para.replace(/\[[^\]]+\]/g,' '))));const bad=ga.filter(x=>!GP.has(x));
  const prec=1-bad.length/Math.max(1,ga.length);if(process.env.DBG)console.log(k,bad.length,ga.length);ok(bad.length<=(NOISE[k]||2)+3,'R3','p'+k+' texto de la app que no está en el PDF: '+bad.length+' trigramas (precisión '+prec.toFixed(3)+') p.ej. '+bad.slice(0,3).join(' | '));
  // R4 artefactos de ligaduras / letras sueltas
  const t=R.pages[k];
  ok(!/\b(Te|Tis|Tat|Ten|Tese|Tey|Tere|Tose|Teir)\b(?= [a-z])/.test(t),'R4','p'+k+' ligadura rota (Te/Tis/…)');
  ok(!/\b(afer|lef|ofen|fifh)\b/.test(t),'R4','p'+k+' ligadura rota (afer/lef/…)');
  ok(!/[\ufb00-\ufb06\ue000-\uf8ff]/.test(t),'R4','p'+k+' glifo privado o ligadura sin normalizar');
  // R5 tokens basura: palabras partidas "appen d ix"
  ok(!/(?:\b[A-Z]\s){2,}[A-Z]\b|\b[A-Z] [A-Z]\b|\bAPPEN\b/.test(t.replace(/\[[^\]]+\]/g,'')),'R5','p'+k+' encabezado o versalitas rotas (letras mayúsculas sueltas)');
  ok(!/\bappen\b|\bnotch ed\b|\bpl ay\b/.test(t),'R5','p'+k+' palabra partida');
}
// R9 iconos del PDF (fuente SWQLegionIcons): cada icono debe aparecer en la app como [Nombre], nunca como letra/dígito/glifo crudo
for(const k of pages){const ic=(P.icons||{})[k]||{};
  const tc={};for(const ch in ic){const nm=TOKN[ch];if(!nm){ok(false,'R9','p'+k+' icono desconocido '+JSON.stringify(ch));continue}tc[nm]=(tc[nm]||0)+ic[ch]}
  for(const nm in tc){const have=(R.pages[k].split('['+nm+']').length-1);
    if(KNOWN_GAP[k])ok(have<=tc[nm],'R9','p'+k+' demasiados ['+nm+'] ('+have+'>'+tc[nm]+')');
    else if(k==24&&nm==='Courage')ok(have===tc[nm]-1,'R9','p24 Courage (el PDF cuenta el título "NULL Courage", que la app omite)');else ok(have===tc[nm],'R9','p'+k+' icono ['+nm+']: PDF '+tc[nm]+' vs app '+have)}
  ok(!/[\ue000-\uf8ff]/.test(R.pages[k]),'R9','p'+k+' glifo privado sin traducir')}
// R6 secciones
const heads={setup:'GETTING READY',command:'COMMAND PHASE',activation:'ACTIVATION PHASE',move:'MOVEMENT',attack:'ATTACK',standby:'STANDBY',end:'END PHASE',tokens:'TOKENS',measure:'MEASURING',terrain:'TERRAIN',actions:'ACTIONS',concepts:'GAME OVERVIEW',types:'UNIT TYPES',merc:'MERCENARIES',timing:'TIMING'};
const cover=new Array(46).fill(0);
for(const s of R.sections){
  ok(s.from<=s.to&&s.from>=5&&s.to<=45,'R6','sección '+s.id+' fuera de rango');
  for(let k=s.from;k<=s.to;k++)cover[k]++;
  const h=heads[s.id];ok(!!h,'R6','sección sin encabezado de referencia '+s.id);
  if(h){const txt=(P[s.from]||[]).join(' ').toUpperCase();ok(txt.includes(h),'R6','sección '+s.id+' no empieza en la página '+s.from+' del PDF (falta "'+h+'")')}
  if(h){const isH=p=>(P[p]||[]).some(x=>x.length<=60&&x.toUpperCase().includes(h));ok(isH(s.from)||isH(s.from+1),'R6','sección '+s.id+': ningún encabezado "'+h+'" en las páginas '+s.from+'-'+(s.from+1)+' del PDF');ok(!(s.from>5&&isH(s.from-1)&&!R.sections.some(o=>o.id!==s.id&&o.to>=s.from-1&&o.from<=s.from-1&&o.from>=s.from-2)),'R6','sección '+s.id+' empieza tarde: el encabezado ya está en la p'+(s.from-1))}
  ok(typeof s.t==='string'&&s.t.length>3,'R6','título vacío '+s.id);
}
for(let k=5;k<=45;k++)ok(cover[k]>=1,'R6','página '+k+' sin sección');
// R7 la página no mezcla: cada página de la app termina como su homóloga (últimas 6 palabras de un bloque del PDF final aparecen)
for(const k of pages){const A=toks(R.pages[k].replace(/\[[^\]]+\]/g,' ')).join(' ');const body=(P[k]||[]).map(toks).filter(w=>w.length>=12).sort((a,b)=>b.length-a.length)[0];if(body){const key=body.slice(0,6).join(' ');ok(A.includes(key)||A.includes(body.slice(2,8).join(' ')),'R7','p'+k+' no contiene el arranque de su bloque principal del PDF')}}
// R8 contenido clave por página (frases de reglas esenciales, esperadas del PDF)
const must={31:['declare defender','form attack pool'],39:['end phase'],5:['base contact'],25:['standard move']};
for(const k in must)for(const ph of must[k]){const txt=toks(R.pages[k]).join(' ');ok(txt.includes(ph),'R8','p'+k+' sin la frase "'+ph+'"')}
UNV.push('Páginas 6 (tabla de caras de dados) y 16 (iconos de rango junto a cada rango) no llevan los iconos en la app: solo se comprueba que no sobren','Valor exacto de Free/Card Action (exhaust) k/l deducido del orden del texto del PDF','Mejoras sin icono privado (Doctrine, Clan, Starfighter Pilot, Astromech, Missile) no tienen glifo que verificar','Cuadros de ejemplo con imágenes y diagramas del PDF no se verifican (solo texto)','Texto de la app comparado por trigramas: no detecta cambios de una sola palabra dentro de una frase','Títulos pt en español no se cotejan con el PDF (solo existencia y rangos de sección)');
if(process.env.LIST)console.log('UNVERIFIED:\n - '+UNV.join('\n - '));
console.log('ORÁCULO 36 reglamento integrado vs PDF 2026 : '+n+' comprobaciones');
console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,40).join('\n'):'SIN VIOLACIONES');
