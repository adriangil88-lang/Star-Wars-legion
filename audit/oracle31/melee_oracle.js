// Oráculo 16 (palabras clave de unidad y acciones de carta): Inspire X, Incognito, Primitive, Take Cover X, Repair/Treat X: Capacity Y, Observe X, Distract; expectativas desde el glosario (p.50-70).
const J=require('path').resolve(__dirname,'../../js');const fs=require('fs');
const D=JSON.parse(fs.readFileSync(J+'/../data/data.json'));
const E=require(J+'/testprio.js')(require(J+'/state.js'));
const AT=require(J+'/attack.js');
const UNVERIFIED=[];
const viol=[];const V=(c,m)=>viol.push('«'+c+'»: '+m);let cases=0;
const ui=(n)=>typeof n==='number'?n:D.units.findIndex(u=>u.name.toLowerCase()===n.toLowerCase()&&!u.dup_of&&u.img);
const GEN=[0,6,22,29,34,37,47];
function cmdGame(f0,u0,f1,u1,h0,h1,seed){const S=E.newGame(D,[{faction:f0,units:u0.map(n=>({id:ui(n)})),hand:(h0||GEN).slice()},{faction:f1,units:u1.map(n=>({id:ui(n)})),hand:(h1||GEN).slice()}],seed||3,{});
 for(const p of [0,1])S.players[p].units.forEach((id,k)=>{S.units[id].deployed=true;S.units[id].minis.forEach((m,j)=>{m.x=3+(k%9)*7+j*1.3;m.y=(p?30:6)+Math.floor(k/9)*6;m.ang=0})});S.phase='command';S.sub='select';S.turn=null;S.priority=null;S.pend=[];S.round=1;return S}
const ap=(S,a)=>E.apply(D,S,a);
const ids=(S,p)=>S.players[p].units;
const rankOf=(S,id)=>D.units[S.units[id].def].rank;
const settle=T=>{let g=0;while(T.pend&&T.pend[0]&&g++<8){const q=T.pend[0];const r=ap(T,q.k==='place'?{t:'decide',p:q.p,skip:true}:q.opts?{t:'decide',p:q.p,choice:q.opts.includes('me')?'me':q.opts[0]}:{t:'decide',p:q.p,uids:(q.cand||[]).slice(0,q.max||1)});if(r.error)break;T=r.state}return T};
const play=(S,c0,c1)=>{let R=ap(S,{t:'selectCard',p:0,card:c0});if(R.error)return R;return ap(R.state,{t:'selectCard',p:1,card:c1})};
const clone=o=>JSON.parse(JSON.stringify(o));
const R_SMALL=27/25.4/2;
// ====== escena: X (jugador f, activada, con sus acciones) frente a E (rival, Standby) a distancia exacta ======
function actGame(seed){const S0=cmdGame('Rebel',['Rebel Troopers','Rebel Troopers','Rebel Veterans','Luke Skywalker','AT-RT','Rebel Commandos'],'Empire',['Stormtroopers','Stormtroopers','Scout Troopers','Darth Vader','AT-ST','Snowtroopers'],GEN,GEN,seed||5);
 let T=settle(play(S0,34,47).state);const NOM=p=>{const us=ids(T,p).filter(id=>!T.units[id].defeated);return us.find(id=>rankOf(T,id)==='Commander')||us.find(id=>rankOf(T,id)==='Operative')||us.find(id=>/Trooper/.test(D.units[T.units[id].def].type))};
 for(const p of [T.turn,1-T.turn]){T=settle(T);T=settle(ap(T,{t:'nominate',p,uid:NOM(p)}).state)}
 for(let g=0;g<2;g++){const p=T.turn;const cnt=+/^(\d+)/.exec(D.commands[T.players[p].played].units)[1];const fr=ids(T,p).filter(id=>!T.units[id].defeated&&!T.units[id].order&&!D.units[T.units[id].def].aff);T=settle(ap(T,{t:'issue',p,uids:fr.slice(0,cnt)}).state)}
 return T}
const BASE=[];for(const sd of [5,6,7,8]){const T=actGame(sd);if(T.phase==='activation'&&T.sub==='choose')BASE.push(T)}
if(!BASE.length){console.log('no se pudo construir la partida base');process.exit(2)}
const BASEN=D.units.length;
// Escena: unidad X (activa, orden boca arriba) de un tipo sintético T (clon de «Rebel Troopers» con type/size/kw cambiados) y rival EN
function synth(over,src){const b=D.units.find(u=>u.name===(src||'Rebel Troopers')&&!u.dup_of&&u.img);const s=JSON.parse(JSON.stringify(b));s.name='O28_'+(over.type||'x');Object.assign(s,over);D.units.push(s);return D.units.length-1}
function scene(b,def,opt){opt=opt||{};const T=clone(BASE[b%BASE.length]);const f=T.turn;
 const X=ids(T,f).find(id=>{const u=T.units[id];const d=D.units[u.def];return u.order&&u.order.faceup&&/Trooper$/.test(String(d.type).trim())&&d.nmini>=3&&!d.aff&&!(d.kw||[]).some(k=>/Ready|Scout|Standby|Sentinel|Tempted|Overwatch|Hover/.test(k))});
 const EN=ids(T,1-f).find(id=>{const d=D.units[T.units[id].def];return /^(Trooper)$/.test(String(d.type).trim())&&d.nmini>=3&&d.rank==='Corps'&&!(d.kw||[]).some(k=>/Sentinel|Hover|Ready/.test(k))});
 if(!X||!EN)return null;
 const u=T.units[X];u.tokens.suppression=0;u.def=def;
 const nm=D.units[def].nmini;while(u.minis.length>nm)u.minis.pop();while(u.minis.length<nm)u.minis.push(Object.assign({},u.minis[0],{x:0,y:0}));
 let k=0;for(const id in T.units){const q=T.units[id];if(id===X||id===EN)continue;q.minis.forEach((m,j)=>{m.x=40+(k%8)*3.5;m.y=3+Math.floor(k/8)*4+j*1.2;m.ang=0});k++}
 u.minis.forEach((m,j)=>{m.dead=false;m.x=10+j*(opt.sp||2.2);m.y=14;m.ang=opt.ang||0});
 const en=T.units[EN];en.minis.forEach((m,j)=>{m.dead=false;m.x=(opt.ex!==undefined?opt.ex:30);m.y=14+j*1.15;m.ang=0});
 if(opt.pre)opt.pre(T,X,EN);
 const r=ap(T,{t:'activate',p:f,uid:X});if(r.error)return null;return {T:settle(r.state),X,EN,f}}
// ORÁCULO 31 — Melee, Engaged y Withdraw (pp.30-31 del reglamento 2026 + Melee de la secuencia de ataque).
const cs={n:0};const ck=(id,c,m)=>{cs.n++;if(!c)V(id,m)};
const TXT=fs.readFileSync(__dirname+'/melee_rules.txt','utf8').replace(/•/g,' ').replace(/\s+/g,' ');
const must=(id,re)=>ck(id,re.test(TXT),'el texto del reglamento no contiene '+re);
must('X1',/When two miniatures controlled by opposing players are in base contact, those units are in Melee/);
must('X2',/Only Trooper units can be Engaged\. An Engaged unit cannot make Moves, make Ranged attacks, and cannot be targeted by Ranged attacks/);
must('X3',/To Withdraw, a unit must make a Move action\. Th?e unit.s Speed becomes 1 during this Move action/);
must('X4',/A unit with a Speed of 0 cannot Withdraw\. A unit cannot Move into Melee during an Activation that it Withdraws\. A unit cannot make a Standby action or an attack and Withdraw during the same Activation/);
must('X5',/Miniatures may never Move or be placed in such a way that they would be in base contact with multiple enemy units/);
must('X6',/Miniatures that are not in base contact with an enemy miniature can still contribute dice to an Attack Pool with a Melee weapon if they belong to a unit in Melee\. A Melee weapon cannot be in the same Attack Pool as a non-Melee weapon/);
const RS=27/25.4/2;
const WM={n:'Blade',rng:'melee',dice:{black:2}},WR={n:'Rifle',rng:'1-3',dice:{white:2}};
const mk=(extra)=>synth(Object.assign({type:'Trooper',size:'small',nmini:1,kw:[],speed:2,weapons:[WM,WR]},extra||{}));
const veh=(extra)=>synth(Object.assign({type:'Ground Vehicle',size:'medium',nmini:1,kw:[],speed:2,weapons:[WM,WR]},extra||{}));
// escena: X (activo) y EN (un solo miniatura) en contacto; opcional EN2 y Z
function sc(def,o){o=o||{};const gap=o.gap===undefined?2*RS+0.01:o.gap;
 return scene(0,def,{ex:10+gap+(o.rx||0),pre:(T,X,EN)=>{T.terrain=[];const en=T.units[EN];en.minis.forEach((m,j)=>{if(j>0)m.dead=true});en.minis[0].x=10+gap+(o.rx||0);en.minis[0].y=14;
  const u=T.units[X];u.minis.forEach((m,j)=>{m.x=10-j*1.2;m.y=14});
  if(o.pre)o.pre(T,X,EN)}})}
const rest=(T,X,EN)=>{for(const p of[0,1])for(const id of T.players[p].units)if(id!==X&&id!==EN){const q=T.units[id];q.minis.forEach((m,j)=>{m.x=60+j;m.y=3+(p?25:0)+j*0.1})}};
const att=(s,target,ch,extra)=>ap(s.T,Object.assign({t:'attack',p:s.f,uid:s.X,target,choices:ch},extra||{}));
const mvp=(s,x,y,o)=>{const u=s.T.units[s.X];return ap(s.T,Object.assign({t:'move',p:s.f,uid:s.X,speed:(o&&o.speed)||2,pos:u.minis.map(m=>({x:x,y:y,ang:0}))},(o&&o.extra)||{}))};
let LE='';const okr=r=>{LE=r.error||'ok';return !r.error};
// ---- E1: Engaged (Trooper vs Trooper) ----
{let s=sc(mk(),{pre:rest});if(!s)V('E0','escena');else{
 ck('E1',okr(att(s,s.EN,[{mini:0,weapon:0}])),'unidad Engaged puede atacar cuerpo a cuerpo: '+LE);
 s=sc(mk(),{pre:rest});ck('E2',!okr(att(s,s.EN,[{mini:0,weapon:1}])),'una unidad Engaged no puede hacer ataques a distancia');
 s=sc(mk(),{pre:rest});ck('E3',!okr(mvp(s,10,18,{speed:2})),'una unidad Engaged no puede hacer un Move normal (solo Withdraw)');
 s=sc(mk(),{pre:rest});ck('E4',okr(ap(s.T,{t:'aim',p:s.f,uid:s.X})),'una unidad Engaged puede hacer Aim: '+LE);
 // Mezcla melee + distancia en la misma reserva
 s=sc(mk({nmini:2}),{pre:rest});ck('E5',!okr(att(s,s.EN,[{mini:0,weapon:0},{mini:1,weapon:1}])),'un arma de Melee no puede estar en la misma reserva que un arma no Melee')}}
// ---- E6: una unidad que NO está Engaged puede ser objetivo a distancia; una Engaged no (por terceros) ----
{const shooter=(eng)=>scene(0,mk({nmini:1,weapons:[WR]}),{ex:30,pre:(T,X,EN)=>{T.terrain=[];rest(T,X,EN);const en=T.units[EN];en.minis.forEach((m,j)=>{if(j>0)m.dead=true});en.minis[0].x=22;en.minis[0].y=14;
  if(eng){const z=T.players[T.units[X].owner].units.find(id=>id!==X&&!T.units[id].defeated);const zu=T.units[z];zu.minis.forEach((m,j)=>{m.dead=j>0;m.x=22-2*RS-0.01;m.y=14});T.units[z].def=T.units[z].def;
   const zd=D.units[zu.def];ck('E6setup',/Trooper$/.test(String(zd.type).trim()),'el aliado de la escena es Trooper')}}});
 let s=shooter(false);if(s)ck('E6',okr(att(s,s.EN,[{mini:0,weapon:0}])),'objetivo no Engaged a distancia 12" : '+LE);
 s=shooter(true);if(s)ck('E7',!okr(att(s,s.EN,[{mini:0,weapon:0}])),'una unidad Engaged no puede ser objetivo de un ataque a distancia de un tercero')}
// ---- E8: Vehículos en Melee no están Engaged ----
{let s=sc(veh(),{gap:0.984+RS+0.01,pre:(T,X,EN)=>{rest(T,X,EN);T.units[X].minis.forEach(m=>{m.ang=Math.PI})}});if(!s)V('V0','escena vehículo');else{
 const u=s.T.units[s.X];ck('V1',okr(ap(s.T,{t:'move',p:s.f,uid:s.X,speed:2,pos:u.minis.map(m=>({x:m.x-4,y:m.y,ang:Math.PI}))})),'un Vehículo en Melee no está Engaged: puede hacer un Move normal: '+LE);
 s=sc(veh(),{gap:0.984+RS+0.01,pre:rest});ck('V2',!okr(att(s,s.EN,[{mini:0,weapon:1}])),'un arma a distancia no puede elegirse si el defensor está en Melee con el atacante (p.34)');
 s=sc(veh(),{gap:0.984+RS+0.01,pre:rest});ck('V3',okr(att(s,s.EN,[{mini:0,weapon:0}])),'un Vehículo en Melee ataca cuerpo a cuerpo: '+LE);
 // el Vehículo (no Engaged) puede disparar a otra unidad enemiga a distancia
 s=sc(veh(),{gap:0.984+RS+0.01,pre:(T,X,EN)=>{rest(T,X,EN);const e2=T.players[1-T.units[X].owner].units.find(id=>id!==EN&&!T.units[id].defeated);const q=T.units[e2];q.minis.forEach((m,j)=>{m.dead=j>0});q.minis[0].x=14;q.minis[0].y=20;global.E2V=e2}});ck('V4',okr(att(s,global.E2V,[{mini:0,weapon:1}])),'un Vehículo en Melee (no Engaged) puede disparar a otra unidad enemiga: '+LE)}}
// ---- W: Withdraw ----
{const wd=(s,x,y,sp)=>{const u=s.T.units[s.X];return ap(s.T,{t:'move',p:s.f,uid:s.X,withdraw:true,speed:sp||1,pos:u.minis.map(m=>({x,y,ang:0}))})};
 const L1=75/25.4+2*RS;
 let s=sc(mk({speed:3}),{pre:rest});ck('W1',okr(wd(s,10-(L1-0.3),14)),'Withdraw dentro del alcance de Speed 1: '+LE);
 s=sc(mk({speed:3}),{pre:rest});ck('W2',!okr(wd(s,10-(L1+0.4),14)),'Withdraw con la Velocidad convertida en 1: no puede llegar más lejos que la herramienta de Speed 1');
 s=sc(mk({speed:0}),{pre:rest});ck('W3',!okr(wd(s,8,14)),'una unidad con Speed 0 no puede hacer Withdraw');
 s=sc(mk(),{pre:rest});ck('W4',!okr(wd(s,10+2*RS+0.01-1.0605*Math.cos(Math.PI/6),14+1.0605*Math.sin(Math.PI/6))),'Withdraw que termina todavía en Melee no permitido');
 s=sc(mk(),{pre:rest});{const r1=ap(s.T,{t:'standby',p:s.f,uid:s.X});if(!r1.error){const T2=r1.state;const u=T2.units[s.X];ck('W5',!okr(ap(T2,{t:'move',p:s.f,uid:s.X,withdraw:true,speed:1,pos:u.minis.map(m=>({x:8,y:14,ang:0}))})),'no se puede hacer Standby y Withdraw en la misma activación')}else ck('W5',true,'')}
 s=sc(mk(),{pre:rest});{const r1=wd(s,8,14);if(r1.error)V('W6','Withdraw base: '+r1.error);else{if(process.env.DBG)console.log('DBG',JSON.stringify(r1.state.cur),ap(r1.state,{t:'standby',p:s.f,uid:s.X}).error);ck('W6',!okr(ap(r1.state,{t:'standby',p:s.f,uid:s.X})),'no se puede hacer Standby tras Withdraw en la misma activación')}}
 // Withdraw y luego Move a Melee con otro enemigo
 }
// ---- C: contacto con varias unidades enemigas ----
{const two=(x,y)=>scene(0,mk(),{ex:16,pre:(T,X,EN)=>{T.terrain=[];rest(T,X,EN);const en=T.units[EN];en.minis.forEach((m,j)=>{m.dead=j>0});en.minis[0].x=16;en.minis[0].y=14;
  const e2=T.players[1-T.units[X].owner].units.find(id=>id!==EN&&!T.units[id].defeated);const q=T.units[e2];q.minis.forEach((m,j)=>{m.dead=j>0});q.minis[0].x=16;q.minis[0].y=16;q.minis[0].dead=false}});
 const d=Math.sqrt(1.0615*1.0615-1);let s=two();if(!s)V('C0','escena');else ck('C1',!okr(mvp(s,16-d,15,{speed:2})),'un Move que acaba en contacto con dos unidades enemigas a la vez no es legal');
 s=two();ck('C2',okr(mvp(s,16-1.0615,14,{speed:2})),'contacto con una sola unidad enemiga: legal: '+LE)}
// ---- A: ataque cuerpo a cuerpo y Melee ----
{let s=scene(0,mk(),{ex:22,pre:(T,X,EN)=>{T.terrain=[];rest(T,X,EN);const en=T.units[EN];en.minis.forEach((m,j)=>{m.dead=j>0});en.minis[0].x=22;en.minis[0].y=14}});
 if(s){ck('A1',!okr(att(s,s.EN,[{mini:0,weapon:0}])),'ataque de Melee contra una unidad que no está en Melee con el atacante no es legal');
  s=scene(0,mk(),{ex:22,pre:(T,X,EN)=>{T.terrain=[];rest(T,X,EN);const en=T.units[EN];en.minis.forEach((m,j)=>{m.dead=j>0});en.minis[0].x=22;en.minis[0].y=14}});
  ck('A2',okr(att(s,s.EN,[{mini:0,weapon:1}])),'ataque a distancia (12") legal fuera de Melee: '+LE)}
 // objetivo de Melee: solo la unidad con la que está en Melee
 const mm=scene(0,mk(),{ex:10+2*RS+0.01,pre:(T,X,EN)=>{T.terrain=[];rest(T,X,EN);const en=T.units[EN];en.minis.forEach((m,j)=>{m.dead=j>0});en.minis[0].x=10+2*RS+0.01;en.minis[0].y=14;
  const e2=T.players[1-T.units[X].owner].units.find(id=>id!==EN&&!T.units[id].defeated);const q=T.units[e2];q.minis.forEach((m,j)=>{m.dead=j>0});q.minis[0].x=10;q.minis[0].y=18;q.minis[0].dead=false;global.E2ID=e2}});
 if(mm){ck('A3',!okr(att(mm,global.E2ID,[{mini:0,weapon:0}])),'ataque de Melee contra otra unidad enemiga con la que no está en Melee: rechazado');
  ck('A4',okr(att(mm,mm.EN,[{mini:0,weapon:0}])),'ataque de Melee contra la unidad en Melee: '+LE)}
 // miniaturas sin contacto aportan dados de Melee
 const three=sc(mk({nmini:3}),{pre:(T,X,EN)=>{rest(T,X,EN);T.units[X].minis.forEach((m,j)=>{m.x=10-j*1.1;m.y=14})}});
 if(three)ck('A5',okr(att(three,three.EN,[{mini:0,weapon:0},{mini:1,weapon:0},{mini:2,weapon:0}])),'miniaturas sin contacto con el enemigo aportan dados de Melee si su unidad está en Melee: '+LE)}
// ---- G: desplegar en Melee no es posible; Move into Melee: unidad sin Melee ya probada en oráculo 30 ----
D.units.length=BASEN;
UNVERIFIED.length=0;UNVERIFIED.push(
 'Colocación de las demás miniaturas en contacto tras mover a Melee (pasos 1-3 de «Moving into Melee») y la elección del jugador oponente: no se prueba la posición final de cada miniatura (meleeAdvance usa solo bases circulares).',
 'Unidades con peana con muesca en Melee (Withdraw con giro previo, contacto con bases grandes): ver oráculo 28.',
 'Creature/Heavy: ataque y Withdraw en la misma activación (oráculo 28).',
 'Efectos que colocan miniaturas (Jump, Deployment, ataques que desplazan): no se prueba que cumplan la regla de contacto múltiple.',
 'Standby de unidades Engaged: el texto no lo prohíbe expresamente; no verificado.');
if(process.env.LIST)console.log('UNVERIFIED:\n - '+UNVERIFIED.join('\n - '));
console.log('ORÁCULO 31 Melee, Engaged y Withdraw (pp.30-31): '+cs.n+' comprobaciones');
if(!viol.length)console.log('SIN VIOLACIONES');else{console.log('VIOLACIONES '+viol.length);const g={};viol.forEach(v=>{const k=v.split(':')[0];(g[k]=g[k]||[]).push(v)});Object.keys(g).forEach(k=>{console.log(' '+k+' ×'+g[k].length);g[k].slice(0,5).forEach(l=>console.log('   '+l.slice(0,250)))})}
