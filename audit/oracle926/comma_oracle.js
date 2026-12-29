// ORÁCULO 926: todo keyword de unidad con COMA interna pertenece a una familia cuyo troceo está cubierto por un oráculo de comportamiento (clase del bug 197). Familias con coma: Immune (oráculo 630: immX divide en palabras clave), Weak Point (914: varios arcos), AI (acciones libres), Independent («Aim 1 or Dodge 1»), Equip/Mercenary/Retinue/Coordinate/This Is the Way (listas de nombres/iconos/acciones). Si aparece una familia nueva con coma, salta.
const R='/home/claude/star-wars-legion/',fs=require('fs');const D=require(R+'data/data.json');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const COV={'Immune':'630','Weak Point':'914','AI':'acciones libres (cardcmd)','Independent':'acciones libres','Equip':'texto de ranura (army)','Mercenary':'iconos (army)','Retinue':'484','Coordinate':'cardfx','This Is the Way':'acciones','Special Issue':'army','Repair':'cardfx','Eyes on the Prize':'acciones'};
const fams=new Map();D.units.forEach(u=>{if(u.dup_of)return;(u.kw||[]).forEach(k=>{if(!/,/.test(k))return;const f=k.replace(/(\s+\d+)?:.*$/,'').trim();tick('coma');if(!fams.has(f))fams.set(f,[]);fams.get(f).push(u.name)})});
for(const [f,us] of fams)chk('familia con coma «'+f+'» ('+us[0]+') tiene cobertura asignada',!!COV[f]);
/* Immune compuesto: el motor lo divide (attack.js immX) */
const src=fs.readFileSync(R+'js/attack.js','utf8');chk('attack.js divide «Immune: A, B, C» en palabras clave (immX)',/immX=k=>/.test(src)&&/split\(\/,\\s\*\/\)/.test(src));
chk('attack.js divide los arcos de Weak Point con coma',/Weak Point\(\?: \(\\d\+\)\)\?: \(\.\+\)\$\/\.exec\(k\);if\(!m\)continue;const arcs=m\[2\]\.split/.test(src));
chk('attack.js: Fixed con varios arcos usa cualquiera (bug 197)',/arcs\.some\(ar=>inArc/.test(src));
console.log('ORÁCULO 926 (keywords con coma) : '+nchk+' comprobaciones '+JSON.stringify(cnt)+' familias '+[...fams.keys()].join('/'));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,20).join('\n'):'SIN VIOLACIONES');
