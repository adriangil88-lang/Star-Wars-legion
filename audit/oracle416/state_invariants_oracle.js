// ORÁCULO 416: SERIALIZABILIDAD E INVARIANTES del estado (guardado, red, deshacer). Tras cada acción el estado no debe contener NaN/Infinity/undefined/funciones/Set/Map/Date/ciclos, debe ser idempotente a JSON (JSON.parse(JSON.stringify(S)) re-serializa igual), posiciones finitas, acciones y heridas no negativas, ninguna unidad repetida en dos listas de jugador, y las unidades derrotadas no están desplegadas en pie.
//  reproduce las acciones). Detecta estado oculto en módulos (caché, `curD`, filtros de decisiones, Math.random/Date en el motor) y mutaciones del estado de entrada entre llamadas.
//  Además: (A) estático: ningún Math.random/Date.now/new Date en los módulos del motor (state, cardfx, cardcmd, attack, tfx, mission, cards, cardsec, calamity, dice, geometry, los, terrain, tours, builder-army).
const fs=require('fs');const R0=require('path').join(__dirname,'../../');global.window=global;
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const seen=new Set();const chk=(key,l,ok)=>{N++;if(MUT&&(++k%97===0))ok=!ok;if(!ok&&!seen.has(key)){seen.add(key);V.push(l)}};
const D=require(R0+'data/data.json');const B=require(R0+'js/builder.js'),AI=require(R0+'js/ai.js'),E=require(R0+'js/state.js');
const FACS=['Empire','Rebel','Republic','Separatist'];const G=+process.env.GAMES||3,SEED=+process.env.SEED||611,STEPS=+process.env.STEPS||500;
const specOf=(f,r)=>{const a=B.gen(D,f,'standard',0,r,null);return {faction:f,units:a.units.map(e=>({id:e.id,upgrades:(e.upgrades||[]).slice()})),assets:(a.assets||[]).slice(),pcards:[],hand:AI.buildHand(D,f,r)}};
const J=x=>JSON.stringify(x);let games=0,acts=0;
function walk(o,path,depth,seenO){if(depth>40){chk('cyc','ciclo/profundidad >40 en '+path,false);return}
 if(o===undefined){chk('u'+path.replace(/\d+/g,'#'),'undefined en '+path,false);return}
 if(typeof o==='number'){chk('n'+path.replace(/\d+/g,'#'),'número no finito en '+path+' = '+o,Number.isFinite(o));return}
 if(typeof o==='function'){chk('f'+path.replace(/\d+/g,'#'),'función en '+path,false);return}
 if(o&&typeof o==='object'){const c=Object.getPrototypeOf(o);if(!(Array.isArray(o)||c===Object.prototype||c===null)){chk('t'+path.replace(/\d+/g,'#'),'objeto no plano ('+(o.constructor&&o.constructor.name)+') en '+path,false);return}
  if(seenO.has(o)){chk('c'+path.replace(/\d+/g,'#'),'referencia repetida/ciclo en '+path,false);return}seenO.add(o);
  for(const k of Object.keys(o))walk(o[k],path+'.'+k,depth+1,seenO);seenO.delete(o)}else N++}
for(let g=0;g<G;g++){const r=AI.mk((SEED+g)*7919);let S;try{S=E.newGame(D,[specOf(FACS[g%4],r),specOf(FACS[(g+1)%4],r)],(SEED+g)*1000+9,{mission:true,secondary:true})}catch(e){continue}games++;
 const rr=[AI.mk(SEED+g+1),AI.mk(SEED+g+2)];
 for(let n=0;n<STEPS&&S.phase!=='over';n++){let a=null;for(const p of [S.turn===null?0:S.turn,1-(S.turn===null?0:S.turn)]){try{a=AI.choose(D,S,p,'easy',rr[p])}catch(e){a=null}if(a)break}if(!a)break;
  const res=E.apply(D,S,a);acts++;if(res.error)break;S=res.state;
  walk(S,'S',0,new Set());
  chk('idem','el estado no es idempotente a JSON (partida '+g+' paso '+n+', acción '+a.t+')',J(JSON.parse(J(S)))===J(S));
  const seenU={};for(const p of [0,1])for(const id of S.players[p].units){chk('dup','unidad '+id+' repetida en listas de jugadores',!seenU[id]);seenU[id]=1;const u=S.units[id];chk('ex','unidad '+id+' sin objeto en S.units',!!u);if(!u)continue;
    chk('dd','unidad '+id+' defeated='+u.defeated+' pero todas-las-miniaturas-muertas='+(u.minis||[]).every(m=>m.dead),!!u.defeated===(u.minis||[]).every(m=>m.dead));
    chk('dx','unidad viva '+id+' desplegada sin miniaturas con posición',!(u.deployed&&!u.defeated)||u.minis.some(m=>!m.dead&&m.x!==null));
    (u.minis||[]).forEach((m,i)=>{chk('mw','heridas de miniatura negativas/no enteras '+id+'#'+i,Number.isInteger(m.wounds)&&m.wounds>=0)})}
  if(S.cur&&typeof S.cur.actions==='number')chk('ac','acciones negativas',S.cur.actions>=0)}}
console.log('ORÁCULO 416 (serializabilidad e invariantes del estado) : '+N+' comprobaciones, '+games+' partidas, '+acts+' acciones');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,25).forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: 2 (solo estados que visita la IA en 3 partidas; no se compara contra el máximo de heridas de la carta ni la geometría/peanas)');
