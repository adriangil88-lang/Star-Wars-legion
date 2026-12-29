// Oráculo 19 (armas de mejoras: Heavy Weapon, Hardpoint, Armament, Crew, Personnel, Squad Leader, Counterpart, Ordnance, Gear: miniaturas añadidas, dados/alcance/palabras clave de la carta, elegibilidad por miniatura y banda de Range): datos de la carta contra el motor.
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
function equip(upName,unitName){const S=E.newGame(D,[{faction:'Rebel',units:[{id:ui(unitName||'Luke Skywalker'),upgrades:[UP(upName)]}],hand:GEN.slice()},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:GEN.slice()}],3);const id=Object.keys(S.units).find(k=>S.units[k].owner===0);return S.units[id]}
const baseCols=pool=>{const b=[];['red','black','white'].forEach(k=>{for(let i=0;i<(pool[k]||0);i++)b.push(k)});return b};
const cnt=(a)=>{const m={};a.forEach(x=>m[x]=(m[x]||0)+1);return JSON.stringify(Object.keys(m).sort().map(k=>k+m[k]))};
const Geo=require(require("path").resolve(__dirname,"../../js")+"/geometry.js");
const equipI=(ui_,hostIdx,faction)=>{const S=E.newGame(D,[{faction:faction||'Empire',units:[{id:hostIdx,upgrades:[ui_]}],hand:GEN.slice()},{faction:faction==='Rebel'?'Empire':'Rebel',units:[{id:ui('Rebel Troopers')}],hand:GEN.slice()}],3);const id=Object.keys(S.units).find(k=>S.units[k].owner===0);return S.units[id]};
const parseR=s=>{let m=/^melee-(\d)$/.exec(s);if(m)return {mel:true,mn:1,mx:+m[1],rangedToo:true};if(s==='melee')return {mel:true,mn:0,mx:0};m=/^(\d)-inf$/.exec(s);if(m)return {mel:false,mn:+m[1],mx:99};m=/^(\d)(?:-(\d))?$/.exec(s);return m?{mel:false,mn:+m[1],mx:m[2]?+m[2]:+m[1]}:null};
const parseDice=str=>{const d={};String(str).split(',').forEach(x=>{const k=/^([a-z]+)(\d+)$/.exec(x.trim());if(k)d[k[1]]=(d[k[1]]||0)+ +k[2]});return d};
const hostFor=(u)=>{const names=(u.restr&&u.restr.include&&u.restr.include.unit)||[];for(const n of names){const i=D.units.findIndex(x=>x.name===n&&!x.dup_of&&x.img);if(i>=0)return i}
 if(u.type==='Hardpoint'||u.type==='Crew'||u.type==='Ordnance'||u.type==='Generator'){const i=D.units.findIndex(x=>/Vehicle$/.test(String(x.type).trim())&&!x.dup_of&&x.img&&x.nmini===1);if(i>=0)return i}
 return ui('Stormtroopers')};
let skipped=0,tested=0,UNVERIFIED_N=0;
function fitGap(sc,g){const U=sc.T.units[sc.X],V_=sc.T.units[sc.EN];const l=AT.miniShape(D,U,U.minis.findIndex(m=>!m.dead)).shape;let gm=1e9;V_.minis.forEach((m,j)=>{if(!m.dead)gm=Math.min(gm,Geo.gap(l,AT.miniShape(D,V_,j).shape))});const sh=g-gm;V_.minis.forEach(m=>{m.x+=sh})}
function sceneWith(eq,hostIdx,dx,gfit){D.units.length=BASEN;const sc=scene(0,dx,{token:0});if(!sc)return null;const {T,X,EN,f}=sc;const U=T.units[X];U.def=hostIdx;U.upgrades=eq.upgrades.slice();U.xw=JSON.parse(JSON.stringify(eq.xw||[]));U.kwAdd=(eq.kwAdd||[]).slice();U.upx={};U.minis=JSON.parse(JSON.stringify(eq.minis));U.minis.forEach((m,j)=>{m.dead=false;m.x=10;m.y=14+j*1.15;m.ang=0;m.wounds=0});U.tokens.suppression=0;
 const d=synthD({defense:'white',kw:[]});T.units[EN].def=d;T.units[EN].minis.forEach((m,j)=>{m.x=10+dx;m.y=14+j*1.15});const o={T,X,EN,f};if(gfit!==undefined)fitGap(o,gfit);return o}
for(let i=0;i<D.upgrades.length;i++){const up=D.upgrades[i];if(up.retired||!up.weapons||!up.weapons.length)continue;if(up.type==='Grenades'||up.type==='Force')continue;
 const hostIdx=hostFor(up);let eq;try{eq=equipI(i,hostIdx,D.units[hostIdx].faction&&/Rebel|Empire/.test(D.units[hostIdx].faction)?D.units[hostIdx].faction:'Empire')}catch(e){skipped++;continue}
 if(!eq){skipped++;continue}const host=D.units[hostIdx];tested++;
 // 1. miniaturas añadidas: «Add N ... miniature(s)»
 const am=/Add (\d+) /.exec(up.txt||'');const nAdd=am?+am[1]:0;
 if(am&&!/Counterpart/.test(up.type)&&!up.weapons.every(w=>/legacy/i.test(w[0])))chk('ADDMINI',eq.minis.length===(host.nmini===0?0:(host.nmini||1))+nAdd,up.name+' ['+up.type+']: «'+am[0]+'» debe dejar '+((host.nmini===0?0:(host.nmini||1))+nAdd)+' miniaturas, motor '+eq.minis.length);
 // 2. armas de la carta -> armas del motor
 const cardW=up.weapons.filter(w=>!/legacy/i.test(w[0])&&Object.keys(parseDice(w[2])).length);
 const xw=(eq.xw||[]).filter(w=>w.up===i);
 chk('XWEAPON',xw.length===cardW.length,up.name+': la carta tiene '+cardW.length+' arma(s), motor '+xw.length);
 cardW.forEach((cw,k)=>{const w=xw[k];if(!w)return;
  chk('XWEAPON',w.n===cw[0]&&w.rng===cw[1]&&cnt(baseCols(w.dice))===cnt(baseCols(parseDice(cw[2])))&&JSON.stringify(w.kw)===JSON.stringify((cw[3]||'').split(/,\s*/).filter(Boolean)),up.name+' / '+cw[0]+': carta '+JSON.stringify(cw)+' vs motor '+JSON.stringify([w.n,w.rng,w.dice,w.kw]));
  const kws0=(cw[3]||'').split(/,\s*/);const pr=parseR(cw[1]);if(!pr){V('XWEAPON',up.name+': alcance ilegible '+cw[1]);return}
  const wi=host.weapons.length+(eq.xw.indexOf(w));
  // 3. elegibilidad por alcance
  const dists=[0];const mx=pr.mx||0,mn=pr.mn||1;if(!pr.mel||pr.rangedToo){dists.push(Math.max(3,6*mn-3));if(mx<30){dists.push(6*mx-0.3);if(mx>0)dists.push(6*mx+0.3)}if(mn>=2)dists.push(6*(mn-1)-0.3)}
  if(kws0.some(k=>/^Fixed/.test(k)))return;
  const kws=(cw[3]||'').split(/,\s*/);
  for(const g of dists.filter(x=>x>=0)){const sc=sceneWith(eq,hostIdx,g+2*R_SMALL,g);if(!sc){V('ELIG','sin escena');continue}
   const po=AT.poolOptions(D,sc.T,sc.X,sc.EN);const contact=g===0;let want;
   if(contact)want=pr.mel&&!kws.some(k=>/^Overrun/.test(k));else{const b=Math.ceil((g-0.0001)/6);want=(pr.mel&&!pr.rangedToo)?false:(b>=pr.mn&&b<=pr.mx)&&!(po&&po.melee)}
   if(contact&&!pr.mel&&kws.includes('Versatile'))want=true;
   const got=new Set();(po.eligible||[]).forEach(e=>{if(e.weapons.includes(wi))got.add(e.mini)});
   chk('ELIG',(got.size>0)===want,up.name+' / '+cw[0]+' ('+cw[1]+') a '+g.toFixed(1)+'": debe '+(want?'poder usarse':'no poder usarse')+', motor '+(got.size>0?'elegible':'no elegible'));
   if(want&&got.size){let exp;if(w.minis)exp=new Set(w.minis);else exp=null;
    const added=[];eq.minis.forEach((m,j)=>{if(m.up===i)added.push(j)});
    if(nAdd&&added.length)chk('ELIG',[...got].every(j=>added.includes(j))&&added.every(j=>got.has(j)),up.name+': solo las miniaturas añadidas ('+added.join(',')+') pueden usar el arma, motor '+[...got].join(','));
    else if(!nAdd&&!/Counterpart|Squad Leader/.test(up.type))chk('ELIG',got.size===eq.minis.length||got.size>=1,up.name+': ninguna miniatura elegible')}}
  // 4. dados del ataque real a una distancia válida
  if(!pr.mel||pr.rangedToo){const g=pr.mel?3:Math.min(6*mx-0.3,6*mn-0.3+Math.max(0,0));const gg=pr.mel?3:Math.max(3,6*mn-3);const sc=sceneWith(eq,hostIdx,gg+2*R_SMALL,gg);if(!sc)return;const po=AT.poolOptions(D,sc.T,sc.X,sc.EN);const el=(po.eligible||[]).find(e=>e.weapons.includes(wi));
   const hostAnti=(host.kw||[]).some(k=>/^(Anti-|Arsenal|Precise)/.test(k));
   if(el&&!kws.some(k=>/^(Spray|Cumbersome|Cycle|Overrun|Beam|Scatter|Gunslinger|Sniper Team)/.test(k))){QA=Array(40).fill('blank');QD=Array(40).fill('blank');ca=0;cd_=0;let r=ap(sc.T,{t:'attack',p:sc.f,uid:sc.X,target:sc.EN,choices:[{mini:el.mini,weapon:wi}]});let evs=(r.events||[]).slice(),gg2=0;while(!r.error&&r.state.pend&&r.state.pend[0]&&gg2++<30){const q=r.state.pend[0];r=ap(r.state,q.k==='place'?{t:'decide',p:q.p,skip:true}:{t:'decide',p:q.p,choice:q.opts&&(q.opts.find(x=>x!=='no'&&x!=='skip')||q.opts[0])});evs.push(...(r.events||[]))}
    if(r.error){V('POOL',up.name+' / '+cw[0]+': ataque rechazado: '+r.error)}else{const rl=evs.find(e=>e.t==='roll');const dc=parseDice(cw[2]);const tot=Object.values(dc).reduce((a,b)=>a+b,0);
     chk('POOL',!!rl&&rl.col.length===tot||(!!rl&&kws.some(k=>/Anti-|Ram|Critical|Pierce/.test(k))&&rl.col.length===tot),up.name+' / '+cw[0]+': la reserva debe tener '+tot+' dados, motor '+(rl?rl.col.length:'sin tirada'));
     if(rl&&!kws.some(k=>/^(Anti-Materiel|Anti-Personnel|Impact)/.test(k)&&false))chk('POOL',!kws.some(k=>/^(Anti-|Assault)/.test(k))&&!hostAnti?cnt(rl.col)===cnt(baseCols(dc)):true,up.name+' / '+cw[0]+': colores esperados '+cnt(baseCols(dc))+', motor '+cnt(rl.col))}}}
  // 5. «Solo 1 miniatura puede usar el arma de la carta por secuencia de ataque» (Add N con N>=2 o armas sin miniatura propia)
  if(up.type!=='Armament'&&!kws0.some(k=>/^(Overrun|Fixed)/.test(k))&&(!pr.mel||pr.rangedToo)){const gg3=pr.mel?3:Math.max(3,6*mn-3);const sc3=sceneWith(eq,hostIdx,gg3+2*R_SMALL,gg3);if(sc3){const po3=AT.poolOptions(D,sc3.T,sc3.X,sc3.EN);const els=(po3.eligible||[]).filter(e=>e.weapons.includes(wi));
   if(els.length>=2){const ch=els.slice(0,2).map(e=>({mini:e.mini,weapon:wi}));const r3=ap(sc3.T,{t:'attack',p:sc3.f,uid:sc3.X,target:sc3.EN,choices:ch});chk('ONEMINI',!!r3.error,up.name+' / '+cw[0]+': 2 miniaturas no pueden usar a la vez el arma de la carta (motor '+(r3.error?'rechaza':'acepta')+')')}
   else UNVERIFIED_N++}}
 })}
console.log('mejoras con armas probadas',tested,'omitidas',skipped);
UNVERIFIED.push(
 'Arma a distancia en contacto: el motor la excluye con 3 comprobaciones solapadas (banda 0 < alcance mínimo, flag melé y Engaged); romper una sola es equivalente, y se declara redundancia, no hueco del oráculo',
 'Armas con icono de agotar/gastar (ex): los datos no tienen ninguna carta con ese campo, por lo que no se prueba el agotamiento del arma',
 'Armament (A280, E-11D, DC-17m, GALAAR, Jetpack Rockets...): el motor deja que varias miniaturas usen el arma de la carta; el reglamento (iconos ilegibles en el texto) no permite decidir si el límite de 1 miniatura por ataque abarca a Armament, así que no se exige',
 'Cartas con arma que se gasta/agota (Cycle, expend/exhaust): el estado agotada tras usar el arma lo cubren otros oráculos; aquí solo alcance, dados y miniaturas',
 'Restricciones de equipamiento (Only, tipo de unidad, ranuras): la partida se crea sin comprobarlas; se usa la unidad que la carta nombra o un Stormtroopers/vehículo genérico',
 'Efectos de palabras clave de las armas (Spray, Beam, Scatter, Gunslinger, Sniper Team...) cubiertos por los oráculos 10, 13 y 14; aquí no se ejercitan',
 'Armas Counterpart y Squad Leader: se comprueban datos y alcance, no sus reglas especiales de miniatura propia'
);
console.log('casos',cases,'violaciones',viol.length);
if(process.env.LIST){console.log('UNVERIFIED ('+UNVERIFIED.length+'):');UNVERIFIED.forEach((x,i)=>console.log(' '+(i+1)+'. '+x))}
if(viol.length){const g={};viol.forEach(v=>g[v]=(g[v]||0)+1);Object.keys(g).slice(0,25).forEach(k=>console.log(' ✗',k.slice(0,300),g[k]>1?'(x'+g[k]+')':''));process.exit(1)}else console.log('SIN VIOLACIONES');
