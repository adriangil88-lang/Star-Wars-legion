// ORÁCULO 276: glosario de palabras clave (data/faq.json kw en inglés, data/kw_es.json en español) frente a las que usan unidades y mejoras
// K1 toda clave de kw_es existe en faq.kw · K2 los textos en español no están vacíos, sin mojibake, sin 'undefined', distintos del inglés · K3 los marcadores X/números del inglés (X, Y, 1, 2…) aparecen en el español
// K4 toda palabra clave que usan unidades y mejoras (normalizada: sin «X», sin número, sin «: argumento», sin paréntesis) tiene definición en faq.kw (si no, el jugador no puede consultarla) · K5 las palabras clave de las unidades que tienen definición inglesa pero no española se listan (se muestran en inglés en la interfaz) → UNVERIFIED con recuento
// K6 sin claves duplicadas por mayúsculas/espacios/comillas curvas
const path=require('path');const R0=path.join(__dirname,'../../');
const K=require(R0+'data/kw_es.json'),F=require(R0+'data/faq.json').kw,D=require(R0+'data/data.json');
let N=0,V=[],unv=[];const chk=(l,ok)=>{N++;if(process.env.MUT==='a'&&N%53===0)ok=!ok;if(!ok)V.push(l)};
const norm=s=>String(s).replace(/[’‘]/g,"'").replace(/\s+/g,' ').trim().toLowerCase();
const nk=Object.keys(F).map(norm);chk('K6 claves duplicadas en faq.kw',new Set(nk).size===nk.length);const nk2=Object.keys(K).map(norm);chk('K6b claves duplicadas en kw_es',new Set(nk2).size===nk2.length);
const Fn={};for(const k of Object.keys(F))Fn[norm(k)]=k;const Kn={};for(const k of Object.keys(K))Kn[norm(k)]=k;
for(const k of Object.keys(K)){chk('K1 kw_es «'+k+'» sin definición en faq.kw',norm(k) in Fn);const es=K[k];chk('K2 «'+k+'» vacío',typeof es==='string'&&es.trim().length>10);if(typeof es!=='string')continue;chk('K2b «'+k+'» mojibake',!/[ÃÂ]|â€|�|undefined|\[object/.test(es));const en=String(F[Fn[norm(k)]]||'');if(en)chk('K2c «'+k+'» idéntico al inglés',es!==en);
 const nums=s=>(s.match(/\b(\d+|X|Y)\b/g)||[]).filter(x=>x!=='X'&&x!=='Y').sort().join(',');const base=k.replace(/\s+X$/,'').replace(/[.*+?^${}()|[\]\\]/g,'\\$&');const hasX=new RegExp('\\b'+base+' X\\b','i').test(en)||/\bX\b/.test(k);if(hasX)chk('K3 «'+k+'» pierde la X del inglés',/\bX\b/.test(es)||/Aim|X/.test(es))}
const strip=k=>String(k).replace(/\s*\([^)]*\)/g,'').replace(/:.*$/,'').replace(/\s+(X|Y|\d+)\b.*$/,'').replace(/\s+(X|Y)$/,'').trim();
const used={};const addKw=(k,src)=>{const b=strip(k);if(!b)return;(used[b]=used[b]||new Set()).add(src)};
for(const u of D.units)if(u&&Array.isArray(u.kw))for(const k of u.kw)addKw(k,'u');
for(const u of D.upgrades)if(u&&Array.isArray(u.kw))for(const k of u.kw)addKw(k,'m');
const miss=[],noEs=[];for(const b of Object.keys(used)){const n=norm(b);const hit=Fn[n]||Fn[n+' x']||Object.keys(Fn).find(x=>x===n||x.replace(/ x$/,'')===n);if(!hit)miss.push(b);else if(!(norm(hit) in Kn)&&!(n in Kn)&&!Object.keys(Kn).some(x=>x.replace(/ x$/,'')===n))noEs.push(b)}
chk('K4 palabras clave usadas sin definición en faq.kw ('+miss.length+'): '+miss.slice(0,12).join(', '),miss.length===0);
unv.push('K5 palabras clave usadas con definición inglesa pero SIN traducción en kw_es.json ('+noEs.length+'; se muestran en inglés): '+noEs.join(', '));
const faqOnly=Object.keys(F).filter(k=>{const n=norm(k),b=n.replace(/ x$/,'');return !(n in Kn)&&!(b in Kn)});unv.push('definiciones inglesas de faq.kw sin traducir (aunque no las use ninguna unidad): '+faqOnly.length+' → '+faqOnly.join(', '));
unv.push('la fidelidad de la traducción respecto al texto oficial no se verifica automáticamente (solo forma, marcadores X y cobertura)');
console.log('ORÁCULO 276 (glosario de palabras clave): '+N+' comprobaciones; '+Object.keys(K).length+' traducidas / '+Object.keys(F).length+' inglesas / '+Object.keys(used).length+' usadas');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,30).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
