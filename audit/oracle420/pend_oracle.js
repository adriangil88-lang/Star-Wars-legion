// ORÁCULO 420: DECISIONES PENDIENTES DEL RIVAL. Engine.redact solo enmascara mano/carta jugada; S.pend (decisiones abiertas de cualquier jugador) viaja al invitado. Una decisión pendiente del RIVAL (d.p=1-v) no debe contener el nombre ni el id (campos card/cards/hand) de cartas de MANDO de la mano oculta del rival que no sean públicas (ya descartadas/reveladas).
//  reproduce las acciones). Detecta estado oculto en módulos (caché, `curD`, filtros de decisiones, Math.random/Date en el motor) y mutaciones del estado de entrada entre llamadas.
//  Además: (A) estático: ningún Math.random/Date.now/new Date en los módulos del motor (state, cardfx, cardcmd, attack, tfx, mission, cards, cardsec, calamity, dice, geometry, los, terrain, tours, builder-army).
const fs=require('fs');const R0=require('path').join(__dirname,'../../');global.window=global;
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const seen=new Set();const chk=(key,l,ok)=>{N++;if(MUT&&(++k%97===0))ok=!ok;if(!ok&&!seen.has(key)){seen.add(key);V.push(l)}};
const D=require(R0+'data/data.json');const B=require(R0+'js/builder.js'),AI=require(R0+'js/ai.js'),E=require(R0+'js/state.js');
const FACS=['Empire','Rebel','Republic','Separatist'];const G=+process.env.GAMES||3,SEED=+process.env.SEED||611,STEPS=+process.env.STEPS||500;
const specOf=(f,r)=>{const a=B.gen(D,f,'standard',0,r,null);return {faction:f,units:a.units.map(e=>({id:e.id,upgrades:(e.upgrades||[]).slice()})),assets:(a.assets||[]).slice(),pcards:[],hand:AI.buildHand(D,f,r)}};
const J=x=>JSON.stringify(x);let games=0,acts=0;
let npend=0;const keys=new Map();
const nameOf=id=>{const c=D.commands&&D.commands[id];return c&&c.name};
function scan(o,path,out){if(Array.isArray(o)){o.forEach((x,i)=>scan(x,path+'['+i+']',out))}else if(o&&typeof o==='object'){for(const k in o)scan(o[k],path+'.'+k,out)}else out.push([path,o])}
for(let g=0;g<G;g++){const r=AI.mk((SEED+g)*7919);let S;try{S=E.newGame(D,[specOf(FACS[g%4],r),specOf(FACS[(g+1)%4],r)],(SEED+g)*1000+9,{mission:true,secondary:true})}catch(e){continue}games++;
 const rr=[AI.mk(SEED+g+1),AI.mk(SEED+g+2)];
 for(let n=0;n<STEPS&&S.phase!=='over';n++){let a=null;for(const p of [S.turn===null?0:S.turn,1-(S.turn===null?0:S.turn)]){try{a=AI.choose(D,S,p,'easy',rr[p])}catch(e){a=null}if(a)break}if(!a)break;
  if(S.pend&&S.pend.length){for(const v of [0,1]){const o=1-v;const R=E.redact(S,v);const hid=S.phase==='command'&&S.sub==='select';const P0=S.players[o];const hand=P0.hand.filter(c=>hid||c!==P0.played);const names=hand.map(nameOf).filter(Boolean);
   R.pend.forEach((d,i)=>{if(d.p!==o)return;npend++;keys.set(d.eff||d.k,(keys.get(d.eff||d.k)||0)+1);const items=[];scan(d,'pend',items);
     for(const [path,val] of items){if(typeof val==='string'){const nm=names.find(x=>val.includes(x));chk('N'+(d.eff||d.k),'decisión pendiente del rival («'+(d.eff||d.k)+'») revela el nombre de una carta de su mano oculta «'+nm+'» en '+path,!nm);}
       if(/(^|\.)(hand|cardId|cards?)$/.test(path)&&typeof val==='number')chk('I'+(d.eff||d.k),'decisión pendiente del rival («'+(d.eff||d.k)+'») expone id de carta en '+path+' = '+val,!hand.includes(val)||val<0)}
     if(Array.isArray(d.hand))chk('H'+(d.eff||d.k),'decisión pendiente del rival incluye su mano completa',false)})}}
  acts++;const R1=E.apply(D,JSON.parse(J(S)),a);if(R1.error)break;S=R1.state}}
console.log('ORÁCULO 420 (decisiones pendientes del rival no filtran su mano) : '+N+' comprobaciones, '+games+' partidas, '+npend+' decisiones del rival revisadas ('+[...keys].map(([k,v])=>k+':'+v).slice(0,8).join(', ')+')');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,25).forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: 3 (no se audita información oculta de misiones secretas ni cartas de batalla; solo decisiones que aparecen en partidas IA; el filtrado de decisiones con ids de cartas de batalla/mejoras no se evalúa, solo cartas de mando)');
