// ORÁCULO 242: battleforces. B1 cada unidad de units_en/fliers_en resuelve a una unidad vigente de data.units (nombre sin título, insensible a mayúsculas) · B2 cada unique_upgrades_en resuelve a una mejora de data.upgrades · B3 rangos ranks_std/ranks_skirmish: 0≤min≤max y claves válidas (cmd,op,corps,sup,sf,hv,fl,cmdop,cmd_min; valor [min,max] o número fijo) · B4 la suma de mínimos de ranks_std ≤ 12 unidades y los máximos permiten ≥ 6 (ejército plausible) · B5 rangos en units_en coherentes con ranks (si min>0 debe haber ≥1 unidad candidata en ese rango) · B6 ids y nombres únicos, facción presente. Resolución por prefijo/contiene → UNVERIFIED (se lista).
const fs=require('fs');const R=__dirname+'/../../';const D=JSON.parse(fs.readFileSync(R+'data/data.json'));
let N=0,V=[],unv=[];const chk=(l,ok)=>{N++;if(process.env.MUT==='a'&&N%23===0)ok=!ok;if(!ok)V.push(l)};
const nz=s=>String(s).toLowerCase().replace(/[’']/g,"'").replace(/\s+/g,' ').trim();
const live=D.units.filter(u=>!u.old&&!u.dup_of);const un={};live.forEach(u=>{un[nz(u.name)]=1;un[nz(u.name+(u.title?', '+u.title:''))]=1});const up={};D.upgrades.forEach(u=>up[nz(u.name)]=1);
const ukeys=Object.keys(un),pkeys=Object.keys(up);const fuzzy=[];
const res=(n,set,keys,what)=>{const k=nz(n);if(set[k])return true;const f=keys.find(x=>x.startsWith(k)||k.startsWith(x)||x.replace(/,.*/,'')===k);if(f){fuzzy.push(what+': «'+n+'» ≈ «'+f+'»');return true}return false};
const RK=['cmd','op','corps','sup','sf','hv','fl','cmdop','cmd_min'];const flyers={};const ids={},nms={};
for(const b of D.battleforces){chk('B6 id duplicado '+b.id,!ids[b.id]);ids[b.id]=1;chk('B6 nombre duplicado '+b.name,!nms[b.name]);nms[b.name]=1;chk('B6 '+b.name+' sin facción',!!b.faction);
 for(const r of Object.keys(b.units_en)){chk('B3 '+b.name+' rango '+r+' inválido',RK.includes(r));for(const u of b.units_en[r])chk('B1 '+b.name+' unidad «'+u.name+'» no resuelve',res(u.name,un,ukeys,b.name))}
 for(const u of (b.fliers_en||[])){if(!res(u,un,ukeys,b.name))flyers[u]=1}
 for(const n of b.unique_upgrades_en||[])chk('B2 '+b.name+' mejora «'+n+'» no resuelve',res(n,up,pkeys,b.name+' (mejora)'));
 for(const k of ['ranks_std','ranks_skirmish']){const rk=b[k];if(!rk)continue;let smin=0,smax=0;for(const r of Object.keys(rk)){chk('B3 '+b.name+' '+k+' clave '+r,RK.includes(r));const [a,c]=Array.isArray(rk[r])?rk[r]:[rk[r],rk[r]];chk('B3 '+b.name+' '+k+'.'+r+' min≤max',a>=0&&a<=c);smin+=a;smax+=c;if(a>0&&!['fl','cmdop','cmd_min'].includes(r))chk('B5 '+b.name+' '+k+'.'+r+' min>0 sin unidades candidatas',(b.units_en[r]||[]).length>0||(r==='sf'||r==='hv'||r==='sup'))}
  if(k==='ranks_std'){chk('B4 '+b.name+' suma de mínimos '+smin+' ≤ 12',smin<=12);chk('B4 '+b.name+' suma de máximos '+smax+' ≥ 6',smax>=6)}}}
unv.push('B1 '+fuzzy.length+' nombres resueltos solo por prefijo/contiene: '+fuzzy.slice(0,6).join('; ')+'…');
unv.push('B8 voladores de battleforce sin carta de unidad en data.units (no digitalizados): '+Object.keys(flyers).join(', '));
unv.push('B7 no se verifican los puntos totales ni la legalidad completa de cada battleforce (cubiertos por bf.test.js/bfrules.test.js); las listas rules_fr son texto libre');
console.log('ORÁCULO 242 (battleforces): '+N+' comprobaciones, '+D.battleforces.length+' battleforces');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,25).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x.slice(0,500)));
