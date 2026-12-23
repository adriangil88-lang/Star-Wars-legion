// Oráculo 15 (fichas y dados del ataque): Aim, Precise X, Observation, fichas de Surge (atacante y defensor), Armor X, Impact X, Anti-Materiel/Personnel X, Cumbersome, Unconcerned, Immune: Melee; expectativas desde el reglamento p.33-36 y el glosario.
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
const good=f=>f==='hit'||f==='crit';
// ===== R1 Aim / Precise X / Observation: rerolls de dados de ataque =====
// Aim: por ficha gastada se relanzan hasta 2 dados a la vez (+X con Precise X); Observation del defensor: 1 dado por ficha; los relanzados salen del guion (siempre impacto)
for(const pat of [['blank','blank','blank','hit'],['surge','blank','crit','blank','blank'],['hit','hit','hit'],['blank','blank','blank','blank','blank','blank']])for(const aim of [0,1,2,3])for(const sp of [0,1,2,3])for(const P of [0,1,2])for(const ob of [0,1,3]){
 if(sp>aim||(sp===0&&P))continue;if(sp>0&&aim===0)continue;
 const r=rng({atk:pat.concat(Array(12).fill('hit')),spend:sp,aim,aover:P?{kw:['Precise '+P]}:undefined,w:{dice:{red:pat.length},kw:[]},pre:ob?(T,X,EN)=>{T.units[EN].tokens.observation=ob}:undefined});if(!r||!r.sum){V('REROLL','sin resultado');continue}
 const bad=pat.filter(f=>!good(f)).length;const rr=sp*(2+P)+ob;const want=pat.filter(good).length+Math.min(rr,bad);
 chk('REROLL',wd(r)===want,'dados '+pat.join(',')+' Aim gastadas '+sp+' Precise '+P+' Observation '+ob+': esperado '+want+' Heridas, motor '+wd(r))}
// ===== R2 fichas de Surge: el atacante convierte 1 surge en impacto por ficha (sin gráfico del carné => Blank); el defensor 1 surge en bloqueo por ficha =====
for(const n of [1,3,5])for(const t of [0,1,2,3,6])for(const chart of [undefined,'hit','crit']){
 const r=rng({atk:Array(n).fill('surge'),aover:chart?{atk_surge:chart}:undefined,w:{dice:{red:n},kw:[]},pre:(T,X)=>{T.units[X].tokens.surge=t}});if(!r||!r.sum){V('SURGETK','sin resultado');continue}
 const want=chart?n:Math.min(t,n);chk('SURGETK',wd(r)===want,'ataque: '+n+' surge, gráfico '+(chart||'-')+', '+t+' ficha(s) Surge: esperado '+want+' Heridas, motor '+wd(r));
 if(!chart)chk('SURGETK',r.sum.hits===want&&r.sum.crits===0,'las fichas de Surge convierten en impacto (no crítico): motor '+r.sum.hits+'/'+r.sum.crits)}
for(const n of [1,3,5])for(const t of [0,1,2,6])for(const ch of [undefined,'block']){
 const r=rng({atk:Array(n).fill('hit'),def:Array(n).fill('surge').concat(BL(8)),dover:ch?{surge_def:ch}:undefined,w:{dice:{red:n},kw:[]},pre:(T,X,EN)=>{T.units[EN].tokens.surge=t}});if(!r||!r.sum){V('SURGETK','sin resultado def');continue}
 const want=ch?0:n-Math.min(t,n);chk('SURGETK',wd(r)===want,'defensa: '+n+' surge, gráfico '+(ch||'-')+', '+t+' ficha(s) Surge: esperado '+want+' Heridas, motor '+wd(r))}
// ===== R3 Armor X e Impact X: Impact convierte hasta X impactos en críticos (atacante, antes); Armor cancela hasta X impactos (defensor), nunca críticos =====
for(const A of [0,1,2,5])for(const Imp of [0,1,2])for(const atk of [['hit','hit','hit','hit'],['crit','crit','hit'],['crit','hit','hit']]){
 const r=rng({atk,dkw:A?['Armor '+A]:[],dtype:'Ground Vehicle',w:{dice:{red:atk.length},kw:Imp?['Impact '+Imp]:[]},def:BL(10)});if(!r||!r.sum){V('ARMOR','sin resultado');continue}
 let h=atk.filter(f=>f==='hit').length,c=atk.filter(f=>f==='crit').length;if(A&&Imp){const k=Math.min(Imp,h);h-=k;c+=k}const cn=Math.min(A,h);h-=cn;
 chk('ARMOR',wd(r)===h+c&&r.sum.crits===c,'Armor '+A+' Impact '+Imp+' dados '+atk.join(',')+': esperado '+h+' impactos y '+c+' críticos, motor '+r.sum.hits+'/'+r.sum.crits)}
// ===== R4 Anti-Materiel X / Anti-Personnel X: mejora X dados contra Vehículo / Trooper; Cumbersome: baja cada dado si la unidad se movió =====
const rs=cols=>cols.reduce((t,c)=>t+({white:1,black:2,red:3})[c],0);const base=d=>rs([].concat(...Object.keys(d).map(c=>Array(d[c]).fill(c))));
for(const dice of [{white:3},{black:2,white:1},{red:2},{white:1,black:1,red:1}])for(const X of [1,2])for(const [kw,tp,hit] of [['Anti-Materiel','Ground Vehicle',true],['Anti-Materiel','Trooper',false],['Anti-Personnel','Trooper',true],['Anti-Personnel','Ground Vehicle',false]]){
 const r=rng({atk:BL(10),dtype:tp,w:{dice,kw:[kw+' '+X]}});const cols=r&&r.roll[0]&&r.roll[0].col;if(!cols){V('ANTIMAT','sin tirada');continue}
 const nonRed=(dice.white||0)+(dice.black||0);const want=base(dice)+(hit?Math.min(X,nonRed):0);chk('ANTIMAT',rs(cols)===want,kw+' '+X+' dados '+JSON.stringify(dice)+' contra '+tp+': esperado '+want+', motor '+rs(cols))}
for(const dice of [{white:3},{black:2},{red:2},{red:1,black:1,white:1}])for(const mv of [false,true]){
 const r=rng({atk:BL(10),w:{dice,kw:['Cumbersome']},pre:(T,X)=>{T.cur=T.cur||{};if(mv)T.cur.moved=true}});const cols=r&&r.roll[0]&&r.roll[0].col;if(!cols){V('CUMBER','sin tirada');continue}
 const n=Object.values(dice).reduce((a,b)=>a+b,0);const RK={white:1,black:2,red:3};const down=cols0=>cols0.map(c=>c==='red'?'black':c==='black'?'white':'white');
 const bs=[].concat(...Object.keys(dice).map(c=>Array(dice[c]).fill(c)));const want=rs(mv?down(bs):bs);chk('CUMBER',rs(cols)===want,'Cumbersome '+JSON.stringify(dice)+(mv?' tras mover':' sin mover')+': esperado '+want+', motor '+rs(cols))}
// ===== R5 Unconcerned e Immune: Melee =====
for(const un of [false,true]){const r=rng({atk:Array(4).fill('hit'),def:['block','block','block','surge','blank','blank','blank'],dkw:['Cover 2'].concat(un?['Unconcerned']:[]),w:{dice:{red:4},kw:[]}});if(!r||!r.sum){V('UNCONC','sin resultado');continue}
 const cv=r.ev.find(e=>e.t==='cover');chk('UNCONC',un?(!cv||cv.cover==='none'):(cv&&cv.cover==='heavy'),'Unconcerned='+un+': cobertura motor '+(cv&&cv.cover))}
{const r=melS({atk:Array(3).fill('hit'),dkw:['Immune: Melee'],w:{dice:{red:3},kw:[]}});chk('IMMMEL',!r||r.err||!r.sum,'Immune: Melee: no puede ser objetivo de ataques cuerpo a cuerpo (motor: '+(r&&r.sum?wd(r)+' Heridas':'rechaza')+')')}
{const r=rng({atk:Array(3).fill('hit'),dkw:['Immune: Melee'],dx:2*R_SMALL,choices:[{mini:0,weapon:1}],w:{dice:{red:3},kw:[]}});chk('IMMMEL',r&&r.sum&&wd(r)===3&&r.sum.ranged===true,'Immune: Melee: se pueden usar armas a distancia aunque haya contacto (motor: '+(r&&(r.err||(r.sum&&wd(r))))+')')}
{const r=rng({atk:Array(3).fill('hit'),dkw:[],dx:2*R_SMALL,choices:[{mini:0,weapon:1}],w:{dice:{red:3},kw:[]}});chk('IMMMEL',!r||r.err||!r.sum,'sin Immune: Melee no se puede disparar en contacto (Melee)')}
UNVERIFIED.push(
 'Aim: se verifica el número de dados relanzados (2 por ficha, +X con Precise) y que no se relanzan dados buenos, pero no la elección entre relanzar Blank o Surge cuando el gráfico del arma convierte el Surge',
 'Observation: solo con fichas ya puestas en el defensor (no la acción Observe X ni su retirada en la Fase Final)',
 'Fichas de Surge: con varios aliados con fichas de Surge a su disposición (Clone Captain / Lead by Example) y Surge del defensor con Guardian X no se prueban aquí',
 'Armor sin X (cancela todos los impactos) y Armor con Pierce / Primitive / Ram X: el orden de resolución completo lo cubren los oráculos 2 y 10',
 'Cumbersome: solo con la marca «se ha movido» de la activación, no con movimientos hechos por cartas',
 'Immune: Melee: «no puede ser Engaged» (efecto sobre el movimiento y las acciones de la unidad inmune) sin caso',
 'Unconcerned: no se prueba que no se le pueda Reparar ni Restaurar'
);
console.log('casos',cases,'violaciones',viol.length);
if(process.env.LIST){console.log('UNVERIFIED ('+UNVERIFIED.length+'):');UNVERIFIED.forEach((x,i)=>console.log(' '+(i+1)+'. '+x))}
if(viol.length){const g={};viol.forEach(v=>g[v]=(g[v]||0)+1);Object.keys(g).slice(0,25).forEach(k=>console.log(' ✗',k.slice(0,300),g[k]>1?'(x'+g[k]+')':''));process.exit(1)}else console.log('SIN VIOLACIONES');
