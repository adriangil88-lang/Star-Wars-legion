// ORÁCULO 498: KEYWORDS DE MEJORAS CON MINIATURA («Add N … miniature(s)») — persistencia al ser derrotadas las miniaturas de la mejora.
//  Texto: «This unit has this keyword / these rules / this rule even if this/these miniature(s) is/are defeated» ⇒ la keyword concedida PERMANECE aunque mueran las minis de la mejora;
//  sin esa frase, la keyword se pierde cuando mueren todas las minis de la mejora (E.lostUpgrades).
//  La detección de la frase es INDEPENDIENTE (regex amplia, cualquier redacción hermana), el comportamiento se mide en el motor real.
global.window=global;const R0=require('path').join(__dirname,'../../');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%7===0))ok=!ok;if(!ok&&V.length<60)V.push(l)};
const D=require(R0+'data/data.json'),E=require(R0+'js/state.js'),At=require(R0+'js/attack.js');
const RT=D.units.findIndex(u=>u.name==='Rebel Troopers');
const holderFor=up=>{const r=up.restr||{},inc=r.include||{};const cand=D.units.map((u,i)=>[u,i]).filter(([u])=>u.img&&!u.dup_of);
 for(const [u,i] of cand){if(inc.unit&&!inc.unit.includes(u.name))continue;if(inc.faction&&!inc.faction.map(x=>x.toUpperCase()).includes(u.faction))continue;if(inc.rank&&!inc.rank.includes(u.rank))continue;if(inc.type&&!inc.type.some(t=>u.type.includes(t)))continue;return i}return -1};
const EVEN=/\bhas (?:this|these) (?:keyword|keywords|rule|rules) even if (?:this|these|the) miniatures? (?:is|are) defeated/i;
const ADD=/\bAdd (\d+)\b[^.]*\bminiatures?/;
let tested=0,keep=0,lose=0;const skip=[];
for(let ui=0;ui<D.upgrades.length;ui++){const up=D.upgrades[ui];if(up.retired||(up.note||'').includes('duplicate of'))continue;const t=up.txt||'';if(!ADD.test(t))continue;
 const hi=holderFor(up);if(hi<0){skip.push('sin portador: '+up.name);continue}
 const fac=D.units[hi].faction==='MERCENARY'?'Mercenary':D.units[hi].faction[0]+D.units[hi].faction.slice(1).toLowerCase();
 let S;try{S=E.newGame(D,[{faction:fac,units:[{id:hi,upgrades:[ui]}],hand:[]},{faction:'Rebel',units:[{id:RT}],hand:[]}],5)}catch(e){skip.push('newGame: '+up.name);continue}
 const id=S.players[0].units[0],U=S.units[id];const ku=(U.kwUp||[]).map(x=>x.k);const even=EVEN.test(t);
 // keywords concedidas por texto (extracción propia): «This unit gains X, Y and Z.»
 const gr=[];for(const g of t.matchAll(/[Tt]his unit gains ([^.]+)\./g))for(let x of g[1].split(/,\s*(?:and\s+)?|\s+and\s+/)){x=x.replace(/^\s*\[[^\]]+\]\s*/,'').trim();if(/^(Indomitable|Cache: [A-Za-z]+ \d|Immune: [A-Za-z ]+|Tough|Impervious|Relentless|Precise \d|Tactical \d|Inspire \d|Sharpshooter \d)$/.test(x))gr.push(x)}
 if(!gr.length){continue}
 tested++;
 const mine=U.minis.filter(m=>m.up===ui);chk(up.name+': el motor marca minis propias de la mejora (m.up) — '+mine.length,mine.length>0);
 const before=At.ukw(D,U);const has0=gr.every(g=>g.startsWith('Cache')||before.includes(g));chk(up.name+': concede '+gr.join('/')+' al equiparla',has0);
 mine.forEach(m=>m.dead=true);E.lostUpgrades(D,S,[]);const after=At.ukw(D,U);
 for(const g of gr){if(/^Cache/.test(g))continue;if(even){keep++;chk(up.name+': «'+g+'» permanece tras morir las minis de la mejora (texto: «has this/these … even if defeated»)',after.includes(g))}else{lose++;chk(up.name+': «'+g+'» se pierde al morir las minis de la mejora (sin frase «even if»)',!after.includes(g))}}}
chk('cobertura ('+tested+' mejoras con miniatura y keyword, '+keep+' permanecen, '+lose+' se pierden)',tested>=12&&keep>=8);
console.log('ORÁCULO 498 (keywords de mejoras con miniatura) : '+N+' comprobaciones, '+tested+' mejoras, '+keep+' persistentes, '+lose+' perdibles');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,40).forEach(x=>console.log('  '+x));
if(process.env.LIST)skip.forEach(x=>console.log('  skip '+x));
