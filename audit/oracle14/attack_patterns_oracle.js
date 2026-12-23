// Oráculo 14 (palabras clave de ataque, fichas y reservas adicionales): Assault X, Sniper Team, Low Profile, Smoke, Jedi Hunter, Beam X, Gunslinger, Teamwork, Target X, Defend X, Disciplined X; expectativas desde el glosario (p.50-62).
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
const RK={white:1,black:2,red:3};const rankSum=cols=>cols.reduce((t,c)=>t+RK[c],0);
const colsOf=r=>r&&r.roll&&r.roll[0]?r.roll[0].col:null;
// ===== A1 Assault X: si el defensor está a Range 1 del líder atacante, mejora X dados del arma (blanco->negro->rojo) =====
for(const dice of [{white:3},{black:2,white:1},{red:2,black:1},{red:3},{white:1,black:1,red:1}])for(const X of [1,2,3])for(const near of [true,false])for(const kind of ['rng','mel']){
 const w={dice,kw:['Assault '+X]};const o={atk:BL(12),w,dx:near?(kind==='mel'?2*R_SMALL:6+2*R_SMALL):(kind==='mel'?2*R_SMALL:12)};const r=kind==='mel'?melS(Object.assign(o,{dx:undefined})):rng(o);
 if(kind==='mel'&&!near)continue;const cols=colsOf(r);if(!cols){V('ASSAULT','sin tirada');continue}
 const base=rankSum([].concat(...Object.keys(dice).map(c=>Array(dice[c]).fill(c))));const nonRed=(dice.white||0)+(dice.black||0);const want=base+(near?Math.min(X,nonRed):0);
 chk('ASSAULT',rankSum(cols)===want&&cols.length===Object.values(dice).reduce((a,b)=>a+b,0),'Assault '+X+' dados '+JSON.stringify(dice)+' '+kind+' '+(near?'a Range 1':'lejos')+': esperado valor de dados '+want+', motor '+rankSum(cols)+' ('+cols.join(',')+')')}
// ===== A2 Sniper Team: si el pool tiene solo armas Sniper Team y no se movió, mejora todos los dados =====
for(const dice of [{white:2},{black:2},{red:2},{white:1,black:1}])for(const sn of [true,false]){
 const r=rng({atk:BL(8),w:{dice,kw:sn?['Sniper Team']:[]}});const cols=colsOf(r);if(!cols){V('SNIPER','sin tirada');continue}
 const base=rankSum([].concat(...Object.keys(dice).map(c=>Array(dice[c]).fill(c))));const nonRed=(dice.white||0)+(dice.black||0);
 chk('SNIPER',rankSum(cols)===base+(sn?nonRed:0),'Sniper Team='+sn+' dados '+JSON.stringify(dice)+': esperado '+(base+(sn?nonRed:0))+', motor '+rankSum(cols))}
{const r=rng({atk:BL(8),w:{dice:{white:2},kw:['Sniper Team']},pre:(T,X)=>{T.units[X].moved=true}});/* S.cur.moved: ver abajo */}
{let ok=0;for(const mv of [false,true]){const r=rng({atk:BL(8),w:{dice:{white:2},kw:['Sniper Team']},pre2:null,pre:(T,X)=>{T.cur=T.cur||{};if(mv)T.cur.moved=true}});const cols=colsOf(r);if(!cols)continue;chk('SNIPER',rankSum(cols)===(mv?2:4),'Sniper Team '+(mv?'tras mover':'sin mover')+': esperado '+(mv?2:4)+', motor '+rankSum(cols))}}
// ===== A3 Low Profile: con Cobertura, la reserva de Cobertura tira 1 dado menos y añade 1 d automático =====
for(const lp of [false,true])for(const H of [1,2,5])for(const cvK of [1,2]){
 const r=rng({atk:Array(H).fill('hit'),def:BL(12),dkw:['Cover '+cvK].concat(lp?['Low Profile']:[]),w:{dice:{red:H},kw:[]}});if(!r||!r.sum){V('LOWPROF','sin resultado');continue}
 const want=H-(lp?1:0);chk('LOWPROF',wd(r)===want,'Low Profile='+lp+' Cover '+cvK+' con '+H+' impactos y dados en blanco: esperado '+want+' Heridas, motor '+wd(r))}
// ===== A4 Smoke: Trooper cuyo líder está a Range 1 de una ficha de Humo mejora su Cobertura en 1; si el atacante (Trooper) está a Range 1 de Humo, el defensor mejora 1; acumulativo y máx. 2; una ficha cuenta una vez =====
const smokeCase=(tag,smokes,expCover,o)=>{o=o||{};const r=rng(Object.assign({atk:Array(4).fill('hit'),def:BL(10),w:{dice:{red:4},kw:[]},pre:(T,X,EN)=>{const m=T.units[EN].minis[0],a=T.units[X].minis[0];T.smoke=smokes.map(s=>({x:(s.at==='d'?m.x:a.x)+(s.dx||0),y:(s.at==='d'?m.y:a.y)+(s.dy||0),r:0.5}))}},o));
 if(!r||!r.sum){V('SMOKE',tag+': sin resultado');return}const cv=r.ev.find(e=>e.t==='cover');chk('SMOKE',cv&&cv.cover===expCover,'Humo '+tag+': esperado cobertura '+expCover+', motor '+(cv&&cv.cover))};
smokeCase('sin fichas',[],'none');
smokeCase('1 ficha junto al defensor',[{at:'d',dx:2}],'light');
smokeCase('2 fichas junto al defensor',[{at:'d',dx:2},{at:'d',dy:3}],'heavy');
smokeCase('3 fichas (tope 2)',[{at:'d',dx:2},{at:'d',dy:3},{at:'d',dy:-3}],'heavy');
smokeCase('1 ficha junto al atacante',[{at:'a',dx:-2}],'light');
smokeCase('ficha lejos de ambos',[{at:'d',dx:30,dy:20}],'none');
smokeCase('ficha cerca de ambos (cuenta 1 vez)',[{at:'a',dx:3}],'light',{dx:3+2*R_SMALL+0.5});
smokeCase('ficha junto al defensor y otra junto al atacante',[{at:'d',dx:2},{at:'a',dx:-2}],'heavy');
// ===== A5 Jedi Hunter: contra unidades con icono de mejora Force, el atacante gana c:b (surge->crit) =====
for(const jh of [false,true])for(const force of [0,1,2])for(const sg of [1,3]){
 const r=rng({atk:Array(sg).fill('surge'),aover:{kw:jh?['Jedi Hunter']:[]},dover:{upgrades:force?{Force:force}:{}},w:{dice:{red:sg},kw:[]}});if(!r||!r.sum){V('JEDIH','sin resultado');continue}
 const want=(jh&&force>0)?sg:0;chk('JEDIH',wd(r)===want&&r.sum.crits===want,'Jedi Hunter='+jh+' defensor con Force '+force+' y '+sg+' surge: esperado '+want+' críticos, motor '+r.sum.crits)}
// Low Profile: la reserva de Cobertura tira 1 dado menos (los dados del guion se consumen en orden) y suma 1 d automático
for(const lp of [false,true])for(const cvK of [1,2])for(const H of [3,5])for(const QDx of [['blank','block','surge','block','blank','blank','blank'],['block','surge','block','surge','blank','blank','blank']]){
 const r=rng({atk:Array(H).fill('hit'),def:QDx.slice().concat(BL(10)),dkw:['Cover '+cvK].concat(lp?['Low Profile']:[]),w:{dice:{red:H},kw:[]}});if(!r||!r.sum){V('LOWPROF','sin resultado');continue}
 const nr=H-(lp?1:0);const pool=QDx.slice(0,nr);const cn=Math.min(H,pool.filter(f=>f==='block').length+(cvK===2?pool.filter(f=>f==='surge').length:0)+(lp?1:0));
 const ce=r.ev.find(e=>e.t==='coverCancel');chk('LOWPROF',ce&&ce.n===cn,'Low Profile='+lp+' Cover '+cvK+' '+H+' impactos dados '+QDx.slice(0,nr).join(',')+': esperado cancelar '+cn+', motor '+(ce&&ce.n));
 const rest=H-cn;const dd=QDx.slice(nr,nr+rest);const want=Math.max(0,rest-dd.filter(f=>f==='block').length);chk('LOWPROF',wd(r)===want,'Low Profile='+lp+' Cover '+cvK+' '+H+' impactos: esperado '+want+' Heridas, motor '+wd(r))}
// ===== B Beam X y Gunslinger: defensores adicionales (p.33, glosario) =====
function multi(o){D.units.length=BASEN;const sc=scene(0,6+2*R_SMALL,{token:0});if(!sc)return null;const {T,X,EN,f}=sc;
 const ia=synthA(o.w||{dice:{red:2},kw:[]},Object.assign({kw:o.akw||[]},{}));T.units[X].def=ia;T.units[X].minis.forEach((m,j)=>{if(j>0)m.dead=true});T.units[X].tokens.aim=0;
 const es=ids(T,1-f).filter(id=>id!==EN);const ex=[];
 const base=T.units[EN].minis[0];
 // enemigos extra colocados en cadena: cada uno a la distancia indicada del anterior (centro a centro, en y)
 let px=base.x,py=base.y+3.45;
 (o.chain||[]).forEach((d,i)=>{const id=es[i];const U=T.units[id];U.deployed=true;U.defeated=false;U.minis.forEach((m,j)=>{m.dead=j>0;m.x=px+(d.dx||0);m.y=py+(d.dy||0)});px=U.minis[0].x;py=U.minis[0].y;ex.push(id);if(d.type)D.units[U.def].type=d.type});
 QA=BL(60);QD=BL(60);
 return {T,X,EN,f,ex}}
const tryAtk=(m,extra)=>{const act={t:'attack',p:m.f,uid:m.X,target:m.EN,choices:[{mini:0,weapon:1}],extra};const r=ap(m.T,act);return r};
const W1=(kw)=>({dice:{red:2},kw:kw.slice(),rng:'1-3'});
// Beam X: hasta X ataques adicionales con el arma Beam, contra defensores distintos cada uno a Range 1 del anterior, con LOS y sin alcance máximo
for(const X of [1,2,3])for(const nExtra of [1,2,3,4]){
 const m=multi({w:W1(['Beam '+X]),chain:[{dx:0,dy:0},{dx:0,dy:0},{dx:0,dy:0},{dx:0,dy:0}].map((c,i)=>({dx:0,dy:2.5}))});if(!m||m.ex.length<nExtra){continue}
 const extra=m.ex.slice(0,nExtra).map(id=>({target:id,choices:[{mini:0,weapon:1}],beam:true}));
 const r=tryAtk(m,extra);const want=nExtra<=X;
 chk('BEAM',!r.error===want,'Beam '+X+' con '+nExtra+' ataques adicionales: debe '+(want?'permitirse':'rechazarse')+', motor '+(r.error?'rechaza («'+r.error+'»)':'permite'))}
// Beam: el nuevo defensor debe estar a Range 1 del anterior; no necesita estar al alcance del arma
for(const gap of [2,5,8,14]){const m=multi({w:W1(['Beam 1']),chain:[{dx:0,dy:gap}]});if(!m)continue;const r=tryAtk(m,[{target:m.ex[0],choices:[{mini:0,weapon:1}],beam:true}]);
 // la 1ª defensora ocupa y=base+8; la distancia entre peanas es gap-ish (centros): usamos centros
 const dctr=gap;const bgap=dctr-2*R_SMALL*0; const want=(dctr-2*R_SMALL)<=6.001;chk('BEAM',!r.error===want,'Beam: 2º defensor a '+dctr+'" de centro a centro del 1º (hueco '+(dctr-2*R_SMALL).toFixed(2)+'): debe '+(want?'permitirse':'rechazarse')+', motor '+(r.error?'rechaza («'+r.error+'»)':'permite'))}
// Beam: solo con el arma que tiene Beam; sin Beam X no se permite el ataque adicional con beam:true
{const m=multi({w:W1([]),chain:[{dx:0,dy:2.5}]});const r=tryAtk(m,[{target:m.ex[0],choices:[{mini:0,weapon:1}],beam:true}]);chk('BEAM',!!r.error,'un arma sin Beam X no puede hacer ataques adicionales de Beam')}
// Beam X y Gunslinger no pueden usarse en el mismo ataque
{const m=multi({w:W1(['Beam 2']),akw:['Gunslinger'],chain:[{dx:0,dy:2.5},{dx:0,dy:2.5}]});const r=tryAtk(m,[{target:m.ex[0],choices:[{mini:0,weapon:1}],beam:true},{target:m.ex[1],choices:[{mini:0,weapon:1}],gun:true}]);chk('BEAM',!!r.error,'Beam y Gunslinger en el mismo ataque deben rechazarse')}
// Gunslinger: 1 vez por ataque, reserva con 1 sola arma a distancia ya aportada a otra reserva
{const m=multi({w:W1([]),akw:['Gunslinger'],chain:[{dx:0,dy:2.5}]});const r=tryAtk(m,[{target:m.ex[0],choices:[{mini:0,weapon:1}],gun:true}]);chk('GUNSL',!r.error,'Gunslinger: defensor adicional con el arma ya usada debe permitirse («'+r.error+'»)')}
{const m=multi({w:W1([]),chain:[{dx:0,dy:2.5}]});const r=tryAtk(m,[{target:m.ex[0],choices:[{mini:0,weapon:1}],gun:true}]);chk('GUNSL',!!r.error,'sin Gunslinger no se puede declarar defensor adicional con un arma ya usada')}
{const m=multi({w:W1([]),akw:['Gunslinger'],chain:[{dx:0,dy:2.5},{dx:0,dy:2.5}]});const r=tryAtk(m,[{target:m.ex[0],choices:[{mini:0,weapon:1}],gun:true},{target:m.ex[1],choices:[{mini:0,weapon:1}],gun:true}]);chk('GUNSL',!!r.error,'Gunslinger solo una vez por ataque')}
{const m=multi({w:{dice:{red:2},kw:[],rng:'melee'},akw:['Gunslinger'],chain:[{dx:0,dy:2.5}]});const r=tryAtk(m,[{target:m.ex[0],choices:[{mini:0,weapon:1}],gun:true}]);chk('GUNSL',!!r.error,'Gunslinger: la reserva adicional debe ser un arma a distancia')}
// ===== T Teamwork: si una de las dos unidades gana Aim/Dodge a Range 2 de la otra, la otra gana 1 ficha del mismo tipo =====
for(const tok of ['aim','dodge'])for(const dist of [4,11,13,20])for(const dir of ['holder','named']){
 D.units.length=BASEN;const sc=scene(0,10,{token:0});if(!sc)continue;const {T,X,EN,f}=sc;const Y=ids(T,f).find(id=>id!==X&&!T.units[id].defeated);
 const nameY='O10Y';const iy=synthD({kw:dir==='holder'?[]:['Teamwork: O10A'],defense:'white'});D.units[iy].name=nameY;const ix=synthA({},{kw:dir==='holder'?['Teamwork: '+nameY]:[]});
 T.units[X].def=ix;T.units[Y].def=iy;T.units[Y].deployed=true;T.units[Y].minis.forEach((m,j)=>{m.dead=false;m.x=10+dist+2*R_SMALL;m.y=14+j*1.15});T.units[Y].tokens.aim=0;T.units[Y].tokens.dodge=0;T.units[X].tokens.aim=0;T.units[X].tokens.dodge=0;
 const r=ap(T,{t:tok,p:f,uid:X});if(r.error){V('TEAMWORK',r.error);continue}const S=settle(r.state);
 const want=dist<=12?1:0;chk('TEAMWORK',S.units[Y].tokens[tok]===want&&S.units[X].tokens[tok]===1,'Teamwork ('+dir+') '+tok+' con aliada a '+dist+'" (hueco '+dist+'): esperado '+want+' ficha para la otra y 1 para la activa, motor '+S.units[Y].tokens[tok]+'/'+S.units[X].tokens[tok])}
// ===== O Target X / Defend X / Disciplined X tras recibir una Orden =====
function orderGame(kw,sup,seed){D.units.length=BASEN;const S0=cmdGame('Rebel',['Rebel Troopers','Rebel Troopers','Rebel Veterans','Luke Skywalker','AT-RT','Rebel Commandos'],'Empire',['Stormtroopers','Stormtroopers','Scout Troopers','Darth Vader','AT-ST','Snowtroopers'],GEN,GEN,seed||5);
 let T=settle(play(S0,34,47).state);const NOM=p=>{const us=ids(T,p).filter(id=>!T.units[id].defeated);return us.find(id=>rankOf(T,id)==='Commander')||us.find(id=>rankOf(T,id)==='Operative')||us.find(id=>/Trooper/.test(D.units[T.units[id].def].type))};
 for(const p of [T.turn,1-T.turn]){T=settle(T);T=settle(ap(T,{t:'nominate',p,uid:NOM(p)}).state)}
 const p=T.turn;const cnt=+/^(\d+)/.exec(D.commands[T.players[p].played].units)[1];const fr=ids(T,p).filter(id=>!T.units[id].defeated&&!T.units[id].order&&!D.units[T.units[id].def].aff);
 const U=fr[0];const base=D.units[T.units[U].def];const sd=clone(base);sd.name='O14T';sd.kw=(base.kw||[]).concat(kw);D.units.push(sd);T.units[U].def=D.units.length-1;T.units[U].tokens.suppression=sup;T.units[U].tokens.aim=0;T.units[U].tokens.dodge=0;
 const r=ap(T,{t:'issue',p,uids:fr.slice(0,cnt)});return {r,U,p}}
for(const [k,X] of [['Target',1],['Target',2],['Defend',1],['Defend',2]])for(const sd of [0]){const g=orderGame([k+' '+X],0);if(g.r.error){V('ORDER',k+': '+g.r.error);continue}const S=settle(g.r.state);const tk=k==='Target'?'aim':'dodge';chk('ORDER',S.units[g.U].tokens[tk]===X,k+' '+X+' tras recibir una Orden: esperado '+X+' ficha(s) de '+tk+', motor '+S.units[g.U].tokens[tk])}
for(const X of [1,2,3])for(const sup of [0,1,2,4]){const g=orderGame(['Disciplined '+X],sup);if(g.r.error){V('ORDER','Disciplined: '+g.r.error);continue}const q=(g.r.state.pend||[]).find(x=>x.eff==='disciplined');const mx=Math.min(X,sup);
 if(mx===0){chk('ORDER',!q,'Disciplined '+X+' sin Supresión no debe preguntar');continue}
 const want=[];for(let n=mx;n>=0;n--)want.push(String(n));chk('ORDER',q&&q.opts.join()===want.join(),'Disciplined '+X+' con '+sup+' Supresión: opciones esperadas '+want.join('/')+', motor '+(q&&q.opts.join('/')));
 if(q){const S1=settle(ap(g.r.state,{t:'decide',p:g.p,choice:String(mx)}).state);chk('ORDER',S1.units[g.U].tokens.suppression===sup-mx,'Disciplined: quitar '+mx+' deja '+(sup-mx)+', motor '+S1.units[g.U].tokens.suppression);
  const S0=settle(ap(g.r.state,{t:'decide',p:g.p,choice:'0'}).state);chk('ORDER',S0.units[g.U].tokens.suppression===sup,'Disciplined: elegir 0 conserva todas ('+sup+'), motor '+S0.units[g.U].tokens.suppression)}}
// Beam: cada ataque adicional usa solo el arma Beam (sus dados) aunque el defensor esté fuera del alcance máximo del arma (más de 3 de Range)
{const m=multi({w:W1(['Beam 3']),chain:[{dx:0,dy:6.5},{dx:0,dy:6.5},{dx:0,dy:6.5}]});if(m){const r=tryAtk(m,m.ex.map(id=>({target:id,choices:[{mini:0,weapon:1}],beam:true})));
 const far=m.T.units[m.ex[2]].minis[0];const dist=Math.hypot(far.x-m.T.units[m.X].minis[0].x,far.y-m.T.units[m.X].minis[0].y);
 chk('BEAM',!r.error&&dist>18,'Beam fuera del alcance máximo del arma ('+dist.toFixed(1)+'" > 18"): debe permitirse («'+r.error+'»)');
 if(!r.error){const pools=r.events.filter(e=>e.t==='extraPool').length;const rolls=r.events.filter(e=>e.t==='roll');chk('BEAM',pools===3&&rolls.length===4&&rolls.every(x=>x.dice.length===2),'Beam 3: esperado 3 reservas adicionales y 4 tiradas de 2 dados, motor '+pools+' reservas y '+rolls.length+' tiradas ('+rolls.map(x=>x.dice.length).join(',')+')')}}}
UNVERIFIED.push(
 'Assault X / Sniper Team: no se comprueba qué dados concretos se mejoran (el motor elige; solo se verifica la suma de valores de dado) ni Sniper Team con una miniatura sin LOS a ninguna defensora',
 'Beam X: no se prueban ataques adicionales de Beam con LOS bloqueada por terreno ni que cada ataque adicional no genere más ataques (Declare Additional Defender)',
 'Gunslinger: no se comprueba con armas Arsenal ni con varias minis contribuyendo a la misma reserva',
 'Teamwork: se verifica Aim y Dodge a Range 2 en ambos sentidos, pero no con varios aliados con el mismo nombre ni cuando el token se gana por efectos de carta',
 'Smoke: solo se comprueba con defensor Trooper; el motor no aplica el Humo del atacante cuando el defensor es Vehículo (el glosario no lo excluye explícitamente)',
 'Target X / Defend X / Disciplined X: no se prueban cuando la Orden llega por Coordinate, HQ Uplink u otras cartas que emiten Órdenes (cubierto parcialmente por el oráculo 2)'
);
console.log('casos',cases,'violaciones',viol.length);
if(process.env.LIST){console.log('UNVERIFIED ('+UNVERIFIED.length+'):');UNVERIFIED.forEach((x,i)=>console.log(' '+(i+1)+'. '+x))}
if(viol.length){const g={};viol.forEach(v=>g[v]=(g[v]||0)+1);Object.keys(g).slice(0,25).forEach(k=>console.log(' ✗',k.slice(0,300),g[k]>1?'(x'+g[k]+')':''));process.exit(1)}else console.log('SIN VIOLACIONES');
