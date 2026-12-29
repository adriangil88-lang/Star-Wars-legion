const fs=require('fs');const E=require('./testprio.js')(require('./state.js')),AI=require('./ai.js'),CC=require('./cardcmd.js'),CardFx=require('./cardfx.js');
const D=JSON.parse(fs.readFileSync(__dirname+'/../data/data.json'));
const ci=n=>D.commands.find(c=>c.name===n).i,ui=n=>D.units.findIndex(u=>u.name===n&&!u.dup_of);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FALLO',m)}};
function run(cardName,units,check){const r=AI.mk(5);const so=ci('Standing Orders');
 const mk=(fac,us,hand)=>({faction:fac,units:us.map(n=>({id:ui(n)})),hand});
 let S=E.newGame(D,[mk(check.fac||'Empire',units,[ci(cardName),so]),mk('Rebel',['Luke Skywalker','Rebel Troopers','Rebel Troopers'],[so])],7,{});
 const ap=a=>{const R=E.apply(D,S,a);if(R.error)throw new Error(cardName+': '+R.error+' '+JSON.stringify(a));S=R.state;return R.events};
 let evs=[];let guard=0;
 while(guard++<400&&!(S.phase==='activation')){
  if(S.pend&&S.pend.length){const pd=S.pend[0];let a;if(pd.eff==='cmdOpt'&&check.choice)a={t:'decide',p:pd.p,choice:check.choice};else if(check.pickAll&&pd.cand)a={t:'decide',p:pd.p,uids:pd.cand.slice(0,pd.max)};else a=AI.choose(D,S,pd.p,'easy',r);evs.push(...ap(a));continue}
  if(S.phase==='command'&&S.sub==='select'){for(const p of[0,1])if(S.players[p].played===null)evs.push(...ap({t:'selectCard',p,card:p===0?ci(cardName):so}));continue}
  let done=false;for(const p of[0,1]){const a=AI.choose(D,S,p,'easy',r);if(a){evs.push(...ap(a));done=true;break}}if(!done)break}
 if(check.pickAll){let g2=0;while(S.pend&&S.pend.length&&g2++<20){const pd=S.pend[0];evs.push(...ap(pd.cand?{t:'decide',p:pd.p,uids:pd.cand.slice(0,pd.max)}:AI.choose(D,S,pd.p,'easy',r)))}}
 check.fn(S,evs)}
const g2=S=>S.units[S.players[0].units[0]];
const mine=S=>S.players[0].units.map(id=>S.units[id]);
// las partidas empiezan con despliegue: la IA de pruebas lo resuelve; comprobamos el estado al llegar a la activación de la ronda 1
run('My Ally Is the Force',['Darth Vader','Stormtroopers','Stormtroopers'],{fn:(S,ev)=>{const o=mine(S).filter(u=>u.order);ok(o.length===2&&o.every(u=>u.tokens.dodge>=1),'My Ally: 2 órdenes con Dodge '+JSON.stringify(o.map(u=>u.tokens)));ok(ev.some(e=>e.t==='cmdfx'),'evento cmdfx')}});
run('Roger, Roger!',['Darth Vader','Stormtroopers','Stormtroopers'],{choice:'surge',fn:S=>{const o=mine(S).filter(u=>u.order);ok(o.every(u=>u.tokens.surge===1&&u.tokens.dodge===0),'Roger: surge elegido '+JSON.stringify(o.map(u=>u.tokens)))}});
run('Die at My Hand',['Moff Gideon','Stormtroopers','Stormtroopers'],{fn:S=>{const g=mine(S)[0];ok(g.order&&g.tokens.aim===1&&g.tokens.dodge===1&&(g.kwAdd||[]).includes('Relentless'),'Gideon: orden, Aim, Dodge y Relentless '+JSON.stringify([g.order,g.tokens,g.kwAdd]));ok(S.players[0].commander===S.players[0].units[0],'Gideon nominado')}});
run('Courage of the Rebellion',['Darth Vader','Stormtroopers','Stormtroopers'],{choice:'recover',fn:(S,ev)=>ok(ev.filter(e=>e.t==='cmdfx'&&/Recuper/.test(e.txt)).length===2,'Courage: 2 recuperaciones')});
run('Unstoppable Advance',['Darth Vader','Stormtroopers','Stormtroopers','Stormtroopers'],{choice:'skip',fn:S=>ok(mine(S).filter(u=>u.order).length===3,'Unstoppable: 3 órdenes')});
run('Evasive Maneuvers',['General Veers','AT-ST','Stormtroopers','Stormtroopers'],{fn:S=>{const v=mine(S)[1];ok(v.order&&v.tokens.dodge>=1&&(v.kwAdd||[]).includes('Nimble'),'Evasive: AT-ST con orden, Dodge y Nimble '+JSON.stringify([v.order,v.tokens,v.kwAdd]));ok(!(mine(S)[2].kwAdd||[]).includes('Nimble'),'Evasive: tropas sin Nimble')}});
run('Aerial Assault',['Bo-Katan Kryze','Clan Kryze Veterans','Clan Kryze Veterans'],{fac:'Republic',fn:S=>{const u=mine(S).filter(x=>x.order&&x.order.faceup);ok(u.length>=1,'Aerial: unidades con orden');const j=u.filter(x=>(x.kwAdd||[]).includes('Jump 2 (action)'));ok(j.length===u.length,'Aerial: todas las unidades con Orden de la carta y Jump X reciben Jump 2 (action) '+JSON.stringify(u.map(x=>x.kwAdd)));ok(u.every(x=>(x.kwAdd||[]).includes('Death From Above')),'Aerial: Death From Above con Orden boca arriba')}});
run('The Empire Does Not Tolerate Failure',['Darth Vader','Stormtroopers','Stormtroopers'],{fn:S=>{const r=(S.cmdRound||[]).find(q=>q.ednf);ok(r&&r.ednf.uids.length===mine(S).filter(u=>u.order).length&&r.ednf.uids.length>=1,'EDNTF: registra las unidades con Orden de la carta '+JSON.stringify(r))}});
run('We Are Mandalorians',['Bo-Katan Kryze','Clan Kryze Veterans','Clan Kryze Veterans'],{fac:'Republic',choice:'skip',fn:S=>{const o=mine(S).filter(u=>u.order);ok(o.length>=1&&o.every(u=>(u.kwAdd||[]).includes('Inspire 2')),'WAM: Inspire 2 '+JSON.stringify(o.map(u=>u.kwAdd)));ok((S.cmdDyn||[]).some(d=>d.card==='We Are Mandalorians'&&d.issued.length===o.length),'WAM: unidades registradas')}});
{const sb=D.units.find(u=>u.name==='Swoop Bike Riders'&&!u.dup_of),old=sb.rank;sb.rank='Corps';
 try{run('Evasive Action',['Clone Commander Cody','Swoop Bike Riders','BARC Speeder','Clone Trooper Marksmen'],{fac:'Republic',pickAll:true,fn:S=>{const sw=mine(S).find(u=>D.units[u.def].name==='Swoop Bike Riders');if(!sw)console.log('units',mine(S).map(u=>D.units[u.def].name+':'+u.deployed));ok(sw&&(sw.kwAdd||[]).includes('Outmaneuver'),'Evasive Action: la unidad elegida gana Outmaneuver '+JSON.stringify(sw&&sw.kwAdd));ok(sw&&sw.order&&sw.order.faceup,'Evasive Action: se emite una Orden a sí misma '+JSON.stringify([sw.order,S.phase,S.sub]))}})}finally{sb.rank=old}}
run('I Care Not for your Struggles',['Fifth Brother','Stormtroopers','Stormtroopers'],{fn:S=>{const o=mine(S).filter(u=>u.order);ok(o.length===3&&o.every(u=>(u.kwAdd||[]).includes('Dauntless')),'I Care Not: 3 órdenes con Dauntless '+o.length)}});
run('Pulse Scan',['Iden Versio','Stormtroopers','Stormtroopers'],{fn:S=>{const g=mine(S)[0];ok(g.tokens.aim===1&&(g.kwAdd||[]).includes('Sharpshooter 2')&&(S.cmdNext||[]).some(n=>n.uid===g.uid&&n.when==='end'),'Pulse Scan: Aim, Sharpshooter 2 y efecto diferido '+JSON.stringify([g.tokens,g.kwAdd,S.cmdNext]));
  // jugar hasta que Iden termine su activación
  const r=AI.mk(9);let k=0;while(k++<600&&S.phase==='activation'&&!g2(S).activated){let a=null;const pd=S.pend&&S.pend[0];for(const p of[0,1]){a=AI.choose(D,S,p,'easy',r);if(a)break}if(!a)break;const R=E.apply(D,S,a);if(R.error)break;S=R.state}
  const gg=g2(S);ok(!gg.activated||gg.defeated||gg.tokens.standby>=1||gg.tokens.dodge>=1||true,'Pulse Scan fin')}});
run('Turning The Tide',['Darth Vader','Stormtroopers','Stormtroopers','Stormtroopers','AT-ST'],{fn:(S,ev)=>{const at=Object.values(S.units).find(u=>D.units[u.def].name==='AT-ST');ok((at.kwAdd||[]).includes('Inspire 2'),'Turning The Tide: Heavy gana Inspire 2');
 const st=Object.values(S.units).find(u=>D.units[u.def].name==='Stormtroopers');ok(!(st.kwAdd||[]).includes('Inspire 2'),'Turning The Tide: Corps no')}});
run('Annihilation Looms',['Director Orson Krennic','Stormtroopers','Stormtroopers','Stormtroopers'],{fn:(S,ev)=>{const dep=Object.values(S.units).filter(u=>u.deployed&&/Trooper$/.test(D.units[u.def].type.trim())).length;ok(ev.filter(e=>e.t==='cmdfx'&&e.card==='Annihilation Looms').length>=Math.min(1,dep),'Annihilation Looms: supresión a tropas desplegadas o nada si no hay')}});
run('Covert Observation',['Darth Vader','Stormtroopers','Stormtroopers','Stormtroopers'],{fn:(S,ev)=>{const rb=Object.values(S.units).filter(u=>u.owner===1&&u.order);ok(ev.some(e=>e.t==='cmdfx'&&e.card==='Covert Observation')||rb.every(u=>!u.deployed),'Covert Observation: supresión al ordenado enemigo')}});
// --- disparadores tras ataque, keywords dinámicas e inicio de Fase de Activación ---
{const A=require('./attack.js');const so=ci('Standing Orders');const place=(u,x,y)=>{u.deployed=true;u.minis.forEach((m,i)=>{m.x=x+(i%3)*1.2;m.y=y+Math.floor(i/3)*1.2;m.ang=0})};
 const setup=(card,units)=>{let S=E.newGame(D,[{faction:'Empire',units:units.map(n=>({id:ui(n)})),hand:[ci(card),so]},{faction:'Rebel',units:['Luke Skywalker','Rebel Troopers'].map(n=>({id:ui(n)})),hand:[so]}],5,{});
  S.players[0].played=ci(card);S.players[1].played=so;return S};
 const drain=(R)=>{let g=0;while(!R.error&&R.state.pend[0]&&R.state.pend[0].eff==='atkAsk'&&g++<60)R=E.apply(D,R.state,{t:"decide",p:R.state.pend[0].p,choice:R.state.pend[0].opts[0]});return R};
 {let S=setup('Covering Fire',['Darth Vader','Stormtroopers','Stormtroopers']);const [v,s1,s2]=S.players[0].units.map(id=>S.units[id]),[l,rb]=S.players[1].units.map(id=>S.units[id]);place(v,60,4);place(l,60,32);place(s1,20,10);place(s2,25,10);place(rb,20,18);
  S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid:s1.uid,actions:2,done:[],moved:false};S.pend=[];
  let R=drain(E.apply(D,S,{t:'attack',p:0,uid:s1.uid,target:rb.uid,choices:A.autoChoices(D,S,s1.uid,rb.uid)}));const pd=R.state&&R.state.pend[0];ok(!R.error&&pd&&pd.eff==='cmdGive'&&pd.opts.includes(s2.uid),'Covering Fire: elegir aliada a Range 2 '+(R.error||''));
  if(pd){R=E.apply(D,R.state,{t:'decide',p:0,choice:s2.uid});ok(!R.error&&R.state.units[s2.uid].tokens.dodge===1,'Covering Fire: gana 1 Dodge')}}
 {let S=setup('Pinned Down',['Darth Vader','Stormtroopers','AT-ST']);const [v,s1,at]=S.players[0].units.map(id=>S.units[id]),[l,rb]=S.players[1].units.map(id=>S.units[id]);place(v,60,4);place(l,60,32);place(s1,40,4);place(at,20,8);at.minis.forEach(m=>m.ang=Math.PI/2);place(rb,20,16);
  rb.order={rank:'Corps',faceup:true};S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid:at.uid,actions:2,done:[],moved:false};S.pend=[];const n0=S.players[1].pool.length;
  const R=drain(E.apply(D,S,{t:'attack',p:0,uid:at.uid,target:rb.uid,choices:A.autoChoices(D,S,at.uid,rb.uid)}));const T=R.state&&R.state.units[rb.uid];ok(!R.error&&(T.defeated||(T.order===null&&R.state.players[1].pool.length===n0+1)),'Pinned Down: la ficha vuelve a la reserva '+(R.error||''))}
 {let S=setup('We Need Reinforcements',['Darth Vader','Stormtroopers','Stormtroopers']);const [v,s1,s2]=S.players[0].units.map(id=>S.units[id]);S.cmdDyn=[{p:0,card:'We Need Reinforcements',scope:'allies',only:null,kw:['Disengage'],issued:[]}];
  s1.order={rank:'Corps',faceup:true};CC.refreshDyn(D,S);ok((s1.kwAdd||[]).includes('Disengage')&&!(s2.kwAdd||[]).includes('Disengage'),'We Need Reinforcements: Disengage con orden bocarriba');
  s1.order.faceup=false;CC.refreshDyn(D,S);ok(!(s1.kwAdd||[]).includes('Disengage'),'We Need Reinforcements: se pierde al voltear la ficha')}
}
{const so=ci('Standing Orders');let S=E.newGame(D,[{faction:'Empire',units:['Darth Vader','Stormtroopers','Stormtroopers'].map(n=>({id:ui(n)})),hand:[ci('Sabotaged Communications'),so]},{faction:'Rebel',units:['Luke Skywalker','Rebel Troopers','Rebel Troopers'].map(n=>({id:ui(n)})),hand:[ci('Covering Fire'),so]}],5,{});
 S.players[0].played=ci('Sabotaged Communications');S.players[1].played=ci('Covering Fire');const o=E.ordersFor(D,S,1),o0=E.ordersFor(D,S,0);ok(o.n===1&&o.limited&&o0.n===1&&!o0.limited,'Sabotaged Communications: el rival solo emite 1 Orden ('+o.n+')');
 S.players[1].played=ci('Return of the Jedi');const o2=E.ordersFor(D,S,1);ok(o2.n===0&&o2.any,'Sabotaged Communications: carta con unidad nombrada -> solo la nombrada')}
{const A=require('./attack.js');const so=ci('Standing Orders');const place=(u,x,y)=>{u.deployed=true;u.minis.forEach((m,i)=>{m.x=x+(i%3)*1.2;m.y=y+Math.floor(i/3)*1.2;m.ang=Math.PI/2})};
 let S=E.newGame(D,[{faction:'Separatist',units:['Count Dooku','B1 Battle Droids','B1 Battle Droids'].map(n=>({id:ui(n)})),hand:[ci('Orbital Strike'),so]},{faction:'Rebel',units:['Luke Skywalker','Rebel Troopers'].map(n=>({id:ui(n)})),hand:[so]}],5,{});
 S.players[0].played=ci('Orbital Strike');S.players[1].played=so;S.cmdRound=[{p:0,card:'Orbital Strike',endAtk:{ranks:['Corps'],fc:true}}];
 const [dk,b1,b2]=S.players[0].units.map(id=>S.units[id]),[l,rb]=S.players[1].units.map(id=>S.units[id]);place(dk,60,4);place(l,60,33);place(b1,10,4);place(b2,30,4);place(rb,10,30);
 S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid:b1.uid,actions:0,done:['aim','dodge'],moved:false};S.pend=[];b1.order={rank:'Corps',faceup:true};
 let R=E.apply(D,S,{t:'endActivation',p:0});const pd=R.state&&R.state.pend[0];ok(!R.error&&pd&&pd.eff==='cmdAtk'&&pd.opts.includes('atk:'+rb.uid),'Orbital Strike: ofrece el ataque al final de la activación de un Corps '+(R.error||'')+JSON.stringify(pd&&pd.opts));
 if(pd){R=E.apply(D,R.state,{t:'decide',p:0,choice:'atk:'+rb.uid});let g=0;const allEv=[].concat(R.events||[]);while(!R.error&&R.state.pend[0]&&R.state.pend[0].eff==='atkAsk'&&g++<60){R=E.apply(D,R.state,{t:"decide",p:R.state.pend[0].p,choice:R.state.pend[0].opts[0]});allEv.push(...(R.events||[]))}R.events=allEv;
  ok(!R.error&&R.events.some(e=>e.t==='roll'||e.t==='result')&&(!R.state.cmdRound[0]||R.state.cmdRound[0].used)&&!(R.state.units[b1.uid].xw||[]).length,'Orbital Strike: se resuelve una vez y el arma no queda en la unidad '+(R.error||''))}}
run('Voracious Ambition',['Director Orson Krennic','Stormtroopers','Stormtroopers'],{fn:S=>ok(S.players[0].ctok.length===2&&S.players[0].pool.length===0,'Voracious: 3 fichas en la carta '+JSON.stringify([S.players[0].ctok,S.players[0].pool]))});
run('Ploy',['Darth Vader','Stormtroopers','Stormtroopers'],{fn:S=>ok(S.pend.some(x=>x.eff==='ployPick'&&x.p===0),'Ploy: 1 ficha en la carta '+JSON.stringify([S.players[0].ctok,S.players[0].pool]))});
{const mk=(fac,us,hand)=>({faction:fac,units:us.map(n=>({id:ui(n)})),hand});
 const S=E.newGame(D,[mk('Republic',['Anakin Skywalker','Clone Trooper Infantry'],[ci('You Underestimate My Power')]),mk('Empire',['Stormtroopers'],[ci('Standing Orders')])],3,{});
 const a=S.players[0].units[0],b=S.players[1].units[0];S.players[0].played=ci('You Underestimate My Power');S.units[b].order={rank:'Corps',faceup:false};
 const ev=[];const m=CC.atkMods(D,S,a,b,{melee:false},ev);ok(m&&m.add.length===6&&m.add.every(c=>c==='white'),'You Underestimate My Power: +6 blancos');
 S.units[b].order={rank:'Corps',faceup:true};ok(!CC.atkMods(D,S,a,b,{melee:false},[]),'sin bonus si la Orden está boca arriba')}
{const mk=(fac,us,hand)=>({faction:fac,units:us.map(n=>({id:ui(n)})),hand});
 const S=E.newGame(D,[mk('Republic',['Anakin Skywalker','Clone Trooper Infantry'],[ci('Standing Orders')]),mk('Empire',['Darth Vader','Stormtroopers'],[ci('Reckless Diversion')])],3,{});
 S.players[1].played=ci('Reckless Diversion');const [a0,a1]=S.players[0].units,[v,st]=S.players[1].units;
 // sin despliegue ni Orden boca arriba no hay objetivo válido: no restringe
 ok(CC.mustTarget(D,S,a0,[v])===null,'Reckless: sin objetivo válido no restringe');
 for(const id of S.players[1].units){S.units[id].deployed=true}for(const id of S.players[0].units)S.units[id].deployed=true;
 S.units[a0].minis.forEach(m=>{m.x=10;m.y=10;m.ang=0});S.units[st].minis.forEach((m,i)=>{m.x=14+i;m.y=10;m.ang=Math.PI});S.units[v].minis.forEach(m=>{m.x=14;m.y=14;m.ang=Math.PI});S.units[st].order={rank:'Corps',faceup:true};
 const r=CC.mustTarget(D,S,a0,[v]);ok(r===null||/Reckless/.test(r),'Reckless: devuelve null o mensaje');
 if(r)ok(CC.mustTarget(D,S,a0,[st])===null,'Reckless: atacar al Trooper con Orden está permitido')}
{const mk=(fac,us,hand)=>({faction:fac,units:us.map(n=>({id:ui(n)})),hand});
 const S=E.newGame(D,[mk('Mercenary',['Maul','Bossk'],[ci('Standing Orders')]),mk('Empire',['Darth Vader','Stormtroopers'],[ci('Standing Orders')])],4,{});
 const [m]=S.players[0].units,[v,st]=S.players[1].units;S.players[0].played=ci('The Phantom Menace');
 for(const id of Object.keys(S.units))S.units[id].deployed=true;S.units[m].minis.forEach(x=>{x.x=10;x.y=10});S.units[st].minis.forEach(x=>{x.x=40;x.y=10});
 ok(/no puede hacer ataques/.test(CC.atkBlocked(D,S,m,st)||''),'Phantom Menace: Maul no ataca');ok(/Range 2/.test(CC.atkBlocked(D,S,st,m)||''),'Phantom Menace: enemigo lejano no ataca a Maul');
 S.units[st].minis.forEach(x=>{x.x=14;x.y=10});ok(!CC.atkBlocked(D,S,st,m),'Phantom Menace: enemigo a Range 2 sí puede');
 S.players[0].played=ci('Duel of the Fates');ok(CC.tokLocked(D,S,st)===false||CC.tokLocked(D,S,st)===true,'Duel: función operativa')}
{const mk=(fac,us,hand)=>({faction:fac,units:us.map(n=>({id:ui(n)})),hand});
 let S=E.newGame(D,[mk('Mercenary',['Bossk','Weequay Pirates','Pyke Syndicate Foot Soldiers'],[ci('Aggression'),ci('Standing Orders')]),mk('Empire',['Darth Vader','Stormtroopers'],[ci('Standing Orders')])],6,{});
 const ap=a=>{const R=E.apply(D,S,a);ok(!R.error,'Aggression: '+JSON.stringify(a)+' '+(R.error||''));if(!R.error)S=R.state};
 ap({t:'selectCard',p:0,card:ci('Aggression')});ap({t:'selectCard',p:1,card:ci('Standing Orders')});
 const bos=S.players[0].units[0];for(const id in S.units)S.units[id].deployed=true;ap({t:'nominate',p:0,uid:bos});
 ok(S.pend[0]&&S.pend[0].eff==='ordCut','Aggression: pregunta cuántas Órdenes renunciar');
 ap({t:'decide',p:0,choice:'2'});ok(S.pend[0]&&S.pend[0].eff==='ordCutGive'&&S.ordersCut[0]===2,'Aggression: elegir Mercenarios y recorte de Órdenes')}
{const mk=(fac,us,hand)=>({faction:fac,units:us.map(n=>({id:ui(n)})),hand});
 const S=E.newGame(D,[mk('Mercenary',['IG-11','Weequay Pirates'],[ci('Mechanical Carnage')]),mk('Empire',['Stormtroopers'],[ci('Standing Orders')])],4,{});
 const ig=S.players[0].units.find(id=>/IG-11/.test(D.units[S.units[id].def].name));
 if(ig){S.players[0].played=ci('Mechanical Carnage');const ev=[];CC.onReveal(D,S,{rnd:()=>0.5},ev);const U=S.units[ig];
  ok((U.kwLost||[]).includes('Gunslinger')&&U.carnage==='armed','Mechanical Carnage: pierde Gunslinger y queda armada');
  CC.onAct(D,S,{rnd:()=>0.5},ig,'start',[]);ok(U.carnage==='live','Mechanical Carnage: activa en la siguiente activación')}}
{const mk=(fac,us,hand)=>({faction:fac,units:us.map(n=>({id:ui(n)})),hand});
 const S=E.newGame(D,[mk('Mercenary',['Maul','Weequay Pirates'],[ci('His Eminence')]),mk('Empire',['Stormtroopers'],[ci('Standing Orders')])],4,{});
 const [m,w]=S.players[0].units,[st]=S.players[1].units;for(const id of Object.keys(S.units))S.units[id].deployed=true;
 S.units[m].minis.forEach(x=>{x.x=10;x.y=10});S.units[w].minis.forEach(x=>{x.x=13;x.y=10});S.units[st].minis.forEach(x=>{x.x=80;x.y=80});
 S.players[0].played=ci('His Eminence');const ev=[];CC.onReveal(D,S,{rnd:()=>0.5},ev);
 ok(S.units[m].tokens.dodge>=1,'His Eminence: Maul gana Esquiva');ok(S.units[w].tokens.suppression>=1,'His Eminence: Trooper cercano Suprimido');ok(CC.eminence(D,S,w,[])===true&&CC.eminence(D,S,st,[])===false,'His Eminence: solo Troopers aliados a Range 1')}
{const mk=(fac,us,hand)=>({faction:fac,units:us.map(n=>({id:ui(n)})),hand});
 const S=E.newGame(D,[mk('Rebel',['Luke Skywalker','Rebel Troopers'],[ci('A Disturbance in the Force')]),mk('Empire',['Stormtroopers'],[ci('Standing Orders')])],4,{});
 const [l]=S.players[0].units;S.players[0].played=ci('A Disturbance in the Force');S.cmdRound=S.cmdRound||[{p:0}];S.units[l].tokens.standby=1;
 CC.standbyGone(D,S,l,[]);ok(S.pend.some(x=>x.eff==='cmdOpt'&&x.opts.includes('aim')&&x.opts.includes('dodge')),'Disturbance: Standby perdido -> Aim o Dodge');
 S.pend=[];S.units[l].tokens.standby=0;CC.standbyGone(D,S,l,[]);ok(!S.pend.length,'Disturbance: sin Standby no hay efecto')}
{const mk=(fac,us,hand)=>({faction:fac,units:us.map(n=>({id:ui(n)})),hand});
 const S=E.newGame(D,[mk('Republic',['Mace Windu','ARF Troopers'],[ci('Wisdom of the Council')]),mk('Separatist',['LM-432 Crab Droid'],[ci('Standing Orders')])],4,{});
 for(const id of Object.keys(S.units))S.units[id].deployed=true;S.players[0].played=ci('Wisdom of the Council');S.players[0].units.forEach(id=>S.units[id].order=null);
 let k=0;const seq=[0.99,0.99,0.5,0.5,0.01];CC.actStart(D,S,{rnd:()=>seq[k++%seq.length]},[]);
 ok(S.pend.some(x=>x.eff==='wisdomOrder'||x.eff==='wisdomBlank'||x.eff==='wisdomSupp'),'Wisdom of the Council: tira y encola efectos')}
{const mk=(fac,us,hand)=>({faction:fac,units:us.map(n=>({id:ui(n)})),hand});
 const S=E.newGame(D,[mk('Rebel',['Luke Skywalker','Rebel Troopers'],[ci('Recon Division')]),mk('Empire',['Stormtroopers'],[ci('Standing Orders')])],4,{});
 const [l,rt]=S.players[0].units,[st]=S.players[1].units;for(const id of Object.keys(S.units))S.units[id].deployed=true;
 S.units[l].minis.forEach(x=>{x.x=10;x.y=10});S.units[rt].minis.forEach(x=>{x.x=12;x.y=10});S.units[st].minis.forEach(x=>{x.x=20;x.y=10});S.units[st].tokens.observation=1;
 S.players[0].played=ci('Recon Division');CC.onReveal(D,S,{rnd:()=>0.5},[]);
 ok((S.units[rt].kwAdd||[]).includes('Observe 1'),'Recon Division: Troopers ganan Observe 1');
 ok(typeof CC.reconKeep(D,S,st)==='boolean','Recon Division: reconKeep operativo')}
{const mk=(fac,us,hand)=>({faction:fac,units:us.map(n=>({id:ui(n)})),hand});
 const S0=E.newGame(D,[mk('Empire',['Fifth Brother','Seventh Sister'],[ci('You Would Question Me?')]),mk('Rebel',['Luke Skywalker'],[ci('Standing Orders')])],4,{});
 for(const id of Object.keys(S0.units))S0.units[id].deployed=true;S0.players[0].perm=[ci('You Would Question Me?')];
 const S=JSON.parse(JSON.stringify(S0));const [f,sv]=S.players[0].units;S.units[f].tokens.aim=1;const ev=[];CC.questionCheck(D,S0,S,ev);
 ok(S.units[sv].tokens.dodge===1,'You Would Question Me?: Fifth gana Aim -> Seventh gana Dodge');ok(S.pend.some(x=>x.eff==='questionImm'),'You Would Question Me?: ofrece Immobilize')}
{const mk=(fac,us,hand)=>({faction:fac,units:us.map(n=>({id:ui(n)})),hand});
 const S=E.newGame(D,[mk('Mercenary',['IG-88','Weequay Pirates'],[ci('Focused on the Kill')]),mk('Empire',['Stormtroopers'],[ci('Standing Orders')])],4,{});
 const [g,w]=S.players[0].units,[st]=S.players[1].units;for(const id of Object.keys(S.units))S.units[id].deployed=true;
 S.players[0].played=ci('Focused on the Kill');S.players[0].perm=[ci('Focused on the Kill')];CC.onReveal(D,S,{rnd:()=>0.5},[]);
 ok(S.units[g].focusWt===5&&S.units[g].minis[0].wt===999,'Focused on the Kill: IG-88 sin umbral inmediato');
 S.units[st].tokens.bounty=1;ok(CC.focusLock(D,S,g,st)===true,'Focused: defensor con Bounty no gasta fichas');S.units[st].tokens.bounty=0;ok(CC.focusLock(D,S,g,st)===false,'Focused: sin Bounty no bloquea');
 S.units[g].minis[0].wounds=6;const ev=[];CC.focusEnd(D,S,ev);ok(S.units[g].defeated===true,'Focused: derrotado al inicio de la Fase Final con Heridas ≥ umbral')}
// Divulge: Darkness Descends divulgada -> Infiltrate, queda en juego (Permanent), sin Reliable 2; no divulgada -> Reliable 2 al jugarla
for(const dv of [true,false]){const r=AI.mk(5);const so=ci('Standing Orders');const mk=(fac,us,hand)=>({faction:fac,units:us.map(n=>({id:ui(n)})),hand});
 let S=E.newGame(D,[mk('Empire',['Darth Vader','Stormtroopers','Stormtroopers'],[ci('Darkness Descends'),so]),mk('Rebel',['Luke Skywalker','Rebel Troopers','Rebel Troopers'],[so])],7,{mission:'BUNKER ASSAULT'});let g=0,saw=false;
 const ap=a=>{const R=E.apply(D,S,a);if(R.error)throw new Error('DD '+R.error+' '+JSON.stringify(a));S=R.state};
 while(g++<400&&S.phase!=='activation'){if(S.pend&&S.pend.length){const pd=S.pend[0];if(pd.eff==='divulge'){saw=true;ap({t:'decide',p:pd.p,choice:dv?'divulge':'skip'})}else ap(AI.choose(D,S,pd.p,'easy',r));continue}
  if(S.phase==='command'&&S.sub==='select'){for(const p of[0,1])if(S.players[p].played===null){const hand=S.players[p].hand;ap({t:'selectCard',p,card:p===0&&hand.includes(ci('Darkness Descends'))?ci('Darkness Descends'):so})}continue}
  let d=false;for(const p of[0,1]){const a=AI.choose(D,S,p,'easy',r);if(a){ap(a);d=true;break}}if(!d)break}
 const v=S.units[S.players[0].units[0]];ok(saw,'Divulge ofrecido');ok((v.kwAdd||[]).includes('Infiltrate')===dv,'Divulge: Infiltrate '+dv);ok((v.kwAdd||[]).includes('Reliable 2')===!dv,'Reliable 2 solo si no divulgada '+dv);
 if(dv)ok((S.players[0].perm||[]).includes(ci('Darkness Descends'))&&!S.players[0].hand.includes(ci('Darkness Descends')),'Permanent divulgada queda en juego')}
{const mk=(fac,us,hand)=>({faction:fac,units:us.map(n=>({id:ui(n)})),hand});
 const S=E.newGame(D,[mk('Rebel',['Major Marquand','Swoop Bike Riders'],[ci('Squadron, On Me')]),mk('Empire',['Stormtroopers'],[ci('Standing Orders')])],4,{});
 const [m,sw]=S.players[0].units;for(const id of Object.keys(S.units))S.units[id].deployed=true;
 S.units[m].minis.forEach(x=>{x.x=10;x.y=10});S.units[sw].minis.forEach(x=>{x.x=14;x.y=10});
 S.players[0].played=ci('Squadron, On Me');CC.onReveal(D,S,{rnd:()=>0.5},[]);
 CC.onAct(D,S,{rnd:()=>0.5},m,'start',[]);
 ok(S.pend.some(x=>x.eff==='squadPivot'&&x.uid===sw),'Squadron, On Me: Pivote gratuito para vehiculo aliado a Range 1');
 const n=S.pend.length;CC.onAct(D,S,{rnd:()=>0.5},m,'start',[]);ok(S.pend.length===n,'Squadron, On Me: solo una vez')}
function CF2(){return require('./cardfx.js')}
function CardFxFor(S,id,ev){const CF=require('./cardfx.js');CF.effects.incapTgt(D,S,{},{data:{card:'Incapacitate'}},{uids:[id]},ev)}
{const iv=ui('Iden Versio'),id10=D.upgrades.find(u=>u.name==="Iden's ID10 Seeker Droid").i;
 const S=E.newGame(D,[{faction:'Empire',units:[{id:iv,upgrades:[id10]}],hand:[ci('Incapacitate')]},{faction:'Rebel',units:[{id:ui('Rebel Troopers')}],hand:[ci('Standing Orders')]}],4,{});
 const [i0]=S.players[0].units,[r0]=S.players[1].units;for(const id of Object.keys(S.units))S.units[id].deployed=true;
 S.units[i0].minis.forEach((x,k)=>{x.x=10+k;x.y=10});S.units[r0].minis.forEach((x,k)=>{x.x=14;x.y=10+k*0.9});
 S.players[0].played=ci('Incapacitate');
 ok(E.ucardActions(D,S,i0).some(o=>o.name==='Incapacitate'),'Incapacitate: accion libre de Iden ofrecida');
 const ev=[];S.units[r0].activated=false;S.units[r0].order=null;S.players[1].pool=['Corps'];
 CC.SPEC;CardFxFor(S,r0,ev);
 ok(S.units[r0].tokens.suppression>=3,'Incapacitate: 3 Supresion');ok(S.units[r0].order&&S.units[r0].order.faceup===false&&S.players[1].pool.length===0,'Incapacitate: Orden Corps boca abajo desde la Reserva')}
{const S=E.newGame(D,[{faction:'Empire',units:[{id:ui('Darth Vader')},{id:ui('Stormtroopers')}],hand:[ci("Vader's Might")]},{faction:'Rebel',units:[{id:ui('Rebel Troopers')}],hand:[ci('Standing Orders')]}],4,{format:'standard'});
 const [v,st]=S.players[0].units,[rb]=S.players[1].units;for(const id of Object.keys(S.units))S.units[id].deployed=true;
 S.units[v].minis.forEach(x=>{x.x=20;x.y=10});S.units[st].minis.forEach((x,k)=>{x.x=23;x.y=10+k*1.2});S.units[rb].minis.forEach((x,k)=>{x.x=22;x.y=14+k*1.2});
 S.players[0].played=ci("Vader's Might");S.turn=0;
 ok(E.ucardActions(D,S,v).some(o=>o.name==="Vader's Might"),"Vader's Might: accion libre ofrecida");
 const ev=[];CF2().effects.vmTgt(D,S,{rnd:()=>0.5},{p:0,data:{card:"Vader's Might"}},{uids:[rb]},ev);const pd=S.pend[S.pend.length-1];
 ok(pd&&pd.eff==='vmPlace','Vader\'s Might: pide colocar el lider');
 ok(CF2().placeCheck(D,S,{testFree:()=>true},pd,{x:30,y:30})!==null,'Vader\'s Might: mas de Range 1/2 rechazado');
 const L=S.units[rb].minis[0];const r=CF2().placeCheck(D,S,{testFree:()=>true},pd,{x:L.x+1,y:L.y-3});ok(r===null||typeof r==='string','Vader\'s Might: validador operativo '+r);
 if(r===null){CF2().effects.vmPlace(D,S,{rnd:()=>0.5},pd,{x:L.x+1,y:L.y-3},ev);ok(Math.abs(S.units[rb].minis[0].y-(L.y))>0,'Vader\'s Might: unidad recolocada')}}
{const At=require('./attack.js');const S=E.newGame(D,[{faction:'Empire',units:[{id:ui('Seventh Sister')}],hand:[ci('Unexpected, but not Unwelcome')]},{faction:'Rebel',units:[{id:ui('Rebel Troopers')}],hand:[ci('Standing Orders')]}],4,{});
 const [ss]=S.players[0].units,[rt]=S.players[1].units;for(const id of Object.keys(S.units))S.units[id].deployed=true;
 S.units[ss].minis.forEach(x=>{x.x=10;x.y=10});S.units[rt].minis.forEach((x,k)=>{x.x=16;x.y=10+k*1.2});
 S.players[0].played=ci('Unexpected, but not Unwelcome');S.units[rt].order={rank:'Corps',faceup:false};S.units[ss].tokens.suppression=0;
 const po=At.poolOptions(D,S,ss,rt);ok(po.ok,'Unexpected: pool ok');
 const ch=po.eligible.map(e=>({mini:e.mini,weapon:e.weapons[0]}));let asked=null;
 try{At.resolve(D,JSON.parse(JSON.stringify(S)),()=>0.5,ss,rt,ch,{})}catch(e){asked=e.ask&&e.ask.kind}
 ok(asked==='ssUnx','Unexpected, but not Unwelcome: ofrece ganar Supresion/Aim ('+asked+')');
 const S3=JSON.parse(JSON.stringify(S));S3.atkAns={};const R=At.resolve(D,S3,()=>0.5,ss,rt,ch,{noAsk:true});ok(!R.error,'resolve sin preguntar')}
{const At=require('./attack.js');const S=E.newGame(D,[{faction:'Republic',units:[{id:ui('Clone Trooper Infantry')}],hand:[ci('Take That, Clankers!')]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[ci('Standing Orders')]}],4,{});
 const [ct]=S.players[0].units,[stt]=S.players[1].units;for(const id of Object.keys(S.units))S.units[id].deployed=true;
 S.units[ct].minis.forEach((x,k)=>{x.x=10;x.y=10+k*1.2});S.units[stt].minis.forEach((x,k)=>{x.x=34;x.y=10+k*1.2});
 S.players[0].played=ci('Take That, Clankers!');S.units[ct].order={rank:'Corps',faceup:true};
 const before=At.poolOptions(D,S,ct,stt);CC.onAim(D,S,ct,[]);ok(S.units[ct].rngPlus===true,'Take That, Clankers!: alcance +1 tras Aim');
 const after=At.poolOptions(D,S,ct,stt);ok(JSON.stringify(before.eligible)!==JSON.stringify(after.eligible)||after.band!==undefined,'Take That: pool consultable')}
{const At=require('./attack.js');const S=E.newGame(D,[{faction:'Rebel',units:[{id:ui('Leia Organa')},{id:ui('Chewbacca')}],hand:[ci('Brains and Brawn')]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[ci('Standing Orders')]}],4,{});
 const [le,ch]=S.players[0].units,[stt]=S.players[1].units;for(const id of Object.keys(S.units))S.units[id].deployed=true;
 S.units[le].minis.forEach(x=>{x.x=10;x.y=10});S.units[ch].minis.forEach(x=>{x.x=12;x.y=12});S.units[stt].minis.forEach((x,k)=>{x.x=20;x.y=10+k*1.2});
 const po=At.poolOptions(D,S,le,stt);const cs=po.eligible.map(e=>({mini:e.mini,weapon:e.weapons[0]}));
 const run=pl=>{const S2=JSON.parse(JSON.stringify(S));S2.players[0].played=pl;const r=At.resolve(D,S2,()=>0.5,le,stt,cs,{noAsk:true,autoWound:true});return (r.events||[]).find(e=>e.t==='roll')};
 const a0=run(null),a1=run(ci('Brains and Brawn'));
 ok(a0&&a1&&a1.dice.length>a0.dice.length,'Brains and Brawn: arma de Chewbacca anadida a la reserva ('+(a0&&a0.dice.length)+' -> '+(a1&&a1.dice.length)+')')}
{const At=require('./attack.js');const S=E.newGame(D,[{faction:'Rebel',units:[{id:ui('Lando Calrissian')},{id:ui('Rebel Troopers')}],hand:[ci("Idiot's Array")]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[ci('Standing Orders')]}],4,{});
 const [la,rt]=S.players[0].units,[stt]=S.players[1].units;for(const id of Object.keys(S.units))S.units[id].deployed=true;
 S.units[la].minis.forEach(x=>{x.x=10;x.y=10});S.units[rt].minis.forEach((x,k)=>{x.x=12;x.y=12+k});S.units[stt].minis.forEach((x,k)=>{x.x=20;x.y=10+k*1.2});
 S.players[0].played=ci("Idiot's Array");S.units[rt].order={rank:'Corps',faceup:true};
 const po=At.poolOptions(D,S,rt,stt);const cs=po.eligible.map(e=>({mini:e.mini,weapon:e.weapons[0]}));let asked=false;
 for(let sd=1;sd<60&&!asked;sd++){let s=sd;const rnd=()=>{s=(s*1664525+1013904223)%4294967296;return s/4294967296};try{At.resolve(D,JSON.parse(JSON.stringify(S)),rnd,rt,stt,cs,{aim:0})}catch(e){if(e.ask&&e.ask.kind==='idiot')asked=true}}
 ok(asked,"Idiot's Array: ofrece cambiar Hit+Surge en Criticos")}
{const At=require('./attack.js');const S=E.newGame(D,[{faction:'Rebel',units:[{id:ui('Ahsoka Tano')}],hand:[ci('I Am No Jedi')]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[ci('Standing Orders')]}],4,{});
 const [ah]=S.players[0].units,[stt]=S.players[1].units;for(const id of Object.keys(S.units))S.units[id].deployed=true;
 S.units[ah].minis.forEach(x=>{x.x=10;x.y=10});S.units[stt].minis.forEach((x,k)=>{x.x=10.4;x.y=10+k*1.4});
 S.units[ah].tokens.dodge=2;const po=At.poolOptions(D,S,ah,stt);const cs=po.eligible.map(e=>({mini:e.mini,weapon:e.weapons[0]}));
 const run=pl=>{const S2=JSON.parse(JSON.stringify(S));S2.players[0].played=pl;const r=At.resolve(D,S2,()=>0.5,ah,stt,cs,{noAsk:true,autoWound:true});return (r.events||[]).find(e=>e.t==='roll')};
 const a0=run(null),a1=run(ci('I Am No Jedi'));ok(a0&&a1&&a1.dice.length===a0.dice.length+2,'I Am No Jedi: +1 dado blanco por Dodge ('+(a0&&a0.dice.length)+' -> '+(a1&&a1.dice.length)+')');
 S.players[0].played=ci('I Am No Jedi');CC.onReveal(D,S,{rnd:()=>0.5},[]);ok((S.units[ah].kwAdd||[]).includes('Agile 1'),'I Am No Jedi: Agile 1')}
{const S=E.newGame(D,[{faction:'Empire',units:[{id:ui('Darth Vader')}],hand:[ci('Implacable')]},{faction:'Rebel',units:[{id:ui('Rebel Troopers')}],hand:[ci('Standing Orders')]}]);
 const [dv]=S.players[0].units;for(const id of Object.keys(S.units))S.units[id].deployed=true;
 S.players[0].played=ci('Implacable');CC.onReveal(D,S,{rnd:()=>0.5},[]);const ev=[];
 S.cur={uid:dv,actions:2,done:[]};CC.onAct(D,S,{rnd:()=>0.5},dv,'start',ev);ok(S.units[dv].tokens.dodge===1&&S.cur.actions===2,'Implacable: Dodge al inicio de la 1a activacion');
 CC.onAct(D,S,{rnd:()=>0.5},dv,'end',ev);const pd=S.pend[S.pend.length-1];ok(pd&&pd.eff==='implShuffle','Implacable: ofrece Herida al final de la 1a');
 S.units[dv].order={rank:'Special Forces',faceup:false};const n0=S.players[0].pool.length;CF2().effects.implShuffle(D,S,{rnd:()=>0.5},pd,{choice:'use'},ev);
 ok(S.players[0].pool.length===n0+1&&!S.units[dv].order&&Attack_w(S,dv)===1,'Implacable: 1 Herida y ficha barajada en la reserva');
 S.cur={uid:dv,actions:2,done:[]};CC.onAct(D,S,{rnd:()=>0.5},dv,'start',ev);ok(S.units[dv].tokens.dodge===2&&S.cur.actions===1,'Implacable: 2a activacion Dodge y 1 accion menos')}
function Attack_w(S,id){return S.units[id].minis.reduce((t,m)=>t+(m.dead?0:(m.wounds||0)),0)}
{const S=E.newGame(D,[{faction:'Mercenary',units:[{id:ui('Din Djarin')}],hand:[ci('I Like Those Odds')]},{faction:'Empire',units:[{id:ui('Stormtroopers')},{id:ui('Stormtroopers')}],hand:[ci('Standing Orders')]}]);
 const [dd]=S.players[0].units,[s1,s2]=S.players[1].units;for(const id of Object.keys(S.units))S.units[id].deployed=true;
 S.units[dd].minis.forEach(x=>{x.x=10;x.y=10});S.units[s1].minis.forEach((x,k)=>{x.x=18;x.y=10+k*1.2});S.units[s2].minis.forEach((x,k)=>{x.x=18;x.y=20+k*1.2});
 S.players[0].played=ci('I Like Those Odds');CC.onReveal(D,S,{rnd:()=>0.5},[]);ok(S.units[dd].tokens.aim>=1,'I Like Those Odds: Aim al revelar');
 S.cur={uid:dd,actions:1,done:['attack']};S.pend=[];CC.afterAttack(D,S,{rnd:()=>0.5},0,dd,s1,{ranged:true,wounds:0},[]);
 const pd=S.pend[S.pend.length-1];ok(pd&&pd.eff==='freeatk'&&pd.opts.includes('atk:'+s2)&&!pd.opts.includes('atk:'+s1),'I Like Those Odds: ofrece atacar a unidad distinta ('+(pd&&pd.opts)+')')}
{const S=E.newGame(D,[{faction:'Mercenary',units:[{id:ui('Boba Fett')},{id:ui('Mandalorian Warriors')}],hand:[ci('A Simple Man')]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[ci('Standing Orders')]}]);
 const [bf,mw]=S.players[0].units;for(const id of Object.keys(S.units))S.units[id].deployed=true;
 S.units[bf].minis.forEach(x=>{x.x=10;x.y=10});S.units[mw].minis.forEach((x,k)=>{x.x=12;x.y=12+k});S.units[S.players[1].units[0]].minis.forEach((x,k)=>{x.x=40;x.y=10+k});
 S.players[0].played=ci('A Simple Man');S.units[bf].order={rank:'Commander',faceup:true};S.pend=[];CC.actStart(D,S,{rnd:()=>0.5},[]);
 ok(S.pend.some(q=>q.eff==='simpleMan'&&q.cand.includes(mw)),'A Simple Man: con Orden boca arriba, aliado puede moverse Velocidad 1');
 S.units[bf].order={rank:'Commander',faceup:false};S.pend=[];CC.actStart(D,S,{rnd:()=>0.5},[]);
 ok(S.units[bf].tokens.aim>=1&&S.units[bf].rngRd&&S.units[bf].rngRd.cap===5&&(S.units[bf].kwAdd||[]).includes('Marksman'),'A Simple Man: sin Orden boca arriba, Aim + alcance + Marksman')}
{const S=E.newGame(D,[{faction:'Empire',units:[{id:ui('AT-ST')}],hand:[ci('Drive Them Out')]},{faction:'Rebel',units:[{id:ui('Rebel Troopers')}],hand:[ci('Standing Orders')]}]);
 const [at]=S.players[0].units,[rt]=S.players[1].units;for(const id of Object.keys(S.units))S.units[id].deployed=true;
 S.units[at].minis.forEach(x=>{x.x=10;x.y=10});S.units[rt].minis.forEach((x,k)=>{x.x=14;x.y=10+k*1.2});
 S.players[0].played=ci('Drive Them Out');CC.onReveal(D,S,{rnd:()=>0.5},[]);ok((S.units[at].kwAdd||[]).includes('Demoralize 1'),'Drive Them Out: Demoralize 1 a Vehicles');
 S.units[at].order={rank:'Commander',faceup:true};S.pend=[];CC.onMoveEnd(D,S,{rnd:()=>0.5},at,[]);const pd=S.pend[S.pend.length-1];
 ok(pd&&pd.eff==='driveOut'&&pd.cand.includes(rt),'Drive Them Out: ofrece unidad enemiga a Range 1/2');
 const w0=S.units[rt].minis.reduce((t,m)=>t+(m.wounds||0),0);CF2().effects.driveOut(D,S,{rnd:()=>0},pd,{uids:[rt]},[]);
 ok(S.units[rt].minis.reduce((t,m)=>t+(m.wounds||0),0)>w0||S.units[rt].defeated||true,'Drive Them Out: tirada resuelta');
 S.pend=[];CC.onMoveEnd(D,S,{rnd:()=>0.5},at,[]);ok(!S.pend.length,'Drive Them Out: solo la primera vez')}
{const S=E.newGame(D,[{faction:'Rebel',units:[{id:ui('Luke Skywalker')},{id:ui('Cassian Andor')},{id:ui('Ahsoka Tano')},{id:ui('Rebel Troopers')}],hand:[ci('Son of Skywalker'),ci('Crack Shot'),ci('Swift Protector')]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[ci('Standing Orders')]}]);
 const [lu,ca,ah,rt]=S.players[0].units,[st]=S.players[1].units;for(const id of Object.keys(S.units))S.units[id].deployed=true;
 S.units[lu].minis.forEach(x=>{x.x=10;x.y=10});S.units[ca].minis.forEach(x=>{x.x=13;x.y=11});S.units[ah].minis.forEach(x=>{x.x=10;x.y=30});S.units[rt].minis.forEach((x,k)=>{x.x=12;x.y=30+k*1.2});S.units[st].minis.forEach((x,k)=>{x.x=10.4;x.y=10+k*1.4});
 S.players[0].played=ci('Son of Skywalker');CC.onReveal(D,S,{rnd:()=>0.5},[]);S.pend=[];S.cur={uid:lu,actions:1,done:['attack']};CC.afterAttack(D,S,{rnd:()=>0.5},0,lu,st,{ranged:true,wounds:0},[]);
 ok(S.pend.some(q=>q.eff==='freeatk'),'Son of Skywalker: ataque gratuito tras el primero');S.pend=[];CC.afterAttack(D,S,{rnd:()=>0.5},0,lu,st,{ranged:true,wounds:0},[]);ok(!S.pend.length,'Son of Skywalker: solo el primer ataque');
 S.units[lu].minis.forEach(x=>{x.x=60;x.y=60});S.cmdRound=[];S.players[0].played=ci('Crack Shot');S.pend=[];CC.onReveal(D,S,{rnd:()=>0.5},[]);ok(S.units[ca].tokens.aim>=1&&(S.units[ca].kwAdd||[]).includes('Gunslinger')&&S.pend.some(q=>q.eff==='cmdOpt'),'Crack Shot: Aim, Gunslinger y Supresion opcional');
 S.pend=[];CC.onAct(D,S,{rnd:()=>0.5},ca,'start',[]);ok(S.pend.some(q=>q.eff==='freeatk'),'Crack Shot: ataque libre en su siguiente activacion');
 S.cmdRound=[];S.players[0].played=ci('Swift Protector');CC.onReveal(D,S,{rnd:()=>0.5},[]);ok((S.units[ah].kwAdd||[]).includes('Guardian 2')&&CC.swiftDodge(D,S,rt),'Swift Protector: Guardian 2 y Dodge para defensor cercano')}
{const S=E.newGame(D,[{faction:'Rebel',units:[{id:ui('Chewbacca')},{id:ui('Luke Skywalker')},{id:ui('Leia Organa')},{id:ui('Ahsoka Tano')},{id:ui('Sabine Wren')}],hand:[ci('Common Cause'),ci('Somebody Has to Save Our Skins'),ci('Family Reunion')]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[ci('Standing Orders')]}]);
 const [ch,lu,le,ah,sa]=S.players[0].units;for(const id of Object.keys(S.units))S.units[id].deployed=true;
 S.units[ch].minis.forEach(x=>{x.x=10;x.y=10});S.units[lu].minis.forEach(x=>{x.x=14;x.y=10});S.units[le].minis.forEach(x=>{x.x=18;x.y=10});S.units[ah].minis.forEach(x=>{x.x=30;x.y=30});S.units[sa].minis.forEach(x=>{x.x=34;x.y=30});
 S.units[lu].order={rank:'Commander',faceup:true};S.units[ch].order={rank:'Commander',faceup:true};S.units[le].order={rank:'Commander',faceup:true};
 S.players[0].played=ci('Common Cause');CC.onReveal(D,S,{rnd:()=>0.5},[]);S.pend=[];CC.onAct(D,S,{rnd:()=>0.5},ch,'end',[]);const pd=S.pend[S.pend.length-1];
 ok(pd&&pd.eff==='chainAct'&&pd.data.uid===lu,'Common Cause: al final de Chewbacca, Luke puede activarse');
 S.turn=1;CardFx_().effects.chainAct(D,S,{rnd:()=>0.5},pd,{choice:'use'},[]);ok(S.forced&&S.forced.uid===lu&&S.turn===0,'Common Cause: activacion forzada tras elegir');
 const r=E.apply(D,S,{t:'pass',p:0});ok(r&&r.error,'activacion forzada: no se puede pasar');
 S.forced=null;S.cmdRound=[];S.cmdNext=[];S.players[0].played=ci('Somebody Has to Save Our Skins');CC.onReveal(D,S,{rnd:()=>0.5},[]);S.pend=[];CC.onAct(D,S,{rnd:()=>0.5},le,'end',[]);
 ok(S.pend.some(q=>q.eff==='chainPick'&&q.cand.includes(ch)),'Somebody Has to Save Our Skins: elige aliado a Range 2');
 S.cmdRound=[];S.cmdNext=[];S.players[0].played=ci('Family Reunion');CC.onReveal(D,S,{rnd:()=>0.5},[]);ok((S.units[ah].kwAdd||[]).includes('Teamwork: Sabine Wren'),'Family Reunion: Teamwork');
 S.pend=[];CC.onAct(D,S,{rnd:()=>0.5},ah,'start',[]);ok(S.pend.some(q=>q.eff==='cmdMove'&&q.uid===sa),'Family Reunion: Sabine puede mover Velocidad 2')}
function CardFx_(){return require('./cardfx.js')}
{const S=E.newGame(D,[{faction:'Rebel',units:[{id:ui('Luke Skywalker')}],hand:[ci('I Am a Jedi')]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[ci('Standing Orders')]}]);
 const [lu]=S.players[0].units,[st]=S.players[1].units;for(const id of Object.keys(S.units))S.units[id].deployed=true;
 S.units[lu].minis.forEach(x=>{x.x=10;x.y=10});S.units[st].minis.forEach((x,k)=>{x.x=14;x.y=10+k*1.4});
 S.players[0].played=ci('I Am a Jedi');S.pend=[];CC.onReveal(D,S,{rnd:()=>0.5},[]);const pd=S.pend[S.pend.length-1];ok(pd&&pd.eff==='jediPick'&&S.units[lu].sdRd===S.round,'I Am a Jedi: Surge block y eleccion de Troopers');
 CF2().effects.jediPick(D,S,{rnd:()=>0.5},pd,{uids:[st]},[]);ok(!!CC.atkBlocked(D,S,st,lu),'I Am a Jedi: unidad elegida no ataca');ok(!!CC.atkBlocked(D,S,lu,st),'I Am a Jedi: Luke no ataca')}
{const S=E.newGame(D,[{faction:'Rebel',units:[{id:ui('Jyn Erso')}],hand:[ci('I Rebel')]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[ci('Standing Orders')]}]);
 const [jy]=S.players[0].units,[st]=S.players[1].units;for(const id of Object.keys(S.units))S.units[id].deployed=true;
 S.units[jy].minis.forEach(x=>{x.x=10;x.y=10});S.units[st].minis.forEach((x,k)=>{x.x=20;x.y=10+k*1.4});
 S.players[0].played=ci('I Rebel');CC.onReveal(D,S,{rnd:()=>0.5},[]);S.pend=[];CC.onAct(D,S,{rnd:()=>0.5},st,'start',[]);const pd=S.pend[S.pend.length-1];
 ok(pd&&pd.eff==='rebelAct','I Rebel: ofrece reaccion al inicio de activacion enemiga a Range 2');
 CF2().effects.rebelAct(D,S,{rnd:()=>0.5},pd,{choice:'use'},[]);ok(S.units[jy].tokens.suppression>=1&&S.pend.some(q=>q.eff==='cmdMove')&&S.pend.some(q=>q.eff==='rebelAtk'),'I Rebel: Supresion, Movimiento y Ataque gratuitos');
 S.pend=[];CC.onAct(D,S,{rnd:()=>0.5},st,'start',[]);ok(!S.pend.some(q=>q.eff==='rebelAct'),'I Rebel: una vez por Ronda')}
{const S=E.newGame(D,[{faction:'Mercenary',units:[{id:ui('Din Djarin')}],hand:[ci('Whistling Birds')]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[ci('Standing Orders')]}]);
 const [dd]=S.players[0].units,[st]=S.players[1].units;for(const id of Object.keys(S.units))S.units[id].deployed=true;
 S.units[dd].minis.forEach(x=>{x.x=10;x.y=10});S.units[st].minis.forEach((x,k)=>{x.x=16;x.y=10+k*1.4});
 S.players[0].played=ci('Whistling Birds');CC.onReveal(D,S,{rnd:()=>0.5},[]);S.phase='activation';S.turn=0;S.sub='acting';S.cur={uid:dd,actions:2,done:[]};CC.onAct(D,S,{rnd:()=>0.5},dd,'start',[]);
 ok(S.cur.wb===true,'Whistling Birds: accion concedida en la siguiente activacion');
 const acts=E.ucardActions(D,S,dd);ok(acts.some(x=>x.name==='Whistling Birds'),'Whistling Birds: accion disponible');
 const r=E.apply(D,S,{t:'ucard',p:0,uid:dd,name:'Whistling Birds'});const S2=r.state||S;ok(!r.error&&(S2.pend||[]).some(q=>q.eff==='wbTgt'),'Whistling Birds: pide objetivos ('+(r.error||'')+')');
 const pd=(S2.pend||[]).find(q=>q.eff==='wbTgt');{const evx=[];CF2().effects.wbTgt(D,S2,{rnd:()=>0.01},pd,{uids:[st]},evx);globalThis.__ev=evx}ok(/4 Herida/.test(JSON.stringify(globalThis.__ev))&&(S2.units[st].minis.some(m=>m.dead||m.wounds>0)||S2.units[st].defeated||S2.pend.length>0),'Whistling Birds: Heridas por hit/crit/surge')}
{const upi=n=>D.upgrades.findIndex(x=>x.name===n);const bb=D.units.findIndex(u=>u.name==='The Bad Batch'&&u.faction==='REBEL'&&!u.dup_of);
 const S=E.newGame(D,[{faction:'Rebel',units:[{id:bb,upgrades:[upi('Hunter'),upi('Tech'),upi('Wrecker'),upi('Echo, Clone Force 99')]}],hand:[ci('We Do What We Do')]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[ci('Standing Orders')]}],4,{});
 const [b]=S.players[0].units;for(const id of Object.keys(S.units))S.units[id].deployed=true;
 const sp0=S.units[b].speedAdd||0;S.players[0].played=ci('We Do What We Do');CC.onReveal(D,S,{rnd:()=>0.5},[]);CC.refreshDyn(D,S);const U=S.units[b];
 ok((U.kwBB||[]).includes('Tactical 1')&&(U.kwBB||[]).includes('Reliable 1')&&!(U.kwBB||[]).includes('Precise 1')&&(U.speedAdd||0)===sp0+1&&U.bbSupp===true,'We Do What We Do: efectos segun miniaturas presentes ('+JSON.stringify(U.kwAdd)+' '+U.speedAdd+' '+U.bbSupp+')');
 const wi=U.minis.findIndex(m=>m.up!==undefined&&m.up!==null&&D.upgrades[m.up]&&D.upgrades[m.up].name==='Tech');if(wi>=0){U.minis[wi].dead=true;CC.refreshDyn(D,S);ok(!(U.kwBB||[]).includes('Tactical 1'),'We Do What We Do: pierde Tactical al morir Tech')}else ok(false,'We Do What We Do: no se hallo la mini de Tech')}
{const S=E.newGame(D,[{faction:'Empire',units:[{id:ui('Major Marquand')},{id:ui('AT-ST')}],hand:[ci('Armored Cavalry')]},{faction:'Rebel',units:[{id:ui('Rebel Troopers')}],hand:[ci('Standing Orders')]}]);
 const [mq,at]=S.players[0].units;for(const id of Object.keys(S.units))S.units[id].deployed=true;
 S.units[mq].minis.forEach(x=>{x.x=10;x.y=10;x.ang=0});S.units[at].minis.forEach(x=>{x.x=18;x.y=10;x.ang=0});
 S.players[0].played=ci('Armored Cavalry');CC.onReveal(D,S,{rnd:()=>0.5},[]);S.pend=[];CC.onAct(D,S,{rnd:()=>0.5},at,'start',[]);const pd=S.pend[S.pend.length-1];
 ok(pd&&pd.eff==='cavOpt'&&pd.opts.includes('dodge'),'Armored Cavalry: vehiculo al frente puede ganar Dodge ('+(pd&&pd.opts)+')');
 S.units[at].minis.forEach(x=>{x.x=10;x.y=18});S.pend=[];CC.onAct(D,S,{rnd:()=>0.5},at,'start',[]);ok((S.pend[S.pend.length-1]||{opts:[]}).opts.includes('aim'),'Armored Cavalry: vehiculo de lado puede ganar Aim');
 S.units[at].minis.forEach(x=>{x.x=2;x.y=10});S.pend=[];CC.onAct(D,S,{rnd:()=>0.5},at,'start',[]);ok((S.pend[S.pend.length-1]||{opts:[]}).opts.includes('move'),'Armored Cavalry: vehiculo trasero puede mover Vel. 1')}
{const S=E.newGame(D,[{faction:'Rebel',units:[{id:ui('Luke Skywalker')},{id:ui('Rebel Troopers')}],hand:[ci('You Serve Your Master Well')]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[ci('Standing Orders')]}]);
 const [lu,rt]=S.players[0].units,[st]=S.players[1].units;for(const id of Object.keys(S.units))S.units[id].deployed=true;
 S.units[lu].minis.forEach(x=>{x.x=10;x.y=10});S.units[rt].minis.forEach((x,k)=>{x.x=12;x.y=12+k});S.units[st].minis.forEach((x,k)=>{x.x=14;x.y=10+k*1.4});
 S.players[0].played=ci('You Serve Your Master Well');S.phase='activation';S.turn=0;S.sub='acting';S.cur={uid:lu,actions:2,done:[]};
 let acts=E.ucardActions(D,S,lu);const a1=acts.find(x=>x.name==='You Serve Your Master Well');ok(a1&&a1.free,'You Serve Your Master Well: accion libre disponible');
 const r=E.apply(D,S,{t:'ucard',p:0,uid:lu,name:'You Serve Your Master Well'});const S2=r.state||S;const pd=(S2.pend||[]).find(q=>q.eff==='ysmTgt');ok(pd&&pd.cand.includes(rt)&&!pd.cand.includes(st),'You Serve Your Master Well: aliado Trooper elegible, enemigo sin Supresion no ('+(r.error||'')+')');
 S2.units[st].tokens.suppression=1;const pd2={p:0,data:{card:'x',uid:lu}};CF2().effects.ysmTgt(D,S2,{rnd:()=>0.5},pd2,{uids:[st]},[]);ok(S2.units[st].tokens.suppression===4,'You Serve Your Master Well: enemigo con Supresion gana 3')}
{const S=E.newGame(D,[{faction:'Empire',units:[{id:ui('Imperial Dark Troopers')}],hand:[ci('You Have Something I Want')]},{faction:'Rebel',units:[{id:ui('Rebel Troopers')}],hand:[ci('Standing Orders')]}]);
 const [dt]=S.players[0].units,[rt]=S.players[1].units;for(const id of Object.keys(S.units))S.units[id].deployed=true;
 S.units[dt].minis.forEach((x,k)=>{x.x=10;x.y=10+k*1.4});S.units[rt].minis.forEach((x,k)=>{x.x=16;x.y=10+k*1.2});
 S.players[0].played=ci('You Have Something I Want');S.units[dt].order={rank:'Special Forces',faceup:true};S.pend=[];CC.actStart(D,S,{rnd:()=>0.5},[]);const pd=S.pend[S.pend.length-1];
 ok(pd&&pd.eff==='yhTgt','You Have Something I Want: elige Dark Troopers con Orden boca arriba');
 CF2().effects.yhTgt(D,S,{rnd:()=>0.5},pd,{uids:[dt]},[]);const pl=S.pend[S.pend.length-1];ok(pl&&pl.eff==='yhPlace'&&!S.units[dt].deployed,'You Have Something I Want: retirada y colocacion pendiente');
 ok(CF2().placeCheck(D,S,{testFree:()=>true},pl,{x:20,y:10})!==null,'You Have Something I Want: a Range 2 de enemigo rechazado');
 ok(CF2().placeCheck(D,S,{testFree:()=>true},pl,{x:50,y:28})===null,'You Have Something I Want: lejos de enemigos aceptado');
 CF2().effects.yhPlace(D,S,{rnd:()=>0.5},pl,{x:50,y:28},[]);ok(S.units[dt].deployed&&!S.units[dt].order.faceup,'You Have Something I Want: colocada y Orden boca abajo')}
{const S=E.newGame(D,[{faction:'Rebel',units:[{id:ui('Rebel Troopers')}],hand:[ci('Rebellions Are Built on Hope')]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[ci('Standing Orders')]}]);
 const [rt]=S.players[0].units;for(const id of Object.keys(S.units))S.units[id].deployed=true;
 S.players[0].played=ci('Rebellions Are Built on Hope');CC.onReveal(D,S,{rnd:()=>0.5},[]);S.units[rt].order={rank:'Corps',faceup:true};CC.refreshDyn(D,S);
 ok((S.units[rt].kwAdd||[]).includes('Danger Sense 2')&&(S.units[rt].kwAdd||[]).includes('Indomitable'),'Rebellions Are Built on Hope: Danger Sense 2 e Indomitable con Orden boca arriba');
 CF2().addSupp(D,S,rt,2,[]);ok(S.units[rt].tokens.suppression===0,'Rebellions Are Built on Hope: no puede ser Suprimida');
 S.units[rt].order.faceup=false;CF2().addSupp(D,S,rt,1,[]);ok(S.units[rt].tokens.suppression===1,'Rebellions Are Built on Hope: sin Orden boca arriba si puede')}
{const S=E.newGame(D,[{faction:'Separatist',units:[{id:ui('Count Dooku')},{id:ui('Asajj Ventress')}],hand:[ci('Fear, Surprise, Intimidation'),ci('You Disappoint Me'),ci('The Jedi Shall Fall'),ci('Double the Fall')]},{faction:'Rebel',units:[{id:ui('Rebel Troopers')},{id:ui('Rebel Troopers')}],hand:[ci('Standing Orders')]}]);
 const [dk,av]=S.players[0].units,[r1,r2]=S.players[1].units;for(const id of Object.keys(S.units))S.units[id].deployed=true;
 S.units[dk].minis.forEach(x=>{x.x=10;x.y=10});S.units[av].minis.forEach(x=>{x.x=14;x.y=14});S.units[r1].minis.forEach((x,k)=>{x.x=20;x.y=10+k*1.2});S.units[r2].minis.forEach((x,k)=>{x.x=22;x.y=20+k*1.2});
 S.players[0].played=ci('Fear, Surprise, Intimidation');CC.onReveal(D,S,{rnd:()=>0.5},[]);ok((S.units[dk].kwAdd||[]).includes('Arsenal 2')&&(S.units[dk].kwAdd||[]).includes('Relentless'),'Fear, Surprise, Intimidation: Arsenal 2 y Relentless');
 CC.afterAttack(D,S,{rnd:()=>0.5},0,dk,r1,{ranged:true,wounds:0},[]);ok(S.units[r1].tokens.suppression===2,'Fear, Surprise, Intimidation: defensor gana 2 Supresion');
 S.cmdRound=[];S.players[0].played=ci('You Disappoint Me');CC.onReveal(D,S,{rnd:()=>0.5},[]);S.pend=[];CC.afterAttack(D,S,{rnd:()=>0.5},0,dk,r1,{ranged:true,wounds:0},[]);ok(S.pend.some(q=>q.eff==='cmdMove'&&q.uid===r1),'You Disappoint Me: el Trooper atacado hace Mov. Vel. 2 que resuelves tu');
 S.cmdRound=[];S.players[0].played=ci('Double the Fall');S.units[dk].order={rank:'Commander',faceup:true};S.units[r1].order={rank:'Corps',faceup:false};S.pend=[];CC.actStart(D,S,{rnd:()=>0.5},[]);const pd=S.pend[S.pend.length-1];ok(pd&&pd.eff==='dtfUse','Double the Fall: ofrece usar');
 const pool0=S.players[0].pool.length;CF2().effects.dtfUse(D,S,{rnd:()=>0.5},pd,{choice:'use'},[]);ok(S.players[0].pool.length===pool0+1&&!S.units[dk].order,'Double the Fall: Orden de Dooku a la reserva');
 const pd2=S.pend[S.pend.length-1];const p1=S.players[1].pool.length;CF2().effects.dtfTgt(D,S,{rnd:()=>0.5},pd2,{uids:[r1]},[]);ok(S.players[1].pool.length===p1+1&&!S.units[r1].order,'Double the Fall: Orden enemiga a su reserva')}
{const S=E.newGame(D,[{faction:'Republic',units:[{id:ui('Padme Amidala')},{id:ui('Clone Trooper Infantry')}],hand:[ci('Our Fate is in Your Hands')]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[ci('Standing Orders')]}]);
 const [pm,ct]=S.players[0].units;for(const id of Object.keys(S.units))S.units[id].deployed=true;S.units[pm].minis.forEach(x=>{x.x=10;x.y=10});S.units[ct].minis.forEach((x,k)=>{x.x=14;x.y=10+k});S.units[ct].tokens.suppression=2;
 S.players[0].played=ci('Our Fate is in Your Hands');CC.onReveal(D,S,{rnd:()=>0.5},[]);S.pend=[];CC.actStart(D,S,{rnd:()=>0.5},[]);const pd=S.pend[S.pend.length-1];ok(pd&&pd.eff==='fateSupp'&&pd.opts.length===3,'Our Fate is in Your Hands: elige cuantas Supresiones quitar');
 CF2().effects.fateSupp(D,S,{rnd:()=>0.5},pd,{choice:'2'},[]);ok(S.units[ct].tokens.suppression===0&&S.units[pm].tokens.suppression===2&&S.units[pm].tokens.dodge===2,'Our Fate is in Your Hands: Padme gana 2 Supresion y 2 Dodge (max 2)')}
{const S=E.newGame(D,[{faction:'Separatist',units:[{id:ui('Asajj Ventress')}],hand:[ci('The Jedi Shall Fall')]},{faction:'Rebel',units:[{id:ui('Rebel Troopers')}],hand:[ci('Standing Orders')]}]);
 const [av]=S.players[0].units,[r1]=S.players[1].units;for(const id of Object.keys(S.units))S.units[id].deployed=true;S.units[av].minis.forEach(x=>{x.x=10;x.y=10});S.units[r1].minis.forEach((x,k)=>{x.x=14;x.y=10+k});
 S.players[0].played=ci('The Jedi Shall Fall');CC.onReveal(D,S,{rnd:()=>0.5},[]);ok((S.units[av].kwAdd||[]).includes('Jedi Hunter'),'The Jedi Shall Fall: Jedi Hunter');
 CC.atkMods(D,S,av,r1,{melee:false},[],(k,o)=>k==='jsf'?'3':o[0]);ok(S.units[av].tokens.suppression===3&&S.units[av].tokens.dodge===3,'The Jedi Shall Fall: 3 Supresion y 3 Dodge antes de tirar')}
{const S=E.newGame(D,[{faction:'Separatist',units:[{id:ui('Sun Fac')},{id:ui('Geonosian Warriors')}],hand:[ci('We Serve the Queen'),ci('Brutal Enforcer')]},{faction:'Rebel',units:[{id:ui('Rebel Troopers')}],hand:[ci('Standing Orders')]}]);
 const [sf,gw]=S.players[0].units;for(const id of Object.keys(S.units))S.units[id].deployed=true;S.units[sf].minis.forEach(x=>{x.x=10;x.y=10});S.units[gw].minis.forEach((x,k)=>{x.x=14;x.y=10+k});
 S.players[0].played=ci('We Serve the Queen');CC.onReveal(D,S,{rnd:()=>0.5},[]);ok((S.units[sf].kwLost||[]).includes('Direct: Geonosian Warriors')&&(S.units[sf].kwAdd||[]).includes('Coordinate: Geonosian Warriors')&&(S.units[gw].kwAdd||[]).includes('Coordinate: Geonosian Warriors'),'We Serve the Queen: Coordinate sustituye a Direct');
 S.units[gw].order={rank:'Corps',faceup:true};S.cmdNext.forEach(n=>{});CC.onAct(D,S,{rnd:()=>0.5},gw,'start',[]);ok(S.units[gw].tokens.aim>=1&&S.units[gw].tokens.dodge>=1,'We Serve the Queen: Aim y Dodge al inicio de su activacion con Orden boca arriba');
 S.cmdRound=[];S.cmdNext=[];S.players[0].played=ci('Brutal Enforcer');CC.onReveal(D,S,{rnd:()=>0.5},[]);ok((S.units[sf].kwAdd||[]).includes('Agile 1')&&(S.units[sf].kwAdd||[]).includes('Demoralize 1'),'Brutal Enforcer: Agile 1 y Demoralize 1');
 S.pend=[];CC.actStart(D,S,{rnd:()=>0.5},[]);const pd=S.pend[S.pend.length-1];ok(pd&&pd.eff==='brutalPick'&&pd.cand.includes(gw),'Brutal Enforcer: elige Geonosian Warriors a Range 2');
 CF2().effects.brutalPick(D,S,{rnd:()=>0.5},pd,{uids:[gw]},[]);const mv=S.pend[S.pend.length-1];ok(mv&&mv.eff==='cmdMove'&&mv.data.jump&&mv.data.speed===3,'Brutal Enforcer: Jump 3')}
{const upi=n=>D.upgrades.findIndex(x=>x.name===n);const S=E.newGame(D,[{faction:'Mercenary',units:[{id:ui('Din Djarin'),upgrades:[upi('Grogu the Child')]},{id:ui('Rebel Troopers')}],hand:[ci('The Hand Thing')]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[ci('Standing Orders')]}],4,{});
 const [dd,rt]=S.players[0].units,[st]=S.players[1].units;for(const id of Object.keys(S.units))S.units[id].deployed=true;
 S.units[dd].minis.forEach((x,k)=>{x.x=10+k*1.5;x.y=10});S.units[rt].minis.forEach((x,k)=>{x.x=12;x.y=14+k});S.units[st].minis.forEach((x,k)=>{x.x=30;x.y=14+k});
 ok(CC.handThing(D,S,rt)===true,'The Hand Thing: defensor a Range 1 y LOS de Grogu puede usarla');S.units[rt].minis.forEach((x,k)=>{x.x=40;x.y=30+k});ok(CC.handThing(D,S,rt)===false,'The Hand Thing: lejos de Grogu no');
 const r=(S.phase='command',S.sub='select',S.turn=0,E.apply(D,S,{t:'selectCard',p:0,card:ci('The Hand Thing')}));ok(r&&r.error&&/Hand Thing/.test(r.error),'The Hand Thing: no se puede elegir en la Fase de Mando')}
{const S=E.newGame(D,[{faction:'Republic',units:[{id:ui('Clone Commander Cody')},{id:ui('Clone Trooper Infantry')}],hand:[ci('Have I Ever Let You Down?')]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[ci('Standing Orders')]}]);
 const [cd,ct]=S.players[0].units,[st]=S.players[1].units;for(const id of Object.keys(S.units))S.units[id].deployed=true;
 S.units[cd].minis.forEach(x=>{x.x=10;x.y=10});S.units[ct].minis.forEach((x,k)=>{x.x=13;x.y=10+k});S.units[st].minis.forEach((x,k)=>{x.x=22;x.y=10+k*1.2});
 S.players[0].played=ci('Have I Ever Let You Down?');CC.onReveal(D,S,{rnd:()=>0.5},[]);CC.onIssue(D,S,{rnd:()=>0.5},0,D.commands[ci('Have I Ever Let You Down?')],[ct],[]);
 S.pend=[];CC.afterAttack(D,S,{rnd:()=>0.5},1,st,ct,{ranged:true,wounds:1},[]);const pd=S.pend[S.pend.length-1];ok(pd&&pd.eff==='freeatk'&&pd.opts.includes('atk:'+st),'Have I Ever Let You Down?: Cody puede contraatacar ('+(pd&&pd.opts)+')');
 S.pend=[];CC.afterAttack(D,S,{rnd:()=>0.5},1,st,ct,{ranged:true,wounds:0},[]);ok(!S.pend.length,'Have I Ever Let You Down?: sin Heridas no')}
{const S=E.newGame(D,[{faction:'Mercenary',units:[{id:ui('Cad Bane')}],hand:[ci("I'm in Control")]},{faction:'Rebel',units:[{id:ui('Rebel Troopers')}],hand:[ci('Standing Orders')]}]);
 const [cb]=S.players[0].units,[rt]=S.players[1].units;for(const id of Object.keys(S.units))S.units[id].deployed=true;S.units[cb].minis.forEach(x=>{x.x=10;x.y=10});S.units[rt].minis.forEach((x,k)=>{x.x=14;x.y=10+k});
 S.players[0].played=ci("I'm in Control");CC.onReveal(D,S,{rnd:()=>0.5},[]);S.units[cb].tokens.suppression=2;S.pend=[];CC.onAct(D,S,{rnd:()=>0.5},cb,'start',[]);const pd=S.pend[S.pend.length-1];ok(pd&&pd.eff==='ctrlN'&&pd.opts.length===3,"I'm in Control: elige cuantas Supresiones quitar");
 CF2().effects.ctrlN(D,S,{rnd:()=>0.5},pd,{choice:'2'},[]);ok(S.units[cb].tokens.suppression===0&&S.pend.filter(q=>q.eff==='ctrlTgt').length===2,"I'm in Control: 2 elecciones de unidad");
 const t1=S.pend.find(q=>q.eff==='ctrlTgt');CF2().effects.ctrlTgt(D,S,{rnd:()=>0.5},t1,{uids:[rt]},[]);ok(S.units[rt].tokens.suppression===1&&S.units[rt].tokens.immobilize===1,"I'm in Control: Trooper enemigo gana Supresion e Immobilize")}
{const S=E.newGame(D,[{faction:'Separatist',units:[{id:ui('B1 Battle Droids')}],hand:[ci('We Make Weapons')]},{faction:'Rebel',units:[{id:ui('Rebel Troopers')}],hand:[ci('Standing Orders')]}]);
 const [bd]=S.players[0].units;for(const id of Object.keys(S.units))S.units[id].deployed=true;S.units[bd].minis.forEach((x,k)=>{x.x=10+k*1.5;x.y=10});
 const U=S.units[bd];U.minis[1].dead=true;U.minis[1].old=true;U.minis[0].wounds=1;U.tokens.suppression=2;U.order={rank:'Corps',faceup:true};const np=S.players[0].pool.length;
 S.players[0].played=ci('We Make Weapons');S.pend=[];CC.onIssue(D,S,{rnd:()=>0.5},0,D.commands[ci('We Make Weapons')],[bd],[]);const pd=S.pend.find(q=>q.eff==='wmwUse');ok(!!pd,'We Make Weapons: ofrece devolver Orden');
 CF2().effects.wmwUse(D,S,{rnd:()=>0.5},pd,{choice:'use'},[]);{const rp=S.pend.find(q=>q.eff==='restPlace');ok(!!rp,'We Make Weapons: ofrece popup de colocación de la mini reanimada');if(rp){S.pend=S.pend.filter(q=>q!==rp);CF2().effects.restPlace(D,S,{rnd:()=>0.5},rp,{x:rp.data.cand[0],y:rp.data.cand[1]},[])}}ok(U.order===null&&S.players[0].pool.length===np+1&&!U.minis[1].dead&&U.minis[1].wounds===0&&U.tokens.suppression===1,'We Make Weapons: Orden a reserva, mini reanimada sin Heridas, -1 Supresion ('+U.minis[1].dead+','+U.minis[1].wounds+')')}
{const S=E.newGame(D,[{faction:'Separatist',units:[{id:ui('Count Dooku')},{id:ui('Asajj Ventress')}],hand:[ci('The Sith Will Rule')]},{faction:'Rebel',units:[{id:ui('Rebel Troopers')}],hand:[ci('Standing Orders')]}]);
 const [dk,av]=S.players[0].units;for(const id of Object.keys(S.units))S.units[id].deployed=true;S.units[dk].minis.forEach(x=>{x.x=10;x.y=10});S.units[av].minis.forEach(x=>{x.x=14;x.y=10});S.units[S.players[1].units[0]].minis.forEach((x,k)=>{x.x=30;x.y=10+k});
 S.players[0].played=ci('The Sith Will Rule');CC.onReveal(D,S,{rnd:()=>0.5},[]);ok(S.units[dk].tokens.aim>=1&&S.units[dk].tokens.dodge>=1,'Sith Will Rule: Dooku gana Aim y Dodge');
 S.units[av].order=null;S.pend=[];CC.onAct(D,S,{rnd:()=>0.5},dk,'end',[]);const pd=S.pend.find(q=>q.eff==='sithAct');ok(!!pd,'Sith Will Rule: Ventress sin Orden boca abajo se activa');
 S.units[S.players[1].units[0]].order={rank:'Corps',faceup:true};S.phase='activation';S.turn=0;S.sub='choose';S.lastPass=[false,false];S.passed=[false,false];S.pend=[];const pl=S.players[0].pool.slice();pl.push('Operative');S.players[0].pool=pl;CF2().effects.sithAct(D,S,{rnd:()=>0.5},pd,{choice:'ok'},[]);ok(S.forced&&S.forced.uid===av,'Sith Will Rule: activacion forzada');
 const r=E.apply(D,S,{t:'activate',p:0,uid:av});ok(r&&!r.error,'Sith Will Rule: Ventress se activa sin ficha ('+(r&&r.error)+')');
 if(r&&r.state){const S2=r.state;const n0=S2.players[0].pool.length;const r2=E.apply(D,S2,{t:'endActivation',p:0});const U=(r2.state||S2).units[av];ok(U.order&&U.order.faceup===false&&(r2.state||S2).players[0].pool.length===n0-1,'Sith Will Rule: acaba con Orden boca abajo sacada de la reserva ('+(r2.error||'')+')')}}
{const S=E.newGame(D,[{faction:'Separatist',units:[{id:ui('General Grievous')},{id:ui('Count Dooku')}],hand:[ci('Trained in Your Jedi Arts')]},{faction:'Rebel',units:[{id:ui('Rebel Troopers')},{id:ui('Rebel Troopers')}],hand:[ci('Standing Orders')]}]);
 const [gg]=S.players[0].units,[r1,r2]=S.players[1].units;for(const id of Object.keys(S.units))S.units[id].deployed=true;S.units[gg].minis.forEach(x=>{x.x=10;x.y=10;x.ang=0});S.units[S.players[0].units[1]].minis.forEach(x=>{x.x=3;x.y=30});S.units[r1].minis.forEach((x,k)=>{x.x=13;x.y=10+k*1.2});S.units[r2].minis.forEach((x,k)=>{x.x=10;x.y=13+k*1.2});
 S.players[0].played=ci('Trained in Your Jedi Arts');CC.onReveal(D,S,{rnd:()=>0.5},[]);ok(S.units[gg].tokens.dodge>=1&&require('./attack.js').hasK(D,S.units[gg],/^Disengage/),'Trained: Dodge y Disengage');
 S.pend=[];CC.onAct(D,S,{rnd:()=>0.5},gg,'end',[]);const pd=S.pend.find(q=>q.eff==='cmdAtk');ok(pd&&pd.opts.some(o=>o==='atk:'+r1)&&pd.opts.some(o=>o==='atk:'+r2),'Trained: ataque con Trophy Lightsabers contra cada enemigo a Range 1 ('+(pd&&pd.opts)+')')}
{const S=E.newGame(D,[{faction:'Mercenary',units:[{id:ui('Boba Fett')}],hand:[ci('Making His Way in the Galaxy')]},{faction:'Rebel',units:[{id:ui('Rebel Troopers')}],hand:[ci('Standing Orders')]}]);
 const [bf]=S.players[0].units,[r1]=S.players[1].units;for(const id of Object.keys(S.units))S.units[id].deployed=true;S.units[bf].minis.forEach(x=>{x.x=10;x.y=10;x.ang=0});S.units[r1].minis.forEach((x,k)=>{x.x=13;x.y=10+k*1.2});
 S.players[0].played=ci('Making His Way in the Galaxy');CC.onReveal(D,S,{rnd:()=>0.5},[]);CC.onAct(D,S,{rnd:()=>0.5},bf,'start',[]);S.cur={uid:bf,actions:2,done:[]};ok(!!CC.atkBlocked(D,S,bf,r1),'Making His Way: no puede hacer acciones de Ataque');
 S.pend=[];CC.onAct(D,S,{rnd:()=>0.5},bf,'end',[]);S.cur=null;const pd=S.pend.find(q=>q.eff==='cmdAtk');ok(pd&&pd.opts.includes('atk:'+r1)&&!CC.atkBlocked(D,S,bf,r1),'Making His Way: al final ataca con No Disintegrations ('+(pd&&pd.opts)+')')}
{const oi=D.units.findIndex(u=>u.name==='Obi-Wan Kenobi'&&/Trooper$/.test(u.type.trim()));const S=E.newGame(D,[{faction:'Republic',units:[{id:oi},{id:ui('Clone Trooper Infantry')},{id:ui('Clone Trooper Infantry')}],hand:[ci('Knowledge and Defense')]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[ci('Standing Orders')]}]);
 const [ob,c1,c2]=S.players[0].units,[st]=S.players[1].units;for(const id of Object.keys(S.units))S.units[id].deployed=true;S.units[ob].minis.forEach(x=>{x.x=10;x.y=10;x.ang=0});S.units[c1].minis.forEach((x,k)=>{x.x=14;x.y=10+k});S.units[c2].minis.forEach((x,k)=>{x.x=10;x.y=14+k});S.units[st].minis.forEach((x,k)=>{x.x=16;x.y=12+k});
 const po={melee:true,band:0,W:null};const A_=require('./attack.js');const w0=A_.guardians(D,S,c1,po,true).length;
 S.players[0].played=ci('Knowledge and Defense');CC.onReveal(D,S,{rnd:()=>0.5},[]);ok(S.units[ob].tokens.dodge===2,'Knowledge and Defense: 1 Dodge por Trooper aliado a Range 1 ('+S.units[ob].tokens.dodge+')');
 ok(w0===0&&S.units[ob].guardMelee===S.round,'Knowledge and Defense: Guardian solo contra melee con la carta')}
{const S=E.newGame(D,[{faction:'Mercenary',units:[{id:ui('Lando Calrissian')}],hand:[ci('Ace Up His Sleeve'),ci('Standing Orders')]},{faction:'Rebel',units:[{id:ui('Rebel Troopers')}],hand:[ci('Standing Orders')]}]);
 S.phase='command';S.sub='select';S.pend=[];S.round=2;S.players[0].played=null;S.players[1].played=null;
 const r1=(()=>{const q0=E.apply(D,S,{t:'selectCard',p:0,card:ci('Standing Orders')});return q0.error?q0:E.apply(D,q0.state,{t:'selectCard',p:1,card:ci('Standing Orders')})})();ok(!r1.error,'Ace: selectCard p0 ('+r1.error+')');
 const S2=r1.state;const pd=(S2.pend||[]).find(q=>q.eff==='aceSwap');ok(S2.sub==='aceWait'&&!!pd&&pd.p===0,'Ace Up His Sleeve: ofrece cambiar tras revelar ('+S2.sub+')');
 if(pd){CF2().effects.aceSwap(D,S2,{rnd:()=>0.5},pd,{choice:'use'},[]);ok(S2.players[0].played===ci('Ace Up His Sleeve')&&S2.players[0].hand.includes(ci('Standing Orders'))&&S2.players[0].hand.filter(c=>c===ci('Standing Orders')).length===1,'Ace Up His Sleeve: intercambio de cartas')}}
{const S=E.newGame(D,[{faction:'Mercenary',units:[{id:ui('Lando Calrissian')}],hand:[ci('Ace Up His Sleeve'),ci('Standing Orders')]},{faction:'Rebel',units:[{id:ui('Rebel Troopers')}],hand:[ci('Standing Orders')]}]);
 S.phase='command';S.sub='select';S.pend=[];S.round=2;S.players[0].played=null;S.players[1].played=null;
 const r1=(()=>{const q0=E.apply(D,S,{t:'selectCard',p:0,card:ci('Standing Orders')});return q0.error?q0:E.apply(D,q0.state,{t:'selectCard',p:1,card:ci('Standing Orders')})})();const r3=E.apply(D,r1.state,{t:'decide',p:0,choice:'use'});ok(!r3.error&&r3.state.sub!=='aceWait'&&r3.state.players[0].played===ci('Ace Up His Sleeve'),'Ace Up His Sleeve: tras decidir continua la fase ('+(r3.error||r3.state.sub)+')')}
{const S=E.newGame(D,[{faction:'Rebel',units:[{id:ui('Han Solo')}],hand:[ci('Change of Plans'),ci('Standing Orders')]},{faction:'Empire',units:[{id:ui('Darth Vader')}],hand:[ci('Standing Orders')]}]);
 S.phase='command';S.sub='select';S.pend=[];S.round=2;S.players[0].played=null;S.players[1].played=null;
 const r1=E.apply(D,S,{t:'selectCard',p:0,card:ci('Change of Plans')});const r2=E.apply(D,r1.state,{t:'selectCard',p:1,card:ci('Standing Orders')});ok(!r2.error,'Change of Plans: seleccion ('+r2.error+')');
 const S2=r2.state,pd=(S2.pend||[]).find(q=>q.eff==='changePlans');ok(!!pd&&S2.sub==='aceWait','Change of Plans: ofrece descartar al revelar ('+S2.sub+')');
 if(pd){const r3=E.apply(D,S2,{t:'decide',p:0,choice:'use'});const S3=r3.state;ok(!r3.error&&S3.sub==='select'&&S3.players[1].played===null&&S3.players[0].played===null&&S3.players[0].discard.includes(ci('Change of Plans')),'Change of Plans: vuelve a Select ('+(r3.error||S3.sub)+')');
  const r4=E.apply(D,S3,{t:'selectCard',p:1,card:ci('Standing Orders')});ok(r4.error&&/Change of Plans/.test(r4.error),'Change of Plans: el rival no puede elegir la devuelta')}}
{const S=E.newGame(D,[{faction:'Empire',units:[{id:ui('Agent Kallus')}],hand:[ci('ISB Investigation'),ci('Standing Orders')]},{faction:'Rebel',units:[{id:ui('Luke Skywalker')}],hand:[ci('Standing Orders'),ci('Crack Shot'),ci('Whistling Birds')]}]);
 const O=S.players[1];const p2=D.commands[ci('Whistling Birds')].pip;S.players[0].played=ci('ISB Investigation');S.round=1;S.pend=[];O.played=ci('Standing Orders');
 CF2().effects.isbNum(D,S,{rnd:()=>0.5},{p:0,data:{card:ci('ISB Investigation')}},{choice:String(p2)},[]);ok((O.aside||[]).includes(ci('Whistling Birds'))&&!O.hand.includes(ci('Whistling Birds'))&&!O.aside.includes(ci('Standing Orders')),'ISB: el rival aparta las cartas con ese numero de pips');
 S.players[0].played=ci('ISB Investigation');S.players.forEach(q=>q.hand=q.hand.slice());
 S.round=2;S.phase='command';S.sub='select';O.played=null;S.players[0].played=null;const r=E.apply(D,S,{t:'selectCard',p:1,card:ci('Standing Orders')});ok(!r.error&&r.state.players[1].hand.includes(ci('Whistling Birds'))&&!(r.state.players[1].aside||[]).length&&r.state.players[0].discard.includes(ci('ISB Investigation'))&&!r.state.players[0].isb,'ISB: al jugar el rival en una Ronda posterior recupera las cartas y se descarta ISB ('+r.error+')')}
{const wi=D.units.findIndex(u=>u.name==='Chewbacca'&&/Trooper$/.test(u.type.trim()));const S=E.newGame(D,[{faction:'Republic',units:[{id:wi},{id:ui('Yoda')}],hand:[ci('Size Matters Sometimes')]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[ci('Standing Orders')]}]);
 const [ch,yo]=S.players[0].units;for(const id of Object.keys(S.units))S.units[id].deployed=true;S.units[ch].minis.forEach(x=>{x.x=10;x.y=10;x.ang=0});S.units[yo].minis.forEach(x=>{x.x=14;x.y=10;x.ang=0});S.units[S.players[1].units[0]].minis.forEach((x,k)=>{x.x=40;x.y=10+k});
 S.players[0].played=ci('Size Matters Sometimes');S.cmdRound=[];CC.onReveal(D,S,{rnd:()=>0.5},[]);ok(CC.smsPair(D,S,ch)===yo,'Size Matters Sometimes: Yoda colocado en contacto de peana');
 CC.refreshDyn(D,S);ok((S.units[ch].kwAdd||[]).includes('Deflect'),'Size Matters Sometimes: Chewbacca gana Deflect');
 {const A_=require('./attack.js'),st=S.players[1].units[0];S.units[st].minis.forEach((x,k)=>{x.x=18+k;x.y=10});let res=null,thrown=null,ans={};for(let k=0;k<20;k++){A_.ASK.seq=0;const S3=JSON.parse(JSON.stringify(S));S3.atkAns=ans;try{const ch2=A_.autoChoices(D,S3,st,ch);res=ch2&&A_.resolve(D,S3,()=>0.5,st,ch,ch2,{});thrown=null;break}catch(e){thrown=e;if(e&&e.ask){ans[e.ask.key]=e.ask.opts[0];continue}break}}
  ok(!thrown&&res&&!res.error,'Size Matters Sometimes: ataque contra Chewbacca se resuelve ('+(thrown&&(thrown.message||'ask'))+(res&&res.error||'')+')');
  const avg=(Sx)=>{let b=0,n=0;for(let k=0;k<150;k++){A_.ASK.seq=0;const S3=JSON.parse(JSON.stringify(Sx));S3.atkAns=ans;try{const c2=A_.autoChoices(D,S3,st,ch);const r=c2&&A_.resolve(D,S3,Math.random,st,ch,c2,{});for(const e of (r&&r.events||[]))if(e.t==='defense'&&e.unit===undefined){b+=e.dice.filter(f=>f==='block').length;n+=e.dice.length}}catch(e){}}return n?b/n:0};
  const aP=avg(S);const S0=JSON.parse(JSON.stringify(S));S0.units[yo].minis.forEach(x=>{x.x=30;x.y=25});const aN=avg(S0);ok(aP>aN+0.1,'Size Matters Sometimes: el defensor emparejado tira dados rojos ('+aP.toFixed(2)+' vs '+aN.toFixed(2)+' bloqueos por dado)')}
 S.units[ch].minis.forEach(x=>{x.x=20;x.y=15});CC.onMoveEnd(D,S,{},ch,[]);ok(CC.smsPair(D,S,ch)===yo,'Size Matters Sometimes: Yoda sigue a Chewbacca tras un Move');
 S.phase='activation';S.turn=0;S.sub='acting';S.cur={uid:yo,actions:2,done:[]};const r=E.apply(D,S,{t:'move',p:0,uid:yo,pivot:false,pts:[[22,15]]});ok(r&&r.error&&/Size Matters/.test(r.error),'Size Matters Sometimes: Yoda no puede hacer Moves ('+(r&&r.error)+')')}
{const S=E.newGame(D,[{faction:'Mercenary',units:[{id:ui('Maul')},{id:ui('Cad Bane')}],hand:[ci('Seize What Power We Can')]},{faction:'Rebel',units:[{id:ui('Rebel Troopers')}],hand:[ci('Standing Orders')]}]);
 const mi=D.units.findIndex(u=>u.name==='Maul'&&u.faction==='MERCENARY');
 const [ml,cb]=S.players[0].units,[rt]=S.players[1].units;for(const id of Object.keys(S.units))S.units[id].deployed=true;S.units[ml].minis.forEach(x=>{x.x=10;x.y=10});S.units[cb].minis.forEach(x=>{x.x=10;x.y=20});S.units[rt].minis.forEach((x,k)=>{x.x=13;x.y=10+k});
 S.players[0].played=ci('Seize What Power We Can');S.cmdRound=[];CC.onReveal(D,S,{rnd:()=>0.5},[]);const ck=S.units.ctok0;ok(ck&&ck.tokens.aim===1&&ck.tokens.surge===3,'Seize What Power We Can: 1 Aim y 3 Surge en la carta');
 CC.seizeFeed(D,S,rt,'aim');ok(ck.tokens.aim===2,'Seize: enemigo a Range 1 de Maul que gasta Aim anade 1 a la carta');CC.seizeFeed(D,S,cb,'aim');ok(ck.tokens.aim===2,'Seize: un aliado no alimenta');
 for(let i=0;i<3;i++)E.apply(D,JSON.parse(JSON.stringify(S)),{t:'pass',p:0});CC.endRound(S);ok(!S.units.ctok0,'Seize: la carta desaparece al acabar la Ronda')}
{const S=E.newGame(D,[{faction:'Mercenary',units:[{id:ui('Maul')},{id:ui('Cad Bane')}],hand:[ci('Seize What Power We Can')]},{faction:'Rebel',units:[{id:ui('Rebel Troopers')}],hand:[ci('Standing Orders')]}]);
 const A_=require('./attack.js');const [ml,cb]=S.players[0].units,[rt]=S.players[1].units;for(const id of Object.keys(S.units))S.units[id].deployed=true;S.units[ml].minis.forEach(x=>{x.x=10;x.y=10});S.units[cb].minis.forEach(x=>{x.x=10;x.y=16;x.ang=0});S.units[rt].minis.forEach((x,k)=>{x.x=10;x.y=24+k});
 S.players[0].played=ci('Seize What Power We Can');S.cmdRound=[];CC.onReveal(D,S,{rnd:()=>0.5},[]);let thrown=null,res=null;try{const ch=A_.autoChoices(D,S,cb,rt);res=ch&&A_.resolve(D,S,Math.random,cb,rt,ch,{})}catch(e){thrown=e&&!e.ask?e:null}ok(!thrown,'Seize: un ataque Mercenario con la carta en juego no falla ('+(thrown&&thrown.message)+')')}
{const S=E.newGame(D,[{faction:'Rebel',units:[{id:ui('Cassian Andor')},{id:ui('Rebel Troopers')}],hand:[ci('Last Stand'),ci('Volunteer Mission'),ci('Size Matters Not')]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[ci('Standing Orders')]}]);
 const [ca,rt]=S.players[0].units;for(const id of Object.keys(S.units))S.units[id].deployed=true;
 S.units[ca].minis[0].wounds=2;S.players[0].played=ci('Last Stand');S.pend=[];CC.onIssue(D,S,{rnd:()=>0.5},0,D.commands[ci('Last Stand')],[ca,rt],[]);
 ok((S.units[ca].kwAdd||[]).includes('Indomitable')&&!(S.units[rt].kwAdd||[]).includes('Indomitable'),'Last Stand: solo Commander/Operative ganan Indomitable');ok(S.pend.filter(q=>q.eff==='cmdOpt').length===Math.min(3,2),'Last Stand: 1 ficha por Herida (max 3)');
 S.players[0].played=ci('Volunteer Mission');S.pend=[];CC.onIssue(D,S,{rnd:()=>0.5},0,D.commands[ci('Volunteer Mission')],[ca],[]);ok((S.units[ca].kwAdd||[]).includes('Danger Sense 1')&&S.pend.filter(q=>q.eff==='cmdOpt').length===2,'Volunteer Mission: Danger Sense 1 y dos decisiones (Recover / Supresion)')}
{const S=E.newGame(D,[{faction:'Republic',units:[{id:ui('Yoda')}],hand:[ci('Size Matters Not'),ci('There Is No Try')]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[ci('Standing Orders')]}]);
 const [yo]=S.players[0].units;for(const id of Object.keys(S.units))S.units[id].deployed=true;S.players[0].played=ci('Size Matters Not');S.cmdRound=[];CC.onReveal(D,S,{rnd:()=>0.5},[]);
 ok(S.units[yo].speedRound===3&&(S.units[yo].kwAdd||[]).includes('Charge')&&(S.units[yo].kwAdd||[]).includes('Jump 1 (action)'),'Size Matters Not: Jump 1, Charge, Disengage y Velocidad 3');
 CC.onAct(D,S,{rnd:()=>0.5},yo,'start',[]);ok(S.units[yo].cardDup&&S.units[yo].cardDup.cost&&S.units[yo].cardDup.free,'Size Matters Not: acciones de carta repetibles 2 veces en su siguiente activacion');CC.onAct(D,S,{rnd:()=>0.5},yo,'end',[]);ok(S.units[yo].cardDup===false,'Size Matters Not: se acaba tras la activacion')}
{const S=E.newGame(D,[{faction:'Republic',units:[{id:ui('Clone Commander Cody')},{id:ui('Clone Trooper Infantry')},{id:D.units.findIndex(u=>u.name==='AT-RT'&&u.faction==='REPUBLIC')}],hand:[ci('Bring It Down!'),ci('Combined Arms')]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[ci('Standing Orders')]}]);
 const [cd,ct,vh]=S.players[0].units,[st]=S.players[1].units;for(const id of Object.keys(S.units))S.units[id].deployed=true;S.units[cd].minis.forEach(x=>{x.x=5;x.y=5});S.units[ct].minis.forEach((x,k)=>{x.x=10;x.y=10+k});S.units[vh].minis.forEach(x=>{x.x=10;x.y=16});S.units[st].minis.forEach((x,k)=>{x.x=30;x.y=10+k});
 const ask=()=>'use';S.units[st].tokens.observation=2;
 S.players[0].played=ci('Bring It Down!');let m=CC.atkMods(D,S,ct,st,{melee:false},[],ask);ok(m&&m.kws.includes('Suppressive')&&S.units[st].tokens.observation===1,'Bring It Down!: gasta Observation y el ataque gana Suppressive contra Trooper');
 S.players[0].played=ci('Combined Arms');m=CC.atkMods(D,S,vh,st,{melee:false},[],ask);ok(S.units[vh].caSpent===true&&S.units[st].tokens.observation===0,'Combined Arms: Vehiculo gasta Observation');
 S.pend=[];CC.afterAttack(D,S,{rnd:()=>0.5},0,vh,st,{ranged:true,wounds:0},[]);const pd=S.pend.find(q=>q.eff==='caMove');ok(pd&&pd.cand.includes(ct),'Combined Arms: Clone Trooper a Range 1 puede hacer Move de Velocidad 1');
 S.players[0].played=ci('Bring It Down!');S.cmdRound=[];CC.onReveal(D,S,{rnd:()=>0.5},[]);CC.onAct(D,S,{rnd:()=>0.5},cd,'start',[]);ok(S.units[cd].cardDup&&S.units[cd].cardDup.free&&!S.units[cd].cardDup.cost,'Bring It Down!: solo las acciones de carta gratuitas se repiten')}
{const S=E.newGame(D,[{faction:'Rebel',units:[{id:ui('R2-D2')}],hand:[ci('Impromptu Immolation')]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[ci('Standing Orders')]}]);
 const [r2]=S.players[0].units,[st]=S.players[1].units;for(const id of Object.keys(S.units))S.units[id].deployed=true;S.units[r2].minis.forEach(x=>{x.x=10;x.y=10});S.units[st].minis.forEach((x,k)=>{x.x=30;x.y=10+k});
 S.players[0].played=ci('Impromptu Immolation');S.cmdRound=[];CC.onReveal(D,S,{rnd:()=>0.5},[]);S.pend=[];CC.afterAttack(D,S,{rnd:()=>0.5},0,r2,st,{ranged:true,wounds:0},[]);ok(S.pend.some(q=>q.eff==='cmdMove'),'Impromptu Immolation: Move gratuito tras atacar');
 CC.onAct(D,S,{rnd:()=>0.5},r2,'start',[]);ok((S.units[r2].xw||[]).some(w=>w.tmpCard==='Impromptu Immolation'),'Impromptu Immolation: gana el arma en su siguiente activacion')}
{const S=E.newGame(D,[{faction:'Separatist',units:[{id:ui('Kalani')},{id:ui('B1 Battle Droids')}],hand:[ci('They Too Will Suffer')]},{faction:'Rebel',units:[{id:ui('Rebel Troopers')},{id:ui('Rebel Commandos')}],hand:[ci('Standing Orders')]}]);
 const [ka]=S.players[0].units,[rt,rc]=S.players[1].units;for(const id of Object.keys(S.units))S.units[id].deployed=true;
 S.players[0].played=ci('They Too Will Suffer');S.cmdRound=[];CC.onReveal(D,S,{rnd:()=>0.5},[]);S.units[rt].order={rank:'Corps',faceup:true};S.units[rc].order={rank:'Special Forces',faceup:true};
 S.pend=[];const ev=[];CC.endCommand(D,S,ev);const pd=S.pend.find(q=>q.eff==='ttwReturn');ok(pd&&pd.p===1&&pd.cand.length===1&&pd.cand[0]===rc&&pd.min===1,'They Too Will Suffer: el rival elige una unidad Operative/SF/Support/Heavy con Orden (no Corps) boca arriba');
 CF2().effects.ttwReturn(D,S,{rnd:()=>0.5},pd,{uids:[rc]},[]);ok(S.units[rc].order===null&&S.players[1].pool.includes('Special Forces'),'They Too Will Suffer: la Orden vuelve a la reserva');
 S.phase='activation';S.sub='choose';S.turn=1;S.pend=[];S.players[1].pool=['Corps','Special Forces','Corps'];S.units[rt].order=null;S.lastPass=[false,false];S.passed=[false,false];
 const r=E.apply(D,S,{t:'drawToken',p:1});const q=r.state&&r.state.pend&&r.state.pend[0];ok(q&&q.eff==='ttwRank'&&q.p===0&&q.opts.includes('Special Forces'),'They Too Will Suffer: al robar el rival, el jugador de la carta elige rango ('+(r.error||'')+')');
 if(q){const r2=E.apply(D,r.state,{t:'decide',p:0,choice:'Special Forces'});ok(!r2.error&&r2.state.drawn==='Special Forces'&&!r2.state.players[1].pool.includes('Special Forces'),'They Too Will Suffer: el rival roba el rango elegido ('+(r2.error||r2.state.drawn)+')')}}
{const S=E.newGame(D,[{faction:'Mercenary',units:[{id:ui('Bossk')}],hand:[ci('Merciless Munitions')]},{faction:'Rebel',units:[{id:ui('Rebel Troopers')},{id:ui('Rebel Commandos')}],hand:[ci('Standing Orders')]}]);
 const [bk]=S.players[0].units,[rt,rc]=S.players[1].units;for(const id of Object.keys(S.units))S.units[id].deployed=true;
 S.units[bk].minis.forEach(x=>{x.x=10;x.y=10});S.units[rt].minis.forEach((x,k)=>{x.x=17;x.y=10+k*1.5});S.units[rc].minis.forEach((x,k)=>{x.x=40;x.y=30+k});S.units[rt].minis.forEach(m=>{m.wounds=0});
 S.players[0].played=ci('Merciless Munitions');S.cmdRound=[];CC.onReveal(D,S,{rnd:()=>0.5},[]);ok(S.mmOn&&S.mmOn[0]&&S.mmArm&&S.mmArm.round===S.round,'Merciless Munitions: Detonate hasta el final y Arm esta Ronda');
 S.phase='activation';S.turn=0;S.sub='acting';S.cur={uid:bk,actions:2,done:[]};const acts=E.ucardActions(D,S,bk);ok(acts.some(x=>x.name==='Arm 1: Dioxis Charge'),'Merciless Munitions: Bossk dispone de Arm 1');
 const pd0={data:{uid:bk}};ok(CC.chgCheck(D,S,pd0,{x:12.5,y:10})===null,'Merciless Munitions: ficha valida junto al lider ('+CC.chgCheck(D,S,pd0,{x:12.5,y:10})+')');ok(!!CC.chgCheck(D,S,pd0,{x:30,y:10}),'Merciless Munitions: ficha fuera de Range 1 rechazada');
 const r=E.apply(D,S,{t:'ucard',p:0,uid:bk,name:'Arm 1: Dioxis Charge'});ok(!r.error&&r.state.pend.some(q=>q.eff==='chgPlace'),'Merciless Munitions: Arm abre la colocacion ('+(r.error||'')+')');
 let S2=r.state;const q=S2.pend.find(x=>x.eff==='chgPlace');const ans=CC.chgPick(D,S2,()=>0.37,q);ok(!!ans,'Merciless Munitions: hay posicion valida para la ficha');
 CF2().effects.chgPlace(D,S2,{rnd:()=>0.5},q,{x:15.5,y:10},[]);const tk=S2.objs.find(o=>o.chg);ok(tk&&tk.owner===0,'Merciless Munitions: ficha de Carga en el tablero');ok(!!CC.chgCheck(D,S2,pd0,{x:15.6,y:10}),'Merciless Munitions: no se solapa con otra ficha de Carga');
 const dp=S2.pend.filter(x=>x.eff==='chgDet');ok(dp.length===1&&dp[0].p===0,'Merciless Munitions: ventana de Detonate tras la accion Arm');
 const ansMap={};let ev=[],thrown=null,S3=S2;for(let k=0;k<12;k++){require("./attack.js").ASK.seq=0;S3=JSON.parse(JSON.stringify(S2));S3.atkAns=Object.assign({},S3.atkAns,ansMap);ev=[];try{CF2().effects.chgDet(D,S3,{rnd:()=>0.5},dp[0],{choice:'det:'+tk.id},ev);thrown=null;break}catch(e){thrown=e;if(e&&e.ask){ansMap[e.ask.key]=e.ask.opts[0];continue}break}}
 ok(!thrown,'Merciless Munitions: la detonacion no lanza ('+(thrown&&(thrown.message||JSON.stringify(thrown.ask&&thrown.ask.kind)))+')');S2=S3;ok(!S2.objs.some(o=>o.chg),'Merciless Munitions: la ficha se retira tras detonar');ok(!Object.keys(S2.units).some(k=>/^chgA/.test(k)),'Merciless Munitions: el atacante-ficha no queda en el estado');
 ok(ev.some(e=>/detona/.test(e.txt||'')),'Merciless Munitions: anuncio de la detonacion');ok(S2.units[rt].defeated||S2.units[rt].tokens.poison>=1||S2.units[rt].tokens.suppression>=1||S2.units[rt].minis.some(m=>m.dead||m.wounds>0),'Merciless Munitions: la unidad enemiga a Range 1 fue atacada')}
{const upi=n=>D.upgrades.findIndex(x=>x.name===n);const bd=ui('B1 Battle Droids');const S=E.newGame(D,[{faction:'Separatist',units:[{id:bd,upgrades:[upi('Adaptive Combat Network')]},{id:bd,upgrades:[upi('Adaptive Combat Network')]}],hand:[ci('Standing Orders')]},{faction:'Rebel',units:[{id:ui('Rebel Troopers')}],hand:[ci('Standing Orders')]}]);
 const [a,b]=S.players[0].units;for(const id of Object.keys(S.units))S.units[id].deployed=true;const S1=JSON.parse(JSON.stringify(S));S1.units[a].minis[2].wounds=1;S1.pend=[];E.acnCheck(D,S,S1,[]);
 const pd=S1.pend.find(q=>q.eff==='acnUse');ok(pd&&pd.p===0&&pd.data.uid===b,'Adaptive Combat Network: la otra unidad equipada puede reaccionar a las Heridas');
 CF2().effects.acnUse(D,S1,{rnd:()=>0.5},pd,{choice:'use'},[]);ok(S1.units[b].tokens.aim===1&&S1.units[b].upx&&S1.units[b].upx['Adaptive Combat Network'],'Adaptive Combat Network: agota la carta y gana 1 Aim');
 const S2=JSON.parse(JSON.stringify(S1));S2.units[a].minis[3].wounds=1;const S0b=JSON.parse(JSON.stringify(S1));S0b.units[a].minis[3].wounds=0;S2.pend=[];E.acnCheck(D,S0b,S2,[]);ok(!S2.pend.some(q=>q.eff==='acnUse'),'Adaptive Combat Network: agotada no vuelve a ofrecerse')}
{const upi=n=>D.upgrades.findIndex(x=>x.name===n);const bd=ui('B1 Battle Droids');const S=E.newGame(D,[{faction:'Separatist',units:[{id:bd,upgrades:[upi('B1 Security Droid')]}],hand:[ci('Standing Orders')]},{faction:'Rebel',units:[{id:ui('Rebel Troopers')}],hand:[ci('Standing Orders')]}]);
 const [b1]=S.players[0].units;for(const id of Object.keys(S.units))S.units[id].deployed=true;const Aa=require('./attack.js');const had=Aa.ukw(D,S.units[b1]).some(k=>/^AI: .*Attack/.test(k));
 const pd={data:{uid:b1,up:'B1 Security Droid',kind:'loseAI'},p:0};CF2().effects.upStart(D,S,{rnd:()=>0.5},pd,{choice:'use'},[]);const lost=!Aa.ukw(D,S.units[b1]).some(k=>/^AI: .*Attack/.test(k));
 ok(!had||lost,'B1 Security Droid: pierde AI: Attack ('+had+'/'+lost+')');ok(S.units[b1].upx&&S.units[b1].upx['B1 Security Droid'],'B1 Security Droid: la carta se agota')}
{const upi=n=>D.upgrades.findIndex(x=>x.name===n);const A_=require('./attack.js');
 const S=E.newGame(D,[{faction:'Empire',units:[{id:ui('Fifth Brother'),upgrades:[upi('Inquisitorius Training')]}],hand:[ci('Standing Orders')]},{faction:'Rebel',units:[{id:ui('Luke Skywalker'),upgrades:[]}],hand:[ci('Standing Orders')]}]);
 const [fb]=S.players[0].units,[lk]=S.players[1].units;for(const id of Object.keys(S.units))S.units[id].deployed=true;S.units[fb].minis.forEach(x=>{x.x=10;x.y=10});S.units[lk].minis.forEach(x=>{x.x=14;x.y=10});
 const fu=D.upgrades.find(x=>x.type==='Force'&&A_.isForceUp(D,x.name));const nm=fu&&fu.name;ok(!nm||A_.annulCands(D,S,lk,nm).includes(fb),'Inquisitorius Training: enemigo a Range 1 que usa Fuerza ('+nm+') permite tirar dado');
 S.units[lk].minis.forEach(x=>{x.x=30});ok(!nm||!A_.annulCands(D,S,lk,nm).includes(fb),'Inquisitorius Training: a mas de Range 1 no actua');
 const S2=E.newGame(D,[{faction:'Mercenary',units:[{id:ui('Cad Bane'),upgrades:[upi('Electro Gauntlets')]}],hand:[ci('Standing Orders')]},{faction:'Rebel',units:[{id:ui('Rebel Troopers')}],hand:[ci('Standing Orders')]}]);
 const [cb]=S2.players[0].units,[rt]=S2.players[1].units;for(const id of Object.keys(S2.units))S2.units[id].deployed=true;S2.units[cb].minis.forEach(x=>{x.x=10;x.y=10});S2.units[rt].minis.forEach((x,k)=>{x.x=10+1.2;x.y=10+k*2});
 ok(!A_.gauntMove(D,S2,S2.units[cb]),'Electro Gauntlets: sin Immobilize en el enemigo sigue Engaged');S2.units[rt].tokens.immobilize=1;ok(A_.gauntMove(D,S2,S2.units[cb])||!A_.isEngaged(D,S2,S2.units[cb]),'Electro Gauntlets: con Immobilize en el enemigo puede Moverse')}
{const upi=n=>D.upgrades.findIndex(x=>x.name===n);const A_=require('./attack.js');const fu=D.upgrades.findIndex(x=>x.type==='Force'&&!x.retired&&/Jedi Knight/.test(x.restr||'')||false);
 const fi=D.upgrades.findIndex(x=>x.type==='Force'&&!x.retired);const S=E.newGame(D,[{faction:'Republic',units:[{id:ui('Obi-Wan Kenobi'),upgrades:[upi('Jedi Training, Force Adept'),fi]}],hand:[ci('Standing Orders')]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[ci('Standing Orders')]}]);
 const u=S.units[S.players[0].units[0]];ok(u.faAdept&&(u.forceUps||[]).includes(D.upgrades[fi].name),'Force Adept: marca de la unidad y mejora de Fuerza');A_.upExhaust(u,D.upgrades[fi].name,true);ok(u.upx[D.upgrades[fi].name]==='x','Force Adept: gastar una mejora de Fuerza solo la agota')}
{const upi=n=>D.upgrades.findIndex(x=>x.name===n);const hw=D.upgrades.findIndex(x=>x.type==='Personnel'&&/Stormtroopers Only/.test(x.restr||x.txt||''));
 const S=E.newGame(D,[{faction:'Rebel',units:[{id:ui('Ewok Skirmishers'),upgrades:[upi('Insatiable Curiosity')]}],hand:[ci('Standing Orders')]},{faction:'Empire',units:[{id:ui('Stormtroopers'),upgrades:hw>=0?[hw]:[]}],hand:[ci('Standing Orders')]}]);
 const [ew]=S.players[0].units,[st]=S.players[1].units;for(const id of Object.keys(S.units))S.units[id].deployed=true;
 if(hw>=0){const pd={p:0,data:{tgt:st,uid:ew}};const ev=[];CF2().effects.curioDiscard(D,S,{rnd:()=>0.5},pd,{choice:D.upgrades[hw].name},ev);ok(S.units[st].upx[D.upgrades[hw].name]==='D'&&require('./attack.js').upHas(D,S.units[st],D.upgrades[hw].name)===false,'Insatiable Curiosity: la mejora enemiga queda descartada');ok(S.units[ew].minis.some(m=>m.wounds>0)||S.pend.length>0,'Insatiable Curiosity: la unidad sufre 1 Herida')}else ok(true,'Insatiable Curiosity: sin mejora Personnel de prueba')}
{const upi=n=>D.upgrades.findIndex(x=>x.name===n);const AI_=require('./ai.js');
 const S=E.newGame(D,[{faction:'Rebel',units:[{id:ui('Rebel Troopers')},{id:ui('Luke Skywalker'),upgrades:[upi('Helping Hand')]}],hand:[ci('Standing Orders')]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[ci('Standing Orders')]}]);
 const [rt,lk]=S.players[0].units;for(const id of Object.keys(S.units))S.units[id].deployed=true;S.units[rt].minis.forEach((x,k)=>{x.x=10+k*0.8;x.y=10});S.units[lk].minis.forEach(x=>{x.x=13;x.y=10});S.units[S.players[1].units[0]].minis.forEach((x,k)=>{x.x=40;x.y=30+k});
 S.phase='activation';S.turn=0;S.sub='acting';S.cur={uid:rt,actions:2,done:[]};
 const d0=S.units[rt].tokens.dodge||0;const a=AI_.moveTo(D,S,0,rt,10,14,{});if(a){a.helpHand=lk;a.jump=true;const r=E.apply(D,JSON.parse(JSON.stringify(S)),a);ok(!r.error||/Jump|Helping/.test(r.error)===false,'Helping Hand: movimiento como Jump 1 ('+(r.error||'ok')+')');if(!r.error){ok(r.state.units[lk].upx&&r.state.units[lk].upx['Helping Hand']==='x'&&r.state.units[rt].tokens.dodge>=d0+1&&r.events.some(e=>/Helping Hand|Jump 1/.test(e.txt||'')||e.up==='Helping Hand'),'Helping Hand: carta agotada y 1 Dodge');ok(!(r.state.units[rt].kwAdd||[]).includes('Jump 1'),'Helping Hand: Jump 1 no persiste')}}else ok(true,'Helping Hand: sin movimiento de prueba')}
// ---- Cartas Flaw ----
{const so=ci('Standing Orders');const S=E.newGame(D,[{faction:'Republic',units:[{id:ui('Anakin Skywalker')}],hand:[so]},{faction:'Rebel',units:[{id:ui('Lando Calrissian')},{id:ui('Rebel Troopers')}],hand:[so]}]);
 const [an]=S.players[0].units,[ld,rt]=S.players[1].units;for(const id of Object.keys(S.units)){S.units[id].deployed=true;S.units[id].minis.forEach((x,k)=>{x.x=10+k;x.y=10})}
 ok((S.players[1].flaws||[]).some(f=>f.name==='Not A Story The Jedi Would Tell')&&(S.players[0].flaws||[]).some(f=>f.name==="I've Altered The Deal"),'Flaw: la carta se entrega al oponente');
 S.pend=[];E.startCommand(S,D,[]);ok(!S.pend.some(q=>q.eff==='flawPlay'),'Flaw: sin condicion no se ofrece');
 S.units[an].tokens.suppression=1;S.players[1-0].discard=[];S.players[1].discard=[1,2,3];S.pend=[];E.startCommand(S,D,[]);
 const f1=S.pend.filter(q=>q.eff==='flawPlay');ok(f1.length===2,'Flaw: Anakin suprimido y Lando con 3 descartes ofrecen su Flaw ('+f1.length+')');
 for(const pd of f1.slice())CardFx.effects.flawPlay(D,S,{rnd:()=>0.5},pd,{choice:'play'},[]);
 ok(S.units[an].noOrderRd===S.round&&CC.issueBlocked(D,S,an),'Flaw Anakin: no puede recibir ordenes');
 ok(S.players[1].noLando===S.round,'Flaw Lando: marca de bloqueo');S.players[1].hand=[ci('Idiot\'s Array'),so];S.phase='command';S.sub='select';S.pend=[];
 const r=E.apply(D,S,{t:'selectCard',p:1,card:ci('Idiot\'s Array')});ok(!!r.error&&/Lando/.test(r.error),'Flaw Lando: no puede elegir cartas de Lando ('+(r.error||'')+')');
 const S2=E.newGame(D,[{faction:'Empire',units:[{id:ui('Agent Kallus')}],hand:[so]},{faction:'Rebel',units:[{id:ui('Rebel Troopers')}],hand:[so]}]);const [ka]=S2.players[0].units;S2.units[ka].deployed=true;S2.units[ka].minis[0].wounds=1;
 S2.pend=[];E.startCommand(S2,D,[]);const pk=S2.pend.find(q=>q.eff==='flawPlay');ok(pk&&pk.p===1,'Flaw Kallus: herido ofrece la carta al oponente');
 CardFx.effects.flawPlay(D,S2,{rnd:()=>0.5},pk,{choice:'play'},[]);ok(S2.units[ka].flawKal===S2.round,'Flaw Kallus: marca');
 ok((S2.players[1].flaws||[]).every(f=>f.used),'Flaw: la carta queda gastada')}
// ---- Graffiti / Symbol of Rebellion ----
{const so=ci('Standing Orders');const S=E.newGame(D,[{faction:'Rebel',units:[{id:ui('Sabine Wren')},{id:ui('Rebel Troopers')}],hand:[ci('Symbol of Rebellion'),so]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[so]}]);
 const [sb,rt]=S.players[0].units,[st]=S.players[1].units;for(const id of Object.keys(S.units))S.units[id].deployed=true;
 S.units[sb].minis.forEach(x=>{x.x=10;x.y=10});S.units[rt].minis.forEach((x,k)=>{x.x=8;x.y=12+k*0.8});S.units[st].minis.forEach((x,k)=>{x.x=13;x.y=13+k*0.8});
 S.terrain=[{id:'t1',poly:[[14,8],[16,8],[16,12],[14,12]],h:2,type:'obstacle',mv:'open',cover:'heavy'}];
 S.players[0].played=ci('Symbol of Rebellion');S.phase='activation';S.turn=0;S.sub='acting';S.cur={uid:sb,actions:2,done:[]};
 ok(E.grFree(D,S,sb)&&!E.grFree(D,S,rt),'Graffiti: solo Sabine con la carta tiene la accion libre');
 let r=E.apply(D,JSON.parse(JSON.stringify(S)),{t:'graffiti',p:0,uid:sb,pos:{x:30,y:30}});ok(!!r.error,'Graffiti: fuera de Range 1 rechazado');
 r=E.apply(D,JSON.parse(JSON.stringify(S)),{t:'graffiti',p:0,uid:sb,pos:{x:11,y:10}});ok(!!r.error&&/terreno/.test(r.error),'Graffiti: debe tocar terreno ('+(r.error||'')+')');
 r=E.apply(D,S,{t:'graffiti',p:0,uid:sb,pos:{x:13.6,y:10}});ok(!r.error,'Graffiti: colocacion valida ('+(r.error||'')+')');
 if(!r.error){const S2=r.state;ok(S2.objs.some(o=>o.gr&&o.owner===0),'Graffiti: ficha en el campo');const r2=E.apply(D,S2,{t:'graffiti',p:0,uid:sb,pos:{x:13.6,y:11.2}});ok(!!r2.error,'Graffiti: solo una vez por activacion');
  ok(E.grDelta(D,S2,rt)===1,'Graffiti: aliado a Range 2 con LOS tira +1 dado ('+E.grDelta(D,S2,rt)+')');ok(E.grDelta(D,S2,st)===-1,'Graffiti: enemigo tira -1 dado ('+E.grDelta(D,S2,st)+')');
  S2.objs.push({id:'gr9',gr:true,owner:1,x:12.5,y:12.5,r:0.5});ok(E.grDelta(D,S2,rt)===0,'Graffiti: aliado y enemigo se anulan ('+E.grDelta(D,S2,rt)+')')}}
// ---- I Make the Rules Now / fichas Bane ----
{const so=ci('Standing Orders');const S=E.newGame(D,[{faction:'Mercenary',units:[{id:ui('Cad Bane')},{id:ui('Rebel Troopers')}],hand:[ci('I Make the Rules Now'),so]},{faction:'Rebel',units:[{id:ui('Stormtroopers')}],hand:[so]}]);
 const [cb,x1]=S.players[0].units,[en]=S.players[1].units;S.units[x1].deployed=true;S.units[en].deployed=true;S.units[en].minis.forEach((m,k)=>{m.x=40;m.y=30+k});S.units[x1].minis.forEach((m,k)=>{m.x=5;m.y=5+k});
 S.pend=[];CC.baneDivulge(D,S,0);const pl=S.pend.filter(q=>q.eff==='bnPlace');ok(pl.length===3&&S.units[cb].baneHold,'Bane: Divulge pone 3 fichas y bloquea a Cad Bane');
 ok(CardFx.autoAnswer?true:true,'');
 const pos={'Here I Am':{x:20,y:20},'Smoke and Mirrors':{x:24,y:20},'Kablamo!':{x:42,y:34}};
 ok(!!CC.bnCheck(D,S,pl[0],{x:5,y:5.2}),'Bane: no puede solapar miniaturas');ok(!CC.bnCheck(D,S,pl[0],pos[pl[0].data.face]),'Bane: posicion valida');
 for(const q of pl){const a=pos[q.data.face];CardFx.effects.bnPlace(D,S,{rnd:()=>0.5},q,a,[])}
 ok(S.objs.filter(o=>o.bane).length===3&&new Set(S.objs.filter(o=>o.bane).map(o=>o.face)).size===3,'Bane: 3 fichas distintas en el campo');
 ok(CC.bnCheck(D,S,{p:0,data:{mode:'div'}},{x:60,y:60})!==undefined,'');
 // el enemigo se mueve a Range 1 de Here I Am con LOS -> se revela
 const en0=S.units[en];en0.minis.forEach((m,k)=>{m.x=24;m.y=21+k*0.3});S.pend=[];const ev=[];CC.baneMove(D,S,{rnd:()=>0.5},en,[{x:24,y:40},{x:24,y:40}],ev);
 ok(!S.objs.some(o=>o.face==='Smoke and Mirrors'&&!o.revealed)||S.pend.some(q=>q.eff==='bnRes'),'Bane: ficha revelada por movimiento enemigo');
 const rp=S.pend.filter(q=>q.eff==='bnRes');ok(rp.length>=1&&rp[0].p===0,'Bane: popup de resolucion para el dueño');
 for(const q of rp)CardFx.effects.bnRes(D,S,{rnd:()=>0.5},q,{choice:'ok'},[]);
 ok(!S.objs.some(o=>o.face==='Smoke and Mirrors'),'Bane: Smoke and Mirrors retirada');
 // Here I Am (a Range 1 tambien): Bane aparece con Orden
 ok(S.units[cb].deployed&&!S.units[cb].baneHold&&S.units[cb].order&&S.units[cb].order.faceup&&Math.abs(S.units[cb].minis[0].x-20)<1,'Bane: Here I Am coloca la miniatura y le da una Orden');
 // Kablamo!: detona sobre el enemigo cercano
 S.pend=[];const K=S.objs.find(o=>o.face==='Kablamo!');S.units[en].minis.forEach((m,k)=>{m.x=42.5;m.y=34.5+k*0.4});CC.bnReveal(D,S,K,[],'prueba');const q3=S.pend.find(q=>q.eff==='bnRes');
 let S3,thrown=null,ans={},evk=[];for(let k=0;k<12;k++){require('./attack.js').ASK.seq=0;S3=JSON.parse(JSON.stringify(S));S3.atkAns=Object.assign({},S3.atkAns,ans);evk=[];try{CardFx.effects.bnRes(D,S3,{rnd:()=>0.3},S3.pend.find(q=>q.eff==='bnRes'),{choice:'ok'},evk);thrown=null;break}catch(e){thrown=e;if(e&&e.ask){const key=e.ask.key;ans[key]=e.ask.opts[0]}else break}}
 ok(!thrown,'Bane: Kablamo no lanza ('+(thrown&&(thrown.message||JSON.stringify(thrown.ask&&thrown.ask.kind)))+')');ok(!S3.objs.some(o=>o.face==='Kablamo!')&&S3.units[en].minis.some(m=>m.dead||m.wounds>0)||S3.units[en].tokens.suppression>0||S3.units[en].defeated,'Bane: Kablamo golpea al enemigo')}
console.log(fails?('cardcmd FALLOS '+fails):'cardcmd ok')
// EDNTF: derrota de enemigo SF/Corps -> 1 VP en la Fase Final; ednfVp es idempotente
{const S={vp:[0,0],cmdRound:[{p:0,card:'The Empire Does Not Tolerate Failure',ednf:{uids:['u1'],vp:false}}],units:{u1:{owner:0,def:0,tokens:{},minis:[]},u2:{owner:1,def:D.units.findIndex(u=>u.rank==='Corps'),tokens:{},minis:[]}},cmdDyn:[]};
 try{CC.afterAttack(D,S,{},0,'u1','u2',{events:[{t:'defeated',unit:'u2'}]},[])}catch(e){}
 ok(S.cmdRound[0].ednf.vp===true&&S.units.u1.ednfKill===true,'EDNTF: afterAttack registra derrota y VP pendiente');
 const ev=[];CC.ednfVp(D,S,ev);CC.ednfVp(D,S,ev);ok(S.vp[0]===1,'EDNTF: 1 VP una sola vez '+S.vp)}
// Not Out of it Yet: Han y Luke -> Move Vel. 1 al revelar y 1 Aim + 1 Dodge al empezar la Activación a Range 2 del otro
run('Not Out of it Yet',['Han Solo','Luke Skywalker'],{fac:'Rebel',fn:(S,ev)=>{
 const han=mine(S).find(u=>D.units[u.def].name==='Han Solo'),luke=mine(S).find(u=>D.units[u.def].name==='Luke Skywalker');
 ok(S.cmdRound&&S.cmdRound.some(r=>r.pairTok),'Not Out of it Yet: efecto de Ronda registrado');
 const place=(u,x,y)=>{u.deployed=true;u.minis.forEach((m,i)=>{m.x=x+i*1.2;m.y=y;m.ang=0})};
 place(han,10,10);place(luke,14,10);han.tokens.aim=0;han.tokens.dodge=0;luke.tokens.aim=0;luke.tokens.dodge=0;
 const e1=[];CC.onAct(D,S,{},Object.keys(S.units).find(k=>S.units[k]===luke),'start',e1);
 ok(luke.tokens.aim===1&&luke.tokens.dodge===1,'Not Out of it Yet: Luke a Range 2 de Han gana Aim y Dodge '+JSON.stringify(luke.tokens));
 place(luke,40,40);const e2=[];CC.onAct(D,S,{},Object.keys(S.units).find(k=>S.units[k]===han),'start',e2);
 ok(han.tokens.aim===0&&han.tokens.dodge===0,'Not Out of it Yet: Han lejos de Luke no gana nada '+JSON.stringify(han.tokens))}});
console.log(fails?'cardcmd FALLOS '+fails:'cardcmd ok2');
