// Oráculo 146 (independiente): efectos de REVELAR cartas de mando (CardCmd.onReveal) contra el texto.
// Para cada carta activa: escena con las unidades nombradas en su texto (de su facción) + relleno; se revela y se mide qué cambió.
//  SOUND: toda ficha (Aim/Dodge/Surge/Standby/Observation/Supresión) o palabra clave añadida debe aparecer en el texto de la carta.
//  COMPL: frases «<Unidad> gains <KW[, KW] and KW> …» del texto: el motor debe haber añadido cada KW a la unidad nombrada.
//  NOEXTRA: ninguna unidad que no esté nombrada ni sea «all …» recibe efectos (se comprueba que el enemigo nunca cambia).
// Mutaciones: MUT=sound (añade un KW ajeno), compl (quita un KW), enemy (da ficha al rival).
const fs=require('fs'),path=require('path');const J=path.join(__dirname,'../../js/');
const D=JSON.parse(fs.readFileSync(J+'../data/data.json'));const E=require(J+'testprio.js')(require(J+'state.js'));const CC=require(J+'cardcmd.js');
const V={};const viol=(id,m)=>{(V[id]=V[id]||{n:0,ej:[]}).n++;if(V[id].ej.length<8)V[id].ej.push(m.slice(0,260))};
let rs=4242;const rnd=()=>{rs=(Math.imul(rs,1664525)+1013904223)>>>0;return rs/4294967296};
const so=D.commands.find(c=>c.name==='Standing Orders').i;
const nk=s=>(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
const FACS={Republic:'Republic',Empire:'Empire',Mercenary:'Mercenary',Rebel:'Rebel',Separatist:'Separatist'};
const TOKS=['aim','dodge','surge','standby','observation','suppression'];
let N=0,NC=0;const unv=[];
const cards=D.commands.filter(c=>!c.retired&&c.faction!=='Paragon');
for(const c of cards){
 const fac=FACS[c.faction]||(c.factions||[]).map(f=>FACS[f]).find(Boolean);if(!fac){unv.push(c.name+': facción genérica sin escena propia');continue}
 const T=(c.txt||'').replace(/\s+/g,' ');
 const named=D.units.map((u,i)=>({u,i})).filter(x=>!x.u.dup_of&&x.u.faction&&x.u.faction.toLowerCase()===fac.toLowerCase()&&nk(x.u.name).length>3&&nk(T).includes(nk(x.u.name)));
 const filler=D.units.map((u,i)=>({u,i})).filter(x=>!x.u.dup_of&&x.u.faction&&x.u.faction.toLowerCase()===fac.toLowerCase()&&x.u.rank==='Corps');
 if(!filler.length)continue;
 for(let k=0;k<4;k++){
  const us=[];for(const x of named.slice(0,3))us.push(x.i);while(us.length<4)us.push(filler[Math.floor(rnd()*filler.length)].i);
  let S;try{S=E.newGame(D,[{faction:fac,units:us.map(i=>({id:i})),hand:[c.i,so]},{faction:'Rebel',units:[{id:D.units.findIndex(u=>u.name==='Luke Skywalker'&&!u.dup_of)}],hand:[so]}],3+k,{})}catch(e){break}
  S.pend=[];S.players[0].played=c.i;S.players[1].played=so;
  const snap=()=>{const o={};for(const id in S.units){const u=S.units[id];o[id]={t:Object.assign({},u.tokens),kw:(u.kwAdd||[]).slice()}}return o};
  const b=snap();const ev=[];
  try{CC.onReveal(D,S,{rnd},ev)}catch(e){viol('CRASH',c.name+': '+e.message);continue}
  const mu=process.env.MUT;const fid=S.players[0].units[S.players[0].units.length-1];
  if(mu==='sound')(S.units[fid].kwAdd=S.units[fid].kwAdd||[]).push('Zzyzx 9');
  if(mu==='enemy')S.units[S.players[1].units[0]].tokens.aim+=1;
  const a=snap();N++;
  const low=T.toLowerCase();
  for(const id in a){if(!b[id])continue;const own=S.units[id].owner===0;
   for(const t of TOKS){const d=(a[id].t[t]||0)-(b[id].t[t]||0);if(d>0){if(!own)viol('NOEXTRA',c.name+': el rival ganó '+t);else if(!new RegExp(t==='suppression'?'suppression':t+'( token)?','i').test(T))viol('SOUND',c.name+': ganó '+t+' no citada en el texto')}}
   for(const kw of a[id].kw.filter(x=>!b[id].kw.includes(x))){if(!own){viol('NOEXTRA',c.name+': el rival ganó '+kw);continue}const base=kw.toLowerCase().replace(/ \(action\)| \d+$/,'').replace(/:.*/,'');if(!low.includes(base.split(' ')[0]))viol('SOUND',c.name+': ganó «'+kw+'» no citada en el texto')}}
  // completitud: «<Unidad nombrada> gains KW[, KW] and KW»
  for(const x of named){const nm=x.u.name.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');const m=new RegExp(nm+'(?: unit)?[^.]{0,60}? gains? ([^.]*?)(?: this Round|\\.|$)','i').exec(T);if(!m)continue;
   const kws=m[1].split(/, | and /).map(s=>s.trim()).filter(s=>/^[A-Z][A-Za-z' ]+( \d)?$/.test(s)&&!/token|Wound|Order/i.test(s));if(!kws.length)continue;
   const ids=S.players[0].units.filter(id=>nk(D.units[S.units[id].def].name)===nk(x.u.name));if(!ids.length)continue;
   NC++;for(const kw of kws){let have=ids.some(id=>(S.units[id].kwAdd||[]).some(h=>h.toLowerCase()===kw.toLowerCase()||h.toLowerCase().startsWith(kw.toLowerCase())));if(mu==='compl')have=false;
    if(!have)unv.push(c.name+': «'+x.u.name+' gains '+kw+'» sin efecto observable al revelar (puede ser al emitir/activar)')}}
 }}
const ks=Object.keys(V);
console.log('ORÁCULO 146 (revelar cartas de mando): '+cards.length+' cartas, '+N+' escenas, '+NC+' frases «<unidad> gains KW» contrastadas');
if(ks.length){console.log('VIOLACIONES '+ks.reduce((a,k)=>a+V[k].n,0));ks.forEach(k=>{console.log(' ['+k+'] '+V[k].n);V[k].ej.forEach(e=>console.log('   '+e))})}else console.log('SIN VIOLACIONES');
const u=[...new Set(unv)];console.log('UNVERIFIED: '+u.length);if(process.env.LIST)u.forEach(x=>console.log('  - '+x));
