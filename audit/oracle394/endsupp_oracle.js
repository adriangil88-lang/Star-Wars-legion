// ORÁCULO 394: paso «Quitar fichas» de la Fase Final con reglas de Battle Force (PDF DOC61): base = cada unidad quita 1 Supresión.
// Tempest Force: «Units that are not within 3 of an allied Commander unit and do not have a [Comms] upgrade equipped remove 1 less Suppression token».
// Bright Tree Village: «[Ewok] units in this army remove 1 fewer Suppression token».
// Se despliegan las unidades del jugador 0 con Supresión 1-3 en posiciones controladas (cerca/lejos de un Commander aliado) y se ejecuta endPhase3 real; se compara la Supresión resultante con el modelo independiente.
const R0=require('path').join(__dirname,'../../');global.window=global;const D=require(R0+'data/data.json');
const B=require(R0+'js/builder.js'),AI=require(R0+'js/ai.js'),E=require(R0+'js/state.js');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%8===0))ok=!ok;if(!ok)V.push(l)};
const FM={Republica:'Republic',Republique:'Republic',Empire:'Empire','Alliance Rebelle':'Rebel','Séparatiste':'Separatist'};
const specOf=(fac,a,r)=>({faction:fac,bf:a.battleForce||null,creed:a.creedless||null,traits:a.traits||null,traitRec:a.traitRec||null,units:a.units.map(e=>({id:e.id,upgrades:(e.upgrades||[]).slice(),tours:e.tours})),assets:(a.assets||[]).slice(),pcards:(a.pcards||[]).slice(),hand:AI.buildHand(D,fac,r,a.units.map(e=>e.id),a.battleForce||null)});
const place=(S,id,x,y)=>{const U=S.units[id];U.deployed=true;U.minis.forEach((m,i)=>{if(m.dead)return;m.x=x+(i%5)*1.2;m.y=y+Math.floor(i/5)*1.2;m.ang=0})};
let seed=+process.env.SEED||21,games=0,cases=0,less=0;
const BFS=['tempest','brighttree','stormbn','212','mando','rrf'];
for(const bfid of BFS.concat([null]))for(let rep=0;rep<10;rep++){const bf=bfid&&D.battleforces.find(b=>b.id===bfid);const fac=bf?(/Mercenaires/.test(bf.faction)?'Mercenary':FM[bf.faction]):'Empire';
 const r=AI.mk(seed++);let a=null;try{a=B.gen(D,fac,'standard',0,r,bfid)}catch(e){}const o=B.gen(D,fac==='Empire'?'Rebel':'Empire',r&&'standard',0,r,null);if(!a||!o)continue;
 let S;try{S=E.newGame(D,[specOf(fac,a,r),specOf(fac==='Empire'?'Rebel':'Empire',o,r)],seed,{mission:true})}catch(e){continue}
 const ids=S.players[0].units.filter(id=>!S.units[id].token);if(ids.length<3)continue;games++;
 // enemigos lejos, sin suprimir
 for(const id of S.players[1].units){place(S,id,300+Math.random()*0,300);S.units[id].tokens.suppression=0}
 // cada unidad en su celda a 60 de distancia; algunas unidades se colocan cerca (8) de un Commander aliado
 const cmd=ids.filter(id=>D.units[S.units[id].def].rank==='Commander');const near=new Set();
 ids.forEach((id,i)=>{place(S,id,40+i*60,40);const U=S.units[id];U.tokens.suppression=1+(i%3);U.defeated=false});
 ids.forEach((id,i)=>{if(cmd.length&&cmd[0]!==id&&r()<0.5){const c=S.units[cmd[0]];const m=c.minis.find(m=>!m.dead);place(S,id,m.x+8,m.y+0);near.add(id)}});
 const before={};ids.forEach(id=>before[id]=S.units[id].tokens.suppression);
 try{E.endPhase3(S,D,[])}catch(e){chk('X '+(bfid||'sin BF')+' endPhase3 lanza '+e.message.slice(0,60),false);continue}
 for(const id of ids){const U=S.units[id],d=D.units[U.def];if(U.defeated)continue;
  let rem=1;
  if(bfid==='brighttree'&&/Ewok|^Wicket$|^Logray$/.test(d.name))rem=0;
  if(bfid==='tempest'){const comms=(U.upgrades||[]).some(ui=>D.upgrades[ui]&&D.upgrades[ui].type==='Comms');const nearC=cmd.some(c=>c!==id&&(c===cmd[0]?near.has(id):false));
   // cercanía: con 1 solo Commander colocado, el resto de Commanders está a 60+
   const nearAny=cmd.some(c=>c!==id&&(near.has(id)&&c===cmd[0]));if(!nearAny&&!comms)rem=0}
  let exp=Math.max(0,before[id]-rem);if((U.upgrades||[]).some(ui=>D.upgrades[ui]&&D.upgrades[ui].name==='Endurance')&&exp>0)exp--; // Endurance: quita 1 Supresión adicional (carta aparte)
  cases++;if(rem===0)less++;
  if(process.env.DBG&&U.tokens.suppression!==exp)console.log('DBG',d.name,JSON.stringify((U.upgrades||[]).map(ui=>D.upgrades[ui].name)),JSON.stringify(U.kwAdd),S.players[0].creed,S.players[0].armyAff);chk((bfid||'sin BF')+' '+d.name+' sup '+before[id]+' → esperado '+exp+', motor '+U.tokens.suppression+(near.has(id)?' [cerca Commander]':''),U.tokens.suppression===exp)}}
console.log('ORÁCULO 394 (Quitar fichas con reglas de BF: '+games+' partidas, '+cases+' unidades, '+less+' con «1 menos») : '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,20).forEach(x=>console.log('  '+x.slice(0,200)));
console.log('UNVERIFIED: 2 (el icono de mejora de Tempest y el de Ewok se leen de glifos perdidos del PDF: Comms / nombres Ewok; otras causas que impiden quitar Supresión—Entrench, Faith, etc.—en otros oráculos)');
