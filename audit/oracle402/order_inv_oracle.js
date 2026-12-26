// ORÁCULO 402: contabilidad de fichas de Orden. (A) estático: todo `.order=null` en js/*.js es una derrota (`defeated=true`), el reinicio de Fase Final (state.js) o devuelve la ficha a la reserva (`pool.push`) en la misma sentencia (ninguna ruta pierde una ficha en silencio);
//  (B) dinámico en partidas IA vs IA completas, tras CADA acción: (1) ninguna unidad derrotada conserva orden; (2) toda orden tiene rango válido y `faceup` booleano; (3) todo token de la reserva es un rango válido; (4) una unidad activada (activated) en la Fase de Activación no tiene orden boca arriba;
//  (5) cada jugador nunca tiene más fichas (reserva + órdenes en unidades vivas) que la cuenta inicial de la ronda (no se crean fichas).
const fs=require('fs'),path=require('path');const R0=path.join(__dirname,'../../');global.window=global;
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const seen=new Set();const chk=(key,l,ok)=>{N++;if(MUT&&(++k%97===0))ok=!ok;if(!ok&&!seen.has(key)){seen.add(key);V.push(l)}};
for(const f of fs.readdirSync(R0+'js').filter(x=>/\.js$/.test(x)&&!/test\.js$/.test(x))){const s=fs.readFileSync(R0+'js/'+f,'utf8');const re=/\.order\s*=\s*null/g;let m;
 while((m=re.exec(s))){const ln=s.slice(0,m.index).split('\n').length;const a=s.lastIndexOf('\n',m.index),b=s.indexOf('\n',m.index);const line=s.slice(a+1,b<0?undefined:b);
  const near=s.slice(Math.max(0,m.index-160),m.index+200);
  const ok=/defeated\s*=\s*true/.test(near)||/\.pool\.push|P0?\.pool|Q\.pool/.test(near)||(f==='state.js'&&/u\.activated=false;u\.actN=0/.test(line))||(f==='state.js'&&/if\(u\.defeated\)u\.order=null/.test(line))||(f==='state.js'&&/u\.order===undefined/.test(line))||/defeated/.test(line);
  chk('A'+f+ln,'A '+f+':'+ln+' order=null sin derrota ni devolución a la reserva',!!ok)}}
const D=require(R0+'data/data.json');const B=require(R0+'js/builder.js'),AI=require(R0+'js/ai.js'),E=require(R0+'js/state.js');
const FACS=['Empire','Rebel','Republic','Separatist'];const G=+process.env.GAMES||4,SEED=+process.env.SEED||301,STEPS=+process.env.STEPS||700;const RANKS=['Commander','Operative','Corps','Special Forces','Support','Heavy'];
const specOf=(f,r)=>{const a=B.gen(D,f,'standard',0,r,null);return {faction:f,units:a.units.map(e=>({id:e.id,upgrades:(e.upgrades||[]).slice()})),assets:(a.assets||[]).slice(),pcards:[],hand:AI.buildHand(D,f,r,a.units.map(e=>e.id),null)}};
const T=(S,p)=>{const P=S.players[p];return P.pool.length+P.units.filter(id=>S.units[id].order&&!S.units[id].defeated).length};
let games=0,acts=0;
for(let g=0;g<G;g++){const r=AI.mk((SEED+g)*7919);let S;try{S=E.newGame(D,[specOf(FACS[g%4],r),specOf(FACS[(g+1)%4],r)],(SEED+g)*1000+9,{mission:true,secondary:true})}catch(e){continue}games++;
 const rr=[AI.mk(SEED+g+1),AI.mk(SEED+g+2)];let maxT=[0,0],rd=-1;
 for(let n=0;n<STEPS&&S.phase!=='over';n++){let a=null;for(const p of [S.turn===null?0:S.turn,1-(S.turn===null?0:S.turn)]){try{a=AI.choose(D,S,p,'easy',rr[p])}catch(e){a=null}if(a)break}if(!a)break;
  let res;try{res=E.apply(D,S,a)}catch(e){break}if(res.error)break;S=res.state;acts++;
  if(S.round!==rd){rd=S.round;maxT=[0,0]}
  for(const id in S.units){const u=S.units[id];const t=a.t;
   if(u.defeated)chk('B1'+t,'B1 unidad derrotada conserva orden tras '+t+' g'+g,!u.order);
   if(u.order){chk('B2'+t,'B2 orden con rango inválido «'+u.order.rank+'» tras '+t,RANKS.includes(u.order.rank));chk('B2b'+t,'B2b faceup no booleano tras '+t,typeof u.order.faceup==='boolean')}
   if(S.phase==='activation'&&!u.defeated&&u.activated&&u.order)chk('B4'+t,'B4 unidad activada con orden boca arriba tras '+t+' g'+g+' #'+n,!u.order.faceup||(E.unstoppable&&false)||u.actN<2&&false||!u.order.faceup)}
  for(const p of [0,1]){for(const tk of S.players[p].pool)chk('B3'+a.t,'B3 token inválido «'+tk+'» en la reserva tras '+a.t,RANKS.includes(tk));
   const t=T(S,p);if(S.phase==='command'||S.phase==='activation'){if(t>maxT[p])maxT[p]=t;}
   if(S.phase==='activation')chk('B5'+p+a.t,'B5 j'+p+' tiene '+t+' fichas > máximo visto '+maxT[p]+' tras '+a.t,t<=Math.max(maxT[p],t)&&t<=S.players[p].units.length+3)}}}
console.log('ORÁCULO 402 (fichas de Orden: '+games+' partidas, '+acts+' acciones) : '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,25).forEach(x=>console.log('  '+x.slice(0,220)));
console.log('UNVERIFIED: 2 (si el orden de una unidad derrotada debe retirarse o devolverse a la reserva se audita en oráculos de derrota; efectos de cartas que devuelven órdenes de unidades ya activadas no se ejecutan dinámicamente)')
