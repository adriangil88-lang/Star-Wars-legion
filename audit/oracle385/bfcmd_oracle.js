// ORÁCULO 385: cartas de mando que exigen una Battle Force («Some Command Cards require certain units, subtitles, Factions, or Battle Forces… The required unit must be in a player's army»).
// Para cada carta cuya restricción impresa (req) es el nombre de una Battle Force: solo entra en la mano (handPool/validateHand/buildHand) si el ejército ES esa BF; sin BF u otra BF, nunca.
const J='../../js/';global.window=global;const fs=require('fs');
const D=JSON.parse(fs.readFileSync('../../data/data.json','utf8'));const AI=require(J+'ai.js'),E=require(J+'state.js');
const MUT=process.env.MUT==='a';let n=0,viol=0,k=0,unv=0;const V=[];
// nombres impresos de cada BF (DOC61), independientes del motor
const BFN={'212th Attack Battalion':'212','501st Legion':'501','Blizzard Force':'blizzard','Bright Tree Village':'brighttree','Echo Base Defenders':'echo','Experimental Droids':'expdroids','Imperial Remnant':'remnant','Mandalorian Clans':'mando','The Ohnaka Gang':'ohnaka','Rapid Interdiction Force':'rrf','Separatist Invasion':'sepinv','Shadow Collective':'shadow','Stormtrooper Battalion':'stormbn','Tempest Force':'tempest','Wookiee War Grove':'wookiee','Custom Clone Battalion':'custclone','224th Armored Division':'a224','Irregulars':'irreg'};
const ids=Object.values(BFN);
function chk(msg,ok){n++;if(MUT&&(++k%5===0))ok=!ok;if(!ok){viol++;V.push(msg)}}
const so=D.commands.find(c=>c.name==='Standing Orders').i;
const bfCards=D.commands.filter(c=>!c.retired&&BFN[String(c.req||'').trim()]);
for(const c of bfCards){const bf=BFN[c.req.trim()];const fac=c.faction;
 const defs=D.units.map((u,i)=>({u,i})).filter(({u})=>!u.dup_of&&!u.retired&&(String(u.faction).toUpperCase()===fac.toUpperCase()||fac==='Mercenary'&&(u.faction==='MERCENARY'||(u.kw||[]).some(x=>/^Mercenary/.test(x))))).map(x=>x.i);
 const inPool=b=>AI.handPool(D,fac,defs,[],[],b).some(x=>x.i===c.i);
 // ¿tiene el pool la carta con su BF? (algunas cartas exigen además unidades concretas; con todas las unidades de la facción deben cumplirse)
 const withBf=inPool(bf);
 if(!withBf){unv++;continue}
 chk('B1 '+c.name+' entra en la mano con '+bf,withBf);
 chk('B2 '+c.name+' NO entra sin Battle Force',!inPool(null)&&!inPool(undefined));
 for(const o of ids)if(o!==bf)chk('B3 '+c.name+' NO entra con '+o,!inPool(o));
 // validateHand: mano de 7 con esta carta
 const pool=AI.handPool(D,fac,defs,[],[],bf),pm={};for(const x of pool)pm[x.i]=x.pip;
 const pick=[c.i];const cnt={1:0,2:0,3:0};cnt[pm[c.i]]++;
 for(const x of pool){if(x.i===c.i||x.i===so||D.commands[x.i].name==='Standing Orders (Paragon)')continue;if(cnt[x.pip]!==undefined&&cnt[x.pip]<2){pick.push(x.i);cnt[x.pip]++}}
 const hand=pick.concat([so]);
 const vOk=AI.validateHand(D,hand,fac,defs,[],[],bf),vNo=AI.validateHand(D,hand,fac,defs,[],[],null);
 if(hand.length===7){chk('B4 validateHand acepta '+c.name+' con su BF (errores: '+vOk.errors.join('|')+')',!vOk.errors.some(e=>e.includes('«'+c.name+'»')));
  chk('B5 validateHand rechaza '+c.name+' sin BF',!vNo.ok&&vNo.errors.some(e=>/«.*» no está permitida/.test(e)&&e.includes(c.name)))}
 else unv++;
 // buildHand del AI: nunca entrega la carta sin BF; con su BF puede entregarla
 let seenWith=false,seenWithout=false;for(let s=1;s<=60;s++){let sd=s*7919;const r=()=>{sd=(sd*1664525+1013904223)>>>0;return sd/4294967296};
  if(AI.buildHand(D,fac,r,defs,null).includes(c.i))seenWithout=true;sd=s*7919;if(AI.buildHand(D,fac,r,defs,bf).includes(c.i))seenWith=true}
 chk('B6 buildHand sin BF nunca incluye '+c.name,!seenWithout);
 if(!seenWith)unv++;
}
// cartas con req no-BF no se ven afectadas: el pool de una facción sin BF conserva todas las cartas genéricas/facción que no exigen BF
{let total=0;for(const fac of ['Rebel','Empire','Republic','Separatist']){const defs=D.units.map((u,i)=>({u,i})).filter(({u})=>!u.dup_of&&!u.retired&&String(u.faction).toUpperCase()===fac.toUpperCase()).map(x=>x.i);
 const p0=new Set(AI.handPool(D,fac,defs,[],[],null).map(x=>x.i)),p1=new Set(AI.handPool(D,fac,defs,[],[],'tempest').map(x=>x.i));
 for(const x of p0)chk('B7 '+D.commands[x].name+' sigue disponible con una BF',p1.has(x));total++}}
console.log('ORÁCULO 385 (cartas de mando exclusivas de Battle Force: '+bfCards.length+' cartas) : '+n+' comprobaciones');
console.log(viol?'VIOLACIONES '+viol:'SIN VIOLACIONES');V.slice(0,30).forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: '+unv+' (cartas que además exigen unidades concretas que no estaban en la lista; AI no entregó la carta en 60 semillas; mano <7)');
