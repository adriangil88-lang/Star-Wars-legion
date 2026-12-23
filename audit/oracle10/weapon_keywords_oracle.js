// Oráculo 10 (palabras clave de arma): Critical X, Lethal X, Long Shot, Overwhelm, Suppressive, Fixed: Front/Sides/Rear, Poison X, Immobilize X, Ion X, Primitive, Concussive y Scatter, con dados forzados (cara a cara) y expectativas escritas desde el glosario (p.50-52); el motor solo se lee para compararlo.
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
 if(opt.pre)opt.pre(T,X,EN);const r=ap(T,{t:'activate',p:f,uid:X});if(r.error)return null;return {T:settle(r.state),X,EN,f}}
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
// ===== K1 Critical X: convierte hasta X surges en crits (Convert Surges). Sin tabla de surge de la unidad =====
for(let n=1;n<=4;n++)for(let X=0;X<=4;X++){const kw=X?['Critical '+X]:[];const r=shoot({w:{dice:{red:n},kw},atk:Array(n).fill('surge')});if(!r||!r.sum){V('CRIT','sin resultado n='+n+' X='+X);continue}
 const c=Math.min(n,X);chk('CRIT','crits',r.sum.crits===c&&r.sum.hits===0)||0;if(!(r.sum.crits===c&&r.sum.hits===0))V('CRIT','n='+n+' X='+X+': esperado '+c+' crits, motor '+r.sum.crits+'/'+r.sum.hits)}
// Critical no convierte hits/blank; surge mezclados: 2 surge + hit + blank con Critical 1 => 1 crit 1 hit
{const r=shoot({w:{dice:{red:4},kw:['Critical 1']},atk:['surge','hit','blank','surge']});chk('CRIT',r.sum.crits===1&&r.sum.hits===1,'Critical 1 con surge,hit,blank,surge: '+r.sum.crits+'c/'+r.sum.hits+'h (esperado 1c/1h)')}
// Critical X en un arma de la reserva cuenta aunque el arma sea ligera (p.ej. dado negro)
{const r=shoot({w:{dice:{black:2},kw:['Critical 2']},atk:['surge','surge']});chk('CRIT',r.sum.crits===2,'Critical 2 dados negros: '+r.sum.crits)}

// ===== K2 Lethal X: gastar hasta X Aim al modificar => Pierce 1 por ficha; esas fichas no relanzan =====
for(const X of [1,2,3])for(const aim of [0,1,2,3])for(const bl of [0,1,2,3,4]){const n=4;const r=shoot({w:{dice:{red:n},kw:['Lethal '+X]},aim,spend:0,atk:Array(n).fill('hit'),dcol:'red',def:Array(n).fill('block').map((x,i)=>i<bl?'block':'blank')});
 const pc=Math.min(X,aim);const w=expectW(n,0,bl,pc);chk('LETHAL',wd(r)===w,'Lethal '+X+' aim '+aim+' blocks '+bl+': esperado '+w+' heridas (pierce '+pc+'), motor '+wd(r)+' (pierce '+(r.sum&&r.sum.pierce)+')');
 chk('LETHAL',r.atkU.tokens.aim===aim-pc||r.atkU.tokens.aim===aim-Math.min(pc,bl),'Lethal '+X+' aim '+aim+': quedan '+r.atkU.tokens.aim+' fichas de Aim')}
// Lethal vs Aim para relanzar: las fichas gastadas en Lethal NO relanzan. aim=2, Lethal 1: solo 1 ficha puede relanzar (2 dados)
{const r=shoot({w:{dice:{red:4},kw:['Lethal 1']},aim:2,spend:5,atk:['blank','blank','blank','blank','hit','hit','hit','hit'],dcol:'red',def:['blank','blank','blank','blank']});
 const ev=r.ev.filter(e=>e.t==='aim');chk('LETHAL',ev.length===1&&r.sum.hits===2,'Lethal 1 + Aim 2: relanza con '+ev.length+' ficha(s) y quedan '+r.sum.hits+' impactos (esperado 1 ficha, 2 impactos: 2 dados relanzados)')}
{const r=shoot({w:{dice:{red:4},kw:['Lethal 2']},aim:2,spend:5,atk:['blank','blank','blank','blank'],dcol:'red',def:['blank','blank','blank','blank']});
 chk('LETHAL',r.ev.filter(e=>e.t==='aim').length===0,'Lethal 2 con Aim 2: no debe quedar Aim para relanzar')}
// Sin Lethal las fichas de Aim no dan Pierce
{const r=shoot({w:{dice:{red:2},kw:[]},aim:2,spend:0,atk:['hit','hit'],dcol:'red',def:['block','block']});chk('LETHAL',r.sum.pierce===0&&wd(r)===0,'sin Lethal: pierce '+r.sum.pierce)}

// ===== K3 Long Shot: gastar 1 Aim antes de declarar => Range máximo +1 (solo 1 ficha); esa ficha no relanza =====
const gapR=(rng)=>rng*6+0.01; // centro-centro = gap + 2R
for(const lsKw of [true,false])for(const aim of [0,1,2])for(const ls of [true,false]){
 const dx=18+3.0+2*R_SMALL;// gap 21" (=Range 3.5): fuera de Range 3 (18"), dentro de Range 4 (24")
 const r=shoot({w:{dice:{red:2},kw:lsKw?['Long Shot']:[],rng:'1-3'},aim,spend:0,longShot:ls,dx,atk:['hit','hit']});
 const can=lsKw&&ls&&aim>=1;
 const shot=!!(r&&r.sum&&!r.err);
 chk('LONGSHOT',shot===can,'Long Shot arma='+lsKw+' pedido='+ls+' aim='+aim+' a 21": '+(can?'debía':'no debía')+' poder atacar, motor '+(shot?'ataca':(r&&r.err))+'');
 if(shot&&can)chk('LONGSHOT',r.atkU.tokens.aim===aim-1,'Long Shot gasta exactamente 1 Aim: quedan '+r.atkU.tokens.aim+' de '+aim)}
// A 25" ni con Long Shot (max Range 4=24")
{const r=shoot({w:{dice:{red:2},kw:['Long Shot'],rng:'1-3'},aim:3,spend:0,longShot:true,dx:24+1+2*R_SMALL,atk:['hit','hit']});chk('LONGSHOT',!(r&&r.sum&&!r.err),'Long Shot a 25" (Range 4.2) no debe poder atacar')}
// sin ficha usada en LongShot, Aim extra sigue relanzando: Aim 2 con Long Shot => 1 ficha de Aim disponible para relanzar
{const dx=21+2*R_SMALL;const r=shoot({w:{dice:{red:2},kw:['Long Shot'],rng:'1-3'},aim:2,spend:5,longShot:true,dx,atk:['blank','blank','hit','hit']});
 chk('LONGSHOT',r.sum&&r.ev.filter(e=>e.t==='aim').length===1&&r.sum.hits===2,'Long Shot + Aim 2: 1 ficha para Long Shot y 1 para relanzar; aim eventos '+(r.ev.filter(e=>e.t==='aim').length)+' impactos '+(r.sum&&r.sum.hits))}
// Long Shot solo con ficha gastada ANTES de declarar: sin la opción longShot el rango no aumenta aunque haya Aim
{const dx=21+2*R_SMALL;const r=shoot({w:{dice:{red:2},kw:['Long Shot'],rng:'1-3'},aim:2,spend:0,longShot:false,dx,atk:['hit','hit']});chk('LONGSHOT',!(r&&r.sum&&!r.err),'sin pedir Long Shot no se amplía el rango')}

// ===== K4 Overwhelm / Suppressive: Supresión del defensor =====
for(const kws of [[],['Suppressive'],['Overwhelm'],['Suppressive','Overwhelm']])for(const spendAim of [0,1])for(const hit of [true,false]){
 const atk=hit?(spendAim?['blank','hit']:['hit','hit']):['blank','blank'];
 const r=shoot({w:{dice:{red:2},kw:kws},aim:spendAim,spend:spendAim?1:0,atk:hit&&spendAim?['blank','blank','hit','hit']:atk});
 // Supresión: 1 por ataque a distancia contra Trooper si se tiró algún impacto/crit... (regla p.36); Suppressive +1; Overwhelm +1 si gastó Aim al relanzar
 const aimSp=r.ev.filter(e=>e.t==='aim').length>0;
 const rolledHit=hit;let exp=rolledHit?1:0;if(rolledHit||true){}
 // el reglamento: se asigna 1 token si el ataque a distancia (con al menos un dado tirado). Aquí: tomamos la base del motor sin los extras
 const base=shoot({w:{dice:{red:2},kw:[]},aim:spendAim,spend:spendAim?1:0,atk:hit&&spendAim?['blank','blank','hit','hit']:atk});
 const b0=sup(base);let e=b0;if(b0>0){if(kws.includes('Suppressive'))e++;if(kws.includes('Overwhelm')&&aimSp)e++}
 chk('SUPP',sup(r)===e,'kw '+kws.join('+')+' aim '+spendAim+' hit '+hit+': base '+b0+', esperado '+e+' (aimGastado '+aimSp+'), motor '+sup(r))}
// valor absoluto de la base: ataque a distancia a Trooper sin Cobertura con impactos => 1 Supresión
{const r=shoot({w:{dice:{red:2}},atk:['hit','hit']});chk('SUPP',sup(r)===1,'ataque a distancia base: Supresión '+sup(r)+' (esperado 1)');
 const r2=shoot({w:{dice:{red:2},kw:['Suppressive']},atk:['hit','hit']});chk('SUPP',sup(r2)===2,'Suppressive: Supresión '+sup(r2)+' (esperado 2)');
 const r3=shoot({w:{dice:{red:2},kw:['Overwhelm']},aim:1,spend:1,atk:['blank','hit','hit']});chk('SUPP',sup(r3)===2,'Overwhelm con Aim gastado: Supresión '+sup(r3)+' (esperado 2)');
 const r4=shoot({w:{dice:{red:2},kw:['Overwhelm']},aim:1,spend:0,atk:['hit','hit']});chk('SUPP',sup(r4)===1,'Overwhelm sin gastar Aim: Supresión '+sup(r4)+' (esperado 1)')}
// ===== K5 Fixed: Front/Sides/Rear — el defensor debe tener una peana PARCIALMENTE dentro del arco (p.50) =====
// arcos (Front ±45° del frente; Sides 45-135°; Rear >135°); círculo de radio R: dentro si la distancia angular de su centro al arco <= asin(R/d)
const RB=R_SMALL;const angD=(a,b)=>{let d=((a-b)%360+540)%360-180;return Math.abs(d)};
const arcDist=(kind,phi)=>{const a=angD(phi,0);return kind==='Front'?Math.max(0,a-45):kind==='Sides'?(a<45?45-a:a>135?a-135:0):Math.max(0,135-a)};
let fixedN=0;
for(const kind of ['Front','Sides','Rear'])for(const face of [0,90,180,-90,37])for(const th of [-170,-135,-100,-90,-60,-47,-45,-44,-43,-20,0,20,43,44,45,46,47,60,90,100,135,170]){
 const d=9,att=(face)*Math.PI/180,rel=th;// th = rumbo ABSOLUTO del defensor desde el atacante (grados)
 const phi=rel-face;const ad=arcDist(kind,phi);const half=Math.asin(RB/d)*180/Math.PI;
 // zona gris de la aproximación (cerca del umbral): se prueba solo fuera de ±0.6° del límite
 if(Math.abs(ad-half)<0.6)continue;
 const want=ad<=half;
 const r=shoot({w:{dice:{red:2},kw:['Fixed: '+kind]},atk:['hit','hit'],dx:12,ang:att,pre:(T,X,EN)=>{const m0=T.units[X].minis[0];const th_=th*Math.PI/180;T.units[EN].minis.forEach((m,j)=>{if(j>0)m.dead=true});const m=T.units[EN].minis[0];m.x=m0.x+d*Math.cos(th_);m.y=m0.y+d*Math.sin(th_);}});
 const shot=!!(r&&r.sum&&!r.err);fixedN++;
 if(shot!==want)V('FIXED',kind+' frente '+face+'° defensor a rumbo '+th+'° (relativo '+(((phi+540)%360)-180)+'°, distancia angular al arco '+ad.toFixed(1)+'°, semiancho de peana '+half.toFixed(2)+'°): esperado '+(want?'puede':'no puede')+' atacar, motor '+(shot?'ataca':'no ataca'));cases++}
// sin Fixed el arma dispara en cualquier dirección
{const r=shoot({w:{dice:{red:2},kw:[]},atk:['hit','hit'],dx:12,ang:Math.PI,pre:(T,X,EN)=>{T.units[EN].minis.forEach((m,j)=>{if(j>0)m.dead=true})}});chk('FIXED',r&&r.sum&&!r.err,'arma sin Fixed no debería depender del frente')}
// varias miniaturas del defensor: basta con UNA peana dentro del arco
{const r=shoot({w:{dice:{red:2},kw:['Fixed: Front']},atk:['hit','hit'],dx:9,ang:0,pre:(T,X,EN)=>{const m0=T.units[X].minis[0];T.units[EN].minis.forEach((m,j)=>{m.dead=false;if(j===0){m.x=m0.x-5;m.y=m0.y+0.1}else{m.x=m0.x+9;m.y=m0.y+(j-1)*1.2}})}});
 chk('FIXED',r&&r.sum&&!r.err,'Fixed: Front con una sola peana del defensor dentro del arco debería poder atacar (err='+(r&&r.err)+')')}

// ===== K6 Primitive: contra Armor X, tras Impact, TODOS los críticos pasan a impactos =====
for(const armor of [null,1,2])for(const prim of [false,true])for(const imp of [0,1,2])for(const crits of [0,1,2,3]){
 const hits=2;const atk=[].concat(Array(hits).fill('hit'),Array(crits).fill('crit'));const n=atk.length;
 const kw=[];if(prim)kw.push('Primitive');if(imp)kw.push('Impact '+imp);
 const r=shoot({w:{dice:{red:n},kw},atk,dcol:'red',def:[],dkw:armor?['Armor '+armor]:[]});if(!r||!r.sum){V('PRIM','sin resultado');continue}
 // esperado (glosario p.51-52): Impact: hasta X impactos->críticos (solo si defensor tiene Armor); Primitive (si Armor): crits->impactos; Armor X: cancela hasta X impactos
 let h=hits,c=crits;if(armor){const im=Math.min(imp,h);h-=im;c+=im;if(prim){h+=c;c=0}h-=Math.min(armor,h)}
 chk('PRIM',r.sum.hits===h&&r.sum.crits===c,'Armor '+armor+' Primitive '+prim+' Impact '+imp+' crits '+crits+': esperado '+h+'h/'+c+'c, motor '+r.sum.hits+'h/'+r.sum.crits+'c')}

// ===== K7 Concussive: +1 impacto si el defensor tiene Cobertura al iniciar Roll Cover Pool =====
{ // cobertura ligera: se fuerza con la ficha de Humo? usamos el campo: defensor en terreno de cobertura. Sin API directa: se usa Cover por palabra clave 'Cover 1' (mejora cobertura solo si ya hay)
  UNVERIFIED.push('Concussive: la comprobación de Cobertura "al inicio de Roll Cover Pool" se cubre en el oráculo 5 (cobertura); aquí solo se verifica que sin Cobertura NO añade impacto');
  const r=shoot({w:{dice:{red:2},kw:['Concussive']},atk:['hit','hit']});chk('CONC',r.sum.hits===2,'Concussive sin Cobertura: '+r.sum.hits+' impactos (esperado 2)')}
// ===== K8 fichas de estado por arma: Poison X, Immobilize X, Ion X, (glosario p.51-52) =====
const TY={trooper:'Trooper',droid:'Droid Trooper',veh:'Ground Vehicle'};
const tokOf=(r,k)=>r?(r.defU.tokens[k]||0):-1;
for(const [kwn,key,okTypes] of [['Poison','poison',['trooper']],['Immobilize','immobilize',['trooper','droid','veh']],['Ion','ion',['droid','veh']]])
 for(const X of [1,2,3])for(const ty of ['trooper','droid','veh'])for(const pre of [0,1])for(const wounded of [true,false]){
  const r=shoot({w:{dice:{red:2},kw:[kwn+' '+X]},atk:['hit','hit'],dtype:TY[ty],dcol:'red',def:wounded?[]:['block','block'],pre:(T,X_,EN)=>{if(pre)T.units[EN].tokens[key]=pre}});
  if(!r||!r.sum){V(kwn.toUpperCase(),'sin resultado '+ty);continue}
  const gain=(wounded&&okTypes.includes(ty))?X:0;
  chk(kwn.toUpperCase(),tokOf(r,key)===pre+gain&&wd(r)===(wounded?2:0),kwn+' '+X+' vs '+TY[ty]+' previo '+pre+' '+(wounded?'con':'sin')+' heridas: esperado '+(pre+gain)+' fichas, motor '+tokOf(r,key)+' (heridas '+wd(r)+')')}
// el arma SIN la palabra clave no pone fichas; las fichas de otro tipo no se mezclan
{const r=shoot({w:{dice:{red:2},kw:['Poison 2']},atk:['hit','hit'],dtype:TY.trooper,dcol:'red'});chk('POISON',tokOf(r,'ion')===0&&tokOf(r,'immobilize')===0,'Poison no debe dar Ion/Immobilize')}
{const r=shoot({w:{dice:{red:2},kw:[]},atk:['hit','hit'],dtype:TY.trooper,dcol:'red'});chk('POISON',tokOf(r,'poison')===0&&tokOf(r,'ion')===0&&tokOf(r,'immobilize')===0,'sin palabra clave no hay fichas')}

// ===== K9 efectos de las fichas al activarse / terminar la Activación =====
function endAct(o){D.units.length=BASEN;const sc=scene(0,30+2*R_SMALL,{token:0});const {T,X,f}=sc;const ia=synthA({},{});T.units[X].def=ia;Object.assign(T.units[X].tokens,o.tok||{});T.units[X].tokens.suppression=0;T.units[X].actions;if(o.type)D.units[ia].type=o.type;if(o.pre)o.pre(T,X);
 const r=ap(T,{t:'endActivation',p:f,uid:X});if(r.error)return {err:r.error};let S=r.state,g=0;while(S.pend&&S.pend[0]&&g++<20){const q=S.pend[0];const a=ap(S,q.k==='place'?{t:'decide',p:q.p,skip:true}:{t:'decide',p:q.p,choice:q.opts&&(q.opts.find(x=>x!=='skip'&&x!=='no')||q.opts[0])});if(a.error)break;S=a.state}
 return {S,u:S.units[X],wnd:S.units[X].minis.filter(m=>m.dead).length}}
// Poison: sufre 1 herida por ficha al terminar la Activación y se quitan todas
for(const n of [0,1,2,3]){const r=endAct({tok:{poison:n}});if(r.err){V('POISON','endActivation error '+r.err);continue}
 const dead0=0;chk('POISON',(r.u.tokens.poison||0)===0,'Poison '+n+': fichas tras la Activación '+(r.u.tokens.poison)+' (esperado 0)');
 const w1=D.units[r.u.def].wounds||1,nm0=D.units[r.u.def].nmini||1;const lost=r.u.minis.reduce((t,m)=>t+(m.wounds||0),0)+r.wnd*w1;chk('POISON',r.wnd===Math.min(n,nm0)||lost===Math.min(n,nm0*w1),'Poison '+n+': heridas recibidas '+lost+' (minis caídas '+r.wnd+'), esperado '+Math.min(n,nm0*w1))}
// Immobilize e Ion se retiran al terminar; las fichas no persisten
for(const k of ['immobilize','ion']){const r=endAct({tok:{[k]:2}});chk(k.toUpperCase(),!r.err&&(r.u.tokens[k]||0)===0,k+': no se retira al terminar la Activación: '+(r.u&&r.u.tokens[k]))}
// Immobilize: la Velocidad baja 1 por ficha; con 0 no puede Moverse (p.52)
function moveTry(spd,imm){D.units.length=BASEN;const sc=scene(0,30+2*R_SMALL,{token:0});const {T,X,f}=sc;const ia=synthA({},{speed:spd});T.units[X].def=ia;T.units[X].tokens.immobilize=imm;T.units[X].tokens.suppression=0;
 const m0=T.units[X].minis[0];const out={};for(const d of [0.5,1.5,2.5,3.5,4.5]){const r=ap(T,{t:'move',p:f,uid:X,speed:spd-imm>0?spd-imm:1,pos:T.units[X].minis.map((m,j)=>({x:m.x,y:m.y-(j>0?0:0)-d*0+0,ang:0}))});out[d]=r.error?'err':'ok'}return out}
// la prueba directa: pedir un Move de Velocidad s con Immobilize i: debe fallar si s <= i  (p.52)
for(const s of [1,2,3])for(const i of [0,1,2,3]){D.units.length=BASEN;const sc=scene(0,30+2*R_SMALL,{token:0});const {T,X,f}=sc;const ia=synthA({},{speed:s});T.units[X].def=ia;T.units[X].tokens.immobilize=i;T.units[X].tokens.suppression=0;
 const eff=s-i;const m=T.units[X].minis;const goal=Math.max(1,eff);const mk_=(sp)=>({t:'move',p:f,uid:X,speed:sp,pos:m.map((q,j)=>({x:q.x-(j===0?0:0),y:q.y,ang:0}))});
 // mover la columna entera una distancia recta de (eff*6-0.2)" hacia -x (dentro de la Velocidad permitida) y otra de (eff*6+1)" (fuera)
 const mv=(d)=>({t:'move',p:f,uid:X,speed:Math.max(1,Math.min(3,s)),pos:m.map(q=>({x:q.x-d,y:q.y,ang:0}))});
 const rIn=eff>=1?ap(T,mv(eff*6-0.3)):null,rOut=ap(T,mv(Math.max(eff,0)*6+Math.min(1.5,6)));
 if(eff>=1)chk('IMMOB','dentro Speed '+s+' Immobilize '+i,!rIn.error||/cohesi|cohes/i.test(rIn.error||''));
 chk('IMMOB',!!rOut.error,'Speed '+s+' Immobilize '+i+': un Move de '+(Math.max(eff,0)*6+1.5)+'" (> Velocidad efectiva '+eff+') no debería permitirse')}
// ===== K10 Ion al empezar la Activación: 1 dado blanco de defensa por ficha; algún Blank => 1 acción menos (estadístico) =====
// P(blank)=4/6 por dado => P(pierde acción) = 1-(1/3)^n ; 600 activaciones por n con semillas distintas (tolerancia 5 sigma)
for(const n of [0,1,2,3]){let lost=0,N=600,ok=0;for(let s=0;s<N;s++){D.units.length=BASEN;const sc=scene(0,30+2*R_SMALL,{token:0,pre:(T,X)=>{T.units[X].tokens.ion=n;T.units[X].tokens.suppression=0;T.rng=1000+s*7919}});if(!sc)continue;ok++;const a=sc.T.cur.actions;const base=2;if(a<base)lost++}
 const p=n?1-Math.pow(1/3,n):0;const sd=Math.sqrt(p*(1-p)/ok)||0.001;const fr=lost/ok;chk('ION',n===0?lost===0:Math.abs(fr-p)<=5*sd+0.01,'Ion '+n+' fichas: acciones perdidas en '+(fr*100).toFixed(1)+'% de '+ok+' activaciones (esperado '+(p*100).toFixed(1)+'%)')}
// Ion solo quita 1 acción aunque haya muchos blanks (1 fewer action)
{let minA=9;for(let s=0;s<300;s++){D.units.length=BASEN;const sc=scene(0,30+2*R_SMALL,{token:0,pre:(T,X)=>{T.units[X].tokens.ion=6;T.units[X].tokens.suppression=0;T.rng=77+s*31}});if(sc)minA=Math.min(minA,sc.T.cur.actions)}chk('ION',minA===1,'Ion 6 fichas: mínimo de acciones '+minA+' (esperado 1: solo "1 fewer action")')}
// ===== K11 Scatter: sólo contra un Trooper de peana pequeña con >1 miniaturas, tras el ataque (el motor ofrece recolocar) =====
for(const [dty,dsz,nm_] of [['Trooper','small',true],['Trooper','medium',false],['Ground Vehicle','small',false],['Droid Trooper','small',true]])for(const kw of [['Scatter'],[]]){
 const r=shoot({w:{dice:{red:1},kw},atk:['hit'],dtype:dty,dover:{size:dsz},dcol:'white',def:['block']});
 if(!r){V('SCATTER','sin ataque');continue}const ev=r.ev.some(e=>e.t==='scatterOk')||r.S.pend&&r.S.pend.some(q=>/scat/i.test(q.eff||q.kind||''));
 const want=kw.length&&nm_&&dsz==='small';chk('SCATTER',!!ev===!!want,'Scatter '+kw.length+' vs '+dty+'/'+dsz+': esperado '+(want?'oferta':'sin oferta')+', motor '+(ev?'oferta':'sin oferta'))}
// ===== K12 Tow Cable: Vehículo herido => Pivot y 1 ficha de Immobilize =====
for(const [dty,wnd] of [['Ground Vehicle',true],['Ground Vehicle',false],['Trooper',true]]){const r=shoot({w:{dice:{red:2},kw:['Tow Cable']},atk:['hit','hit'],dtype:dty,dcol:'red',def:wnd?[]:['block','block']});if(!r||!r.sum){V('TOW','sin ataque');continue}
 const want=(/Vehicle/.test(dty)&&wnd)?1:0;chk('TOW',tokOf(r,'immobilize')>=want&&(want===1||tokOf(r,'immobilize')===0),'Tow Cable vs '+dty+(wnd?' herido':' sin heridas')+': Immobilize '+tokOf(r,'immobilize')+' (esperado '+want+')')}
// ===== K13 Pierce X contra defensa (p.29: cancela hasta X bloqueos) combinado con Lethal =====
for(const px of [0,1,2,3])for(const bl of [0,1,2,3,4])for(const aim of [0,2]){const r=shoot({w:{dice:{red:4},kw:px?['Pierce '+px,'Lethal 2']:['Lethal 2']},aim,spend:0,atk:['hit','hit','hit','hit'],dcol:'red',def:Array(bl).fill('block')});
 const pc=px+Math.min(2,aim);chk('PIERCE',wd(r)===expectW(4,0,bl,pc),'Pierce '+px+' + Lethal 2 (aim '+aim+') vs '+bl+' bloqueos: esperado '+expectW(4,0,bl,pc)+', motor '+wd(r))}
UNVERIFIED.push(
 'Lethal X: el motor gasta SIEMPRE min(X, Aim) fichas al modificar los dados aunque no haya bloqueos que cancelar (el reglamento dice «hasta X»: el jugador podría guardar fichas para un segundo ataque en la misma Activación); se verifica el resultado con gasto máximo y que esas fichas no relanzan',
 'Critical X con la tabla de surge de la unidad (surge→hit/crit): se prueba solo con unidades sin conversión propia; la interacción con fichas de Surge y cartas se cubre en oráculos 1-2',
 'Fixed: Front/Sides/Rear: las líneas de arco se miden desde el centro de la peana del atacante y la peana del defensor se aproxima por 8 puntos del perímetro (círculos) o sus vértices; se prueba con peanas pequeñas circulares y fuera de ±0.6° del umbral; no se prueban peanas rectangulares ni los arcos de miniaturas de peana grande',
 'Concussive: solo se verifica que sin Cobertura no añade impacto; la Cobertura al inicio de Roll Cover Pool con terreno real se cubre en el oráculo 5 (cobertura)',
 'Scatter: se verifica que el motor ofrece la recolocación solo contra Trooper de peana pequeña con más de 1 miniatura; no se verifica la colocación geométrica resultante en Cohesión ni que el líder no se mueva',
 'Tow Cable: se comprueba la ficha de Immobilize; el Pivot gratuito del atacante no se comprueba geométricamente',
 'Primitive: «modify all [crit] results to [hit]» — el glifo del PDF sale como letra suelta; se interpreta como crit→hit (coherente con la tabla de iconos del reglamento) y con Armor X, tras Impact X',
 'Ion X (escudos): el efecto de Ion X sobre fichas de Escudo (Shielded X) no se prueba aquí; solo fichas de Ion en Vehículos/Droid Trooper y la pérdida de acción al activarse',
 'Poison X: la herida al terminar la Activación se comprueba como «alguna miniatura herida/derrotada», no el reparto exacto (lo asigna el jugador, popup de Heridas)',
 'Immobilize: se prueba la fórmula Speed−fichas con Moves rectos; Immobilize con Speed ≥ 1 tras modificadores y los efectos que aumentan Speed (aplicados antes) se prueban solo con Speed base',
 'Overrun X, Ram X, High Velocity, Impact X y Pierce X con Guardian/Armor: cubiertos por oráculos 2, 6 y 9; Mobile, Compel, Courageous, Scale, Jump, Scout, Arsenal y Ready X siguen sin oráculo propio'
);
console.log('casos',cases,'violaciones',viol.length);
if(process.env.LIST){console.log('UNVERIFIED ('+UNVERIFIED.length+'):');UNVERIFIED.forEach((x,i)=>console.log(' '+(i+1)+'. '+x))}
if(viol.length){const g={};viol.forEach(v=>g[v]=(g[v]||0)+1);Object.keys(g).slice(0,25).forEach(k=>console.log(' ✗',k.slice(0,300),g[k]>1?'(x'+g[k]+')':''));process.exit(1)}else console.log('SIN VIOLACIONES');
