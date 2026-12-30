(function(root){
const FAC={REBEL:'Rebel',EMPIRE:'Empire',REPUBLIC:'Republic',SEPARATIST:'Separatist',MERCENARY:'Mercenary'};
const ALIGN={Rebel:'Light',Republic:'Light',Empire:'Dark',Separatist:'Dark'};
const FORMATS={
 standard:{label:'Estándar',max:1000,default:800,ranks:{Commander:[1,2],Operative:[0,2],Corps:[3,6],'Special Forces':[0,3],Support:[0,3],Heavy:[0,2],Flier:[0,2]}},
 skirmish:{label:'Escaramuza',max:500,default:500,ranks:{Commander:[1,1],Operative:[0,1],Corps:[2,4],'Special Forces':[0,2],Support:[0,2],Heavy:[0,1]}},
 recon:{label:'Recon',max:600,default:600,ranks:{Commander:[1,1],Operative:[0,1],Corps:[2,4],'Special Forces':[0,2],Support:[0,2],Heavy:[0,1]}}
};
const BFRANK={cmd:'Commander',op:'Operative',corps:'Corps',sf:'Special Forces',sup:'Support',hv:'Heavy',fl:'Flier'};
const ALIAS={'Jedi Knight Genral':'Jedi Knight General','AA5 Speeder Truck':'A-A5 Speeder Truck','WLO-5 Speeder Truck':'WLO-5 Speeder Tank','Din Djarin (CoTW)':'Din Djarin (CotW)','Imperial Royal Guards':'Royal Guards'};
const norm=s=>(s||'').trim();
const facOf=u=>FAC[u.faction]||u.faction;
const mercF=u=>{const k=(u.kw||[]).find(k=>/^Mercenary: (Rebel|Republic|Empire|Separatist)/i.test(k));if(!k)return null;const m=k.replace(/^Mercenary: /i,'').replace(/ icons?$/i,'');return m.split('/').map(x=>x.trim())};
const facAllows=(u,f)=>u.facs?u.facs.includes(f):facOf(u)===f; // facs = facciones de la familia de cartas (dup_of): decide en qué ejércitos entra la unidad
const mercAllows=(u,f)=>{if(u.facs)return u.facs.includes(f);const m=mercF(u);return !m||m.includes(f)};
const isMerc=u=>(u.kw||[]).some(k=>/^Mercenary/i.test(k))||u.faction==='MERCENARY';
function typeMatch(u,t){const ut=norm(u.type);return ut===t||(t==='Trooper'&&/Trooper$/.test(ut))||(t==='Vehicle'&&/Vehicle$/.test(ut))||(ut==='Heavy Droid Trooper'&&(t==='Droid Trooper'||t==='Heavy Trooper'))}
let _strictMerc=false,_alignBf=null;
function unitMatches(u,m){ // m = {faction,unit,alignment,type,rank,slot}
 if(!m)return true;
 if(m.faction&&!m.faction.includes(facOf(u))&&!(isMerc(u)&&false))return false;
 if(m.faction&&_strictMerc&&isMerc(u))return false; // reglamento: un Mercenary «no se considera parte de la Facción del ejército» (fuera de Fuerzas de Batalla mercenarias)
 if(m.alignment){ // Mercenary en una Battle Force: Shadow Collective está alineada con el Lado Oscuro (hoja de Battle Forces); Ohnaka Gang y Mandalorian Clans eligen Lado Oscuro/Luminoso al montar, así que admiten ambos
  if(isMerc(u)&&_alignBf){if(_alignBf==='shadow'){if(!m.alignment.includes('Dark'))return false}else if(!/^(ohnaka|mando)$/.test(_alignBf)&&!m.alignment.includes(ALIGN[facOf(u)]))return false}
  else if(!m.alignment.includes(ALIGN[facOf(u)]))return false}
 if(m.unit&&!m.unit.some(n=>{n=ALIAS[n]||n;return n.toLowerCase()===u.name.toLowerCase()||(/^(Vehicle|Droid Trooper)$/.test(n)&&typeMatch(u,n))}))return false;
 if(m.title&&!m.title.some(t=>String(u.title||'').toLowerCase()===t.toLowerCase()))return false;
 if(m.type&&!m.type.some(t=>typeMatch(u,t)))return false;
 if(m.rank&&!m.rank.includes(u.rank))return false;
 if(m.kw&&!m.kw.some(k=>(u.kw||[]).some(x=>String(x).toLowerCase().startsWith(k.toLowerCase()))))return false;
 if(m.def&&!m.def.includes(u.defense))return false;
 if(m.slot&&!m.slot.every(s=>(u.upgrades||{})[s]))return false;
 return true;}
const IRRX=['TX-225 GAVw Occupier Tank','WLO-5 Speeder Tank','LAAT/LE Patrol Transport']; // Irregulars: estas unidades cambian su Facción a Rebel Alliance
const irrF=(bfid,u)=>bfid==='irreg'&&IRRX.includes(u.name)?Object.assign({},u,{faction:'REBEL'}):u;
const A224X=['Academy Trained','Defend in Depth','Platoon Commander','Tip of the Spear']; // 224th Armored Division: 1 copia adicional de cada una
function effAff(u,ups){let a=u.aff||null;
 for(const x of(ups||[])){const m=/^(Clan Kryze|Clan Wren|Clan Saxon|Children of the Watch|Black Sun Crew|Pyke Syndicate Crew)$/.exec(x||'');if(m)a=m[1]==='Black Sun Crew'?'Black Sun':m[1]==='Pyke Syndicate Crew'?'Pyke Syndicate':m[1]}
 if(!a&&/^Mandalorian (Warriors|Initiates)/.test(u.name))a='Creedless';return a}
const CLONE_TRAITS={bat:['Assault','Garrison','Scout'],jedi:['Decisive','Patient','Wise'],vet:['Armored Support','Elite Repulsor Crews','Forward Observers','Hand Picked','Reinforced','Superior ARC Training']};
// Unidades que cada Rasgo añade a las unidades permitidas (BattleForces.pdf pp.7-8)
const CLONE_ADD={'Assault':['Arc Troopers'],'Garrison':['ARF Troopers'],'Scout':['LAAT/LE Patrol Transport','BARC Speeder'],'Armored Support':['Saber-Class Tank'],'Elite Repulsor Crews':['LAAT/LE Patrol Transport','BARC Speeder'],'Forward Observers':['ARF Troopers'],'Hand Picked':['Clone Commandos'],'Superior ARC Training':['Arc Troopers']};
function traitUnits(tr){const L=[];if(tr)for(const k of ['bat','jedi','vet'])for(const n of (CLONE_ADD[tr[k]]||[]))if(!L.includes(n))L.push(n);return L}
const BFONLY={'212th Attack Battalion':'212','501st Legion':'501','Blizzard Force':'blizzard','Bright Tree Village':'brighttree','Echo Base Defenders':'echo','Experimental Droids':'expdroids','Imperial Remnant':'remnant','Mandalorian Clans':'mando','Ohnaka Gang':'ohnaka','Rapid Interdiction Force':'rrf','Separatist Invasion':'sepinv','Shadow Collective':'shadow','Stormtrooper Battalion':'stormbn','Tempest Force':'tempest','Wookiee War Grove':'wookiee','Custom Clone Battalion':'custclone','224th Armored Division':'a224'};
function upgradeAllowed(up,u,nanny,upNames,bfid,creed){_alignBf=bfid||null;_strictMerc=!bfid&&!irrF(bfid,u).__x;u=irrF(bfid,u);
 {const t_=up.txt||'';for(const nm in BFONLY)if(t_.includes(nm+' Only')&&bfid!==BFONLY[nm])return false} // «<Battle Force> Only»: mejora exclusiva de esa Battle Force (Frontal Assault, War Grove...)
 if(bfid==='mando'&&(creed||[]).includes('Tools of the Trade')&&['Flame Projector','Jetpack Rockets','Whipcord Launcher'].includes(up.name)&&/Mandalorian Trooper/.test(u.type))return true; // Creedless: Tools of the Trade, cualquier Mandalorian Trooper aliado, ignorando restricciones
 if(bfid==='remnant'&&up.type==='Heavy Weapon'&&/Trooper$/.test(String(u.type).trim())&&!/Droid/.test(u.type)&&up.restr&&up.restr.include&&up.restr.include.unit&&up.restr.include.unit.every(n=>/^(Stormtroopers|Shoretroopers|Scout Troopers|Imperial Death Troopers)/.test(n))&&!up.restr.aff&&!(up.restr.exclude&&((up.restr.exclude.unit||[]).includes(u.name))))return true; // Imperial Remnant: ignora la restricción de las mejoras Heavy de Stormtroopers/Shoretroopers/Scout/Death Troopers

 if(nanny&&/^Grogu the Child/.test(up.name)&&u.name==='IG-11')return true; // «Nanny» Programming: un Grogu aliado gana Counterpart: IG-11
 if(/Unit with Transport Only/i.test(up.txt||'')&&!(u.kw||[]).some(k=>/^Transport/i.test(k)))return false;
 const r=up.restr; if(!r)return true;
 if(r.override&&r.override.unit&&r.override.unit.includes(u.name))return true;
 if(r.include&&!unitMatches(u,r.include))return false;
 if(r.or&&!r.or.some(m=>unitMatches(u,m)))return false;
 if(r.aff&&!r.aff.includes(effAff(u,upNames)))return false;
 if(r.exclude){const e=r.exclude;const hit=(e.unit&&e.unit.includes(u.name))||(e.type&&e.type.some(t=>typeMatch(u,t)));if(hit)return false}
 if(r.type&&!r.type.includes(u.rank))return false;
 return true;}
// army = {format, limit, faction, battleForce, units:[{id, upgrades:[upgradeId]}]}
function validate(D,army,opts){
 // ejército guardado (localStorage) corrupto o de otra versión: se rechaza con motivo en vez de lanzar excepción
 if(!army||typeof army!=='object'||Array.isArray(army)||!Array.isArray(army.units))return {ok:false,errors:['Ejército inválido: sin lista de unidades'],warnings:[],warns:[],points:0,limit:0,ranks:{}};
 if(army.format!==undefined&&army.format!==null&&!Object.prototype.hasOwnProperty.call(FORMATS,army.format))return {ok:false,errors:['Formato desconocido: '+String(army.format).slice(0,30)],warnings:[],warns:[],points:0,limit:0,ranks:{}};
 if(army.units.some(u=>!u||typeof u!=='object'||Array.isArray(u)||(u.upgrades!==undefined&&u.upgrades!==null&&!Array.isArray(u.upgrades))))return {ok:false,errors:['Ejército inválido: unidad o mejoras con formato incorrecto'],warnings:[],warns:[],points:0,limit:0,ranks:{}};
 opts=opts||{};const F=FORMATS[army.format||'standard'];const limit=army.limit||F.default;
 const errs=[],warns=[];let pts=0;const ranks={};const upNames={};const seen={};
 const bf=army.battleForce?D.battleforces.find(b=>b.id===army.battleForce):null;
 const mAff=e=>{const u=D.units[e.id];if(!u)return null;return effAff(u,(e.upgrades||[]).map(i=>D.upgrades[i]&&D.upgrades[i].name))||(/Mandalorian/.test(String(u.type)+' '+u.name)?'Creedless':null)}; // afiliación de una unidad de Mando (como cardfx.affOf)
 const mCO=(army.units||[]).filter(e=>D.units[e.id]&&['Commander','Operative'].includes(D.units[e.id].rank));
 const mAA=(army.battleForce==='mando'&&mCO.length&&mCO.every(e=>mAff(e)===mAff(mCO[0])))?mAff(mCO[0]):null; // «si todos tus Comandantes/Operativos tienen la misma Afiliación, el ejército gana sus reglas especiales»
 const mCR=mAA==='Creedless'?(army.creedless||[]):[];
 if(army.battleForce==='mando'&&mCO.length){const aset=new Set(mCO.map(mAff));const cg=(army.creedless||[]).includes('Guns for Hire')&&mAA==='Creedless';for(const e of army.units){const u=D.units[e.id];if(!u||mCO.includes(e)||(cg&&GFH.includes(u.name)))continue;const a_=mAff(e);if(!aset.has(a_))errs.push(`${u.name}: debe tener la misma Afiliación que al menos un Comandante u Operativo del ejército (${a_||'ninguna'})`)}} // Mandalorian Clans: «todas las unidades deben tener la misma Afiliación que al menos 1 Comandante u Operativo»
 const bfFaction=bf&&({Republica:'Republic','Republique':'Republic','Empire':'Empire','Alliance Rebelle':'Rebel','Séparatiste':'Separatist'}[bf.faction]);
 const faction=army.faction||bfFaction;
 if(!faction&&!(bf&&/Mercenaires/.test(bf.faction)))errs.push('Falta facción');
 if(faction==='Mercenary'&&!(bf&&/Mercenaires/.test(bf.faction)))errs.push('Un ejército Mercenario o Mandaloriano necesita una Fuerza de Batalla (Ohnaka Gang, Shadow Collective o Mandalorian Clans)');
 const bfMerc=bf&&/Mercenaires/.test(bf.faction);
 const mercCount={};const toolFree={};
 for(const e of army.units){
  const u=D.units[e.id];if(!u){errs.push('Unidad inexistente '+e.id);continue}
  if(u.retired)errs.push(u.name+': carta retirada');
  if(u.old&&!warns.includes(u.name+(u.title?' «'+u.title+'»':'')+': versión retirada, ya no existe en Legion 2.0'))warns.push(u.name+(u.title?' «'+u.title+'»':'')+': versión retirada, ya no existe en Legion 2.0');
  pts+=(army.battleForce==='mando'&&mCR.includes('Rule the Skies')&&/Flying Vehicle/.test(String(u.type))?Math.max(0,(u.points||0)-10):(u.points||0)); /* Creedless «Rule the Skies»: −10 puntos a las unidades Flying Vehicle (Hoja de Battle Forces) */{const rk_=bfRankOf(bf,u);ranks[rk_]=(ranks[rk_]||0)+1};seen[u.name]=(seen[u.name]||0)+1;
  const merc=isMerc(u);
  if(merc){mercCount[u.rank]=(mercCount[u.rank]||0)+1;if(faction&&!mercAllows(u,faction)&&!bfMerc)errs.push(`${u.name}: mercenario no disponible para ${faction}`)}
  else if(faction&&facOf(irrF(bf&&bf.id,u))!==faction&&!facAllows(u,faction)&&!bfMerc)errs.push(`${u.name}: facción ${facOf(u)} ≠ ${faction}`);
  const used={};const ups=e.upgrades||[];
  for(const uid of ups){const up=D.upgrades[uid];if(!up){errs.push('Mejora inexistente '+uid);continue}
   if(up.retired)errs.push(`${u.name}: «${up.name}» es una carta retirada`);pts+=((army.battleForce==='mando'&&mCR.includes('Tools of the Trade')&&['Flame Projector','Jetpack Rockets','Whipcord Launcher'].includes(up.name)&&!toolFree[up.name]&&(toolFree[up.name]=1))?0:(army.battleForce==='mando'&&mCR.includes('Veterans')&&up.name==='GALAAR-15 Carbines'&&/^Mandalorian Warriors/.test(u.name))?Math.max(0,(up.points||0)-5):(mAA==='Children of the Watch'&&u.name==='Mandalorian Initiates'&&up.type==='Personnel'&&up.bul)?Math.max(0,(up.points||0)-5):(army.battleForce==='wookiee'&&up.name==='Tenacity'&&u.name==='Wookiee Warriors'&&u.title==='Treetop Defenders')?0:(up.name==="Jyn's SE-14 Blaster"&&army.units.some(x=>D.units[x.id]&&D.units[x.id].name==='Jyn Erso')?Math.max(0,(up.points||0)-5):(up.points||0)));upNames[up.name]=(upNames[up.name]||0)+1;
   used[up.type]=(used[up.type]||0)+1;
   if(!upgradeAllowed(up,u,ups.some(i=>D.upgrades[i]&&D.upgrades[i].name==='"Nanny" Programming'),ups.map(i=>D.upgrades[i]&&D.upgrades[i].name),bf&&bf.id,army.creedless))errs.push(`${u.name}: «${up.name}» no permitida (restricción)`);
  }
  const extra={};for(const uid of ups){const up=D.upgrades[uid];if(!up)continue;const T=String(up.txt||'');const cond=/If this unit is a Corps unit, it gains/.test(T);if(cond&&u.rank!=='Corps')continue;
   const SL='(Heavy Weapon|Squad Leader|[A-Z][a-z]+)';for(const m of T.matchAll(new RegExp('gains (?:[^.]*? and )??(?:1|a) '+SL+'\\??(?:\\/[A-Z][a-z]+\\??)?(?: and (?:1|a) '+SL+')? upgrade (?:icon|slot)','g'))){for(const k of [m[1],m[2]])if(k)extra[k]=(extra[k]||0)+1}} // ranuras concedidas por otras mejoras
  if(e.tours&&e.tours.slots)for(const k in e.tours.slots)extra[k]=(extra[k]||0)+e.tours.slots[k]; // Tours of Duty: ranuras extra por Condecoración (Advanced Drill, Forward Patrol, Extra Equipment, Flexible Response)
  if(u.name==='IG-11'&&ups.some(i=>D.upgrades[i]&&D.upgrades[i].name==='"Nanny" Programming')){extra.Counterpart=(extra.Counterpart||0)+1} // IG-11 puede equipar «Nanny» (Programming) aunque su ficha no muestre ranura Programming
  if(bf&&bf.id==='custclone'&&army.traits&&army.traits.vet==='Reinforced'&&u.rank==='Corps'&&/Trooper$/.test(String(u.type).trim()))extra.Personnel=(extra.Personnel||0)+1; // Reinforced: +1 icono Personnel a los Trooper Corps aliados
  for(const uid of ups){const up=D.upgrades[uid];if(up&&/even (?:if|though) they do not have a/i.test(up.txt||'')&&(()=>{const sp=/(?:^|\.\s+)(?!Units\b)((?:[A-Z0-9][\w-]*\s?)+?) units? (?:can|may) equip this card even (?:if|though)/.exec(up.txt||'');return !sp||u.name===sp[1].trim()})()&&!((u.upgrades||{})[up.type]>0)&&!extra['_'+up.type]){extra[up.type]=(extra[up.type]||0)+1;extra['_'+up.type]=1}}
  if(army.battleForce==='ohnaka'&&u.name==='Hondo Ohnaka')extra.Command=(extra.Command||0)+1; // Ohnaka Gang: Hondo gana el icono de mejora Command
  for(const t in used){const cap=((u.upgrades||{})[t]||0)+(extra[t]||0);if(used[t]>cap)errs.push(`${u.name}: ranuras ${t} ${used[t]}/${cap}`)}
  const names=ups.map(i=>D.upgrades[i]&&D.upgrades[i].name);if(new Set(names).size<names.length)errs.push(u.name+': mejora repetida');
 }
 // «This upgrade may not be included in an army that contains 1 or more [X icon] units» (The Darksaber (Gar): sin unidades Clan Wren)
 for(const e of army.units){for(const id of (e.upgrades||[])){const up=D.upgrades[id];const m=up&&/may not be included in an army that contains 1 or more \[([^\]]+?) icon\] units/.exec(up.txt||'');if(!m)continue;const bad=army.units.some(o=>{const v=D.units[o.id];return v&&effAff(v,(o.upgrades||[]).map(i=>D.upgrades[i]&&D.upgrades[i].name))===m[1]});if(bad)errs.push(`«${up.name}» no puede incluirse en un ejército con unidades [${m[1]}]`)}}
 // Únicas y limitadas (reglamento p.17 «Unique and Limited»): nº de bullets (•) = máximo de cartas con ese nombre, también entre tipos de carta (unidad + mejora).
 // Unidades y mejoras: campo `bul` leído de cada carta (• = 1, •• = 2), verificado carta por carta.
 {const cnt={},cap={};
  const add=(n,b)=>{n=String(n).replace(/\s*\([^)]*\)$/,'');cnt[n]=(cnt[n]||0)+1;if(b)cap[n]=cap[n]?Math.min(cap[n],b):b};
  for(const e of army.units){const u=D.units[e.id];if(!u)continue;add(u.name,u.bul||0);
   for(const id of (e.upgrades||[])){const up=D.upgrades[id];if(up&&!(bf&&bf.id==='irreg'&&up.name==='Unseen Saboteur'))add(up.name,(up.bul||0)+(bf&&bf.id==='a224'&&A224X.includes(up.name)?1:0))}}
  for(const n in cnt)if(cap[n]&&cnt[n]>cap[n])errs.push(cap[n]===1?`«${n}» es única (•): solo 1 carta con ese nombre`:`«${n}» es limitada (${'•'.repeat(cap[n])}): máximo ${cap[n]} cartas con ese nombre`)}
 // Reglamento p.17 («Unique and Limited»): solo las cartas con • tienen tope por ejército (ya comprobado arriba con `bul`); una carta SIN bullets puede usarse en varias unidades distintas (la única restricción es que una misma unidad no la equipe dos veces: «mejora repetida»).
 if(pts>limit)errs.push(`Puntos ${pts}/${limit}`);
 if(pts>F.max)errs.push(`Máximo del formato ${F.max}`);
 // palabras clave de construcción: Detachment, Entourage, Special Issue, Heavy Weapon Team, Equip
 const nk=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'');const kwOf=(u,re)=>(u.kw||[]).map(k=>re.exec(k)).filter(Boolean);const exMax={};
 {const L=army.units.map(e=>D.units[e.id]).filter(Boolean);const noDetU=u=>bf&&bf.id==='blizzard'&&u.name==='Imperial Probe Droid'; // Blizzard Force: los Imperial Probe Droid no tienen Detachment
  const isDet=u=>!noDetU(u)&&kwOf(u,/^Detachment: (.+)$/i).length>0;const freeHosts=L.map((u,i)=>isDet(u)?null:i).filter(i=>i!==null);const usedHost=new Set();const entUsed=new Set();
  army.units.forEach(e=>{const u=D.units[e.id];if(!u)return;
   if(bf&&bf.id==='remnant'&&kwOf(u,/^Detachment: (.+)$/i).length)errs.push(`${u.name}: Imperial Remnant no puede incluir destacamentos`);
   for(const m of (noDetU(u)?[]:kwOf(u,/^Detachment: (.+)$/i))){const t=nk(m[1]);if(/icon$/.test(t)){const hi=freeHosts.find(i=>!usedHost.has(i)&&!isMerc(L[i])); // «Detachment: <icono de facción>»: necesita otra unidad de esa Facción (no Mercenary) sin Detachment
    if(hi===undefined)errs.push(`${u.name}: Detachment requiere otra unidad «${m[1]}» sin Detachment (una por cada destacamento)`);else{usedHost.add(hi);exMax[u.rank]=(exMax[u.rank]||0)+1}continue}
    const h=freeHosts.find(i=>!usedHost.has(i)&&(nk(L[i].name)===t||nk(L[i].name).includes(t)||t.includes(nk(L[i].name))||nk(L[i].type)===t));
    if(h===undefined)errs.push(`${u.name}: Detachment requiere otra unidad «${m[1]}» sin Detachment (una por cada destacamento)`);else{usedHost.add(h);exMax[u.rank]=(exMax[u.rank]||0)+1}}
   for(const m of kwOf(u,/^Entourage: (.+)$/i)){const t=nk(m[1]);const vi=L.findIndex((x,qi)=>x!==u&&!entUsed.has(qi)&&(nk(x.name)===t||nk(x.name).includes(t)||t.includes(nk(x.name))));if(vi>=0){entUsed.add(vi);exMax[L[vi].rank]=(exMax[L[vi].rank]||0)+1}} // FAQ Entourage: por cada unidad con Entourage, UNA unidad indicada no cuenta su Rango (la misma unidad no se exime dos veces)
   for(const m of kwOf(u,/^Associate: (.+)$/i)){const t=nk(m[1]);if(L.some(x=>x!==u&&(nk(x.name)===t||nk(x.name).includes(t)||t.includes(nk(x.name)))))exMax[u.rank]=(exMax[u.rank]||0)+1} // Associate: no cuenta su Rango para el máximo si el ejército incluye la unidad indicada
   for(const k_ of ((e.tours&&e.tours.kw)||[])){const m_=/^Flexible Response (\d+)$/i.exec(k_);if(m_&&(e.upgrades||[]).length<+m_[1])errs.push(`${u.name}: Flexible Response, debe equipar ${m_[1]} mejoras`)}
   if(e.tours&&e.tours.aeu)exMax[u.rank]=(exMax[u.rank]||0)+1; // Authorized Extraordinary Use (Tours): esta unidad no cuenta para el máximo de su Rango
   for(const m of kwOf(u,/^Flexible Response (\d+)$/i)){if((e.upgrades||[]).length<+m[1])errs.push(`${u.name}: Flexible Response, debe equipar ${m[1]} mejoras`)}
   for(const m of kwOf(u,/^Special Issue: (.+)$/i)){if(!bf||!(nk(bf.name).includes(nk(m[1]))||nk(m[1]).includes(nk(bf.name))))errs.push(`${u.name}: Special Issue, solo en la Battle Force «${m[1]}»`)}
   const ups=(e.upgrades||[]).map(i=>D.upgrades[i]).filter(Boolean);
   if(ups.some(x=>/must equip at least 1 Comms upgrade/i.test(x.txt||''))&&!ups.some(x=>x.type==='Comms'))errs.push(`${u.name}: debe equipar al menos 1 mejora Comms`);
   if((u.kw||[]).some(k=>/^Programmed$/i.test(k))&&!ups.some(x=>x.type==='Programming'))errs.push(`${u.name}: Programmed debe equipar al menos 1 mejora de Programación`);
   if((u.kw||[]).some(k=>/^Heavy Weapon Team$/i.test(k))&&!ups.some(x=>x.type==='Heavy Weapon'))errs.push(`${u.name}: Heavy Weapon Team debe equipar una mejora Heavy Weapon`);
   for(const m of kwOf(u,/^Equip: (.+)$/i)){if(/^\d+ slots?$/i.test(m[1].trim()))continue;for(const nm of m[1].split(/,\s*/)){const t=nk(nm);if(!t)continue;
     if(!ups.some(x=>nk(x.name)===t||nk(x.name).includes(t)||t.includes(nk(x.name))))errs.push(`${u.name}: Equip, debe equipar «${nm.trim()}»`)}}})}
 // rangos
 let rr=F.ranks;
 if(bf){const b=army.format==='standard'?bf.ranks_std:bf.ranks_skirmish;rr={};
  for(const k in BFRANK)if(b[k])rr[BFRANK[k]]=b[k];
  if(b.cmdop){rr.Commander=[b.cmd_min||0,b.cmdop[1]];rr.Operative=[0,b.cmdop[1]];rr._cmdop=b.cmdop}
  for(const r of Object.values(BFRANK))if(!rr[r])rr[r]=[0,0]}
 const mercFree=bfMerc||(bf&&/Mercenar|Bright|Mandal|Ohnaka|Shadow/i.test(bf.name+bf.faction));
 if(bf&&bf.id==='custclone'&&army.traits&&army.traits.vet==='Reinforced'){rr=Object.assign({},rr);rr['Special Forces']=[rr['Special Forces'][0],rr['Special Forces'][1]+1];rr.Operative=[rr.Operative[0],rr.Operative[1]+1]} // Reinforced: hasta 1 unidad Special Forces y 1 Operative adicional
  const fieldCmd=army.units.some(e=>{const u=D.units[e.id];return u&&(u.kw||[]).includes('Field Commander')}); // reglamento (Field Commander): el ejército puede ignorar el mínimo de Commander
 for(const r in rr){if(r==='_cmdop')continue;let [mn,mx]=rr[r];if(r==='Commander'&&fieldCmd)mn=0;const n=ranks[r]||0;const m=mercCount[r]||0;
  const eff=mercFree?n:n-m; // mercenarios no cuentan para mínimos (salvo BF que lo permiten)
  if(eff<mn)errs.push(`Rango ${r}: ${eff}<${mn}`);if(n-(exMax[r]||0)>mx&&!(mercFree&&bfMerc))errs.push(`Rango ${r}: ${n-(exMax[r]||0)}>${mx}`)}
 if(rr._cmdop){const t=(ranks.Commander||0)+(ranks.Operative||0);if(t<rr._cmdop[0]||t>rr._cmdop[1])errs.push(`Comandante+Agente ${t} fuera de ${rr._cmdop}`)}
 if(!bf){ // Allies of Convenience: 1 unidad Mercenary extra de cualquier Rango (sin superar el máximo normal de ese Rango)
  const aoc=army.units.some(e=>{const u=D.units[e.id];return u&&(u.kw||[]).some(k=>/^Allies of Convenience$/i.test(k))});let extra=aoc?1:0;
  for(const r in mercCount){const cap=r==='Corps'?2:1;const over=Math.max(0,(mercCount[r]||0)-cap);if(over>extra){errs.push(r==='Corps'?'Máx 2 Mercenary Corps':`Máx 1 Mercenary ${r}`+(aoc?' (+1 extra por Allies of Convenience)':''));extra=0}else extra-=over}}
 if(bf&&bf.unique_upgrades_en){ // «Améliorations uniques autorisées» de la Battle Force: toda mejora con • (única o limitada) debe figurar en su lista
  for(const e of army.units){const u=D.units[e.id];if(!u)continue;for(const id of (e.upgrades||[])){const up=D.upgrades[id];if(up&&!bfUpAllowed(D,bf.id,up)&&!(bf.id==='mando'&&mCR.includes('Tools of the Trade')&&['Flame Projector','Jetpack Rockets','Whipcord Launcher'].includes(up.name)))errs.push(`${u.name}: «${up.name}» (•) no es una mejora única autorizada en la Battle Force ${bf.name}`)}}}
 if(bf&&bf.units_en){ // Lista de unidades permitidas de la Battle Force (nombres oficiales en inglés; traducida de la hoja de reglas de la BF)
  const ent=[];for(const rk in bf.units_en)for(const e of bf.units_en[rk])ent.push(e);const cnt=new Map();
  const base=n=>String(n).replace(/\s*\(CotW\)$/,'');
  for(const e of army.units){const u=D.units[e.id];if(!u)continue;
   const hit=ent.find(x=>base(u.name)===x.name&&(!x.title||x.title===u.title)&&!(x.noStrike&&u.title==='Strike Team'));
   const extra=(bf.id==='custclone'&&traitUnits(army.traits).some(n=>n.toLowerCase()===base(u.name).toLowerCase()))||(bf.id==='mando'&&u.name==='Grogu'&&army.units.some(o=>D.units[o.id]&&/^Din Djarin/.test(D.units[o.id].name)))||(u.kw||[]).includes('Special Issue: '+bf.name)||(bf.id==='brighttree'&&isMerc(u))||(bf.id==='mando'&&mCR.includes('Guns for Hire')&&GFH.includes(u.name));
   if(!hit&&!extra){errs.push(`${u.name}: no está permitida en la Battle Force ${bf.name}`);continue}
   if(hit)cnt.set(hit,(cnt.get(hit)||0)+1)}
  for(const [x,n] of cnt)if(x.max!==undefined&&n>x.max&&!(bf.id==='mando'&&x.name==='Mandalorian Initiates'&&mAA==='Children of the Watch'))errs.push(`${x.name}: máximo ${x.max} en la Battle Force ${bf.name}`)
  for(const x of ent)if(x.min&&(cnt.get(x)||0)<x.min)errs.push(`${x.name}: mínimo ${x.min} en la Battle Force ${bf.name}`)}
 if(bf&&bf.id==='remnant'){const cn=['Stormtroopers','Shoretroopers','Scout Troopers','Imperial Death Troopers'],c={};army.units.forEach(e=>{const u=D.units[e.id];if(u&&cn.includes(u.name))c[u.name]=(c[u.name]||0)+1});
  if(cn.some(n=>!c[n]))for(const n of cn)if(c[n]>1)errs.push('Imperial Remnant: máximo 1 «'+n+'» hasta tener uno de cada unidad Corps')}
 if(bf&&bf.id==='custclone'){const t=army.traits||{};for(const [k,lab] of [['bat','Battalion'],['jedi','Jedi Knight'],['vet','Veteran']]){if(!t[k])errs.push('Custom Clone Battalion: elige 1 Rasgo '+lab);else if(!CLONE_TRAITS[k].includes(t[k]))errs.push('Custom Clone Battalion: Rasgo '+lab+' desconocido «'+t[k]+'»')}}else if(army.traits)errs.push('Rasgos: solo en la Battle Force Custom Clone Battalion')
 if(bf&&bf.id==='mando'&&army.units.filter(e=>D.units[e.id]&&GFH.includes(D.units[e.id].name)).length>1)errs.push('Guns for Hire: solo 1 unidad entre A-A5 Speeder Truck, TX-225 GAVw Occupier Tank y WLO-5 Speeder Tank');
 if(army.creedless){const CR=['Veterans','Tools of the Trade','Rapid Deployment','Guns for Hire','Feats of Valor','Rule the Skies'];if(!bf||bf.id!=='mando')errs.push('Creedless: solo en la Battle Force Mandalorian Clans');else{if(army.creedless.length&&mAA!=='Creedless')errs.push('Creedless: solo si todos los Comandantes y Operativos tienen Afiliación Creedless');if(army.creedless.length>2)errs.push('Creedless: elige 2 opciones como máximo');if(new Set(army.creedless).size!==army.creedless.length)errs.push('Creedless: opciones repetidas');for(const o of army.creedless)if(!CR.includes(o))errs.push('Creedless: opción desconocida «'+o+'»')}}
 if(bf&&bf.id==='ohnaka'){const c=n=>army.units.filter(e=>D.units[e.id]&&D.units[e.id].name===n).length;if(c('WLO-5 Speeder Tank')>c('Weequay Pirates'))errs.push('Ohnaka Gang: no puede haber más WLO-5 que Weequay Pirates')}
 if(bf&&bf.id==='brighttree'){const L=army.units.map(e=>D.units[e.id]).filter(Boolean);const n=L.filter(u=>!/Ewok|^Wicket$|^Logray$/.test(u.name)&&(u.aff||null)!=='Bright Tree'&&(isMerc(u)||u.faction!=='REBEL')).length;if(n<2)errs.push('Bright Tree Village: al menos 2 unidades que no sean Ewok ni Rebel ('+n+')')}
 return {ok:!errs.length,points:pts,limit,errors:errs,warnings:warns,ranks};
}
function bfRankOf(bf,u){ // Rango a efectos de construcción de ejército: algunas Battle Forces cuentan ciertas unidades Special Forces como Corps (hoja de reglas de la BF)
 if(bf&&u.rank==='Special Forces'){if(bf.id==='remnant'&&/^(Scout Troopers|Imperial Death Troopers)$/.test(u.name))return 'Corps';if(bf.id==='expdroids'&&u.name==='IG-100 MagnaGuard'&&u.title==='Prototype Assassin Droids')return 'Corps';if(bf.id==='rrf'&&u.name==='BX-Series Droid Commandos')return 'Corps'}
 return u.rank}
function bfUpAllowed(D,bfid,up){const bf=(D.battleforces||[]).find(b=>b.id===bfid);if(!bf||!bf.unique_upgrades_en)return true;if(!up.bul)return true;const L=bf.unique_upgrades_en;return L.includes(up.name)||L.includes(String(up.name).replace(/\s*\([^)]*\)\s*$/,''))} // «Jedi Guardian (Doctrine)» / «Cassian Andor (Sniper Config)»: el paréntesis desambigua el tipo de carta, no forma parte del nombre de la lista de la BF
function bfAllows(D,bfid,u,traits){const bf=(D.battleforces||[]).find(b=>b.id===bfid);if(!bf||!bf.units_en)return true;const base=n=>String(n).replace(/\s*\(CotW\)$/,'');if(bfid==='custclone'&&traitUnits(traits).some(n=>n.toLowerCase()===base(u.name).toLowerCase()))return true;for(const rk in bf.units_en)for(const x of bf.units_en[rk])if(base(u.name)===x.name&&(!x.title||x.title===u.title)&&!(x.noStrike&&u.title==='Strike Team'))return true;return (bf.id==='mando'&&u.name==='Grogu')||(bf.id==='brighttree'&&isMerc(u))||(u.kw||[]).includes('Special Issue: '+bf.name)}
const GFH=['A-A5 Speeder Truck','TX-225 GAVw Occupier Tank','WLO-5 Speeder Tank'];
const CREEDLESS=['Veterans','Tools of the Trade','Rapid Deployment','Guns for Hire','Feats of Valor','Rule the Skies'];
const API={bfRankOf,facAllows,CLONE_TRAITS,CLONE_ADD,traitUnits,CREEDLESS,FORMATS,validate,upgradeAllowed,unitMatches,isMerc,mercAllows,facOf,bfAllows,bfUpAllowed};
if(typeof module!=='undefined')module.exports=API;else root.Army=API;
})(this);
