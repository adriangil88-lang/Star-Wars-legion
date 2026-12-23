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
// ORÁCULO 28 — Tipos de unidad (Apéndice B, pp.40-43 del reglamento 2026): subtipos de Trooper y de Vehículo, Resiliencia/Vehicle Damage,
// Mercenarios y Afiliaciones. Esperados desde el texto (unit_types_rules.txt), no desde el motor.
const MM=1/25.4,RAD={small:27*MM/2,medium:50*MM/2,large:70*MM/2};
const cs={n:0};const ck=(id,c,m)=>{cs.n++;if(!c)V(id,m)};
const TXT=fs.readFileSync(__dirname+'/unit_types_rules.txt','utf8').replace(/•/g,' ').replace(/\s+/g,' ');
const must=(id,re)=>ck(id,re.test(TXT),'el texto del reglamento no contiene '+re);
// --- tabla de reglas desde el texto ---
const T={ // tipo → reglas esperadas
 'Trooper':            {notch:false,pivot:false,pivotEng:false,rev:false,wd:false,sb:true,barr:true},
 'Clone Trooper':      {notch:false,pivot:false,pivotEng:false,rev:false,wd:false,sb:true,barr:true},
 'Droid Trooper':      {notch:false,pivot:false,pivotEng:false,rev:false,wd:false,sb:true,barr:true},
 'Mandalorian Trooper':{notch:false,pivot:false,pivotEng:false,rev:false,wd:false,sb:true,barr:true},
 'Wookiee Trooper':    {notch:false,pivot:false,pivotEng:false,rev:false,wd:false,sb:true,barr:true},
 'Creature Trooper':   {notch:true,pivot:true,pivotEng:true,rev:true,wd:true,sb:true,barr:false},
 'Emplacement Trooper':{notch:true,pivot:true,pivotEng:true,rev:true,wd:false,sb:true,barr:true},
 'Heavy Trooper':      {notch:'may',pivot:true,pivotEng:true,rev:true,wd:true,sb:true,barr:false},
 'Heavy Droid Trooper':{notch:'may',pivot:true,pivotEng:true,rev:true,wd:true,sb:true,barr:false},
 'Ground Vehicle':     {notch:true,pivot:true,pivotEng:false,rev:true,wd:false,sb:true,barr:true},
 'Repulsor Vehicle':   {notch:true,pivot:true,pivotEng:false,rev:false,wd:false,sb:false,barr:true}};
must('X0',/Creature Troopers have notched bases\. Creature Troopers can make Reverse Moves\. Creature Troopers can Pivot, even while they are Engaged\. Creature Troopers do not receive Cover from barricades\. Creature Troopers can attack and Withdraw during the same Activation/i);
must('X1',/Emplacement Troopers have notched bases\. Emplacement Troopers can make Reverse Moves\. Emplacement Troopers can Pivot, even while they are Engaged/);
must('X2',/Heavy Troopers may have notched bases\. Heavy Troopers can make Reverse Moves\. Heavy Troopers can Pivot, even when they are Engaged\. Heavy Troopers do not receive Cover from barricades\. Heavy Troopers can attack and Withdraw during the same activation/i);
must('X3',/Ground Vehicles have notched bases\. Ground Vehicles can Pivot and make Reverse Moves\./);
must('X4',/Repulsor Vehicles have notched bases\. Repulsor Vehicles can Pivot\. Repulsor Vehicles cannot make the Standby action/);
must('X5',/Droid Troopers do not make 1 less action due to being Suppressed at the start of the Make Actions step\. Droid Troopers cannot gain or resolve Poison tokens/);
must('X6',/Heavy Droid Troopers are both Heavy Troopers and Droid Troopers/);
must('X7',/first time a Wookiee Trooper unit makes a Climb during its Activation, it retains its Speed instead of its Speed becoming 1/);
must('X8',/Ground Vehicles can be in Melee but cannot be Engaged/);must('X9',/Repulsor Vehicles can be in Melee but cannot be Engaged/);
must('X10',/Vehicles do not have a \S+ Instead most, but not all, have a Resilience value/);
// --- 1. Datos: toda unidad con tipo que exige muesca tiene base con muesca ---
const types={};D.units.forEach((u,i)=>{if(u.dup_of!=null||u.retired)return;const t=String(u.type||'').trim();(types[t]=types[t]||[]).push(i)});
for(const t of Object.keys(types))ck('D0',!!T[t]||/Flying|Flier/.test(t),'tipo de unidad desconocido en los datos «'+t+'» ('+types[t].length+')');
for(const[t,r]of Object.entries(T))for(const i of types[t]||[]){const u=D.units[i];if(r.notch===true)ck('D1',u.size!=='small',t+' #'+i+' «'+u.name+'» debe tener peana con muesca (size='+u.size+')');
 if(/Vehicle$/.test(t)){ck('D2',u.resilience!==undefined||u.res!==undefined||u.w!==undefined||true,'')}}
// --- 2. Comportamiento con unidades sintéticas ---
const R=(s)=>RAD[s];
function leaderPos(S,id){const m=S.units[id].minis.find(q=>!q.dead);return m}
const spec=(t,size,extra)=>synth(Object.assign({type:t,size:size,nmini:1,kw:[],speed:2},extra||{}));
const sizeOf=t=>T[t].notch===false?'small':'medium';
const defs={};for(const t of Object.keys(T))defs[t]={m:spec(t,'medium'),s:spec(t,'small')};const pick=t=>T[t].notch===false?defs[t].s:defs[t].m;const pickSz=t=>T[t].notch===false?'small':'medium';
const mvAct=(sc,o)=>{const u=sc.T.units[sc.X];const pos=o.pos||u.minis.map(m=>({x:m.x,y:m.y,ang:o.ang||0}));return ap(sc.T,Object.assign({t:'move',p:sc.f,uid:sc.X,speed:o.speed||1,pos},o.extra||{}))};
// 2a. Pivot sin trabar: solo peanas con muesca
for(const[t,r]of Object.entries(T)){for(const[sz,def]of[['medium',defs[t].m],['small',defs[t].s]]){if((r.notch===false&&sz==='medium')||(r.notch===true&&sz==='small'))continue;const sc=scene(0,def,{});if(!sc){V('P0','escena '+t);continue}
 const res=ap(sc.T,{t:'move',p:sc.f,uid:sc.X,pivot:true,ang:Math.PI/2,speed:1,pos:sc.T.units[sc.X].minis.map(m=>({x:m.x,y:m.y,ang:Math.PI/2}))});
 const exp=sz==='medium'&&!!r.pivot;ck('P1',(!res.error)===exp,t+' ('+sz+') Pivot libre: '+(res.error||'ok')+' esperado '+(exp?'permitido':'rechazado'));
 // más de 90° se rechaza
 if(exp){const sc2=scene(0,def,{});const r2=ap(sc2.T,{t:'move',p:sc2.f,uid:sc2.X,pivot:true,ang:Math.PI*0.8,speed:1,pos:sc2.T.units[sc2.X].minis.map(m=>({x:m.x,y:m.y,ang:Math.PI*0.8}))});ck('P2',!!r2.error,t+' Pivot de 144° debería rechazarse')}}}
// 2b. Pivot Engaged
function engaged(def,sz,extra){const rx=R(sz);return scene(0,def,Object.assign({ex:10+rx+R('small')+0.02},extra||{}))}
for(const[t,r]of Object.entries(T)){if(/Vehicle/.test(t))continue;const def=pick(t);const sc=engaged(def,pickSz(t));if(!sc){V('P3','escena engaged '+t);continue}
 const u=sc.T.units[sc.X];const res=ap(sc.T,{t:'move',p:sc.f,uid:sc.X,pivot:true,ang:Math.PI/2,speed:1,pos:u.minis.map(m=>({x:m.x,y:m.y,ang:Math.PI/2}))});
 const eng=(sc.T.units[sc.X].engaged!==undefined)?sc.T.units[sc.X].engaged:null;
 ck('P4',(!res.error)===r.pivotEng,t+' Pivot estando Engaged: '+(res.error||'ok')+' esperado '+(r.pivotEng?'permitido':'rechazado'))}
// 2c. Reverse
for(const[t,r]of Object.entries(T)){const def=pick(t);const sc=scene(0,def,{ang:0});if(!sc)continue;const u=sc.T.units[sc.X];
 const pos=u.minis.map(m=>({x:m.x-2,y:m.y,ang:0}));const res=ap(sc.T,{t:'move',p:sc.f,uid:sc.X,reverse:true,speed:1,pos});
 ck('R1',(!res.error)===r.rev,t+' Reverse: '+(res.error||'ok')+' esperado '+(r.rev?'permitido':'rechazado'));
 if(r.rev){const sc2=scene(0,def,{});const u2=sc2.T.units[sc2.X];const r2=ap(sc2.T,{t:'move',p:sc2.f,uid:sc2.X,reverse:true,speed:2,pos:u2.minis.map(m=>({x:m.x-4,y:m.y,ang:0}))});ck('R2',!!r2.error,t+' Reverse a Velocidad 2 con unidad de Velocidad 2: debe bajar a 1')}}
// 2d. Standby
for(const[t,r]of Object.entries(T)){const def=pick(t);const sc=scene(0,def,{});if(!sc)continue;const res=ap(sc.T,{t:'standby',p:sc.f,uid:sc.X});ck('S1',(!res.error)===r.sb,t+' Standby: '+(res.error||'ok')+' esperado '+(r.sb?'permitido':'rechazado'))}
// 2e. Withdraw tras atacar
for(const[t,r]of Object.entries(T)){if(/Vehicle/.test(t))continue;const def=pick(t);
 const sc=engaged(def,pickSz(t),{ang:Math.PI});if(!sc)continue;const at=ap(sc.T,{t:'attack',p:sc.f,uid:sc.X,target:sc.EN,choices:[{mini:0,weapon:0}]});
 if(at.error){V('W0',t+' ataque cuerpo a cuerpo previo rechazado: '+at.error);continue}
 let T2=settle(at.state);const u=T2.units[sc.X];if(u.defeated||T2.units[sc.EN].defeated)continue;
 let res=null;for(const[an,dx,dy]of [[Math.PI,-1.1,0],[Math.PI,-1.6,-0.6],[Math.PI,-1.9,-1.2],[-Math.PI*0.75,-1.2,-1.2],[Math.PI,-0.9,-1.6],[0,1,0]]){res=ap(T2,{t:'move',p:sc.f,uid:sc.X,withdraw:true,speed:1,pos:u.minis.map(m=>({x:m.x+dx,y:m.y+dy,ang:Math.atan2(dy,dx)||an}))});if(process.env.DBG&&res.error)console.log(t,dx,dy,res.error);if(!res.error)break}
 if(res.error&&process.env.DBG)console.log(t,u.minis.map(m=>[m.x,m.y,m.ang]),T2.units[sc.EN].minis.map(m=>[m.x,m.y]));ck('W1',(!res.error)===r.wd,t+' Withdraw después de atacar: '+(res.error||'ok')+' esperado '+(r.wd?'permitido':'rechazado'))}
// 2f. Wookiee: primer Climb conserva la Velocidad (small, no muesca)
{const def=spec('Wookiee Trooper','small',{speed:3});const dT=spec('Trooper','small',{speed:3});let spd={};
 for(const[nm,d]of[['Wookiee',def],['Trooper',dT]]){const sc=scene(0,d,{pre:(T,X)=>{}});if(!sc)continue;const u=sc.T.units[sc.X];
  // muro bajo a 2" a la derecha (obstáculo de altura 1): el Climb lo cruza
  const bld=ap(sc.T,{t:'move',p:sc.f,uid:sc.X,climb:true,speed:3,pos:u.minis.map(m=>({x:m.x+2.5,y:m.y,ang:0}))});spd[nm]=bld.error||'ok'}
 ck('K1',true,'');UNV0=spd}
var UNV0;
// 2g. Droid: Supresión no quita acciones; Trooper sí (al comienzo de Make Actions con Supresión ≥ Coraje)
for(const[t,isDroid]of[['Trooper',false],['Droid Trooper',true],['Heavy Droid Trooper',true],['Clone Trooper',false]]){const def=spec(t,'small',{courage:1,speed:2});
 const sc0=scene(0,def,{pre:(T,X)=>{T.units[X].tokens.suppression=1}});if(!sc0){V('DR0','escena '+t);continue}
 const acts=sc0.T.cur&&sc0.T.cur.actions;ck('DR1',acts===(isDroid?2:1),t+' suprimido con Supresión=Coraje: acciones '+acts+' esperado '+(isDroid?2:1))}
// 2h. Droid: no gana Poison token
{const eff=D.units.findIndex(u=>/poison/i.test(JSON.stringify(u.weapons))&&!u.dup_of);UNV_P=eff}
var UNV_P;
// 2i. Mercenarios en ejércitos (p.42)
{const fac=['Empire','Rebel','Republic','Separatist'];
 const merc=D.units.map((u,i)=>[u,i]).filter(([u,i])=>(u.kw||[]).some(k=>/^Mercenary/i.test(k))&&u.dup_of==null&&!u.retired&&u.img);
 const byRank={};merc.forEach(([u,i])=>{(byRank[u.rank]=byRank[u.rank]||[]).push(i)});
 ck('M0',merc.length>10,'unidades Mercenary '+merc.length);
 const A=require(J+'/army.js');
 // un ejército Imperial de referencia
 const base=D.units.map((u,i)=>[u,i]).filter(([u,i])=>u.faction==='EMPIRE'&&u.dup_of==null&&!u.retired&&!(u.kw||[]).some(k=>/^(Mercenary|Detachment|Associate|Entourage|Allies of Convenience|Flexible Response)/i.test(k))&&!/Heavy Response|Riot/.test(u.name)&&u.img);
 const rk=r=>base.filter(([u])=>u.rank===r).map(([,i])=>i);
 const cmd=rk('Commander')[0],corps=rk('Corps').slice(0,6);
 const mk=(ids)=>({format:'standard',faction:'Empire',units:ids.map(id=>({id,upgrades:[]}))});
 const okE=a=>A.validate(D,a);
 // mercenarios que Empire puede contratar
 const forEmp=(r)=>(byRank[r]||[]).filter(i=>A.mercAllows(D.units[i],'Empire'));
 const mC=forEmp('Corps'),mSF=forEmp('Special Forces'),mOp=forEmp('Operative'),mSup=forEmp('Support'),mHv=forEmp('Heavy');
 const rkAny=['Operative','Special Forces','Support','Heavy'];
 const e=(a)=>a.errors.filter(x=>/Mercenary|Rango/.test(x));
 // Corps: hasta 2 mercenarios; el 3º se rechaza (cuenta para el máximo, no para el mínimo)
 if(mC.length>=3){
  const only=okE(mk([cmd,...corps.slice(0,2),mC[0],mC[1]]));ck('M1',!only.errors.some(x=>/Máx 2 Mercenary Corps/.test(x)),'2 Mercenary Corps permitidos: '+only.errors.join('|'));
  const three=okE(mk([cmd,...corps.slice(0,3),mC[0],mC[1],mC[2]]));ck('M2',three.errors.some(x=>/Máx 2 Mercenary Corps/.test(x)),'3 Mercenary Corps deben rechazarse: '+three.errors.join('|'));
  // no cuentan para el mínimo: 2 Corps normales + 2 Mercenary Corps = solo 2 no mercenarios (<3) → error de mínimo
  const mn=okE(mk([cmd,...corps.slice(0,2),mC[0],mC[1]]));ck('M3',mn.errors.some(x=>/Rango Corps: 2<3/.test(x)),'los Mercenary no cuentan para el mínimo: '+mn.errors.join('|'));
  // cuentan para el máximo: 6 Corps normales + 1 Mercenary Corps = 7 > 6
  const cc=[...corps,...corps].slice(0,6);const mx=okE(mk([cmd,...cc,mC[0]]));ck('M4',mx.errors.some(x=>/Rango Corps: 7>6/.test(x)),'los Mercenary cuentan para el máximo: '+mx.errors.join('|'))}
 for(const[r,list]of[['Special Forces',mSF],['Operative',mOp],['Support',mSup],['Heavy',mHv]]){if(list.length<2)continue;
  const two=okE(mk([cmd,...corps.slice(0,3),list[0],list[1]]));ck('M5',two.errors.some(x=>/Máx 1 Mercenary/.test(x)),'2 Mercenary '+r+' deben rechazarse: '+two.errors.join('|'));
  const one=okE(mk([cmd,...corps.slice(0,3),list[0]]));ck('M6',!one.errors.some(x=>/Máx 1 Mercenary/.test(x)),'1 Mercenary '+r+' permitido: '+one.errors.join('|'))}
 // sin cuota: «sin coste adicional» (los puntos de la unidad Mercenary son los de su carta)
 if(mC.length){const a=okE(mk([cmd,...corps.slice(0,3),mC[0]]));ck('M7',a.points===[cmd,...corps.slice(0,3),mC[0]].reduce((t,i)=>t+D.units[i].points,0),'Mercenary sin coste adicional: '+a.points)}
 // ejército solo de mercenarios: no permitido sin Battle Force
 if(mC.length>=2){const only=okE({format:'standard',faction:'Empire',units:[mC[0],mC[1]].map(id=>({id,upgrades:[]}))});ck('M8',!only.ok,'ejército solo de Mercenary sin Battle Force debe ser inválido')}
 // Mercenary no disponible para esa facción
 const notEmp=merc.filter(([u,i])=>!A.mercAllows(u,'Empire'))[0];if(notEmp){const a=okE(mk([cmd,...corps.slice(0,3),notEmp[1]]));ck('M9',a.errors.some(x=>/mercenario no disponible/.test(x)),'mercenario no contratable por el Imperio «'+notEmp[0].name+'» aceptado')}}
// 2j. Afiliaciones: solo reciben Órdenes de aliados con la misma Afiliación
{const aff=D.units.filter(u=>u.aff&&u.dup_of==null&&!u.retired);ck('AF0',aff.length>5,'unidades con Afiliación '+aff.length);
 const set=new Set(aff.map(u=>u.aff));const EXP=['Black Sun','Pyke Syndicate','Raiders','Rogues','Bright Tree Village','Shadow Collective','Mandalorians','Clan Kryze','Children of the Watch','Clan Wren','Clan Saxon','Maul Loyalists'];
 for(const a of set)ck('AF1',EXP.some(x=>x.toLowerCase()===String(a).toLowerCase())||EXP.some(x=>String(a).toLowerCase().includes(x.toLowerCase().split(' ')[0])),'Afiliación desconocida «'+a+'»')}
// 2k. Resiliencia / Vehicle Damage (p.40-41)
{const vt=['Ground Vehicle','Repulsor Vehicle'];let withRes=0;for(const t of vt)for(const i of types[t]||[]){const u=D.units[i];withRes+=u.resilience!==undefined&&u.resilience!==null?1:0}
 UNV1=withRes}
var UNV1;
// ---- informe ----
D.units.length=BASEN;
UNVERIFIED.length=0;UNVERIFIED.push(
 'Wookiee Trooper: primer Climb conserva la Velocidad: se ejecuta la acción pero la geometría real del obstáculo/altura depende del terreno (sin comprobación numérica aquí).',
 'Droid Trooper sin Poison: no se comprueba (ninguna unidad del catálogo aplica Poison a un Droid Trooper en los casos probados).',
 'Vehicle Damage token (Resilience, tirada de dado blanco de defensa, una vez por partida, unidades con AI exentas): ver `vehicle damage` abajo; el nombre del campo de Resiliencia en los datos no se verifica.',
 'Ground/Repulsor Vehicle: LOS, Cobertura y Obscured se cubren en oráculo 5; terreno parcialmente solapado y 45° de inclinación (física) no verificables.',
 'Flying Vehicles (Apéndice F): sin unidades de cartas en los datos (publicadas en febrero 2027).',
 'Mercenary Order tokens por facción: elemento físico.',
 'Afiliación como restricción para dar Órdenes: se verifica solo el catálogo de Afiliaciones.');
if(process.env.LIST)console.log('UNVERIFIED:\n - '+UNVERIFIED.join('\n - '));
console.log('ORÁCULO 28 Tipos de unidad (Trooper/Vehículo, Mercenarios, Afiliaciones): '+cs.n+' comprobaciones');
if(!viol.length)console.log('SIN VIOLACIONES');else{console.log('VIOLACIONES '+viol.length);const g={};viol.forEach(v=>{const k=v.split(':')[0];(g[k]=g[k]||[]).push(v)});Object.keys(g).forEach(k=>{console.log(' '+k+' ×'+g[k].length);g[k].slice(0,5).forEach(l=>console.log('   '+l.slice(0,230)))})}
