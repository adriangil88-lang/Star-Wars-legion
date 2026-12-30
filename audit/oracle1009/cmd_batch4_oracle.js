// ORÁCULO 1009: You Are Beaten (Ahsoka), Flow of the Force, Affirmative General!, Never Tell Me The Odds.
const J=require('path').resolve(__dirname,'../../js');const fs=require('fs');
const D=JSON.parse(fs.readFileSync(J+'/../data/data.json'));
const E=require(J+'/testprio.js')(require(J+'/state.js')),CC=require(J+'/cardcmd.js'),At=require(J+'/attack.js');
const MUT=process.env.MUT==='a';let nchk=0;const viol=[];const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const ui=n=>D.units.findIndex(u=>u.name===n&&!u.dup_of&&u.img);const ci=n=>D.commands.find(c=>c.name===n).i;const so=ci('Standing Orders');
const place=(S,id,x,y)=>{const u=S.units[id];u.deployed=true;u.minis.forEach((m,i)=>{m.x=x+(i%4)*1.1;m.y=y+Math.floor(i/4)*1.1;m.ang=0})};
function game(fac,names,card,opp){const S=E.newGame(D,[{faction:fac,units:names.map(n=>({id:ui(n)})),hand:[ci(card),so]},{faction:'Rebel',units:(opp||['Luke Skywalker','Rebel Troopers','Rebel Troopers','Rebel Troopers']).map(n=>({id:ui(n)})),hand:[so]}],3,{});
  S.players[0].played=ci(card);return S}
const ids=S=>Object.keys(S.units);
const issue=(S,uids)=>{const ev=[];CC.onIssue(D,S,{rnd:Math.random},0,D.commands[S.players[0].played],uids,ev);return ev};
const OP=['Rebel Troopers','Rebel Troopers','Rebel Troopers'];
const tk=(S,i,k)=>S.units[i].tokens[k]||0;
const reveal=(fac,names,card,opp,pre)=>{const S=game(fac,names,card,opp||['Stormtroopers']);const u=ids(S);S.players[0].played=ci(card);S.players[1].played=so;u.forEach((i,k)=>place(S,i,10+k*5,10+(S.units[i].owner?20:0)));if(pre)pre(S,u);CC.onReveal(D,S,{rnd:Math.random},[]);return [S,u]};
const rnd={rnd:Math.random};
const rd=S=>(S.cmdRound||[]).find(q=>q.card==='You Are Beaten');
const pends=(S,eff)=>(S.pend||[]).filter(p=>p.eff===eff);
/* You Are Beaten: Charge; si derrota enemigos → hasta 2 ataques + Move gratuito; tras ataque cuerpo a cuerpo el defensor puede Move gratuito + Withdraw */
{const [S,u]=reveal('Republic',['Ahsoka Tano','Phase II Clone Troopers'],'You Are Beaten',['Stormtroopers']);const e=ids(S).find(i=>S.units[i].owner===1);place(S,u[0],10,10);place(S,e,10,11.5);
 chk('You Are Beaten: Ahsoka gana Charge ('+At.ukw(D,S.units[u[0]]).join('|')+')',At.ukw(D,S.units[u[0]]).some(k=>/^Charge$/.test(k)));
 chk('You Are Beaten: ronda registrada con yab',!!rd(S)&&rd(S).yab===true);
 chk('You Are Beaten: sin derrotas, Ahsoka NO puede hacer 2.º ataque',!CC.yabOK(D,S,u[0]));
 /* derrota → 2.º ataque y Move gratuito */
 S.phase='activation';S.sub='acting';S.turn=0;S.units[u[0]].order={rank:'Commander',faceup:true};S.cur={uid:u[0],actions:2,done:['attack'],suppressed:false,needRally:false};S.pend=[];
 CC.afterAttack(D,S,rnd,0,u[0],e,{events:[{t:'defeated',unit:e}],ranged:true},[]);
 chk('You Are Beaten: tras derrotar a un enemigo puede hacer 2 acciones de ataque (yabOK)',CC.yabOK(D,S,u[0]));
 chk('You Are Beaten: tras derrotar ofrece Move gratuito a Ahsoka ('+pends(S,'cmdMove').filter(p=>p.uid===u[0]).length+')',pends(S,'cmdMove').filter(p=>p.uid===u[0]).length===1);
 S.pend=[];CC.afterAttack(D,S,rnd,0,u[0],e,{events:[{t:'defeated',unit:e}],ranged:true},[]);chk('You Are Beaten: el Move gratuito por derrotar se ofrece una sola vez',pends(S,'cmdMove').length===0);
 chk('You Are Beaten: una unidad que no es Ahsoka no tiene el 2.º ataque',!CC.yabOK(D,S,u[1]))}
{const [S,u]=reveal('Republic',['Ahsoka Tano','Phase II Clone Troopers'],'You Are Beaten',['Stormtroopers']);const e=ids(S).find(i=>S.units[i].owner===1);place(S,u[0],10,10);for(const dd of [1.0,1.1,1.2,1.3,1.4,1.5,1.6,1.8]){place(S,e,10,10+dd);if(At.isEngaged(D,S,S.units[e]))break};S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid:u[0],actions:2,done:['attack']};S.pend=[];
 CC.afterAttack(D,S,rnd,0,u[0],e,{events:[],ranged:false},[]);const w=pends(S,'cmdMove').filter(p=>p.uid===e&&p.p===1&&p.data.withdraw&&p.data.speed===1);chk('You Are Beaten: tras ataque melee el defensor (jugador rival) puede Move gratuito con Withdraw ('+w.length+')',w.length===1);
 S.pend=[];CC.afterAttack(D,S,rnd,0,u[0],e,{events:[],ranged:true},[]);chk('You Are Beaten: tras ataque a distancia el defensor NO se mueve',pends(S,'cmdMove').length===0)}
{const [S,u]=reveal('Republic',['Ahsoka Tano','Phase II Clone Troopers'],'You Are Beaten',['Stormtroopers']);const e=ids(S).find(i=>S.units[i].owner===1);place(S,u[0],30,10);place(S,u[1],10,10);place(S,e,10,14);S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid:u[1],actions:2,done:['attack']};S.pend=[];
 CC.afterAttack(D,S,rnd,0,u[1],e,{events:[{t:'defeated',unit:e}],ranged:false},[]);chk('You Are Beaten: otra unidad (no Ahsoka) que derrota/ataca no obtiene nada',!rd(S).yabDef&&pends(S,'cmdMove').length===0)}
/* Flow of the Force: Recover opcional + Aim, Dodge, Standby */
{const [S,u]=reveal('Republic',['Phase II Clone Troopers'],'Flow of the Force',['Stormtroopers']);S.pend=[];issue(S,[u[0]]);chk('Flow of the Force: gana Aim, Dodge y Standby (a '+tk(S,u[0],'aim')+', d '+tk(S,u[0],'dodge')+', s '+tk(S,u[0],'standby')+')',tk(S,u[0],'aim')===1&&tk(S,u[0],'dodge')===1&&tk(S,u[0],'standby')===1)}
/* Affirmative, General!: hasta 3 Órdenes sin emitir → unidades Clone Trooper sin Orden boca arriba: Move velocidad 1 y quitar 1 Supresión */
chk('Affirmative, General!: skipMax = 3',CC.skipMax(D.commands[ci('Affirmative, General!')])===3);
/* integración: 2.º ataque aceptado por el motor solo tras derrotar */
{const Dice=require(J+'/dice.js');for(const def of [false,true]){const [S,u]=reveal('Republic',['Ahsoka Tano','Phase II Clone Troopers'],'You Are Beaten',['Stormtroopers']);const e=ids(S).find(i=>S.units[i].owner===1);place(S,u[0],10,10);for(const dd of [1.0,1.1,1.2,1.3,1.4,1.5,1.6,1.8,3,5]){place(S,e,10,10+dd);if(At.poolOptions(D,S,u[0],e).eligible.length)break};if(def)rd(S).yabDef=true;
 S.format='standard';S.phase='activation';S.sub='acting';S.turn=0;S.units[u[0]].order={rank:'Commander',faceup:true};S.cur={uid:u[0],actions:2,done:['attack'],suppressed:false,needRally:false};S.pend=[];
 const po=At.poolOptions(D,S,u[0],e);const el=po.eligible[0];const orig=Dice.rollPool;Dice.rollPool=(r,k,cs)=>cs.map(c=>({color:c,face:'blank'}));let R;try{R=E.apply(D,S,{t:'attack',p:0,uid:u[0],target:e,choices:[{mini:el.mini,weapon:el.weapons[0]}]})}finally{Dice.rollPool=orig}
 const refused=!!(R.error&&/esa acci/.test(R.error));chk('You Are Beaten: el motor '+(def?'acepta':'rechaza')+' un 2.º ataque '+(def?'tras derrotar':'sin derrotas')+' ('+(R.error||'ok')+')',def?!refused:refused)}}
console.log('ORÁCULO 1009 (cartas de mando lote 4): '+nchk+' comprobaciones');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,12).join('\n'):'SIN VIOLACIONES');
