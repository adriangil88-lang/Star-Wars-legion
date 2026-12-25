// ORÁCULO 176: mínimos de rango por Battle Force (ejército vacío → «Rango X: 0<min») y límite combinado Comandante+Agente (cmdop): total fuera de [min,max] ⇒ error, dentro ⇒ sin error
const path=require('path'),fs=require('fs');const J=path.join(__dirname,'../../js/');const D=JSON.parse(fs.readFileSync(J+'../data/data.json'));const Army=require(J+'army.js');
const RK={cmd:'Commander',op:'Operative',corps:'Corps',sf:'Special Forces',sup:'Support',hv:'Heavy',fl:'Flier'};
const base=n=>String(n).replace(/\s*\(CotW\)$/,'');
let V=[],N=0,unv=[];
for(const bf of D.battleforces){const merc=/Mercenar|Bright|Mandal|Ohnaka|Shadow/i.test(bf.name+bf.faction);
 const fac=({'Republica':'Republic','République':'Republic','Empire':'Empire','Alliance Rebelle':'Rebel','Séparatiste':'Separatist'})[bf.faction]||(merc?'Mercenary':null);
 for(const fm of ['standard','skirmish']){const rr=fm==='standard'?bf.ranks_std:bf.ranks_skirmish;if(!rr){unv.push(bf.id+' '+fm+': sin ranks');continue}
  const A=n=>({faction:fac,battleForce:bf.id,format:fm,units:n,traits:{}});
  const errs=(Army.validate(D,A([])).errors||[]);
  for(const k in RK){let mn=null;if(k==='cmd'){if(rr.cmdop)continue;mn=rr.cmd?rr.cmd[0]:null;if(rr.cmd_min!==undefined&&mn===null)mn=rr.cmd_min;if(rr.cmd_min!==undefined&&rr.cmd)mn=Math.min(rr.cmd[0],Math.max(rr.cmd_min,0))===rr.cmd[0]?rr.cmd[0]:rr.cmd_min}
   else if(k==='op'&&rr.cmdop)continue;else mn=rr[k]&&Array.isArray(rr[k])?rr[k][0]:null;
   if(mn===null)continue;N++;let got=errs.some(e=>new RegExp('^Rango '+RK[k]+': 0<').test(e));let exp=mn>0;if(process.env.MUT==='a'&&N%8===0)exp=!exp;
   if(got!==exp)V.push(bf.id+' '+fm+' '+RK[k]+' mín '+mn+': motor '+(got?'da':'no da')+' error con 0 unidades, esperado '+(exp?'sí':'no'))}
  if(rr.cmdop){const ent=(bf.units_en||{}).cmd||[];let ix=-1;for(const x of ent){const i=D.units.findIndex(u=>!u.dup_of&&!u.retired&&base(u.name)===x.name&&(!x.title||x.title===u.title)&&u.rank==='Commander'&&!(u.kw||[]).some(q=>/^(Detachment|Entourage|Field Commander)/.test(q)));if(i>=0){ix=i;break}}
   if(ix<0){unv.push(bf.id+' '+fm+': cmdop sin carta Commander utilizable');continue}
   const [lo,hi]=rr.cmdop;for(const n of [lo-1,hi,hi+1]){if(n<0)continue;N++;const e=(Army.validate(D,A(Array(n).fill(0).map(()=>({id:ix,upgrades:[]})))).errors||[]).some(m=>/^Comandante\+Agente/.test(m));let exp=n<lo||n>hi;if(process.env.MUT==='a'&&N%8===0)exp=!exp;if(e!==exp)V.push(bf.id+' '+fm+' cmdop '+JSON.stringify(rr.cmdop)+' con '+n+': motor '+(e?'da':'no da')+' error, esperado '+(exp?'sí':'no'))}}}}
console.log('ORÁCULO 176 (mínimos de rango y cmdop de Battle Forces): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,25).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
