// ORÁCULO 485: COORDINATE X — FAQ de keywords.
//  «Después de que una unidad con Coordinate reciba una Orden, puede emitir una Orden a una unidad aliada a Range 1 que tenga el nombre o tipo de unidad especificado. Solo puede elegir 1 de los nombres/tipos listados.»
//  C1 para cada unidad con «Coordinate: X» (cartas y especificaciones de mejoras) y cada unidad candidata del juego (aliada, desplegada, sin Orden, a ≤Range 1 de hueco): se ofrece ⇔ nombre/tipo encaja con alguna de las opciones (separadas por coma);
//  C2 a >Range 1 nunca; C3 con Orden ya emitida nunca; C4 enemiga nunca; C5 una unidad no se coordina a sí misma; C6 máximo 1 Orden (el pend permite elegir 1).
global.window=global;const R0=require('path').join(__dirname,'../../');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%61===0))ok=!ok;if(!ok&&V.length<40)V.push(l)};
const D=require(R0+'data/data.json'),E=require(R0+'js/state.js'),CF=require(R0+'js/cardfx.js');CF.setD(D);
const real=D.units.map((u,i)=>[u,i]).filter(([u])=>u.img&&!u.dup_of);
const hold=real.filter(([u])=>(u.kw||[]).some(x=>/^Coordinate:/.test(x)));
const indep=(spec,c)=>spec.split(',').map(s=>s.trim().toLowerCase()).some(x=>{const t=c.type.trim().toLowerCase(),nm=c.name.toLowerCase();
 if(x==='trooper')return /trooper$/.test(t);if(x==='vehicle')return /vehicle$/.test(t);if(x==='droid trooper')return /droid trooper$/.test(t);
 if(x==='mandalorian unit'||x==='mandalorian-icon unit')return /mandalorian/.test(t);return t===x||nm===x});
const st=real.find(([u])=>u.name==='Stormtroopers'&&u.faction==='EMPIRE')[1];
let tested=0,pos=0,neg=0,hs=0;
function game(hi,ci,own){const S=E.newGame(D,[{faction:'Empire',units:own?[{id:hi},{id:ci}]:[{id:hi}],hand:[]},{faction:'Rebel',units:own?[]:[{id:ci}],hand:[]}],3);S.pend=[];const h=S.players[0].units[0],c=own?S.players[0].units[1]:S.players[1].units[0];[h,c].forEach(id=>S.units[id].deployed=true);return {S,h,c}}
const put=(S,h,c,d)=>{S.units[h].minis.forEach((m,i)=>{m.x=10+(i%3)*1.2;m.y=18+Math.floor(i/3)*1.2;m.dead=false});S.units[c].minis.forEach((m,i)=>{m.x=10+d+(i%3)*1.2;m.y=18+Math.floor(i/3)*1.2;m.dead=false})};
const probe=(S,h)=>{S.pend=[];S.units[h].order={rank:'Corps',faceup:true};CF.afterIssued(D,S,{rnd:()=>0.5,rollRed:()=>[]},h,[]);return S.pend.find(p=>p.eff==='coordinate'&&p.data&&p.data.src===h)};
const sets=[];for(const [hu,hi] of hold)for(const kw of hu.kw.filter(x=>/^Coordinate:/.test(x)))sets.push({hi,label:hu.name+' «'+kw+'»',spec:kw.replace(/^Coordinate:\s*/,''),add:null});
for(const sp of ['Clone Trooper','Droid Trooper','Trooper'])sets.push({hi:st,label:'Stormtroopers+mejora «Coordinate: '+sp+'»',spec:sp,add:'Coordinate: '+sp});
for(const s of sets){hs++;const seen=new Set();
 for(const [cu,ci] of real){const key=cu.name+'|'+cu.type;if(seen.has(key))continue;seen.add(key);if(ci===s.hi&&false)continue;
  const g=game(s.hi,ci,true);if(s.add)g.S.units[g.h].kwAdd=[s.add];put(g.S,g.h,g.c,5);const pd=probe(g.S,g.h);const hu_=D.units[s.hi];const affOk=!cu.aff||cu.aff===hu_.aff||((hu_.kw||[]).some(x=>/^Allies of Convenience/.test(x))&&cu.faction==='MERCENARY');const want=indep(s.spec,cu)&&affOk;const amb=/mandalorian/i.test(s.spec)&&/^Mandalorian Resistance$/.test(cu.name); // Mandalorian Resistance: tipo Trooper con «Mandalorian» solo en el nombre (UNVERIFIED si lleva el icono)
const T=s.label+' ↔ '+cu.name+' ['+cu.type+']: ';tested++;want?pos++:neg++;
  const has=!!pd&&pd.cand.includes(g.c);if(!amb)chk(T+'C1 se ofrece='+want+' (motor '+has+')',has===want);
  if(pd)chk(T+'C6 máx. 1 Orden (min 0, max 1)',pd.max===1&&pd.min===0&&!pd.cand.includes(g.h));
  if(want){const g2=game(s.hi,ci,true);if(s.add)g2.S.units[g2.h].kwAdd=[s.add];put(g2.S,g2.h,g2.c,16);const p2=probe(g2.S,g2.h);chk(T+'C2 a >Range 1 no',!(p2&&p2.cand.includes(g2.c)));
   const g3=game(s.hi,ci,true);if(s.add)g3.S.units[g3.h].kwAdd=[s.add];put(g3.S,g3.h,g3.c,5);g3.S.units[g3.c].order={rank:'Corps',faceup:true};const p3=probe(g3.S,g3.h);chk(T+'C3 con Orden no',!(p3&&p3.cand.includes(g3.c)));
   const g4=game(s.hi,ci,false);if(s.add)g4.S.units[g4.h].kwAdd=[s.add];put(g4.S,g4.h,g4.c,5);const p4=probe(g4.S,g4.h);chk(T+'C4 enemiga no',!(p4&&p4.cand.includes(g4.c)))}}}
chk('cobertura ('+hs+' especificaciones, '+tested+' pares, '+pos+' encajan, '+neg+' no)',hs>=8&&pos>=20&&neg>=500);
console.log('ORÁCULO 485 (Coordinate) : '+N+' comprobaciones, '+tested+' pares');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,16).forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: 4 (Mandalorian Resistance (tipo Trooper, «Mandalorian» solo en el nombre) como «Mandalorian unit»; tipos derivados: «Droid Trooper» incluye Heavy Droid Trooper y «Trooper» todos los subtipos; Command Control Array/OOM-Series alcance 12"; Coordinate múltiple de varias instancias)');
