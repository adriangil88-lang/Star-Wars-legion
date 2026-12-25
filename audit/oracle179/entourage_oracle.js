// ORÁCULO 179: Entourage y Associate: la unidad nombrada (Entourage) o la propia unidad (Associate) no cuenta para el máximo de su rango si el ejército incluye al otro
const path=require('path'),fs=require('fs');const J=path.join(__dirname,'../../js/');const D=JSON.parse(fs.readFileSync(J+'../data/data.json'));const Army=require(J+'army.js');
let V=[],N=0,unv=[];const nk=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'');
const MAX={Commander:2,Operative:2,Corps:6,'Special Forces':3,Support:3,Heavy:2,Flier:2};
const FN=f=>({REBEL:'Rebel',EMPIRE:'Empire',REPUBLIC:'Republic',SEPARATIST:'Separatist',MERCENARY:'Mercenary'})[String(f).toUpperCase()];
const live=u=>!u.dup_of&&!u.retired&&!u.old;
const over=(fac,ids,rank)=>(Army.validate(D,{faction:fac,format:'standard',units:ids.map(id=>({id,upgrades:[]})),traits:{}}).errors||[]).some(e=>new RegExp('^Rango '+rank+': \\d+>').test(e));
const chk=(label,got,exp)=>{N++;if(process.env.MUT==='a'&&N%4===0)exp=!exp;if(got!==exp)V.push(label+': motor '+(got?'da':'no da')+' error de máximo, esperado '+(exp?'sí':'no'))};
const filler=(fac,rank,not)=>D.units.findIndex((u,j)=>live(u)&&FN(u.faction)===fac&&u.rank===rank&&!not.includes(j)&&!(u.kw||[]).some(k=>/^(Detachment|Entourage|Associate|Mercenary|Special Issue|Allies of Convenience|Field Commander|Equip|Heavy Weapon Team)/.test(k)));
D.units.forEach((u,i)=>{if(!live(u))return;const fac=FN(u.faction);
 for(const k of u.kw||[]){let m;
  if(m=/^Entourage: (.+)$/.exec(k)){const t=nk(m[1]);const T=D.units.findIndex((x,j)=>live(x)&&j!==i&&FN(x.faction)===fac&&(nk(x.name)===t));
   if(T<0){unv.push(u.name+': «'+k+'» unidad nombrada no hallada en la facción '+fac);continue}
   const r=D.units[T].rank,mx=MAX[r];if(r===u.rank){unv.push(u.name+': «'+k+'» misma categoría de rango que su dueño, no medido');continue}
   const f=filler(fac,r,[T]);if(f<0){unv.push(u.name+': sin relleno de rango '+r);continue}
   chk(u.name+' ['+k+'] con '+mx+' de relleno + nombrada',over(fac,[i,...Array(mx).fill(f),T],r),false);
   chk(u.name+' ['+k+'] con '+(mx+1)+' de relleno sin la nombrada',over(fac,[i,...Array(mx+1).fill(f)],r),true);
   chk(u.name+' ['+k+'] sin dueño: '+mx+' relleno + nombrada',over(fac,[...Array(mx).fill(f),T],r),true)}
  else if(m=/^Associate: (.+)$/.exec(k)){const t=nk(m[1]);const T=D.units.findIndex((x,j)=>live(x)&&j!==i&&FN(x.faction)===fac&&nk(x.name)===t);
   if(T<0){unv.push(u.name+': «'+k+'» unidad nombrada no hallada');continue}
   const r=u.rank,mx=MAX[r];if(D.units[T].rank===r){unv.push(u.name+': «'+k+'» misma categoría de rango, no medido');continue}
   const f=filler(fac,r,[i]);if(f<0){unv.push(u.name+': sin relleno de rango '+r);continue}
   chk(u.name+' ['+k+'] '+mx+' relleno + ella + asociada',over(fac,[...Array(mx).fill(f),i,T],r),false);
   chk(u.name+' ['+k+'] '+mx+' relleno + ella sin asociada',over(fac,[...Array(mx).fill(f),i],r),true)}}});
unv.push('Custom Clone Battalion (rasgos) y Mandalorian Clans/Creedless: no medidos');
console.log('ORÁCULO 179 (Entourage / Associate): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,25).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
