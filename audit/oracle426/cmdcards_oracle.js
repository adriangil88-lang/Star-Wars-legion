// ORÁCULO 426: HUMO DE TODAS LAS CARTAS DE MANDO. Para CADA carta de mando oficial (no retirada) se monta una partida IA vs IA de su facción con la carta en la mano
//  (y las unidades que pide `req` si existen), se FUERZA a jugarla en la primera selección de mando del jugador 0 y se sigue ~STEPS pasos. Se exige: (1) ninguna excepción en apply/IA,
//  (2) la partida no se atasca (hay acción o decisión para algún jugador mientras no acabe), (3) el estado no contiene NaN/Infinity/undefined ni tokens negativos, (4) la carta llega a jugarse
//  (se cuenta; las que no se pueden jugar por faltar unidad requerida se informan). Pasos de decisiones pendientes las resuelve la IA (AI.choose).
global.window=global;const R0=require('path').join(__dirname,'../../');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const seen=new Set();const chk=(key,l,ok)=>{N++;if(MUT&&(++k%13===0))ok=!ok;if(!ok&&!seen.has(key)){seen.add(key);V.push(l)}};
const D=require(R0+'data/data.json');const B=require(R0+'js/builder.js'),AI=require(R0+'js/ai.js'),E=require(R0+'js/state.js');
const STEPS=+process.env.STEPS||160,A0=+process.env.START||0,A1=+process.env.END||9999;
const J=x=>JSON.stringify(x);
const bad=(o,p,out,d=0,par)=>{if(d>30)return;if(o===undefined){if(Array.isArray(par))out.push(p+'=undefined(en array)');return}if(typeof o==='number'){if(!Number.isFinite(o))out.push(p+'='+o);return}if(o&&typeof o==='object')for(const k in o){if(out.length>2)return;bad(o[k],p+'.'+k,out,d+1,o)}};
const FM={Generic:'Empire',Mercenary:'Empire'};let played=0,tried=0,unp=[];
const cards=D.commands.map((c,i)=>[c,i]).filter(([c])=>!c.retired&&c.official!==false&&c.name&&c.img);
for(const [c,ci] of cards.slice(A0,A1)){
 const fac=FM[c.faction]||c.faction;if(!['Empire','Rebel','Republic','Separatist'].includes(fac))continue;
 const r=AI.mk(ci*31+7);let ok=true;
 const mkspec=(f,seedr,card)=>{const a=B.gen(D,f,'standard',0,seedr,null);const ids=a.units.map(e=>({id:e.id,upgrades:(e.upgrades||[]).slice()}));
  if(card){const reqs=String(card.req||'').split(/ OR | AND |,|\//).map(s=>s.trim().toUpperCase()).filter(s=>s&&s!=='NO UNITS');for(const q of reqs){const ui=D.units.findIndex(u=>u.img&&!u.dup_of&&u.name.toUpperCase()===q&&String(u.faction).toUpperCase()===f.toUpperCase());if(ui>=0&&!ids.some(x=>x.id===ui))ids.push({id:ui,upgrades:[]})}}
  const h=AI.buildHand(D,f,seedr);if(card){const j=h.findIndex(x=>D.commands[x]&&D.commands[x].pip===card.pip);if(j>=0)h[j]=ci;else h.push(ci)}
  return {faction:f,units:ids,assets:(a.assets||[]).slice(),pcards:[],hand:h}};
 let S;try{S=E.newGame(D,[mkspec(fac,r,c),mkspec(fac==='Empire'?'Rebel':'Empire',r,null)],ci*1000+5,{mission:true,secondary:true})}catch(e){chk('ng'+ci,'«'+c.name+'»: newGame lanza '+e.message,false);continue}
 tried++;const rr=[AI.mk(ci+1),AI.mk(ci+2)];let forced=false,wasPlayed=false,steps=0;
 try{for(let n=0;n<STEPS&&S.phase!=='over';n++,steps++){
   let a=null;
   if(!forced&&S.phase==='command'&&S.sub==='select'&&S.players[0].played===null&&S.players[0].hand.includes(ci)&&!(S.pend&&S.pend.length)){a={t:'selectCard',p:0,card:ci};forced=true}
   else for(const p of [S.turn===null?0:S.turn,1-(S.turn===null?0:S.turn)]){a=AI.choose(D,S,p,'easy',rr[p]);if(a)break}
   if(!a){chk('stuck'+ci,'«'+c.name+'»: la partida se atasca (sin acción para ningún jugador) en fase '+S.phase+'/'+S.sub+' con '+((S.pend||[]).length)+' decisiones pendientes: '+J((S.pend||[])[0]).slice(0,120),S.phase==='over');break}
   const R=E.apply(D,S,a);if(R.error){if(forced&&a.t==='selectCard'&&a.card===ci){forced=false;chk('rej'+ci,'«'+c.name+'»: selectCard rechazado: '+R.error,true);break}chk('err'+ci+'.'+a.t,'«'+c.name+'»: la acción de la IA '+a.t+' fue rechazada: '+R.error,false);break}
   S=R.state;if(S.players[0].played===ci)wasPlayed=true;
   if(n%10===0){const o=[];bad(S,'S',o);chk('nan'+ci,'«'+c.name+'»: estado con valores inválidos '+o.join(' '),o.length===0)}
  }}catch(e){chk('thr'+ci,'«'+c.name+'»: excepción '+(e&&e.message)+' '+String(e&&e.stack).split('\n')[1],false)}
 if(wasPlayed)played++;else unp.push(c.name);chk('p'+ci,'',true)}
console.log('ORÁCULO 426 (humo de todas las cartas de mando) : '+N+' comprobaciones, '+tried+' cartas probadas, '+played+' jugadas de verdad, '+unp.length+' no llegaron a jugarse');
console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,40).forEach(x=>console.log('  '+x));
if(process.env.LIST)console.log('no jugadas: '+unp.join(' | '));
console.log('UNVERIFIED: 3 (solo se comprueba que la carta no rompe la partida, no que su efecto sea correcto; las cartas que exigen una unidad concreta que el generador no incluye, o con otro requisito de mano/pip, pueden no llegar a jugarse —se informa el número—; las decisiones las resuelve la IA con una sola semilla)');
