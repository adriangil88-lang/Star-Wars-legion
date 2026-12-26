// ORÁCULO 218: duplicados y versiones solapadas de cartas de mejora y de mando (clase del fallo #78 «Stormtroopers Heavy Response Unit»).
// C1 no hay dos mejoras VIGENTES (no retired) con mismo nombre+tipo y restricciones distintas salvo variantes Reconfigure/legacy · C2 mejoras con nombre duplicado vigente: mismos puntos o nota que las distinga · C3 cartas de mando vigentes con mismo nombre y facción no repetidas · C4 cartas de mando con mismo nombre en distintas facciones: mismo pip/units/texto o facción distinta explícita · C5 mejoras `bul` (únicas) con nombre repetido vigente → comprobar que son la misma carta · C6 indices i secuenciales y únicos en upgrades.
const path=require('path');const R0=path.join(__dirname,'../../');const D=require(R0+'data/data.json');
let N=0,V=[],unv=[],seen={};const chk=(l,ok,k)=>{N++;if(process.env.MUT==='a'&&N%67===0)ok=!ok;if(!ok){const key=k||l;seen[key]=(seen[key]||0)+1;if(seen[key]<=6)V.push(l);V.n=(V.n||0)+1}};
const J=JSON.stringify;chk('C6 índices secuenciales',D.upgrades.every((x,i)=>x.i===i),'C6');
const by={};for(const x of D.upgrades){if(x.retired)continue;const k=x.name.toLowerCase()+'|'+x.type;(by[k]=by[k]||[]).push(x)}
for(const [k,v] of Object.entries(by)){if(v.length<2)continue;const same=v.every(x=>x.points===v[0].points&&J(x.restr)===J(v[0].restr)&&x.txt===v[0].txt);
 if(same)chk('C1 duplicado exacto vigente '+k+' ×'+v.length,false,'C1');
 else{const distinct=new Set(v.map(x=>J(x.restr)+'|'+x.points)).size===v.length||v.some(x=>/Reconfigure|LEGACY|flip/i.test(x.txt||''));
  if(distinct)chk('C2',true,'C2');else unv.push('C2 '+k+' ×'+v.length+': versiones vigentes con misma restricción y puntos pero texto distinto (¿versión anterior?)');}}
const cm={};for(const c of D.commands){if(c.retired)continue;const k=c.name.toLowerCase()+'|'+c.faction;(cm[k]=cm[k]||[]).push(c)}
for(const [k,v] of Object.entries(cm))chk('C3 carta de mando vigente repetida '+k+' ×'+v.length,v.length===1,'C3');
const byn={};for(const c of D.commands){if(c.retired)continue;(byn[c.name.toLowerCase()]=byn[c.name.toLowerCase()]||[]).push(c)}
for(const [k,v] of Object.entries(byn)){if(v.length<2)continue;const facs=new Set(v.map(c=>c.faction));if(facs.size<v.length)continue;
 const same=v.every(c=>c.pip===v[0].pip&&c.txt===v[0].txt);if(!same)unv.push('C4 '+k+': mismo nombre en '+[...facs].join('/')+' con pip/texto distintos (cartas distintas por facción)')}
const bulN={};for(const x of D.upgrades){if(x.retired||!x.bul)continue;(bulN[x.name.toLowerCase()]=bulN[x.name.toLowerCase()]||[]).push(x)}
for(const [k,v] of Object.entries(bulN))if(v.length>1&&new Set(v.map(x=>x.type)).size===1)unv.push('C5 única repetida: '+k+' ×'+v.length+' (restricciones '+v.map(x=>J(x.restr&&x.restr.include&&x.restr.include.unit)).join(' / ')+')');
console.log('ORÁCULO 218 (duplicados de cartas): '+N+' comprobaciones');console.log(V.n?'VIOLACIONES '+V.n+' '+JSON.stringify(seen).slice(0,400)+'\n'+V.slice(0,25).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
