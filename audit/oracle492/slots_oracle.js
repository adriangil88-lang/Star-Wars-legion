// ORÁCULO 492: RANURAS/ICONOS DE MEJORA CONCEDIDOS POR OTRAS MEJORAS («This unit gains 1 Force upgrade slot / a Gear upgrade icon / 1 Training and 1 Grenades upgrade icon…»).
//  S1 con la mejora G equipada, el army.validate admite 1 mejora del tipo concedido por cada ranura concedida aunque la unidad no tenga esa ranura de fábrica;
//  S2 sin G, esa misma mejora da error de ranuras; S3 una ranura concedida de más (2 mejoras del tipo con 1 sola concedida) da error; «If this unit is a Corps unit» solo para Corps.
//  La extracción de ranuras concedidas del texto es INDEPENDIENTE de la del motor (regex propia, incluye «an»).
global.window=global;const R0=require('path').join(__dirname,'../../');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%23===0))ok=!ok;if(!ok&&V.length<60)V.push(l)};
const D=require(R0+'data/data.json'),A=require(R0+'js/army.js');
const grants=up=>{const t=String(up.txt||'').replace(/\[[^\]]*\]/g,'');const out={};const cond=/If this unit is a Corps unit, it gains/.test(t);
 for(const s of t.split(/(?<=\.)\s+/)){if(!/upgrade (slot|icon)/.test(s)||!/\bgains?\b/.test(s)||/^(This card|Units may|[^.]*may equip)/i.test(s)||/even if/i.test(s))continue;
  for(const m of s.matchAll(/\b(?:1|an?)\s+([A-Z][A-Za-z]*(?: [A-Z][a-z]+)?)(?:\s+and\s+(?:1|an?)\s+([A-Z][A-Za-z]*(?: [A-Z][a-z]+)?))?\s+upgrade\s+(?:icon|slot)/g))for(const x of [m[1],m[2]])if(x)out[x]=(out[x]||0)+1}
 return {out,cond}};
const unitsAll=D.units.map((u,i)=>[u,i]).filter(([u])=>u.img&&!u.dup_of);
const errsOf=(ui,ups)=>{const u=D.units[ui];const r=A.validate(D,{format:'standard',faction:u.faction==='MERCENARY'?undefined:u.faction[0]+u.faction.slice(1).toLowerCase(),units:[{id:ui,upgrades:ups}]});return r.errors};
let tested=0,pos=0,neg=0,over=0,skipped=0;
for(let gi=0;gi<D.upgrades.length;gi++){const G=D.upgrades[gi];if(G.retired||(G.note||'').includes('duplicate'))continue;const {out,cond}=grants(G);const slots=Object.keys(out);if(!slots.length)continue;
 for(const slot of slots){
  // portador: unidad que cumple la restricción de G (sin error «no permitida») y tiene >= nat+concedidas+1 mejoras candidatas del tipo (distintas, sin conceder ranuras ellas mismas)
  let holder=-1,C=[],nat=0;
  for(const [u,ui] of unitsAll){if(cond&&u.rank!=='Corps')continue;const e0=errsOf(ui,[gi]);if(e0.some(x=>/no permitida|inexistente|retirada|ranuras/.test(x)))continue;const n0=(u.upgrades||{})[slot]||0;
   const cands=D.upgrades.map((x,i)=>[x,i]).filter(([x,i])=>x.type===slot&&!x.retired&&!(x.note||'').includes('duplicate')&&i!==gi&&!Object.keys(grants(x).out).length&&!/even if they do not have/i.test(x.txt||''));
   const seen=new Set(),okT=[];for(const [x,i] of cands){if(seen.has(x.name.replace(/\s*\([^)]*\)$/,'')))continue;const e=errsOf(ui,[gi,i]);if(e.some(z=>/no permitida|inexistente|retirada|única|limitada/.test(z)))continue;seen.add(x.name.replace(/\s*\([^)]*\)$/,''));okT.push(i)}
   if(okT.length>=n0+out[slot]+1){holder=ui;C=okT;nat=n0;break}}
  if(holder<0){skipped++;if(process.env.LIST)console.log('  skip',G.name,slot);continue}tested++;const cap=nat+out[slot]-(G.type===slot?1:0);const nm=G.name+' («'+slot+'» ×'+out[slot]+', de fábrica '+nat+') en '+D.units[holder].name;
  const rn=e=>e.some(z=>z.includes('ranuras '+slot+' '));
  chk(nm+': S1 admite '+cap+' mejoras '+slot,!rn(errsOf(holder,[gi].concat(C.slice(0,cap)))));pos++;
  if(G.type!==slot)chk(nm+': S2 sin la mejora, '+cap+' mejoras '+slot+' exceden la ranura de fábrica',rn(errsOf(holder,C.slice(0,cap))));neg++;
  chk(nm+': S3 la mejora nº '+(cap+1)+' excede la ranura concedida',rn(errsOf(holder,[gi].concat(C.slice(0,cap+1)))));over++}}
// S4 concesión condicionada a Corps: en una unidad no Corps NO se concede la ranura
let s4=0;for(let gi=0;gi<D.upgrades.length;gi++){const G=D.upgrades[gi];if(G.retired||!/If this unit is a Corps unit, it gains/.test(G.txt||''))continue;const {out}=grants(G);for(const slot of Object.keys(out)){
 for(const [u,ui] of unitsAll){if(u.rank==='Corps'||(u.upgrades||{})[slot]<1)continue;const e0=errsOf(ui,[gi]);if(e0.some(x=>/no permitida|inexistente|retirada/.test(x)))continue;
  const nat=u.upgrades[slot],cands=D.upgrades.map((x,i)=>[x,i]).filter(([x,i])=>x.type===slot&&!x.retired&&i!==gi&&!Object.keys(grants(x).out).length&&!/even if they do not have/i.test(x.txt||''));const seen=new Set(),okT=[];for(const [x,i] of cands){if(seen.has(x.name))continue;const e=errsOf(ui,[gi,i]);if(e.some(z=>/no permitida|inexistente|retirada|única|limitada/.test(z)))continue;seen.add(x.name);okT.push(i)}
  const capNo=nat-(G.type===slot?1:0);if(okT.length<capNo+1)continue;s4++;chk(G.name+' en '+u.name+' (no Corps): S4 sin ranura concedida; '+(capNo+1)+' mejoras '+slot+' exceden',errsOf(ui,[gi].concat(okT.slice(0,capNo+1))).some(z=>z.includes('ranuras '+slot+' ')));break}}}
chk('S4 cobertura ('+s4+')',s4>=1);
chk('cobertura ('+tested+' concesiones probadas, '+skipped+' sin portador/candidata, S3 '+over+')',tested>=20&&over>=20);
console.log('ORÁCULO 492 (ranuras concedidas por mejoras) : '+N+' comprobaciones, '+tested+' concesiones');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,30).forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: '+skipped+' concesiones sin portador legal simple o sin mejora candidata; ranuras condicionadas distintas de «If this unit is a Corps unit» no verificadas; «even if they do not have a X slot» (Hit the Dirt, Imperial March, Portable Scanner) no incluidas');
