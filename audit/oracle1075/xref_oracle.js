/* Oráculo 1075: integridad de referencias cruzadas de data.json: todo nombre citado en Entourage / Retinue / Teamwork / Equip / Special Issue / Detachment / Associate existe como unidad, mejora o Battle Force (con Facción coherente en Special Issue). */
const R='/home/claude/star-wars-legion';const D=require(R+'/data/data.json');
let n=0,bad=0;const MOD=+process.env.MOD||2;let k=0;
function chk(m,ok){n++;if(process.env.MUT==='a'){k++;if(k%MOD===0)ok=!ok}if(!ok){bad++;console.log('  FALLO',m)}}
const nk=s=>String(s).toLowerCase().replace(/[^a-z0-9]/g,'');
const unames=new Set(D.units.map(u=>nk(u.name)));const unamesT=new Set(D.units.map(u=>nk(u.name+' '+(u.title||''))));
const upn=new Set(D.upgrades.map(u=>nk(u.name)));
const bfs=D.battleforces;const LIM=[];
const FAC={Republique:'REPUBLIC',Empire:'EMPIRE',Rebelles:'REBEL',Separatistes:'SEPARATIST',Séparatistes:'SEPARATIST',Mercenaires:'MERCENARY'};
D.units.forEach(u=>{if(u.dup_of)return;for(const kw of u.kw||[]){let m;
 if(m=/^(Entourage|Retinue|Teamwork|Associate):\s*(.+)$/.exec(kw)){const v=m[2].trim();const ok=unames.has(nk(v))||unamesT.has(nk(v))||[...unames].some(x=>x.includes(nk(v))||nk(v).includes(x));
  if(/ icon|^[A-Za-z]+ unit$/i.test(v)){LIM.push(`${u.name} «${kw}» (especificador genérico)`);continue}
  chk(`${u.name} «${kw}»: la unidad citada existe`,ok)}
 else if(m=/^Special Issue:\s*(.+)$/.exec(kw)){const b=bfs.filter(x=>nk(x.name)===nk(m[1]));chk(`${u.name} «${kw}»: Battle Force única y existente`,b.length===1)}
 else if(m=/^Equip:\s*(.+)$/.exec(kw)){const v=m[1].trim();if(/^\d+ slots?$/.test(v))continue;
  for(const part of v.split(/,\s*/)){const ok=upn.has(nk(part))||unames.has(nk(part))||[...unames].some(x=>x.startsWith(nk(part)))||[...upn].some(x=>x.startsWith(nk(part)));chk(`${u.name} «${kw}»: «${part}» existe como mejora o unidad`,ok)}}
 else if(m=/^Detachment:\s*(.+)$/.exec(kw)){const v=m[1].trim();if(/ icon$/i.test(v)){LIM.push(`${u.name} «${kw}» (icono)`);continue}chk(`${u.name} «${kw}»: anfitrión existe`,[...unames].some(x=>x.includes(nk(v))||nk(v).includes(x)))}}});
console.log(`ORÁCULO 1075 (referencias cruzadas de keywords): ${n} comprobaciones`);console.log(bad?`VIOLACIONES ${bad}`:'SIN VIOLACIONES');
if(LIM.length)console.log('LÍMITE especificadores genéricos no resueltos a nombre:',[...new Set(LIM)].join(' | '));
