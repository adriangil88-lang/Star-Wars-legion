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
const Dice=require(J+'/dice.js');let QA=[],QD=[],ca=0,cd_=0;const _rd=Dice.rollDie;
// el motor repite el ataque desde el estado previo al responder cada decisión: el guion de dados se reinicia en cada resolve
Dice.rollDie=(r,k,c)=>{if(k==="atk"){if(ca<QA.length)return {color:c,face:QA[ca++]};ca++}else{if(cd_<QD.length)return {color:c,face:QD[cd_++]};cd_++}return _rd(r,k,c)};Dice.rollPool=(r,k,cs)=>cs.map(c=>Dice.rollDie(r,k,c));
const _res=AT.resolve;AT.resolve=function(){ca=0;cd_=0;return _res.apply(this,arguments)};
const BASEN=D.units.length;
const bT=D.units.find(u=>u.name==='Rebel Troopers'&&!u.dup_of&&u.img),bE=D.units.find(u=>u.name==='Stormtroopers'&&!u.dup_of&&u.img);
// unidad atacante sintética con 1 arma (el rifle forzado) y defensor sintético
function synthA(w,over){const s=clone(bT);s.name='O10A';s.surge=undefined;s.kw=(over&&over.kw)||[];s.weapons=[{n:'Unarmed',rng:'melee',dice:{black:1},kw:[]},Object.assign({n:'W',rng:'1-3',dice:{red:1},kw:[]},w)];if(over)Object.assign(s,over,{kw:s.kw});D.units.push(s);return D.units.length-1}
function synthD(over){const s=clone(bE);s.name='O10D';s.surge=undefined;s.surge_def=undefined;s.kw=[];Object.assign(s,over||{});D.units.push(s);return D.units.length-1}
// ataque forzado. o={w:{dice,kw,rng}, aim, spend, atk:[caras], def:[caras], dkw,dtype,dcol,dx,ang,units}
function shoot(o){D.units.length=BASEN;const sc=scene(o.b||0,o.dx||(6+2*R_SMALL),{token:0});if(!sc)return null;const {T,X,EN,f}=sc;
 const ia=synthA(o.w||{},o.aover),id=synthD(Object.assign({defense:o.dcol||'white',kw:o.dkw||[]},o.dover||{}));
 if(o.dtype)D.units[id].type=o.dtype;
 T.units[X].def=ia;T.units[EN].def=id;T.units[X].minis.forEach((m,j)=>{if(j>0&&!o.keep)m.dead=true;if(o.ang!==undefined)m.ang=o.ang});T.units[X].tokens.aim=o.aim||0;
 if(o.pre)o.pre(T,X,EN);
 QA=(o.atk||[]).slice();QD=(o.def||[]).slice();for(let i=0;i<30;i++)QD.push('blank');
 const ch=o.choices||(AT.autoChoices?AT.autoChoices(D,T,X,EN,true):null);
 const act={t:'attack',p:f,uid:X,target:EN,choices:ch};if(o.spend!==undefined)act.aim=o.spend;if(o.longShot)act.longShot=true;
 let r=ap(T,act);if(r.error)return {err:r.error,T,X,EN};let ev=(r.events||[]).slice(),g=0;
 while(r.state.pend&&r.state.pend[0]&&g++<40){const q=r.state.pend[0];const c=o.pick?o.pick(q):(q.opts&&(q.opts.find(x=>x!=='no'&&x!=='skip')||q.opts[0]));r=ap(r.state,q.k==='place'?{t:'decide',p:q.p,skip:true}:{t:'decide',p:q.p,choice:c});if(r.error)return {err:r.error,ev,T,X,EN};ev.push(...(r.events||[]))}
 const S=r.state;const sum=ev.filter(e=>e.t==='atkSum').pop()||null;
 return {S,ev,sum,X,EN,f,T,defU:S.units[EN],atkU:S.units[X],roll:ev.filter(e=>e.t==='roll'),supp:ev.filter(e=>e.t==='suppress').length}}
const expectW=(h,c,bl,pc)=>Math.max(0,h+c-Math.max(0,bl-pc));
const chk=(id,cond,msg)=>{cases++;if(!cond)V(id,msg)};
const wd=r=>r&&r.sum?r.sum.wounds:-1;
const sup=r=>r?(r.defU.tokens.suppression||0):-1;
const melS=(o)=>shoot(Object.assign({},o,{w:Object.assign({rng:'melee',dice:{red:3},kw:[]},o.w||{}),dx:o.dx===undefined?2*R_SMALL:o.dx,choices:o.choices||[{mini:0,weapon:1}]}));
const rng=(o)=>shoot(Object.assign({dx:6+2*R_SMALL},o,{w:Object.assign({dice:{red:3},kw:[]},o.w||{})}));
const deadA=r=>r.atkU.minis.reduce((t,m)=>t+(m.dead?(D.units[r.atkU.def].wounds||1):(m.wounds||0)),0);
const byEff=(map)=>q=>{const f=map[q.eff]||map[(q.data&&q.data.txt||'').split(':')[0]];if(f!==undefined)return typeof f==='function'?f(q):f;return q.opts&&(q.opts.find(x=>x!=='no'&&x!=='skip')||q.opts[0])};
const txtPick=(re,val)=>q=>{if(re.test((q.data&&q.data.txt)||''))return typeof val==='function'?val(q):val;return q.opts&&(q.opts.find(x=>x!=='no'&&x!=='skip')||q.opts[0])};
const BL=n=>Array(n).fill('blank');
// ===== I1 Inspire X: al terminar su activación quita hasta X fichas de Supresión en total de OTRAS unidades aliadas a Range 2 =====
function inspire(X,supps,gaps,pickAll){D.units.length=BASEN;const sc=scene(0,10,{token:0});if(!sc)return null;const {T,X:Xu,EN,f}=sc;T.units[Xu].def=synthA({},{kw:X?['Inspire '+X]:[]});T.units[Xu].tokens.suppression=3;
 const al=ids(T,f).filter(id=>id!==Xu&&!T.units[id].defeated);supps.forEach((s,i)=>{const U=T.units[al[i]];U.deployed=true;U.tokens.suppression=s;const lead=T.units[Xu].minis[0];U.minis.forEach((m,j)=>{m.dead=j>0;m.x=lead.x+gaps[i]+2*R_SMALL;m.y=lead.y-0.0+i*3})});
 // las demás unidades aliadas lejos
 al.slice(supps.length).forEach((id,i)=>{T.units[id].minis.forEach((m,j)=>{m.x=60+i*3;m.y=50+j})});
 let r=ap(T,{t:'endActivation',p:f,uid:Xu});if(r.error)return {err:r.error};let S=r.state,g=0;
 while(S.pend&&S.pend[0]&&S.pend[0].eff==='inspire'&&g++<20){const q=S.pend[0];const c=q.opts.find(o=>o!=='skip')||'skip';const r2=ap(S,{t:'decide',p:q.p,choice:pickAll===false?'skip':c});if(r2.error)return {err:r2.error};S=r2.state}
 return {S,Xu,al}}
for(const X of [0,1,2,3])for(const [supps,gaps] of [[[2,2],[3,5]],[[1,0,2],[3,6,2]],[[3],[11.9]],[[3],[12.5]],[[2,2],[3,20]],[[0,0],[3,4]]]){
 const r=inspire(X,supps,gaps);if(!r||r.err){V('INSPIRE','sin resultado '+(r&&r.err));continue}
 let el=0;supps.forEach((s,i)=>{if(gaps[i]<=12.001)el+=s});const want=Math.min(X,el);let rem=0;supps.forEach((s,i)=>{rem+=s-r.S.units[r.al[i]].tokens.suppression});
 chk('INSPIRE',rem===want,'Inspire '+X+' aliadas con '+supps.join(',')+' Supresión a '+gaps.join(',')+'": esperado quitar '+want+', motor '+rem);
 chk('INSPIRE',r.S.units[r.Xu].tokens.suppression===3,'Inspire no quita Supresión a la propia unidad')}
{const r=inspire(2,[2,2],[3,5],false);chk('INSPIRE',r&&r.S&&r.S.units[r.al[0]].tokens.suppression===2,'Inspire: «hasta X» permite no quitar ninguna')}
// ===== P1 Primitive: contra Armor X, tras Impact X, todos los críticos pasan a impactos =====
for(const prim of [false,true])for(const A of [0,1,2,5])for(const atk of [['crit','crit','hit'],['crit','hit','hit','hit'],['hit','hit']])for(const Imp of [0,1,2]){
 const r=rng({atk,dkw:A?['Armor '+A]:[],dtype:'Ground Vehicle',def:BL(10),w:{dice:{red:atk.length},kw:(prim?['Primitive']:[]).concat(Imp?['Impact '+Imp]:[])}});if(!r||!r.sum){V('PRIMIT','sin resultado');continue}
 let h=atk.filter(f=>f==='hit').length,c=atk.filter(f=>f==='crit').length;
 if(A){const k=Math.min(Imp,h);h-=k;c+=k;if(prim){h+=c;c=0}const cn=Math.min(A,h);h-=cn}
 chk('PRIMIT',wd(r)===h+c&&r.sum.crits===c,'Primitive='+prim+' Armor '+A+' Impact '+Imp+' dados '+atk.join(',')+': esperado '+h+' impactos y '+c+' críticos, motor '+r.sum.hits+'/'+r.sum.crits)}
// ===== N1 Incognito: no puede ser atacada por unidades que no estén a Range 1; pierde Incognito al atacar o defender =====
for(const dist of [3,5.9,6.5,10])for(const inc of [true,false]){
 const r=rng({atk:Array(2).fill('hit'),dkw:inc?['Incognito']:[],dx:dist+2*R_SMALL,w:{dice:{red:2},kw:[],rng:'1-3'},def:BL(6)});const ok=!!(r&&r.sum);const want=!inc||dist<=6.001;
 chk('INCOG',ok===want,'Incognito='+inc+' atacante a '+dist+'": debe '+(want?'poder':'no poder')+' atacar, motor '+(ok?'ataca':'rechaza'));
 if(ok&&inc)chk('INCOG',r.defU.incogLost===true,'Incognito: debe quedar marcada como perdida tras defender')}
for(const inc of [true]){const r=rng({atk:Array(2).fill('hit'),aover:{kw:inc?['Incognito']:[]},def:BL(6),w:{dice:{red:2},kw:[]}});if(!r||!r.sum){V('INCOG','sin resultado atacando');continue}chk('INCOG',(r.atkU.incogLost===true)===inc,'Incognito atacante='+inc+': debe '+(inc?'perderla':'no cambiar')+' al atacar, motor incogLost='+r.atkU.incogLost)}
// ===== C1 Observe X / Take Cover X / Distract: acciones de carta de keyword =====
function ucard(kw,name,pre,after){D.units.length=BASEN;const sc=scene(0,10,{token:0});if(!sc)return null;const {T,X,EN,f}=sc;T.units[X].def=synthA({},{kw:[kw]});if(pre)pre(T,X,EN,f);
 const r=ap(T,{t:'ucard',p:f,uid:X,name});if(r.error)return {err:r.error};const q=(r.state.pend||[]).find(x=>x.eff==='ucardTgt');return {r,q,T,X,EN,f}}
const sameSet=(a,b)=>a.length===b.length&&a.every(x=>b.includes(x));
for(const X of [1,2,3])for(const g of [8,17.9,18.6,30]){
 const o=ucard('Observe '+X+' (action)','Observe',(T,Xu,EN)=>{const lead=T.units[Xu].minis[0];T.units[EN].minis.forEach((m,j)=>{m.dead=j>0;m.x=lead.x+g+2*R_SMALL;m.y=lead.y});});if(!o||o.err){V('OBSERVE','error '+(o&&o.err));continue}
 const want=g<=18.001;const has=!!(o.q&&o.q.cand.includes(o.EN));chk('OBSERVE',has===want,'Observe '+X+' enemigo a '+g+'": debe '+(want?'ser':'no ser')+' candidato (Range 3 y LOS), motor '+(has?'candidato':'no candidato'));
 if(has){const r2=ap(o.r.state,{t:'decide',p:o.f,uids:[o.EN]});if(r2.error){V('OBSERVE',r2.error);continue}const S=settle(r2.state);chk('OBSERVE',S.units[o.EN].tokens.observation===X,'Observe '+X+': el enemigo debe ganar '+X+' fichas de Observation, motor '+S.units[o.EN].tokens.observation)}}
for(const X of [1,2,3])for(const gaps of [[3,5,8],[3,11.5,12.5],[13,14,20]]){
 const o=ucard('Take Cover '+X+' (free action)','Take Cover',(T,Xu,EN,f)=>{const al=ids(T,f).filter(id=>id!==Xu&&!T.units[id].defeated);const lead=T.units[Xu].minis[0];gaps.forEach((g,i)=>{const U=T.units[al[i]];U.deployed=true;U.tokens.dodge=0;U.minis.forEach((m,j)=>{m.dead=j>0;m.x=lead.x+g+2*R_SMALL;m.y=lead.y+4+i*2.5})});al.slice(gaps.length).forEach((id,i)=>{T.units[id].minis.forEach((m,j)=>{m.x=60+i*3;m.y=50+j})});T.__al=al});
 if(!o||o.err){V('TAKECOVER','error '+(o&&o.err));continue}const al=o.T.__al;const want=gaps.map((g,i)=>g<=12.001?al[i]:null).filter(Boolean);
 if(!want.length){chk('TAKECOVER',!o.q||!o.q.cand.length,'Take Cover sin aliadas a Range 2 no debe tener candidatas');continue}
 chk('TAKECOVER',o.q&&sameSet(o.q.cand.filter(c=>al.slice(0,gaps.length).includes(c)),want)&&o.q.max===Math.min(X,o.q.cand.length),'Take Cover '+X+' aliadas a '+gaps.join(',')+'": candidatas esperadas '+want.join(',')+' (máx '+X+'), motor '+(o.q&&o.q.cand.join(','))+' (máx '+(o.q&&o.q.max)+')');
 if(o.q){const pick=want.slice(0,X);const r2=ap(o.r.state,{t:'decide',p:o.f,uids:pick});if(r2.error){V('TAKECOVER',r2.error);continue}const S=settle(r2.state);chk('TAKECOVER',pick.every(id=>S.units[id].tokens.dodge===1)&&want.filter(id=>!pick.includes(id)).every(id=>S.units[id].tokens.dodge===0),'Take Cover '+X+': cada unidad elegida gana exactamente 1 Dodge y las demás ninguna')}}
for(const [g,tp] of [[5,'Trooper'],[11.9,'Trooper'],[12.6,'Trooper'],[5,'Ground Vehicle']]){
 const o=ucard('Distract (free action)','Distract',(T,Xu,EN)=>{const lead=T.units[Xu].minis[0];T.units[EN].minis.forEach((m,j)=>{m.dead=j>0;m.x=lead.x+g+2*R_SMALL;m.y=lead.y});D.units[T.units[EN].def].type=tp});if(!o||o.err){V('DISTRACT','error '+(o&&o.err));continue}
 const want=g<=12.001&&tp==='Trooper';const has=!!(o.q&&o.q.cand.includes(o.EN));chk('DISTRACT',has===want,'Distract contra '+tp+' a '+g+'": debe '+(want?'ser':'no ser')+' candidato, motor '+(has?'candidato':'no candidato'))}
// ===== R1 Repair X: Capacity Y / Treat X: Capacity Y — quita en total hasta X fichas (Herida/Ion/Daño o Herida/Veneno) o restaura hasta X miniaturas; Range 1 y LOS; Capacity Y usos =====
const UPI=D.upgrades.findIndex(u=>!/Add \d+ /.test(u.txt||''));
function capGame(kind,Xn,cap,tgtType,wounds,ion,vdmg,poison,gap,used){D.units.length=BASEN;const sc=scene(0,10,{token:0});if(!sc)return null;const {T,X,f}=sc;
 T.units[X].caps=[{kind,x:Xn,cap,used:used||0,name:'Kit',up:UPI}];
 const Y=ids(T,f).find(id=>id!==X&&!T.units[id].defeated);const U=T.units[Y];const iy=synthD({type:tgtType,wounds:6,defense:'white'});U.def=iy;U.deployed=true;U.minis.forEach((m,j)=>{m.dead=j>0;if(j>0)m.old=true;m.x=T.units[X].minis[0].x+gap+2*R_SMALL;m.y=T.units[X].minis[0].y});U.minis[0].wounds=wounds;U.tokens.ion=ion;U.tokens.vdmg=vdmg;U.tokens.poison=poison;
 T.units[Y].tokens.suppression=0;ids(T,f).filter(id=>id!==X&&id!==Y).forEach((id,i)=>{T.units[id].minis.forEach((m,j)=>{m.x=60+i*3;m.y=50+j})});
 return {T,X,Y,f}}
const nTok=(U,kind)=>(U.minis[0].wounds||0)+(kind==='Repair'?(U.tokens.ion||0)+(U.tokens.vdmg||0):(U.tokens.poison||0));
for(const kind of ['Repair','Treat'])for(const Xn of [1,2,3])for(const [w,io,vd,po] of [[3,0,0,0],[1,2,0,0],[0,1,1,0],[2,0,0,2],[0,0,0,0],[0,0,0,3],[1,0,3,0]]){
 const tt=kind==='Repair'?'Ground Vehicle':'Trooper';const g=capGame(kind,Xn,2,tt,w,io,vd,po,3);if(!g)continue;
 const before=nTok(g.T.units[g.Y],kind);const r=ap(g.T,{t:'ucard',p:g.f,uid:g.X,name:kind+' '+Xn+' (Kit)'});
 if(before===0){chk('REPAIR',!!r.error||!(r.state.pend||[]).some(q=>q.cand&&q.cand.includes(g.Y)),kind+' sin nada que quitar no debe ofrecer objetivo');continue}
 if(r.error){V('REPAIR',kind+' '+Xn+': '+r.error);continue}let S=r.state;const q=(S.pend||[]).find(x=>x.eff==='capTgt');if(!q){V('REPAIR',kind+': sin selección de objetivo');continue}
 S=settle(ap(S,{t:'decide',p:g.f,uids:[g.Y]}).state);const after=nTok(S.units[g.Y],kind);const want=Math.min(Xn,before);
 chk('REPAIR',before-after===want,kind+' '+Xn+' con '+w+' Heridas, '+io+' Ion, '+vd+' Daño, '+po+' Veneno: esperado quitar '+want+', motor '+(before-after))}
// alcance (Range 1 y LOS) y capacidad
for(const gap of [3,5.9,6.6,12]){const g=capGame('Treat',1,2,'Trooper',2,0,0,0,gap);const r=ap(g.T,{t:'ucard',p:g.f,uid:g.X,name:'Treat 1 (Kit)'});const has=!r.error&&(r.state.pend||[]).some(q=>q.cand&&q.cand.includes(g.Y));chk('REPAIR',has===(gap<=6.001),'Treat con aliada a '+gap+'": debe '+(gap<=6.001?'poder':'no poder')+' elegirla, motor '+(has?'puede':'no puede'))}
for(const [cap,used] of [[2,0],[2,1],[2,2],[1,1]]){const g=capGame('Treat',1,cap,'Trooper',3,0,0,0,3,used);const r=ap(g.T,{t:'ucard',p:g.f,uid:g.X,name:'Treat 1 (Kit)'});const can=!r.error;chk('REPAIR',can===(used<cap),'Treat Capacity '+cap+' con '+used+' usos: debe '+(used<cap?'poder':'no poder')+' usarla, motor '+(can?'puede':'no puede'))}
// los droides y vehículos no pueden recibir Treat y los Trooper no Droide no pueden recibir Repair
for(const [kind,tt] of [['Treat','Droid Trooper'],['Treat','Ground Vehicle'],['Repair','Trooper']]){const g=capGame(kind,1,2,tt,2,1,1,1,3);const r=ap(g.T,{t:'ucard',p:g.f,uid:g.X,name:kind+' 1 (Kit)'});const has=!r.error&&(r.state.pend||[]).some(q=>q.cand&&q.cand.includes(g.Y));chk('REPAIR',!has,kind+' no puede elegir un '+tt)}
// Restaurar hasta X miniaturas derrotadas esta Ronda
for(const kind of ['Treat','Repair'])for(const Xn of [1,2,3])for(const nd of [1,2,3]){const tt=kind==='Repair'?'Ground Vehicle':'Trooper';const g=capGame(kind,Xn,2,tt,0,0,0,0,3);if(!g)continue;const U=g.T.units[g.Y];U.minis.forEach((m,j)=>{m.dead=j>0&&j<=nd;m.old=false;if(j>nd&&j>0){m.dead=true;m.old=true}});
 const r=ap(g.T,{t:'ucard',p:g.f,uid:g.X,name:kind+' '+Xn+' (Kit)'});if(r.error){V('RESTORE',kind+': '+r.error);continue}const S=settle(ap(r.state,{t:'decide',p:g.f,uids:[g.Y]}).state);
 const alive=S.units[g.Y].minis.filter(m=>!m.dead).length;const want=1+Math.min(Xn,nd);chk('RESTORE',alive===want,kind+' '+Xn+' con '+nd+' derrotadas esta Ronda: esperado '+want+' miniaturas vivas, motor '+alive)}
UNVERIFIED.push(
 'Repair/Treat: no se prueba la Herida en la carta (que no cuenta como Herida de unidad) ni varios Repair distintos en la misma activación',
 'Observe X: solo se comprueba el candidato y las fichas ganadas, no el gasto de fichas de Observation (oráculo 15) ni su retirada en la Fase Final',
 'Distract: solo candidatos (Range 2, LOS, Trooper); no se comprueba la obligación de atacar a la unidad que usó Distract',
 'Inspire X: no se comprueba con varias unidades con Inspire a la vez ni cuando la unidad termina derrotada',
 'Incognito: solo la regla de Range 1 y la pérdida al defender; no se prueba con Flying Vehicle ni el inicio de activación voluntario',
 'Ram X, Jump X, Guidance, Entourage, Transport y Scout X: requieren movimiento completo o fase de despliegue (cubiertos en parte por los oráculos 4 y 9)'
);
console.log('casos',cases,'violaciones',viol.length);
if(process.env.LIST){console.log('UNVERIFIED ('+UNVERIFIED.length+'):');UNVERIFIED.forEach((x,i)=>console.log(' '+(i+1)+'. '+x))}
if(viol.length){const g={};viol.forEach(v=>g[v]=(g[v]||0)+1);Object.keys(g).slice(0,25).forEach(k=>console.log(' ✗',k.slice(0,300),g[k]>1?'(x'+g[k]+')':''));process.exit(1)}else console.log('SIN VIOLACIONES');
