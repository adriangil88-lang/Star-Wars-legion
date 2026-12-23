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
// ORÁCULO 30 — Movimiento y terreno (pp.25-29 del reglamento 2026): Standard Move, Dejar el campo, Desplegar, terreno difícil/obstáculo/impasable,
// Climb, atravesar miniaturas, Mover a Melee. Esperados desde el texto (movement_rules.txt) con escenas geométricas propias.
const cs={n:0};const ck=(id,c,m)=>{cs.n++;if(!c)V(id,m)};
const TXT=fs.readFileSync(__dirname+'/movement_rules.txt','utf8').replace(/•/g,' ').replace(/\s+/g,' ');
const must=(id,re)=>ck(id,re.test(TXT),'el texto del reglamento no contiene '+re);
must('X1',/take a Movement Tool of lower or equal Speed of the moving unit/);
must('X2',/Units may not voluntarily end a movement with any of its miniature.s bases partially or fully outside the battlefield/);
must('X3',/it begins or ends a Move with any of its miniatures in di.?cult terrain, or the Movement Tool overlaps a piece of di.?cult terrain, the unit reduces its Speed by 1 to a minimum of 1/);
must('X4',/Impassable terrain completely prevents movement/);
must('X5',/Miniatures can move through and overlap other miniatures during a Move, but they cannot end a Move overlapping other miniatures/);
must('X6',/its Speed becomes 1 during this Move and cannot be increased/);
must('X7',/Miniatures on notched bases may not Climb/);
must('X8',/When an undeployed unit activates, it must Deploy and may not make any action that is not a Move until it Deploys/);
must('X9',/up to height 1 when making a Climb/);
must('X10',/Only Trooper units and Ground Vehicles can make the Standby action/);
must('X11',/Th?e only way a unit can Move or be placed into base contact with an enemy miniature is to Move into Melee/);must('X12',/has at least one weapon with a .{1,4} is Moving or being placed, it can Move into Melee/);
const TOOL=[75,125,175].map(mm=>mm/25.4),RS=27/25.4/2;
const mk=(speed,extra)=>synth(Object.assign({type:'Trooper',size:'small',nmini:1,kw:[],speed,weapons:[{n:'Rifle',rng:'1-3',dice:{white:1}}]},extra||{}));
const poly=(x0,y0,x1,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
const piece=(id,P,h,type,mv)=>({id,poly:P,h,type,mv,cover:'none',blocks:false});
function sc(def,terr,opt){opt=opt||{};return scene(opt.b||0,def,{ex:opt.ex===undefined?60:opt.ex,pre:(T,X)=>{T.terrain=terr||[];if(opt.pre)opt.pre(T,X)}})}
function mv(s,x,y,o){o=o||{};const u=s.T.units[s.X];return ap(s.T,Object.assign({t:'move',p:s.f,uid:s.X,speed:o.speed||1,pos:u.minis.map(m=>({x,y,ang:0}))},o.extra||{}))}
let LASTE='';const okm=r=>{LASTE=r.error||'ok';return !r.error};
if(process.env.DBG){const DX=()=>[piece('dif',poly(11.5,6,12.5,22),0,'area','difficult')];for(const[dx,sp,terr]of[[5,2,[]],[5,2,DX()],[5,3,[]],[4.5,2,DX()],[5.5,2,[]],[5.9,2,[]],[5.5,2,DX()]]){const s=sc(mk(3),terr);const r=mv(s,10+dx,14,{speed:sp});console.log('DBG',dx,sp,terr.length,r.error||'ok')}}
// ---------- M1: longitud de la Herramienta (Standard Move): el líder acaba en contacto con alguna parte de la herramienta ----------
for(const spd of [1,2,3]){const L=TOOL[spd-1]+2*RS;
 for(const[d,exp]of[[L-0.25,true],[L+0.25,false]]){const s=sc(mk(3));if(!s){V('M1','escena');continue}ck('M1',okm(mv(s,10+d,14,{speed:spd}))===exp,'Speed '+spd+' desplazamiento '+d.toFixed(2)+'": '+(exp?'debe permitirse':'debe rechazarse (herramienta '+TOOL[spd-1].toFixed(2)+'")'))}}
// herramienta de Speed superior a la de la unidad
{const s=sc(mk(2));ck('M2',!okm(mv(s,13,14,{speed:3})),'una unidad de Speed 2 no puede usar la herramienta de Speed 3');
 const s2=sc(mk(2));ck('M3',okm(mv(s2,12,14,{speed:1})),'una unidad de Speed 2 puede usar la herramienta de Speed 1')}
// ---------- M4: dejar el campo de batalla ----------
for(const[y,exp]of[[1.5,true],[0.2,false],[-0.3,false]]){const s=sc(mk(2),[],{pre:(T,X)=>{T.units[X].minis.forEach(m=>{m.y=2.2})}});if(!s)continue;ck('M4',okm(mv(s,10,y,{speed:1}))===exp,'peana de 0,53" de radio con centro en y='+y+': '+(exp?'dentro del campo, permitido':'sale del campo, rechazado'))}
// ---------- M5: terreno difícil ----------
const DIF=(x0,x1)=>[piece('dif',poly(x0,6,x1,22),0,'area','difficult')];
{ // la plantilla solapa difícil, la unidad empieza y acaba fuera
 for(const[spd,sp,dx,exp]of[[2,2,5.0,false],[2,2,3.8,true],[3,3,6.6,false],[3,3,5.0,true],[3,3,3.8,true],[3,3,5.9,true],[2,1,3.8,true]]){const s=sc(mk(spd),DIF(11.5,12.5));ck('D1',okm(mv(s,10+dx,14,{speed:sp}))===exp,'Speed '+spd+' desplazamiento '+dx+'" ('+sp+') cruzando terreno difícil: esperado '+(exp?'permitido':'rechazado (−1 Velocidad)')+' motor: '+LASTE)}
 // acaba en difícil
 for(const[sp,dx,exp]of[[2,5.0,false],[2,3.8,true]]){const s=sc(mk(2),DIF(13,17));ck('D2',okm(mv(s,10+dx,14,{speed:sp}))===exp,'acaba en terreno difícil, desplazamiento '+dx+': esperado '+(exp?'permitido':'rechazado')+' motor: '+LASTE)}
 // empieza en difícil
 for(const[sp,dx,exp]of[[2,5.0,false],[2,3.8,true]]){const s=sc(mk(2),DIF(8,11));ck('D3',okm(mv(s,10+dx,14,{speed:sp}))===exp,'empieza en terreno difícil, desplazamiento '+dx+': esperado '+(exp?'permitido':'rechazado')+' motor: '+LASTE)}
 // sin terreno difícil cerca: Speed completa
 {const s=sc(mk(2),DIF(11.5,12.5).map(t=>Object.assign(t,{poly:poly(40,6,41,22)})));ck('D4',okm(mv(s,14.5,14,{speed:2})),'terreno difícil lejos: Speed 2 permitida')}
 // el mínimo es 1 (Speed 1 en terreno difícil sigue pudiendo moverse)
 {const s=sc(mk(1),DIF(8,12));ck('D5',okm(mv(s,12.5,14,{speed:1})),'Speed 1 en terreno difícil: mínimo 1, sigue pudiendo moverse')}}
// ---------- M6: terreno impasable ----------
{const W=[piece('imp',poly(12,8,13,20),30,'obstacle','impassable')];
 ck('I1',!okm(mv(sc(mk(3),W),14.5,14,{speed:2})),'no se puede atravesar terreno impasable');
 ck('I2',!okm(mv(sc(mk(3),W),12.5,14,{speed:2})),'no se puede terminar encima de terreno impasable');
 ck('I3',okm(mv(sc(mk(3),W),11,14,{speed:1})),'moverse sin tocar el terreno impasable es legal');
 const Wlow=[piece('imp2',poly(12,8,13,20),0.2,'obstacle','impassable')];
 ck('I4',!okm(mv(sc(mk(3),Wlow),14.5,14,{speed:2})),'impasable también bloquea cuando es bajo')}
// ---------- M7: obstáculos ----------
{const wall=h=>[piece('ob',poly(12,10,13,18),h,'obstacle','open')];
 ck('O1',okm(mv(sc(mk(3),wall(1.0)),14.5,14,{speed:2})),'obstáculo de 1" (< silueta): Standard Move permitido');
 ck('O2',!okm(mv(sc(mk(3),wall(4)),14.5,14,{speed:2})),'obstáculo de 4" (> silueta): Standard Move no permitido');
 ck('O3',!okm(mv(sc(mk(3),wall(4)),14.5,14,{speed:2,extra:{climb:true}})),'Climb con Speed 2 no permitido (Speed 1 en el Climb)');
 ck('O4',okm(mv(sc(mk(3),wall(4)),13.8,14,{speed:1,extra:{climb:true}})),'Climb de 4" con herramienta de Speed 1: permitido');
 ck('O5',!okm(mv(sc(mk(3),wall(10)),13.8,14,{speed:1,extra:{climb:true}})),'Climb sobre obstáculo de 10" (> altura 1): no permitido');
 // peana con muesca no hace Climb
 {const notch=synth({type:'Ground Vehicle',size:'medium',nmini:1,kw:[],speed:2});const s=sc(notch,wall(4));if(s)ck('O6',!okm(mv(s,13.8,14,{speed:1,extra:{climb:true}})),'peana con muesca no puede hacer Climb')}
 // Climb sin obstáculo = movimiento normal a Speed 1
 {const cr=synth({type:'Creature Trooper',size:'medium',nmini:1,kw:[],speed:2});const s=sc(cr,wall(4));if(s)ck('O6b',!okm(mv(s,13.8,14,{speed:1,extra:{climb:true}})),'Creature Trooper (peana con muesca) no puede hacer Climb')}
 // Climb sin obstáculo = movimiento normal a Speed 1
 ck('O7',okm(mv(sc(mk(3),[]),12.5,14,{speed:1,extra:{climb:true}})),'Climb es un Move a Speed 1')}
// ---------- M8: miniaturas ----------
{const pre=(T,X)=>{const other=T.players[T.units[X].owner].units.find(id=>id!==X&&!T.units[id].defeated);T.units[other].minis.forEach((m,j)=>{m.x=14;m.y=14+j*1.2;m.dead=false});};
 let s=sc(mk(2),[],{pre});ck('F1',s&&!okm(mv(s,14,14,{speed:2})),'no se puede terminar un Move solapando otra miniatura');
 s=sc(mk(2),[],{pre});ck('F2',s&&okm(mv(s,15.5,14,{speed:2})),'sí se puede atravesar otras miniaturas durante el Move: '+LASTE);
 // contacto con enemigo
 const mel=mk(2,{weapons:[{n:'Unarmed',rng:'melee',dice:{black:1}},{n:'Rifle',rng:'1-3',dice:{white:1}}]});
 const gunner=synth({type:'Ground Vehicle',size:'medium',nmini:1,kw:[],speed:2,weapons:[{n:'Cannon',rng:'1-3',dice:{white:1}}]});const melV=synth({type:'Ground Vehicle',size:'medium',nmini:1,kw:[],speed:2,weapons:[{n:'Ram',rng:'melee',dice:{black:1}},{n:'Cannon',rng:'1-3',dice:{white:1}}]});
 const cx=16-2*RS-0.01;
 for(const[nm,d,exp]of[['con arma de Melee',melV,true],['sin arma de Melee',gunner,false]]){const s=scene(0,d,{ex:16});if(!s){V('E0','escena melee');continue}
  const r=mv(s,16-0.984-RS-0.01,14,{speed:2});ck('E1',okm(r)===exp,'unidad '+nm+' mueve a contacto con una miniatura enemiga: '+(exp?'permitido':'rechazado')+' ('+LASTE+')')}}
// ---------- M9: desplegar ----------
{const s=sc(mk(2),[],{pre:(T,X)=>{T.units[X].deployed=false}});if(s){ck('P1',!okm(ap(s.T,{t:'aim',p:s.f,uid:s.X})),'una unidad sin desplegar no puede hacer acciones que no sean Move');
  ck('P2',!okm(ap(s.T,{t:'standby',p:s.f,uid:s.X})),'sin desplegar no puede hacer Standby');
  ck('P3',!okm(mv(s,20,18,{speed:2})),'desplegar en mitad del campo (lejos del borde aliado) no está permitido')}}
D.units.length=BASEN;
UNVERIFIED.length=0;UNVERIFIED.push(
 'Longitud de las herramientas (75/125/175 mm; 69/119/169 mm para peanas con muesca): medidas de componentes físicos, no aparecen en el texto del reglamento.',
 'Alturas de silueta (Small 1,65" / Large 2,707") y «altura 1» de Climb = 6": el reglamento usa plantillas físicas; solo se prueban alturas claramente por debajo (1") y por encima (4", 10").',
 'Movimiento de peanas con muesca (giro previo 90°, alineación con la herramienta, Move parcial vs completo, impedimento por objetos): ver oráculos 16 y 28; la trayectoria curva de la herramienta no se verifica aquí.',
 'Coherencia tras el Move (colocación de las demás miniaturas en Cohesión, bases pegadas en Melee): cubierta por los oráculos 3 y 4.',
 'Despliegue válido (Territorio aliado y borde exacto según misión): solo se comprueba el rechazo de despliegues lejos del borde.',
 'Terreno que solapa parcialmente la peana (altura de apoyo), Jump/Repulsor sobre impasable: oráculos 5 y 9.');
if(process.env.LIST)console.log('UNVERIFIED:\n - '+UNVERIFIED.join('\n - '));
console.log('ORÁCULO 30 Movimiento y terreno (pp.25-29): '+cs.n+' comprobaciones');
if(!viol.length)console.log('SIN VIOLACIONES');else{console.log('VIOLACIONES '+viol.length);const g={};viol.forEach(v=>{const k=v.split(':')[0];(g[k]=g[k]||[]).push(v)});Object.keys(g).forEach(k=>{console.log(' '+k+' ×'+g[k].length);g[k].slice(0,5).forEach(l=>console.log('   '+l.slice(0,230)))})}
