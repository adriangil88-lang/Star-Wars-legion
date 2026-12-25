// ORÁCULO 175: rangos de cada Battle Force (ranks_std / ranks_skirmish): con max+1 unidades de un rango (tomadas de la lista units_en de ese rango) el motor da «Rango X: n>max»; con max no
const path=require('path'),fs=require('fs');const J=path.join(__dirname,'../../js/');const D=JSON.parse(fs.readFileSync(J+'../data/data.json'));const Army=require(J+'army.js');
const RK={cmd:'Commander',op:'Operative',corps:'Corps',sf:'Special Forces',sup:'Support',hv:'Heavy',fl:'Flier'};
const base=n=>String(n).replace(/\s*\(CotW\)$/,'');
let V=[],N=0,unv=[];
for(const bf of D.battleforces){if(!bf.units_en){unv.push(bf.id+': sin units_en');continue}
 if(/Mercenar|Bright|Mandal|Ohnaka|Shadow/i.test(bf.name+bf.faction)){unv.push(bf.id+': Battle Force con mercenarios (rangos sin tope por la regla de mercenarios), no medida');continue}
 const fac=({'Republica':'Republic','République':'Republic','Empire':'Empire','Alliance Rebelle':'Rebel','Séparatiste':'Separatist'})[bf.faction];
 for(const fm of ['standard','skirmish']){const rr=fm==='standard'?bf.ranks_std:bf.ranks_skirmish;if(!rr)continue;
  for(const k in RK){if(!rr[k]||!Array.isArray(rr[k]))continue;if(rr.cmdop&&(k==='cmd'||k==='op')){unv.push(bf.id+' '+fm+': límite combinado Comandante+Agente (cmdop), no medido por rango');continue}const mx=rr[k][1];const ent=(bf.units_en[k]||[]);if(!ent.length){unv.push(bf.id+' '+fm+': rango '+RK[k]+' sin unidades en units_en');continue}
   let ix=-1;for(const x of ent){const i=D.units.findIndex(u=>!u.dup_of&&!u.retired&&base(u.name)===x.name&&(!x.title||x.title===u.title)&&!(x.noStrike&&u.title==='Strike Team')&&u.rank===RK[k]&&!(u.kw||[]).some(q=>/^(Detachment|Entourage)/.test(q)));if(i>=0){ix=i;break}}
   if(ix<0){unv.push(bf.id+' '+fm+': sin unidad utilizable para el rango '+RK[k]);continue}
   for(const n of [mx,mx+1]){N++;const A={faction:fac,battleForce:bf.id,format:fm,units:Array(n).fill(0).map(()=>({id:ix,upgrades:[]})),traits:{}};
    const errs=(Army.validate(D,A).errors||[]);const over=errs.some(e=>new RegExp('^Rango '+RK[k]+': '+n+'>'+mx).test(e));
    let exp=n>mx;if(process.env.MUT==='a'&&N%6===0)exp=!exp;
    if(over!==exp)V.push(bf.id+' '+fm+' '+RK[k]+' con '+n+' (máx '+mx+'): motor '+(over?'da':'no da')+' error de máximo, esperado '+(exp?'sí':'no'))}}}}
console.log('ORÁCULO 175 (rangos de Battle Forces): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,25).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
