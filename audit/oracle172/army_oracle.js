// ORÁCULO 172: validador de ejércitos (army.js) frente a una tabla independiente del reglamento: límite de puntos y mín/máx de rangos por formato, con ejércitos aleatorios sin mejoras
const path=require('path'),fs=require('fs');const J=path.join(__dirname,'../../js/');const D=JSON.parse(fs.readFileSync(J+'../data/data.json'));const Army=require(J+'army.js');
const T={standard:{pts:800,max:1000,r:{Commander:[1,2],Operative:[0,2],Corps:[3,6],'Special Forces':[0,3],Support:[0,3],Heavy:[0,2],Flier:[0,2]}},
 skirmish:{pts:500,max:500,r:{Commander:[1,1],Operative:[0,1],Corps:[2,4],'Special Forces':[0,2],Support:[0,2],Heavy:[0,1],Flier:[0,0]}},
 recon:{pts:600,max:600,r:{Commander:[1,1],Operative:[0,1],Corps:[2,4],'Special Forces':[0,2],Support:[0,2],Heavy:[0,1],Flier:[0,0]}}};
let seed=+process.env.SEED||12345;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
const FAC=['Rebel','Empire','Republic','Separatist'];const FN={Rebel:'REBEL',Empire:'EMPIRE',Republic:'REPUBLIC',Separatist:'SEPARATIST'};
let V=[],N=0,unv=[];
const usable=u=>!u.dup_of&&!u.retired&&!u.old&&!(u.kw||[]).some(k=>/^(Detachment|Entourage|Mercenary|Allies of Convenience|Field Commander|Special Issue|Heavy Weapon Team|Equip)/i.test(k))&&u.rank&&(u.bul||0)===0;
for(const fmt of Object.keys(T)){const t=T[fmt];for(const f of FAC){const pool=D.units.map((u,i)=>[u,i]).filter(([u])=>FN[f]===String(u.faction).toUpperCase()&&usable(u));
 if(pool.length<10){unv.push(f+': pocas unidades utilizables');continue}
 for(let k=0;k<120;k++){const n=3+Math.floor(rnd()*9);const army={faction:f,format:fmt,units:[]};let pts=0;const rc={};
  for(let q=0;q<n;q++){const [u,i]=pool[Math.floor(rnd()*pool.length)];army.units.push({id:i,upgrades:[]});pts+=u.points||0;rc[u.rank]=(rc[u.rank]||0)+1}
  const lim=army.limit=t.pts;const R=Army.validate(D,army);const errs=R.errs||R.errors||[];N++;
  const gotPts=errs.some(e=>/^Puntos /.test(e)),expPts=pts>t.pts||pts>t.max;
  const rankBad=[];for(const r in t.r){const c=rc[r]||0;if(c<t.r[r][0]||c>t.r[r][1])rankBad.push(r)}
  const gotRanks=errs.filter(e=>/^Rango /.test(e)).map(e=>e.replace(/^Rango (.*?): .*/,'$1')).sort();
  let exp=rankBad.slice().sort();if(process.env.MUT==='a'&&k%10===0)exp=exp.concat('Heavy');
  // rangos desconocidos (p. ej. mejoras de rango especial): se ignoran los que no están en la tabla
  const gr=gotRanks.filter(r=>t.r[r]);
  if(gotPts!==expPts)V.push(fmt+' '+f+' #'+k+': puntos '+pts+'/'+t.pts+' → motor '+(gotPts?'error':'ok')+', esperado '+(expPts?'error':'ok'));
  if(JSON.stringify(gr)!==JSON.stringify(exp))V.push(fmt+' '+f+' #'+k+': rangos fuera de límite motor '+JSON.stringify(gr)+' ≠ esperado '+JSON.stringify(exp)+' (cuentas '+JSON.stringify(rc)+')')}}}
console.log('ORÁCULO 172 (validador de ejércitos): '+N+' ejércitos aleatorios');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,25).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
