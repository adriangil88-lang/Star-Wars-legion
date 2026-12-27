// ORÁCULO 486: DIRECT X y ENTOURAGE X (Issue Orders) — FAQ de keywords.
//  Direct: «Durante Issue Orders, una unidad con Direct puede emitir una Orden a una unidad aliada a Range 2 que tenga el nombre o tipo de unidad especificado.»
//  Entourage: «… puede emitir una Orden a una unidad aliada a Range 2 que tenga el NOMBRE especificado.»
//  D1 para cada unidad con «Direct: X»/«Entourage: X» (cartas y mejoras) y cada unidad candidata del juego (aliada, desplegada, sin Orden, a ≤Range 2): se ofrece ⇔ encaja; D2 >Range 2 nunca; D3 con Orden nunca; D4 enemiga nunca; D5 respeta Afiliación (p.41); D6 max 1.
//  Especificaciones: Vehicle ⇒ tipo …Vehicle; «Imperial/…» unit ⇒ Facción; «Trooper Unit» ⇒ cualquier tipo …Trooper; «Clone/Droid Trooper Unit»; «Corps Trooper Unit» ⇒ rango Corps y Trooper; «AI Unit» ⇒ unidad con keyword AI; «Mercenary Trooper» ⇒ Facción Mercenary y Trooper; nombre exacto.
global.window=global;const R0=require('path').join(__dirname,'../../');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%71===0))ok=!ok;if(!ok&&V.length<40)V.push(l)};
const D=require(R0+'data/data.json'),E=require(R0+'js/state.js'),CF=require(R0+'js/cardfx.js');CF.setD(D);
const real=D.units.map((u,i)=>[u,i]).filter(([u])=>u.img&&!u.dup_of);
const isTr=u=>/trooper$/i.test(u.type.trim()),hasAI=u=>(u.kw||[]).some(x=>/^AI\b/.test(x));
const FAC={imperial:'EMPIRE',republic:'REPUBLIC',separatist:'SEPARATIST',rebel:'REBEL',mercenary:'MERCENARY'};
const indep=(spec,c,ent)=>{const x=spec.trim().toLowerCase();if(ent)return c.name.toLowerCase()===x;let m;
 if(c.name.toLowerCase()===x)return true;if(x==='vehicle')return /vehicle$/i.test(c.type.trim());if(x==='trooper unit')return isTr(c);if(x==='clone trooper unit'||x==='clone trooper')return c.type.trim()==='Clone Trooper';
 if(x==='droid trooper unit')return /droid trooper$/i.test(c.type.trim());if(x==='ai unit')return hasAI(c);if(x==='corps trooper unit')return c.rank==='Corps'&&isTr(c);
 if(m=/^(imperial|republic|separatist|rebel|mercenary) unit$/.exec(x))return c.faction===FAC[m[1]];if(x==='mercenary trooper')return c.faction==='MERCENARY'&&isTr(c);return null};
const st=real.find(([u])=>u.name==='Stormtroopers'&&u.faction==='EMPIRE')[1];
const sets=[];for(const [hu,hi] of real)for(const kw of hu.kw||[]){const m=/^(Direct|Entourage):\s*(.+)$/.exec(kw);if(m)sets.push({hi,label:hu.name+' «'+kw+'»',spec:m[2],ent:m[1]==='Entourage',add:null})}
for(const sp of ['Mercenary Trooper','Corps Trooper Unit','Clone Trooper','AI Unit'])sets.push({hi:st,label:'Stormtroopers+mejora «Direct: '+sp+'»',spec:sp,ent:false,add:'Direct: '+sp});
function game(hi,ci,own){const S=E.newGame(D,[{faction:'Empire',units:own?[{id:hi},{id:ci}]:[{id:hi}],hand:[]},{faction:'Rebel',units:own?[]:[{id:ci}],hand:[]}],3);S.pend=[];const h=S.players[0].units[0],c=own?S.players[0].units[1]:S.players[1].units[0];[h,c].forEach(id=>S.units[id].deployed=true);S.round=2;S.phase='command';S.sub='issue';return {S,h,c}}
const put=(S,h,c,d)=>{S.units[h].minis.forEach((m,i)=>{m.x=10+(i%3)*1.2;m.y=18+Math.floor(i/3)*1.2;m.dead=false});S.units[c].minis.forEach((m,i)=>{m.x=10+d+(i%3)*1.2;m.y=18+Math.floor(i/3)*1.2;m.dead=false})};
const probe=(S,h)=>{S.pend=[];CF.issueStep(D,S,{rnd:()=>0.5,rollRed:()=>[]},0,[]);return S.pend.find(p=>p.eff==='coordinate'&&p.data&&p.data.src===h)};
let tested=0,pos=0,neg=0,amb=0;
for(const s of sets){const seen=new Set();const hu_=D.units[s.hi];
 for(const [cu,ci] of real){const key=cu.name+'|'+cu.type+'|'+cu.faction;if(seen.has(key))continue;seen.add(key);
  const g=game(s.hi,ci,true);if(s.add)g.S.units[g.h].kwAdd=[s.add];put(g.S,g.h,g.c,10);const pd=probe(g.S,g.h);
  const affOk=!cu.aff||cu.aff===hu_.aff||((hu_.kw||[]).some(x=>/^Allies of Convenience/.test(x))&&cu.faction==='MERCENARY');const ex=indep(s.spec,cu,s.ent);const T=s.label+' ↔ '+cu.name+' ['+cu.type+(cu.faction==='MERCENARY'?'':' '+cu.faction)+']: ';
  if(ex===null){amb++;continue}const want=ex&&affOk;tested++;want?pos++:neg++;const has=!!pd&&pd.cand.includes(g.c);
  chk(T+'D1 se ofrece='+want+' (motor '+has+')',has===want);if(pd)chk(T+'D6 max 1',pd.max===1&&pd.min===0&&!pd.cand.includes(g.h));
  if(want){const g2=game(s.hi,ci,true);if(s.add)g2.S.units[g2.h].kwAdd=[s.add];put(g2.S,g2.h,g2.c,24);const p2=probe(g2.S,g2.h);chk(T+'D2 a >Range 2 no',!(p2&&p2.cand.includes(g2.c)));
   const g3=game(s.hi,ci,true);if(s.add)g3.S.units[g3.h].kwAdd=[s.add];put(g3.S,g3.h,g3.c,10);g3.S.units[g3.c].order={rank:'Corps',faceup:true};const p3=probe(g3.S,g3.h);chk(T+'D3 con Orden no',!(p3&&p3.cand.includes(g3.c)));
   const g4=game(s.hi,ci,false);if(s.add)g4.S.units[g4.h].kwAdd=[s.add];put(g4.S,g4.h,g4.c,10);const p4=probe(g4.S,g4.h);chk(T+'D4 enemiga no',!(p4&&p4.cand.includes(g4.c)))}}}
chk('cobertura ('+sets.length+' especificaciones, '+tested+' pares, '+pos+' encajan, '+neg+' no, '+amb+' ambiguos omitidos)',sets.length>=20&&pos>=30&&neg>=500);
console.log('ORÁCULO 486 (Direct/Entourage) : '+N+' comprobaciones, '+tested+' pares');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,20).forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: 3 (Direct: Flying Vehicle (Admiral Trench) sin definición de «Flying» en datos; «Mercenary Trooper» con unidades de otra Facción con keyword Mercenary; Direct de varias instancias)');
