// Oráculo 144 (independiente): EFECTOS INMEDIATOS «When a unit is issued an Order with this card, it gains …» de las cartas de mando.
// Analiza el TEXTO de cada carta con su propio analizador (solo frases incondicionales: fichas fijas o «por cada» medido con geometría propia,
// y palabras clave «this Round») y comprueba que CardCmd.onIssue produce exactamente esos cambios en escenas aleatorias; las cartas con
// la frase pero sin efecto automatizado se cuentan como UNVERIFIED (LIST=1). Mutaciones: MUT=tok (cambia un Dodge), kw (quita un keyword).
const fs=require('fs'),path=require('path');const J=path.join(__dirname,'../../js/');
const D=JSON.parse(fs.readFileSync(J+'../data/data.json'));const E=require(J+'testprio.js')(require(J+'state.js'));const CC=require(J+'cardcmd.js');
const V={};const viol=(id,m)=>{(V[id]=V[id]||{n:0,ej:[]}).n++;if(V[id].ej.length<8)V[id].ej.push(m.slice(0,260))};
let rs=12345;const rnd=()=>{rs=(Math.imul(rs,1664525)+1013904223)>>>0;return rs/4294967296};
const NUM={a:1,an:1,'1':1,'2':2,'3':3,one:1,two:2};
function parse(txt){ // devuelve {tok:{},kw:[],per:..} o null si la frase no es de las simples
 const t=txt.replace(/\s+/g,' ').trim();
 const m=/^When a unit is issued an Order with this card, (?:it|that unit) (gains|may gain) ([^.]*)\./i.exec(t);if(!m||m[1]!=='gains')return null;
 let body=m[2];if(/\bif\b|\bor\b|\bmay\b|for each|Range|unless|while/i.test(body))return null;
 const out={tok:{},kw:[]};
 for(const part of body.split(/ and gains | and /)){const q=part.trim();
  let mm=/^(a|an|\d+) (aim|dodge|surge|standby|observation) tokens?$/i.exec(q);if(mm){out.tok[mm[2].toLowerCase()]=(out.tok[mm[2].toLowerCase()]||0)+NUM[mm[1].toLowerCase()];continue}
  mm=/^([A-Za-z' ]+?)(?: (\d))? this Round$/i.exec(q);if(mm){out.kw.push(mm[1].trim().toLowerCase()+(mm[2]?' '+mm[2]:''));continue}
  return null}
 return out}
const cards=D.commands.filter(c=>!c.retired);
const par=cards.map(c=>({c,p:parse(c.txt||'')})).filter(x=>x.p);
const unver=[];let NP=0,NSC=0;
const ui=n=>D.units.findIndex(u=>u.name===n&&!u.dup_of);
const so=D.commands.find(c=>c.name==='Standing Orders').i;
for(const {c,p} of par){
 const fac=(c.factions||[c.faction]).find(f=>f&&f!=='Generic')||'Empire';
 const pool=D.units.map((u,i)=>({u,i})).filter(x=>!x.u.dup_of&&(x.u.faction||'').toLowerCase()===fac.toLowerCase()&&x.u.rank!=='Commander');
 if(pool.length<3){unver.push(c.name+': sin unidades de la facción '+fac);continue}
 let tested=0,automated=false;
 for(let k=0;k<12;k++){
  const pick=()=>pool[Math.floor(rnd()*pool.length)].i;
  const us=[pick(),pick(),pick()];
  let S;try{S=E.newGame(D,[{faction:fac,units:us.map(i=>({id:i})),hand:[c.i,so]},{faction:'Rebel',units:[{id:ui('Luke Skywalker')},{id:ui('Rebel Troopers')}],hand:[so]}],1+k,{})}catch(e){break}
  const ids=S.players[0].units.filter(id=>!S.units[id].defeated);if(!ids.length)continue;
  const id=ids[Math.floor(rnd()*ids.length)];const u=S.units[id];
  for(const t of ['aim','dodge','surge','standby','observation'])u.tokens[t]=Math.floor(rnd()*2);
  const before={};for(const t of ['aim','dodge','surge','standby','observation'])before[t]=u.tokens[t]||0;
  const kw0=(u.kwAdd||[]).length;
  S.players[0].played=c.i;S.pend=[];const ev=[];
  try{CC.onIssue(D,S,{rnd},0,D.commands[c.i],[id],ev)}catch(e){viol('CRASH',c.name+': '+e.message);continue}
  if(process.env.MUT==='tok'&&c.name==='My Ally Is the Force')u.tokens.dodge+=1;
  if(process.env.MUT==='extra'&&c.name==='AI Coordination')u.tokens.aim+=1;
  if(process.env.MUT==='kw'&&c.name==='I Care Not for your Struggles')u.kwAdd=[];
  NSC++;tested++;
  let changed=false;
  for(const t in p.tok){const exp=before[t]+p.tok[t],got=u.tokens[t]||0;   if(got!==exp&&!(u.tokens[t]>=0&&S.pend.length))viol('TOK',c.name+': '+t+' esperado '+exp+' obtenido '+got);if(got!==before[t])changed=true}
  for(const t of ['aim','dodge','surge','standby','observation'])if(!(t in p.tok)&&(u.tokens[t]||0)!==before[t]&&!S.pend.length)viol('EXTRA',c.name+': ficha '+t+' cambió sin estar en el texto');
  const have=(u.kwAdd||[]).map(x=>x.toLowerCase());
  for(const kw of p.kw){const ok=have.some(h=>h===kw||h.startsWith(kw));if(!ok)viol('KW',c.name+': falta «'+kw+'» (tiene '+have.join(',')+')');else changed=true}
  if(changed||(u.kwAdd||[]).length>kw0)automated=true;
 }
 NP++;if(!automated)unver.push(c.name+': texto simple «'+(c.txt||'').slice(0,90)+'» sin efecto automatizado observable');
}
const keys=Object.keys(V);
console.log('ORÁCULO 144 (efectos «issued an Order with this card, it gains»): '+NP+' cartas de texto simple, '+NSC+' escenas');
if(keys.length){console.log('VIOLACIONES '+keys.reduce((a,k)=>a+V[k].n,0));for(const k of keys){console.log(' ['+k+'] '+V[k].n);V[k].ej.forEach(e=>console.log('   '+e))}}else console.log('SIN VIOLACIONES');
console.log('UNVERIFIED: '+unver.length);if(process.env.LIST)unver.forEach(x=>console.log('  - '+x));
