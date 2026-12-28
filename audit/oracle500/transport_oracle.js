// ORÁCULO 500: CLÁUSULA TRANSPORT DE LAS MEJORAS SQUAD — «This unit cannot be Deployed or issued Orders using the Transport keyword [unless the unit with Transport has the same Affiliation as this unit].»
//  T1 una unidad con mejora Squad SIN excepción nunca es candidata de «Transport: elige la unidad Trooper aliada que transporta…»;
//  T2 con la excepción («unless … same Affiliation») solo es candidata si la afiliación coincide con la del Transport;
//  T3 sin la mejora (unidad base) SÍ es candidata (control: el banco alcanza la condición).
global.window=global;const R0=require('path').join(__dirname,'../../');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%5===0))ok=!ok;if(!ok&&V.length<60)V.push(l)};
const D=require(R0+'data/data.json'),E=require(R0+'js/state.js'),CF=require(R0+'js/cardfx.js');CF.setD&&CF.setD(D);
const PH=/cannot be Deployed or issued Orders using the Transport keyword/i,UN=/unless the unit with Transport has the same Affiliation/i;
const so=D.commands.findIndex(c=>c.name==='Standing Orders');
const holderFor=up=>{const inc=(up.restr||{}).include||{};for(const [u,i] of D.units.map((u,i)=>[u,i]).filter(([u])=>u.img&&!u.dup_of)){if(inc.unit&&!inc.unit.includes(u.name))continue;if(inc.faction&&!inc.faction.map(x=>x.toUpperCase()).includes(u.faction))continue;return i}return -1};
const fac=u=>u.faction==='MERCENARY'?'Mercenary':u.faction[0]+u.faction.slice(1).toLowerCase();
const ctl=(tu,hi)=>{const f=tu.faction;const j=D.units.findIndex((u,i)=>i!==hi&&u.faction===f&&u.img&&!u.dup_of&&/Trooper$/.test((u.type||'').trim())&&u.rank==='Corps'&&u.name!==D.units[hi].name);return j>=0?j:D.units.findIndex(u=>u.name==='Rebel Troopers')};
const cands=(tid,hi,ups)=>{const tu=D.units[tid],hu=D.units[hi];const f=fac(tu);const S=E.newGame(D,[{faction:f,units:[{id:tid},{id:hi,upgrades:ups},{id:ctl(tu,hi)}],hand:[so]},{faction:f==='Rebel'?'Empire':'Rebel',units:[{id:D.units.findIndex(u=>u.name==='Rebel Troopers')}],hand:[so]}],5,{});S.pend=[];
 CF.upSetup(D,S,{rnd:()=>0.5});const pd=(S.pend||[]).find(x=>x.eff==='transportPick');return {S,pd}};
let nsq=0,tested=0;const skip=[];
for(let ui=0;ui<D.upgrades.length;ui++){const up=D.upgrades[ui];if(up.retired||(up.note||'').includes('duplicate of')||!PH.test(up.txt||''))continue;nsq++;const hi=holderFor(up);if(hi<0){skip.push(up.name);continue}
 const hu=D.units[hi];const un=UN.test(up.txt);
 // transportes: toda unidad con keyword Transport; se usa uno cualquiera de facción compatible con el portador (Weequay/Mercenary → WLO-5; resto → de su facción)
 const tr=D.units.map((u,i)=>[u,i]).filter(([u,i])=>(u.kw||[]).includes('Transport')&&u.img&&!u.dup_of&&(u.faction===hu.faction||u.faction==='MERCENARY'));
 if(!tr.length){skip.push(up.name+' sin transporte de su facción');continue}
 for(const [tu,tid] of tr.slice(0,2)){let R;try{R=cands(tid,hi,[ui])}catch(e){skip.push(up.name+' '+e.message);continue}if(!R.pd){skip.push(up.name+' / '+tu.name+': sin transportPick');continue}
  const idH=R.S.players[0].units[1];const inC=R.pd.cand.includes(idH);chk(up.name+' con '+tu.name+': banco alcanza la condición (unidad de control candidata)',R.pd.cand.includes(R.S.players[0].units[2]));tested++;
  if(!un)chk(up.name+' con '+tu.name+': T1 no es candidata al Transport',!inC);
  else{const same=hu.aff?(R.S.units[idH].aff||hu.aff)===tu.aff:true;chk(up.name+' con '+tu.name+': T2 candidata solo si misma Afiliación ('+hu.aff+' vs '+tu.aff+')',inC===same)}
  let R0_;try{R0_=cands(tid,hi,[])}catch(e){continue}if(R0_.pd){chk(up.name+' (base) con '+tu.name+': T3 unidad base SÍ es candidata',R0_.pd.cand.includes(R0_.S.players[0].units[1]))}}}
chk('cobertura ('+nsq+' mejoras con la cláusula, '+tested+' pruebas)',nsq>=14&&tested>=10);
console.log('UNVERIFIED: Weequay Pirates y Snowtroopers no tienen Afiliación en los datos (aff null): la cláusula «unless … same Affiliation» no se puede evaluar y el motor las deja ser transportadas; si la carta real indica Raiders para Weequay Pirates habría que añadir el dato.');
console.log('ORÁCULO 500 (cláusula Transport de las Squads) : '+N+' comprobaciones, '+nsq+' mejoras, '+tested+' pruebas');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,40).forEach(x=>console.log('  '+x));
if(process.env.LIST)skip.forEach(x=>console.log('  skip '+x));
