// ORÁCULO 497: «EVEN IF / EVEN THOUGH THEY DO NOT HAVE A X SLOT» y «MUST EQUIP AT LEAST N X UPGRADE» — texto de la mejora ⇔ army.validate.
//  E1 toda unidad que cumple la restricción de la mejora G puede equiparla aunque no tenga la ranura de G.type (sin error «ranuras»);
//  E2 una unidad sin la ranura que NO cumple la restricción recibe error (no se salta la restricción);
//  E3 la excepción concede UNA sola ranura: G + otra mejora del mismo tipo en una unidad sin ranura → error de ranuras;
//  M1 «must equip at least N X upgrade»: sin X → error; con X → sin ese error.
//  La extracción de frases es INDEPENDIENTE del motor (el motor sólo reconoce «even if they do not have a»).
global.window=global;const R0=require('path').join(__dirname,'../../');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%17===0))ok=!ok;if(!ok&&V.length<60)V.push(l)};
const D=require(R0+'data/data.json'),A=require(R0+'js/army.js');
const unitsAll=D.units.map((u,i)=>[u,i]).filter(([u])=>u.img&&!u.dup_of);
const errsOf=(ui,ups)=>{const u=D.units[ui];return A.validate(D,{format:'standard',faction:u.faction==='MERCENARY'?undefined:u.faction[0]+u.faction.slice(1).toLowerCase(),units:[{id:ui,upgrades:ups}]}).errors};
const EV=/even (?:if|though) (?:they|it|this unit) (?:do|does) not have an? ([A-Z][a-z]+) upgrade slot/;
const SP=/(?:^|\.\s+)(?!Units\b)((?:[A-Z0-9][\w-]*\s?)+?) units? (?:can|may) equip this card even (?:if|though)/;
const MU=/must equip at least (\d+) ([A-Z][a-z]+) upgrade/;
let ne=0,e1=0,e2=0,e3=0,nm=0;const sk=[];
for(let gi=0;gi<D.upgrades.length;gi++){const G=D.upgrades[gi];if(G.retired||(G.note||'').includes('duplicate'))continue;const t=G.txt||'';const m=EV.exec(t);
 if(m){const slot=m[1];ne++;chk('«'+G.name+'»: el tipo de la mejora ('+G.type+') coincide con la ranura de la excepción ('+slot+')',G.type===slot);
  const sp=SP.exec(t);const named=sp?sp[1].trim():null;let nElig=0,nInel=0;const other=D.upgrades.map((x,i)=>[x,i]).filter(([x,i])=>x.type===slot&&!x.retired&&i!==gi&&!(x.note||'').includes('duplicate')&&!EV.test(x.txt||''));
  for(const [u,ui] of unitsAll){if(((u.upgrades||{})[slot]||0)>0)continue;const e=errsOf(ui,[gi]);const restr=e.some(x=>/no permitida/.test(x))||(named!==null&&u.name!==named);const sl=e.some(x=>x.includes('ranuras '+slot+' '));
   if(!restr){nElig++;e1++;chk('E1 «'+G.name+'» en '+u.name+' (sin ranura '+slot+'): la excepción la admite',!sl);
    for(const [x,xi] of other){const e3e=errsOf(ui,[gi,xi]);if(e3e.some(z=>/no permitida|inexistente|única|limitada/.test(z)))continue;e3++;chk('E3 «'+G.name+'»+«'+x.name+'» en '+u.name+': solo una ranura excepcional → error de ranuras',e3e.some(z=>z.includes('ranuras '+slot+' ')));break}}
   else{nInel++;e2++;chk('E2 «'+G.name+'» en '+u.name+' (no cumple la restricción): error de restricción o de ranuras',e.some(x=>/no permitida/.test(x)||x.includes('ranuras '+slot+' ')))}}
  if(!nElig)sk.push(G.name+': ninguna unidad elegible sin ranura')}
 const mm=MU.exec(t);if(mm){const n=+mm[1],typ=mm[2];nm++;let holder=-1;for(const [u,ui] of unitsAll){const e=errsOf(ui,[gi]);if(e.some(x=>/no permitida|inexistente|retirada/.test(x)))continue;holder=ui;break}
  if(holder<0){sk.push(G.name+': sin portador');continue}
  const eNo=errsOf(holder,[gi]);chk('M1 «'+G.name+'» ('+D.units[holder].name+'): sin '+typ+' → error «al menos '+n+'»',eNo.some(z=>new RegExp('al menos '+n+' mejora '+typ).test(z)));
  const c=D.upgrades.map((x,i)=>[x,i]).find(([x,i])=>x.type===typ&&!x.retired&&!(x.note||'').includes('duplicate')&&!errsOf(holder,[gi,i]).some(z=>/no permitida|inexistente|única|limitada|ranuras/.test(z)));
  if(c)chk('M1 «'+G.name+'»: con '+c[0].name+' no hay error «al menos»',!errsOf(holder,[gi,c[1]]).some(z=>/al menos/.test(z)))}}
chk('cobertura ('+ne+' excepciones «even if/though», '+e1+' E1, '+e2+' E2, '+e3+' E3, '+nm+' «must equip»)',ne>=7&&e1>=20&&e2>=20&&nm>=2);
console.log('ORÁCULO 497 («even if…slot» y «must equip at least») : '+N+' comprobaciones, '+ne+' excepciones, '+nm+' must-equip');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,40).forEach(x=>console.log('  '+x));
if(process.env.LIST)sk.forEach(x=>console.log('  skip '+x));
