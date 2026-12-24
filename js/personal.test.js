// Cartas personales de comandante: ganchos de ataque, fichas y fases
const fs=require('fs');const E=require('./testprio.js')(require('./state.js')),AI=require('./ai.js'),CC=require('./cardcmd.js'),CardFx=require('./cardfx.js'),A=require('./attack.js');
const D=JSON.parse(fs.readFileSync(__dirname+'/../data/data.json'));
const ci=n=>D.commands.find(c=>c.name===n).i,ui=n=>D.units.findIndex(u=>u.name===n&&!u.dup_of);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FALLO',m)}};
const so=ci('Standing Orders');
const place=(u,x,y)=>{u.deployed=true;u.minis.forEach((m,i)=>{m.x=x+(i%3)*1.2;m.y=y+Math.floor(i/3)*1.2;m.ang=0})};
function mk(fac0,us0,fac1,us1,card,card1){const S=E.newGame(D,[{faction:fac0,units:us0.map(n=>({id:ui(n)})),hand:[ci(card),so]},{faction:fac1,units:us1.map(n=>({id:ui(n)})),hand:[ci(card1||'Standing Orders'),so]}],5,{});
 S.players[0].played=ci(card);S.players[1].played=ci(card1||'Standing Orders');S.phase='activation';S.sub='acting';S.turn=0;S.pend=[];return S}
const U=(S,p,i)=>S.units[S.players[p].units[i]];
const drain=R=>{let g=0;while(!R.error&&R.state.pend[0]&&R.state.pend[0].eff==='atkAsk'&&g++<80)R=E.apply(D,R.state,{t:'decide',p:R.state.pend[0].p,choice:R.state.pend[0].opts[0]});return R};
// --- No Escape
{const S=mk('Rebel',['Han & Chewie','Rebel Troopers'],'Empire',['Darth Vader','Stormtroopers'],'Standing Orders','Standing Orders');
 S.players[0].played=ci('Standing Orders');
 const m=mk('Mercenary',['Boba Fett','Mandalorian Hunters'.replace('Mandalorian Hunters','Mandalorian Warriors')],'Empire',['Darth Vader','Stormtroopers'],'No Escape');
 const a=U(m,0,1),d=U(m,1,1);place(a,20,10);place(d,20,13);a.order={rank:'Corps',faceup:true};
 m.cmdRound=[{p:0,card:'No Escape',iss:[a.uid]}];
 ok(CC.noEscapeDef(D,m,a.uid,d.uid),'No Escape: el defensor no gasta Dodge/Surge');
 ok(!CC.noEscapeDef(D,m,d.uid,a.uid),'No Escape: solo el atacante con la carta');}
// --- I Want You to Know Failure
{const S=mk('Empire',['Darth Vader','Stormtroopers'],'Rebel',['Luke Skywalker','Rebel Troopers'],'I Want You to Know Failure');
 const a=U(S,0,1),d=U(S,1,1);place(a,20,10);place(d,20,18);const ev=[];
 d.order={rank:'Corps',faceup:false};CC.atkMods2(D,S,a.uid,d.uid,{},ev);ok((a.tokens.aim||0)===0,'IWYKF: no con Orden boca abajo');
 d.order=null;CC.atkMods2(D,S,a.uid,d.uid,{},ev);ok(a.tokens.aim===1,'IWYKF: gana Aim sin Orden boca abajo');
 d.order={rank:'Corps',faceup:true};CC.atkMods2(D,S,a.uid,d.uid,{},ev);ok(a.tokens.aim===2,'IWYKF: Orden boca arriba cuenta como sin boca abajo')}
// --- Honor and Strength / Pincer
{const S=mk('Mercenary',['Boba Fett','Mandalorian Warriors'],'Empire',['Darth Vader','Stormtroopers'],'Honor and Strength');
 const c=U(S,0,0),w=U(S,0,1),e=U(S,1,1);place(c,20,10);place(w,20,14);place(e,24,10);S.players[0].commander=c.uid;const ev=[];
 const r=CC.atkMods2(D,S,w.uid,e.uid,{},ev);ok(r.upg===2,'Honor and Strength: Mandalorian a Range 2 mejora 2 dados');
 const r2=CC.atkMods2(D,S,e.uid,w.uid,{},[]);ok(r2.down===1,'Honor and Strength: enemigo atacante a Range 1 del Commander empeora 1 dado');
 S.players[0].played=so;S.players[1].played=ci('Honor and Strength');S.players[1].commander=U(S,1,0).uid;place(U(S,1,0),60,10);place(U(S,1,0),50,10);
 const r3=CC.atkMods2(D,S,w.uid,e.uid,{},[]);ok(r3.down===0,'Honor: el atacante lejos del Commander no empeora');
 place(U(S,1,0),22,12);const r4=CC.atkMods2(D,S,w.uid,e.uid,{},[]);ok(r4.down===1,'Honor and Strength: enemigo a Range 1 del Commander empeora 1 dado')}
/*B3*/try{
{const CC=require('./cardcmd.js');const ci2=n=>D.commands.findIndex(c=>c.name===n);
 
 ok(ci2('Moment of Triumph')>=0&&CC.selectBlocked(D,{players:[{}, {}],units:{}},0,ci2('Moment of Triumph'))!==null,'Moment of Triumph no se puede elegir (solo Divulgar)');
 ok(CC.selectBlocked(D,{players:[{},{}],units:{}},0,ci2('We Must Wait and Watch'))!==null,'We Must Wait and Watch solo se Divulga');
 ok(CC.skipMax(D.commands[ci2('Affirmative, General!')])===3,'Affirmative, General!: hasta 3 Órdenes sin emitir');
 ok(CC.isPerm('Wookiee Life Debt')&&CC.isPerm('Go, There Are Too Many...')&&CC.isPerm('Fear Will Keep Them in Line'),'cartas Permanent registradas')}
}catch(e){ok(false,'B3 '+e.message)}
console.log(fails?'FALLOS '+fails:'personal ok');
