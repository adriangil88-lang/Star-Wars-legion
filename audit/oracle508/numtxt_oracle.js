// ORÁCULO 508: coherencia numérica y de palabras clave entre txt (EN) y txt_es (ES) de mejoras, cartas de mando y cartas de batalla; validez de las tuplas de armas de mejoras.
const R0=require('path').join(__dirname,'../../');const D=require(R0+'data/data.json');
let n=0,bad=0;const unv=[];const MUT=process.env.MUT;
function chk(ok,msg){n++;if(MUT==='a'&&n%5===0)ok=!ok;if(!ok){bad++;console.log('VIOLACIÓN',msg)}}
const nums=s=>[...new Set((String(s||'').replace(/\[[^\]]*\]/g,'').match(/\d+/g)||[]))].sort().join(',');
const KW=/\b(Pierce|Impact|Critical|Lethal|Armor|Cover|Dodge|Aim|Surge|Jump|Inspire|Precise|Scout|Sharpshooter|Suppressive|Ion|Poison|Blast|Spray|Barrage|Disciplined|Guardian|Deflect|Recharge|Shielded|Danger Sense|Observation|Teamwork|Uncanny Luck|Weak Point|Vicious|Enrage|Self-Destruct|Arsenal|Bounty|Reliable|Repair|Treat|Calculate|Cunning|Detachment|Entourage|Agile|Charge|Block|Immune|Beam|Assault|Target|Defend|Demoralize|Tactical|Take Cover|Smoke|Overrun|Versatile|Steady|Compel|Contingencies)\b/g;
const kws=s=>(String(s||'').match(KW)||[]).map(x=>x.toLowerCase()).sort().join(',');
function pair(kind,name,en,es){
 if(!en||!es){unv.push(kind+' '+name+': falta '+(en?'ES':'EN'));return}
 const a=nums(en),b=nums(es);
 chk(a===b,kind+' '+name+': números EN ['+a+'] ≠ ES ['+b+']');
}
let fields=0;
for(const u of D.upgrades){fields++;pair('upgrade',u.name+'#'+u.i,u.txt,u.txt_es)}
for(const c of D.commands){fields++;pair('command',c.name,c.txt,c.txt_es)}
for(const b of (D.battle||[])){if(b&&b.txt)pair('battle',b.name||b.n,b.txt,b.txt_es)}
chk(fields>700,'cobertura: '+fields+' campos');
// validez de tuplas de armas de mejoras
const RNG=/^(melee|melee-[1-6]|[0-6](-([1-6]|inf))?\+?)$/;
const DICE=/^(?:(?:white|black|red)\d+)(?:,(?:white|black|red)\d+)*$/;
const NAMEKW=/^(Assault|Overrun|Cycle|Ram|Rear|Immune|Sidearm|Pierce|Impact|Critical|Lethal|Armor|Blast|Spray|Suppressive|Ion|Poison|Immobilize|Cumbersome|Reliable|Anti-Materiel|Anti-Personnel|Arm|Beam|Long Shot|Overwhelm|Fixed|Scatter|Tow Cable|Versatile|High Velocity|Primitive|Concussive|Weak Point|Sniper|Charge|Detonate|Rending|Tough|Strafe|Wild|Uncanny)/i;
let wc=0;
for(const u of D.upgrades)for(const w of (u.weapons||[])){wc++;
 chk(Array.isArray(w)&&w.length>=3,'arma mal formada '+u.name+'#'+u.i);
 chk(typeof w[0]==='string'&&w[0].length>1,'nombre de arma '+u.name+'#'+u.i);
 chk(RNG.test(String(w[1]).replace(/\s/g,'')),'alcance «'+w[1]+'» '+u.name+'#'+u.i);
 chk(DICE.test(String(w[2]).replace(/\s/g,'')),'dados «'+w[2]+'» '+u.name+'#'+u.i);
 if(w[3])for(const k of String(w[3]).split(/,\s*/)){if(!k.trim())continue;chk(NAMEKW.test(k.trim()),'keyword de arma «'+k+'» '+u.name+'#'+u.i)}
}
chk(wc>200,'armas recorridas '+wc);

let uw=0;
for(const u of D.units)for(const w of (u.weapons||[])){uw++;
 chk(typeof w.n==='string'&&w.n.length>1,'arma de unidad sin nombre '+u.name+'#'+u.id);
 chk(RNG.test(String(w.rng).replace(/\s/g,'')),'alcance «'+w.rng+'» '+u.name+'#'+u.id+' '+w.n);
 const d=w.dice||{};const tot=(d.red||0)+(d.white||0)+(d.black||0);
 chk(tot>0&&['red','white','black'].every(c=>d[c]===undefined||(Number.isInteger(d[c])&&d[c]>=0)),'dados de arma '+u.name+'#'+u.id+' '+w.n);
 for(const k of (w.kw||[]))chk(NAMEKW.test(String(k).trim()),'keyword «'+k+'» de '+w.n+' en '+u.name+'#'+u.id);
}
chk(uw>400,'armas de unidad recorridas '+uw);
console.log('ORÁCULO 508 (coherencia EN/ES de números y tuplas de armas): '+n+' comprobaciones');
console.log(bad?'VIOLACIONES '+bad:'SIN VIOLACIONES');
console.log('UNVERIFIED: '+unv.length+' campos sin par EN/ES; solo números enteros comparados (no palabras); keywords de armas validadas por prefijo de nombre');
if(process.env.LIST)console.log(unv.join('\n'));
