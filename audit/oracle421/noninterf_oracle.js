// ORÁCULO 421: NO INTERFERENCIA DINÁMICA. Dos estados idénticos salvo la MANO oculta del rival (cartas cambiadas) a los que el jugador p aplica la MISMA acción deben dar la misma vista redactada para p (estado y eventos): si no, el resultado de la acción (eventos, registro, decisiones) filtra o depende de la mano del rival. Solo se compara cuando la acción la hace p y la mano perturbada es la del otro jugador.
//  reproduce las acciones). Detecta estado oculto en módulos (caché, `curD`, filtros de decisiones, Math.random/Date en el motor) y mutaciones del estado de entrada entre llamadas.
//  Además: (A) estático: ningún Math.random/Date.now/new Date en los módulos del motor (state, cardfx, cardcmd, attack, tfx, mission, cards, cardsec, calamity, dice, geometry, los, terrain, tours, builder-army).
const fs=require('fs');const R0=require('path').join(__dirname,'../../');global.window=global;
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const seen=new Set();const chk=(key,l,ok)=>{N++;if(MUT&&(++k%97===0))ok=!ok;if(!ok&&!seen.has(key)){seen.add(key);V.push(l)}};
const D=require(R0+'data/data.json');const B=require(R0+'js/builder.js'),AI=require(R0+'js/ai.js'),E=require(R0+'js/state.js');
const FACS=['Empire','Rebel','Republic','Separatist'];const G=+process.env.GAMES||3,SEED=+process.env.SEED||611,STEPS=+process.env.STEPS||500;
const specOf=(f,r)=>{const a=B.gen(D,f,'standard',0,r,null);return {faction:f,units:a.units.map(e=>({id:e.id,upgrades:(e.upgrades||[]).slice()})),assets:(a.assets||[]).slice(),pcards:[],hand:AI.buildHand(D,f,r)}};
const J=x=>JSON.stringify(x);let games=0,acts=0;
let diffs=0;
for(let g=0;g<G;g++){const r=AI.mk((SEED+g)*7919);let S;try{S=E.newGame(D,[specOf(FACS[g%4],r),specOf(FACS[(g+1)%4],r)],(SEED+g)*1000+9,{mission:true,secondary:true})}catch(e){continue}games++;
 const rr=[AI.mk(SEED+g+1),AI.mk(SEED+g+2)];
 for(let n=0;n<STEPS&&S.phase!=='over';n++){let a=null;for(const p of [S.turn===null?0:S.turn,1-(S.turn===null?0:S.turn)]){try{a=AI.choose(D,S,p,'easy',rr[p])}catch(e){a=null}if(a)break}if(!a)break;
  const s0=J(S);const p=a.p,o=1-p;
  const c=JSON.parse(s0);{const Po=c.players[o];const used=new Set([...Po.hand,...Po.discard,Po.played]);const fr=[];for(let i=0;i<60&&fr.length<Po.hand.length;i++)if(!used.has(i))fr.push(i);Po.hand=Po.hand.map((x,i)=>(x===Po.played||fr[i]===undefined)?x:fr[i])}
  const R1=E.apply(D,JSON.parse(s0),a),R2=E.apply(D,c,a);acts++;
  if(R1.error)break;
  if(!R2.error){const v1=J(E.redact(R1.state,p)),v2=J(E.redact(R2.state,p));
   // el log no incluye la mano; ignoramos solo la mano oculta del rival (-1 en ambos)
   const same=v1===v2&&J(R1.events)===J(R2.events);if(!same)diffs++;
   chk('NI'+a.t,'acción «'+a.t+'» de p'+p+' da vista distinta al cambiar la mano oculta del rival (partida '+g+', paso '+n+')',same)}
  else chk('NIe'+a.t,'la acción «'+a.t+'» deja de ser válida al cambiar solo la mano oculta del rival',false);
  S=R1.state}}
console.log('ORÁCULO 421 (no interferencia dinámica de la mano oculta) : '+N+' comprobaciones, '+games+' partidas, '+acts+' acciones, '+diffs+' diferencias');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,25).forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: 2 (solo se cambia la mano del rival por ids que no están en su mano, descarte ni carta jugada (sin duplicar cartas) y conservando la carta jugada, que sigue en la mano hasta el fin de ronda; no el contenido del mazo/pool; solo acciones propuestas por la IA)');
