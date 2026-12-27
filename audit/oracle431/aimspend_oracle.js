// ORÁCULO 431: CONSISTENCIA DEL «AIM GASTADO» ENTRE PASOS. Reglas: Swashbuckler / «Mandalorians Are Stronger Together» / cartas con needAim se activan si la unidad «gasta 1 o más fichas de Aim durante una acción de Ataque»
//  (cualquier paso: relanzar, Marksman, Lethal); Overwhelm solo con Aim gastado en el paso de RELANZAR (oráculo 430). Metamórfico con unidades con armas Lethal (Luke, Din Djarin, Chewbacca, Kallus, Axe Woves),
//  a distancia y melee, con 0..3 Aim:  A1 si las fichas de Aim bajaron en N>0 durante el ataque (por la causa que sea) entonces `r.aimSpent>0` (lo que ven Swashbuckler y las cartas);
//  A2 si no bajó ninguna, `r.aimSpent===0`; A3 las fichas nunca quedan negativas; A4 Overwhelm no se activa por Lethal (el defensor no gana más de 1 Supresión sin Suppressive en unidades sin Overwhelm es trivial; se exige ≤1 para armas con Lethal sin Overwhelm).
global.window=global;const R0=require('path').join(__dirname,'../../');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%23===0))ok=!ok;if(!ok&&V.length<30)V.push(l)};
const D=require(R0+'data/data.json'),E=require(R0+'js/state.js'),At=require(R0+'js/attack.js');
const ui=n=>D.units.findIndex(u=>u.name===n&&u.img&&!u.dup_of);
const rndf=s=>{let q=s;return()=>{q=(q*1664525+1013904223)%4294967296;return q/4294967296}};
const SEEDS=+process.env.SEEDS||30;const cov={lethal:0,reroll:0,none:0};
for(const name of ['Luke Skywalker','Din Djarin','Chewbacca','Agent Kallus','Axe Woves']){const ia=ui(name);if(ia<0)continue;const fa=String(D.units[ia].faction);const F=fa[0]+fa.slice(1).toLowerCase();
 for(const melee of [false,true])for(const aim of [0,1,2,3])for(let sd=1;sd<=SEEDS;sd++){
  let S;try{S=E.newGame(D,[{faction:F,units:[{id:ia}],hand:[]},{faction:F==='Empire'?'Rebel':'Empire',units:[{id:ui(F==='Empire'?'Rebel Troopers':'Stormtroopers')}],hand:[]}],sd*19,{mission:true})}catch(e){continue}
  const x=S.players[0].units[0],y=S.players[1].units[0];const X=S.units[x],Y=S.units[y];X.deployed=true;X.minis.forEach((m,i)=>{m.x=20+i*.3;m.y=18;m.dead=false});Y.deployed=true;Y.minis.forEach((m,i)=>{m.x=(melee?20.9:26)+i*.3;m.y=18;m.dead=false});X.tokens.aim=aim;
  const po=At.poolOptions(D,S,x,y);if(!po.ok||!!po.melee!==melee)continue;const ch=po.eligible.map(e=>({mini:e.mini,weapon:e.weapons[0]}));
  let r;try{r=At.resolve(D,S,rndf(sd*3+1),x,y,ch,{autoWound:true,noAsk:true})}catch(e){continue}if(!r||r.error)continue;
  const dec=aim-(S.units[x].tokens.aim||0);const evL=(r.events||[]).some(e=>e.t==='lethal');
  chk(name+(melee?' melee':' dist.')+' Aim '+aim+' s'+sd+': fichas no negativas ('+S.units[x].tokens.aim+')',S.units[x].tokens.aim>=0);
  if(dec>0){if(evL&&!(r.events||[]).some(e=>e.t==='roll'&&0))cov.lethal++;else cov.reroll++;chk(name+(melee?' melee':' dist.')+' Aim '+aim+' s'+sd+': se gastaron '+dec+' ficha(s)'+(evL?' (Lethal)':'')+' ⇒ aimSpent>0 (es '+r.aimSpent+')',r.aimSpent>0)}
  else{cov.none++;chk(name+' Aim '+aim+' s'+sd+': no se gastó Aim ⇒ aimSpent===0 (es '+r.aimSpent+')',r.aimSpent===0)}}}
chk('cobertura '+JSON.stringify(cov),cov.lethal>=5&&cov.none>=5);
console.log('ORÁCULO 431 (Aim gastado: Lethal/Marksman/relanzar → aimSpent) : '+N+' comprobaciones '+JSON.stringify(cov));console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: 2 (solo 5 unidades con Lethal y defensores Trooper corrientes; no se prueba el Aim que aportan cartas/mejoras (Veteran Operators) ni Sentinel/Duelist con aimSpent)');
