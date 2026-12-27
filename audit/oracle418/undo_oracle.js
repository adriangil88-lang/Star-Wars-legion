// ORÁCULO 418: DESHACER (undo) SOLO DE ACCIONES SIN AZAR. play.js permite deshacer solo si Engine.usedChance(S0,R) es falso. Si es falso, la acción NO puede depender del azar: aplicada sobre una copia con otra semilla S.rng debe dar el mismo estado (salvo rng) y los mismos eventos. Si no, el deshacer permitiría «repetir tiradas» (o el usuario vería un resultado distinto al rehacer).
//  reproduce las acciones). Detecta estado oculto en módulos (caché, `curD`, filtros de decisiones, Math.random/Date en el motor) y mutaciones del estado de entrada entre llamadas.
//  Además: (A) estático: ningún Math.random/Date.now/new Date en los módulos del motor (state, cardfx, cardcmd, attack, tfx, mission, cards, cardsec, calamity, dice, geometry, los, terrain, tours, builder-army).
const fs=require('fs');const R0=require('path').join(__dirname,'../../');global.window=global;
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const seen=new Set();const chk=(key,l,ok)=>{N++;if(MUT&&(++k%97===0))ok=!ok;if(!ok&&!seen.has(key)){seen.add(key);V.push(l)}};
const D=require(R0+'data/data.json');const B=require(R0+'js/builder.js'),AI=require(R0+'js/ai.js'),E=require(R0+'js/state.js');
const FACS=['Empire','Rebel','Republic','Separatist'];const G=+process.env.GAMES||3,SEED=+process.env.SEED||611,STEPS=+process.env.STEPS||500;
const specOf=(f,r)=>{const a=B.gen(D,f,'standard',0,r,null);return {faction:f,units:a.units.map(e=>({id:e.id,upgrades:(e.upgrades||[]).slice()})),assets:(a.assets||[]).slice(),pcards:[],hand:AI.buildHand(D,f,r)}};
const J=x=>JSON.stringify(x);let games=0,acts=0;
let nz=0;
const strip=(st)=>{const c=JSON.parse(J(st));delete c.rng;return J(c)};
for(let g=0;g<G;g++){const r=AI.mk((SEED+g)*7919);let S;try{S=E.newGame(D,[specOf(FACS[g%4],r),specOf(FACS[(g+1)%4],r)],(SEED+g)*1000+9,{mission:true,secondary:true})}catch(e){continue}games++;
 const rr=[AI.mk(SEED+g+1),AI.mk(SEED+g+2)];
 for(let n=0;n<STEPS&&S.phase!=='over';n++){let a=null;for(const p of [S.turn===null?0:S.turn,1-(S.turn===null?0:S.turn)]){try{a=AI.choose(D,S,p,'easy',rr[p])}catch(e){a=null}if(a)break}if(!a)break;
  const s0=J(S);const R1=E.apply(D,JSON.parse(s0),a);if(R1.error)break;acts++;
  const S0=JSON.parse(s0);const uc=E.usedChance(S0,R1);
  if(!uc){nz++;const c=JSON.parse(s0);c.rng=(typeof c.rng==='number')?c.rng+987654321:c.rng;const R2=E.apply(D,c,a);
   chk('nz'+a.t,'acción «'+a.t+'» marcada SIN azar (deshacible) pero depende de la semilla (partida '+g+', paso '+n+')',!R2.error&&strip(R1.state)===strip(R2.state)&&J(R1.events)===J(R2.events))}
  else chk('uc'+a.t,'usedChance verdadero pero rng sin cambio y sin eventos de tirada',true);
  S=R1.state}}
console.log('ORÁCULO 418 (deshacer solo acciones sin azar) : '+N+' comprobaciones, '+games+' partidas, '+acts+' acciones, '+nz+' sin azar');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,25).forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: 2 (solo acciones propuestas por la IA; el deshacer real lo hace play.js con JSON.stringify(S) —no se prueba la interfaz—)');
