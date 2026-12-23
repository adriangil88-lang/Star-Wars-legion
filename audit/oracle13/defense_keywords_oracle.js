// Oráculo 13 (palabras clave de defensa y arma restantes): Spray, Blast, High Velocity, Guardian X, Weak Point X, Danger Sense X, Uncanny Luck X, Sharpshooter X, Block, Deflect, Impervious, Shielded X, Recharge X, Beam X, Barrage, Disciplined X, Teamwork, Indomitable; expectativas desde el glosario (p.50-62).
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
const dDice=r=>{const e=r&&r.ev.filter(x=>x.t==='defense').pop();return e?e.dice.length:-1};
const lostA=r=>deadA(r);
const BL=n=>Array(n).fill('blank');
// ===== S1 Spray: el arma añade sus dados tantas veces como minis del defensor en LOS (p.57) =====
for(let k=1;k<=4;k++)for(const n of [1,2]){const r=rng({atk:BL(20),w:{dice:{red:n},kw:['Spray']},pre:(T,X,EN)=>{T.units[EN].minis.forEach((m,j)=>{m.dead=j>=k})}});
 chk('SPRAY',r&&r.roll[0]&&r.roll[0].dice.length===n*k,'Spray con '+n+' dado(s) contra '+k+' minis: esperado '+(n*k)+' dados, motor '+(r&&r.roll[0]&&r.roll[0].dice.length))}
{const r=rng({atk:BL(20),w:{dice:{red:2},kw:[]},pre:(T,X,EN)=>{}});chk('SPRAY',r&&r.roll[0]&&r.roll[0].dice.length===2,'sin Spray el arma aporta sus dados una sola vez')}
// ===== S2 Cover X + Sharpshooter X + Suppressed + Blast (p.33 y glosario) =====
function simCover(hits,cv,blast,QD){let i=0;if(cv>0&&!blast){const pool=QD.slice(0,hits);i=hits;const cn=pool.filter(f=>f==='block').length+(cv===2?pool.filter(f=>f==='surge').length:0);hits-=Math.min(hits,cn)}
 const dd=QD.slice(i,i+hits);return Math.max(0,hits-dd.filter(f=>f==='block').length)}
const QDS=[['block','block','block','surge','blank','blank','blank'],['surge','surge','block','blank','block','blank','blank'],['blank','blank','blank','blank','blank','blank','blank']];
for(const c of [0,1,2])for(const s of [0,1])for(const x of [0,1,2])for(const blast of [false,true])for(const QDx of QDS.slice(0,2)){
 const H=5;const cv=Math.max(0,Math.min(2,c+s)-x);
 const kwA=[];if(blast)kwA.push('Blast');
 const r=rng({atk:BL(0).concat(Array(H).fill('hit')),def:QDx.slice(),dkw:c?['Cover '+c]:[],aover:x?{kw:['Sharpshooter '+x]}:undefined,w:{dice:{red:H},kw:kwA},pre:s?(T,X,EN)=>{T.units[EN].tokens.suppression=+D.units[T.units[EN].def].courage}:undefined});
 if(!r||!r.sum){V('COVER','sin resultado');continue}
 const want=simCover(H,cv,blast,QDx);const hasCoverEv=r.ev.some(e=>e.t==='cover'&&e.cover!=='none');
 chk('COVER',wd(r)===want,'Cover '+c+(s?' + Suppressed':'')+' Sharpshooter '+x+(blast?' Blast':'')+' (valor '+cv+') dados '+QDx.join(',')+': esperado '+want+' Heridas, motor '+wd(r));
 chk('COVER',hasCoverEv===(cv>0&&!blast),'Cover valor '+cv+(blast?' con Blast':'')+': el evento de cobertura '+(hasCoverEv?'salió':'no salió')+' y debía '+((cv>0&&!blast)?'salir':'no salir'))}
// Immune: Blast del defensor: Blast no ignora su cobertura
for(const imm of [false,true]){const r=rng({atk:Array(5).fill('hit'),def:QDS[0].slice(),dkw:imm?['Cover 2','Immune: Blast']:['Cover 2'],w:{dice:{red:5},kw:['Blast']}});const want=simCover(5,2,!imm,QDS[0]);chk('BLAST',wd(r)===want,'Blast contra Immune: Blast='+imm+': esperado '+want+', motor '+wd(r))}
// ===== S3 High Velocity: el defensor no puede gastar Dodge si TODAS las armas del pool son High Velocity =====
for(const hv of [false,true])for(const d of [0,1,2,4])for(const atk of [['hit','hit','hit'],['crit','hit','hit'],['hit']]){
 const r=rng({atk,w:{dice:{red:atk.length},kw:hv?['High Velocity']:[]},pre:(T,X,EN)=>{T.units[EN].tokens.dodge=d}});if(!r||!r.sum){V('HVEL','sin resultado');continue}
 const hh=atk.filter(a=>a==='hit').length,cc=atk.filter(a=>a==='crit').length;const want=cc+hh-(hv?0:Math.min(d,hh));
 chk('HVEL','HV='+hv&&wd(r)===want,'High Velocity='+hv+' Dodge '+d+' dados '+atk.join(',')+': esperado '+want+', motor '+wd(r))}
// ===== S4 Block: si gasta Dodge, convierte e en d hasta el final del ataque =====
for(const blk of [false,true])for(const d of [0,1,2])for(const hv of [false,true]){
 const r=rng({atk:['hit','hit','hit'],def:['surge','surge','surge','surge'],dkw:blk?['Block']:[],w:{dice:{red:3},kw:hv?['High Velocity']:[]},pre:(T,X,EN)=>{T.units[EN].tokens.dodge=d}});if(!r||!r.sum){V('BLOCK','sin resultado');continue}
 const spent=hv?0:Math.min(d,3);const left=3-spent;const want=(blk&&spent>0)?0:left;
 chk('BLOCK',wd(r)===want,'Block='+blk+' Dodge '+d+' HV='+hv+': esperado '+want+' Heridas, motor '+wd(r))}
// ===== S5 Deflect: contra ataques a distancia, e->d; si hay 1+ e el atacante sufre 1 Herida (no una por e) =====
for(const kind of ['rng','mel'])for(const hv of [false,true])for(const imm of [false,true])for(const pat of [['surge','surge','blank'],['blank','blank','blank'],['surge','blank','blank'],['block','surge','surge']]){
 if(kind==='mel'&&(hv||imm))continue;
 const o={atk:['hit','hit','hit'],def:pat.slice(),dkw:['Deflect'],keep:true,choices:[{mini:0,weapon:1}],aover:imm?{kw:['Immune: Deflect']}:undefined,w:{dice:{red:3},kw:hv?['High Velocity']:[]}};
 const r=kind==='mel'?melS(Object.assign(o,{w:{dice:{red:3},kw:[]}})):rng(o);if(!r||!r.sum){V('DEFLECT','sin resultado');continue}
 const on=kind==='rng'&&!(hv)&&!imm;const sg=pat.filter(f=>f==='surge').length,bk=pat.filter(f=>f==='block').length;
 const wantW=3-bk-(on?sg:0);const wantL=(on&&sg>0)?1:0;
 chk('DEFLECT',wd(r)===wantW&&deadA(r)===wantL,'Deflect '+kind+' HV='+hv+' ImmuneDeflect='+imm+' dados '+pat.join(',')+': esperado '+wantW+' Heridas al defensor y '+wantL+' al atacante, motor '+wd(r)+'/'+deadA(r))}
// ===== S6 Uncanny Luck X: repite hasta X dados de defensa =====
for(const X of [1,2,3,5])for(const pat of [['blank','blank','blank','blank'],['surge','blank','block','blank'],['block','block','block','block']]){
 const r=rng({atk:Array(4).fill('hit'),def:pat.concat(['block','block','block','block','block']),dkw:['Uncanny Luck '+X],w:{dice:{red:4},kw:[]}});if(!r||!r.sum){V('UNCANNY','sin resultado');continue}
 const bad=pat.filter(f=>f!=='block').length;const want=4-(4-bad)-Math.min(X,bad);
 chk('UNCANNY',wd(r)===want,'Uncanny Luck '+X+' dados '+pat.join(',')+': esperado '+want+' Heridas, motor '+wd(r))}
// ===== S7 Danger Sense X: +1 dado de defensa por ficha de Supresión, hasta X =====
for(const X of [1,2,3])for(const s of [0,1,2,3,4])for(const has of [true,false]){
 const r=rng({atk:Array(3).fill('hit'),dkw:has?['Danger Sense '+X]:[],w:{dice:{red:3},kw:['Blast']},pre:(T,X_,EN)=>{T.units[EN].tokens.suppression=s}});if(!r||!r.sum){V('DANGER','sin resultado');continue}
 const want=3+(has?Math.min(X,s):0);chk('DANGER',dDice(r)===want,'Danger Sense '+(has?X:'no')+' con '+s+' Supresión: esperado '+want+' dados de defensa, motor '+dDice(r))}
// ===== S8 Impervious: -1 a Pierce (mín 0) =====
for(const imp of [false,true])for(const P of [0,1,2,3])for(const nb of [1,3,4]){
 const r=rng({atk:Array(4).fill('hit'),def:Array(nb).fill('block').concat(BL(8)),dkw:imp?['Impervious']:[],w:{dice:{red:4},kw:P?['Pierce '+P]:[]}});if(!r||!r.sum){V('IMPERV','sin resultado');continue}
 const pe=imp?Math.max(0,P-1):P;const bl=Math.min(nb,4);const want=Math.max(0,4-Math.max(0,bl-pe));
 chk('IMPERV',wd(r)===want,'Impervious='+imp+' Pierce '+P+' con '+nb+' bloqueos: esperado '+want+' Heridas, motor '+wd(r))}
// ===== G Guardian X (p.53): tropa aliada a Range 1 y LOS del Guardian, ataque a distancia =====
const COU=u=>+D.units[u.def].courage;
function guard(o){o=o||{};let GID=null;
 const r=rng(Object.assign({},o,{pre:(T,X,EN)=>{const f=T.units[X].owner,e=1-f;GID=ids(T,e).find(id=>id!==EN&&!T.units[id].defeated&&/Trooper$/.test(D.units[T.units[id].def].type.trim()));if(GID==null)return;
  T.units[GID].def=synthD({kw:o.gkw||['Guardian '+(o.g||1)],defense:'white'});T.units[GID].deployed=true;T.units[GID].defeated=false;
  T.units[GID].minis.forEach((m,j)=>{m.dead=false;m.x=10+(o.dx||(6+2*R_SMALL))+(o.gdx||0);m.y=22+j*1.15;m.ang=0});
  T.units[GID].tokens.suppression=o.gsup||0;if(o.gpre)o.gpre(T,GID,EN);if(o.pre2)o.pre2(T,X,EN)}}));
 if(r)r.GID=GID;return r}
const lostU=(r,id)=>{const U=r.S.units[id];const w=D.units[U.def].wounds||1;return U.minis.reduce((t,m)=>t+(m.dead?w:(m.wounds||0)),0)};
for(const g of [1,2,3])for(const H of [1,2,4])for(const gd of [['blank','blank','blank','blank'],['block','block','block','block'],['block','blank','block','blank']]){
 const r=guard({g,atk:Array(H).fill('hit'),w:{dice:{red:H},kw:[]},def:gd.slice(0,Math.min(g,H)).concat(['blank','blank','blank','blank','blank','blank','blank','blank'])});if(!r||!r.sum||r.GID==null){V('GUARDIAN','sin resultado');continue}
 const n=Math.min(g,H);const gb=gd.slice(0,n).filter(f=>f==='blank').length;const rest=H-n;
 chk('GUARDIAN',wd(r)===rest&&lostU(r,r.GID)===gb&&(r.S.units[r.GID].tokens.suppression||0)===1,'Guardian '+g+' contra '+H+' impactos, dados del guardián '+gd.slice(0,n).join(',')+': esperado '+rest+' Heridas al defensor, '+gb+' al Guardian y 1 Supresión; motor '+wd(r)+'/'+lostU(r,r.GID)+'/'+(r.S.units[r.GID].tokens.suppression||0))}
// Guardian no puede usarse si el defensor también tiene Guardian, si el protector está Suppressed (>= Coraje), si no es Trooper o si está lejos
{const r=guard({g:2,dkw:['Guardian 1'],atk:Array(3).fill('hit'),w:{dice:{red:3},kw:[]}});chk('GUARDIAN',r&&wd(r)===3&&r.ev.every(e=>e.t!=='guardian'),'Un defensor con Guardian X no puede recibir Guardian X')}
{const r=guard({g:2,atk:Array(3).fill('hit'),w:{dice:{red:3},kw:[]},gpre:(T,G)=>{T.units[G].tokens.suppression=COU(T.units[G])}});chk('GUARDIAN',r&&wd(r)===3&&r.ev.every(e=>e.t!=='guardian'),'Un Guardian con Supresión >= Coraje no puede usar Guardian X')}
{const r=guard({g:2,atk:Array(3).fill('hit'),w:{dice:{red:3},kw:[]},gdx:20});chk('GUARDIAN',r&&wd(r)===3&&r.ev.every(e=>e.t!=='guardian'),'Un Guardian a más de Range 1 no puede usar Guardian X')}
{const r=guard({g:2,atk:Array(3).fill('hit'),w:{dice:{red:3},kw:[]},dtype:'Ground Vehicle'});chk('GUARDIAN',r&&wd(r)===3&&r.ev.every(e=>e.t!=='guardian'),'Guardian X solo protege a unidades Trooper')}
// Pierce X cancela bloqueos de los dados del Guardian; el sobrante sigue valiendo contra el defensor
for(const P of [1,2,3]){const r=guard({g:1,atk:Array(3).fill('hit'),w:{dice:{red:3},kw:['Pierce '+P]},def:['block','block','block','block','block','blank','blank','blank']});if(!r||!r.sum){V('GUARDIAN','sin resultado Pierce');continue}
 // Guardian cancela 1 impacto y tira 1 dado (block); se usa Pierce en el dado (máx. 1) si ayuda; el defensor tira 2 dados (block,block) con el Pierce restante
 const pG=Math.min(P,1);const gBl=1-pG;const pRest=P-pG;const dBl=Math.max(0,2-pRest);const wantD=2-dBl;
 chk('GUARDIAN',wd(r)===wantD&&lostU(r,r.GID)===(1-gBl),'Guardian 1 con Pierce '+P+': esperado defensor '+wantD+' Heridas y Guardian '+(1-gBl)+', motor '+wd(r)+'/'+lostU(r,r.GID))}
// Deflect + Guardian X: el atacante sufre 1 Herida si alguno de los dados del Guardian es e (antes de convertir)
for(const gd of [['surge','surge'],['blank','blank'],['surge','blank']]){const r=guard({g:2,gkw:['Guardian 2','Deflect'],atk:Array(2).fill('hit'),keep:true,choices:[{mini:0,weapon:1}],w:{dice:{red:2},kw:[]},def:gd.concat(BL(8))});if(!r||!r.sum){V('GUARDIAN','sin resultado Deflect');continue}
 const sg=gd.filter(f=>f==='surge').length;chk('GUARDIAN',deadA(r)===(sg>0?1:0)&&wd(r)===0&&lostU(r,r.GID)===(gd.filter(f=>f==='blank').length),'Guardian con Deflect dados '+gd.join(',')+': esperado '+(sg>0?1:0)+' Herida al atacante, motor '+deadA(r)+' (Heridas del Guardian '+lostU(r,r.GID)+')')}
// ===== W Weak Point X: Front/Rear/Sides — si el líder atacante está en el arco, el pool gana Impact X (convierte hasta X impactos en críticos contra Armor) =====
for(const X of [1,2])for(const arc of ['Front','Rear','Sides'])for(const face of [0,30,60,90,120,150,180,210,240,270,300,330]){
 // el defensor mira a «face»; el atacante está al oeste (rumbo 180° desde el defensor)
 const phi=((180-face)+540)%360-180;const ap_=Math.abs(phi);const inArc=arc==='Front'?ap_<=45:arc==='Rear'?ap_>=135:(ap_>45&&ap_<135);
 if(Math.abs(ap_-45)<12||Math.abs(ap_-135)<12)continue;
 const r=rng({atk:Array(4).fill('hit'),dkw:['Armor 4','Weak Point '+X+': '+arc],dtype:'Ground Vehicle',w:{dice:{red:4},kw:[]},pre:(T,Xu,EN)=>{T.units[EN].minis.forEach((m,j)=>{if(j>0)m.dead=true});T.units[EN].minis[0].ang=face*Math.PI/180}});if(!r||!r.sum){V('WEAKPT','sin resultado');continue}
 const want=inArc?Math.min(X,4):0;chk('WEAKPT',wd(r)===want,'Weak Point '+X+': '+arc+' defensor mirando a '+face+'° (atacante a '+phi+'° de su frente): esperado '+want+' Heridas, motor '+wd(r))}
// ===== SH Shielded X: voltear fichas activas cancela 1 impacto o 1 crítico cada una (solo a distancia); Ion X las voltea; Recharge X las recupera =====
for(const X of [1,2,3])for(const atk of [['hit','hit','hit','hit'],['crit','crit','hit','hit'],['crit','hit']])for(const kind of ['rng','mel']){
 const o={atk,dkw:['Shielded '+X],w:{dice:{red:atk.length},kw:[]},def:BL(10)};const r=kind==='rng'?rng(o):melS(o);if(!r||!r.sum){V('SHIELD','sin resultado');continue}
 const tot=atk.length;const n=kind==='rng'?Math.min(X,tot):0;chk('SHIELD',wd(r)===tot-n,'Shielded '+X+' '+kind+' dados '+atk.join(',')+': esperado '+(tot-n)+' Heridas, motor '+wd(r));
 if(kind==='rng')chk('SHIELD',(r.defU.sh===undefined?X:r.defU.sh)===X-n,'Shielded '+X+': fichas activas restantes esperadas '+(X-n)+', motor '+r.defU.sh)}
for(const X of [1,2,3])for(const S_ of [1,2,3]){ // Ion X: el defensor voltea 1 ficha activa por cada impacto/crítico, máx. X
 const r=rng({atk:['hit','hit','hit'],dkw:['Shielded '+S_],w:{dice:{red:3},kw:['Ion '+X]},def:BL(10)});if(!r||!r.sum){V('SHIELD','sin resultado Ion');continue}
 const flip=Math.min(X,3,S_);const left=S_-flip;const canc=Math.min(left,3);chk('SHIELD',wd(r)===3-canc,'Shielded '+S_+' contra Ion '+X+': esperado '+(3-canc)+' Heridas, motor '+wd(r))}
for(const [X,sh0] of [[1,0],[2,0],[2,1],[3,1],[1,3]]){const IA=synthA({},{kw:['Shielded 3','Recharge '+X]});const sc=scene(0,10,{token:0});if(!sc){V('RECHARGE','sin escena');continue}
 const {T,X:Xu,f}=sc;T.units[Xu].def=IA;T.units[Xu].tokens.suppression=0;T.units[Xu].sh=sh0;let R=ap(T,{t:'recover',p:f,uid:Xu});if(R.error){V('RECHARGE',R.error);continue}let S=settle(R.state);
 chk('RECHARGE',S.units[Xu].sh===Math.min(3,sh0+X),'Recharge '+X+' con '+sh0+' fichas activas de 3 tras Recover: esperado '+Math.min(3,sh0+X)+', motor '+S.units[Xu].sh)}
// Guardian X solo actúa contra ataques a distancia (p.53): en cuerpo a cuerpo no
for(const g of [1,2]){let GID=null;const r=melS({atk:Array(3).fill('hit'),def:BL(10),w:{dice:{red:3},kw:[]},pre:(T,X,EN)=>{const e=1-T.units[X].owner;GID=ids(T,e).find(id=>id!==EN&&!T.units[id].defeated&&/Trooper$/.test(D.units[T.units[id].def].type.trim()));if(GID==null)return;
  T.units[GID].def=synthD({kw:['Guardian '+g],defense:'white'});T.units[GID].deployed=true;T.units[GID].minis.forEach((m,j)=>{m.dead=false;m.x=10+2*R_SMALL+2;m.y=22+j*1.15;m.ang=0})}});
 chk('GUARDIAN',r&&r.sum&&wd(r)===3&&r.ev.every(e=>e.t!=='guardian'),'Guardian '+g+' no debe actuar contra un ataque cuerpo a cuerpo (motor: '+(r&&r.sum?wd(r)+' Heridas, '+r.ev.filter(e=>e.t==='guardian').length+' usos':'sin resultado')+')')}
// ===== BA Barrage (p.50): 2 acciones de Ataque en la activación en vez de 1 =====
for(const bar of [false,true]){const r=rng({atk:BL(10),aover:{kw:bar?['Barrage']:[]},keep:false,w:{dice:{red:2},kw:[]},choices:[{mini:0,weapon:1}]});if(!r||!r.S){V('BARRAGE','sin resultado');continue}
 const r2=ap(r.S,{t:'attack',p:r.f,uid:r.X,target:r.EN,choices:[{mini:0,weapon:1}]});const okk=!r2.error;
 chk('BARRAGE',okk===bar,'Barrage='+bar+': la 2ª acción de Ataque '+(okk?'se permite':'se rechaza ('+r2.error+')')+' y debía '+(bar?'permitirse':'rechazarse'))}
// ===== RD Danger Sense X: al quitar Supresión en el Rally puede conservar hasta X fichas =====
function mkA(kw,dx,pre){D.units.length=BASEN;return scene(0,dx,{token:0,noAct:true,pre:(T,X,EN)=>{T.units[X].def=synthA({},{kw});if(pre)pre(T,X,EN)}})}
const drv=(S,pick)=>{let g=0,r={state:S};while(S.pend&&S.pend[0]&&g++<30){const q=S.pend[0];r=ap(S,q.k==='place'?{t:'decide',p:q.p,skip:true}:{t:'decide',p:q.p,choice:pick?pick(q):(q.opts&&q.opts[0])});if(r.error)return r;S=r.state}return {state:S}};
for(const DS of [1,2,3]){let seen=0,okOpts=0,keepMax=0,keep0=0,noKw=0;
 for(let s=0;s<60;s++){const sc=mkA(['Danger Sense '+DS],8,(T,X)=>{T.units[X].tokens.suppression=4;T.rng=900+s*41});const r=ap(sc.T,{t:'activate',p:sc.f,uid:sc.X});if(r.error){V('DANGERSENSE','activate '+r.error);continue}
  const rl=r.events.find(e=>e.t==='rally');const rem=rl?rl.removed:0;const q=(r.state.pend||[]).find(x=>x.eff==='inconsp');
  if(rem>0){seen++;const lo=Math.max(0,rem-DS);const want=[];for(let n=rem;n>=lo;n--)want.push('rm'+n);if(q&&q.opts.join()===want.join()){okOpts++;
   const a=drv(JSON.parse(JSON.stringify(r.state)),x=>x.eff==='inconsp'?'rm'+lo:x.opts[0]);if(a.state.units[sc.X].tokens.suppression===4-lo)keepMax++;
   const b=drv(JSON.parse(JSON.stringify(r.state)),x=>x.eff==='inconsp'?'rm'+rem:x.opts[0]);if(b.state.units[sc.X].tokens.suppression===4-rem)keep0++}}
  else chk('DANGERSENSE',!q,'Danger Sense: se ofrece elegir con 0 fichas quitadas');
  const sn=mkA([],8,(T,X)=>{T.units[X].tokens.suppression=4;T.rng=900+s*41});const rn=ap(sn.T,{t:'activate',p:sn.f,uid:sn.X});if((rn.state.pend||[]).some(x=>x.eff==='inconsp'))noKw++}
 chk('DANGERSENSE',seen>10,'Danger Sense '+DS+': muestras con Rally>0 '+seen);chk('DANGERSENSE',okOpts===seen,'Danger Sense '+DS+': opciones incorrectas en '+(seen-okOpts)+' de '+seen);
 chk('DANGERSENSE',keepMax===seen&&keep0===seen,'Danger Sense '+DS+': conservar hasta X / quitar todas falla ('+keepMax+','+keep0+'/'+seen+')');chk('DANGERSENSE',noKw===0,'sin Danger Sense no debe preguntar')}
// Shielded X: el jugador elige cuántos de los cancelados son críticos y cuántos impactos (1 impacto o 1 crítico por ficha)
for(const cs of [0,1,2]){const r=rng({atk:['crit','crit','hit','hit'],dkw:['Shielded 2'],w:{dice:{red:4},kw:[]},def:BL(10),pick:q=>q.eff==='shieldsplit'||(q.opts&&q.opts.some(o=>/^c\d$/.test(o)))?'c'+cs:(q.opts&&(q.opts.find(x=>x!=='no'&&x!=='skip')||q.opts[0]))});if(!r||!r.sum){V('SHIELD','sin resultado reparto');continue}
 chk('SHIELD',wd(r)===2&&r.sum.crits===2-cs&&r.sum.hits===2-(2-cs),'Shielded 2 con 2 críticos y 2 impactos eligiendo cancelar '+cs+' críticos: esperado '+(2-cs)+' críticos y '+cs+' impactos restantes... motor crit '+r.sum.crits+' hit '+r.sum.hits)}
// Deflect del Guardian no tiene efecto si el ataque solo usa armas High Velocity: ni Herida al atacante ni conversión e->d
for(const hv of [false,true]){const r=guard({g:2,gkw:['Guardian 2','Deflect'],atk:['hit','hit'],keep:true,choices:[{mini:0,weapon:1}],w:{dice:{red:2},kw:hv?['High Velocity']:[]},def:['surge','surge'].concat(BL(8))});if(!r||!r.sum){V('GUARDIAN','sin resultado HV');continue}
 chk('GUARDIAN',deadA(r)===(hv?0:1)&&lostU(r,r.GID)===(hv?2:0),'Guardian con Deflect y arma High Velocity='+hv+': esperado '+(hv?0:1)+' Herida al atacante y '+(hv?2:0)+' al Guardian, motor '+deadA(r)+'/'+lostU(r,r.GID))}
// Dados de Guardian X con e sin conversión (p.34): se convierten en Blank y cuentan como Heridas del Guardian; con Surge tokens se convierten en d
for(const gd of [['surge','block'],['surge','surge'],['block','block']])for(const tk of [0,1]){const r=guard({g:2,atk:['hit','hit'],w:{dice:{red:2},kw:[]},def:gd.concat(BL(8)),gpre:(T,G)=>{T.units[G].tokens.surge=tk}});if(!r||!r.sum){V('GUARDIAN','sin resultado surge');continue}
 const sg=gd.filter(f=>f==='surge').length;const want=Math.max(0,sg-tk);chk('GUARDIAN',lostU(r,r.GID)===want,'Guardian: dados '+gd.join(',')+' con '+tk+' ficha(s) Surge: esperado '+want+' Heridas al Guardian, motor '+lostU(r,r.GID))}
UNVERIFIED.push(
 'Spray: solo se verifica el recuento con todas las minis del defensor en LOS (el recuento con minis fuera de LOS por terreno depende de la geometría del escenario y lo cubre el oráculo 5)',
 'Guardian X: no se prueba con varios Guardians a la vez, con Protector/Divine Influence (cancelar críticos) ni con la expansión Wren/Clanes (cubiertos por los tests de cardcmd)',
 'Weak Point X: el arco se mide desde la primera peana viva del defensor (en unidades de una sola peana, el caso real); no se verifica con armas de área ni con varias peanas orientadas distinto',
 'Weak Point X sumado a un Impact X del arma: el glosario no dice cómo se combinan dos Impact (el motor los suma)',
 'Beam X, Teamwork, Disciplined X y Arsenal+Barrage: exigen varias unidades y el flujo completo de Órdenes; sin caso en este oráculo',
 'Danger Sense X: además del Rally solo se comprueba que Recover y Disciplined ya permiten quitar «cualquier número»; no se comprueba con efectos de cartas que quitan Supresión',
 'Uncanny Luck X: no se comprueba que el motor no repita dados buenos (solo el resultado final con dados forzados)',
 'Shielded X en cuerpo a cuerpo: solo se verifica que no se usan Escudos (excepción de Vibrosword del motor, de una mejora)'
);
console.log('casos',cases,'violaciones',viol.length);
if(process.env.LIST){console.log('UNVERIFIED ('+UNVERIFIED.length+'):');UNVERIFIED.forEach((x,i)=>console.log(' '+(i+1)+'. '+x))}
if(viol.length){const g={};viol.forEach(v=>g[v]=(g[v]||0)+1);Object.keys(g).slice(0,25).forEach(k=>console.log(' ✗',k.slice(0,300),g[k]>1?'(x'+g[k]+')':''));process.exit(1)}else console.log('SIN VIOLACIONES');
