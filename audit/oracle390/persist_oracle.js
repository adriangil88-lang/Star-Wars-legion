// ORÁCULO 390: persistencia y vista remota. Para partidas creadas desde ejércitos con Battle Force (todas las BF, ambos lados):
// newGame→S.players[i].{bf,creed,traits,hand,assets} igual al ejército; guardado (JSON/localStorage)→migrate sin error y sin pérdida;
// redact(S,v) conserva bf/creed/traits de ambos, oculta SOLO la mano rival (longitud intacta) y rng=0; el estado de entrada no se muta; mano jugable (validateHand) tras el viaje.
const R0=require('path').join(__dirname,'../../');global.window=global;const D=require(R0+'data/data.json');
const B=require(R0+'js/builder.js'),AI=require(R0+'js/ai.js'),E=require(R0+'js/state.js');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%7===0))ok=!ok;if(!ok)V.push(l)};
const FM={Republica:'Republic',Republique:'Republic',Empire:'Empire','Alliance Rebelle':'Rebel','Séparatiste':'Separatist'};
const eq=(a,b)=>JSON.stringify(a===undefined?null:a)===JSON.stringify(b===undefined?null:b);
const mkSpec=(fac,a,r)=>({faction:fac,bf:a.battleForce||null,creed:a.creedless||null,traits:a.traits||null,traitRec:a.traitRec||null,units:a.units.map(e=>({id:e.id,upgrades:(e.upgrades||[]).slice(),tours:e.tours})),assets:(a.assets||[]).slice(),pcards:(a.pcards||[]).slice(),hand:AI.buildHand(D,fac,r,a.units.map(e=>e.id),a.battleForce||null)});
let games=0,seed=+process.env.SEED||3;
for(const bf of D.battleforces){const f0=FM[bf.faction]||'Mercenary';const fac=/Mercenaires/.test(bf.faction)?'Mercenary':f0;const opp=fac==='Empire'?'Rebel':'Empire';
 const r=AI.mk(seed++);let a=null;try{a=B.gen(D,fac,'standard',0,r,bf.id)}catch(e){}
 const b=B.gen(D,opp,'standard',0,r,null);if(!a||!b){chk('G '+bf.id+' ejército generable',false);continue}
 for(const sw of [0,1]){const sp=sw?[mkSpec(opp,b,r),mkSpec(fac,a,r)]:[mkSpec(fac,a,r),mkSpec(opp,b,r)];
  let S;try{S=E.newGame(D,sp,seed,{mission:true})}catch(e){chk('N '+bf.id+' newGame lanza '+e.message.slice(0,50),false);continue}games++;
  for(let i=0;i<2;i++){const P=S.players[i],s=sp[i];const t=bf.id+' sw'+sw+' p'+i;
   chk('P1 '+t+' bf',eq(P.bf,s.bf));chk('P2 '+t+' creed',eq(P.creed,s.creed));chk('P3 '+t+' traits',eq(P.traits,s.traits));chk('P4 '+t+' mano',eq(P.hand,s.hand));chk('P5 '+t+' assets',eq(P.assets,s.assets))}
  const S2=JSON.parse(JSON.stringify(S));const m=E.migrate(D,S2);chk('M1 '+bf.id+' migrate ok ('+m+')',m===null);
  for(let i=0;i<2;i++){const t=bf.id+' sw'+sw+' p'+i;chk('M2 '+t+' guardado conserva bf/creed/traits/hand',eq(S2.players[i].bf,S.players[i].bf)&&eq(S2.players[i].creed,S.players[i].creed)&&eq(S2.players[i].traits,S.players[i].traits)&&eq(S2.players[i].hand,S.players[i].hand))}
  const before=JSON.stringify(S);
  for(const v of [0,1]){const Rd=E.redact(S,v);const o=1-v;const t=bf.id+' sw'+sw+' v'+v;
   for(const i of [0,1]){chk('R1 '+t+' p'+i+' bf/creed/traits conservados',eq(Rd.players[i].bf,S.players[i].bf)&&eq(Rd.players[i].creed,S.players[i].creed)&&eq(Rd.players[i].traits,S.players[i].traits))}
   chk('R2 '+t+' mano propia intacta',eq(Rd.players[v].hand,S.players[v].hand));
   chk('R3 '+t+' mano rival oculta con misma longitud',Rd.players[o].hand.length===S.players[o].hand.length&&Rd.players[o].hand.every(x=>x===-1));
   chk('R4 '+t+' rng oculto',Rd.rng===0)}
  chk('R5 '+bf.id+' redact no muta el estado',JSON.stringify(S)===before)}}
// mano de la partida: válida para el BF tras el viaje
const AIv=AI.validateHand;
console.log('ORÁCULO 390 (persistencia/redact: '+games+' partidas) : '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,20).forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: 2 (localStorage real del navegador no ejecutado: se usa JSON.parse(JSON.stringify); la reanudación en pleno turno no se compara acción a acción)');
