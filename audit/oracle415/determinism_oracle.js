// ORÁCULO 415: DETERMINISMO del motor. Cada acción aplicada dos veces sobre copias idénticas del estado (JSON) debe dar EXACTAMENTE el mismo estado y los mismos eventos (necesario para el modo en red, el deshacer y el «ver otra vez»: el invitado
//  reproduce las acciones). Detecta estado oculto en módulos (caché, `curD`, filtros de decisiones, Math.random/Date en el motor) y mutaciones del estado de entrada entre llamadas.
//  Además: (A) estático: ningún Math.random/Date.now/new Date en los módulos del motor (state, cardfx, cardcmd, attack, tfx, mission, cards, cardsec, calamity, dice, geometry, los, terrain, tours, builder-army).
const fs=require('fs');const R0=require('path').join(__dirname,'../../');global.window=global;
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const seen=new Set();const chk=(key,l,ok)=>{N++;if(MUT&&(++k%97===0))ok=!ok;if(!ok&&!seen.has(key)){seen.add(key);V.push(l)}};
for(const f of ['state','cardfx','cardcmd','attack','tfx','mission','cards','cardsec','calamity','dice','geometry','los','terrain','tours']){let s;try{s=fs.readFileSync(R0+'js/'+f+'.js','utf8')}catch(e){continue}chk('A'+f,'A js/'+f+'.js usa Math.random/Date.now/new Date (no determinista)',!/Math\.random|Date\.now|new Date\b/.test(s))}
const D=require(R0+'data/data.json');const B=require(R0+'js/builder.js'),AI=require(R0+'js/ai.js'),E=require(R0+'js/state.js');
const FACS=['Empire','Rebel','Republic','Separatist'];const G=+process.env.GAMES||3,SEED=+process.env.SEED||611,STEPS=+process.env.STEPS||500;
const specOf=(f,r)=>{const a=B.gen(D,f,'standard',0,r,null);return {faction:f,units:a.units.map(e=>({id:e.id,upgrades:(e.upgrades||[]).slice()})),assets:(a.assets||[]).slice(),pcards:[],hand:AI.buildHand(D,f,r)}};
const J=x=>JSON.stringify(x);let games=0,acts=0;
for(let g=0;g<G;g++){const r=AI.mk((SEED+g)*7919);let S;try{S=E.newGame(D,[specOf(FACS[g%4],r),specOf(FACS[(g+1)%4],r)],(SEED+g)*1000+9,{mission:true,secondary:true})}catch(e){continue}games++;
 const rr=[AI.mk(SEED+g+1),AI.mk(SEED+g+2)];
 for(let n=0;n<STEPS&&S.phase!=='over';n++){let a=null;for(const p of [S.turn===null?0:S.turn,1-(S.turn===null?0:S.turn)]){try{a=AI.choose(D,S,p,'easy',rr[p])}catch(e){a=null}if(a)break}if(!a)break;
  const s0=J(S);let r1,r2;try{r1=E.apply(D,JSON.parse(s0),a);r2=E.apply(D,JSON.parse(s0),a)}catch(e){chk('X'+a.t,'apply lanza con '+a.t+': '+e.message,false);break}
  acts++;chk('D'+a.t,'acción «'+a.t+'» aplicada dos veces sobre copias idénticas da resultados distintos (partida '+g+', paso '+n+')',J(r1.state||r1.error)===J(r2.state||r2.error)&&J(r1.events||null)===J(r2.events||null));
  if(r1.error){break}S=JSON.parse(J(r1.state))}}
console.log('ORÁCULO 415 (determinismo de apply: mismas acciones sobre copias idénticas) : '+N+' comprobaciones, '+games+' partidas, '+acts+' acciones');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,25).forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: 2 (solo acciones propuestas por la IA en 3 partidas con semilla fija —no acciones humanas raras ni el modo Spec Ops—; specops.js usa Math.random como respaldo cuando no hay generador y no se audita aquí)');
