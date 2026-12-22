// Oráculo 2 · montaje de ejército. Reimplementa desde el REGLAMENTO (pp.16-17) las reglas básicas de montaje SIN usar army.js
// y las contrasta con Army.validate sobre miles de ejércitos aleatorios (legales e ilegales).
// Uso: node audit/oracle2/army_oracle.js [n] [semilla]
const D=require('../../data/data.json'),Army=require('../../js/army.js');
const N=+process.argv[2]||3000;let seed=+process.argv[3]||7;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};const pick=a=>a[Math.floor(rnd()*a.length)];
const LIM={Commander:[1,2],Operative:[0,2],Corps:[3,6],'Special Forces':[0,3],Support:[0,3],Heavy:[0,2],Flier:[0,2]}; // reglamento p.16: Ranks and Rank Requirements
const MAXPTS=1000;
const FAC={REBEL:'Rebel',EMPIRE:'Empire',REPUBLIC:'Republic',SEPARATIST:'Separatist'};
// familia de cartas (copias del mismo personaje en varias facciones) = facciones que pueden incluirla (carta de mercenario: icono por facción)
const fam={};D.units.forEach(u=>{const m=u.dup_of==null?u.id:u.dup_of;if(FAC[u.faction])(fam[m]=fam[m]||new Set()).add(FAC[u.faction])});
const baseId=u=>u.dup_of==null?u.id:u.dup_of;
const isMerc=u=>u.faction==='MERCENARY'||(u.kw||[]).some(k=>/^Mercenary/i.test(k));
const facOK=(u,F)=>{const f=fam[baseId(u)];return f?f.has(F):false};
const pool={};for(const F of Object.values(FAC))pool[F]=D.units.filter(u=>u.img&&u.dup_of==null&&!u.old&&!u.retired&&facOK(u,F));
const ups=D.upgrades.filter(g=>g.img&&!g.retired);
const cat={det:/Detachment/,hwt:/Heavy Weapon Team/,merc:/Mercenary/,slots:/ranuras/,rank:/^Rango /,pts:/^Puntos|Máximo del formato/,fac:/facción|mercenario no disponible/,dup:/repetida|usada \d+ veces/,uniq:/única|limitada/,restr:/no permitida/};

// ---- restricciones de las cartas de mejora (texto de la carta: "restr" del dato), evaluadas con lógica propia ----
const ALIGN={Rebel:'Light',Republic:'Light',Empire:'Dark',Separatist:'Dark'};
const tmatch=(u,t)=>{const ty=String(u.type||'').trim().toLowerCase(),x=t.toLowerCase();if(x==='vehicle')return /vehicle/.test(ty);if(x==='trooper')return /trooper/.test(ty);return ty===x||ty.endsWith(' '+x)||ty.includes(x)};
const um=(u,m)=>{if(!m)return true;const F=FAC[u.faction]||null;
 if(m.faction&&(isMerc(u)||!m.faction.includes(F)))return false;
 if(m.alignment&&!m.alignment.includes(ALIGN[F]))return false;
 if(m.unit&&!m.unit.some(n=>n.toLowerCase()===u.name.toLowerCase()||(n==='Vehicle'&&tmatch(u,'Vehicle'))||(n==='Droid Trooper'&&tmatch(u,'Droid Trooper'))))return false;
 if(m.title&&!m.title.some(t=>(u.title||'').toLowerCase()===t.toLowerCase()))return false;
 if(m.type&&!m.type.some(t=>tmatch(u,t)))return false;
 if(m.rank&&!m.rank.includes(u.rank))return false;
 if(m.kw&&!m.kw.some(k=>(u.kw||[]).some(x=>String(x).toLowerCase().startsWith(k.toLowerCase()))))return false;
 if(m.def&&!m.def.includes(u.defense))return false;
 if(m.slot&&!m.slot.every(s=>(u.upgrades||{})[s]))return false;return true};
const allowed=(g,u)=>{if(/Unit with Transport Only/i.test(g.txt||'')&&!(u.kw||[]).some(k=>/^Transport/i.test(k)))return false;const r=g.restr;if(!r)return true;if(r.override&&r.override.unit&&r.override.unit.includes(u.name))return true;
 if(r.include&&!um(u,r.include))return false;if(r.or&&!r.or.some(m=>um(u,m)))return false;
 if(r.exclude){const e=r.exclude;if((e.unit&&e.unit.includes(u.name))||(e.type&&e.type.some(t=>tmatch(u,t))))return false}
 if(r.type&&!r.type.includes(u.rank))return false;return true};
let tot=0,agree={},dis={},ex={};const inc=(o,k)=>o[k]=(o[k]||0)+1;
for(let t=0;t<N;t++){
 const F=pick(Object.values(FAC));const units=[];const nU=2+Math.floor(rnd()*9);
 for(let i=0;i<nU;i++){const u=pick(pool[F]);if(rnd()<.04){const o=pick(D.units.filter(x=>x.img&&x.dup_of==null&&!x.old));units.push({u:o,ups:[]})}else units.push({u,ups:[]})}
 for(const e of units){const bar=e.u.upgrades||{};for(const ty in bar)for(let k=0;k<bar[ty]+(rnd()<.08?1:0);k++){if(rnd()<.55){const c=ups.filter(g=>g.type===ty);if(c.length)e.ups.push(pick(c))}}}
 const army={format:'standard',limit:1000,faction:F,units:units.map(e=>({id:e.u.id,upgrades:e.ups.map(g=>g.i)}))};
 const res=Army.validate(D,army);const E=res.errors;
 // ---- oráculo ----
 const O={};let pts=0;const rk={},mc={};
 for(const e of units){pts+=e.u.points;rk[e.u.rank]=(rk[e.u.rank]||0)+1;if(isMerc(e.u))mc[e.u.rank]=(mc[e.u.rank]||0)+1;for(const g of e.ups){const dm=/If you include ([^,]+?) in your army, reduce this card's points by (\d+)/i.exec(g.txt||'');pts+=g.points-(dm&&units.some(x=>x.u.name===dm[1])?+dm[2]:0)}}
 O.pts=pts>MAXPTS;if(O.pts!==E.some(m=>cat.pts.test(m)))console.log('PT',pts,'eng',res.points,units.length,E.filter(m=>cat.pts.test(m)).join('/'),units.map(e=>e.u.name+':'+e.u.points+'+'+e.ups.map(g=>g.name+g.points)).join(';').slice(0,900));
 const nm=x=>x.toLowerCase().replace(/[^a-z0-9]/g,'');
 const kws=(u,re)=>(u.kw||[]).map(k=>re.exec(k)).filter(Boolean);
 const disc={};const free={}; // por rango: unidades que no cuentan para el máximo
 let det=false;const taken=new Set();
 units.forEach((e,i)=>{const u=e.u;
  for(const m of kws(u,/^Detachment: (.+)$/i)){const t=nm(m[1]);
   const icon=/icon$/i.test(m[1].trim());const j2=units.findIndex((x,k)=>k!==i&&!taken.has(k)&&!kws(x.u,/^Detachment: /i).length&&(icon&&!isMerc(x.u)||nm(x.u.name)===t||nm(x.u.name).includes(t)||t.includes(nm(x.u.name))||(x.u.type&&nm(x.u.type)===t)));
   if(j2<0)det=true;else{taken.add(j2);free[u.rank]=(free[u.rank]||0)+1}}
  for(const m of kws(u,/^Entourage: (.+)$/i)){const t=nm(m[1]);const v=units.find((x,k)=>k!==i&&(nm(x.u.name)===t||nm(x.u.name).includes(t)||t.includes(nm(x.u.name))));if(v)free[v.u.rank]=(free[v.u.rank]||0)+1}
  for(const m of kws(u,/^Associate: (.+)$/i)){const t=nm(m[1]);if(units.some((x,k)=>k!==i&&(nm(x.u.name)===t||nm(x.u.name).includes(t)||t.includes(nm(x.u.name)))))free[u.rank]=(free[u.rank]||0)+1}});
 const fieldCmd=units.some(e=>(e.u.kw||[]).includes('Field Commander'));
 O.det=det;
 O.hwt=units.some(e=>(e.u.kw||[]).includes('Heavy Weapon Team')&&!e.ups.some(g=>g.type==='Heavy Weapon'));
 O.rank=Object.entries(LIM).some(([r,[mn,mx]])=>{const n=rk[r]||0,m=mc[r]||0;const mn2=(r==='Commander'&&fieldCmd)?0:mn;return (n-(free[r]||0))>mx||(n-m)<mn2});
 const aoc=units.some(e=>(e.u.kw||[]).includes('Allies of Convenience'));O.merc=Object.keys(mc).reduce((a,r)=>a+Math.max(0,mc[r]-(r==='Corps'?2:1)),0)>(aoc?1:0);
 O.fac=units.some(e=>!isMerc(e.u)?!facOK(e.u,F):!facOK(e.u,F));
 O.slots=units.some(e=>{const c={};e.ups.forEach(g=>c[g.type]=(c[g.type]||0)+1);return Object.keys(c).some(ty=>c[ty]>((e.u.upgrades||{})[ty]||0))});
 O.restr=units.some(e=>e.ups.some(g=>!allowed(g,e.u)));if(O.restr&&!E.some(m=>/no permitida/.test(m)))units.forEach(e=>e.ups.forEach(g=>{if(!allowed(g,e.u))console.log('RS',e.u.name,'|',g.name,JSON.stringify(g.restr),g.txt.slice(0,90))}));const affUnk=!O.restr&&units.some(e=>e.ups.some(g=>g.restr&&g.restr.aff));O.dup=units.some(e=>new Set(e.ups.map(g=>g.name)).size<e.ups.length);
 const cnt={},cap={};const add=(n,b)=>{n=n.replace(/\s*\([^)]*\)$/,'');cnt[n]=(cnt[n]||0)+1;if(b)cap[n]=cap[n]?Math.min(cap[n],b):b};
 units.forEach(e=>{add(e.u.name,e.u.bul||0);e.ups.forEach(g=>add(g.name,g.bul||0))});O.uniq=Object.keys(cnt).some(n=>cap[n]&&cnt[n]>cap[n]);
 const grants=units.some(x=>x.ups.some(g=>/upgrade (icon|slot)|even if they do not have/i.test(g.txt||'')));for(const k of Object.keys(cat)){if((k==='slots'&&grants)||(k==='restr'&&affUnk))continue;const eng=E.some(m=>cat[k].test(m));const orc=!!O[k];tot++;(eng===orc?agree:dis)[k]=((eng===orc?agree:dis)[k]||0)+1;if(eng!==orc&&!(ex[k]&&ex[k].length>=6)){(ex[k]=ex[k]||[]).push({F,units:units.map(e=>e.u.name+(e.u.title?' «'+e.u.title+'»':'')+'['+e.u.rank+']'),ups:units.map(e=>e.ups.map(g=>g.name)),eng:E.filter(m=>cat[k].test(m)),orc:O[k]})}}
}
console.log('ejércitos',N,'comprobaciones',tot);console.log('coinciden',agree);console.log('DISCREPAN',dis);for(const k in ex)for(const x of ex[k].slice(0,3))console.log('EX',k,JSON.stringify(x).slice(0,700));
for(const k in ex)console.log('\n==',k,JSON.stringify(ex[k],null,0).slice(0,1500));
