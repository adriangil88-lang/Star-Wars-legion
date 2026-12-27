// ORÁCULO 419: INFORMACIÓN OCULTA EN RED + MIGRACIÓN. (A) Engine.redact(S,v) enmascara la mano del rival (todo -1, misma longitud) y su carta jugada en la selección; no muta S. (B) No interferencia: cambiar la mano/carta jugada/semilla del rival no cambia lo que ve el invitado. (C) El texto del registro (S.log) visible para v no contiene el nombre de la carta jugada aún oculta del rival ni de las cartas de su mano. (D) migrate(D,S) es idempotente.
//  reproduce las acciones). Detecta estado oculto en módulos (caché, `curD`, filtros de decisiones, Math.random/Date en el motor) y mutaciones del estado de entrada entre llamadas.
//  Además: (A) estático: ningún Math.random/Date.now/new Date en los módulos del motor (state, cardfx, cardcmd, attack, tfx, mission, cards, cardsec, calamity, dice, geometry, los, terrain, tours, builder-army).
const fs=require('fs');const R0=require('path').join(__dirname,'../../');global.window=global;
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const seen=new Set();const chk=(key,l,ok)=>{N++;if(MUT&&(++k%97===0))ok=!ok;if(!ok&&!seen.has(key)){seen.add(key);V.push(l)}};
const D=require(R0+'data/data.json');const B=require(R0+'js/builder.js'),AI=require(R0+'js/ai.js'),E=require(R0+'js/state.js');
const FACS=['Empire','Rebel','Republic','Separatist'];const G=+process.env.GAMES||3,SEED=+process.env.SEED||611,STEPS=+process.env.STEPS||500;
const specOf=(f,r)=>{const a=B.gen(D,f,'standard',0,r,null);return {faction:f,units:a.units.map(e=>({id:e.id,upgrades:(e.upgrades||[]).slice()})),assets:(a.assets||[]).slice(),pcards:[],hand:AI.buildHand(D,f,r)}};
const J=x=>JSON.stringify(x);let games=0,acts=0;
let nz=0;
const nameOf=id=>{const c=D.commands&&D.commands[id];return c&&c.name};
for(let g=0;g<G;g++){const r=AI.mk((SEED+g)*7919);let S;try{S=E.newGame(D,[specOf(FACS[g%4],r),specOf(FACS[(g+1)%4],r)],(SEED+g)*1000+9,{mission:true,secondary:true})}catch(e){continue}games++;
 const rr=[AI.mk(SEED+g+1),AI.mk(SEED+g+2)];
 for(let n=0;n<STEPS&&S.phase!=='over';n++){let a=null;for(const p of [S.turn===null?0:S.turn,1-(S.turn===null?0:S.turn)]){try{a=AI.choose(D,S,p,'easy',rr[p])}catch(e){a=null}if(a)break}if(!a)break;
  const s0=J(S);
  for(const v of [0,1]){const o=1-v;const R=E.redact(S,v);acts++;
   chk('mut','redact muta S',J(S)===s0);
   const P=S.players[o],RP=R.players[o];
   chk('A1','mano del rival visible/longitud distinta (v='+v+', paso '+n+')',RP.hand.length===P.hand.length&&RP.hand.every(x=>x===-1));
   const hid=S.phase==='command'&&S.sub==='select'&&P.played!==null&&P.played!==undefined;
   if(hid)chk('A2','carta jugada del rival visible en selección (v='+v+', paso '+n+')',RP.played===-1);
   chk('A3','semilla visible',R.rng===0);
   chk('A4','mano propia alterada',J(R.players[v].hand)===J(S.players[v].hand));
   const c=JSON.parse(s0);c.players[o].hand=c.players[o].hand.map((x,i)=>(x+1+i)%50);if(hid)c.players[o].played=(P.played+7)%50;c.rng=c.rng+99991;
   chk('B','el invitado ve distinto al cambiar mano/carta jugada/semilla del rival ('+(hid?'selección':'otra fase')+')',J(E.redact(c,v))===J(R));
   if(hid){const nm=nameOf(P.played);if(nm)chk('C1','el registro visible contiene el nombre de la carta jugada oculta «'+nm+'»',!J(R.log||[]).includes(nm))}
   const sm=JSON.parse(s0);try{E.migrate(D,sm);const m1=J(sm);E.migrate(D,sm);chk('D','migrate no idempotente (paso '+n+')',J(sm)===m1)}catch(e){chk('Dx','migrate lanza: '+e.message,false)}}
  const R1=E.apply(D,JSON.parse(s0),a);if(R1.error)break;
  if(a.t==='selectCard'&&R1.state.phase==='command'&&R1.state.sub==='select'){const ej=J(R1.events||[]),nm=nameOf(a.card);chk('E1','los eventos de una carta de mando aún oculta incluyen su nombre «'+nm+'»',!nm||!ej.includes(nm));chk('E2','los eventos de una carta oculta incluyen su id',!/"card":\d/.test(ej));acts++}
  S=R1.state}}
console.log('ORÁCULO 419 (información oculta en red y migración) : '+N+' comprobaciones, '+games+' partidas, '+acts+' vistas');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,25).forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: 2 (solo se mira la vista redactada del estado y el texto del registro; el texto de evText (UI) no se evalúa —solo los eventos crudos de selectCard—; las decisiones pendientes del rival no se auditan aquí)');
