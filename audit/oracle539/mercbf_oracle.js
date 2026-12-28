// ORÁCULO 539: Battle Forces MERCENARIAS (mando, ohnaka, shadow) en Army.validate (facción «Mercenary»). Esperado desde data.battleforces (units_en por rango + ranks_std), SIN usar bfAllows/BFRANK. Para cada BF no mercenaria con units_en: ejército base = mínimos de cada rango con unidades de la lista (probando combinaciones hasta que valide sin errores de rango/BF); mutaciones de causa única: 
// B1 unidad ajena a la BF (no está en units_en, no Special Issue, no Mercenary) → error de BF/restricción; B2 las BF mercenarias son «illimités par rang» (rules_fr de data): superar el máximo de rango NO debe dar error de máximo; B3 mínimo de rango no alcanzado (quitar todo un rango con mínimo>0, Commander si hay otro Comandante) → «Rango X: n<mín»; P1 el ejército base es válido en cada formato (standard y skirmish ranks_skirmish).
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),Army=require(J+'army.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const chk=(m,ok)=>{nchk++;if(MUT&&nchk%7===0)ok=!ok;if(!ok)viol.push(m)};const cl=x=>JSON.parse(JSON.stringify(x));
const RK={cmd:'Commander',op:'Operative',corps:'Corps',sf:'Special Forces',sup:'Support',hv:'Heavy',fl:'Flier'};
const FM={'Mercenaires':'Mercenary','Mercenaires/Mandalorien':'Mercenary'};
const idsOf=(x,F)=>{const m=D.units.map((u,i)=>({u,i})).filter(y=>y.u.name===x.name&&(!x.title||y.u.title===x.title)&&!y.u.retired);const f=m.filter(y=>F&&y.u.faction.toUpperCase()===F.toUpperCase());return (f.length?f:m).map(y=>y.i)};
const V=(bf,F,fmt,ids)=>Army.validate(D,{faction:F,battleForce:bf.id,format:fmt,units:ids.map(id=>({id}))});
const hard=r=>r.errors.filter(e=>/Rango|Battle Force|restricción|facción|no disponible/.test(e));
for(const bf of D.battleforces){if(!bf.units_en||!FM[bf.faction]||false)continue;const F=FM[bf.faction];
 for(const fmt of ['standard','skirmish']){const rs=fmt==='standard'?bf.ranks_std:bf.ranks_skirmish;if(!rs)continue;const tag=bf.id+'/'+fmt;
  // base: mínimos
  const pickRank=(k,n,off)=>{const out=[];const L=(bf.units_en[k]||[]);for(let j=0;j<L.length*(n+1)&&out.length<n&&L.length;j++){const ids=idsOf(L[(j+off)%L.length],F);if(ids.length&&D.units[ids[0]].rank===RK[k]&&!(D.units[ids[0]].kw||[]).some(z=>/Detachment/.test(z))&&(!out.includes(ids[0])||!D.units[ids[0]].bul))out.push(ids[0])}return out};
  let base=null;for(let off=0;off<5&&!base;off++){let ids=[];for(const k of Object.keys(RK)){if(!rs[k])continue;const mn=rs[k][0];if(mn>0)ids=ids.concat(pickRank(k,mn,off))}
   if(rs.cmdop&&!ids.some(i=>D.units[i].rank==='Commander'))ids=ids.concat(pickRank('cmd',1,off));
   if(!ids.length)continue;const r=V(bf,F,fmt,ids);if(hard(r).length===0)base=ids}
  if(!base){cnt.nobase=(cnt.nobase||0)+1;if(process.env.DBG){let ids=[];for(const k of Object.keys(RK)){if(!rs[k])continue;if(rs[k][0]>0)ids=ids.concat(pickRank(k,rs[k][0],0))}console.log('NOBASE',tag,JSON.stringify(ids.map(i=>D.units[i].name+'|'+D.units[i].rank)),JSON.stringify(hard(V(bf,F,fmt,ids)).concat(V(bf,F,fmt,ids).errors)).slice(0,300))}continue}cnt.bases=(cnt.bases||0)+1;
  chk('P1 '+tag+': base mínima válida sin errores de rango/BF',hard(V(bf,F,fmt,base)).length===0);
  // B1: unidad ajena
  const allowed=new Set();for(const k in bf.units_en)for(const x of bf.units_en[k])idsOf(x,F).forEach(i=>allowed.add(i));
  const out=D.units.map((u,i)=>({u,i})).filter(y=>y.u.faction==='MERCENARY'&&!allowed.has(y.i)&&!y.u.retired&&!(y.u.kw||[]).some(k=>/Special Issue/.test(k))&&![...allowed].some(a=>D.units[a].name===y.u.name)).sort((a,b)=>a.u.points-b.u.points);
  if(out.length){const o=out[0];const r=V(bf,F,fmt,[...base,o.i]);cnt.B1=(cnt.B1||0)+1;chk('B1 '+tag+': «'+o.u.name+'» ajena a la BF debe dar error: '+JSON.stringify(r.errors).slice(0,100),r.errors.some(e=>e.includes(o.u.name)))}
  // B2: máximo+1
  for(const k of Object.keys(RK)){if(!rs[k]||k==='cmd')continue;const mx=rs[k][1];if(mx>6)continue;const cand=(bf.units_en[k]||[]).filter(x=>!x.max).map(x=>idsOf(x,F)).filter(a=>a.length).map(a=>a[0]).find(i=>!D.units[i].bul&&D.units[i].rank===RK[k]);if(cand===undefined)continue;const have=base.filter(i=>D.units[i].rank===RK[k]).length;const b2=[...base];for(let n=have;n<mx+1;n++)b2.push(cand);
   const r=V(bf,F,fmt,b2);cnt.B2=(cnt.B2||0)+1;chk('B2 '+tag+': mercenarios «ilimitados por rango» (rules_fr): '+RK[k]+' '+(mx+1)+'>'+mx+' NO debe dar error de máximo de rango: '+JSON.stringify(r.errors).slice(0,110),!r.errors.some(e=>new RegExp('Rango '+RK[k]+': \\d+>').test(e)));break}
  // B3: mínimo no alcanzado
  for(const k of ['corps','hv','sup','sf','op','fl']){if(!rs[k]||rs[k][0]<1)continue;const b3=base.filter(i=>D.units[i].rank!==RK[k]);const r=V(bf,F,fmt,b3);cnt.B3=(cnt.B3||0)+1;chk('B3 '+tag+': sin '+RK[k]+' (mín '+rs[k][0]+') debe dar error de rango: '+JSON.stringify(r.errors).slice(0,110),r.errors.some(e=>new RegExp('Rango '+RK[k]+': ').test(e)));break}}}
chk('cobertura bases '+(cnt.bases||0),(cnt.bases||0)>=3&&(cnt.B1||0)>=2&&(cnt.B2||0)>=2&&(cnt.B3||0)>=2);
console.log('ORÁCULO 539 (Battle Forces mercenarias: unidades y rangos): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,14).forEach(x=>console.log('  '+x.slice(0,330)));
console.log('UNVERIFIED: afiliación común de Comandantes/Operativos (mando), Children of the Watch, Allies of Convenience, Creedless; custclone, a224, irreg, brighttree; reglas especiales de BF (cmdop, Special Issue, Flexible Response); fliers_en; ranks por BF solo en standard/skirmish (no Recon propio)');
