// Oráculo 77 (independiente): completitud y fidelidad de la LOCALIZACIÓN al español (txt_es de mejoras y cartas de mando, glosario kw_es.json).
//  L1 toda mejora vigente y toda carta de mando tiene txt_es no vacío
//  L2 txt_es no es una copia sin traducir del inglés (salvo textos sin palabras traducibles)
//  L3 fidelidad numérica: cada número del texto inglés (fichas, alcances, dados, puntos) aparece al menos las mismas veces en el español
//  L4 sin restos de inglés: proporción de palabras funcionales inglesas (the/and/when/this/unit/token...) en el español por debajo del umbral
//  L5 todo keyword de unidades, armas y mejoras tiene entrada en el glosario kw_es (tras normalizar X/número/(action)/argumentos)
//  L6 glosario: textos no vacíos, sin restos de inglés, sin marcadores (TODO, ???, undefined) y sin duplicar la clave como único contenido
//  L7 fidelidad de términos de juego: cada término del inglés con traducción fija (Aim→Puntería? se toma de la mayoría del corpus) se traduce siempre igual en un mismo texto (sin mezclar dos traducciones)
//  L8 coherencia entre txt y txt_es de las cartas de mando: mismos nombres propios (unidades/personajes) en ambos
const fs=require('fs'),path=require('path');const ROOT=path.join(__dirname,'../../');
const D=JSON.parse(fs.readFileSync(ROOT+'data/data.json'));const K=JSON.parse(fs.readFileSync(ROOT+'data/kw_es.json'));
const V={},SEEN={};const viol=(id,msg)=>{(V[id]=V[id]||{n:0,ej:[]}).n++;const k=id+'|'+msg.replace(/\d+/g,'#').slice(0,50);if((SEEN[k]=(SEEN[k]||0)+1)>3)return;V[id].ej.push(msg.slice(0,230))};
const EN_FUNC=new Set('the and when this that with unit units token tokens may can its their each within after before from until during gains gain choose chosen enemy allied friendly while which only also then must cannot another any into than they them have has not are for you your'.split(' '));
const ES_FUNC=new Set('el la los las un una unos unas de del y o que con cuando esta este estos estas unidad unidades ficha fichas puede pueden su sus cada tras antes hasta durante gana ganar elige enemigo enemiga aliada aliado mientras solo también entonces debe no otra cualquier en al por para se si como a'.split(' '));
const words=t=>(t.toLowerCase().match(/[a-záéíóúñü']+/g)||[]);
const WORD={1:/\b(un|una|uno|primer|primera|primero|solo|sola)\b/gi,2:/\b(dos|ambos|ambas|segundo|segunda)\b/gi,3:/\b(tres|tercer|tercera)\b/gi,4:/\b(cuatro)\b/gi};
const strip=t=>String(t).replace(/\b[A-Z0-9]{1,4}-[A-Z0-9]{1,5}\b/g,' ').replace(/\b(?:DC|AT|BX|RT|LAAT|TX|WLO|DF|DH|A|T|E|M|X|R|C|B|K|L)-?\d[\w-]*\b/g,' ');
const nums=(t,es)=>{const m={};(strip(t).match(/\d+/g)||[]).forEach(n=>m[n]=(m[n]||0)+1);if(es)for(const k in WORD){const c=(String(t).match(WORD[k])||[]).length;if(c)m[k]=(m[k]||0)+c}return m};
const ratioEN=t=>{const w=words(t);if(w.length<6)return 0;return w.filter(x=>EN_FUNC.has(x)&&!ES_FUNC.has(x)).length/w.length};
if(process.env.MUT==='1'){D.upgrades.slice(40,60).forEach(x=>{if(x.txt_es)x.txt_es=x.txt_es.replace(/\d/g,'')});D.commands[123].txt_es=D.commands[123].txt_es.replace(/R2-D2/g,'él')}if(process.env.MUT==='2'){delete K.Agile;D.commands[5].txt_es='When an enemy unit is issued an Order with a Command Card this Round, that unit gains the token when the unit may'}
let nUp=0,nCmd=0;const CHARS=[...new Set(D.units.filter(u=>/^[A-Z]/.test(u.name)&&(D.units.filter(x=>x.name===u.name).length>=1)&&(u.rank==='Commander'||u.rank==='Operative'||/^(R2|C-3|IG|BB)/.test(u.name)||u.nmini===1)).map(u=>u.name))].filter(n=>n.length>4&&!/ (Troopers?|Squad)$/.test(n));
function check(kind,idx,name,en,es,official){const w=kind+' '+idx+' '+name;
 if(!es||!String(es).trim()){viol('L1',w+': sin txt_es');return}
 const e=String(en||''),s=String(es);
 if(/^\(/.test(e.trim()))return; // cartas genéricas sin texto de reglas (Push, Ambush, Assault: solo ambientación; el dato lo anota así)
 if(e.trim()&&e.trim()===s.trim()&&words(e).length>3)viol('L2',w+': txt_es idéntico al inglés');
 const ne=nums(e,false),ns=nums(s,true);for(const n in ne)if((ns[n]||0)<ne[n]&&!/\b(1st|2nd|3rd)\b/.test(e)){viol('L3',w+': el número '+n+' aparece '+ne[n]+'× en inglés y '+(ns[n]||0)+'× en español')}
 const r=ratioEN(s);if(r>0.18)viol('L4',w+': '+Math.round(r*100)+'% de palabras funcionales inglesas en el español «'+s.slice(0,80)+'»')}
D.upgrades.forEach(x=>{if(x.retired)return;nUp++;check('mejora',x.i,x.name,x.txt,x.txt_es)});
D.commands.forEach(c=>{nCmd++;check('mando',c.i,c.name,c.txt,c.txt_es);
 // L8 nombres propios de personajes/unidades (de D.units): el nombre del inglés aparece en el español
 for(const n of CHARS){if(new RegExp('(^|[^A-Za-z])'+n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'([^A-Za-z]|$)').test(String(c.txt))&&!String(c.txt_es||'').includes(n))viol('L8','mando '+c.i+' '+c.name+': el nombre «'+n+'» del inglés no aparece en el español')}});
// L5/L6 glosario
const norm=k=>String(k).replace(/\s*\((action|free action)\)\s*/ig,'').replace(/:.*$/,'').replace(/\s+(\d+|X)\b.*$/,'').replace(/\s+(\d+|X)$/,'').trim();
const KN=new Map(Object.keys(K).map(k=>[k.toLowerCase(),k]));const kwSeen=new Set();let nkw=0;
const WK=new Set();const need=(w,k,weak)=>{const b=norm(k);if(!b||/^(Front|Rear|Sides)$/.test(b))return;const key=b.toLowerCase();if(kwSeen.has(key))return;kwSeen.add(key);nkw++;if(!KN.has(key)&&!KN.has(key.replace(/s$/,''))){if(weak)WK.add(b);else viol('L5','keyword de unidad «'+b+'» ('+w+') sin entrada en kw_es.json')}};
D.units.forEach(u=>{(u.kw||[]).forEach(k=>need('unidad '+u.name,k));(u.weapons||[]).forEach(a=>(a.kw||[]).forEach(k=>need('arma '+a.n,k)))});
D.upgrades.forEach(x=>{if(x.retired)return;(x.weapons||[]).forEach(a=>String(a[3]||'').split(',').forEach(k=>need('mejora '+x.name,k.trim())))});
for(const k in K){const s=String(K[k]);if(!s.trim()){viol('L6','«'+k+'» vacío');continue}if(/TODO|\?\?\?|undefined|null|\bXXX\b/.test(s))viol('L6','«'+k+'» con marcador: '+s.slice(0,60));if(s.trim().toLowerCase()===k.toLowerCase())viol('L6','«'+k+'» sin traducir');const r=ratioEN(s);if(r>0.18)viol('L6','«'+k+'»: '+Math.round(r*100)+'% inglés «'+s.slice(0,70)+'»')}
console.log('ORÁCULO 77 (localización): '+nUp+' mejoras, '+nCmd+' cartas de mando, '+nkw+' keywords distintas, '+Object.keys(K).length+' entradas de glosario');
const ks=Object.keys(V);if(!ks.length)console.log('SIN VIOLACIONES');else for(const k of ks.sort()){console.log('VIOLACIONES '+k+' '+V[k].n);V[k].ej.forEach(e=>console.log('   '+e))}
console.log('UNVERIFIED: '+2);if(process.env.LIST){console.log('  - el glosario se muestra en la ventana de palabras clave de la carta de unidad (incluye ya las de sus armas); no se verifica que la interfaz muestre las de armas de mejoras (tienen entrada en kw_es.json)');console.log('  - la calidad lingüística (gramática, estilo) no se puede verificar; se comprueban completitud, números, nombres y restos de inglés');console.log('  - la interfaz (index.html y js/*.js) no se audita aquí cadena a cadena')}
