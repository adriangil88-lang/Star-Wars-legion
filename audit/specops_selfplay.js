// Autojuego + árbitro de reglas Spec-Ops. Uso: node specops_selfplay.js [partidas] [generaciones]
const R=require('../app/js/specops.js'),D=require('../app/data/specops.json'),Dice=require('../app/js/dice.js'),fs=require('fs');
let seed=12345;const rng=()=>{seed=(seed+0x6D2B79F5)|0;let t=Math.imul(seed^(seed>>>15),1|seed);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}; // mulberry32 (el LCG anterior perdía precisión en doubles y sesgaba el autojuego)
const V={}; // violaciones: id -> {n,ej}
const RULE={ // frase del reglamento → id
 REPEAT:'Actions: a unit cannot perform the same action twice in an activation (incl. move/dash)',
 DASH:'Dash: speed-1 move, no climbing',
 MOVE:'Movement: no más que la herramienta de velocidad',
 BOARD:'Battlefield 36"x36": unidades dentro del tablero',
 SUPPDICE:'Suppression: unidad suprimida quita 1 dado rojo→negro→blanco antes de tirar',
 PANIC:'Courage: tras el pánico las fichas quedan = Valor (nunca más)',
 DROIDSUPP:'Droid Trooper no puede estar suprimido',
 COVER:'Cover: solo convierte Surge de defensa en Block (ligera 1, pesada 2)',
 ACT1:'Cada unidad se activa una vez por ronda',
 ALT:'Los jugadores alternan activaciones',
 ROUNDS:'Cuatro rondas (+1 solo en empate)',
 VP:'Shifting Priorities: gana con ≥7 PV; si no, más PV tras ronda 4',
 DEAD:'Unidad con 0 heridas se retira; no actúa',
 SURGE:'Fichas de Surge se gastan (no negativas)',
 TOKENS:'Fichas no negativas',
 RANGE:'Arma: no se puede atacar fuera de alcance',
 ATK2:'Una acción de ataque por activación (salvo que el arma lo diga)',
 ARC:'Fixed X: el defensor debe estar parcialmente en el arco indicado',
 ENGAGED:'Trabada: sin ataques a distancia salvo Versatile',
 SUPPCAP:'Supresión no acumula tras pánico por encima del Valor al final de ronda',
};
const viol=(id,ej)=>{const v=V[id]||(V[id]={n:0,ej:ej});v.n++};
const checks=(S)=>{for(const u of Object.values(S.units)){if(u.x<-1e-6||u.y<-1e-6||u.x>36+1e-6||u.y>36+1e-6)viol('BOARD',u.id);if(u.sup<0||(u.surge||0)<0||(u.dodge||0)<0)viol('TOKENS',u.id);if(u.w<=0&&!u.dead)viol('DEAD','vivo con 0 heridas');const un=R.unit(D,u.key);if(typeof un.courage==='number'&&u.sup>un.courage&&!u.dead)viol('PANIC','supresión por encima del Valor sin pánico inmediato')}};
// -------- IA con pesos aprendibles --------
const W0={aggr:1,shoot:1,aim:.3,dodge:.2,obj:1,cover:.4,pipPref:0,orderSpread:0,eps:.05};
function distTo(a,b){return Math.hypot(a.x-b.x,a.y-b.y)}
function cands(S,u,p,W){const un=R.unit(D,u.key),foes=R.alive(S,1-p),res=[];
 for(const w of un.weapons.keys?un.weapons.keys():[]){}
 R.weaponsOf(D,S,u).forEach((w,wi)=>{for(const f of foes){const r=w.range==='melee'?1.5:R.effRange(S,w.range);if(distTo(u,f)<=r)res.push({t:'attack',wi,f,score:W.shoot*(w.dice.length)+ (f.w<=3?2:0)+ (R.coverLevel(S,f,u)?-0.5*W.cover:0)})}});
 res.push({t:'aim',score:W.aim*(u.aim?0:1)*(u.done.includes('attack')?0.2:1)});res.push({t:'dodge',score:W.dodge*(u.sup>0?1.2:1)});
 const tgt=foes.length?foes.reduce((a,b)=>distTo(u,a)<distTo(u,b)?a:b):null;
 for(const dash of[false,true]){const len=R.moveLen(dash?1:un.move);for(let a=0;a<8;a++){const ang=a*Math.PI/4;const x=Math.min(36,Math.max(0,u.x+Math.cos(ang)*len)),y=Math.min(36,Math.max(0,u.y+Math.sin(ang)*len));
   let sc=0;if(tgt)sc+=W.aggr*(distTo(u,tgt)-Math.hypot(x-tgt.x,y-tgt.y));(S.obj||[]).forEach(o=>{sc+=W.obj*.5*(distTo(u,o)-Math.hypot(x-o.x,y-o.y))});
   const cv=R.coverOf(S,{x,y});sc+=W.cover*(cv==='heavy'?1.5:cv==='light'?.8:0);res.push({t:dash?'dash':'move',x,y,score:sc-0.2})}}
 return res}
function chooseAct(S,u,p,W,rnd){const c=cands(S,u,p,W).filter(a=>R.canAct(u.done,a.t==='dash'?'dash':a.t));if(!c.length)return null;if(rnd()<W.eps)return c[Math.floor(rnd()*c.length)];return c.reduce((a,b)=>b.score>a.score?b:a)}
// -------- partida con árbitro --------
function play(sq,lo,Ws,rnd,audit=true){const S=R.newGame(D,sq,lo,rnd);let guard=0;
 const cardPick=(p)=>{const h=R.cards(D,S,p);const W=Ws[p];h.sort((a,b)=>(a.c.pips-b.c.pips)*(W.pipPref>=0?1:-1)+(rnd()-.5)*.5);const non=h.filter(x=>!R.isSO(x.c));return (non.length?non[0]:h[0]).i};
 while(!S.over&&guard++<12){
  // fase de mando
  for(let p=0;p<2;p++){const i=cardPick(p);R.playCard(D,S,p,i,[]);const m=R.maxOrders(D,S,p);const al=R.alive(S,p).sort(()=>rnd()-.5).slice(0,m).map(u=>u.id);S.played[p].units=al}
  const mp=S.played.map((pl,p)=>R.maxOrders(D,S,p));const out=R.resolveAll(D,S,rnd);S.turn=R.firstPlayer(D,S,rnd);
  if(audit){if(S.played.some((pl,p)=>pl.units.length>mp[p]))viol('ORDERS','órdenes>n')}
  Object.values(S.units).forEach(u=>u.act=false);let acts=[0,0];
  for(let step=0;step<200;step++){
   const left=[0,1].map(p=>R.alive(S,p).filter(u=>!u.act));if(!left[0].length&&!left[1].length)break;
   let p=S.turn;if(!left[p].length)p=1-p;S.turn=1-p;const pool=left[p];
   // IA elige la unidad: la de más valor (ordenadas primero)
   const u=pool.slice().sort((a,b)=>(b.ord?1:0)-(a.ord?1:0)+(rnd()-.5)*.2)[0];
   if(audit&&u.act)viol('ACT1',u.id);u.act=true;acts[p]++;
   const sup0=u.sup;const un=R.unit(D,u.key);R.rally(S,u.id,rnd);if(audit&&u.sup>sup0)viol('SUPPCAP','rally subió sup');
   if(audit&&rnd()<.35){ // sondeo de acciones ilegales: el motor debe rechazarlas sin cambiar el estado
     const snap=JSON.stringify([u.x,u.y,u.done,u.w,u.sup]);const foes=R.alive(S,1-p);
     // mover más que la herramienta
     const bad=R.move(S,u.id,Math.min(36,u.x+R.moveLen(3)+2),u.y,un.move,false);if(!bad.error&&Math.hypot(u.x-JSON.parse(snap)[0],0)>R.moveLen(Math.max(un.move,u.spd3?3:0))+1e-6)viol('MOVE','el motor aceptó mover más que la herramienta');
     if(!bad.error){u.x=JSON.parse(snap)[0];u.y=JSON.parse(snap)[1];u.done=JSON.parse(snap)[2]}
     // dash dos veces
     const d1=R.move(S,u.id,u.x,u.y,un.move,true);const d2=R.move(S,u.id,u.x,u.y,un.move,true);if(!d1.error&&!d2.error)viol('REPEAT','dash repetido aceptado');u.done=JSON.parse(snap)[2];
     // atacar dos veces (si hay objetivo en alcance)
     const w0=un.weapons.findIndex(w=>foes.some(f=>distTo(u,f)<=(w.range==='melee'?1.5:R.effRange(S,w.range))));
     if(w0>=0){const f=foes.find(f=>distTo(u,f)<=(un.weapons[w0].range==='melee'?1.5:R.effRange(S,un.weapons[w0].range)));const a1=R.attack(D,S,u.id,f.id,w0,rnd);const a2=R.attack(D,S,u.id,f.id,w0,rnd);if(!a1.error&&!a2.error)viol('ATK2','segundo ataque en la misma activación aceptado por el motor');u.done=[]}
     // Fixed: objetivo en el arco contrario debe rechazarse
     {const wi=un.weapons.findIndex(w=>w.kw&&w.kw.Fixed&&String(w.kw.Fixed).toLowerCase().includes('front')&&!String(w.kw.Fixed).toLowerCase().includes('rear'));const f0=foes[0];
      if(wi>=0&&f0){const sv={x:f0.x,y:f0.y,face:u.face};f0.x=u.x-Math.cos(u.face)*4;f0.y=u.y-Math.sin(u.face)*4;const r=R.attack(D,S,u.id,f0.id,wi,rnd);if(!r.error)viol('ARC','arma Fixed Front acepta objetivo en el arco trasero');f0.x=sv.x;f0.y=sv.y;u.done=JSON.parse(snap)[2]}}
     // trabada: arma a distancia sin Versatile con un enemigo a 1"
     {const wi=un.weapons.findIndex(w=>w.range!=='melee'&&!(w.kw&&w.kw.Versatile!==undefined)&&!(w.kw&&w.kw.Fixed));const f0=foes[0];
      if(wi>=0&&f0){const sv={x:f0.x,y:f0.y};f0.x=u.x+1;f0.y=u.y;const r=R.attack(D,S,u.id,f0.id,wi,rnd);if(!r.error)viol('ENGAGED','ataque a distancia aceptado estando trabada');f0.x=sv.x;f0.y=sv.y;u.done=JSON.parse(snap)[2]}}
     // atacar fuera de alcance
     const far=foes.find(f=>distTo(u,f)>40-0);const fr=foes.sort((a,b)=>distTo(u,b)-distTo(u,a))[0];if(fr){const maxr=Math.max(...un.weapons.map(w=>w.range==='melee'?1.5:R.effRange(S,w.range)));if(distTo(u,fr)>maxr+.01){const rr=R.attack(D,S,u.id,fr.id,un.weapons.length-1,rnd);if(!rr.error)viol('RANGE','ataque fuera de alcance aceptado');u.done=[]}}
   }
   const startPos={x:u.x,y:u.y};
   for(let a=0;a<2&&!u.dead;a++){
     const act=chooseAct(S,u,p,Ws[p],rnd);if(!act)break;let r;
     if(act.t==='attack'){
       if(audit&&u.done.includes('attack'))viol('ATK2','segundo ataque permitido por el motor');
       const w=R.weaponsOf(D,S,u)[act.wi],suppressed=R.suppressed(u.sup,un.courage)&&un.type!=='Droid Trooper';const dice0=w.dice.length;
       const dist=distTo(u,act.f);if(audit&&w.range!=='melee'&&dist>R.effRange(S,w.range)+1e-6)viol('RANGE','intento fuera de alcance');
       const supBefore=act.f.sup;r=R.attack(D,S,u.id,act.f.id,act.wi,rnd);
       if(!r.error&&audit){if(r.hits+r.crits>dice0)viol('SUPPDICE','más dados que el pool');if(suppressed&&r.hits+r.crits>dice0-1)viol('SUPPDICE','pool no reducido');const dun=R.unit(D,act.f.key);if(act.f.sup>supBefore+3)viol('SUPPCAP','salto de supresión >3')}
     } else if(act.t==='aim')r=R.aim(S,u.id);else if(act.t==='dodge')r=R.dodge(S,u.id);
     else{const before={x:u.x,y:u.y};r=R.move(S,u.id,act.x,act.y,un.move,act.t==='dash');if(audit&&!r.error){const dd=distTo(before,u);const lim=R.moveLen(act.t==='dash'?1:(u.spd3?3:un.move))+1e-6;if(act.t==='dash'&&dd>R.moveLen(1)+1e-6)viol('DASH','dash excede 1');if(dd>lim+1e-6)viol('MOVE','mov excede')}}
     if(r&&r.error&&audit&&act.t!=='attack')viol('ACTERR:'+r.error,act.t);
   }
   R.endActivation(S,u.id,D,rnd);checks(S);
  }
  if(audit&&(acts[0]===0&&acts[1]===0))viol('ALT','ronda sin activaciones');
  // pánico: comprobar antes/después
  const pre=Object.values(S.units).filter(x=>!x.dead).map(x=>({id:x.id,sup:x.sup,w:x.w}));
  R.endRound(D,S,rnd);
  if(audit){for(const x of Object.values(S.units)){if(x.dead)continue;const un=R.unit(D,x.key);if(typeof un.courage==='number'&&x.sup>un.courage)viol('PANIC','sup>valor tras fin de ronda');}
   if(S.round-1>5)viol('ROUNDS','>5 rondas');const wn=R.winner(S);if(wn!==undefined&&wn!==null&&!S.over)viol('VP','≥7 PV y partida sigue');if(S.score.some(v=>v>=7)&&!S.over)viol('VP','7PV sin terminar')}
 }
 if(audit&&(S.round-1>5))viol('ROUNDS','rondas jugadas '+(S.round-1));
 return S}
module.exports={play,W0,viol,V,RULE,rng,D,R};
if(require.main===module){
 const N=+process.argv[2]||500,G=+process.argv[3]||0;let rnd=rng;
 let best=Object.assign({},W0),log=[];
 const evalW=(A,B,n)=>{let wa=0,g=0;for(let i=0;i<n;i++){const sa=[Math.floor(rnd()*10),Math.floor(rnd()*10)],lo=[[0,0,0].map(()=>rnd()<.5?'A':'B'),[0,0,0].map(()=>rnd()<.5?'A':'B')];const swap=i%2;const Ws=swap?[B,A]:[A,B];const S=play(sa,lo,Ws,rnd,false);const w=S.win;if(w===null||w===undefined)continue;g++;if((swap?1-w:w)===0)wa++}return g?wa/g:.5};
 // aprendizaje por estrategias evolutivas (autojuego)
 for(let gen=0;gen<G;gen++){const cand=Object.assign({},best);for(const k of Object.keys(cand)){if(k==='eps')continue;cand[k]=+(cand[k]+(rnd()-.5)*.6).toFixed(3)}
  const wr=evalW(cand,best,300);if(wr>.56){best=cand;log.push({gen,wr});} }
 console.log('pesos aprendidos',JSON.stringify(best),'mejoras',log.length);
 fs.writeFileSync(__dirname+'/../app/data/specops_ai.json',JSON.stringify({weights:best,gens:G,improvements:log},null,0));
 // auditoría
 let wins=[0,0],ties=0,tot=0,t0=Date.now(),rounds=0,seat0=0,seatT=0;
 for(let i=0;i<N;i++){const sq=[Math.floor(rnd()*10),Math.floor(rnd()*10)],lo=[[0,0,0].map(()=>rnd()<.5?'A':'B'),[0,0,0].map(()=>rnd()<.5?'A':'B')];
  const sw=i%2;const S=play(sq,lo,sw?[Object.assign({},W0),best]:[best,Object.assign({},W0)],rnd,true);tot++;rounds+=S.round-1;
  const L=sw?1:0;if(S.win===L)wins[0]++;else if(S.win===1-L)wins[1]++;else ties++;if(S.win===0)seat0++;if(S.win===1)seatT++}
 // ventaja de asiento medida con pesos idénticos
 let s0=0,s1=0,st=0;const M=Math.min(N,2000);for(let i=0;i<M;i++){const sq=[Math.floor(rnd()*10),Math.floor(rnd()*10)],lo=[[0,0,0].map(()=>rnd()<.5?'A':'B'),[0,0,0].map(()=>rnd()<.5?'A':'B')];const S=play(sq,lo,[W0,W0],rnd,false);if(S.win===0)s0++;else if(S.win===1)s1++;else st++}
 console.log('ventaja de asiento (pesos idénticos, '+M+' partidas): asiento0',s0,'asiento1',s1,'tablas',st);
 console.log('partidas',tot,'victorias IA aprendida/base (asientos alternados)',wins,'tablas',ties,'rondas medias',(rounds/tot).toFixed(2),'ms',Date.now()-t0);
 console.log('VIOLACIONES por regla:');for(const [k,v] of Object.entries(V))console.log(' ',k,v.n,'|',RULE[k.split(':')[0]]||'',v.ej||'');
 if(!Object.keys(V).length)console.log('  ninguna');
 fs.writeFileSync(__dirname+'/specops_audit_report.json',JSON.stringify({V,RULE,wins,ties,tot,seat:{s0,s1,st}},null,1));
}
