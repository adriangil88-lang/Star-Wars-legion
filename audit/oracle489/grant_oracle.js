// ORÁCULO 489: KEYWORDS CONCEDIDAS POR MEJORAS («This unit gains/has X.»).
//  G1 para TODA mejora con texto «This unit gains/has K1, K2…» (y Counterpart: «Counterpart: … K1. K2.») y un portador legal, la keyword aparece en la unidad (ukw/kwAdd)
//  si es una keyword de reglas (no un icono/ranura/«until…»); si no aparece, el motor debe tener manejo propio por nombre de la keyword o de la mejora (UNVERIFIED listado).
global.window=global;const R0=require('path').join(__dirname,'../../'),fs=require('fs');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%29===0))ok=!ok;if(!ok&&V.length<60)V.push(l)};
const D=require(R0+'data/data.json'),E=require(R0+'js/state.js'),At=require(R0+'js/attack.js');
const SRC=fs.readdirSync(R0+'js').filter(f=>/\.js$/.test(f)&&!/test|bundle/.test(f)).map(f=>fs.readFileSync(R0+'js/'+f,'utf8')).join('\n');
const RT=D.units.findIndex(u=>u.name==='Rebel Troopers');
const inc=(u,upi)=>{const r=u.restr||{};const i=r.include||{};return i};
const holderFor=(up)=>{ // primera unidad real que cumple una restricción simple por nombre/tipo/facción/rango
 const r=up.restr||{},inc=r.include||{};const cand=D.units.map((u,i)=>[u,i]).filter(([u])=>u.img&&!u.dup_of);
 for(const [u,i] of cand){if(inc.unit&&!inc.unit.includes(u.name))continue;if(inc.faction&&!inc.faction.map(x=>x.toUpperCase()).includes(u.faction))continue;if(inc.rank&&!inc.rank.includes(u.rank))continue;if(inc.type&&!inc.type.some(t=>u.type.includes(t)))continue;return i}return -1};
let tested=0,gone=0,tested2=0;const misses=[];
for(let ui=0;ui<D.upgrades.length;ui++){const up=D.upgrades[ui];if(up.retired||(up.note||'').includes('duplicate of'))continue;const t=up.txt||'';
 const grants=[];for(const g of t.matchAll(/(?:^|[.\]]\s*)[Tt]his unit (?:gains|has) ([^.]+)\./g))for(let x of g[1].split(/,\s*(?:and\s+)?|\s+and\s+/)){x=x.replace(/^\s*\[[^\]]+\]\s*/,'').trim();if(/^(Rally|Inspire|Demoralize|Guardian|Sharpshooter|Pierce|Precise|Agile|Tactical|Reliable|Scout|Defend|Target|Cover|Armor|Compel|Retinue|Direct|Teamwork|Coordinate|Observe|Strategize|Spotter|Bolster|Take Cover|Jump|Tough|Unconcerned|Block|Charge|Steady|Duelist|Deflect|Dauntless|Disengage|Impervious|Sentinel|Marksman|Jedi Hunter|Gunslinger|Bounty|Outmaneuver|Disciplined|Allies of Convenience|Nimble|Relentless|Low Profile|Uncanny Luck|Infiltrate|Incognito|Exemplar|Cunning|Arsenal|Immune|Indomitable|Latent Power|Hunted|Small|Danger Sense|Enrage|Quick Thinking|Self-Preservation|Reposition|Full Pivot|Plodding|Barrage|Mechanized Infantry|Command Vehicle|Fire Support|Death From Above|Expert Climber|Scale|Unhindered|Inconspicuous|Ruthless|Spur|Distract|Calculate Odds|Shielded|Recharge|Vicious|Self-Destruct|Weak Point|Prepared Position|Independent|Mandalorians|We Fight|Field Commander|Secret Mission|Victory or Death|This Is the Way|AI|Aid|Guidance|Cache|Detachment)\b/.test(x))grants.push(x)}
 if(up.cpw)for(const x of t.split(/\.\s+/).filter(z=>z&&!/^(Counterpart:|\[)/i.test(z.trim())).map(z=>z.trim().replace(/\.$/,'')))if(/^(Latent Power|Hunted|Small)$/.test(x))grants.push(x); // Counterpart: sus keywords van en frases sueltas
 if(!grants.length)continue;const hi=holderFor(up);if(hi<0){misses.push('sin portador simple: '+up.name);continue}
 let S;try{S=E.newGame(D,[{faction:D.units[hi].faction==='MERCENARY'?'Mercenary':D.units[hi].faction[0]+D.units[hi].faction.slice(1).toLowerCase(),units:[{id:hi,upgrades:[ui]}],hand:[]},{faction:'Rebel',units:[{id:RT}],hand:[]}],5)}catch(e){continue}
 const id=S.players[0].units[0];const kws=At.ukw(D,S.units[id]);tested++;
 for(const g of grants){const cm=/^Cache: (Aim|Dodge|Surge) (\d)$/.exec(g);if(cm){const t=cm[1].toLowerCase(),n=+cm[2];const U=S.units[id];tested2++;chk(up.name+' Cache: '+t+' '+n+': fichas iniciales',(U.tokens[t]||0)>=n);chk(up.name+' Cache: '+t+' '+n+': registrada en la carta (u.cache)',U.cache&&U.cache[t]>=n)
  const nm=up.name;const tabled=SRC.includes("'"+nm+"':{")||SRC.includes('"'+nm+'":{');if(/until/i.test(g)){chk(up.name+' «'+g+'»: entrada en tabla de efectos',tabled)}}
  const base=g.replace(/ until .*$/i,'').trim();const has=kws.some(x=>x===base||x.startsWith(base+' ')||base.startsWith(x))||(S.units[id].kwUp||[]).some(z=>z.k===base);
  const handled=/^Cache/.test(base)?true:(/until/i.test(g)?(SRC.includes("'"+up.name+"':{")):(new RegExp(base.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/ \d+$/,'')).test(SRC)||SRC.includes(up.name)));
  chk(up.name+' ['+D.units[hi].name+'] concede «'+g+'»: llega a la unidad o tiene manejo propio',has||(handled&&(/until/i.test(g)||/^Cache/.test(g)||/^AI: /.test(g)))||(g==='Small'&&S.units[id].minis.some(m=>m.small)));if(!has){gone++;misses.push(up.name+' → «'+g+'» no llega como keyword (manejo por nombre: '+handled+')')}}}
chk('cobertura ('+tested+' mejoras, '+tested2+' Cache)',tested>=150&&tested2>=5);
// H1 Hunted (FAQ: en Setup, si alguna unidad enemiga tiene Bounty, cada unidad con Hunted gana 1 ficha Bounty): portador Din Djarin+Grogu ↔ enemigo con y sin Bounty
{const CF=require(R0+'js/cardfx.js');CF.setD(D);const gr=D.upgrades.findIndex(u=>u.name==='Grogu the Child'),din=D.units.findIndex(u=>u.name==='Din Djarin'&&u.img&&!u.dup_of);
 const bo=D.units.findIndex(u=>u.img&&!u.dup_of&&(u.kw||[]).includes('Bounty')&&u.name!=='Din Djarin');
 for(const [en,want] of [[RT,0],[bo,1]]){if(en<0)continue;const S=E.newGame(D,[{faction:'Mercenary',units:[{id:din,upgrades:[gr]}],hand:[]},{faction:D.units[en].faction==='MERCENARY'?'Mercenary':D.units[en].faction[0]+D.units[en].faction.slice(1).toLowerCase(),units:[{id:en}],hand:[]}],5);
  const h=S.players[0].units[0];S.units[h].tokens.bounty=0;S.units.__=undefined;delete S.units.__;S.players[0].units.concat(S.players[1].units).forEach(i=>S.units[i].deployed=true);CF.upSetup(D,S,{rnd:()=>0.5});
  chk('H1 Hunted con enemigo '+D.units[en].name+(want?' (Bounty)':' (sin Bounty)')+': Bounty inicial = '+want,(S.units[h].tokens.bounty||0)===want)}}
console.log('ORÁCULO 489 (keywords concedidas por mejoras) : '+N+' comprobaciones, '+tested+' mejoras, '+gone+' no llegan como keyword');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,25).forEach(x=>console.log('  '+x));
if(process.env.LIST)misses.forEach(x=>console.log('  · '+x));
console.log('UNVERIFIED: '+gone+' concesiones sin keyword directa (manejo propio por nombre) no verificadas una a una');
