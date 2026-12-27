// ORÁCULO 465: PRIORIDAD EN EMPATE + FAVORED (Cunning / Interrogate) — FAQ de keywords.
//  Cunning: «al determinar prioridad, si hay empate, el jugador que controla esta unidad queda Favored hasta fin de Ronda. Un jugador Favored puede repetir el dado que decide quién elige prioridad. Si ambos están Favored, ninguno puede repetir.»
//  Interrogate: igual, pero solo si la unidad está a Range 1 (6") de ≥1 unidad enemiga Commander o con Field Commander.
//  F1 Favored solo con empate de pips; F2 Interrogate exige enemigo Commander/Field Commander a ≤6" (no a 7", no un Trooper cualquiera); F3 Cunning siempre; F4 ambos Favored → sin repetición;
//  F5 sole-Favored que NO ganó el dado: ofrece favRoll (reroll/keep) a él; si ya era el que elige: no hay favRoll; F6 'keep' → el ganador original elige; 'reroll' → nuevo dado (evento tiebreak) y elige su ganador.
global.window=global;const R0=require('path').join(__dirname,'../../');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%17===0))ok=!ok;if(!ok&&V.length<30)V.push(l)};
const D=require(R0+'data/data.json'),E=require(R0+'js/state.js');
const ui=(n,f)=>{const c=D.units.map((u,i)=>[u,i]).filter(([u])=>u.name===n&&u.img&&!u.dup_of&&String(u.faction).toUpperCase()===f.toUpperCase());const p=c.find(([u])=>u.rank==='Commander'&&u.type==='Trooper')||c.find(([u])=>u.type==='Trooper')||c[0];return p?p[1]:-1};
const place=(S,id,px,py)=>{const U=S.units[id];U.deployed=true;U.minis.forEach((m,i)=>{m.x=px+(i%2)*1.5;m.y=py+Math.floor(i/2)*1.5;m.dead=false;m.ang=0})};
const PLOY=D.commands.findIndex(c=>c.name==='Ploy'&&c.pip===1),P2=D.commands.findIndex(c=>c.pip===2&&c.faction==='Generic');
// spec: {f0,u0:[[name,x,y]],f1,u1:[[name,x,y]],pips:[1,1]}
function run(sp,seed){const F0=sp.f0,F1=sp.f1;const S=E.newGame(D,[{faction:F0,units:sp.u0.map(u=>({id:ui(u[0],F0)})),hand:[PLOY]},{faction:F1,units:sp.u1.map(u=>({id:ui(u[0],F1)})),hand:[sp.pips[1]===1?PLOY:P2]}],seed);S.pend=[];
 S.players[0].hand=[sp.pips[0]===1?PLOY:P2];
 const i0=S.players[0].units,i1=S.players[1].units;sp.u0.forEach((u,i)=>place(S,i0[i],u[1],u[2]));sp.u1.forEach((u,i)=>place(S,i1[i],u[1],u[2]));
 let st=S,evs=[];for(const p of [S.blue,1-S.blue]){const R=E.apply(D,st,{t:'selectCard',p,card:st.players[p].hand[0],force:true});if(R.error)return {err:R.error};st=R.state;evs=evs.concat(R.events||[])}
 let g=0;while(st.pend&&st.pend[0]&&st.pend[0].eff==='osa'&&g++<4){const q=E.apply(D,st,{t:'decide',p:st.pend[0].p,choice:'skip'});if(q.error)break;st=q.state}
 return {S:st,evs};}
const fav=(S,evs)=>S.pend&&S.pend[0];
function expectFav(sp,tie){const f=[0,1].map(pi=>{const us=(pi?sp.u1:sp.u0),en=(pi?sp.u0:sp.u1);return tie&&us.some(u=>{if(['Thrawn','Grand Admiral Thrawn','Count Dooku','Director Orson Krennic'].includes(u[0]))return true;if(!['Seventh Sister','Agent Kallus'].includes(u[0]))return false;return en.some(e=>['Luke Skywalker','Cassian Andor'].includes(e[0])&&Math.hypot(e[1]-u[1],e[2]-u[2])<8)})});return f}
const CASES=[
 {n:'Interrogate cerca de Commander',f0:'Empire',u0:[['Darth Vader',10,18],['Agent Kallus',14,18]],f1:'Rebel',u1:[['Luke Skywalker',18,18]],pips:[1,1]},
 {n:'Interrogate lejos (≥8") del Commander',f0:'Empire',u0:[['Darth Vader',10,18],['Agent Kallus',14,18]],f1:'Rebel',u1:[['Luke Skywalker',30,18]],pips:[1,1]},
 {n:'Interrogate cerca de Field Commander (Cassian)',f0:'Empire',u0:[['Darth Vader',10,18],['Agent Kallus',14,18]],f1:'Rebel',u1:[['Luke Skywalker',40,18],['Cassian Andor',18,18]],pips:[1,1]},
 {n:'Interrogate cerca solo de Trooper no Commander',f0:'Empire',u0:[['Darth Vader',10,18],['Agent Kallus',14,18]],f1:'Rebel',u1:[['Luke Skywalker',40,18],['Rebel Troopers',18,18]],pips:[1,1]},
 {n:'Cunning (Thrawn)',f0:'Empire',u0:[['Grand Admiral Thrawn',10,18]],f1:'Rebel',u1:[['Luke Skywalker',40,18]],pips:[1,1]},
 {n:'Interrogate con pips distintos (sin empate)',f0:'Empire',u0:[['Darth Vader',10,18],['Agent Kallus',14,18]],f1:'Rebel',u1:[['Luke Skywalker',18,18]],pips:[1,2]},
 {n:'Ambos Favored (Thrawn vs Dooku)',f0:'Empire',u0:[['Grand Admiral Thrawn',10,18]],f1:'Separatist',u1:[['Count Dooku',40,18]],pips:[1,1]}];
let sawFav=0,sawNo=0,sawRR=0;
for(const c of CASES){if(c.u0.concat(c.u1).some((u,i)=>ui(u[0],i<c.u0.length?c.f0:c.f1)<0)){chk(c.n+': unidad existe',false);continue}
 for(let sd=1;sd<=14;sd++){const r=run(c,sd*11+3);if(r.err){chk(c.n+' s'+sd+': '+r.err,false);continue}const S=r.S,ev=r.evs;const tie=c.pips[0]===c.pips[1];const f=expectFav(c,tie);
 const tb=ev.filter(e=>e.t==='tiebreak');const T=c.n+' s'+sd;
 if(!tie){chk(T+': sin empate no hay dado',tb.length===0);chk(T+': sin favRoll',!(S.pend||[]).some(p=>p.eff==='favRoll'));const q=S.pend&&S.pend[0];chk(T+': elige quien tiene menos pips (jugador 0)',!!q&&q.eff==='prioChoice'&&q.p===0);continue}
 chk(T+': empate → un dado (tiebreak)',tb.length===1);if(tb.length!==1)continue;const ch=tb[0].winner,q=S.pend&&S.pend[0];
 if(f[0]&&f[1]){chk(T+': ambos Favored → sin favRoll',q&&q.eff==='prioChoice'&&q.p===ch);sawNo++;continue}
 if(f[0]||f[1]){const fp=f[0]?0:1;if(ch!==fp){sawFav++;chk(T+': Favored que no eligió recibe favRoll (p'+fp+')',!!q&&q.eff==='favRoll'&&q.p===fp);if(q&&q.eff==='favRoll'){
   const K=E.apply(D,JSON.parse(JSON.stringify(S)),{t:'decide',p:fp,choice:'keep'});chk(T+': keep → elige el ganador original ('+(K.error||'')+')',!K.error&&K.state.pend[0]&&K.state.pend[0].eff==='prioChoice'&&K.state.pend[0].p===ch);
   const Rr=E.apply(D,JSON.parse(JSON.stringify(S)),{t:'decide',p:fp,choice:'reroll'});if(!Rr.error){sawRR++;const t2=(Rr.events||[]).filter(e=>e.t==='tiebreak');chk(T+': reroll → nuevo dado',t2.length===1);chk(T+': reroll → elige su ganador',t2.length===1&&Rr.state.pend[0].eff==='prioChoice'&&Rr.state.pend[0].p===t2[0].winner)}else chk(T+': reroll sin error '+Rr.error,false)}}
  else{chk(T+': Favored ya elegía → sin favRoll',!!q&&q.eff==='prioChoice'&&q.p===fp)}}
 else{sawNo++;chk(T+': nadie Favored → sin favRoll',!!q&&q.eff==='prioChoice'&&q.p===ch)}}}
chk('cobertura (favRoll '+sawFav+', reroll '+sawRR+', sin '+sawNo+')',sawFav>=6&&sawRR>=6&&sawNo>=10);
console.log('ORÁCULO 465 (prioridad en empate / Favored: Cunning, Interrogate) : '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: 3 (Cunning de unidad no desplegada; Field Commander sin Commander token cuenta como Commander para Interrogate (lectura literal FAQ); interacción con Uplink/One Step Ahead antes del dado)');
