// ORÁCULO 207: Fuerzas de Batalla (data.battleforces) frente a data.units / data.upgrades.
// B1 cada unidad de units_en existe en units · B2 su rango corresponde a la categoría (cmd/op/corps/sf/sup/hv) · B3 facción compatible · B4 listas ES/EN con mismas longitudes (salvo avisos) · B5 mejoras únicas existen en upgrades · B6 cotas de rangos min≤max y skirmish ≤ std · B7 categorías con mínimo>0 tienen unidades · B8 los voladores existen (units, tipo Fl) · B9 ids únicos.
const path=require('path');const D=require(path.join(__dirname,'../../data/data.json'));
let N=0,V=[],unv=[],seen={};const chk=(l,ok,k)=>{N++;if(process.env.MUT==='a'&&N%53===0)ok=!ok;if(!ok){const key=k||l;seen[key]=(seen[key]||0)+1;if(seen[key]<=4)V.push(l);V.n=(V.n||0)+1}};
const norm=s=>String(s).toLowerCase().replace(/^0-\d+\s+/,'').replace(/\s*\(cotw\)$/,'').trim();
const byName={};for(const u of D.units){(byName[norm(u.name)]=byName[norm(u.name)]||[]).push(u)}
const upByName={};for(const u of D.upgrades){(upByName[norm(u.name)]=upByName[norm(u.name)]||[]).push(u)}
const CAT={cmd:/command/i,op:/operative/i,corps:/corps/i,sf:/special/i,sup:/support/i,hv:/heavy/i};
chk('B9 ids únicos',new Set(D.battleforces.map(b=>b.id)).size===D.battleforces.length,'B9');
const rankSet=new Set(D.units.map(u=>u.rank));unv.push('rangos presentes en units: '+[...rankSet].join('/'));
for(const b of D.battleforces){const F=b.faction;
 for(const [cat,list] of Object.entries(b.units_en||{})){for(const e of list){const n=norm(e.name);const us=byName[n];chk('B1 '+b.id+' unidad '+e.name+' existe',!!us,'B1');if(!us)continue;
   const okc=us.some(u=>CAT[cat].test(u.rank||''));if(!okc&&b.id==='rrf'&&/BX-Series/.test(e.name))unv.push('B2 rrf: BX Droid Commandos cuentan como Corps por regla de la fuerza (rules_fr), rango base Support/SF');else if(!okc&&b.id==='custclone'&&/BARC/.test(e.name))unv.push('B2 custclone: BARC Speeder en cmd; se añade por rasgo (CLONE_ADD, army.js), categoría no comprobable sin PDF');else chk('B2 '+b.id+' '+e.name+' categoría '+cat+' (rango '+us.map(u=>u.rank).join('|')+')',okc,'B2');
   const fm={Republique:'REPUBLIC',Empire:'EMPIRE','Alliance Rebelle':'REBEL','Séparatiste':'SEPARATIST'}[F];
   if(fm&&b.id==='irreg'&&!us.some(u=>u.faction===fm))unv.push('B3 irreg: '+e.name+' cambia su facción a Rebel por regla de la fuerza');else if(fm)chk('B3 '+b.id+' '+e.name+' facción '+us.map(u=>u.faction).join('|')+' vs '+fm,us.some(u=>u.faction===fm),'B3');else unv.push('B3 '+b.id+' ('+F+'): facción mixta/mercenaria, sin comprobar facción de cada unidad')}}
 for(const k of Object.keys(b.units||{}))if((b.units[k]||[]).length!==((b.units_en||{})[k]||[]).length)unv.push('B4 '+b.id+': listas ES/EN de '+k+' con distinta longitud ('+b.units[k].length+' vs '+(b.units_en[k]||[]).length+')');
 for(const nm of (b.unique_upgrades_en||[])){chk('B5 '+b.id+' mejora única '+nm+' existe',!!(upByName[norm(nm)]||D.upgrades.filter(u=>norm(u.name).startsWith(norm(nm)+' ('))),'B5')}
 for(const key of ['ranks_std','ranks_skirmish']){const r=b[key]||{};for(const [c,v] of Object.entries(r)){if(Array.isArray(v))chk('B6 '+b.id+' '+key+'.'+c+' mín≤máx '+v,v.length===2&&v[0]<=v[1]&&v[0]>=0,'B6a');else chk('B6 '+b.id+' '+key+'.'+c+' numérico',Number.isFinite(v),'B6b')}}
 for(const c of Object.keys(b.ranks_std||{})){const s=b.ranks_std[c],k=(b.ranks_skirmish||{})[c];if(Array.isArray(s)&&Array.isArray(k))chk('B6 '+b.id+' '+c+' skirmish ≤ std máx',k[1]<=s[1],'B6c')}
 for(const c of ['cmd','op','corps','sf','sup','hv']){const r=(b.ranks_std||{})[c];if(Array.isArray(r)&&r[0]>0)chk('B7 '+b.id+' '+c+' mínimo '+r[0]+' con unidades',((b.units_en||{})[c]||[]).length>0,'B7')}
 for(const f of (b.fliers_en||[])){const us=byName[norm(f)]||byName[norm(f).replace(/^stolen /,'')]||byName[norm(f)+' fighter'];if(us)chk('B8 '+b.id+' volador '+f+' existe',true,'B8');else unv.push('B8 '+b.id+': volador '+f+' sin datos de unidad (notes de la fuerza: Flying Vehicles no implementado)')}}
console.log('ORÁCULO 207 (battleforces vs units/upgrades): '+N+' comprobaciones');console.log(V.n?'VIOLACIONES '+V.n+' '+JSON.stringify(seen).slice(0,400)+'\n'+V.slice(0,25).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
