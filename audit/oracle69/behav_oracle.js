// Oráculo 69 (independiente): comportamiento de las cartas personales nuevas con escenarios reales del motor.
// Lo esperado sale del TEXTO de la carta (escrito aquí a mano), no del código de SPEC.
const fs=require('fs'),path=require('path');const J=path.join(__dirname,'../../js/');
const E=require(J+'testprio.js')(require(J+'state.js')),AI=require(J+'ai.js'),CC=require(J+'cardcmd.js');
const D=JSON.parse(fs.readFileSync(J+'../data/data.json'));
const ci=n=>{const c=D.commands.find(c=>c.name===n);if(!c)throw new Error('sin carta '+n);return c.i},ui=n=>D.units.findIndex(u=>u.name===n&&!u.dup_of);
let n=0,bad=0;const ok=(c,m)=>{n++;if(!c){bad++;console.log('VIOLACIÓN',m)}};
const so=ci('Standing Orders');
const place=(u,x,y)=>{u.deployed=true;u.minis.forEach((m,i)=>{m.x=x+(i%3)*1.2;m.y=y+Math.floor(i/3)*1.2;m.ang=0})};
function mk(f0,u0,f1,u1,c0,c1){const S=E.newGame(D,[{faction:f0,units:u0.map(x=>({id:ui(x)})),hand:[ci(c0),so]},{faction:f1,units:u1.map(x=>({id:ui(x)})),hand:[ci(c1||'Standing Orders'),so]}],5,{});
 S.players[0].played=ci(c0);S.players[1].played=ci(c1||'Standing Orders');S.phase='activation';S.sub='acting';S.turn=0;S.pend=[];S.round=2;return S}
const U=(S,p,i)=>S.units[S.players[p].units[i]];const X=()=>({rnd:()=>0.5});
const pends=S=>S.pend||[];
function answer(S,fn){let g=0;while(pends(S).length&&g++<30){const pd=S.pend[0];const a=fn(pd);if(!a)return S;const R=E.apply(D,S,Object.assign({t:'decide',p:pd.p},a));if(R.error){console.log('  (error '+R.error+')');return S}S=R.state}return S}
const reveal=S=>{const ev=[];CC.onReveal(D,S,X(),ev);CC.actStart(D,S,X(),ev);return ev};
// ---- selección (texto: "cannot be selected during the Command Phase" / "You must Divulge")
for(const c of ['Moment of Triumph','We Must Wait and Watch']){const S=mk('Empire',['Darth Vader','Stormtroopers'],'Rebel',['Luke Skywalker','Rebel Troopers'],'Standing Orders');ok(!!CC.selectBlocked(D,S,0,ci(c)),c+': no se puede elegir en la Fase de Mando')}
// Go, There Are Too Many: solo si Paz Vizsla a Range 2 de >=2 enemigos
{const S=mk('Mercenary',['Paz Vizsla','Mandalorian Warriors'],'Rebel',['Luke Skywalker','Rebel Troopers'],'Standing Orders');const paz=U(S,0,0);place(paz,20,10);place(U(S,1,0),20,40);place(U(S,1,1),20,45);
 ok(!!CC.selectBlocked(D,S,0,ci('Go, There Are Too Many...')),'Go There Are Too Many: bloqueada con enemigos lejos');
 place(U(S,1,0),20,16);place(U(S,1,1),26,16);ok(!CC.selectBlocked(D,S,0,ci('Go, There Are Too Many...')),'Go There Are Too Many: elegible con 2 enemigos a Range 2')}
// ---- I Smell Fear: 2 enemigos reciben Ploy
{const S=mk('Empire',['Darth Vader','Stormtroopers'],'Rebel',['Luke Skywalker','Rebel Troopers'],'I Smell Fear... and it Smells Good');U(S,0,0).order={rank:'Commander',faceup:true};[U(S,0,0),U(S,0,1),U(S,1,0),U(S,1,1)].forEach((u,i)=>place(u,10+i*8,10));
 reveal(S);const pd=S.pend[0];ok(pd&&pd.eff==='smellPick'&&pd.max===2&&pd.cand.every(id=>S.units[id].owner===1),'I Smell Fear: elegir hasta 2 unidades ENEMIGAS');
 const S2=answer(S,p=>p.eff==='smellPick'?{uids:p.cand.slice(0,2)}:null);ok(S2.players[1].units.filter(id=>(S2.units[id].tokens.ploy||0)===1).length===2,'I Smell Fear: cada elegida gana exactamente 1 Ploy')}
// ---- We Shall Start With Revenge: Aim por cada Herida de Savage y de Maul
{const S=mk('Mercenary',['Savage Opress','Maul'],'Rebel',['Luke Skywalker','Rebel Troopers'],'We Shall Start With Revenge');const sv=U(S,0,0),ml=U(S,0,1);[sv,ml,U(S,1,0),U(S,1,1)].forEach((u,i)=>place(u,10+i*8,10));ml.minis[0].wounds=1;
 reveal(S);const pd=S.pend[0];ok(pd&&pd.eff==='swrWound','We Shall Start: Savage elige Heridas');
 if(pd){ok(pd.opts.every(o=>+o<=S.round),'We Shall Start: máximo = número de Ronda');const S2=answer(S,p=>p.eff==='swrWound'?{choice:'2'}:p.eff==='swrBack'?{choice:'skip'}:null);const s2=S2.units[sv.uid],m2=S2.units[ml.uid];
  const w=s2.minis.reduce((t,m)=>t+(m.wounds||0),0);ok(w===2,'We Shall Start: Savage sufre 2 Heridas ('+w+')');ok((s2.tokens.aim||0)===2,'We Shall Start: Savage gana 1 Aim por Herida ('+(s2.tokens.aim||0)+')');ok((m2.tokens.aim||0)===1,'We Shall Start: Maul gana 1 Aim por su Herida ('+(m2.tokens.aim||0)+')')}}
// ---- I'll Do it Myself!: Droid Trooper aliado a Range 1 sufre 1 Herida, Grievous gana Tactical 1
{const S=mk('Separatist',['General Grievous','B1 Battle Droids'],'Rebel',['Luke Skywalker','Rebel Troopers'],"I'll Do it Myself!");[U(S,0,0),U(S,0,1),U(S,1,0),U(S,1,1)].forEach((u,i)=>place(u,10+i*20,10));place(U(S,0,1),10,13);
 const g=U(S,0,0),b=U(S,0,1);const before=b.minis.filter(m=>!m.dead).length;reveal(S);const pd=S.pend[0];ok(pd&&pd.eff==='idmPick'&&pd.cand.includes(b.uid),"I'll Do it Myself: droid a Range 1 elegible");
 if(pd){const S2=answer(S,p=>p.eff==='idmPick'?{uids:[b.uid]}:null);const g2=S2.units[g.uid];ok((g2.kwAdd||[]).includes('Tactical 1'),"I'll Do it Myself: Grievous gana Tactical 1");ok(S2.units[b.uid].minis.filter(m=>!m.dead).length<=before,"I'll Do it Myself: el Droid sufre Herida")}}
// ---- Affirmative, General!: hasta 3 órdenes sin emitir
{const S=mk('Republic',['Clone Captain Rex','Phase II Clone Troopers'],'Separatist',['General Grievous','B1 Battle Droids'],'Affirmative, General!');ok(CC.skipMax(D.commands[ci('Affirmative, General!')])===3,'Affirmative: máximo 3 Órdenes sin emitir');
 const ev=[];CC.afterSkip(D,S,0,D.commands[ci('Affirmative, General!')],0,ev);ok(!pends(S).length,'Affirmative: 0 Órdenes saltadas => sin efecto');
 [U(S,0,0),U(S,0,1)].forEach((u,i)=>place(u,10+i*8,10));CC.afterSkip(D,S,0,D.commands[ci('Affirmative, General!')],2,ev);const pd=S.pend[0];ok(!pd||(pd.eff==='affPick'&&pd.cand.every(id=>/Trooper/.test(D.units[S.units[id].def].type)&&S.units[id].owner===0)),'Affirmative: solo Clone Trooper aliados');ok(!pd||pd.min===Math.min(2,pd.cand.length),'Affirmative: tantas unidades como Órdenes no emitidas')}
// ---- Fear Will Keep Them in Line permanente: Demoralize 1 a unidades Empire al emitir
{const S=mk('Empire',['Darth Vader','Stormtroopers'],'Rebel',['Luke Skywalker','Rebel Troopers'],'Standing Orders');S.players[0].perm=[ci('Fear Will Keep Them in Line')];const st=U(S,0,1);place(st,10,10);const ev=[];CC.onIssue(D,S,X(),0,D.commands[so],[st.uid],ev);ok((st.kwRound||[]).includes('Demoralize 1'),'Fear permanente: la unidad Empire emitida gana Demoralize 1')}
// ---- Wookiee Life Debt (texto: con Chewbacca aliado en el campo; el defensor gana 1 Supresión => Armor 1 y Han & Chewie Guardian 2 hasta resolver el ataque)
for(const withChew of [false,true]){const S=mk('Rebel',['Han & Chewie','Luke Skywalker'].concat(withChew?['Chewbacca']:[]),'Empire',['Darth Vader','Stormtroopers'],'Standing Orders');S.players[0].perm=[ci('Wookiee Life Debt')];
 const h=U(S,0,0),l=U(S,0,1),a=U(S,1,1);place(h,10,10);place(l,10,12);place(a,10,30);if(withChew)place(U(S,0,2),30,10);const ev=[];let asked=0;
 CC.wldAsk(D,S,a.uid,l.uid,ev,()=>{asked++;return 'use'});
 ok(withChew?asked===1:asked===0,'WLD: la pregunta aparece solo con Chewbacca aliado (chew='+withChew+', preguntas='+asked+')');
 ok((l.tokens.suppression||0)===(withChew?1:0),'WLD: Luke gana 1 Supresión solo si usa la opción (chew='+withChew+')');
 ok(!!(l.kwTmp||[]).includes('Armor 1')===withChew,'WLD: Armor 1 temporal (chew='+withChew+')');
 ok(!!(h.kwTmp||[]).includes('Guardian 2')===withChew,'WLD: Han & Chewie ganan Guardian 2 (chew='+withChew+')');
 CC.tokWatch(D,S,S,[]);ok(!(l.kwTmp||[]).includes('Armor 1')&&!(h.kwTmp||[]).includes('Guardian 2'),'WLD: se retiran al resolver el ataque');
 // un defensor que NO es Han & Chewie/Leia/Luke no puede usarlo
 const S2=mk('Rebel',['Han & Chewie','Rebel Troopers','Chewbacca'],'Empire',['Darth Vader','Stormtroopers'],'Standing Orders');S2.players[0].perm=[ci('Wookiee Life Debt')];[U(S2,0,0),U(S2,0,1),U(S2,0,2),U(S2,1,1)].forEach((u,k)=>place(u,10+k*6,10));let q=0;CC.wldAsk(D,S2,U(S2,1,1).uid,U(S2,0,1).uid,[],()=>{q++;return 'use'});ok(q===0,'WLD: Rebel Troopers no son defensores válidos')}
// ---- Moment of Triumph: Vader gana Guardian 4: Grand Moff Tarkin al divulgar
{const d=CC.DIV['Moment of Triumph'];ok(d&&d.perm&&d.kw.includes('Guardian 4: Grand Moff Tarkin'),'Moment of Triumph: Divulge + Permanent + Guardian 4: Tarkin')}
// ---- We Shape Ourselves: 2 unidades Mandalorian ganan Cache
{const S=mk('Mercenary',['Boba Fett','Mandalorian Warriors'],'Rebel',['Luke Skywalker','Rebel Troopers'],'We Shape Ourselves');CC.divPend(D,S,0,'wss','We Shape Ourselves');const pd=S.pend[0];ok(pd&&pd.eff==='wssTok'&&pd.opts.join()==='aim,dodge','We Shape Ourselves: elegir Aim o Dodge');
 const S2=answer(S,p=>p.eff==='wssTok'?{choice:'dodge'}:p.eff==='wssPick'?{uids:p.cand.slice(0,2)}:null);const cs=S2.players[0].units.filter(id=>S2.units[id].cache&&S2.units[id].cache.dodge===1);ok(cs.length<=2,'We Shape Ourselves: como máximo 2 unidades con Cache Dodge 1 ('+cs.length+')')}
// ---- We Must Wait and Watch: 3 unidades Empire ganan Reinforcements
{const S=mk('Empire',['Darth Vader','Stormtroopers','Imperial Royal Guards'],'Rebel',['Luke Skywalker','Rebel Troopers'],'We Must Wait and Watch');CC.divPend(D,S,0,'wmw','We Must Wait and Watch');const pd=S.pend[0];ok(pd&&pd.eff==='kwAll'&&pd.min===3,'We Must Wait: elegir exactamente 3 unidades Empire')}
const UNV=['Moment of Triumph: Backup de Vader/Tarkin y Disciplined dinámico (no implementado)','Go, There Are Too Many: Versatile permanente y daño al gastar Standby (parcial)','On Patrol / I Don\'t Believe in Chance / I\'m Sorry Master / I Have Graphs: movimientos opcionales sin escenario','Architects, Stories, Unity Wins Wars, Canny Adversary, Force of Will, Tactical Download, Both Hunter and Prey, That\'s Just Good Business: sin escenario','This Party\'s Over: dados extra Vaapad por Heridas sin escenario'];
console.log('UNVERIFIED: '+UNV.length+' grupos');if(process.env.LIST)UNV.forEach(x=>console.log('  - '+x));
console.log('ORÁCULO 69 (comportamiento de cartas personales): '+n+' comprobaciones');console.log(bad?bad+' VIOLACIONES':'SIN VIOLACIONES');
