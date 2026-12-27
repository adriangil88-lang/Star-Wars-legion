// ORÁCULO 422: COBERTURA DE PALABRAS CLAVE Y CARTAS EN EL MOTOR + TESTS. (A) Cada palabra clave base (sin número, sin «: …» ni paréntesis) que lleva alguna unidad y
//  que NO está en la lista de las que no tienen efecto mecánico debe aparecer como literal en el código del motor (js/*.js sin tests) —si no, no está implementada—.
//  (B) Cada una debe aparecer también en algún test/oráculo (js/*.test.js o audit/**) —si no, ninguna prueba la ejerce—. (C) Cada mejora con texto (txt) cuyo nombre aparece en
//  data.upgrades se busca por nombre en el motor (cardfx/cardcmd/attack/state/cards/cardsec/tfx/mission...) y se informa si no hay NINGUNA referencia (posible mejora sin efecto).
const fs=require('fs'),path=require('path');const R0=path.join(__dirname,'../../');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%7===0))ok=!ok;if(!ok)V.push(l)};
const D=require(R0+'data/data.json');
const rd=f=>fs.readFileSync(f,'utf8');
const eng=fs.readdirSync(R0+'js').filter(f=>f.endsWith('.js')&&!/\.test\.js$/.test(f)).map(f=>rd(R0+'js/'+f)).join('\n');
function walk(d,o=[]){for(const f of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,f.name);if(f.isDirectory()){if(!/node_modules|\.git/.test(f.name))walk(p,o)}else if(/\.js$/.test(f.name))o.push(p)}return o}
const tst=[...fs.readdirSync(R0+'js').filter(f=>/\.test\.js$/.test(f)).map(f=>R0+'js/'+f),...walk(R0+'audit').filter(f=>!/oracle422/.test(f))].map(rd).join('\n');
const base=s=>String(s).replace(/\s*\(.*\)\s*$/,'').replace(/:.*$/,'').replace(/\s+(\d+|X)\s*$/,'').trim();
const kws=new Map();for(const u of D.units)for(const x of (u.kw||[])){const b=base(x);if(b)kws.set(b,(kws.get(b)||0)+1)}
const KG=[];const GAP=['Scouting Party','Advanced Targeting','Vaapad Mastery','Wheel Mode'];let uncodeKw=[],untestKw=[];
for(const [b,n] of kws){const inE=eng.includes(b)||eng.includes(b.replace(/'/g,'.'))||eng.includes(b.replace(/'.*/,'.')),inT=tst.includes(b);chk('A palabra clave «'+b+'» ('+n+' unidades) no aparece en el código del motor',inE);if(!inT&&GAP.includes(b)){KG.push(b)}else chk('B palabra clave «'+b+'» ('+n+' unidades) no aparece en ningún test/oráculo (y no está en la lista de huecos conocidos)',inT);if(!inE)uncodeKw.push(b);if(!inT)untestKw.push(b)}
let noRef=[],tot=0;for(const up of D.upgrades){if(!up.txt||!up.name)continue;if(up.retired)continue;tot++;const nm=up.name.replace(/\s*\(.*\)\s*$/,'').trim();if(nm.length<4)continue;const inE=eng.includes(nm);if(!inE)noRef.push(up.name)}
console.log('ORÁCULO 422 (cobertura de palabras clave y mejoras) : '+N+' comprobaciones, '+kws.size+' palabras clave, '+tot+' mejoras con texto');
console.log('mejoras con texto sin ninguna mención por nombre en el motor (informativo, muchas son genéricas/datos): '+noRef.length);
console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,40).forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: '+(2+KG.length)+' (HUECOS CONOCIDOS sin ninguna prueba que los ejerza: '+KG.join(', ')+'; la mención literal no prueba que el efecto sea correcto, solo que existe código/prueba con ese nombre; mejoras sin mención por nombre pueden implementarse por texto genérico de datos)');
if(process.env.LIST)console.log(noRef.join(' | '));
