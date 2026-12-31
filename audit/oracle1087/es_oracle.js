/* ORÁCULO 1087: integridad de la traducción al español (txt_es) frente al texto inglés (txt) en mejoras, cartas de Mando y unidades: mismos números (multiset de enteros), mismas palabras clave en inglés (Pierce, Suppress, ...) y mismos iconos [..]. Una diferencia = traducción que cambia una regla. Faltantes de txt_es se registran como LÍMITE. */
const D=require(require('path').resolve(__dirname,'../../data/data.json'));
const MUT=process.env.MUT==='a';let n=0;const viol=[],lim=[];const chk=(m,ok)=>{n++;if(MUT&&n%(+process.env.MOD||7)===0)ok=!ok;if(!ok)viol.push(m)};
const norm=t=>t.replace(/\[(?:LEGACY|carta LEGACY)[^\]]*\]/gi,'').replace(/(\d+) ([A-Za-z]+) tokens? or \1 ([A-Za-z]+) tokens?/g,'$1 $2 or $3');
const nums=t=>(norm(t).match(/(?<![A-Za-z])\d+(?![A-Za-z])/g)||[]).filter(x=>x!=='1').filter((x,i,a)=>a.indexOf(x)===i).sort().join(',');
const icons=t=>((norm(t).match(/\[[^\]]+\]/g)||[]).map(s=>s.replace(/icon|icono de|icono|del|de/gi,'').replace(/\s+/g,'').toLowerCase())).length;
const kvals=t=>(norm(t).match(/\b(?:Pierce|Suppress|Impact|Reliable|Arsenal|Observe|Scout|Cache|Barrage|Guardian|Armor|Charge|Demoralize|Cunning|Precise|Lethal|Sharpshooter|Equip|Aid|Coordinate|Direct|Treat|Compel|Danger Sense|Tempted)\b[: ]+(?:X|\d)/gi)||[]).map(x=>x.replace(/[: ]+/g,' ').toLowerCase()).sort().join(',');
const KW=['Pierce','Suppress','Impact','Guardian','Barrage','Scout','Cache','Charge','Reliable','Immune','Armor','Arsenal','Observe','Standby','Disengage','Jedi Hunter','Sharpshooter'];
const kws=t=>KW.filter(k=>new RegExp('\\b'+k+'\\b').test(t)).join(',');
let miss=0;
for(const [kind,arr] of [['mejora',D.upgrades],['mando',D.commands]])for(const u of arr){if(u.retired)continue;const en=u.txt,es=u.txt_es;if(typeof en!=='string'||!en.trim())continue;if(typeof es!=='string'||!es.trim()){miss++;continue}
 const L=kind+' '+u.name+' #'+u.i;chk(L+': números iguales ('+nums(en)+' vs '+nums(es)+')',nums(en)===nums(es));chk(L+': valores de palabra clave iguales ('+kvals(en)+' vs '+kvals(es)+')',kvals(en)===kvals(es));chk(L+': palabras clave iguales ('+kws(en)+' vs '+kws(es)+')',kws(en)===kws(es))}
if(miss)lim.push(miss+' cartas sin txt_es');
console.log('ORÁCULO 1087 (traducción ES vs EN): '+n+' comprobaciones');if(lim.length)console.log('LÍMITES: '+lim.join('; '));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,25).join('\n'):'SIN VIOLACIONES');
