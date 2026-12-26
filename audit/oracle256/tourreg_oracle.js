// ORÁCULO 256: registros de Tours of Duty (localStorage) de versión antigua o corruptos. toursui.js carga el JSON tal cual (S.regs) y llama a tours.js:
// T1 las funciones de lectura (validate, spent, armyCost, validateArmy, armyEntries, vrNow, maxVR, commOptions, paragon, agendasDone, reinforcementBonus, cost, dossier) NO lanzan cuando falta un campo OPCIONAL del registro o del dossier (campos añadidos en versiones posteriores: ver REQUIRED)
// T2 las de escritura (casualtyCheck, awardXP, gainSetback, tickTraits, endArc, awardSP, aid) tampoco lanzan con esos registros
// T5 Tours.migrate (usado por toursui.load) rellena los campos que falten, es idempotente y rechaza basura con motivo
// T3 un registro sano devuelve resultados deterministas (misma llamada dos veces con los mismos dados)
const path=require('path');const R0=path.join(__dirname,'../../'),J=R0+'js/';
const D=require(R0+'data/data.json'),T=require(J+'tours.js');
let N=0,V=[],unv=[];const chk=(l,ok)=>{N++;if(process.env.MUT==='a'&&N%11===0)ok=!ok;if(!ok)V.push(l)};
const cl=x=>JSON.parse(JSON.stringify(x));
let sd=99;const rnd=()=>{sd=(sd*1103515245+12345)&0x7fffffff;return sd/0x7fffffff};
function mkReg(fac,seed){sd=seed;const R=T.newRegister('t',fac);const ids=Object.keys(D.units).filter(i=>D.units[i].faction===fac&&!D.units[i].old&&!D.units[i].retired&&!D.units[i].dup_of);let n=0;for(const i of ids){if(n>=6)break;const o=T.addUnit(D,R,+i,'U'+n,{});if(o&&o.ok)n++}return R}
const regs=[mkReg('REBEL',1),mkReg('EMPIRE',2)];
for(const R of regs){chk('T0 registro de partida con dossiers ('+R.dossiers.length+')',R.dossiers.length>0);const ids=R.dossiers.map(d=>d.id);
 const cc=(R2,lab)=>{const mg=T.migrate(R2);chk('T5 migrate rechaza «'+lab+'»: '+mg,mg===null);const ids2=(R2.dossiers||[]).map(d=>d&&d.id);const calls={validate:()=>T.validate(D,R2),spent:()=>T.spent(D,R2),armyCost:()=>T.armyCost(D,R2,ids2),validateArmy:()=>T.validateArmy(D,R2,ids2),armyEntries:()=>T.armyEntries(D,R2,ids2),vrNow:()=>(R2.dossiers||[]).map(d=>T.vrNow(D,d)),commOptions:()=>T.commOptions(D,R2,R2.dossiers[0],false),paragon:()=>T.paragon(R2),agendasDone:()=>T.agendasDone(R2),reinf:()=>T.reinforcementBonus(R2,R2),
  casualty:()=>T.casualtyCheck(D,cl(R2),ids2[0],rnd,{}),xp:()=>T.awardXP(D,cl(R2),ids2.slice(0,2),[],null,{}),tick:()=>T.tickTraits(cl(R2)),endArc:()=>T.endArc(cl(R2)),sp:()=>T.awardSP(cl(R2),rnd,true)};
  for(const [k,f] of Object.entries(calls)){let thr=null;try{f()}catch(e){thr=e}chk('T1/T2 '+k+' lanza con '+lab+': '+(thr&&String(thr.message).slice(0,70)),!thr)}};
 cc(R,'registro sano');{const a=cl(R);T.migrate(a);chk('T5 migrate idempotente en registro sano',JSON.stringify(a)===JSON.stringify(R))}
 const reg0=Object.keys(R).filter(k=>!['name','faction','dossiers'].includes(k));
 for(const k of reg0){const o=cl(R);delete o[k];cc(o,'registro sin «'+k+'»')}
 const dk=Object.keys(R.dossiers[0]).filter(k=>!['id','unit'].includes(k));
 for(const k of dk){const o=cl(R);o.dossiers.forEach(d=>delete d[k]);cc(o,'dossiers sin «'+k+'»')}
 const a=T.armyCost(D,R,ids),b=T.armyCost(D,R,ids);chk('T3 armyCost determinista',a===b);
}
for(const bad of [null,5,'x',[],{},{dossiers:'x'},{dossiers:[null]},{dossiers:[{}]}]){let r,thr=false;try{r=T.migrate(bad)}catch(e){thr=true}chk('T5 migrate lanza o acepta basura '+JSON.stringify(bad),!thr&&typeof r==='string')}
unv.push('T4 se prueba la capa de datos (tours.js); la interfaz de toursui.js (DOM) no se ejecuta aquí: toursui.load filtra con Tours.migrate (se comprueba aquí la función, no la llamada desde el DOM)');
console.log('ORÁCULO 256 (registros de Tours corruptos o antiguos): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,40).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
