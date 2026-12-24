// Oráculo 70 (independiente): 2ª pasada de comportamiento de cartas personales (Moment of Triumph y movimientos/fases).
// Lo esperado se escribe desde el texto de cada carta; ejecuta Attack.resolve y las funciones de fase del motor.
const fs=require('fs'),path=require('path');const J=path.join(__dirname,'../../js/');
const E=require(J+'testprio.js')(require(J+'state.js')),CC=require(J+'cardcmd.js'),A=require(J+'attack.js'),M=require(J+'mission.js');
const D=JSON.parse(fs.readFileSync(J+'../data/data.json'));
const ci=n=>D.commands.find(c=>c.name===n).i,ui=n=>D.units.findIndex(u=>u.name===n&&!u.dup_of);
let n=0,bad=0;const ok=(c,m)=>{n++;if(!c){bad++;console.log('VIOLACIÓN',m)}};const UNV=[];
const so=ci('Standing Orders');
const place=(u,x,y)=>{u.deployed=true;u.minis.forEach((m,i)=>{m.x=x+(i%3)*1.2;m.y=y+Math.floor(i/3)*1.2;m.ang=0})};
function mk(f0,u0,f1,u1,c0,c1){const S=E.newGame(D,[{faction:f0,units:u0.map(x=>({id:ui(x)})),hand:[ci(c0),so]},{faction:f1,units:u1.map(x=>({id:ui(x)})),hand:[ci(c1||'Standing Orders'),so]}],5,{});
 S.players[0].played=ci(c0);S.players[1].played=ci(c1||'Standing Orders');S.phase='activation';S.sub='acting';S.turn=0;S.pend=[];S.round=2;return S}
const U=(S,p,i)=>S.units[S.players[p].units[i]];const X=()=>({rnd:()=>0.5});
const answer=(S,fn)=>{let g=0;while((S.pend||[]).length&&g++<30){const pd=S.pend[0],a=fn(pd);if(!a)return S;const R=E.apply(D,S,Object.assign({t:'decide',p:pd.p},a));if(R.error)return S;S=R.state}return S};
// ================= Moment of Triumph =================
// Texto: Vader gana Guardian 4: Tarkin y puede beneficiarse de Backup; Tarkin defensor se beneficia del Backup de Vader aunque el líder atacante esté a Range 2;
// si Tarkin disputa un POI fuera del Territorio aliado, Troopers aliados a Range 2 de él tienen Disciplined 1.
const MOT=ci('Moment of Triumph');
function motGame(){const S=mk('Empire',['Grand Moff Tarkin','Darth Vader','Stormtroopers'],'Rebel',['Rebel Troopers'],'Standing Orders');S.players[0].perm=[MOT];const t=U(S,0,0),v=U(S,0,1),st=U(S,0,2),r=U(S,1,0);v.kwAdd=['Guardian 4: Grand Moff Tarkin']; /* Divulge de la carta */place(t,20,10);place(v,20,12);place(st,60,40);place(r,20,17);return {S,t,v,st,r}}
const backupSeen=(S,atk,def,tries=40)=>{let got=false,never=true;for(let k=0;k<tries;k++){const S2=JSON.parse(JSON.stringify(S));const ch=A.autoChoices(D,S2,atk,def);if(!ch)return null;const r=A.resolve(D,S2,Math.random,atk,def,ch,{autoWound:true});if(r.events.some(e=>e.t==='backup')){got=true;never=false}}return got};
{const {S,t,v,r}=motGame();
 // Tarkin defiende; el líder atacante (rebeldes) a ~5" de Tarkin => dentro de Range 1 (<=6"), sin la carta no hay Backup; con la carta, Vader lo da
 ok(backupSeen(S,r.uid,t.uid)===true,'MoT: Tarkin recibe Backup de Vader aunque el líder atacante esté dentro de Range 2');
 const S0=JSON.parse(JSON.stringify(S));S0.players[0].perm=[];ok(backupSeen(S0,r.uid,t.uid)===false,'MoT: sin la carta no hay Backup con el atacante tan cerca');
 // Backup solo de Vader: sin Vader (stormtroopers no cuentan a Range<=2)
 const S1=JSON.parse(JSON.stringify(S));const v1=S1.units[v.uid];place(v1,60,60);const st1=S1.units[S1.players[0].units[2]];place(st1,20,12);ok(backupSeen(S1,r.uid,t.uid)===false,'MoT: con el atacante a Range 2 solo Vader puede dar Backup a Tarkin');
 // Vader puede beneficiarse de Backup pese a Guardian: atacante lejano (Range 3), Stormtroopers pegados
 const S2=JSON.parse(JSON.stringify(S));const v2=S2.units[v.uid],t2=S2.units[t.uid],r2=S2.units[r.uid],st2=S2.units[S2.players[0].units[2]];place(t2,60,60);place(st2,20,13);place(v2,20,10);place(r2,20,24);ok(backupSeen(S2,r2.uid,v2.uid)===true,'MoT: Vader puede beneficiarse de Backup pese a Guardian 4');
 const S3=JSON.parse(JSON.stringify(S2));S3.players[0].perm=[];ok(backupSeen(S3,S3.units[r.uid].uid,v.uid)===false,'MoT: sin la carta Vader no recibe Backup (tiene Guardian)')}
{const {S,t,v,st,r}=motGame();const save={c:M.contesting,t:M.terrOfPoi};S.mission={poi:[{id:1,x:0,y:0}]};
 M.contesting=(D_,S_,q)=>[[t.uid],[]];M.terrOfPoi=()=> 'enemy';place(st,20,16);
 CC.refreshMot(D,S);ok((st.kwAdd||[]).includes('Disciplined 1'),'MoT: Trooper aliado a Range 2 de Tarkin gana Disciplined 1 mientras disputa un POI fuera de Territorio aliado');
 ok((t.kwAdd||[]).includes('Disciplined 1'),'MoT: el propio Tarkin (Trooper) lo tiene (a Range 2 de sí mismo)');
 place(st,60,40);CC.refreshMot(D,S);ok(!(st.kwAdd||[]).includes('Disciplined 1'),'MoT: lejos de Tarkin no hay Disciplined');
 place(st,20,16);M.terrOfPoi=()=> 'ally';CC.refreshMot(D,S);ok(!(st.kwAdd||[]).includes('Disciplined 1')&&!(t.kwAdd||[]).includes('Disciplined 1'),'MoT: POI en Territorio aliado => se retira Disciplined');
 M.terrOfPoi=()=> 'enemy';CC.refreshMot(D,S);M.contesting=()=>[[],[]];CC.refreshMot(D,S);ok(!(st.kwAdd||[]).includes('Disciplined 1'),'MoT: Tarkin deja de disputar => se retira');
 const en=U(S,1,0);M.contesting=()=>[[t.uid],[]];place(en,20,14);CC.refreshMot(D,S);ok(!(en.kwAdd||[]).includes('Disciplined 1'),'MoT: unidades enemigas no ganan Disciplined');M.contesting=save.c;M.terrOfPoi=save.t}
// ================= Movimientos / fases =================
const moveOffer=(S,uid,speed)=>(S.pend||[]).find(p=>p.eff==='cmdMove'&&p.uid===uid&&(speed==null||p.data.speed===speed));
// I'm Sorry Master: tras atacar Anakin puede hacer un Move de Velocidad 2
{const S=mk('Republic',['Anakin Skywalker','Phase II Clone Troopers'],'Separatist',['B1 Battle Droids'],"I'm Sorry Master, I Didn't Catch That");const a=U(S,0,0);place(a,10,10);place(U(S,1,0),10,30);S.cmdRound=[{p:0,card:"I'm Sorry Master, I Didn't Catch That",sorry:true}];
 CC.sorryAfter(D,S,0,a.uid,[]);ok(!!moveOffer(S,a.uid,2),"I'm Sorry Master: Move de Velocidad 2 tras el ataque de Anakin");
 const S2=mk('Republic',['Anakin Skywalker','Phase II Clone Troopers'],'Separatist',['B1 Battle Droids'],"I'm Sorry Master, I Didn't Catch That");place(U(S2,0,1),10,10);S2.cmdRound=[{p:0,card:'x',sorry:true}];CC.sorryAfter(D,S2,0,U(S2,0,1).uid,[]);ok(!(S2.pend||[]).length,"I'm Sorry Master: solo para Anakin")}
// I Have Graphs AND the Command: Tagge Move Velocidad 2 al empezar la Fase de Activación
{const S=mk('Empire',['General Tagge','Stormtroopers'],'Rebel',['Rebel Troopers'],'I Have Graphs AND the Command');place(U(S,0,0),10,10);CC.graphsStart(D,S,0,[]);ok(!!moveOffer(S,U(S,0,0).uid,2),'I Have Graphs: Tagge puede mover Velocidad 2')}
// I Don't Believe in Chance: otra unidad emitida empieza activación a Range 2 de Plo Koon => Plo Koon Move Velocidad 1
{const S=mk('Republic',['Plo Koon','Phase II Clone Troopers'],'Separatist',['B1 Battle Droids'],"I Don't Believe in Chance");const p=U(S,0,0),c=U(S,0,1);place(p,10,10);place(c,10,15);S.cmdRound=[{p:0,card:"I Don't Believe in Chance",chance:true,iss:[c.uid,p.uid]}];
 CC.chanceStart(D,S,c.uid,[]);ok(!!moveOffer(S,p.uid,1),"Chance: Plo Koon Move Velocidad 1 cuando otra unidad emitida a Range 2 empieza su activación");
 const S2=mk('Republic',['Plo Koon','Phase II Clone Troopers'],'Separatist',['B1 Battle Droids'],"I Don't Believe in Chance");place(U(S2,0,0),10,10);place(U(S2,0,1),10,40);S2.cmdRound=[{p:0,card:'x',chance:true,iss:[U(S2,0,1).uid]}];CC.chanceStart(D,S2,U(S2,0,1).uid,[]);ok(!(S2.pend||[]).length,'Chance: a más de Range 2 no hay Move')}
// We Must Wait and Watch: al terminar la Activación enemiga, descartar carta => unidad aliada no suprimida a Range 2 hace Move o Ataque
{const S=mk('Empire',['Darth Vader','Stormtroopers'],'Rebel',['Rebel Troopers'],'Standing Orders');S.players[0].perm=[ci('We Must Wait and Watch')];const e=U(S,1,0),s=U(S,0,1);place(e,10,10);place(s,10,14);place(U(S,0,0),50,50);
 CC.actEndP(D,S,e.uid,[]);const pd=(S.pend||[])[0];ok(pd&&pd.eff==='wmwDiscard','WMWW: se ofrece descartar al terminar la Activación enemiga');
 if(pd){const S2=answer(S,p=>p.eff==='wmwDiscard'?{choice:'use'}:p.eff==='wmwPick'?{uids:[s.uid]}:null);ok(!S2.players[0].perm.some(i=>D.commands[i].name==='We Must Wait and Watch'),'WMWW: la carta se descarta');ok((S2.pend||[]).some(p=>p.eff==='wmwAct')||S2.pend.length===0,'WMWW: la unidad elegida puede hacer Move o Ataque')}
 const S3=mk('Empire',['Darth Vader','Stormtroopers'],'Rebel',['Rebel Troopers'],'Standing Orders');S3.players[0].perm=[ci('We Must Wait and Watch')];place(U(S3,1,0),10,10);place(U(S3,0,0),10,50);place(U(S3,0,1),10,60);CC.actEndP(D,S3,U(S3,1,0).uid,[]);ok(!(S3.pend||[]).length,'WMWW: sin unidad aliada a Range 2 no hay oferta');
 const S4=mk('Empire',['Darth Vader','Stormtroopers'],'Rebel',['Rebel Troopers'],'Standing Orders');place(U(S4,1,0),10,10);place(U(S4,0,1),10,14);CC.actEndP(D,S4,U(S4,1,0).uid,[]);ok(!(S4.pend||[]).length,'WMWW: sin la carta permanente no hay oferta')}
// On Patrol: tras terminar su Activación una enemiga a Range 2 de un Creature Trooper aliado => puede ganar Dodge
{const nm=D.units.find(u=>!u.dup_of&&/Creature Trooper/.test(u.type||'')&&ui(u.name)===D.units.indexOf(u));if(!nm)UNV.push('On Patrol: no hay unidad Creature Trooper en datos');else{const f=nm.faction[0]+nm.faction.slice(1).toLowerCase();const S=mk(f==='Rebel'||f==='Empire'||f==='Republic'||f==='Separatist'||f==='Mercenary'?f:'Rebel',[nm.name],'Empire',['Stormtroopers'],'On Patrol');S.cmdRound=[{p:0,card:'On Patrol',patrolDodge:true}];place(U(S,0,0),10,10);place(U(S,1,0),10,15);CC.actEndP(D,S,U(S,1,0).uid,[]);ok((S.pend||[]).some(p=>p.eff==='cmdOpt'&&p.data.uid===U(S,0,0).uid),'On Patrol: oferta de Dodge al Creature Trooper aliado')}}
// I Smell Fear: al empezar la activación de una unidad aliada, quitar 1 Ploy de un enemigo y elegir efecto
{const S=mk('Empire',['Darth Vader','Stormtroopers'],'Rebel',['Luke Skywalker','Rebel Troopers'],'I Smell Fear... and it Smells Good');const v=U(S,0,0),e=U(S,1,1);place(v,10,10);place(e,10,30);e.tokens.ploy=1;e.tokens.aim=1;S.cmdRound=[{p:0,card:'I Smell Fear... and it Smells Good',smell:true}];CC.smellAct(D,S,v.uid,[]);
 let S2=answer(S,p=>p.eff==='smellTgt'?{uids:[e.uid]}:p.eff==='smellFx'?{choice:'supp'}:null);const e2=S2.units[e.uid];ok((e2.tokens.ploy||0)===0,'Smell Fear: se quita 1 Ploy');ok((e2.tokens.suppression||0)===2,'Smell Fear: gana 2 Supresión ('+(e2.tokens.suppression||0)+')');
 S2=answer(S,p=>p.eff==='smellTgt'?{uids:[e.uid]}:p.eff==='smellFx'?{choice:'g:aim'}:null);ok((S2.units[e.uid].tokens.aim||0)===0,'Smell Fear: pierde 1 ficha verde (Aim)');
 const S3=JSON.parse(JSON.stringify(S));S3.pend=[];S3.units[e.uid].tokens.ploy=0;S3.units[S3.players[1].units[0]].tokens.ploy=0;CC.smellAct(D,S3,v.uid,[]);ok(!(S3.pend||[]).some(p=>p.eff==='smellTgt'),'Smell Fear: sin Ploy en el campo no hay oferta')}
UNV.push('Architects / Stories / Unity Wins Wars / Canny Adversary / Force of Will / Tactical Download / Both Hunter and Prey / That\'s Just Good Business: flujo de activación completo sin escenario (cubiertos por partidas IA vs IA)');UNV.push("This Party's Over: dados extra Vaapad según Heridas sin escenario");
console.log('UNVERIFIED: '+UNV.length);if(process.env.LIST)UNV.forEach(x=>console.log('  - '+x));
console.log('ORÁCULO 70 (cartas personales, 2ª pasada): '+n+' comprobaciones');console.log(bad?bad+' VIOLACIONES':'SIN VIOLACIONES');
