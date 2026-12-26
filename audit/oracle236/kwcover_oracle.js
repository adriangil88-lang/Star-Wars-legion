// ORÁCULO 236: cobertura de palabras clave. K1 cada palabra clave base usada por unidades/mejoras vigentes tiene definición en faq.kw (nombre normalizado: sin X, sin ": complemento", sin dígitos) · K2 kw_es sin claves huérfanas (todas existen en faq.kw) · K3 cada texto kw_es conserva los números/viñetas mínimos del original en inglés (mismos dígitos) · K4 kw_es no vacío ni con restos "undefined"/"[object" · K5 faq.kw no tiene definiciones vacías. Sin traducción = UNVERIFIED (la app muestra el inglés).
const fs=require('fs');const R=__dirname+'/../../data/';
const D=JSON.parse(fs.readFileSync(R+'data.json')),F=JSON.parse(fs.readFileSync(R+'faq.json')),E=JSON.parse(fs.readFileSync(R+'kw_es.json'));
let N=0,V=[],unv=[];const chk=(l,ok)=>{N++;if(process.env.MUT==='a'&&N%53===0)ok=!ok;if(!ok)V.push(l)};
const norm=s=>String(s).replace(/:.*$/,'').replace(/\s*\(.*?\)\s*/g,' ').replace(/\s*(X|\d+)\s*$/i,'').trim();
const FK=F.kw,fkl={};Object.keys(FK).forEach(k=>fkl[norm(k).toLowerCase()]=1);
const used={};for(const sec of ['units','upgrades']){for(const u of D[sec]||[]){if(u.old||u.dup_of)continue;for(const k of (Array.isArray(u.kw)?u.kw:[]).concat([].concat(...(u.weapons||[]).map(w=>w.kw||[]))))used[norm(typeof k==='string'?k:(k.n||k.name||''))]=sec+':'+(u.name||u.n)}}
let miss=[];for(const k of Object.keys(used)){if(!k)continue;const ok=!!fkl[k.toLowerCase()];chk('K1 kw "'+k+'" ('+used[k]+') sin definición en faq.kw',ok);if(!ok)miss.push(k)}
for(const k of Object.keys(E)){chk('K2 kw_es huérfana: '+k,k in FK);chk('K4 kw_es "'+k+'" vacío/roto',typeof E[k]==='string'&&E[k].length>10&&!/undefined|\[object|NaN/.test(E[k]))}
const EX=new Set(['Detachment','Entourage','Inconspicuous','Spur','Pierce','Spray']);// revisados a mano: el ES omite solo el ejemplo del texto o la cifra 0 (“incluido 0”)
const ds=s=>new Set((s.match(/\d+/g)||[]).filter(x=>x!=='1'));let nd=0;
for(const k of Object.keys(E)){if(!(k in FK))continue;const a=ds(FK[k]),b=ds(E[k]);const same=a.size===b.size&&[...a].every(x=>b.has(x));if(!same&&!EX.has(k)){nd++;chk('K3 '+k+': cifras (distintas de 1) del ES difieren del inglés '+[...a]+' vs '+[...b],false)}else chk('K3 '+k,true)}
unv.push('K3 las cifras 1 se ignoran (un/una en ES); 6 claves con ejemplo omitido revisadas a mano; no se verifica el significado del resto de la traducción');
for(const k of Object.keys(FK))chk('K5 faq.kw "'+k+'" vacío',typeof FK[k]==='string'&&FK[k].length>10);
const noes=Object.keys(FK).filter(k=>!(k in E));unv.push('K6 '+noes.length+' definiciones de faq.kw sin traducción en kw_es (se muestran en inglés): '+noes.slice(0,12).join(', ')+'…');
if(miss.length)unv.push('K1 sin definición: '+miss.join(', '));
console.log('ORÁCULO 236 (cobertura de palabras clave): '+N+' comprobaciones, '+Object.keys(used).length+' palabras clave usadas');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,25).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x.slice(0,400)));
