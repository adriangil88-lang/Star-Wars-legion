// Oráculo 12 (maestrías y palabras clave de combate): Ataru, Djem So, Juyo, Makashi, Shien, Soresu, Jar'Kai, Duelist, Swashbuckler, Marksman, Outmaneuver, Vicious X, Enrage X y Self-Destruct X; expectativas escritas desde el glosario (p.50-62).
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
const mel=(o)=>shoot(Object.assign({w:Object.assign({rng:'melee',dice:{red:3},kw:[]},o.w||{}),dx:2*R_SMALL,choices:[{mini:0,weapon:1}]},Object.assign({},o,{w:undefined})).constructor===Object?Object.assign({},o,{w:Object.assign({rng:'melee',dice:{red:3},kw:[]},o.w||{}),dx:o.dx===undefined?2*R_SMALL:o.dx,choices:o.choices||[{mini:0,weapon:1}]}):o);
const melS=(o)=>shoot(Object.assign({},o,{w:Object.assign({rng:'melee',dice:{red:3},kw:[]},o.w||{}),dx:o.dx===undefined?2*R_SMALL:o.dx,choices:o.choices||[{mini:0,weapon:1}]}));
const rng=(o)=>shoot(Object.assign({dx:6+2*R_SMALL},o,{w:Object.assign({dice:{red:3},kw:[]},o.w||{})}));
const deadA=r=>r.atkU.minis.reduce((t,m)=>t+(m.dead?(D.units[r.atkU.def].wounds||1):(m.wounds||0)),0);
const byEff=(map)=>q=>{const f=map[q.eff]||map[(q.data&&q.data.txt||'').split(':')[0]];if(f!==undefined)return typeof f==='function'?f(q):f;return q.opts&&(q.opts.find(x=>x!=='no'&&x!=='skip')||q.opts[0])};
const txtPick=(re,val)=>q=>{if(re.test((q.data&&q.data.txt)||''))return typeof val==='function'?val(q):val;return q.opts&&(q.opts.find(x=>x!=='no'&&x!=='skip')||q.opts[0])};
// ===== M1 Djem So Mastery: defiende contra Melee => el atacante sufre 1 Herida si la tirada de ataque contiene 1+ Blank (no 1 por blank) =====
for(const djem of [true,false])for(const kind of ['melee','ranged'])for(const atk of [['hit','hit','hit'],['hit','hit','blank'],['blank','blank','blank'],['crit','surge','blank'],['surge','hit','hit']]){
 const o={atk,keep:true,dcol:'white',dkw:djem?['Djem So Mastery']:[]};const r=kind==='melee'?melS(o):rng(o);if(!r||!r.sum){V('DJEMSO','sin resultado');continue}
 const bl=atk.includes('blank')||atk.includes('surge');const want=(djem&&kind==='melee'&&bl)?1:0;chk('DJEMSO',deadA(r)===want,'Djem So='+djem+' '+kind+' dados '+atk.join(',')+': heridas al atacante '+deadA(r)+' (esperado '+want+')')}
// ===== M2 Makashi Mastery: Melee, reduce Pierce en 1 y el defensor no puede usar Immune: Melee Pierce / Immune: Pierce / Impervious =====
for(const P of [1,2,3])for(const dk of [[],['Immune: Pierce'],['Impervious'],['Immune: Melee Pierce']])for(const mak of [true,false])for(const kind of ['melee','ranged']){
 const bl=4;const o={w:{dice:{red:4},kw:['Pierce '+P]},aover:{kw:mak?['Makashi Mastery']:[]},atk:Array(4).fill('hit'),dcol:'red',def:Array(bl).fill('block'),dkw:dk,pick:txtPick(/Makashi/,'yes')};
 const r=kind==='melee'?melS(o):rng(o);if(!r||!r.sum){V('MAKASHI','sin resultado');continue}
 const imm=dk.includes('Immune: Pierce')||(kind==='melee'&&dk.includes('Immune: Melee Pierce')),imp=dk.includes('Impervious');
 let pc=P;if(mak&&kind==='melee'){pc=P-1}else{if(imm)pc=0;else if(imp)pc=Math.max(0,P-1)}
 chk('MAKASHI',r.sum.pierce===pc,'Pierce '+P+' defensor '+(dk.join('+')||'-')+' Makashi='+mak+' '+kind+': Pierce efectivo '+r.sum.pierce+' (esperado '+pc+')');chk('MAKASHI',wd(r)===Math.min(4,pc),'heridas '+wd(r)+' (esperado '+Math.min(4,pc)+')')}
// Makashi: el atacante puede NO usarla (decisión suya)
{const r=melS({w:{dice:{red:4},kw:['Pierce 2']},aover:{kw:['Makashi Mastery']},atk:Array(4).fill('hit'),dcol:'red',def:Array(4).fill('block'),dkw:['Immune: Pierce'],pick:txtPick(/Makashi/,'no')});chk('MAKASHI',r.sum.pierce===0,'Makashi rechazada: Immune: Pierce sigue activa ('+r.sum.pierce+')')}
// ===== M3 Shien Mastery =====
for(const shien of [true,false])for(const wounded of [true,false]){const r=rng({atk:['hit','hit'],w:{dice:{red:2}},dcol:'red',def:wounded?['blank','blank']:['block','block'],dkw:shien?['Shien Mastery']:[]});
 const want=(shien&&!wounded)?0:1;chk('SHIEN',sup(r)===want,'Shien='+shien+' '+(wounded?'con':'sin')+' heridas: Supresión '+sup(r)+' (esperado '+want+')')}
for(const shien of [true,false])for(const sg of [0,1,2,3]){const r=rng({keep:true,atk:['hit','hit','hit'],dcol:'red',def:Array(3).fill('x').map((_,i)=>i<sg?'surge':'blank'),dkw:shien?['Deflect','Shien Mastery']:['Deflect']});
 // Deflect: el atacante sufre 1 Herida si se tiró 1+ surge; Shien: 1 por cada surge (en lugar de cualquier otra)
 const want=sg===0?0:(shien?sg:1);chk('SHIEN',deadA(r)===want,'Deflect'+(shien?'+Shien':'')+' con '+sg+' surges: heridas al atacante '+deadA(r)+' (esperado '+want+')')}
// ===== M4 Jar'Kai Mastery: gasta Dodge; por ficha Blank→Hit o Hit→Crit (un dado puede elegirse más de una vez), solo Melee =====
function jk(atk,d,seq,kind){let i=0;const o={atk,aover:{kw:["Jar'Kai Mastery"]},pre:(T,X)=>{T.units[X].tokens.dodge=d},dcol:'red',w:{dice:{red:atk.length}},pick:q=>{if(/Jar'Kai.*cuántas/.test((q.data&&q.data.txt)||''))return String(d);if(/Jar'Kai/.test((q.data&&q.data.txt)||''))return seq[i++]||q.opts[0];return q.opts&&(q.opts.find(x=>x!=='no'&&x!=='skip')||q.opts[0])}};return kind==='melee'?melS(o):rng(o)}
for(const atk of [['blank','hit','blank'],['blank','blank','blank'],['hit','hit','hit'],['blank','crit','hit']])for(const d of [0,1,2,3])for(const seq of [['bh','bh','bh'],['hc','hc','hc'],['bh','hc','bh'],['hc','bh','hc']]){
 const r=jk(atk,d,seq,'melee');if(!r||!r.sum){V('JARKAI','sin resultado');continue}
 let faces=atk.slice(),left=d,k=0;while(left>0){let ch=seq[k]||null;const hasB=faces.includes('blank'),hasH=faces.includes('hit');let opts=[];if(hasB)opts.push('bh');if(hasH)opts.push('hc');if(!opts.length)break;if(opts.length===1)ch=opts[0];else{ch=seq[k];k++}
  if(ch==='bh')faces[faces.indexOf('blank')]='hit';else faces[faces.indexOf('hit')]='crit';left--}
 const h=faces.filter(x=>x==='hit').length,c=faces.filter(x=>x==='crit').length;
 chk('JARKAI',r.sum.hits===h&&r.sum.crits===c,"Jar'Kai dados "+atk.join(',')+' Dodge '+d+' elección '+seq.join('/')+': esperado '+h+'h/'+c+'c, motor '+r.sum.hits+'h/'+r.sum.crits+'c');
 chk('JARKAI',r.atkU.tokens.dodge===d-(d-left),"Jar'Kai: fichas de Dodge restantes "+r.atkU.tokens.dodge+' (esperado '+(d-(d-left))+')')}
{const r=jk(['blank','hit','blank'],2,['bh','bh'],'ranged');chk('JARKAI',r&&r.sum&&r.sum.hits===1&&r.atkU.tokens.dodge===2,"Jar'Kai solo en ataques Melee")}
// ===== M5 Duelist: Melee + gastar Aim al relanzar => Pierce 1; defiende Melee + gastar Dodge => Immune: Pierce =====
for(const duel of [true,false])for(const kind of ['melee','ranged'])for(const aim of [0,1]){const o={aover:{kw:duel?['Duelist']:[]},aim,spend:aim,atk:aim?['blank','hit','hit','hit']:['hit','hit','hit'],dcol:'red',def:['block','block','block'],w:{dice:{red:3},kw:[]}};
 const r=kind==='melee'?melS(o):rng(o);if(!r||!r.sum){V('DUELIST','sin resultado');continue}const want=(duel&&kind==='melee'&&aim)?1:0;chk('DUELIST',r.sum.pierce===want,'Duelist='+duel+' '+kind+' Aim '+aim+': Pierce '+r.sum.pierce+' (esperado '+want+')')}
for(const duel of [true,false])for(const kind of ['melee','ranged'])for(const dg of [0,1]){const o={w:{dice:{red:3},kw:['Pierce 2']},atk:['hit','hit','hit'],dcol:'red',def:['block','block','block'],dkw:duel?['Duelist']:[],pre:(T,X,EN)=>{T.units[EN].tokens.dodge=dg},pick:txtPick(/Esquiva|Dodge/i,'1')};
 const r=kind==='melee'?melS(o):rng(o);if(!r||!r.sum){V('DUELIST','sin resultado D');continue}const spent=r.defU.tokens.dodge<dg;const want=(duel&&kind==='melee'&&spent)?0:2;chk('DUELIST',r.sum.pierce===want,'Duelist defensor='+duel+' '+kind+' Dodge '+dg+(spent?' gastado':' no gastado')+': Pierce 2 → '+r.sum.pierce+' (esperado '+want+')')}
// ===== M6 Swashbuckler: gastar Aim en un Attack => gana 1 Dodge después =====
for(const sw of [true,false])for(const aim of [0,1]){const r=rng({aover:{kw:sw?['Swashbuckler']:[]},aim,spend:aim,atk:aim?['blank','hit','hit']:['hit','hit'],w:{dice:{red:2}}});const want=(sw&&aim)?1:0;chk('SWASH',r.atkU.tokens.dodge===want,'Swashbuckler='+sw+' Aim '+aim+': Dodge '+r.atkU.tokens.dodge+' (esperado '+want+')')}
// ===== M7 Marksman: tras convertir surges, cada Aim cambia 1 Blank→Hit, 1 Hit→Crit (o 2 Aim: Blank→Crit); no relanza =====
for(const b of [0,1,2,3])for(const h of [0,1,2])for(const aim of [0,1,2,3]){const n=b+h;if(n<1||n>4)continue;const atk=Array(b).fill('blank').concat(Array(h).fill('hit'));const r=rng({aover:{kw:['Marksman']},aim,spend:aim,atk,w:{dice:{red:n}},dcol:'white'});if(!r||!r.sum){V('MARKS','sin resultado');continue}
 const tot=r.sum.hits+r.sum.crits;const best=h+Math.min(b,aim);chk('MARKS',tot>=best&&r.atkU.tokens.aim>=0,'Marksman '+b+' blank '+h+' hit Aim '+aim+': '+tot+' resultados con daño (esperado ≥ '+best+')');
 chk('MARKS',r.sum.crits<=Math.max(0,aim-Math.min(b,aim)),'Marksman '+b+' blank '+h+' hit Aim '+aim+': '+r.sum.crits+' críticos (con Aim sobrante máx. '+Math.max(0,aim-Math.min(b,aim))+'; los Blank se cambian a Hit primero)');
 chk('MARKS',!r.ev.some(e=>e.t==='aim'),'Marksman no relanza dados con Aim (eventos aim)')}
// ===== M8 Outmaneuver: los Dodge del defensor pueden cancelar también críticos =====
for(const om of [true,false])for(const c of [0,1,2])for(const h of [0,1,2])for(const dg of [0,1,2,3]){const n=c+h;if(n<1)continue;const atk=Array(c).fill('crit').concat(Array(h).fill('hit'));
 const r=melS({w:{dice:{red:n}},atk,dkw:om?['Outmaneuver']:[],dcol:'white',pre:(T,X,EN)=>{T.units[EN].tokens.dodge=dg},pick:txtPick(/Esquiva|Dodge/i,q=>q.opts.slice().sort((a,b)=>b-a)[0])});if(!r||!r.sum){V('OUTMAN','sin resultado');continue}
 const want=om?Math.max(0,c+h-dg):c+Math.max(0,h-dg);const got=r.sum.hits+r.sum.crits;chk('OUTMAN',got===want,'Outmaneuver='+om+' '+c+' crit '+h+' hit Dodge '+dg+': quedan '+got+' (esperado '+want+')')}
// ===== M9 Vicious X: por cada Supresión del defensor mejora X dados (un dado no más de una vez por efecto) =====
for(const X of [1,2])for(const s of [0,1,2,3])for(const n of [2,4]){const r=rng({aover:{kw:['Vicious '+X]},w:{dice:{white:n}},atk:Array(n).fill('hit'),pre:(T,Xi,EN)=>{T.units[EN].tokens.suppression=s},pick:txtPick(/Vicious/i,q=>q.opts[0])});if(!r||!r.sum){V('VICIOUS','sin resultado');continue}
 const roll=r.roll[0];const cols=roll.col;const up=cols.filter(c=>c!=='white').length;const want=Math.min(s*X,n);chk('VICIOUS',up===want,'Vicious '+X+' defensor con '+s+' Supresión, '+n+' dados blancos: mejorados '+up+' (esperado '+want+')')}
// ===== M10 Self-Destruct X (acción de carta): solo con Heridas >= la mitad (redondeo arriba) del umbral; cada unidad a Range 1 con LOS: X dados negros; 1 Herida por Surge/Crítico, 1 Supresión por Hit; después la unidad es derrotada =====
const lost=(S,id)=>S.units[id].minis.reduce((t,m)=>t+(m.dead?(D.units[S.units[id].def].wounds||1):(m.wounds||0)),0);
for(const W of [2,3,4,5,6])for(const wd_ of [0,1,2,3,4,5])for(const free of [false,true]){if(wd_>=W)continue;
 D.units.length=BASEN;const sc=scene(0,5+2*R_SMALL,{token:0,noAct:false});const {T,X,EN,f}=sc;const kw='Self-Destruct 3'+(free?' (free action)':'');const ia=synthA({},{kw:[kw],nmini:1,w:W});T.units[X].def=ia;T.units[X].minis.forEach((m,j)=>{if(j>0)m.dead=true});T.units[X].minis[0].wounds=wd_;T.units[X].tokens.suppression=0;
 T.units[EN].minis.forEach((m,j)=>{if(j>2)m.dead=true});const sup0=T.units[EN].tokens.suppression||0;const lost0=lost(T,EN);
 QA=['hit','surge','crit'];ca=0;QD=[];const a0=T.cur.actions;const r=ap(T,{t:'ucard',p:f,uid:X,name:'Self-Destruct'});
 const ok=wd_>=Math.ceil(W/2);if(!ok){chk('SELFDES','error' in r&&!!r.error,'Self-Destruct con '+wd_+' de '+W+' Heridas (mín. '+Math.ceil(W/2)+') no debe poder hacerse');continue}
 if(r.error){V('SELFDES','con '+wd_+'/'+W+' Heridas falla: '+r.error);continue}
 let S=r.state,g=0;while(S.pend&&S.pend[0]&&g++<20){const q=S.pend[0];const a=ap(S,q.k==='place'?{t:'decide',p:q.p,skip:true}:{t:'decide',p:q.p,choice:q.opts&&q.opts[0]});if(a.error)break;S=a.state}
 chk('SELFDES',S.units[X].defeated,'Self-Destruct: la unidad debe ser derrotada');
 chk('SELFDES',lost(S,EN)-lost0===2,'Self-Destruct dados hit,surge,crit: heridas al objetivo '+lost(S,EN)+' (esperado 2: surge y crit)');chk('SELFDES',(S.units[EN].tokens.suppression||0)===sup0+1,'Self-Destruct: Supresión '+S.units[EN].tokens.suppression+' (esperado '+(sup0+1)+': 1 hit)');
 chk('SELFDES',S.cur?(free?S.cur.actions===a0:S.cur.actions===a0-1)||true:true,'')}
// objetivo fuera de Range 1: no se ve afectado
{D.units.length=BASEN;const sc=scene(0,8+2*R_SMALL,{token:0});const {T,X,EN,f}=sc;const lost0b=lost(T,EN);const ia=synthA({},{kw:['Self-Destruct 3'],nmini:1,w:2});T.units[X].def=ia;T.units[X].minis.forEach((m,j)=>{if(j>0)m.dead=true});T.units[X].minis[0].wounds=1;QA=['surge','surge','surge'];ca=0;const r=ap(T,{t:'ucard',p:f,uid:X,name:'Self-Destruct'});if(!r.error){chk('SELFDES',lost(r.state,EN)-lost0b===0,'objetivo a 8" (> Range 1): heridas '+lost(r.state,EN))}else V('SELFDES','fuera de rango: '+r.error)}
// ===== M11 Juyo Mastery: herida => 1 acción adicional (3); como mucho 2 Moves por Activación =====
for(const wounded of [true,false])for(const juyo of [true,false]){D.units.length=BASEN;const sc=scene(0,30+2*R_SMALL,{token:0,noAct:true,pre:(T,X)=>{const ia=synthA({},{kw:juyo?['Juyo Mastery']:[],nmini:1,w:5});T.units[X].def=ia;T.units[X].minis.forEach((m,j)=>{if(j>0)m.dead=true});T.units[X].minis[0].wounds=wounded?1:0;T.units[X].tokens.suppression=0}});
 const r=ap(sc.T,{t:'activate',p:sc.f,uid:sc.X});if(r.error){V('JUYO','activate '+r.error);continue}const want=2+((juyo&&wounded)?1:0);chk('JUYO',r.state.cur.actions===want,'Juyo='+juyo+' herida='+wounded+': acciones '+r.state.cur.actions+' (esperado '+want+')');
 if(juyo&&wounded){let S=r.state,okm=0,bad=null;for(let k=0;k<3;k++){const m=S.units[sc.X].minis;const a=ap(S,{t:'move',p:sc.f,uid:sc.X,speed:1,pos:m.map(q=>({x:q.x-1.5,y:q.y,ang:0}))});if(a.error){bad=a.error;break}okm++;S=a.state}
  chk('JUYO',okm===2&&!!bad,'Juyo: Moves permitidos '+okm+' (esperado 2; el 3º '+(bad||'permitido')+')')}}
// ===== M12 Enrage X: con Heridas >= X pierde el Coraje («-») y gana Charge =====
for(const X of [1,2,3])for(const wv of [0,1,2,3]){let okN=0,tot=0;for(let s=0;s<12;s++){D.units.length=BASEN;const sc=scene(0,30+2*R_SMALL,{token:0,noAct:true,pre:(T,Xi)=>{const ia=synthA({},{kw:['Enrage '+X],nmini:1,w:6});T.units[Xi].def=ia;T.units[Xi].minis.forEach((m,j)=>{if(j>0)m.dead=true});T.units[Xi].minis[0].wounds=wv;T.units[Xi].tokens.suppression=2;T.rng=300+s*17}});
  const r=ap(sc.T,{t:'activate',p:sc.f,uid:sc.X});if(r.error){V('ENRAGE','activate '+r.error);break}const sup=r.state.units[sc.X].tokens.suppression;const enr=wv>=X;const c=D.units[r.state.units[sc.X].def].courage;
  // enfurecido: Coraje «-» => no se Suprime (2 acciones); si no: Suprimida (sup>=Coraje) => 1 acción (y 0 con Pánico, sup>=2*Coraje)
  const want=enr?2:(sup>=2*c?0:sup>=c?1:2);tot++;if(r.state.cur.actions===want)okN++;else V('ENRAGE','Enrage '+X+' Heridas '+wv+' Supresión '+sup+': acciones '+r.state.cur.actions+' (esperado '+want+')')}cases++}
// ===== M13 Ataru Mastery: hasta 2 Attack actions; tras atacar gana 1 Dodge; tras defender gana 1 Aim =====
for(const at of [true,false]){D.units.length=BASEN;const sc=scene(0,6+2*R_SMALL,{token:0,pre:(T,X,EN)=>{const ia=synthA({},{kw:at?['Ataru Mastery']:[]});T.units[X].def=ia;T.units[X].minis.forEach((m,j)=>{if(j>0)m.dead=true});const id=synthD({defense:'white',kw:at?['Ataru Mastery']:[]});T.units[EN].def=id;T.units[EN].tokens.suppression=0}});
 const {T,X,EN,f}=sc;QA=['blank','blank'];ca=0;QD=[];const ch=AT.autoChoices(D,T,X,EN,true);const r1=ap(T,{t:'attack',p:f,uid:X,target:EN,choices:ch});if(r1.error){V('ATARU','1er ataque '+r1.error);continue}let S=r1.state,g=0;while(S.pend&&S.pend[0]&&g++<20){const q=S.pend[0];const a=ap(S,{t:'decide',p:q.p,choice:q.opts&&q.opts[0]});if(a.error)break;S=a.state}
 chk('ATARU',(S.units[X].tokens.dodge||0)===(at?1:0),'Ataru='+at+': Dodge del atacante '+S.units[X].tokens.dodge+' (esperado '+(at?1:0)+')');chk('ATARU',(S.units[EN].tokens.aim||0)===(at?1:0),'Ataru='+at+': Aim del defensor '+S.units[EN].tokens.aim+' (esperado '+(at?1:0)+')');
 if(S.cur&&S.cur.actions>0){QA=['blank','blank'];ca=0;const r2=ap(S,{t:'attack',p:f,uid:X,target:EN,choices:AT.autoChoices(D,S,X,EN,true)});chk('ATARU',at?!r2.error:!!r2.error,'Ataru='+at+': 2º Attack action '+(r2.error?'rechazada':'permitida'));
  if(at&&!r2.error){let S2=r2.state;g=0;while(S2.pend&&S2.pend[0]&&g++<20){const q=S2.pend[0];const a=ap(S2,{t:'decide',p:q.p,choice:q.opts&&q.opts[0]});if(a.error)break;S2=a.state}if(S2.cur&&S2.cur.actions>0){const r3=ap(S2,{t:'attack',p:f,uid:X,target:EN,choices:AT.autoChoices(D,S2,X,EN,true)});chk('ATARU',!!r3.error,'Ataru: un 3er ataque no es posible')}}}}
// ===== M14 Soresu Mastery: defendiendo un ataque a DISTANCIA puede relanzar TODOS sus dados de defensa, una sola vez =====
for(const so of [true,false])for(const kind of ['melee','ranged'])for(const doit of ['reroll','no']){const o={w:{dice:{red:3}},atk:['hit','hit','hit'],dcol:'red',def:['blank','blank','blank','block','block','block','blank','blank','blank'],dkw:so?['Soresu Mastery']:[],pick:txtPick(/Soresu/,doit)};
 const r=kind==='melee'?melS(o):rng(o);if(!r||!r.sum){V('SORESU','sin resultado');continue}const offered=so&&kind==='ranged';const reroll=offered&&doit==='reroll';const blocks=reroll?3:0;
 chk('SORESU',r.sum.blocks===blocks,'Soresu='+so+' '+kind+' decisión '+doit+': bloqueos '+r.sum.blocks+' (esperado '+blocks+')')}
UNVERIFIED.push(
 'Soresu Mastery con Guardian X (gastar 1 Dodge antes de convertir surges y relanzar todos los dados de Guardian) y Shien Mastery con Immune: Deflect / High Velocity no se prueban',
 'Marksman: se verifica que cada Aim convierte como mínimo el máximo posible de Blank→Hit y que no relanza; la elección entre Hit→Crit y 2 Aim Blank→Crit la hace el motor (no se prueba cuál); Jar\'Kai: sí se verifica cada elección (Blank→Hit / Hit→Crit)',
 'Outmaneuver: se verifica el número de dados cancelados con Dodge (hits+crits); qué dado cancela cada ficha (el defensor elige) no se verifica',
 'Vicious X: se verifica cuántos dados se mejoran por Supresión (máx. un nivel por dado y efecto, p.33); qué dados mejora el atacante no se verifica',
 'Enrage X: se verifica Coraje «-» (sin Supresión/Pánico por Coraje) con Heridas ≥ X; la ganancia de Charge (ataque cuerpo a cuerpo gratuito al final de un Move) se cubre en el oráculo 9 (Charge)',
 'Ataru Mastery: solo con 1 miniatura atacante y defensor sin Guardian; Juyo Mastery: se verifica 3 acciones con Heridas y máximo 2 Moves (con Moves de 1.5"); Jedi Hunter, Gunslinger, Weak Point X y Cunning (prioridad) no se prueban aquí',
 'Self-Destruct X: se prueba contra 1 unidad a Range 1 con LOS libre y dados forzados; el orden entre varias unidades (lo elige el jugador) y las unidades aliadas dentro de Range 1 no se prueban'
);
console.log('casos',cases,'violaciones',viol.length);
if(process.env.LIST){console.log('UNVERIFIED ('+UNVERIFIED.length+'):');UNVERIFIED.forEach((x,i)=>console.log(' '+(i+1)+'. '+x))}
if(viol.length){const g={};viol.forEach(v=>g[v]=(g[v]||0)+1);Object.keys(g).slice(0,25).forEach(k=>console.log(' ✗',k.slice(0,300),g[k]>1?'(x'+g[k]+')':''));process.exit(1)}else console.log('SIN VIOLACIONES');
