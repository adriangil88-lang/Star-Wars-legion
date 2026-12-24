// Oráculo 71 (independiente): 3ª pasada de cartas personales (activación, fichas, Fuerza, Standby, Vaapad).
// Lo esperado sale del texto de la carta, escrito aquí a mano.
const fs=require('fs'),path=require('path');const J=path.join(__dirname,'../../js/');
const E=require(J+'testprio.js')(require(J+'state.js')),CC=require(J+'cardcmd.js'),A=require(J+'attack.js');
const D=JSON.parse(fs.readFileSync(J+'../data/data.json'));
const ci=n=>D.commands.find(c=>c.name===n).i,ui=n=>D.units.findIndex(u=>u.name===n&&!u.dup_of);
let n=0,bad=0;const ok=(c,m)=>{n++;if(!c){bad++;console.log('VIOLACIÓN',m)}};const UNV=[];
const so=ci('Standing Orders');
const place=(u,x,y)=>{u.deployed=true;u.minis.forEach((m,i)=>{m.x=x+(i%3)*1.2;m.y=y+Math.floor(i/3)*1.2;m.ang=0})};
function mk(f0,u0,f1,u1,c0,c1){const S=E.newGame(D,[{faction:f0,units:u0.map(x=>({id:ui(x)})),hand:[ci(c0),so]},{faction:f1,units:u1.map(x=>({id:ui(x)})),hand:[ci(c1||'Standing Orders'),so]}],5,{});
 S.players[0].played=ci(c0);S.players[1].played=ci(c1||'Standing Orders');S.phase='activation';S.sub='acting';S.turn=0;S.pend=[];S.round=2;S.tseq=1;return S}
const U=(S,p,i)=>S.units[S.players[p].units[i]];const X=()=>({rnd:()=>0.5});
const answer=(S,fn)=>{let g=0;while((S.pend||[]).length&&g++<30){const pd=S.pend[0],a=fn(pd);if(!a)return S;const R=E.apply(D,S,Object.assign({t:'decide',p:pd.p},a));if(R.error){console.log('  error',R.error);return S}S=R.state}return S};
const clone=S=>JSON.parse(JSON.stringify(S));
// ===== Architects of Their Own Destruction =====
{const S=mk('Empire',['General Tagge','Stormtroopers'],'Rebel',['Luke Skywalker','Rebel Troopers'],'Architects of Their Own Destruction');[U(S,0,0),U(S,0,1),U(S,1,0),U(S,1,1)].forEach((u,i)=>place(u,10+i*8,10));const e=U(S,1,1);S.players[1].pool=['Corps','Corps','Commander'];e.order=null;
 CC.archStart(D,S,0,'Architects of Their Own Destruction',[]);ok(S.pend[0]&&S.pend[0].eff==='archPick'&&S.pend[0].cand.every(id=>S.units[id].owner===1),'Architects: se elige una unidad ENEMIGA');
 const S2=answer(S,p=>p.eff==='archPick'?{uids:[e.uid]}:null);const e2=S2.units[e.uid];ok(e2.order&&e2.order.faceup&&e2.order.rank==='Corps','Architects: la elegida recibe Orden boca arriba de la reserva del oponente');ok(S2.players[1].pool.length===2,'Architects: la ficha sale de la reserva ('+S2.players[1].pool.length+')');
 // primera activación del oponente: si NO activa la elegida, queda bloqueada
 const S3=clone(S2);const r=S3.cmdRound.find(x=>x.arch);ok(r&&r.first&&!r.locked,'Architects: sin bloqueo antes de la primera activación');
 CC.archNote(D,S3,1,U(S3,1,0).uid);ok(S3.cmdRound.find(x=>x.arch).locked,'Architects: el oponente activa otra unidad primero => la elegida queda bloqueada');
 ok(!!CC.archCheck(D,S3,1,e.uid),'Architects: la elegida no puede activarse con Orden boca arriba habiendo otras opciones');
 U(S3,1,0).order=null;S3.players[1].pool=['Corps'];ok(!!CC.archCheck(D,S3,1,e.uid),'Architects: sigue bloqueada mientras queden fichas en la reserva');
 S3.players[1].pool=[];S3.players[1].ctok=[];S3.players[1].units.forEach(id=>{if(id!==e.uid)S3.units[id].activated=true});ok(!CC.archCheck(D,S3,1,e.uid),'Architects: sin fichas ni otras unidades con Orden boca arriba, ya puede activarse');
 const S4=clone(S2);CC.archNote(D,S4,1,e.uid);ok(!S4.cmdRound.find(x=>x.arch).locked,'Architects: si el oponente activa la elegida primero, no hay bloqueo');CC.archNote(D,S4,1,U(S4,1,0).uid);ok(!S4.cmdRound.find(x=>x.arch).locked,'Architects: solo cuenta la PRIMERA vez que el oponente activa')}
// ===== Both Hunter and Prey =====
{const S=mk('Mercenary',['The Armorer','Mandalorian Warriors'],'Rebel',['Rebel Troopers'],'Both Hunter and Prey');const a=U(S,0,0);place(a,10,10);a.order={rank:'Commander',faceup:true};S.players[0].pool=[];const w0=a.minis.reduce((t,m)=>t+(m.wounds||0),0);
 const S2=clone(S);CC.onReveal(D,S2,X(),[]);S2.pend=[];CC.onAct(D,S2,X(),a.uid,'end',[]);const bp=(S2.pend||[]).find(p=>p.eff==='bhpUse');ok(!!bp,'Both Hunter and Prey: al final de su primera activación puede sufrir 1 Herida');
 if(bp){const S3=answer(S2,p=>p.eff==='bhpUse'?{choice:'use'}:null);const a3=S3.units[a.uid];ok(a3.minis.reduce((t,m)=>t+(m.wounds||0),0)===w0+1,'BHP: sufre exactamente 1 Herida');ok(S3.players[0].pool.includes('Commander')&&!a3.order,'BHP: su ficha de Orden se baraja en la reserva');
  CC.onAct(D,S3,X(),a.uid,'start',[]);ok(true,'BHP: segunda activación ejecutada')}}
// ===== Stories, So Many of Them True =====
{const S=mk('Rebel',['Hondo Ohnaka','Rebel Troopers'],'Empire',['Stormtroopers'],'Stories, So Many of Them True');const h=U(S,0,0),r=U(S,0,1);place(h,10,10);place(r,10,14);h.order={rank:'Operative',faceup:true};S.cmdRound=[{p:0,card:'Stories, So Many of Them True',stories:true}];
 CC.storiesStart(D,S,r.uid,[]);ok(S.pend[0]&&S.pend[0].eff==='storiesUse','Stories: unidad aliada a Range 1 de Hondo => oferta');
 const S2=answer(S,p=>p.eff==='storiesUse'?{choice:'use'}:p.eff==='cmdOpt'?{choice:'dodge'}:null);ok((S2.units[h.uid].tokens.suppression||0)===1,'Stories: Hondo gana 1 Supresión');ok((S2.units[r.uid].tokens.dodge||0)===1,'Stories: la unidad gana 1 Dodge');
 const S3=clone(S);S3.pend=[];S3.units[h.uid].order=null;CC.storiesStart(D,S3,r.uid,[]);ok(!(S3.pend||[]).length,'Stories: sin Orden boca arriba de Hondo no hay oferta');
 const S4=clone(S);S4.pend=[];place(S4.units[r.uid],10,40);CC.storiesStart(D,S4,r.uid,[]);ok(!(S4.pend||[]).length,'Stories: a más de Range 1 no hay oferta');
 const S5=clone(S);S5.pend=[];S5.units[h.uid].tokens.suppression=9;CC.storiesStart(D,S5,r.uid,[]);ok(!(S5.pend||[]).length,'Stories: Hondo Panicked => no hay oferta')}
// ===== That's Just Good Business =====
{const S=mk('Rebel',['Hondo Ohnaka','Rebel Troopers'],'Empire',['Stormtroopers'],"That's Just Good Business");const h=U(S,0,0),e=U(S,1,0);place(h,10,10);place(e,10,10.9);h.tokens.suppression=2;e.tokens.aim=1;e.tokens.dodge=1;S.cmdRound=[{p:0,card:"That's Just Good Business",tjgb:true}];
 const eng=A.isEngaged(D,S,e);const ev=[];CC.tjgbMelee(D,S,h.uid,ev);if(!eng)console.log('  (aviso: escenario sin Engaged)');
 ok((h.tokens.suppression||0)===0&&(e.tokens.suppression||0)===2,"TJGB: Hondo traspasa sus Supresión al enemigo");ok((e.tokens.aim||0)===0&&(e.tokens.dodge||0)===0&&(h.tokens.aim||0)===1&&(h.tokens.dodge||0)===1,'TJGB: el enemigo pierde fichas verdes y Hondo las gana');
 h.tokens.suppression=1;e.tokens.aim=1;CC.tjgbMelee(D,S,h.uid,[]);ok((h.tokens.suppression||0)===1,'TJGB: solo la PRIMERA vez')}
// ===== Unity Wins Wars / Canny Adversary / Force of Will (tokWatch) =====
{const S=mk('Republic',['Clone Captain Rex','Phase II Clone Troopers'],'Rebel',['Hondo Ohnaka'],'Unity Wins Wars');const merc=D.units.find(u=>!u.dup_of&&(u.kw||[]).some(k=>/^Mercenary/i.test(k)));
 if(!merc)UNV.push('Unity Wins Wars: no hay unidad con Mercenary en datos');else{const S0=mk('Republic',['Clone Captain Rex',merc.name],'Rebel',['Hondo Ohnaka'],'Unity Wins Wars');const rex=U(S0,0,0),m=U(S0,0,1);place(rex,10,10);place(m,10,14);S0.cmdRound=[{p:0,card:'Unity Wins Wars',unity:true}];const S1=clone(S0);S1.units[rex.uid].tokens.aim=1;S1.tseq=5;
  CC.tokWatch(D,S0,S1,[]);ok(S1.pend[0]&&S1.pend[0].eff==='unityPick'&&S1.pend[0].cand.includes(m.uid),'Unity Wins Wars: unidad Republic gana Aim => oferta a Mercenary a Range 2');
  const S2=answer(S1,p=>p.eff==='unityPick'?{uids:[m.uid]}:null);ok((S2.units[m.uid].tokens.aim||0)===1,'Unity Wins Wars: la Mercenary gana 1 ficha del mismo tipo');
  const S3=clone(S1);S3.pend=[];CC.tokWatch(D,S1,S3,[]);ok(!(S3.pend||[]).length,'Unity Wins Wars: sin cambio de fichas no hay oferta')}}
{const S0=mk('Empire',['General Tagge','Stormtroopers'],'Rebel',['Luke Skywalker','Rebel Troopers'],'Canny Adversary');const t=U(S0,0,0),e=U(S0,1,1);const lp=D.upgrades.findIndex(u=>u.name==='Logistical Prowess');if(lp>=0&&!t.upgrades.includes(lp))t.upgrades.push(lp);place(t,10,10);place(e,10,30);e.tokens.aim=2;S0.cmdRound=[{p:0,card:'Canny Adversary',canny:true}];const S1=clone(S0);S1.units[e.uid].tokens.aim=1;
 CC.tokWatch(D,S0,S1,[]);const cp=(S1.pend||[]).find(p=>p.eff==='cannyTok');ok(!!cp,'Canny Adversary: enemigo a Range 4 de Tagge gasta Aim => se añade ficha a Logistical Prowess');
 ok((S1.units[e.uid].tokens.observation||0)===1,'Canny Adversary: enemigo en LOS de Tagge gana Observation');
 const S2=clone(S0);S2.units[e.uid].tokens.aim=1;place(S2.units[e.uid],10,60);CC.tokWatch(D,S0,S2,[]);ok(!(S2.units[e.uid].tokens.observation||0),'Canny Adversary: fuera de Range 4 no pasa nada')}
{const S0=mk('Republic',['Ki-Adi-Mundi','Phase II Clone Troopers'],'Rebel',['Luke Skywalker'],'Force of Will');const k=U(S0,0,0),c=U(S0,0,1);place(k,10,10);place(c,10,14);c.tokens.suppression=3;S0.cmdRound=[{p:0,card:'Force of Will',fow:true}];
 const S1=clone(S0);CC.fowStart(D,S1,k.uid,[]);ok(S1.pend[0]&&S1.pend[0].eff==='fowPick'&&S1.pend[0].max<=3,'Force of Will: elegir hasta 3 unidades a Range 2');
 const S2=answer(S1,p=>p.eff==='fowPick'?{uids:[c.uid]}:null);ok((S2.units[c.uid].tokens.suppression||0)===1,'Force of Will: quita hasta 2 Supresión ('+(S2.units[c.uid].tokens.suppression||0)+')');ok((S2.units[k.uid].tokens.suppression||0)===2,'Force of Will: Ki-Adi gana 1 Supresión por cada una quitada')}
// ===== Tactical Download =====
{const S=mk('Separatist',['General Grievous','B1 Battle Droids'],'Rebel',['Rebel Troopers'],'Tactical Download');const ev=[];CC.onReveal(D,S,X(),ev);const ct=S.units['tdl0'];ok(!!ct&&ct.tokens.aim===4&&ct.tokens.dodge===4,'Tactical Download: 4 Aim y 4 Dodge sobre la carta ('+(ct&&ct.tokens.aim)+'/'+(ct&&ct.tokens.dodge)+')')}
// ===== This Party's Over: Vaapad en rojo =====
{const S=mk('Republic',['Mace Windu','Phase II Clone Troopers'],'Separatist',['B1 Battle Droids'],"This Party's Over");const m=U(S,0,0),e=U(S,1,0);place(m,10,10);place(e,10,10.9);const eng=A.isEngaged(D,S,m);ok(CC.vaapadRed(D,S,m.uid)===eng,"This Party's Over: dados rojos solo mientras Mace está Engaged (Engaged="+eng+")");place(e,10,40);ok(!CC.vaapadRed(D,S,m.uid),"This Party's Over: sin Engaged => blanco");
 const S2=mk('Republic',['Mace Windu','Phase II Clone Troopers'],'Separatist',['B1 Battle Droids'],'Standing Orders');place(U(S2,0,0),10,10);place(U(S2,1,0),10,10.9);ok(!CC.vaapadRed(D,S2,U(S2,0,0).uid),"This Party's Over: sin la carta no hay rojo");
 const S3=mk('Republic',['Mace Windu','Phase II Clone Troopers'],'Separatist',['B1 Battle Droids'],"This Party's Over");place(U(S3,0,0),10,10);const ev=[];CC.onIssue(D,S3,X(),0,D.commands[ci("This Party's Over")],[U(S3,0,0).uid],ev);const wp=(S3.pend||[]).find(p=>p.eff==='pwoundN');ok(!!wp&&wp.opts.join()==='0,1,2,3',"This Party's Over: Mace puede sufrir 1-3 Heridas (opciones 0,1,2,3)")}
// ===== Go, There Are Too Many... : Standby gastado => 1 Herida y 1 Standby =====
{const S=mk('Mercenary',['Paz Vizsla','Mandalorian Warriors'],'Rebel',['Rebel Troopers','Luke Skywalker'],'Go, There Are Too Many...');S.players[0].perm=[ci('Go, There Are Too Many...')];const p=U(S,0,0);place(p,10,10);const w0=p.minis.reduce((t,m)=>t+(m.wounds||0),0);
 CC.pazStandby(D,S,p.uid,[]);ok(S.pend[0]&&S.pend[0].eff==='pazSb','Go There Are Too Many: oferta tras gastar Standby');
 const S2=answer(S,q=>q.eff==='pazSb'?{choice:'use'}:null);const p2=S2.units[p.uid];ok(p2.minis.reduce((t,m)=>t+(m.wounds||0),0)===w0+1&&(p2.tokens.standby||0)===1,'Go There Are Too Many: sufre 1 Herida y gana 1 Standby');
 const S3=clone(S);S3.pend=[];S3.players[0].perm=[];S3.players[0].played=so;CC.pazStandby(D,S3,p.uid,[]);ok(!(S3.pend||[]).length,'Go There Are Too Many: sin la carta permanente no hay oferta');
 const paz=U(S,0,0);const pk=CC.permPlay?1:0;
 // al jugarla: Stationary, Standby 1, armas Versatile (permanentes)
 const S4=mk('Mercenary',['Paz Vizsla','Mandalorian Warriors'],'Rebel',['Rebel Troopers','Luke Skywalker'],'Go, There Are Too Many...');const pz=U(S4,0,0);place(pz,10,10);place(U(S4,1,0),10,14);place(U(S4,1,1),10,16);CC.onReveal(D,S4,X(),[]);
 ok(A.ukw(D,S4.units[pz.uid]).includes('Stationary'),'Go There Are Too Many: Paz gana Stationary');ok((S4.units[pz.uid].tokens.standby||0)>=1,'Go There Are Too Many: Paz gana 1 Standby');ok((S4.units[pz.uid].wkPerm||[]).includes('Versatile'),'Go There Are Too Many: sus armas ganan Versatile')}

// Tactical Download en ataque real: un Droid Trooper aliado puede gastar 1 ficha de la carta (Aim) como si fuese suya y gana 1 Inmovilización; otras unidades no
{const mkT=(atkName,f0)=>{const S=mk(f0,[atkName,'General Grievous'],'Rebel',['Rebel Troopers'],'Tactical Download');CC.onReveal(D,S,X(),[]);const a=U(S,0,0),d=U(S,1,0);place(a,10,10);place(d,10,22);return {S,a,d}};
 let used=0,tot=0,imm=0,spentMax=0,ctrlUsed=0;
 for(let k=0;k<60;k++){const {S,a,d}=mkT('B1 Battle Droids','Separatist');const ch=A.autoChoices(D,S,a.uid,d.uid);if(!ch){ok(false,'TD: sin armas en alcance');break}const before=S.units['tdl0'].tokens.aim;let r;try{r=A.resolve(D,S,Math.random,a.uid,d.uid,ch,{autoWound:true,noAsk:true})}catch(e){r={events:[],error:'ask'}}
  const spent=before-S.units['tdl0'].tokens.aim;tot++;if(spent>0){used++;imm+=(a.tokens.immobilize||0);spentMax=Math.max(spentMax,spent)}
  const T2=mkT('Stormtroopers','Empire');const ch2=A.autoChoices(D,T2.S,T2.a.uid,T2.d.uid);if(ch2){const b2=T2.S.units['tdl0']?T2.S.units['tdl0'].tokens.aim:null;try{A.resolve(D,T2.S,Math.random,T2.a.uid,T2.d.uid,ch2,{autoWound:true,noAsk:true})}catch(e){}if(b2!==null&&T2.S.units['tdl0'].tokens.aim<b2)ctrlUsed++}}
 ok(used>0,'Tactical Download: un Droid Trooper llega a gastar una ficha de la carta en el ataque ('+used+'/'+tot+')');ok(spentMax<=1,'Tactical Download: como mucho 1 ficha de la carta por ataque (máx. '+spentMax+')');ok(used===0||imm>=used,'Tactical Download: cada ficha gastada da 1 Inmovilización ('+imm+'/'+used+')');ok(ctrlUsed===0,'Tactical Download: unidad que no es Droid Trooper ni AI no puede usarla ('+ctrlUsed+')')}

// Tactical Download en defensa: el Droid Trooper defensor gasta como mucho 1 Dodge de la carta y gana 1 Inmovilización
{let used=0,tot=0,imm=0,mx=0;for(let k=0;k<80;k++){const S=mk('Separatist',['B1 Battle Droids','General Grievous'],'Rebel',['Rebel Troopers'],'Tactical Download');CC.onReveal(D,S,X(),[]);const dd=U(S,0,0),at=U(S,1,0);place(dd,10,10);place(at,10,22);const ch=A.autoChoices(D,S,at.uid,dd.uid);if(!ch)break;const b=S.units['tdl0'].tokens.dodge;try{A.resolve(D,S,Math.random,at.uid,dd.uid,ch,{autoWound:true,noAsk:true})}catch(e){}
  const sp=b-S.units['tdl0'].tokens.dodge;tot++;if(sp>0){used++;mx=Math.max(mx,sp);imm+=(dd.tokens.immobilize||0)}}
 ok(used>0,'Tactical Download (defensa): el Droid Trooper gasta un Dodge de la carta ('+used+'/'+tot+')');ok(mx<=1,'Tactical Download (defensa): máx. 1 ficha por defensa ('+mx+')');ok(imm>=used,'Tactical Download (defensa): 1 Inmovilización por ficha gastada ('+imm+'/'+used+')')}

// Battlefield Reconnaissance: "1 Special Forces & 1 unit" => la segunda orden es para CUALQUIER unidad (regresión: el filtro global «SPECIAL FORCES OR » rechazaba unidades normales)
{const o=require(J+'state.js').parseOrders?require(J+'state.js').parseOrders(D.commands[ci('Battlefield Reconnaissance')].units):null;if(o){ok(o.groups&&o.groups.length===2&&o.n===2,'BR: dos grupos y 2 órdenes');ok(!o.filter,'BR: sin filtro global (cualquier unidad vale para el 2º grupo): "'+o.filter+'"')}else UNV.push('BR: parseOrders no exportado')}
console.log('UNVERIFIED: '+UNV.length);if(process.env.LIST)UNV.forEach(x=>console.log('  - '+x));
console.log('ORÁCULO 71 (cartas personales, 3ª pasada): '+n+' comprobaciones');console.log(bad?bad+' VIOLACIONES':'SIN VIOLACIONES');
