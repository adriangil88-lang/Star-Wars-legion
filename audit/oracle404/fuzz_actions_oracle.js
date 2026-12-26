// ORÁCULO 404: fuzz de ACCIONES ilegales (no `decide`). En partidas IA vs IA, cada vez que la IA propone una acción de unidad (move/aim/dodge/standby/recover/attack), se prueban variantes ILEGALES sobre una copia del estado y el motor debe devolver error:
//  W1 jugador equivocado (p del rival); W2 unidad enemiga; W3 unidad inexistente; W4 unidad derrotada; W5 otra unidad propia que no es la activa; W6 tercera acción (la activa ya hizo 2 acciones);
//  W7 move con destino a +40" (más allá de Speed/campo); W8 attack contra unidad aliada o contra sí misma; W9 pass del jugador que no tiene el turno; W10 selectCard con carta que no está en la mano.
const R0=require('path').join(__dirname,'../../');global.window=global;
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const seen=new Set();const chk=(key,l,ok)=>{N++;if(MUT&&(++k%41===0))ok=!ok;if(!ok&&!seen.has(key)){seen.add(key);V.push(l)}};
const D=require(R0+'data/data.json');const B=require(R0+'js/builder.js'),AI=require(R0+'js/ai.js'),E=require(R0+'js/state.js');
const FACS=['Empire','Rebel','Republic','Separatist'];const G=+process.env.GAMES||4,SEED=+process.env.SEED||501,STEPS=+process.env.STEPS||700;
const specOf=(f,r)=>{const a=B.gen(D,f,'standard',0,r,null);return {faction:f,units:a.units.map(e=>({id:e.id,upgrades:(e.upgrades||[]).slice()})),assets:(a.assets||[]).slice(),pcards:[],hand:AI.buildHand(D,f,r,a.units.map(e=>e.id),null)}};
const cl=S=>JSON.parse(JSON.stringify(S));const UACT=['move','aim','dodge','standby','recover','attack'];
let games=0,acts=0,fz=0;
const test=(S,b,W,desc)=>{fz++;let res;try{res=E.apply(D,cl(S),b)}catch(e){res={error:'lanza'}}chk(W+(b.t||''),W+' «'+(b.t||'')+'» '+desc+' aceptada',!!(res&&res.error))};
for(let g=0;g<G;g++){const r=AI.mk((SEED+g)*7919);let S;try{S=E.newGame(D,[specOf(FACS[g%4],r),specOf(FACS[(g+1)%4],r)],(SEED+g)*1000+9,{mission:true,secondary:true})}catch(e){continue}games++;
 const rr=[AI.mk(SEED+g+1),AI.mk(SEED+g+2)];
 for(let n=0;n<STEPS&&S.phase!=='over';n++){let a=null;for(const p of [S.turn===null?0:S.turn,1-(S.turn===null?0:S.turn)]){try{a=AI.choose(D,S,p,'easy',rr[p])}catch(e){a=null}if(a)break}if(!a)break;
  if(!(S.pend&&S.pend.length)&&UACT.includes(a.t)&&a.uid&&S.units[a.uid]&&!S.units[a.uid].defeated){
   const own=S.players[a.p].units,foe=S.players[1-a.p].units;
   test(S,{...a,p:1-a.p},'W1','de jugador equivocado');
   const fu=foe.find(id=>!S.units[id].defeated);if(fu)test(S,{...a,uid:fu},'W2','sobre unidad enemiga');
   test(S,{...a,uid:'__zz'},'W3','sobre unidad inexistente');
   const dead=own.find(id=>S.units[id].defeated);if(dead)test(S,{...a,uid:dead},'W4','de unidad derrotada');
   const oth=own.find(id=>id!==a.uid&&!S.units[id].defeated&&S.units[id].deployed);if(oth&&S.cur&&S.cur.uid===a.uid)test(S,{...a,uid:oth},'W5','de otra unidad que no es la activa');
   if(S.cur&&S.cur.uid===a.uid&&S.sub==='acting'){const S6=cl(S);S6.cur.actions=0;S6.cur.freeGrant=0;S6.cur.needRally=false;S6.cur.aiList=null;test(S6,a,'W6','sin acciones restantes (3.ª acción)')}
   if(a.t==='move'&&a.pos&&a.pos.length)test(S,{...a,pos:a.pos.map(q=>({...q,x:q.x+40,y:q.y+40}))},'W7','con destino a +40"');
   if(a.t==='attack'){test(S,{...a,def:a.uid,target:a.uid,tgt:a.uid},'W8a','contra sí misma');const al=own.find(id=>id!==a.uid&&!S.units[id].defeated&&S.units[id].deployed);if(al)test(S,{...a,def:al,target:al,tgt:al},'W8b','contra unidad aliada')}}
  if(!(S.pend&&S.pend.length)&&S.turn!==null&&S.phase==='activation'){test(S,{t:'pass',p:1-S.turn},'W9','del jugador sin turno')}
  if(S.phase==='command'&&S.sub==='select'){const P=S.players[a.p];test(S,{t:'selectCard',p:a.p,card:99999},'W10','con carta fuera de la mano');test(S,{t:'selectCard',p:a.p,card:-1},'W10b','con carta -1')}
  let res;try{res=E.apply(D,S,a)}catch(e){break}if(res.error)break;S=res.state;acts++}}
console.log('ORÁCULO 404 (fuzz de acciones ilegales: '+games+' partidas, '+acts+' acciones, '+fz+' acciones ilegales) : '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,40).forEach(x=>console.log('  '+x.slice(0,220)));
console.log('UNVERIFIED: 2 (no se prueban todas las acciones con campos propios —flip, helpHand, withdraw—, ni sub-pasos de Fase de Mando; los campos del ataque def/target/tgt varían según versión);')
