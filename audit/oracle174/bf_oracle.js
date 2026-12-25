// ORÁCULO 174: Battle Forces (army.js) frente a su propia hoja de datos (units_en): cada unidad listada existe y es admitida; las no listadas se rechazan; max+1 copias → error de máximo; min no cumplido → error de mínimo
const path=require('path'),fs=require('fs');const J=path.join(__dirname,'../../js/');const D=JSON.parse(fs.readFileSync(J+'../data/data.json'));const Army=require(J+'army.js');
let V=[],N=0,unv=[];const base=n=>String(n).replace(/\s*\(CotW\)$/,'');
const errsOf=a=>{const R=Army.validate(D,a);return R.errors||[]};
for(const bf of D.battleforces){if(!bf.units_en){unv.push(bf.id+': sin units_en (lista de unidades no verificable por este oráculo)');continue}
 const ent=[];for(const rk in bf.units_en)for(const e of bf.units_en[rk])ent.push(e);
 const fac=({'Republica':'Republic','République':'Republic','Empire':'Empire','Alliance Rebelle':'Rebel','Séparatiste':'Separatist'})[bf.faction];
 const find=x=>D.units.findIndex(u=>!u.dup_of&&!u.retired&&base(u.name)===x.name&&(!x.title||x.title===u.title)&&!(x.noStrike&&u.title==='Strike Team'));
 const army=(ids,fm)=>({faction:fac,battleForce:bf.id,format:fm||'standard',units:ids.map(id=>({id,upgrades:[]})),traits:{}});
 for(const x of ent){const i=find(x);N++;if(i<0){V.push(bf.id+': «'+x.name+(x.title?' / '+x.title:'')+'» está en la lista de la BF pero no existe en data.units');continue}
  let e=errsOf(army([i])).filter(m=>/no está permitida/.test(m));if(process.env.MUT==='a'&&N%9===0)e=['x'];
  if(e.length)V.push(bf.id+': «'+x.name+'» listada pero el motor la rechaza: '+e[0]);
  if(x.max!==undefined){let e2=errsOf(army(Array(x.max+1).fill(i))).filter(m=>/máximo/.test(m)&&m.includes(x.name));if(process.env.MUT==='a'&&N%7===0)e2=[];if(!e2.length)V.push(bf.id+': «'+x.name+'» con '+(x.max+1)+' copias: el motor no da error de máximo ('+x.max+')')}
  if(x.min){let e3=errsOf(army([])).filter(m=>/mínimo/.test(m)&&m.includes(x.name));if(!e3.length)V.push(bf.id+': «'+x.name+'» mínimo '+x.min+' no exigido con 0 copias')}}
 // una unidad de la facción que NO esté en la lista debe rechazarse
 const listed=new Set(ent.map(x=>base(x.name)));const o=D.units.findIndex(u=>!u.dup_of&&!u.retired&&!u.old&&!listed.has(base(u.name))&&String(u.faction).toUpperCase()===String(fac).toUpperCase()&&!(u.kw||[]).some(k=>/^Special Issue/.test(k))&&!(u.kw||[]).some(k=>/^Mercenary/.test(k)));
 if(o>=0){N++;const e=errsOf(army([o])).filter(m=>/no está permitida/.test(m));if(!e.length)V.push(bf.id+': «'+D.units[o].name+'» no está en la lista y el motor la admite')}}
console.log('ORÁCULO 174 (Battle Forces: listas de unidades): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,25).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
