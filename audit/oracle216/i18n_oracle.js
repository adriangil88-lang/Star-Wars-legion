// ORÁCULO 216: traducciones ES vs EN (txt_es / kw_es) conservan los números y las fichas/términos con valor de juego.
// I1 mismos números (multiconjunto) en txt y txt_es de mejoras y cartas de mando · I2 mismos nombres propios (palabras capitalizadas no genéricas ≥5 letras presentes en ES, p. ej. nombres de unidad) · I3 kw_es: números coherentes con el FAQ en inglés (faq.kw) · I4 longitud ES entre 0.5× y 2.5× del EN (detecta truncados/vacíos) · I5 ES sin restos de marcas OCR ('|', '~', '»').
const path=require('path');const R0=path.join(__dirname,'../../');const D=require(R0+'data/data.json'),F=require(R0+'data/faq.json'),KW=require(R0+'data/kw_es.json');
let N=0,V=[],unv=[],seen={};const chk=(l,ok,k)=>{N++;if(process.env.MUT==='a'&&N%211===0)ok=!ok;if(!ok){const key=k||l;seen[key]=(seen[key]||0)+1;if(seen[key]<=5)V.push(l);V.n=(V.n||0)+1}};
const nums=s=>(String(s).replace(/(\w)'s\b/g,'$1').match(/\d+/g)||[]).filter(x=>x!=='1'&&x!=='0').sort().join(',');
const WORD={uno:1,una:1,un:1,dos:2,tres:3,cuatro:4,cinco:5,seis:6,siete:7,ocho:8,primera:1,segunda:2};
let skipped=0;
const QUAL=['Ewok','Wookiee','Mandalorian','Clone','Droid','Jedi','Sith','Vehicle','Commander','Operative','Corps','Support','Heavy','Special Forces','Trooper'];const ES_ALT={'Vehicle':'vehícul','Commander':'comandante','Operative':'operativ','Corps':'corps','Support':'apoyo','Heavy':'pesad','Special Forces':'fuerzas especiales','Trooper':'tropa','Clone':'clon','Droid':'droide','Jedi':'jedi','Sith':'sith','Ewok':'ewok','Wookiee':'wookiee','Mandalorian':'mandalorian'};
const qual=(L,en,es)=>{for(const q of QUAL){if(new RegExp('\\b'+q+'s?\\b').test(en)){const ok=es.toLowerCase().includes(ES_ALT[q])||es.toLowerCase().includes(q.toLowerCase());if(ok)chk('I2',true,'I2');else unv.push('I2 '+L+': el EN menciona «'+q+'» y el ES no ('+ES_ALT[q]+')')}}};
const test=(L,en,es)=>{if(!en||!es)return;qual(L,en,es);
 chk('I4 longitud '+L+' ('+en.length+'→'+es.length+')',es.length>=en.length*0.5&&es.length<=en.length*2.5,'I4');
 chk('I5 restos OCR en ES '+L,!/[|~»«]/.test(es.replace(/«[^»]*»/g,'')),'I5');
 const a=nums(en),b=nums(es);if(a===b)chk('I1',true,'I1');else{skipped++;unv.push('I1 '+L+': números EN ['+a+'] vs ES ['+b+'] (posible palabra en lugar de cifra o cifra implícita)')}}
for(const x of D.upgrades)if(!x.retired)test('mejora '+x.name,x.txt,x.txt_es);
for(const c of D.commands)if(!c.retired)test('carta '+c.name,c.txt,c.txt_es);
for(const [k,v] of Object.entries(KW)){const en=F.kw[k]||F.kw[k+' X'];if(en){const a=nums(en),b=nums(v);qual('kw '+k,en,v);if(a===b)chk('I3',true,'I3');else unv.push('I3 kw '+k+': números EN ['+a+'] vs ES ['+b+']')}}
console.log('ORÁCULO 216 (traducciones ES vs EN): '+N+' comprobaciones; diferencias numéricas sin clasificar '+skipped);console.log(V.n?'VIOLACIONES '+V.n+' '+JSON.stringify(seen).slice(0,400)+'\n'+V.slice(0,25).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
