/* Oráculo 1076: TODA mejora cuyo texto diga «This unit gains <kw>[, <kw> and <kw>]» debe dar esas keywords a la unidad equipada (Attack.ukw). */
const R='/home/claude/star-wars-legion',J=R+'/js';const D=require(R+'/data/data.json');
const E=require(J+'/testprio.js')(require(J+'/state.js'));const A=require(J+'/attack.js');
let n=0,bad=0;const MOD=+process.env.MOD||2;let k=0;
function chk(m,ok){n++;if(process.env.MUT==='a'){k++;if(k%MOD===0)ok=!ok}if(!ok){bad++;console.log('  FALLO',m)}}
const LIM=[];const faction={REBEL:'REBEL',EMPIRE:'EMPIRE',REPUBLIC:'REPUBLIC',SEPARATIST:'SEPARATIST',MERCENARY:'MERCENARY'};
const tr=D.units.findIndex(u=>u.name==='Stormtroopers'&&!u.dup_of);
const slots=(u,type)=>{const s=u.upgrades||{};return Object.keys(s).find(x=>x.toLowerCase()===String(type).toLowerCase())};
D.upgrades.forEach((up,ui)=>{if(up.retired||up.dup_of)return;const t=up.txt||'';const m=/This unit gains ([^.]+)\./i.exec(t);if(!m)return;
 let lst=m[1].replace(/\s+and\s+/gi,', ').split(/,\s+(?![^()]*\))/).map(s=>s.trim().replace(/[,;]+$/,'')).filter(Boolean).filter(g=>{const ok=/^[A-Z][A-Za-z'’ -]*(?: (?:\d+|X))?(?:: [A-Za-z0-9 ]+)?$/.test(g)&&!/\b(token|icon|slot|upgrade|Round|Cache|Surge)\b/i.test(g);if(!ok)LIM.push(`${up.name} «${g}» (no es keyword simple)`);return ok});
 /* sin condiciones de texto («if», «while», «when», «during», «at the»...) */
 if(/Cache:/.test(m[1])){LIM.push(`${up.name} (Cache)`);return}
 if(/\b(if|while|when|during|until|may|once|at the|after|before|instead|each)\b/i.test(m[1])){LIM.push(`${up.name} «${m[1]}» (condicional)`);return}
 /* unidad host: primera sin dup con ranura del tipo y facción compatible */
 const only=(/^(.+?) Only\./i.exec(t)||[])[1];
 const host=D.units.findIndex(u=>!u.dup_of&&slots(u,up.type)&&(!only||only.split(/ or /).some(o=>u.name.toLowerCase().includes(o.trim().toLowerCase().replace(/ unit$/,'')))) &&(!up.factions||!up.factions.length||up.factions.includes(u.faction)));
 if(host<0){LIM.push(`${up.name} (sin unidad anfitriona automática)`);return}
 let S;try{S=E.newGame(D,[{faction:D.units[host].faction,units:[{id:host,upgrades:[ui]}],hand:[]},{faction:'EMPIRE',units:[{id:tr,upgrades:[]}],hand:[]}],3,{})}catch(e){LIM.push(`${up.name} (newGame: ${e.message})`);return}
 const id=Object.keys(S.units).find(x=>S.units[x].owner===0);const ks=A.ukw(D,S.units[id]).map(x=>x.toLowerCase());
 for(const g of lst){const g1=g.toLowerCase().replace(/\s+/g,' ').replace(/^the keyword /,'');chk(`${up.name} → ${D.units[host].name}: gana «${g}»`,ks.includes(g1)||ks.some(x=>x.replace(/\s+/g,' ')===g1))}
});
console.log(`ORÁCULO 1076 (This unit gains … en mejoras): ${n} comprobaciones`);console.log(bad?`VIOLACIONES ${bad}`:'SIN VIOLACIONES');
if(LIM.length)console.log(`LÍMITE ${LIM.length} mejoras no cubiertas aquí:`,LIM.slice(0,25).join(' | '));
