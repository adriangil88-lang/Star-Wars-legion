// Oráculo 17 (mejoras de Fuerza: Force Absorb, Force Barrier, Battlemind, Anger, Terror, Despair, Saber Throw, Force Reflexes/Agility/Guidance, Hope, Fear...): expectativas desde el texto de las cartas y el reglamento (Exhaust/Expend p.17, Recover).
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
let DC=[];const _rd2=Dice.rollDie;Dice.rollDie=(r,k,c)=>{const x=_rd2(r,k,c);if(k==='def')DC.push(c);return x};Dice.rollPool=(r,k,cs)=>cs.map(c=>Dice.rollDie(r,k,c));
const _res=AT.resolve;AT.resolve=function(){ca=0;cd_=0;DC=[];return _res.apply(this,arguments)};
const defCols=()=>DC.slice();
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
const BL=n=>Array(n).fill("blank");
const UP=n=>{const i=D.upgrades.findIndex(u=>u.name===n);if(i<0)throw new Error('sin mejora '+n);return i};
const BASE_I=D.units.indexOf(bE);
// coloca una unidad (de la lista 'owner') con la mejora 'upName' con su miniatura 0 a 'gap' pulgadas (borde a borde) de la última miniatura de 'ref'
function holder(T,owner,not,ref,gap,upName,o){o=o||{};const id=ids(T,owner).find(i=>!not.includes(i)&&!T.units[i].defeated&&!T.units[i].order)||ids(T,owner).find(i=>!not.includes(i)&&!T.units[i].defeated);if(!id)return null;const U=T.units[id];U.def=BASE_I;U.deployed=true;U.defeated=false;U.upgrades=[UP(upName)];U.upx={};U.tokens=Object.assign({},U.tokens,{suppression:0});
 const rm=T.units[ref].minis.filter(m=>!m.dead);const last=rm[rm.length-1];U.minis.forEach((m,j)=>{m.dead=j>0;m.old=j>0;m.x=last.x+(o.dxx||0);m.y=o.above?rm[0].y-2*R_SMALL-gap:last.y+2*R_SMALL+gap;if(o.above)m.x=rm[0].x;m.ang=0});if(o.exh)U.upx[upName]='x';return id}
const upxOf=(r,id,n)=>(r.S.units[id].upx||{})[n];
const pickTxt=(re,val)=>q=>{if(re.test((q.data&&q.data.txt)||''))return typeof val==='function'?val(q):val;return q.opts&&(q.opts.find(x=>x!=='no'&&x!=='skip')||q.opts[0])};
// ===== FA: Force Absorb (carta de Fuerza, p.17 agotar): «Cuando una unidad aliada a Range 1 de esta unidad defiende contra un ataque a distancia, en Modificar dados de ataque puedes agotar la carta: cancela 1 impacto» =====
for(const atk of [['hit','hit','hit'],['hit'],['crit','crit'],['hit','crit','hit'],['blank','blank']])for(const gap of [0,5.9,6.1])for(const exh of [false,true])for(const ch of ['use','no'])for(const mode of ['ranged','melee']){
 let hid=null;const o={atk,def:BL(10),pre:(T,X,EN)=>{hid=holder(T,T.units[EN].owner,[X,EN],EN,gap,'Force Absorb',{exh})},pick:pickTxt(/Force Absorb/,ch)};
 const r=mode==='ranged'?rng(Object.assign(o,{w:{dice:{red:atk.length},kw:[]}})):melS(Object.assign(o,{w:{dice:{red:atk.length},kw:[]},dx:2*R_SMALL}));
 if(!r||!r.sum){V('ABSORB','sin resultado '+mode);continue}
 const h=atk.filter(f=>f==='hit').length,c=atk.filter(f=>f==='crit').length;
 const gapOK=mode==='ranged'?gap<=6.001:true;
 // en melé la mini aliada a 'gap' puede quedar a Range 1 pero el ataque no es a distancia: no se aplica
 const can=mode==='ranged'&&gap<=6.001&&!exh&&h>0;const used=can&&ch==='use';
 const want=(h-(used?1:0))+c;
 chk('ABSORB',wd(r)===want,'Force Absorb '+mode+' dados '+atk.join(',')+' aliado a '+gap+'" agotada='+exh+' elección '+ch+': esperado '+want+' Heridas, motor '+wd(r));
 chk('ABSORB',(upxOf(r,hid,'Force Absorb')==='x')===(used||exh),'Force Absorb: estado agotada esperado '+(used||exh)+' (usada='+used+' previa='+exh+'), motor '+upxOf(r,hid,'Force Absorb'));
}
// enemigo del defensor (unidad del atacante) con Force Absorb no protege al defensor
{let hid=null;const r=rng({atk:['hit','hit'],def:BL(6),w:{dice:{red:2},kw:[]},pre:(T,X,EN)=>{hid=holder(T,T.units[X].owner,[X,EN],EN,2,'Force Absorb')}});chk('ABSORB',r&&wd(r)===2,'Force Absorb de la unidad del ATACANTE no debe proteger al defensor (Heridas '+(r&&wd(r))+')')}
// ===== FB: Force Barrier: «Cuando OTRA unidad Trooper aliada a Range 1 defiende contra un ataque a distancia, agota la carta: cancela 1 crítico o hasta 2 impactos» =====
for(const atk of [['hit','hit','hit','crit'],['hit','hit'],['hit'],['crit','crit'],['crit','hit'],['blank']])for(const gap of [0,5.9,6.1])for(const ch of ['c1','h2','no'])for(const dt of ['Trooper','Ground Vehicle'])for(const exh of [false,true]){
 let hid=null,seen=null;const o={atk,def:BL(10),w:{dice:{red:atk.length},kw:[]},dtype:dt,pre:(T,X,EN)=>{hid=holder(T,T.units[EN].owner,[X,EN],EN,gap,'Force Barrier',{exh})},pick:q=>{if(/Force Barrier/.test((q.data&&q.data.txt)||'')){seen=q.opts.slice();return ch==='h2'?(q.opts.find(x=>/^h/.test(x))||'no'):(q.opts.includes(ch)?ch:'no')}return q.opts&&(q.opts.find(x=>x!=='no'&&x!=='skip')||q.opts[0])}};
 const r=rng(o);if(!r||!r.sum){V('BARRIER','sin resultado');continue}
 const h=atk.filter(f=>f==='hit').length,c=atk.filter(f=>f==='crit').length;const can=dt==='Trooper'&&gap<=6.001&&!exh&&h+c>0;
 chk('BARRIER',can===!!seen,'Force Barrier '+dt+' aliado a '+gap+'" agotada='+exh+' '+atk.join(',')+': debe '+(can?'ofrecerse':'no ofrecerse')+', motor '+(seen?'la ofrece':'no la ofrece'));
 let wh=h,wc=c,used=false;if(can){if(ch==='c1'&&c>0){wc--;used=true}else if(ch==='h2'&&h>0){wh-=Math.min(2,h);used=true}}
 chk('BARRIER',wd(r)===wh+wc,'Force Barrier '+dt+' '+atk.join(',')+' gap '+gap+' elección '+ch+': esperado '+(wh+wc)+' Heridas, motor '+wd(r));
 chk('BARRIER',(upxOf(r,hid,'Force Barrier')==='x')===(used||exh),'Force Barrier: agotada esperada '+(used||exh)+', motor '+upxOf(r,hid,'Force Barrier'));
 if(can&&seen){const wantO=(c>0?['c1']:[]).concat(h>0?['h'+Math.min(2,h)]:[]);const ok=wantO.every(x=>seen.includes(x));chk('BARRIER',ok,'Force Barrier opciones '+seen.join('/')+' deben incluir '+wantO.join('/'))}}
// melé: no se aplica (solo ataques a distancia)
{const r=melS({atk:['hit','hit','crit'],def:BL(6),w:{dice:{red:3},kw:[]},pre:(T,X,EN)=>{holder(T,T.units[EN].owner,[X,EN],EN,2,'Force Barrier')}});chk('BARRIER',r&&wd(r)===3,'Force Barrier no actúa contra un ataque cuerpo a cuerpo (Heridas '+(r&&wd(r))+')')}
// ===== BM: Battlemind: «Cuando esta unidad o una unidad Trooper aliada a Range 1 ataca, puedes agotarla: mejora 2 dados de ataque. Al final de la Activación de esta unidad, puedes enderezarla» =====
const UPG={white:'black',black:'red',red:'red'};
function expectUp(cols,n){const c=cols.slice();let k=n;for(const from of ['black','white']){for(let i=0;i<c.length&&k>0;i++)if(c[i]===from&&UPG[from]!==from){c[i]=UPG[from];k--}}return c}
const cnt=(a)=>{const m={};a.forEach(x=>m[x]=(m[x]||0)+1);return JSON.stringify(Object.keys(m).sort().map(k=>k+m[k]))};
for(const pool of [{white:3},{black:2},{red:3},{white:1},{white:2,red:1},{black:1,red:2},{white:1,black:1}])for(const who of ['self','ally','allyFar','allyNoTrooper'])for(const ch of ['use','no'])for(const exh of [false,true]){
 let hid=null;const dd=Object.keys(pool).reduce((t,k)=>t+pool[k],0);
 const r=rng({atk:Array(dd).fill('blank'),def:BL(10),w:{dice:pool,kw:[]},aover:who==='allyNoTrooper'?{type:'Ground Vehicle'}:{},pre:(T,X,EN)=>{if(who==='self'){T.units[X].upgrades=[UP('Battlemind')];T.units[X].upx=exh?{Battlemind:'x'}:{};hid=X}else{hid=holder(T,T.units[X].owner,[X,EN],X,who==='allyFar'?6.5:3,'Battlemind',{exh,dxx:0});}},pick:pickTxt(/Battlemind/,ch)});
 if(!r||!r.roll||!r.roll[0]){V('BATTLEMIND','sin resultado');continue}
 const base=[];['red','black','white'].forEach(k=>{for(let i=0;i<(pool[k]||0);i++)base.push(k)});
 const can=!exh&&(who==='self'||who==='ally');const used=can&&ch==='use';
 const want=used?expectUp(base,2):base;
 chk('BATTLEMIND',cnt(r.roll[0].col)===cnt(want),'Battlemind '+who+' pool '+JSON.stringify(pool)+' agotada='+exh+' elección '+ch+': esperado '+cnt(want)+', motor '+cnt(r.roll[0].col));
 chk('BATTLEMIND',(upxOf(r,hid,'Battlemind')==='x')===(used||exh),'Battlemind '+who+': agotada esperada '+(used||exh)+', motor '+upxOf(r,hid,'Battlemind'));
}
// ===== AN: Anger: «Cuando esta unidad sufre 1 o más Heridas, tras resolver el efecto, gana 1 ficha de Aim» =====
for(const atk of [['blank'],['hit'],['hit','hit','hit'],['crit']])for(const aim0 of [0,2])for(const mode of ['ranged','melee']){
 const f=mode==='ranged'?rng:melS;const r=f({atk,def:BL(10),w:{dice:{red:Math.max(1,atk.length)},kw:[]},pre:(T,X,EN)=>{T.units[EN].upgrades=[UP('Anger')];T.units[EN].tokens.aim=aim0}});
 if(!r||!r.sum){V('ANGER','sin resultado');continue}const want=aim0+(wd(r)>0?1:0);
 const hw=atk.filter(x=>x!=='blank').length;chk('ANGER',wd(r)===hw,'Anger: Heridas '+wd(r)+' esperadas '+hw);
 chk('ANGER',(r.defU.tokens.aim||0)===want,'Anger '+mode+' '+hw+' Heridas con '+aim0+' Aim: esperado '+want+' Aim, motor '+(r.defU.tokens.aim||0));
}
// ===== TE: Terror: «Mientras esta unidad no está Engaged, cuando una unidad enemiga a Range 2 y en LOS de esta unidad hace un ataque a distancia contra OTRA unidad aliada, la atacante gana 1 Supresión tras resolverlo» =====
for(const gap of [3,11.9,12.1])for(const mode of ['ranged','melee'])for(const eng of [false,true])for(const nh of [1,2])for(const self of [false,true]){
 let hids=[];const f=mode==='ranged'?rng:melS;
 const r=f({atk:['blank','blank'],def:BL(6),w:{dice:{red:2},kw:[]},pre:(T,X,EN)=>{const ow=T.units[EN].owner;
  if(self){T.units[EN].upgrades=[UP('Terror')];return}
  for(let k=0;k<nh;k++){const id=holder(T,ow,[X,EN].concat(hids),X,gap,'Terror');if(id)hids.push(id)}
  if(eng){const hid=hids[0];const W=ids(T,T.units[X].owner).find(i=>i!==X&&!T.units[i].defeated);const hm=T.units[hid].minis[0];const Wu=T.units[W];Wu.def=D.units.indexOf(bT);Wu.deployed=true;Wu.defeated=false;Wu.minis.forEach((m,j)=>{m.dead=j>0;m.x=hm.x+2*R_SMALL;m.y=hm.y})}}});
 if(!r||!r.sum){V('TERROR','sin resultado');continue}
 const inRange=gap<=12.001;const holders=self?0:(eng?0:nh);const want=mode==='ranged'&&inRange?holders:0;
 // con 2 portadores y uno Engaged: solo el primero está Engaged (el 2º, no) -> se resuelve en el caso eng aparte
 const wantE=want;
 const got=r.atkU.tokens.suppression||0;
 chk('TERROR',got===wantE,'Terror '+mode+' a '+gap+'" portadores '+nh+' Engaged='+eng+' objetivo propio='+self+': esperado '+wantE+' Supresión, motor '+got);
}
// ===== DE: Despair =====
// (a) «Las unidades enemigas Engaged con esta unidad empeoran 1 de sus dados de defensa al defender»
for(const mode of ['melee','thirdNear','ownSide'])for(const dcol of ['red','white'])for(const na of [2,3]){
 const o={atk:Array(na).fill('hit'),def:BL(10),dcol,w:{dice:{red:na},kw:[]},pre:(T,X,EN)=>{const ow=T.units[EN].owner;
  if(mode==='melee')T.units[X].upgrades=[UP('Despair')];
  else{const gap=mode==='thirdNear'?0.4:0;const id=holder(T,mode==='ownSide'?ow:T.units[X].owner,[X,EN],EN,gap,'Despair');if(mode==='ownSide'&&id){T.units[id].def=D.units.indexOf(bE)}}}};
 const r=mode==='melee'?melS(Object.assign(o,{w:{dice:{red:na},kw:[]}})):rng(o);if(!r||!r.sum){V('DESPAIR','sin resultado '+mode);continue}
 const dc=defCols();const nR=dc.filter(c=>c==='red').length,nW=dc.filter(c=>c==='white').length;const down=mode==='melee'&&dcol==='red';
 const wantR=dcol==='red'?(down?na-1:na):0,wantW=dcol==='red'?(down?1:0):na;
 chk('DESPAIR',dc.length===na&&nR===wantR&&nW===wantW,'Despair '+mode+' defensa '+dcol+' '+na+' dados: esperado '+wantR+' rojos/'+wantW+' blancos, motor '+nR+'/'+nW+' ('+dc.join(',')+')');
}
// (b) «Tras un ataque cuerpo a cuerpo de esta unidad, cada OTRA unidad enemiga a Half-Range del defensor gana 1 Supresión»
for(const gap of [2.9,3.1])for(const mode of ['melee','ranged'])for(const side of ['enemy','ally'])for(const tgt of [false,true]){
 let wid=null;const o={atk:['blank','blank'],def:BL(6),w:{dice:{red:2},kw:[]},pre:(T,X,EN)=>{T.units[X].upgrades=[UP('Despair')];const ow=side==='enemy'?T.units[EN].owner:T.units[X].owner;wid=holder(T,ow,[X,EN],EN,gap,'Hope',{above:true})}};
 const r=mode==='melee'?melS(o):rng(o);if(!r||!r.sum||!wid){V('DESPAIR','sin resultado (b)');continue}
 const wantS=mode==='melee'&&side==='enemy'&&gap<=3.001?1:0;const got=r.S.units[wid].tokens.suppression||0;
 chk('DESPAIR',got===wantS,'Despair (b) '+mode+' unidad '+side+' a '+gap+'" del defensor: esperado '+wantS+' Supresión, motor '+got);
 if(mode==='melee')chk('DESPAIR',(r.defU.tokens.suppression||0)===0,'Despair: el defensor no gana Supresión por el efecto (ataque melé)');
}
// ===== ST: Saber Throw: la reserva usa la mitad (redondeando arriba) de los dados del arma Melee elegida y gana sus palabras clave =====
function saber(melee,kw,atkN,defN,pickMel){D.units.length=BASEN;const mw={n:'Lightsaber',rng:'melee',dice:melee,kw:kw||[]};
 const r=shoot({aover:{weapons:[{n:'Unarmed',rng:'melee',dice:{black:1},kw:[]},{n:'W',rng:'1-3',dice:{red:1},kw:[]},mw,{n:'Lightsaber B',rng:'melee',dice:{white:5},kw:['Impact 3']}]},dx:6+2*R_SMALL,atk:Array(12).fill('hit'),def:defN||BL(12),dkw:[],choices:[{mini:0,weapon:4}],
  pre:(T,X)=>{T.units[X].upgrades=[UP('Saber Throw')];T.units[X].xw=[{n:'Thrown Lightsaber',rng:'1-2',dice:{red:1,white:1,black:1},kw:[],upName:'Saber Throw'}]},pick:q=>{if(/Saber Throw/.test((q.data&&q.data.txt)||''))return String(pickMel);return q.opts&&(q.opts.find(x=>x!=='no'&&x!=='skip')||q.opts[0])}});return r}
for(const melee of [{red:4},{red:3},{black:1},{white:6},{red:1},{black:2},{red:2,black:2}])for(const pm of [2,3]){
 const r=saber(melee,[],12,null,pm);if(!r||!r.roll||!r.roll[0]){V('SABER','sin resultado '+JSON.stringify(melee)+' '+(r&&r.err));continue}
 const src=pm===2?melee:{white:5};const single=Object.keys(src).length===1;const tot=Object.values(src).reduce((a,b)=>a+b,0);
 if(single){const want=Math.ceil(tot/2);chk('SABER','col'&&r.roll[0].col.length===want&&r.roll[0].col.every(c=>c===Object.keys(src)[0]),'Saber Throw arma '+JSON.stringify(src)+': esperado '+want+' dados '+Object.keys(src)[0]+', motor '+r.roll[0].col.join(','))}
 else chk('SABER',r.roll[0].col.length>=Math.ceil(tot/2),'Saber Throw arma mixta '+JSON.stringify(src)+': al menos '+Math.ceil(tot/2)+' dados, motor '+r.roll[0].col.length);
}
// palabras clave heredadas: Pierce 2 del arma Melee elegida cancela 2 bloqueos
for(const [kw,blocks,wantW] of [[['Pierce 2'],2,2],[[],2,0],[['Pierce 1'],2,1]]){const r=saber({red:4},kw,12,['block','block'].concat(BL(10)),2);chk('SABER',r&&wd(r)===wantW,'Saber Throw hereda '+(kw.join(',')||'(sin keywords)')+': esperado '+wantW+' Heridas, motor '+(r&&wd(r)))}
// Impact 3 del arma elegida actúa solo con Armor
{const r=saber({red:4},[],12,BL(12),3);chk('SABER',r&&r.roll[0].col.length===3&&r.roll[0].col.every(c=>c==='white'),'Saber Throw con la segunda arma Melee (5 blancos): 3 dados blancos (motor '+(r&&r.roll[0].col.join(','))+')')}
// ===== BM2: Battlemind se endereza al final de la Activación de SU unidad =====
for(const who of ['self','ally']){let hid=null;const r=rng({atk:['blank'],def:BL(6),w:{dice:{white:2},kw:[]},pre:(T,X,EN)=>{if(who==='self'){T.units[X].upgrades=[UP('Battlemind')];hid=X}else hid=holder(T,T.units[X].owner,[X,EN],X,3,'Battlemind')}});if(!r||!r.S){V('BATTLEMIND','sin resultado ready');continue}
 chk('BATTLEMIND',upxOf(r,hid,'Battlemind')==='x','Battlemind debe quedar agotada tras usarla ('+who+')');
 const e=ap(r.S,{t:'endActivation',p:r.f,uid:r.X});if(e.error){V('BATTLEMIND','endActivation '+e.error);continue}const S2=settle(e.state);
 const rd=!((S2.units[hid].upx||{})['Battlemind']);chk('BATTLEMIND',rd===(who==='self'),'Battlemind '+who+': tras acabar la Activación del ATACANTE, enderezada esperada '+(who==='self')+', motor '+rd)}
// ===== HO: mejoras que otorgan palabras clave: texto de la carta -> palabra clave en la unidad al equiparla =====
function equip(upName,unitName){const S=E.newGame(D,[{faction:'Rebel',units:[{id:ui(unitName),upgrades:[UP(upName)]}],hand:GEN.slice()},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:GEN.slice()}],3);const id=Object.keys(S.units).find(k=>S.units[k].owner===0);return S.units[id]}
for(const [up,kw] of [['Hope','Inspire 1'],['Fear','Demoralize 1'],['Thirst for Power','Vicious 2'],['Force Enhanced Defense','Shielded 1']]){const u=equip(up,'Luke Skywalker');const has=(u.kwAdd||[]).includes(kw)||(D.units[u.def].kw||[]).includes(kw);chk('KWGAIN',has,up+' debe dar «'+kw+'» a la unidad (kwAdd='+JSON.stringify(u.kwAdd||[])+')')}
// Hope = Inspire 1: quita hasta 1 Supresión a una unidad aliada a Range 2 al terminar la Activación
for(const up of ['Hope',null])for(const gap of [5,11.9,12.5]){D.units.length=BASEN;const sc=scene(0,10,{token:0});if(!sc)continue;const {T,X:Xu,EN,f}=sc;T.units[Xu].def=synthA({},{kw:[]});if(up){T.units[Xu].upgrades=[UP(up)];T.units[Xu].kwAdd=(equip(up,'Luke Skywalker').kwAdd||[]).slice()}T.units[Xu].tokens.suppression=2;
 const al=ids(T,f).filter(id=>id!==Xu&&!T.units[id].defeated)[0];const U=T.units[al];U.deployed=true;U.tokens.suppression=2;const lead=T.units[Xu].minis[0];U.minis.forEach((m,j)=>{m.dead=j>0;m.x=lead.x+gap+2*R_SMALL;m.y=lead.y});
 let r=ap(T,{t:'endActivation',p:f,uid:Xu});if(r.error){V('HOPE',r.error);continue}let S=r.state,g=0;while(S.pend&&S.pend[0]&&S.pend[0].eff==='inspire'&&g++<10){const q=S.pend[0];const r2=ap(S,{t:'decide',p:q.p,choice:q.opts.find(o=>o!=='skip')||'skip'});if(r2.error)break;S=r2.state}
 const want=up&&gap<=12.001?1:0;const rem=2-(S.units[al].tokens.suppression||0);chk('HOPE',rem===want,'Hope='+up+' aliada a '+gap+'": esperado quitar '+want+' Supresión, motor '+rem)}
UNVERIFIED.push(
 'Force Absorb sobre la propia unidad portadora («una unidad aliada a Range 1 de esta unidad»): el motor excluye a la defensora que lleva la carta; el texto es ambiguo y no se asume',
 'Force Barrier: el texto permite cancelar «hasta 2 impactos»; el motor ofrece cancelar min(2,impactos) (cancelar menos nunca conviene), y no se prueba con Annul',
 'Annul: tirada de dados rojos de defensa con Supresión voluntaria; la cancelación de cada mejora de Fuerza y el efecto con Inquisitorius Training no se verifican aquí (la tirada usa el mismo guion de dados)',
 'Saber Throw: reparto de colores en armas mixtas (el texto dice «la mitad del total de dados»; el motor redondea por color); solo se verifica en armas de un color y un mínimo en las mixtas',
 'Despair: varias cartas Despair en contacto con el mismo defensor (¿empeora un dado por carta?), y dados que no sean rojos (solo se empeora el rojo, sin definición para otras combinaciones)',
 'Terror: varios portadores a la vez se comprueban con una sola unidad atacante; interacción con Standby y con ataques gratuitos no probada',
 'Despair con contacto de una tercera unidad (no puede atacar a distancia a un Engaged), Force Enhanced Defense (enderezar 1 escudo), Burst Of Speed, Force Agility (Disengage), Force Push/Lift/Choke/Drain/Guidance/Jedi Mind Trick, Tranquility y Clairvoyance quedan cubiertas solo por el oráculo 2 (upgrade_effects)'
);
console.log('casos',cases,'violaciones',viol.length);
if(process.env.LIST){console.log('UNVERIFIED ('+UNVERIFIED.length+'):');UNVERIFIED.forEach((x,i)=>console.log(' '+(i+1)+'. '+x))}
if(viol.length){const g={};viol.forEach(v=>g[v]=(g[v]||0)+1);Object.keys(g).slice(0,25).forEach(k=>console.log(' ✗',k.slice(0,300),g[k]>1?'(x'+g[k]+')':''));process.exit(1)}else console.log('SIN VIOLACIONES');
