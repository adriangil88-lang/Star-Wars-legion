/* ORÁCULO 1095: resolución de nombres de Battle Forces: cada unidad de units_en (por rango) coincide con al menos una unidad no retirada de datos (nombre y, si hay, título), cada unique_upgrades_en coincide con una mejora (nombre sin paréntesis), los rangos units_en son cmd/op/corps/sf/sup/hv/fl, y ranks_std/ranks_* tienen [min,max] con min<=max. LÍMITE: los nombres FR/EN de los PDF oficiales se asumen ya traducidos en *_en. */
const path=require('path');const D=require(path.resolve(__dirname,'../../data/data.json'));
const MUT=process.env.MUT==='a';let n=0;const viol=[];const chk=(m,ok)=>{n++;if(MUT&&n%(+process.env.MOD||7)===0)ok=!ok;if(!ok)viol.push(m)};
const base=s=>String(s).replace(/\s*\(CotW\)$/,'');const strip=s=>String(s).replace(/\s*\([^)]*\)\s*$/,'');
const U=D.units.filter(x=>!x.dup_of);const UP=D.upgrades;
const RK=['cmd','op','corps','sf','sup','hv','fl'];
for(const bf of D.battleforces){const L=bf.name+' ('+bf.id+')';
 chk(L+': units_en presente',!!bf.units_en);
 for(const rk in bf.units_en||{}){chk(L+': rango '+rk+' válido',RK.includes(rk));
  for(const x of bf.units_en[rk])chk(L+': unidad «'+x.name+(x.title?', '+x.title:'')+'» existe',U.some(u=>base(u.name)===x.name&&(!x.title||x.title===u.title)))}
 for(const nm of bf.unique_upgrades_en||[])chk(L+': mejora «'+nm+'» existe',UP.some(u=>u.name===nm||strip(u.name)===nm||u.name===strip(nm)||strip(u.name)===strip(nm)));
 for(const k of Object.keys(bf).filter(k=>/^ranks_/.test(k)))for(const [r,v] of Object.entries(bf[k]||{}).filter(([r])=>r!=='cmd_min'))chk(L+': '+k+'.'+r+' [min,max]',Array.isArray(v)&&v.length===2&&v[0]<=v[1])}
console.log('ORÁCULO 1095 (nombres de Battle Forces): '+n+' comprobaciones');console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,30).forEach(v=>console.log(v));
