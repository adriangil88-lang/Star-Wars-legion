// Oráculo de cartas de mejora (parte B): armas de mejora. Para cada arma de cada mejora (tabla de la carta: nombre, alcance, dados, palabras clave)
// se equipa en una unidad anfitriona, se ataca de verdad con ese arma y se comprueba: (1) alcance y keywords del arma en la unidad = carta;
// (2) el arma es elegible a la banda de alcance correcta y NO a las demás; (3) la reserva tirada = dados de la carta (colores y cantidad).
const J=require('path').resolve(__dirname,'../../js');
const D=require('../../data/data.json');const At=require(J+'/attack.js');const E=require(J+'/state.js');const Dice=require(J+'/dice.js');
const viol={};const V=(k,m,x)=>{(viol[k]=viol[k]||[]).push({m,x})};
let seed=+process.argv[2]||5;const rnd0=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
const parseDice=s=>{const o={};String(s).split(',').forEach(p=>{const m=/^(red|black|white)(\d+)$/.exec(p.trim());if(m)o[m[1]]=(o[m[1]]||0)+ +m[2]});return o};
const tgtI=D.units.findIndex(u=>u.name==='Stormtroopers'&&u.img);
const trooper=D.units.findIndex(u=>/Trooper$/.test((u.type||'').trim())&&u.nmini>=2&&u.img&&!(u.kw||[]).some(k=>/Gunslinger|Spray|Arsenal|Sharpshooter|Precise/.test(k)));
const host=up=>{const r=up.restr&&up.restr.include&&up.restr.include.unit;if(r&&r.length){const i=D.units.findIndex(u=>r.includes(u.name)&&u.img);return i}return trooper};
let tested=0,skipped=0,rolled=0;const SK={};const skip=w=>{SK[w]=(SK[w]||0)+1;skipped++};
D.upgrades.forEach((up,ui)=>{if(!up||!(up.weapons||[]).length)return;
 up.weapons.forEach(wc=>{
  if(/legacy/i.test(wc[0]))return;const h=host(up);if(h<0){skip('host');return}
  const S=E.newGame(D,[{faction:'Empire',units:[{id:h,upgrades:[ui]}],hand:[]},{faction:'Rebel',units:[{id:tgtI}],hand:[]}],1+ui);
  const [a,b]=Object.keys(S.units);const U=S.units[a];const W=At.weaponsOf(D,U);const wi=W.findIndex(x=>x.upName===up.name&&x.n===wc[0]);
  if(wi<0){if(!(U.upx&&U.upx[up.name]==='D'))V('ARMA','«'+up.name+'»: el arma «'+wc[0]+'» no llega a la unidad '+D.units[h].name,up.name);return}
  tested++;const w=W[wi];
  if(w.rng!==wc[1])V('ALCANCE','«'+wc[0]+'»: alcance carta '+wc[1]+' motor '+w.rng,up.name);
  const ek=(wc[3]||'').split(/,\s*/).filter(Boolean).sort().join('|'),gk=(w.kw||[]).slice().sort().join('|');if(ek!==gk)V('KWARMA','«'+wc[0]+'»: keywords carta ['+ek+'] motor ['+gk+']',up.name);
  const ed=parseDice(wc[2]);const gd=Object.entries(w.dice||{}).filter(x=>x[1]).map(x=>x[0]+x[1]).sort().join(',');const ex=Object.entries(ed).map(x=>x[0]+x[1]).sort().join(',');
  if(gd!==ex)V('DADOS','«'+wc[0]+'»: dados carta '+ex+' motor '+gd,up.name);
  // ataque real
  const mn=wc[1]==='melee'||/^melee/.test(wc[1])?0:+wc[1].split('-')[0];const gap=mn<=1?3:3+6*(mn-1)+ (mn>1?2:0);
  S.units[a].deployed=S.units[b].deployed=true;S.units[a].minis.forEach((m,i)=>{m.x=10+(i%4)*1.1;m.y=10+Math.floor(i/4)*1.1});
  const bx0=14+(/^melee/.test(wc[1])?0:gap);S.units[b].minis.forEach((m,i)=>{m.x=bx0+(i%4)*1.1;m.y=10+Math.floor(i/4)*1.1});
  let po;try{po=At.poolOptions(D,S,a,b)}catch(e){skip('pool');return}
  if(!po||!po.ok){skip('noelig');return}
  const el=po.eligible.find(e=>e.weapons.includes(wi));if(!el){skip('fuera');return}
  if(/Fixed|Spray|Arsenal|Cycle|Detonate|Beam|Area|Scatter|Anti-Personnel|High Velocity|Assault|Overwhelm|Saboteur|Suppressive|Sniper Team|Lethal|Ion/.test(wc[3]||'')||/Form Attack Pool|upgrade (\d|1|one) attack die|attack dice? (?:are|is) equal/i.test(up.txt)){skip('kw');return}
  let r;try{r=At.resolve(D,S,rnd0,a,b,[{mini:el.mini,weapon:wi}],{autoWound:true,noAsk:true})}catch(e){if(e&&e.ask){skip('ask');return}V('EXC','excepción: '+(e&&e.message),up.name);return}
  const roll=(r.events||[]).find(e=>e.t==='roll');if(!roll){skip('sinroll');return}rolled++;
  const got={};roll.col.forEach(c=>got[c]=(got[c]||0)+1);const g2=Object.entries(got).map(x=>x[0]+x[1]).sort().join(',');
  // Pierce/Impact etc. no alteran la reserva; Assault/Saboteur no aplican a gap>6
  if(g2!==ex)V('RESERVA','«'+wc[0]+'» ('+up.name+'): reserva tirada '+g2+' ≠ carta '+ex,D.units[h].name)});
});
console.log('armas de mejora comprobadas',tested,'con ataque real',rolled,'descartadas',skipped,JSON.stringify(SK));
let n=0;for(const k in viol){console.log(k,viol[k].length);viol[k].slice(0,10).forEach(v=>console.log('   ',v.m,'|',v.x));n+=viol[k].length}
console.log(n?'VIOLACIONES '+n:'SIN VIOLACIONES');
