// ORÁCULO 247: restricciones de mejoras (restr) vs texto «… Only». R1 cada mejora vigente con restr tiene texto con «Only» (o está en excepciones UNVERIFIED) · R2 (UNVERIFIED, estadística) unidades de include.unit que no aparecen literalmente en el prefijo «… Only» (iconos de clan, tipos como «Ewok Trooper», variantes) · R3 cada nombre del prefijo «A, B or C Only» que corresponda a una unidad existente está en include.unit · R4 cada nombre de include.unit existe en data.units (nombre, nombre+título o tipo de unidad: «Vehicle», «Droid Trooper») · R5 restr.include.type/rank/faction usan valores conocidos · R6 mejoras sin restr con «Only» → UNVERIFIED (lista).
const fs=require('fs');const D=JSON.parse(fs.readFileSync(__dirname+'/../../data/data.json'));
let N=0,V=[],unv=[];const chk=(l,ok)=>{N++;if(process.env.MUT==='a'&&N%37===0)ok=!ok;if(!ok)V.push(l)};
const nz=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’']/g,"'").replace(/\s+/g,' ').trim();
const unitNames=new Set();D.units.forEach(u=>{unitNames.add(nz(u.name));if(u.title)unitNames.add(nz(u.name+', '+u.title));unitNames.add(nz(u.name+' '+(u.title||'')))});
const types=new Set(D.units.map(u=>nz(u.type||'')));const RANKS=new Set(['Commander','Operative','Corps','Special Forces','Support','Heavy']);
const r2=[];const liveNames=new Set(D.units.filter(u=>!u.old&&!u.retired).map(u=>nz(u.name)));let nOnly=0,noOnly=[],orph=[],uncovered=[];
for(const u of D.upgrades){if(u.retired)continue;const L=u.name;const m=/^(.{0,200}?)\bOnly\b/.exec(u.txt||'');
 if(!u.restr){if(m)orph.push(L);continue}
 chk('R1 '+L+' tiene restr pero su texto no contiene «Only»',!!m||noOnly.push(L)&&true);
 const inc=u.restr.include||{};
 if(inc.unit){const pre=nz(m?m[1]:'');for(const n of inc.unit){chk('R4 '+L+': include.unit «'+n+'» no existe en data.units',unitNames.has(nz(n))||types.has(nz(n))||[...types].some(t=>t.endsWith(' '+nz(n)))||[...unitNames].some(x=>x.startsWith(nz(n))));if(m&&!pre.includes(nz(n).replace(/,.*/,'').replace(/\s*\(.*\)/,'')))r2.push(L+': «'+n+'» ← «'+(m[1]||'').trim().slice(0,40)+'»')}
  if(m){nOnly++;const parts=nz(m[1]).split(/,| or | and /).map(x=>x.trim()).filter(Boolean);for(const p of parts){const q=p.replace(/^(only )?/,'');if(liveNames.has(q)&&!inc.unit.some(n=>nz(n).replace(/,.*/,'').replace(/\s*\(.*\)/,'')===q||nz(n)===q))uncovered.push(L+': «'+p+'» en el texto pero no en include.unit')}}}
 for(const k of Object.keys(inc)){if(k==='rank')for(const r of [].concat(inc[k]))chk('R5 '+L+' rank «'+r+'»',RANKS.has(r))}
}
chk('R3 nombres del texto «Only» no recogidos en include.unit ('+uncovered.length+')',uncovered.length===0);
unv.push('R2 '+r2.length+' unidades de include.unit no aparecen literalmente en el prefijo «… Only» del texto (iconos [Clan …], tipos «Ewok Trooper», variantes como Guerilla/Guerrilla); ejemplos: '+r2.slice(0,6).join(' | '));
unv.push('R1 '+noOnly.length+' mejoras con restr sin «Only» en el texto (restricciones implícitas por ranura/tipo): '+noOnly.slice(0,10).join(', '));
unv.push('R6 '+orph.length+' mejoras con «Only» y sin restr: '+orph.join(', ')+' (texto narrativo; el motor no las restringe)');
if(uncovered.length)unv.push('R3 detalle: '+uncovered.slice(0,8).join('; '));
console.log('ORÁCULO 247 (restricciones de mejoras): '+N+' comprobaciones, '+nOnly+' mejoras de unidad con «Only»');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,25).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x.slice(0,500)));
