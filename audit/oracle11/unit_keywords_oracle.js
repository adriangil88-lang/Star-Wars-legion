// Oráculo 11 (palabras clave de unidad): Ready X, Reliable X, Plodding, Arsenal X, Inconspicuous, Demoralize X, Regenerate X, Precise X, Compel y Mobile; expectativas escritas desde el glosario (p.50-58) y comparadas con el motor.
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
const nm=(S,id)=>D.units[S.units[id].def].name;
// colocación: X con su columna de minis a x=10, E a x=10+dx (centro a centro), el resto lejos
function scene(b,dx,opt){opt=opt||{};const T=clone(BASE[b%BASE.length]);const f=T.turn;
 const X=ids(T,f).find(id=>{const u=T.units[id];const d=D.units[u.def];return u.order&&u.order.faceup&&/Trooper$/.test(String(d.type).trim())&&d.nmini>=3&&!d.aff&&!(d.kw||[]).some(k=>/Ready|Scout|Standby|Sentinel|Tempted|Overwatch|Hover/.test(k))});
 const EN=ids(T,1-f).find(id=>{const d=D.units[T.units[id].def];return /^(Trooper)$/.test(String(d.type).trim())&&d.nmini>=3&&d.rank==='Corps'&&!(d.kw||[]).some(k=>/Sentinel|Hover|Ready/.test(k))});
 if(!X||!EN)return null;T.units[X].tokens.suppression=0;
 let k=0;for(const id in T.units){const u=T.units[id];if(id===X||id===EN)continue;u.minis.forEach((m,j)=>{m.x=40+(k%8)*3.5;m.y=3+Math.floor(k/8)*4+j*1.2;m.ang=0});k++}
 T.units[X].minis.forEach((m,j)=>{m.dead=false;m.x=10;m.y=14+j*1.15;m.ang=0});
 T.units[EN].minis.forEach((m,j)=>{m.dead=false;m.x=10+dx;m.y=14+j*1.15;m.ang=0});
 if(opt.token!==0)T.units[EN].tokens.standby=1;
 if(opt.pre)opt.pre(T,X,EN);if(opt.noAct)return {T,X,EN,f};const r=ap(T,{t:'activate',p:f,uid:X});if(r.error)return null;return {T:settle(r.state),X,EN,f}}
const sbPend=(S)=>(S.pend||[]).filter(q=>q.eff==='standby');
const mk=(S,id)=>S.units[id].minis.filter(m=>!m.dead);
const gapOf=(S,a,b)=>{let g=1e9;for(const p of mk(S,a))for(const q of mk(S,b))g=Math.min(g,Math.hypot(p.x-q.x,p.y-q.y)-2*R_SMALL);return g};

// resuelve las decisiones pendientes (asignar Heridas, etc.) salvo las de Standby, que se dejan para el ensayo
function untilSb(S){let g=0;while(S.pend&&S.pend.length&&!S.pend.some(q=>q.eff==='standby')&&g++<20){const q=S.pend[0];const r=ap(S,q.k==='place'?{t:'decide',p:q.p,skip:true}:q.opts?{t:'decide',p:q.p,choice:q.opts[0]}:{t:'decide',p:q.p,uids:(q.cand||[]).slice(0,q.max||1)});if(r.error)break;S=r.state}return S}

// responde las decisiones de Heridas/otras (no Standby) acumulando los eventos de toda la cadena
function drive(r){let ev=(r.events||[]).slice();let S=r.state,g=0;while(S&&S.pend&&S.pend.length&&g++<25){const q=S.pend.find(x=>x.eff!=='standby');if(!q)break;const a=q.k==='place'?{t:'decide',p:q.p,skip:true}:q.opts?{t:'decide',p:q.p,choice:q.opts[0]}:{t:'decide',p:q.p,uids:(q.cand||[]).slice(0,q.max||1)};const r2=ap(S,a);if(r2.error)break;ev.push(...(r2.events||[]));S=r2.state}return {state:S,events:ev}}

// ======== infraestructura de dados forzados ========
const Dice=require(J+'/dice.js');let QA=[],QD=[],ia=0,id_=0;const _rd=Dice.rollDie;
// el motor repite el ataque desde el estado previo al responder cada decisión: el guion de dados se reinicia en cada resolve
Dice.rollDie=(r,k,c)=>{if(k==='atk'){if(ia<QA.length)return {color:c,face:QA[ia++]};ia++}else{if(id_<QD.length)return {color:c,face:QD[id_++]};id_++}return _rd(r,k,c)};Dice.rollPool=(r,k,cs)=>cs.map(c=>Dice.rollDie(r,k,c));
const _res=AT.resolve;AT.resolve=function(){ia=0;id_=0;return _res.apply(this,arguments)};
const BASEN=D.units.length;
const bT=D.units.find(u=>u.name==='Rebel Troopers'&&!u.dup_of&&u.img),bE=D.units.find(u=>u.name==='Stormtroopers'&&!u.dup_of&&u.img);
// unidad atacante sintética con 1 arma (el rifle forzado) y defensor sintético
function synthA(w,over){const s=clone(bT);s.name='O10A';s.surge=undefined;s.kw=(over&&over.kw)||[];s.weapons=[{n:'Unarmed',rng:'melee',dice:{black:1},kw:[]},Object.assign({n:'W',rng:'1-3',dice:{red:1},kw:[]},w)];if(over)Object.assign(s,over,{kw:s.kw});D.units.push(s);return D.units.length-1}
function synthD(over){const s=clone(bE);s.name='O10D';s.surge=undefined;s.surge_def=undefined;s.kw=[];Object.assign(s,over||{});D.units.push(s);return D.units.length-1}
// ataque forzado. o={w:{dice,kw,rng}, aim, spend, atk:[caras], def:[caras], dkw,dtype,dcol,dx,ang,units}
function shoot(o){D.units.length=BASEN;const sc=scene(o.b||0,o.dx||(6+2*R_SMALL),{token:0});if(!sc)return null;const {T,X,EN,f}=sc;
 const ia=synthA(o.w||{},o.aover),id=synthD(Object.assign({defense:o.dcol||'white',kw:o.dkw||[]},o.dover||{}));
 if(o.dtype)D.units[id].type=o.dtype;
 T.units[X].def=ia;T.units[EN].def=id;T.units[X].minis.forEach((m,j)=>{if(j>0)m.dead=true;if(o.ang!==undefined)m.ang=o.ang});T.units[X].tokens.aim=o.aim||0;
 if(o.pre)o.pre(T,X,EN);
 QA=(o.atk||[]).slice();QD=(o.def||[]).slice();for(let i=0;i<30;i++)QD.push('blank');
 const ch=AT.autoChoices?AT.autoChoices(D,T,X,EN,true):null;
 const act={t:'attack',p:f,uid:X,target:EN,choices:ch};if(o.spend!==undefined)act.aim=o.spend;if(o.longShot)act.longShot=true;
 let r=ap(T,act);if(r.error)return {err:r.error,T,X,EN};let ev=(r.events||[]).slice(),g=0;
 while(r.state.pend&&r.state.pend[0]&&g++<40){const q=r.state.pend[0];const c=o.pick?o.pick(q):(q.opts&&(q.opts.find(x=>x!=='no'&&x!=='skip')||q.opts[0]));r=ap(r.state,q.k==='place'?{t:'decide',p:q.p,skip:true}:{t:'decide',p:q.p,choice:c});if(r.error)return {err:r.error,ev,T,X,EN};ev.push(...(r.events||[]))}
 const S=r.state;const sum=ev.filter(e=>e.t==='atkSum').pop()||null;
 return {S,ev,sum,X,EN,f,T,defU:S.units[EN],atkU:S.units[X],roll:ev.filter(e=>e.t==='roll'),supp:ev.filter(e=>e.t==='suppress').length}}
const expectW=(h,c,bl,pc)=>Math.max(0,h+c-Math.max(0,bl-pc));
const chk=(id,cond,msg)=>{cases++;if(!cond)V(id,msg)};
const wd=r=>r&&r.sum?r.sum.wounds:-1;
const sup=r=>r?(r.defU.tokens.suppression||0):-1;
function mkX(kw,over,dx){D.units.length=BASEN;const sc=scene(0,dx||(30+2*R_SMALL),{token:0});const {T,X,EN,f}=sc;const ia=synthA({},Object.assign({kw:kw||[]},over||{}));T.units[X].def=ia;T.units[X].tokens.suppression=0;return sc}
const pos0=(S,id)=>{const m=S.units[id].minis.find(q=>!q.dead);return [m.x,m.y]};
const mvA=(sc,S,d,sp)=>({t:'move',p:sc.f,uid:sc.X,speed:sp||2,pos:S.units[sc.X].minis.map(q=>({x:q.x-d,y:q.y,ang:q.ang||0}))});
// ===== U1 Ready X: tras Standby gana X Aim =====
for(const X of [0,1,2,3]){const sc=mkX(X?['Ready '+X]:[]);sc.T.units[sc.X].tokens.aim=1;const r=ap(sc.T,{t:'standby',p:sc.f,uid:sc.X});if(r.error){V('READY','standby error '+r.error);continue}
 chk('READY',r.state.units[sc.X].tokens.aim===1+X&&r.state.units[sc.X].tokens.standby===1,'Ready '+X+': Aim '+r.state.units[sc.X].tokens.aim+' (esperado '+(1+X)+')')}
// Ready no se da con otras acciones (Aim/Dodge/Recover)
{const sc=mkX(['Ready 2']);const r=ap(sc.T,{t:'dodge',p:sc.f,uid:sc.X});chk('READY',!r.error&&r.state.units[sc.X].tokens.aim===0,'Ready no debe dar Aim tras una acción de Dodge')}
// ===== U2 Plodding: solo 1 acción de Movimiento por Activación =====
for(const pl of [true,false]){const sc=mkX(pl?['Plodding']:[]);let r=ap(sc.T,mvA(sc,sc.T,2));if(r.error){V('PLODDING','1er Move: '+r.error);continue}
 const r2=ap(r.state,mvA(sc,r.state,2));chk('PLODDING',pl?!!r2.error:!r2.error,'Plodding='+pl+': 2º Move '+(r2.error?'rechazado':'permitido'))}
// ===== U3 Mobile: Move obligatorio gratuito; si no se hizo, se hace al terminar; sin Reverse =====
for(const mob of [true,false]){const sc=mkX(mob?['Mobile']:[]);const p0=pos0(sc.T,sc.X);const r=ap(sc.T,{t:'endActivation',p:sc.f,uid:sc.X});if(r.error){V('MOBILE','endActivation '+r.error);continue}
 const p1=pos0(r.state,sc.X);const d=Math.hypot(p1[0]-p0[0],p1[1]-p0[1]);chk('MOBILE',mob?(d>0.5&&d<=D.units[r.state.units[sc.X].def].speed*6+0.01):d<0.001,'Mobile='+mob+': desplazamiento obligatorio '+d.toFixed(2)+'"')}
{const sc=mkX(['Mobile']);const r=ap(sc.T,Object.assign(mvA(sc,sc.T,2),{reverse:true}));chk('MOBILE',!!r.error,'Mobile no puede hacer Reverse Moves')}
// ===== U4 Reliable X: X fichas de Surge al empezar la Fase de Activación =====
for(const X of [0,1,2,3]){D.units.length=BASEN;const ia=synthA({},{kw:X?['Reliable '+X]:[]});const S0=cmdGame('Rebel',[ia,'Rebel Troopers','Rebel Veterans','Luke Skywalker','AT-RT','Rebel Commandos'],'Empire',['Stormtroopers','Stormtroopers','Scout Troopers','Darth Vader','AT-ST','Snowtroopers'],GEN,GEN,5);
 let T=settle(play(S0,34,47).state);for(const p of [T.turn,1-T.turn]){T=settle(T);const us=ids(T,p).filter(id=>!T.units[id].defeated);const nom=us.find(id=>rankOf(T,id)==='Commander')||us.find(id=>rankOf(T,id)==='Operative')||us[0];T=settle(ap(T,{t:'nominate',p,uid:nom}).state)}
 for(let g=0;g<2;g++){const p=T.turn;const cnt=+/^(\d+)/.exec(D.commands[T.players[p].played].units)[1];const fr=ids(T,p).filter(id=>!T.units[id].defeated&&!T.units[id].order&&!D.units[T.units[id].def].aff);T=settle(ap(T,{t:'issue',p,uids:fr.slice(0,cnt)}).state)}
 const uid=ids(T,0).find(id=>T.units[id].def===ia);if(!uid){V('RELIABLE','unidad sin crear');continue}
 chk('RELIABLE',(T.units[uid].tokens.surge||0)===X,'Reliable '+X+': Surge al empezar la fase de Activación '+T.units[uid].tokens.surge+' (fase '+T.phase+')')}
function mkA(kw,dx,pre,over){D.units.length=BASEN;const sc=scene(0,dx,{token:0,noAct:true,pre:(T,X,EN)=>{const ia=synthA({},Object.assign({kw:kw||[]},over||{}));T.units[X].def=ia;if(pre)pre(T,X,EN)}});return sc}
const drv=(S,pick)=>{let g=0,r={state:S,events:[]};while(S.pend&&S.pend[0]&&g++<30){const q=S.pend[0];r=ap(S,q.k==='place'?{t:'decide',p:q.p,skip:true}:{t:'decide',p:q.p,choice:pick?pick(q):(q.opts&&q.opts[0])});if(r.error)return r;S=r.state}return {state:S}};
// ===== U5 Inconspicuous (Rally): puede no quitar ninguna cantidad de fichas (incl. 0); sin la palabra clave el Rally es automático =====
{let seen=0,withOpt=0,okOpts=0,keep0=0,keepAll=0,tot=0,noKwPend=0;
 for(let s=0;s<80;s++){const mk_=(kw)=>mkA([],8,(T,X)=>{T.units[X].tokens.suppression=3;T.rng=500+s*37},{kw});
  const sc=mk_(['Inconspicuous']);const r=ap(sc.T,{t:'activate',p:sc.f,uid:sc.X});if(r.error){V('INCONSP','activate '+r.error);continue}tot++;
  const rl=r.events.find(e=>e.t==='rally');const rem=rl?rl.removed:0;const q=(r.state.pend||[]).find(x=>x.eff==='inconsp');
  if(rem>0){seen++;if(q){withOpt++;const want=[];for(let n=rem;n>=0;n--)want.push('rm'+n);if(q.opts.join()===want.join())okOpts++;
    const a0=drv(JSON.parse(JSON.stringify(r.state)),x=>x.eff==='inconsp'?'rm0':x.opts[0]);if(a0.state.units[sc.X].tokens.suppression===3)keep0++;
    const a1=drv(JSON.parse(JSON.stringify(r.state)),x=>x.eff==='inconsp'?'rm'+rem:x.opts[0]);if(a1.state.units[sc.X].tokens.suppression===3-rem)keepAll++}}
  else chk('INCONSP',!q,'Inconspicuous: se ofrece elegir con 0 fichas quitadas');
  const sn=mkA([],8,(T,X)=>{T.units[X].tokens.suppression=3;T.rng=500+s*37},{kw:[]});const rn=ap(sn.T,{t:'activate',p:sn.f,uid:sn.X});if((rn.state.pend||[]).some(x=>x.eff==='inconsp'))noKwPend++}
 chk('INCONSP',seen>10,'muestras con Rally>0: '+seen);chk('INCONSP',withOpt===seen,'Inconspicuous: pregunta en '+withOpt+' de '+seen+' Rallies con fichas quitadas');chk('INCONSP',okOpts===withOpt,'opciones 0..N incorrectas en '+(withOpt-okOpts)+' casos');
 chk('INCONSP',keep0===withOpt,'elegir 0 debe conservar las 3 fichas ('+keep0+'/'+withOpt+')');chk('INCONSP',keepAll===withOpt,'elegir N debe quitar N ('+keepAll+'/'+withOpt+')');chk('INCONSP',noKwPend===0,'sin Inconspicuous no debe preguntar')}
// ===== U6 Inconspicuous (blanco): Suprimida, el atacante debe elegir OTRA unidad si puede =====
for(const supp of [0,1,3])for(const other of [false,true])for(const inc of [true,false]){
 const sc=scene(0,6+2*R_SMALL,{token:0,pre:(T,X,EN)=>{const f=T.units[X].owner;const o=Object.keys(T.units).find(id=>T.units[id].owner!==f&&id!==EN&&!T.units[id].defeated);const ia=synthA({},{});T.units[X].def=ia;const id=synthD({defense:'white',kw:inc?['Inconspicuous']:[]});T.units[EN].def=id;T.units[EN].tokens.suppression=supp;
  T.units[X].minis.forEach((m,j)=>{if(j>0)m.dead=true});if(other&&o){T.units[o].minis.forEach((m,j)=>{m.dead=false;m.x=10+6+2*R_SMALL;m.y=18+j*1.15;m.ang=0})}}});
 if(!sc){V('INCONSP','sin escena');continue}const {T,X,EN,f}=sc;const ch=AT.autoChoices(D,T,X,EN,true);const r=ap(T,{t:'attack',p:f,uid:X,target:EN,choices:ch});
 const o2=Object.keys(T.units).filter(id=>T.units[id].owner!==f&&id!==EN&&T.units[id].minis.some(m=>!m.dead&&m.x<30));
 const canOther=other&&o2.some(id=>AT.autoChoices(D,T,X,id));const mustOther=inc&&supp>0&&canOther;
 chk('INCONSP',mustOther?!!r.error:!r.error,'Inconspicuous='+inc+' Supresión='+supp+' otra unidad atacable='+canOther+': '+(r.error?'rechazado':'permitido')+' (esperado '+(mustOther?'rechazado':'permitido')+')')}
// ===== U7 Demoralize X: tras el Rally, hasta X Supresión en total a enemigos a Range 2 (12") =====
for(const X of [1,2,3])for(const gap of [11,13]){const sc=mkA(['Demoralize '+X],gap+2*R_SMALL,(T,Xi)=>{T.units[Xi].tokens.suppression=0});const r=ap(sc.T,{t:'activate',p:sc.f,uid:sc.X});const q=(r.state.pend||[]).find(x=>x.eff==='demoralize');
 chk('DEMORAL',gap<12?!!q:!q,'Demoralize '+X+' con enemigo a '+gap+'": '+(q?'ofrece':'no ofrece'));if(!q)continue;
 const before=r.state.units[sc.EN].tokens.suppression||0;const a=drv(r.state,x=>x.eff==='demoralize'?x.opts[0]:x.opts[0]);const got=(a.state.units[sc.EN].tokens.suppression||0)-before;
 chk('DEMORAL',got===X,'Demoralize '+X+' (siempre al mismo enemigo): Supresión añadida '+got+' (esperado '+X+')')}
// ===== U8 Regenerate X: al terminar la Activación tira 1 dado blanco por Herida (máx. X); block o surge quita 1 Herida (estadístico) =====
for(const X of [1,2])for(const W of [1,3]){let rem=0,N=500;for(let s=0;s<N;s++){D.units.length=BASEN;const sc=scene(0,30+2*R_SMALL,{token:0,pre:(T,Xi)=>{T.rng=900+s*13}});const {T,X:Xi,f}=sc;const ia=synthA({},{kw:['Regenerate '+X],nmini:1,wounds:5,rank:'Operative'});T.units[Xi].def=ia;T.units[Xi].tokens.suppression=0;T.units[Xi].minis.forEach((m,j)=>{if(j>0)m.dead=true});T.units[Xi].minis[0].wounds=W;T.rng=900+s*13;
  const r=ap(T,{t:'endActivation',p:f,uid:Xi});if(r.error){V('REGEN',r.error);break}const a=drv(r.state);rem+=W-(a.state.units[Xi].minis[0].wounds||0)}
 const n=Math.min(X,W),mean=n/3,sd=Math.sqrt(n*(2/9)/N);const got=rem/N;chk('REGEN',Math.abs(got-mean)<=5*sd+0.02,'Regenerate '+X+' con '+W+' heridas: media quitada '+got.toFixed(3)+' (esperada '+mean.toFixed(3)+')')}
// ===== U9 Precise X: cada Aim relanza hasta 2+X dados =====
for(const X of [0,1,2,3])for(const aim of [1,2]){const n=8;const r=shoot({w:{dice:{red:n},kw:[]},aover:{kw:X?['Precise '+X]:[]},aim,spend:aim,atk:Array(n).fill('blank').concat(Array(n).fill('hit')),dx:12});
 if(!r||!r.sum){V('PRECISE','sin resultado');continue}const exp=Math.min(n,aim*(2+X));chk('PRECISE',r.sum.hits===exp,'Precise '+X+' con '+aim+' Aim: relanza '+r.sum.hits+' dados (esperado '+exp+')')}
// ===== U10 Arsenal X: una miniatura aporta X armas (por defecto 1); cada arma solo a una reserva =====
for(const ars of [0,1,2,3])for(const nw of [1,2,3]){D.units.length=BASEN;const sc=scene(0,6+2*R_SMALL,{token:0,pre:(T,Xi)=>{const ia=synthA({},{kw:ars?['Arsenal '+ars]:[]});D.units[ia].weapons=[{n:'Unarmed',rng:'melee',dice:{black:1},kw:[]},{n:'Wa',rng:'1-3',dice:{red:1},kw:[]},{n:'Wb',rng:'1-3',dice:{red:1},kw:[]},{n:'Wc',rng:'1-3',dice:{red:1},kw:[]}];T.units[Xi].def=ia;T.units[Xi].minis.forEach((m,j)=>{if(j>0)m.dead=true})}});
 if(!sc){V('ARSENAL','sin escena');continue}const {T,X,EN,f}=sc;const mi=0;const choices=[];for(let k=1;k<=nw;k++)choices.push({mini:mi,weapon:k});
 const r=ap(T,{t:'attack',p:f,uid:X,target:EN,choices});const lim=Math.max(1,ars);chk('ARSENAL',nw<=lim?!r.error:!!r.error,'Arsenal '+ars+' con '+nw+' armas de 1 miniatura: '+(r.error?'rechazado ('+r.error+')':'permitido')+' (esperado '+(nw<=lim?'permitido':'rechazado')+')')}
// ===== U11 Compel [: Rango/Tipo]: tras el Rally de otra unidad aliada Trooper no Droide del Rango/tipo, a Range 2 de un aliado con Compel, Suprimida y no en Pánico, puede ganar 1 Supresión para un Move gratuito =====
const crt=bT.courage;let cmpN=0;
for(const [ckw,rank,tyT,gap] of [['Compel','Corps','Trooper',10],['Compel','Corps','Trooper',13],['Compel: Corps Trooper','Corps','Trooper',10],['Compel: Corps Trooper','Special Forces','Trooper',10],['Compel: Corps Trooper','Corps','Droid Trooper',10],['Compel','Corps','Droid Trooper',10],['Compel: Special Forces Trooper','Special Forces','Trooper',10],['Compel: Special Forces Trooper','Corps','Trooper',10]])
 for(let s=0;s<24;s++){D.units.length=BASEN;let used=null;
  const sc=scene(0,30+2*R_SMALL,{token:0,noAct:true,pre:(T,X,EN)=>{const f=T.units[X].owner;const ia=synthA({},{rank,type:tyT});T.units[X].def=ia;T.units[X].tokens.suppression=2;T.rng=4000+s*29;
   const ally=Object.keys(T.units).find(id=>T.units[id].owner===f&&id!==X&&!T.units[id].defeated);const ib=synthA({},{kw:[ckw]});T.units[ally].def=ib;
   const m0=T.units[X].minis[0];T.units[ally].minis.forEach((m,j)=>{m.dead=false;m.x=m0.x;m.y=m0.y+3*1.15+gap+2*R_SMALL+j*1.15;m.ang=0});used=ally}});
  if(!sc)continue;const r=ap(sc.T,{t:'activate',p:sc.f,uid:sc.X});if(r.error){V('COMPEL','activate '+r.error);continue}cmpN++;
  const u=r.state.units[sc.X];const sup=u.tokens.suppression;const q=(r.state.pend||[]).find(x=>x.eff==='compel');
  const typeOk=!/Droid/.test(tyT);const kwRankOk=/Special Forces/.test(ckw)?rank==='Special Forces':/Corps/.test(ckw)?rank==='Corps':true;
  const want=gap<=12&&typeOk&&kwRankOk&&sup>=crt&&sup<2*crt&&!r.state.cur.panicked;
  chk('COMPEL',!!q===want,ckw+' / '+rank+' '+tyT+' a '+gap+'" Supresión '+sup+' (Coraje '+crt+'): '+(q?'ofrece':'no ofrece')+' (esperado '+(want?'ofrece':'no ofrece')+')');
  if(q&&want){const a=drv(JSON.parse(JSON.stringify(r.state)),x=>x.eff==='compel'?'use':x.opts[0]);chk('COMPEL',a.state.units[sc.X].tokens.suppression===sup+1,'Compel usado: Supresión '+a.state.units[sc.X].tokens.suppression+' (esperado '+(sup+1)+')')}}
chk('COMPEL',cmpN>150,'muestras Compel '+cmpN);
UNVERIFIED.push(
 'Scout X (acumulativo, máx. 3), Jump X, Scale (Climb de altura 2, ignora terreno difícil), Recharge X, Tough, Plodding con movimientos gratuitos y Reinforcements: requieren terreno de altura, fichas de Escudo o despliegue y no se prueban aquí',
 'Mobile: se prueba que el Move obligatorio gratuito ocurre (recto, hasta Velocidad×6") al terminar la Activación y que no hay Reverse; el reglamento deja elegir al inicio o al final de Make Actions y la restricción de Asset tokens no se prueba',
 'Inconspicuous (Rally): el motor ofrece quitar de 0 a N fichas tras tirar los dados (el reglamento permite no quitar «cualquier número»); el atacante debe elegir otra unidad solo si puede atacarla (autoChoices); no se prueba la LOS exacta',
 'Regenerate X, Reliable X, Ready X y Demoralize X: Regenerate se prueba estadísticamente (media ±5σ); Demoralize con un solo objetivo enemigo (el reparto de X entre varios no se ejercita)',
 'Compel: el filtro de tipo/facción (p.ej. «Ewok Trooper», «Separatist Trooper») se prueba solo con Rango y Droid/no Droid; los nombres de facción/tipo concretos no tienen unidad de prueba en este oráculo',
 'Arsenal X / Precise X: se prueban con 1 miniatura atacante y armas sintéticas; el efecto con varias miniaturas y reservas múltiples se cubre en los oráculos 2 y 6'
);
console.log('casos',cases,'violaciones',viol.length);
if(process.env.LIST){console.log('UNVERIFIED ('+UNVERIFIED.length+'):');UNVERIFIED.forEach((x,i)=>console.log(' '+(i+1)+'. '+x))}
if(viol.length){const g={};viol.forEach(v=>g[v]=(g[v]||0)+1);Object.keys(g).slice(0,25).forEach(k=>console.log(' ✗',k.slice(0,300),g[k]>1?'(x'+g[k]+')':''));process.exit(1)}else console.log('SIN VIOLACIONES');
