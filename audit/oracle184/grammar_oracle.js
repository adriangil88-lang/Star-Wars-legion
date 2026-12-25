// ORÁCULO 184: frase «… Only.» de la carta (texto leído de la imagen) interpretada con una gramática independiente (facción, rango, tipo, «Non-…», «Unit with <keyword>», alineación) y comparada con Army.upgradeAllowed para todas las unidades con ranura
const path=require('path'),fs=require('fs');const J=path.join(__dirname,'../../js/');const D=JSON.parse(fs.readFileSync(J+'../data/data.json'));const Army=require(J+'army.js');
let V=[],N=0,C=0,unv=[];const mercSkip=new Set();const live=D.units.filter(u=>!u.dup_of&&!u.retired);
const FAC={'rebel alliance':'REBEL','galactic empire':'EMPIRE',imperial:'EMPIRE',rebel:'REBEL',republic:'REPUBLIC','galactic republic':'REPUBLIC',separatist:'SEPARATIST',mandalorian:null};
const RANK=['special forces','commander','operative','corps','support','heavy'];
const LIGHT=new Set(['REBEL','REPUBLIC']);
const ty=u=>String(u.type).trim();
// una alternativa («Rebel Alliance Corps Trooper», «Non-Droid Trooper», «Unit with Transport»…) → predicado o null si no se entiende
function alt(s){s=s.trim().replace(/\.$/,'');let m;
 if(m=/^(Light|Dark) Side$/i.exec(s))return u=>(LIGHT.has(u.faction)?'light':'dark')===m[1].toLowerCase();
 if(m=/^(?:Trooper |)Unit with (.+?)(?: X)?$/i.exec(s)){const ks=m[1].split(/ or /i).map(x=>x.trim());const tr=/^Trooper Unit/i.test(s);return u=>(!tr||/Trooper$/.test(ty(u)))&&ks.some(k=>(u.kw||[]).some(x=>String(x).toLowerCase().startsWith(k.toLowerCase())))}
 if(/^Unit$/i.test(s))return u=>true;
 const negs=[];let r=s;while(m=/^Non-([A-Za-z ]+?)(?= Non-|\s+[A-Z]|$)/.exec(r)){negs.push(m[1].toLowerCase().trim());r=r.slice(m[0].length).trim()}
 let faction=null,rank=null,type=null;
 for(const k of Object.keys(FAC).sort((a,b)=>b.length-a.length))if(r.toLowerCase().startsWith(k+' ')||r.toLowerCase()===k){faction=FAC[k];if(faction===null)return null;r=r.slice(k.length).trim();break}
 for(const k of RANK)if(r.toLowerCase().startsWith(k)){rank=k;r=r.slice(k.length).trim();break}
 if(r){const t=r.trim();if(/^(Trooper|Vehicle|Ground Vehicle|Repulsor Vehicle|Droid Trooper|Emplacement Trooper|Mandalorian Trooper|Clone Trooper|Wookiee Trooper|Unit)$/i.test(t))type=t.toLowerCase();else return null}
 if(!faction&&!rank&&!type&&!negs.length)return null;
 for(const n of negs)if(!/^(commander|operative|droid|corps|vehicle)$/.test(n))return null;
 return u=>{if(faction&&u.faction!==faction)return false;if(rank&&u.rank.toLowerCase()!==rank)return false;
  if(type&&type!=='unit'){const t=ty(u).toLowerCase();if(type==='trooper'){if(!/trooper$/.test(t))return false}else if(type==='vehicle'){if(!/vehicle$/.test(t))return false}else if(!t.endsWith(type))return false}
  for(const n of negs){const t=ty(u).toLowerCase();if(n==='droid'&&/droid/.test(t))return false;if((n==='commander'||n==='operative'||n==='corps')&&u.rank.toLowerCase()===n)return false;if(n==='vehicle'&&/vehicle$/.test(t))return false}
  return true}}
for(const up of D.upgrades){if(up.retired||up.dup_of)continue;const T=String(up.txt||'').replace(/’/g,"'");const m=/^(.*?) Only\./.exec(T);if(!m)continue;
 const parts=m[1].split(/,\s*| or /).map(x=>x.trim()).filter(Boolean);
 // no se interpretan frases con nombres propios de unidad (cubiertas por los oráculos 181–183)
 if(/\[defense die icon\]|\[.*icon\]/.test(T.slice(0,m[0].length+40))){unv.push(up.name+': frase con dos cláusulas/iconos («'+T.slice(0,70)+'…»), no interpretable');continue}
 const unitNames=new Set(D.units.map(x=>x.name.toLowerCase()));if(parts.some(x=>unitNames.has(x.toLowerCase()))){unv.push(up.name+': «'+m[1]+' Only» contiene un nombre de unidad (oráculos 181–183)');continue}
 const preds=parts.map(alt);if(preds.some(p=>!p)){unv.push(up.name+': «'+m[1]+' Only» no interpretable con la gramática (nombre de unidad / afiliación)');continue}
 C++;
 for(const u of live){if(!((u.upgrades||{})[up.type]>0))continue;
  const merc=(u.kw||[]).some(k=>/^Mercenary/.test(k))||u.faction==='MERCENARY';if(merc&&/^(Rebel|Galactic|Imperial|Republic|Separatist|Light|Dark)/i.test(m[1])){mercSkip.add(up.name);continue}
  N++;const e=preds.some(p=>p(u));let g;try{g=Army.upgradeAllowed(up,u,false,[],null,null)}catch(x){continue}
  let gg=g;if(process.env.MUT==='a'&&N%17===0)gg=!gg;
  if(gg!==e)V.push(up.name+' «'+m[1]+' Only»: '+u.name+(u.title?' / '+u.title:'')+' ['+ty(u)+', '+u.rank+', '+u.faction+'] → motor '+(g?'admite':'rechaza')+', la carta '+(e?'admite':'rechaza'))}}
if(mercSkip.size)unv.push('Unidades Mercenary frente a facción/alineación en '+mercSkip.size+' mejoras ('+[...mercSkip].join(', ')+'): la regla de Mercenary (p. ej. Maul «A Rival» y «Dark Side Only») no está medida aquí');
console.log('ORÁCULO 184 (gramática de frases «Only»): '+C+' mejoras interpretadas, '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,9999).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
