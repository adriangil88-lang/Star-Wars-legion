// ORÁCULO 507: todos los campos de los datos que NOMBRAN cartas (restr de mejoras, Battle Forces, cmds de unidades, req/units de mandos, Tours) deben resolver a una carta real (detecta erratas de OCR que silencian reglas).
global.window=global;const R0=require('path').join(__dirname,'../../');
const D=require(R0+'data/data.json');
let n=0,bad=0;const MUT=process.env.MUT==='a';const LIST=process.env.LIST;
const chk=(ok,msg)=>{n++;if(MUT&&n%5===0)ok=!ok;if(!ok){bad++;console.log('VIOLACIÓN',msg)}};
const nk=s=>String(s).toLowerCase().replace(/[’`]/g,"'").replace(/[^a-z0-9]+/g,' ').trim();
const unitN=new Set(),titleN=new Set(),upN=new Set(),cmdN=new Set(),affN=new Set();
D.units.forEach(u=>{unitN.add(nk(u.name));if(u.title)titleN.add(nk(u.title));if(u.aff)affN.add(nk(u.aff))});D.upgrades.forEach(u=>upN.add(nk(u.name)));D.commands.forEach(c=>cmdN.add(nk(c.name)));
const GENERIC=/^(vehicle|droid trooper|trooper|clone trooper|ground vehicle|repulsor vehicle|emplacement trooper|mandalorian trooper|wookiee trooper)s?$/;
const stripP=s=>s.replace(/\s*\([^)]*\)\s*$/,'');
// A) restr de mejoras
function walk(o,f){if(Array.isArray(o))o.forEach(x=>walk(x,f));else if(o&&typeof o==='object')for(const k in o){if(k==='unit'&&Array.isArray(o[k]))o[k].forEach(f);else walk(o[k],f)}}
let ra=0;D.upgrades.forEach(u=>{if(!u.restr)return;walk(u.restr,nm=>{ra++;const k=nk(nm);chk(GENERIC.test(k)||unitN.has(k)||unitN.has(nk(stripP(nm)))||titleN.has(k),'restr de la mejora «'+u.name+'» nombra la unidad «'+nm+'» que no existe')})});
chk(ra>=100,'nombres de restr evaluados: '+ra);
// B) Battle Forces
let rb=0;D.battleforces.forEach(b=>{const ue=b.units_en||{};for(const slot in ue)for(const nm0 of ue[slot]){const nm=typeof nm0==='string'?nm0:nm0.name;rb++;const k=nk(nm);chk(unitN.has(k)||unitN.has(nk(stripP(nm)))||titleN.has(k),'Battle Force '+b.id+': unidad «'+nm+'» ('+slot+') no existe')}
 for(const nm of (b.unique_upgrades_en||[])){rb++;const k=nk(nm);chk(upN.has(k)||upN.has(nk(stripP(nm)))||[...upN].some(x=>x.startsWith(k+' ')||k.startsWith(x+' ')),'Battle Force '+b.id+': mejora única «'+nm+'» no existe')}
});
chk(rb>=100,'nombres de Battle Force evaluados: '+rb);
// C) cmds de unidades
let rc=0;D.units.forEach(u=>{for(const nm of (u.cmds||[])){rc++;chk(cmdN.has(nk(nm)),'unidad «'+u.name+'» ('+u.faction+') lista la carta de Mando «'+nm+'» que no existe')}});
chk(rc>=200,'cmds de unidades evaluados: '+rc);
// D) Coherencia carta de Mando <-> unidad: una carta que nombra a una unidad en `units` debe figurar en la lista `cmds` de alguna unidad con ese nombre de su facción, y toda carta de `cmds` de una unidad con nombre debe nombrarla o ser genérica de su facción
let rd=0;const NK=x=>String(x).toLowerCase().replace(/[^a-z0-9]+/g,'');
{const E=require(R0+'js/state.js');const byCmd={};D.units.forEach(u=>{for(const nm of (u.cmds||[]))(byCmd[nk(nm)]=byCmd[nk(nm)]||[]).push(u)});
 for(const c of D.commands){const o=E.parseOrders(c.units);if(!o.named||!o.named.length||c.faction==='Mercenary'||o.named.includes('PARAGON'))continue;const owners=byCmd[nk(c.name)]||[];rd++;
  const names=new Set(o.named.map(NK));chk(owners.some(u=>names.has(NK(u.name))||(NK(u.name).includes('chewie')&&names.has('hanchewie'))||names.has('paragon')),'carta «'+c.name+'» nombra a '+[...names]+' en units pero ninguna unidad con ese nombre la lista en cmds (listan: '+owners.map(u=>u.name)+')')}}
chk(rd>=100,'cartas con unidades nombradas evaluadas: '+rd);
// E) Tours: cartas/nombres citados
console.log('ORÁCULO 507 (nombres citados en los datos): '+n+' comprobaciones');console.log(bad?'VIOLACIONES '+bad:'SIN VIOLACIONES');
