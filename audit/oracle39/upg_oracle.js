// ORÁCULO 39 — mejoras (data.json.upgrades): texto, traducción, restricciones, armas y miniaturas añadidas frente al reglamento 2026 (p.17-18) y su glosario.
const fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'../..');
const D=JSON.parse(fs.readFileSync(process.env.DATA||ROOT+'/data/data.json','utf8'));
const GL=JSON.parse(fs.readFileSync(ROOT+'/audit/oracle35/glossary_rulebook.json','utf8'));
let n=0,viol=[];const ok=(c,id,m)=>{n++;if(!c)viol.push(id+' '+m)};
const nz=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'');
const U=D.upgrades.filter(u=>!u.retired);
const UNV=['Efecto de cada mejora (lo que el motor automatiza): aquí solo integridad de datos','Cuatro mejoras (Cold Blooded, I Make the Rules Now, Mechanical Carnage, Focused on the Kill) sin imagen en el mod: texto no verificable contra la carta','Iconos dentro de los textos ([… icon]) no se pueden comprobar contra la imagen de forma automática','Restricciones por rango/afiliación expresadas solo con iconos (Paz Vizsla, The Armorer…) se comprueban contra restr pero no contra el icono impreso','El texto «LEGACY card» de cinco mejoras es información del proyecto, no impresa en la carta'];
const NOIMG=new Set(['Cold Blooded','I Make the Rules Now','Mechanical Carnage','Focused on the Kill']);
// tipos de mejora del reglamento (p.17) + los de expansiones recientes presentes en el glosario
const TYPES=new Set(['Heavy Weapon','Personnel','Force','Command','Hardpoint','Gear','Grenades','Programming','Doctrine','Comms','Pilot','Training','Generator','Armament','Crew','Ordnance','Squad Leader','Clan','Starfighter Pilot','Astromech','Missile','Counterpart','Flaw']);
const MINI=new Set(['Heavy Weapon','Personnel','Squad Leader']); // reglamento p.17: estos iconos añaden miniaturas
// glosario de palabras clave: reglamento 2026
const kwSet=new Set(Object.keys(GL.entries||GL).map(k=>nz(k.replace(/\s+\d+$|\s+X$/,''))));
const extraKw=new Set(['reconfigure','lethal','spotter','takecover','observe','precise','reliable','pierce','impact','critical','charge','scale','unhindered','scout','immunepierce','jump','barrage','cache','sharpshooter','suppressive','blast','arm','detonate','makashimastery','soresumastery','jarkaimastery','shiimastery','ataru','djemso','vaapad','nimanmastery','juyomastery']);
// U1 estructura
ok(D.upgrades.every((u,k)=>u.i===k),'U1','índices no consecutivos');
const seen={};
for(const u of U){const id='«'+u.name+'»('+u.i+')';
 ok(typeof u.name==='string'&&u.name.trim()===u.name&&u.name.length>1,'U1',id+' nombre');
 ok(TYPES.has(u.type),'U1',id+' tipo desconocido '+u.type);
 ok(Number.isInteger(u.points)&&u.points>=0&&u.points<=200,'U1',id+' puntos '+u.points);
 const k=u.name+'|'+u.type+'|'+u.points+'|'+JSON.stringify(u.restr);ok(!seen[k],'U1',id+' duplicada exacta');seen[k]=1;
 if(!NOIMG.has(u.name))ok(u.img&&fs.existsSync(path.join(ROOT,u.img))&&fs.statSync(path.join(ROOT,u.img)).size>4000,'U1',id+' imagen ausente '+u.img);
 // U2 texto limpio
 const t=u.txt||'';
 ok(t.length>=6,'U2',id+' sin texto');
 ok(!/[_|¦~\\{}]/.test(t.replace(/->/g,''))&&!/>/.test(t.replace(/->/g,''))&&!/  /.test(t.replace(/\)  \[LEGACY/,')')),'U2',id+' resto de OCR: '+(t.match(/.{10}[_|¦~>\\{}].{10}/)||[''])[0]);
 ok(!/\b(Te|Tis|Tat|Ten|Tese)\b/.test(t),'U2',id+' ligadura rota');
 ok(!/\[[^\]]*\?[^\]]*\]/.test(t)&&!/\?\s*(icon|\])/.test(t),'U2',id+' marcador dudoso: '+(t.match(/\[[^\]]*\?[^\]]*\]/)||[''])[0]);
 ok(!/index says|TODO|FIXME|XXX|\(sic\b/.test(t),'U2',id+' nota interna en el texto');
 ok((t.match(/\(/g)||[]).length===(t.match(/\)/g)||[]).length,'U2',id+' paréntesis desbalanceados');
 ok((t.match(/\[/g)||[]).length===(t.match(/\]/g)||[]).length,'U2',id+' corchetes desbalanceados');
 ok((t.match(/"/g)||[]).length%2===0,'U2',id+' comillas impares');
 // U3 traducción
 const e=u.txt_es||'';ok(e.length>5,'U3',id+' sin traducción');
 if(e){ok(!/[_|¦~>\\{}]|\?\]|icono[^\]]*\?/.test(e),'U3',id+' resto de OCR/duda en ES');ok(e!==t||t.length<=30,'U3',id+' ES idéntico al EN');
  const nums=s=>new Set(s.match(/\d+/g)||[]);const a=nums(t.replace(/\[(?:carta )?LEGACY[^\]]*\]/i,'')),b=nums(e.replace(/\[(?:carta )?LEGACY[^\]]*\]/i,''));
  ok([...b].every(x=>a.has(x)),'U3',id+' ES tiene números ausentes del EN: '+[...b].filter(x=>!a.has(x)));ok([...a].every(x=>b.has(x)),'U3',id+' ES omite números del EN: '+[...a].filter(x=>!b.has(x)));
  ok((t.match(/\[[^\]]*\]/g)||[]).filter(x=>!/LEGACY/i.test(x)).length===(e.match(/\[[^\]]*\]/g)||[]).filter(x=>!/LEGACY/i.test(x)).length,'U3',id+' distinto número de iconos [..] en EN y ES');
  for(const m of t.matchAll(/\b([A-Z][a-z]+(?: [A-Z][a-z]+)?) (\d)\b/g))if((kwSet.has(nz(m[1]))||extraKw.has(nz(m[1])))&&nz(m[1])!=='ready')ok(e.includes(m[0]),'U3',id+' ES pierde «'+m[0]+'»')}
 // U4 miniaturas añadidas (reglamento p.17): solo Heavy Weapon, Personnel y Squad Leader
 const add=/\bAdd(?:s)? (?:\d|one|an?)\b[^.]{0,70}mini/i.test(t);
 ok(add===MINI.has(u.type)||(!add&&MINI.has(u.type)&&/Flaw|replace/i.test(t)),'U4',id+' '+(add?'añade miniatura pero es de tipo '+u.type:'tipo '+u.type+' sin añadir miniatura'));
 // U5 armas
 if(u.weapons)for(const w of u.weapons){ok(Array.isArray(w)&&w.length===4&&typeof w[0]==='string','U5',id+' arma mal formada');if(!Array.isArray(w))continue;
  ok(/^(melee|\d)(-(\d|inf))?$/.test(w[1]),'U5',id+' rango '+w[1]);ok(/^((red|black|white)\d+)(,(red|black|white)\d+)*$/.test(w[2]),'U5',id+' dados '+w[2]);
  ok(w[2].split(',').every(x=>+x.replace(/\D/g,'')<=9),'U5',id+' demasiados dados '+w[2]);
  for(const kw of String(w[3]).split(/, ?/).filter(Boolean)){const base=nz(kw.replace(/\s+(\d+|X)$/,'').replace(/^(Immune|Fixed|Sidearm|Ranged|Melee): ?.*/i,(m0,p)=>p.toLowerCase()));ok(kwSet.has(base)||extraKw.has(base)||/^(immune|fixed|sidearm|rear)$/.test(base),'U5',id+' palabra clave de arma desconocida «'+kw+'»')}}
}
// U6 restricción impresa («X only») ↔ campo restr
const unitName=new Map(D.units.map(u=>[nz(u.name),u.name]));
const ALIAS={guerrilla:'guerilla'};const al=s=>nz(s).replace(/guerrilla/g,'guerilla');
const RANKS=['Commander','Operative','Corps','Special Forces','Support','Heavy'];
for(const u of U){const id='«'+u.name+'»('+u.i+')';const t=u.txt||'';const m=/^(.{3,160}?)\bonly\b\.?/i.exec(t.replace(/\[[^\]]*icon[^\]]*\]/gi,'[icon]'));
 if(u.restr&&typeof u.restr==='object'){const inc=u.restr.include||{};
  for(const k of Object.keys(inc))ok(Array.isArray(inc[k])&&inc[k].length>0,'U6',id+' restr.include.'+k+' vacío');
  for(const nm of (inc.unit||[]))ok(unitName.has(nz(nm))||/^(Vehicle|Droid Trooper)$/.test(nm),'U6',id+' restr nombra una unidad que no existe: «'+nm+'»');
  for(const r of (inc.rank||[]))ok(RANKS.includes(r),'U6',id+' rango desconocido en restr: '+r);
  for(const f of (inc.faction||[]))ok(['Rebel','Empire','Republic','Separatist','Mercenary'].includes(f),'U6',id+' facción desconocida en restr: '+f);
  if(m&&(inc.unit||[]).length&&!/clan|head of|icon/i.test(m[1])){const head=al(m[1]);const hit=inc.unit.some(nm=>head.includes(al(nm))||head.includes(al(nm).replace(/s$/,''))||al(nm).includes(head.replace(/s$/,''))||/^(vehicle|droidtrooper)$/.test(nz(nm))&&head.includes(nz(nm)));ok(hit||/(infantry|marksmen|phase|b1battledroids|bxcommando|k2so|republic|ewoktrooper|rebel)/.test(head),'U6',id+' el texto «'+m[1].trim().slice(0,70)+'» no menciona ninguna de '+inc.unit.join(', '))}}
 else ok(u.restr===null||u.restr===undefined||typeof u.restr==='string','U6',id+' restr de tipo inesperado');
}
if(process.env.LIST)console.log('UNVERIFIED:\n - '+UNV.join('\n - '));
console.log('ORÁCULO 39 mejoras : '+n+' comprobaciones');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,70).join('\n'):'SIN VIOLACIONES');
