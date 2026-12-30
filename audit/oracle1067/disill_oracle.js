// ORÁCULO 1067: Rasgo «Disillusioned» (Tours of Duty): «During Army Building, you may not include any of this unit's Command Cards in your Command Hand. This unit cannot be issued Orders.» Se comprueba (a) canBeIssued (Órdenes de sí misma, del Commander, de otra unidad, y sin rasgo) y (b) que la reserva de cartas de mando (handPool/validateHand) excluya exactamente las cartas que nombran a esa unidad.
const J=require('path').resolve(__dirname,'../../js');const D=require(J+'/../data/data.json');
const E=require(J+'/state.js'),CF=require(J+'/cardfx.js'),AI=require(J+'/ai.js'),TP=require(J+'/testprio.js')(E);
const MUT=process.env.MUT==='a';let n=0;const viol=[];const chk=(m,ok)=>{n++;if(MUT&&n%(+process.env.MOD||5)===0)ok=!ok;if(!ok)viol.push(m)};
const ui=nm=>D.units.findIndex(u=>u.name===nm&&!u.dup_of);
const place=(S,id,x,y)=>{const u=S.units[id];u.deployed=true;u.minis.forEach((m,i)=>{m.x=x+(i%4)*1.1;m.y=y+Math.floor(i/4)*1.1;m.ang=0;m.dead=false})};
// (a) Órdenes
for(const dis of [false,true])for(const who of ['sí misma','Commander','otra unidad']){
 const S=TP.newGame(D,[{faction:'Rebel',units:[{id:ui('Rebel Troopers')},{id:ui('Rebel Troopers')},{id:ui('Leia Organa')}],hand:[]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[]}],3,{});
 const [t,o,c]=S.players[0].units;place(S,t,0,0);place(S,o,6,0);place(S,c,12,0);S.players[0].commander=c;if(dis)S.units[t].tours={atrait:'Disillusioned'};
 const issuer=who==='sí misma'?t:who==='Commander'?c:o;
 chk('Disillusioned='+dis+', Orden de '+who+': '+(dis?'no se puede emitir':'se puede emitir'),CF.canBeIssued(D,S,t,issuer)===!dis);
 if(who==='Commander')chk('Disillusioned='+dis+', Orden del Commander por defecto (sin emisor): '+(dis?'no':'sí'),CF.canBeIssued(D,S,t,undefined)===!dis)}
// (b) mano de mando: solo se excluyen las cartas que nombran a la unidad
const names=['Luke Skywalker','Darth Vader','Leia Organa','Han Solo','Boba Fett','Wicket','Rebel Officer','Stormtroopers','Rebel Troopers'];
for(const nm of names){const id=ui(nm);if(id<0)continue;const d=D.units[id];const fa=d.faction==='MERCENARY'?'Mercenary':d.faction[0]+d.faction.slice(1).toLowerCase();
 const defs=[id],key=E.cardKey(nm);
 const p0=AI.handPool(D,fa,defs,[],[],null).map(x=>x.i),p1=AI.handPool(D,fa,defs,[],[key],null).map(x=>x.i);
 const mentions=i=>E.parseOrders(D.commands[i].units).named.includes(key);
 const removed=p0.filter(i=>!p1.includes(i));
 chk(nm+': la prohibición no añade cartas',p1.every(i=>p0.includes(i)));
 chk(nm+': solo se quitan cartas que nombran a la unidad ('+removed.length+')',removed.every(mentions));
 chk(nm+': se quitan todas las que la nombran (de la reserva)',p0.filter(mentions).every(i=>!p1.includes(i)));
 const was=p0.filter(mentions);if(was.length){const hand=[D.commands.find(c=>c.name==='Standing Orders').i,was[0]];const msg='«'+D.commands[was[0]].name+'» no está permitida con este ejército',e0=AI.validateHand(D,hand,fa,defs,[],[],null).errors,e1=AI.validateHand(D,hand,fa,defs,[],[key],null).errors;chk(nm+': validateHand rechaza «'+D.commands[was[0]].name+'» solo con la prohibición',e1.includes(msg)&&!e0.includes(msg))}}
// (c) mano automática (buildHand) respeta la prohibición y sigue siendo válida
for(const nm of ['Luke Skywalker','Leia Organa','Han Solo','Rebel Officer'])for(let seed=1;seed<=12;seed++){const id=ui(nm);if(id<0)continue;const defs=[id,ui('Rebel Troopers')],key=E.cardKey(nm);let sd=seed*7919;const r=()=>{sd=(sd*1664525+1013904223)%4294967296;return sd/4294967296};
 const h=AI.buildHand(D,'Rebel',r,defs,null,[key]);const bad=h.filter(i=>E.parseOrders(D.commands[i].units).named.includes(key));
 chk(nm+' semilla '+seed+': mano automática sin cartas de la unidad Disillusioned',bad.length===0);chk(nm+' semilla '+seed+': mano automática válida con la prohibición ('+h.length+' cartas)',AI.validateHand(D,h,'Rebel',defs,[],[key],null).ok)}
console.log('ORÁCULO 1067 (Disillusioned: Órdenes y mano de mando): '+n+' comprobaciones');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,14).join('\n'):'SIN VIOLACIONES');
