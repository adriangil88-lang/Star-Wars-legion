// ORÁCULO 392: Afiliación y emisión de Órdenes (reglamento p.41 «Afiliación»; Shadow Collective: «las unidades con Transport pueden dar órdenes a las unidades transportadas sea cual sea su afiliación»; Allies of Convenience: puede dar Órdenes a Mercenary aliadas sin importar su Afiliación).
// Modelo independiente: target sin afiliación → siempre; misma afiliación → sí; Shadow + issuer.transport===target → sí; issuer con Allies of Convenience y target Mercenary → sí; resto no.
// Se compara con cardfx.canBeIssued(D,S,target,issuer) para TODOS los pares ordenados de unidades del jugador 0 en ejércitos generados de cada BF (y sin BF), con y sin transporte asignado.
const R0=require('path').join(__dirname,'../../');global.window=global;const D=require(R0+'data/data.json');
const B=require(R0+'js/builder.js'),AI=require(R0+'js/ai.js'),E=require(R0+'js/state.js'),CF=require(R0+'js/cardfx.js'),AT=require(R0+'js/attack.js');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%9===0))ok=!ok;if(!ok)V.push(l)};
const FM={Republica:'Republic',Republique:'Republic',Empire:'Empire','Alliance Rebelle':'Rebel','Séparatiste':'Separatist'};
let seed=+process.env.SEED||7,games=0,pairs=0,diffAff=0,shadowT=0,aoc=0,anyO=0;
const specOf=(fac,a,r)=>({faction:fac,bf:a.battleForce||null,creed:a.creedless||null,traits:a.traits||null,traitRec:a.traitRec||null,units:a.units.map(e=>({id:e.id,upgrades:(e.upgrades||[]).slice(),tours:e.tours})),assets:(a.assets||[]).slice(),pcards:(a.pcards||[]).slice(),hand:AI.buildHand(D,fac,r,a.units.map(e=>e.id),a.battleForce||null)});
const cases=[{id:null,fac:'Empire'},{id:null,fac:'Rebel'}].concat(D.battleforces.map(b=>({id:b.id,fac:/Mercenaires/.test(b.faction)?'Mercenary':FM[b.faction]})));
for(const c of cases)for(let rep=0;rep<3;rep++){const r=AI.mk(seed++);let a=null;try{a=B.gen(D,c.fac,'standard',0,r,c.id)}catch(e){}if(!a)continue;
 const opp=c.fac==='Empire'?'Rebel':'Empire';const b=B.gen(D,opp,'standard',0,r,null);if(!b)continue;
 let S;try{S=E.newGame(D,[specOf(c.fac,a,r),specOf(opp,b,r)],seed,{mission:true})}catch(e){continue}games++;
 const ids=S.players[0].units.filter(id=>S.units[id]&&!S.units[id].defeated);
 const trials=c.id==='shadow'?4:1;
 for(let tr=0;tr<trials;tr++){
  for(const id of ids)delete S.units[id].transport;
  if(trials>1)for(const id of ids)if(r()<0.5){const o=ids[Math.floor(r()*ids.length)];if(o!==id)S.units[id].transport=o}
  for(const i of ids)for(const t of ids){if(i===t)continue;const U=S.units[t],I=S.units[i];
   const at=U.aff||D.units[U.def].aff,ai=I.aff||D.units[I.def].aff;
   const aocI=AT.ukw(D,I).some(k=>/^Allies of Convenience$/i.test(k));const merc=D.units[U.def].faction==='MERCENARY'||AT.ukw(D,U).some(k=>/^Mercenary/i.test(k));
   const upN=(U.upgrades||[]).map(x=>typeof x==='number'?(D.upgrades[x]&&D.upgrades[x].name):(x&&x.name||x));const tris=upN.includes('Tristan Wren')&&(I.rank||D.units[I.def].rank)==='Corps',shaak=upN.includes('Shaak Ti')&&(I.facOv||D.units[I.def].faction)===(U.facOv||D.units[U.def].faction);
   let exp=true;if(at&&at!==ai){exp=!!(tris||shaak);if(tris||shaak)anyO++;else if(tris||shaak){}else if(c.id==='shadow'&&I.transport===t){exp=true;shadowT++}else if(aocI&&merc){exp=true;aoc++}else diffAff++}
   const got=CF.canBeIssued(D,S,t,i);pairs++;if(c.id==='irreg'&&exp&&!got)continue; // Irregulars: otra regla (Range 1 de un Operative) bloquea órdenes; solo se exige que no se permita lo prohibido
   
   chk('A '+(c.id||c.fac)+' '+D.units[I.def].name+'('+ai+')→'+D.units[U.def].name+'('+at+')'+(I.transport===t?' [transporta]':'')+' esperado '+exp+' motor '+got,got===exp)}}}
console.log('ORÁCULO 392 (afiliación/órdenes: '+games+' partidas, '+pairs+' pares; '+diffAff+' pares con afiliación distinta, '+shadowT+' por Transport Shadow, '+aoc+' por Allies of Convenience, '+anyO+' por Tristan Wren/Shaak Ti) : '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,25).forEach(x=>console.log('  '+x.slice(0,200)));
console.log('UNVERIFIED: 2 (afiliaciones temporales por mejora/Creed no recalculadas; resto de causas de bloqueo —Comms Jammer, Calamity, Irregulars— cubiertas por otros oráculos)');
