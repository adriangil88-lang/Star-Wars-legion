/* Oráculo 1072: especificadores de texto libre de Coordinate/Direct frente a coordMatch (conjunto esperado calculado desde type/faction/name/kw de data.json) */
const R='/home/claude/star-wars-legion';const D=require(R+'/data/data.json');const CF=require(R+'/js/cardfx.js');
let n=0,bad=0;const MOD=+process.env.MOD||2;let k=0;
function chk(m,ok){n++;if(process.env.MUT==='a'){k++;if(k%MOD===0)ok=!ok}if(!ok){bad++;console.log('  FALLO',m)}}
const lc=s=>String(s||'').toLowerCase().trim();
const hasAI=d=>(d.kw||[]).some(x=>/^AI\b/i.test(x));
const EXP={
 'mandalorian unit':d=>/mandalorian/i.test(d.type),
 'mandalorian-icon unit':d=>/mandalorian/i.test(d.type),
 'emplacement trooper':d=>lc(d.type)==='emplacement trooper',
 'vehicle':d=>/vehicle$/i.test(d.type.trim()),
 'imperial unit':d=>d.faction==='EMPIRE',
 'imperial mudtroopers':d=>lc(d.name)==='imperial mudtroopers',
 'trooper unit':d=>/trooper$/i.test(d.type.trim()),
 'clone trooper infantry':d=>lc(d.name)==='clone trooper infantry',
 'clone trooper unit':d=>lc(d.type)==='clone trooper',
 'geonosian warriors':d=>lc(d.name)==='geonosian warriors',
 'flying vehicle':d=>lc(d.type)==='flying vehicle',
 'droid trooper':d=>/droid trooper$/i.test(d.type.trim()),
 'droid trooper, vehicle':d=>/droid trooper$/i.test(d.type.trim())||/vehicle$/i.test(d.type.trim()),
 'ai unit':d=>hasAI(d),
 'droid trooper unit':d=>/droid trooper$/i.test(d.type.trim())};
const specs=new Set();for(const u of D.units)for(const x of u.kw||[]){const m=/^(Coordinate|Direct):\s*(.+)$/.exec(x);if(m)specs.add(m[2])}
let lim=[];const LIMN=new Set();
for(const sp of specs){const f=EXP[lc(sp)];if(!f){lim.push(sp);continue}
 D.units.forEach((d,i)=>{if(d.dup_of)return;if(/^mandalorian/i.test(sp)&&!/mandalorian/i.test(d.type)&&/mandalorian/i.test(d.name)){LIMN.add(d.name);return}/* Rulebook 2630-2702: Heavy Droid Trooper = Heavy Trooper Y Droid Trooper */const got=!!CF.coordMatch(D,{def:i,kwAdd:[],kwLost:[],upgrades:[]},sp);chk(`${sp} vs ${d.name} (${d.faction}/${d.type}) esperado ${f(d)} motor ${got}`,got===f(d))})}
console.log(`ORÁCULO 1072 (Coordinate/Direct especificadores): ${n} comprobaciones`);
console.log(bad?`VIOLACIONES ${bad}`:'SIN VIOLACIONES');
if(LIMN.size)console.log('LÍMITE «Mandalorian unit/icon» para unidades solo con «Mandalorian» en el nombre y tipo Trooper (sin fuente del icono):',[...LIMN].join(', '));
if(lim.length)console.log('LÍMITE especificadores sin oráculo:',lim.join(' | '));
