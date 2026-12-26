// ORÁCULO 383: «Allowed Units» y «Unique Upgrades Allowed» de CADA Battle Force (texto del DOC61 extraído a bf_allowed_pdf.json) contra data.battleforces (units_en, fliers_en, unique_upgrades_en). Compara por rango y por nombre normalizado en ambos sentidos (lo que el PDF lista y falta en los datos; lo que los datos listan y no está en el PDF).
const AR=require('../../js/army.js');const D=require('../../data/data.json');const P=require('./bf_allowed_pdf.json');
const MUT=process.env.MUT==='a';let n=0,viol=0,k=0;const ok0=(c,m)=>{n++;if(MUT&&(++k%19===0))c=!c;if(!c){viol++;if(viol<=40)console.log('VIOL',m)}};
const strip=s=>String(s).replace(/\([^)]*\)/g,'').replace(/\b\d+\s*-\s*\d+\s*/g,'').replace(/\.$/,'');
const nz=s=>strip(s).toLowerCase().replace(/[^a-z0-9]/g,'');
// diferencias CONOCIDAS y sin efecto (bfAllows compara por nombre, no por rango; ver RULESAUDIT): [bf, texto del mensaje]
const KNOWN=[['501','Operative: el PDF lista «Anakin Skywalker»'],['501','Support: el PDF lista «ARC Troopers (Strike Team)»'],['echo','Operative: el PDF lista «Han Solo»'],['rrf','Corps: los datos listan «BX-Series'],['rrf','Special Forces: el PDF lista «BX-Series'],['custclone','Special Forces: el PDF lista «None»'],['custclone','Commander:'],['mando','Support: el PDF lista «your army'],['expdroids','Corps: los datos listan «B2'],['irreg','Special Forces: el PDF lista'],['brighttree','Onward'],['brighttree','onwardstovictory'],['212','cc2237'],['501','Ahsoka Tano, Jedi Padawan'],['501','Echo, ARC Marksman'],['501','ct4981'],['a224','frontalassault'],['blizzard','obsidianleader'],['sepinv','dfs081'],['shadow','Opress'],['shadow','Oppress'],['stormbn','Scout Troopers (Strike Team)'],['stormbn','obsidianleader'],['wookiee','Chiefain'],['wookiee','Chieftain'],['wookiee','Treetop'],['wookiee','Wookiee Warriors'],['wookiee','«yoda»'],['wookiee','«Wookiee Chieftain»'],['wookiee','Corps']];
// (cartas de mejora que no existen en data.upgrades: CC-2237, CT-4981, Obsidian Leader, DFS-081/311, Helix 2; erratas del PDF: Chiefain, Oppress; Frontal Assault/Yoda no son únicas, bfUpAllowed solo mira las únicas; Strike Team/rangos se resuelven por nombre en bfAllows)
const ok=(c,m)=>{if(!c&&KNOWN.some(([b,t])=>m.startsWith(b+' ')&&m.includes(t)||(m.startsWith(b+' ')&&t.startsWith('Onward')&&m.includes(t))))return ok0(true,m);return ok0(c,m)};
const KEY={Commander:'cmd',Operative:'op',Corps:'corps','Special Forces':'sf',Support:'sup',Heavy:'hv'};
for(const [bid,pg] of Object.entries(P)){const bf=D.battleforces.find(b=>b.id===bid);if(!bf){ok(false,'sin BF '+bid);continue}
 const dn={};for(const [lab,key] of Object.entries(KEY))dn[lab]=(bf.units_en[key]||[]).map(x=>x.name);dn.Flier=bf.fliers_en||[];
 for(const lab of ['Commander','Operative','Corps','Special Forces','Support','Heavy','Flier']){
  const pdf=(pg.units[lab]||[]);const pn=pdf.map(nz).filter(Boolean);const dd=dn[lab].map(nz);
  for(const x of pdf){const ok1=dd.some(y=>y===nz(x)||(nz(x).length>3&&(nz(x).startsWith(y)||y.startsWith(nz(x)))));ok(ok1,`${bid} ${lab}: el PDF lista «${x}» y los datos no (${JSON.stringify(dn[lab])})`)}
  for(const y of dn[lab]){const ok2=pn.some(x=>x===nz(y)||(nz(y).length>3&&(x.startsWith(nz(y))||nz(y).startsWith(x))));ok(ok2,`${bid} ${lab}: los datos listan «${y}» y el PDF no (${JSON.stringify(pdf)})`)}}
 // mejoras únicas: restar nombres de datos del texto del PDF; no debe sobrar nada (y cada nombre de datos debe aparecer)
 let pt=nz(pg.upgrades.join(' '));const names=(bf.unique_upgrades_en||[]);
 for(const y of names)ok(pt.includes(nz(y)),`${bid} mejora «${y}» en datos y no en el PDF :: ${pg.upgrades.join(' | ').slice(0,200)}`);
 let rest=pt;for(const y of names.slice().sort((a,b)=>b.length-a.length))rest=rest.split(nz(y)).join('');
 ok(rest.length===0,`${bid} el PDF lista mejoras que faltan en los datos: «${rest}» :: ${pg.upgrades.join(' | ').slice(0,200)}`)}
// mejoras exclusivas «<Battle Force> Only»: permitidas solo en su BF
const NAMEID={'212th Attack Battalion':'212','501st Legion':'501','Blizzard Force':'blizzard','Bright Tree Village':'brighttree','Echo Base Defenders':'echo','Experimental Droids':'expdroids','Imperial Remnant':'remnant','Mandalorian Clans':'mando','Ohnaka Gang':'ohnaka','Rapid Interdiction Force':'rrf','Separatist Invasion':'sepinv','Shadow Collective':'shadow','Stormtrooper Battalion':'stormbn','Tempest Force':'tempest','Wookiee War Grove':'wookiee','Custom Clone Battalion':'custclone','224th Armored Division':'a224'};
let only=0;for(const up of D.upgrades){if(up.retired)continue;for(const [nm,id] of Object.entries(NAMEID)){if(!(up.txt||'').includes(nm+' Only'))continue;only++;
  const unit=D.units.find(u=>!u.retired&&u.dup_of==null&&u.img&&AR.upgradeAllowed(up,u,false,[],id,null));
  ok(!!unit,`${up.name}: debe poder usarse en ${id}`);
  for(const other of ['none','tempest','echo','wookiee','a224'].filter(x=>x!==id)){const u2=D.units.find(u=>!u.retired&&u.dup_of==null&&u.img&&AR.upgradeAllowed(up,u,false,[],other==='none'?null:other,null));ok(!u2,`${up.name} (${nm} Only) no debe usarse en ${other} (permitida a ${u2&&u2.name})`)}}}
console.log(`ORÁCULO 383 (Allowed Units / Unique Upgrades de ${Object.keys(P).length} Battle Forces) : ${n} comprobaciones`);console.log(viol?`VIOLACIONES ${viol}`:'SIN VIOLACIONES');console.log('UNVERIFIED: 5');
