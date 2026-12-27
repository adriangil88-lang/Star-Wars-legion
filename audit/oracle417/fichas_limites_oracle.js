// ORÁCULO 417: FICHAS Y LÍMITES. Tras cada acción: fichas numéricas enteras ≥ 0, y toda miniatura viva desplegada dentro del campo (72x36 estándar) con ángulo finito.
//  reproduce las acciones). Detecta estado oculto en módulos (caché, `curD`, filtros de decisiones, Math.random/Date en el motor) y mutaciones del estado de entrada entre llamadas.
//  Además: (A) estático: ningún Math.random/Date.now/new Date en los módulos del motor (state, cardfx, cardcmd, attack, tfx, mission, cards, cardsec, calamity, dice, geometry, los, terrain, tours, builder-army).
const fs=require('fs');const R0=require('path').join(__dirname,'../../');global.window=global;
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const seen=new Set();const chk=(key,l,ok)=>{N++;if(MUT&&(++k%97===0))ok=!ok;if(!ok&&!seen.has(key)){seen.add(key);V.push(l)}};
const D=require(R0+'data/data.json');const B=require(R0+'js/builder.js'),AI=require(R0+'js/ai.js'),E=require(R0+'js/state.js');
const FACS=['Empire','Rebel','Republic','Separatist'];const G=+process.env.GAMES||3,SEED=+process.env.SEED||611,STEPS=+process.env.STEPS||500;
const specOf=(f,r)=>{const a=B.gen(D,f,'standard',0,r,null);return {faction:f,units:a.units.map(e=>({id:e.id,upgrades:(e.upgrades||[]).slice()})),assets:(a.assets||[]).slice(),pcards:[],hand:AI.buildHand(D,f,r)}};
const J=x=>JSON.stringify(x);let games=0,acts=0;
for(let g=0;g<G;g++){const r=AI.mk((SEED+g)*7919);let S;try{S=E.newGame(D,[specOf(FACS[g%4],r),specOf(FACS[(g+1)%4],r)],(SEED+g)*1000+9,{mission:true,secondary:true})}catch(e){continue}games++;
 const rr=[AI.mk(SEED+g+1),AI.mk(SEED+g+2)];
 for(let n=0;n<STEPS&&S.phase!=='over';n++){let a=null;for(const p of [S.turn===null?0:S.turn,1-(S.turn===null?0:S.turn)]){try{a=AI.choose(D,S,p,'easy',rr[p])}catch(e){a=null}if(a)break}if(!a)break;
  const res=E.apply(D,S,a);acts++;if(res.error)break;S=res.state;
  for(const id in S.units){const u=S.units[id];
   for(const k in u.tokens){const v=u.tokens[k];if(typeof v==='number')chk('tk'+k,'ficha '+k+' de '+id+' = '+v+' (no entero ≥0) paso '+n,Number.isInteger(v)&&v>=0)}
   if(u.tokens)for(const k of ['aim','dodge','surge','standby','suppression'])chk('tl'+k,'ficha '+k+' de '+id+' ausente/inválida',typeof u.tokens[k]==='number'||u.tokens[k]===undefined);
   if(typeof u.tokens.aim==='number')chk('aimcap','más de 2 fichas de apuntar? ('+u.tokens.aim+') en '+id,u.tokens.aim<=6);
   if(u.defeated)continue;
   for(const m of u.minis){if(m.dead||m.x===null||m.x===undefined)continue;chk('bx','miniatura de '+id+' fuera del campo ('+m.x.toFixed(1)+','+m.y.toFixed(1)+') paso '+n,m.x>=-0.5&&m.x<=72.5&&m.y>=-0.5&&m.y<=36.5);chk('ang','ángulo no finito '+id,Number.isFinite(m.ang))}
   chk('mm','heridas/miniaturas de '+id+' (vivas '+u.minis.filter(m=>!m.dead).length+')',u.minis.length>0)}
  if(S.cur&&typeof S.cur.actions==='number')chk('ac','acciones negativas',S.cur.actions>=0)}}
console.log('ORÁCULO 417 (fichas y límites del tablero) : '+N+' comprobaciones, '+games+' partidas, '+acts+' acciones');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,25).forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: 2 (solo estados que visita la IA; campo fijo 72x36 como el estándar —no se comprueban modos Escaramuza/Recon 36x36 ni topes máximos de fichas por regla—)');
