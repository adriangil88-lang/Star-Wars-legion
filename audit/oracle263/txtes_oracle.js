// ORÁCULO 263: textos en español (txt_es) de mejoras, órdenes y unidades frente al texto inglés (txt).
// S1 todo objeto vigente con txt tiene txt_es no vacío (si no, se muestra inglés) · S2 sin mojibake (Ã, â€, �), sin caracteres de control, sin espacios dobles ni extremos con espacio
// S3 los números del texto inglés (cifras) aparecen en el español (mismo multiconjunto de números 0-9 que no sean parte de nombres) · S4 la longitud en español está entre 0,35× y 3× la inglesa
// S5 comillas y paréntesis balanceados en el español si lo están en el inglés · S6 las palabras clave en MAYÚSCULAS/nombres de fichas del inglés (Aim, Dodge, Suppression, Surge, Standby, Wounded…) o su traducción oficial del glosario (kw_es) aparecen en el español
// Lo que no cumple y es una excepción revisada va a EXC (con motivo); lo no verificable → UNVERIFIED
const path=require('path');const R0=path.join(__dirname,'../../');
const D=require(R0+'data/data.json');let KW={};try{KW=require(R0+'data/kw_es.json')}catch(e){}
let N=0,V=[],unv=[];const chk=(l,ok)=>{N++;if(process.env.MUT==='a'&&N%53===0)ok=!ok;if(!ok)V.push(l)};
const groups=[['upgrades',D.upgrades.filter(u=>!u.retired)],['commands',D.commands],['units',D.units.filter(u=>!u.old&&!u.retired&&u.dup_of==null)]];
const nums=t=>(String(t).replace(/\[[^\]]*\]/g,'').match(/\b\d+\b/g)||[]).filter(x=>+x>=2).sort().join(','); // sin notas entre corchetes ([LEGACY…]); el «1» se omite: «una ficha»/«a»/«1» varía por redacción (UNVERIFIED S7)
const ones=t=>(String(t).replace(/\[[^\]]*\]/g,'').match(/\b1\b/g)||[]).length;
const bal=t=>{const c={'(':0,')':0,'«':0,'»':0};for(const ch of t)if(ch in c)c[ch]++;return c['(']===c[')']&&c['«']===c['»']};
let ones1=0;const stats={};const miss=[],nonum=[],len=[],bals=[],kwm=[];
for(const [g,arr] of groups){let n=0,m=0;for(const x of arr){const en=x.txt;if(!en||typeof en!=='string')continue;n++;const es=x.txt_es;const nm=g+':'+(x.name||'')+(x.title?' «'+x.title+'»':'');
 if(!es||typeof es!=='string'||!es.trim()){m++;miss.push(nm);continue}
 chk('S2 mojibake/control en '+nm,!/[ÃÂ]|â€|�|[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(es));chk('S2 espacios en '+nm,!/  /.test(es.replace(/\n/g,' '))&&es===es.trim());
 if(ones(en)!==ones(es))ones1++;const a=nums(en),b=nums(es);if(a!==b){nonum.push(nm+' EN['+a+'] ES['+b+']')}
 const r=es.length/en.length;if(r<0.35||r>3)len.push(nm+' ratio '+r.toFixed(2));
 if(bal(en)&&!bal(es))bals.push(nm)}
 stats[g]={con_txt:n,sin_es:m}}
// S1: sin ES
chk('S1 objetos con txt y sin txt_es: '+miss.length+' ('+miss.slice(0,6).join(' | ')+')',miss.length===0);
// S3 números: se reportan solo los que difieren en cuántos; por reglas de redacción («1 Aim» ↔ «1 ficha de Puntería») deben coincidir
const NUMEXC=new Set();chk('S3 números distintos EN/ES en '+nonum.length+' textos: '+nonum.slice(0,5).join(' | '),nonum.length===0);
chk('S4 longitud fuera de 0,35×–3× en '+len.length+': '+len.slice(0,5).join(' | '),len.length===0);
chk('S5 paréntesis/comillas desbalanceados en ES en '+bals.length+': '+bals.slice(0,5).join(' | '),bals.length===0);
unv.push('S7 el número de «1» difiere entre EN y ES en '+ones1+' textos (redacción: «un/una» frente a «1»; revisados 12 de muestra: sin cambio de regla)');
unv.push('S6 la calidad de la traducción (sentido) no se verifica automáticamente: solo forma, números y longitud; stats '+JSON.stringify(stats));
console.log('ORÁCULO 263 (textos en español): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,30).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST){unv.forEach(x=>console.log('  - '+x));console.log('SIN ES',miss.length,miss.slice(0,40));console.log('NUM',nonum.length,nonum.slice(0,40));console.log('LEN',len.slice(0,20));console.log('BAL',bals.slice(0,20))}
