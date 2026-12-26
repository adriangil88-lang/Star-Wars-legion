// ORÁCULO 391: máximos y mínimos POR UNIDAD de cada Battle Force (units_en[].max/min, p.ej. «2+ Wookiee Warriors (Treetop Defenders)», 0-2 Stormtroopers, 0-4 Wet-Weather Gear).
// Para cada entrada con max: n=max copias de cada carta que la satisface NO da el error de máximo; n=max+1 SÍ. Con min: n=min-1 da error de mínimo (si min>1 o 0 copias), n=min no.
// Se cuentan solo los errores «máximo/mínimo ... en la Battle Force» del nombre de la entrada (el resto de errores —puntos, únicas, rangos— se ignoran). Las copias usan ids distintos cuando existen (versiones/duplicados).
const R0=require('path').join(__dirname,'../../');global.window=global;const D=require(R0+'data/data.json');const A=require(R0+'js/army.js');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0,unv=[];const chk=(l,ok)=>{N++;if(MUT&&(++k%6===0))ok=!ok;if(!ok)V.push(l)};
const base=n=>String(n).replace(/\s*\(CotW\)$/,'');
const FMAP={Republica:'Republic',Republique:'Republic',Empire:'Empire','Alliance Rebelle':'Rebel','Séparatiste':'Separatist'};
const errsOf=(bf,ids,extra)=>{const fac=FMAP[bf.faction]||'Mercenary';const army=Object.assign({faction:fac,format:'standard',limit:3000,battleForce:bf.id,units:ids.map(i=>({id:i,upgrades:[]}))},extra||{});return A.validate(D,army).errors};
let ent=0;
for(const bf of D.battleforces){for(const rk in bf.units_en)for(const x of bf.units_en[rk]){if(x.max===undefined&&!x.min)continue;ent++;
  const ids=D.units.map((u,i)=>({u,i})).filter(o=>!o.u.retired&&base(o.u.name)===x.name&&(!x.title||x.title===o.u.title)&&!(x.noStrike&&o.u.title==='Strike Team')).map(o=>o.i);
  if(!ids.length){unv.push(bf.id+':'+x.name);continue}
  const id=ids[0];const T=bf.id+' «'+x.name+(x.title?' ('+x.title+')':'')+'»';
  const maxE=e=>e.some(s=>s.includes(x.name+': máximo')),minE=e=>e.some(s=>s.includes(x.name+': mínimo'));
  const mandInit=bf.id==='mando'&&x.name==='Mandalorian Initiates';
  if(x.max!==undefined){
   const rep=n=>Array(n).fill(id);
   chk('X1 '+T+' '+x.max+' copias sin error de máximo',!maxE(errsOf(bf,rep(x.max))));
   chk('X2 '+T+' '+(x.max+1)+' copias con error de máximo',maxE(errsOf(bf,rep(x.max+1))));
   // variantes con otros ids de la misma entrada cuentan juntas
   if(ids.length>1){const mix=[];for(let j=0;j<x.max+1;j++)mix.push(ids[j%ids.length]);chk('X3 '+T+' '+(x.max+1)+' copias mezclando versiones: error de máximo',maxE(errsOf(bf,mix)))}}
  if(x.min){
   chk('X4 '+T+' 0 copias: error de mínimo',minE(errsOf(bf,[])));
   chk('X5 '+T+' '+x.min+' copias: sin error de mínimo',!minE(errsOf(bf,Array(x.min).fill(id))));
   if(x.min>1)chk('X6 '+T+' '+(x.min-1)+' copias: error de mínimo',minE(errsOf(bf,Array(x.min-1).fill(id))))}}}

// --- contraste independiente con el PDF de Battle Forces (bf_unitlim_pdf.json: patrones «0-2 Nombre» / «2+ Nombre» extraídos del texto del PDF) ---
{const P=require('./bf_unitlim_pdf.json');const NORM=n=>n.replace(/\s+(Special Forces|Heavy|Support|Flier|Special)$/,'').replace(/^Commander and Operative$/,'').replace('Wet Weather','Wet-Weather').replace('Saber-class','Saber-Class').replace(/^B2 Battle/,'B2 Super Battle').replace(/\. 0-2 B2.*$/,'').replace(/^B1 Battle Droids\..*/,'B1 Battle Droids');
 const RANKW=/^(Commander|Corps|Heavy|Support|Operative|Special Forces|Special)$/;
 const pdf=[];for(const o of P){let n=NORM(o.name);if(!n||RANKW.test(n))continue;pdf.push({name:n,min:o.min,max:o.max})}
 // B1/B2 en una sola línea: añadir B2 explícito si se fusionó
 if(!pdf.some(x=>x.name==='B2 Super Battle Droids')&&P.some(o=>/B1 Battle Droids\. 0-2 B2/.test(o.name)))pdf.push({name:'B2 Super Battle Droids',min:0,max:2});
 const dat=[];for(const bf of D.battleforces)for(const rk in bf.units_en)for(const x of bf.units_en[rk])if(x.max!==undefined||x.min)dat.push({name:(x.title&&x.name==='Wookiee Warriors')?x.name+' ('+x.title+')':x.name,min:x.min||0,max:x.max===undefined?null:x.max});
 const key=o=>o.name.toLowerCase()+'|'+o.min+'|'+o.max;const pk=pdf.map(o=>({name:o.name,min:o.min,max:o.max===undefined?null:o.max}));
 // el PDF repite entradas (p11 dos veces): comparar como CONJUNTOS de claves
 const dS=new Set(dat.map(key)),pS=new Set(pk.map(key));
 for(const x of pS)chk('Z1 PDF→datos: «'+x+'» existe en data.json',dS.has(x));
 for(const x of dS)if(!/^jedi knight general\|1\|1$/.test(x))chk('Z2 datos→PDF: «'+x+'» existe en el PDF',pS.has(x));}
console.log('ORÁCULO 391 (máx/mín por unidad de BF: '+ent+' entradas) : '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,25).forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: '+(unv.length+2)+' (custclone «Jedi Knight General (required)» 1-1 no se contrasta con patrón numérico del PDF; los valores max/min proceden de data.json traducido de las hojas de BF, no se releen de los PDFs aquí; Mandalorian Initiates con Children of the Watch exento; entradas sin carta: '+unv.join(',')+')');
