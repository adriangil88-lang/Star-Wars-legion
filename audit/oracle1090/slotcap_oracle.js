/* ORÁCULO 1090: capacidad de ranuras en army.validate (reglamento "Upgrade Cards": una unidad no puede equipar más mejoras de un tipo que ranuras de ese tipo tiene su carta; no puede equipar dos copias de la misma mejora). Para cada unidad no retirada y cada tipo de mejora: con cap+1 mejoras de ese tipo (nombres distintos, sin retiradas) validate debe emitir «ranuras» (salvo ranuras ampliadas por mejoras); con una mejora de un tipo con cap 0 debe emitir «ranuras»; con la misma mejora dos veces debe emitir «repetida». LÍMITE: el cómputo de ranuras extra (mejoras que añaden ranuras) se excluye eligiendo mejoras sin texto de ranura adicional. */
const path=require('path'),J=path.resolve(__dirname,'../../js');const D=require(path.resolve(__dirname,'../../data/data.json'));const A=require(J+'/army.js');
const MUT=process.env.MUT==='a';let n=0;const viol=[];const chk=(m,ok)=>{n++;if(MUT&&n%(+process.env.MOD||7)===0)ok=!ok;if(!ok)viol.push(m)};
const FAC={REBEL:'Rebel',EMPIRE:'Galactic Empire',REPUBLIC:'Republic',SEPARATIST:'Separatist'};
const plain=D.upgrades.filter(x=>!x.retired&&!/slot|additional|extra/i.test(x.txt||''));
const types=[...new Set(plain.map(x=>x.type))];
const U=D.units.filter(x=>!x.dup_of&&!x.retired&&FAC[x.faction]);
let cnt=0;
for(const u of U){const cap=u.upgrades||{};
 for(const t of types){const c=cap[t]||0;const ps=plain.filter(x=>x.type===t);const seen=new Set(),pick=[];for(const x of ps){if(!seen.has(x.name)){seen.add(x.name);pick.push(x.i)}if(pick.length>c)break}
  if(pick.length<c+1)continue;if(c+1>8)continue;cnt++;
  const r=A.validate(D,{format:'standard',limit:100000,faction:FAC[u.faction],units:[{id:u.id,upgrades:pick}]});
  chk(u.name+' #'+u.id+' '+t+': '+(c+1)+' mejoras con '+c+' ranuras → error de ranuras',(r.errors||[]).some(e=>/ranuras/.test(e)))}}
const u0=U.find(u=>(u.upgrades||{}).Gear>0)||U[0];const g=plain.find(x=>x.type==='Gear');
const r2=A.validate(D,{format:'standard',limit:100000,faction:FAC[u0.faction],units:[{id:u0.id,upgrades:[g.i,g.i]}]});chk('misma mejora dos veces → repetida',(r2.errors||[]).some(e=>/repetida/.test(e)));
console.log('ORÁCULO 1090 (capacidad de ranuras): '+n+' comprobaciones');console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,25).forEach(v=>console.log(v));
