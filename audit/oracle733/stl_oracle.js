// ORÁCULO 733 (Strike Team Leader y Mechanical Carnage [mejora de IG-11]; nivel de estado, texto de las cartas 180 y 495). Independiente del motor: espera lo que dicen los textos.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),CF=require(J+'cardfx.js'),At=require(J+'attack.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const UP=n=>D.upgrades.findIndex(u=>u.name===n);const ui=n=>D.units.findIndex(u=>u.name===n&&u.dup_of==null);
const so=D.commands.find(c=>c.name==='Standing Orders').i;
const STL=UP('Strike Team Leader'),MC=UP('Mechanical Carnage');
const place=(u,x,y)=>{u.deployed=true;u.minis.forEach((m,i)=>{m.x=x+i*1.15;m.y=y;m.ang=0})};
function G(a,b,fac){return E.newGame(D,[{faction:fac||'Empire',units:a,hand:[so]},{faction:'Rebel',units:b,hand:[so]}],5,{})}
const U=(S,i)=>S.units[S.players[0].units[i]];
// Strike Team Leader: Bossk (Operative Empire) con la carta; Special Forces: Imperial Special Forces / Scout Troopers; Corps: Stormtroopers
const gS=()=>G([{id:100,upgrades:[STL]},{id:94},{id:72},{id:ui('Stormtroopers')}],[{id:ui('Rebel Troopers')}]);
const setupPd=(S)=>{S.pend=[];CF.upSetup(D,S,null);return S.pend.find(q=>q.eff==='upSetupKw'&&q.data&&q.data.stl)};
const cases=[];
const add=(n,f)=>cases.push([n,f]);
add('STL setup: ofrece solo Special Forces aliadas de la misma Facción (no Corps, ni Operative, ni la propia)',()=>{const S=gS();const pd=setupPd(S);const sf=[U(S,1).uid,U(S,2).uid];return !!pd&&pd.cand.length===2&&sf.every(x=>pd.cand.includes(x))&&!pd.cand.includes(U(S,0).uid)&&!pd.cand.includes(U(S,3).uid)&&pd.min===0&&pd.max===1});
add('STL setup: «puede elegir» → min 0 (opcional)',()=>{const pd=setupPd(gS());return pd&&pd.min===0});
add('STL setup: Facción distinta y Afiliación distinta → no son candidatas',()=>{const S=gS();U(S,0).facOv='Republic';const pd=setupPd(S);return !pd});
add('STL setup: Facción distinta pero misma Afiliación → sí son candidatas',()=>{const S=gS();const h=U(S,0);h.facOv='Republic';h.aff='Rogues';U(S,1).aff='Rogues';const pd=setupPd(S);return !!pd&&pd.cand.includes(U(S,1).uid)&&!pd.cand.includes(U(S,2).uid)});
add('STL setup: sin Special Forces aliadas → no hay decisión',()=>{const S=G([{id:100,upgrades:[STL]},{id:ui('Stormtroopers')}],[{id:ui('Rebel Troopers')}]);return !setupPd(S)});
add('STL setup: solo Corps y la propia unidad → no hay decisión',()=>{const S=G([{id:100,upgrades:[STL]},{id:ui('Stormtroopers')},{id:ui('Stormtroopers')}],[{id:ui('Rebel Troopers')}]);return !setupPd(S)});
add('STL setup: sin la carta no hay decisión',()=>{const S=G([{id:100},{id:94}],[{id:ui('Rebel Troopers')}]);return !setupPd(S)});
const chosen=()=>{const S=gS();const pd=setupPd(S);S.pend=[pd];S.phase='setup';const r=E.apply(D,S,{t:'decide',p:0,uids:[U(S,1).uid]});return{S:r.state||S,S0:S,r,pd}};
add('STL: la elección guarda a la unidad (stl = Bossk) y la otra SF no',()=>{const {S,S0,r}=chosen();return !r.error&&S.units[U(S0,1).uid].stl===U(S0,0).uid&&!S.units[U(S0,2).uid].stl});
const tok=(S,id)=>S.units[id].tokens;
const ret=(S,dist,o)=>{o=o||{};const h=U(S,0),c=U(S,1);place(h,20,20);place(c,20+dist,20);place(U(S,2),60,60);place(U(S,3),55,55);place(S.units[S.players[1].units[0]],10,60);if(o.dead)h.defeated=true;if(o.undep)h.deployed=false;if(o.noup)h.upgrades=[];c.stl=h.uid;S.pend=[];CF.retinue(D,S,[]);return S.pend.filter(q=>q.eff==='upActOpt')};
const sg=()=>{const {S}=chosen();return S};
add('STL inicio de Fase de Activación: SF elegida a ≤ Range 2 → ofrece 1 Aim o 1 Dodge (elige el jugador)',()=>{const S=sg();const p=ret(S,6);return p.length===1&&p[0].data.uid===U(S,1).uid&&p[0].opts.join()==='aim,dodge'&&p[0].p===0});
add('STL: SF elegida a más de Range 2 (>12") → nada',()=>{const S=sg();return ret(S,15).length===0});
add('STL: SF elegida a ~9" de hueco (dentro de Range 2, fuera de Range 1) → sí',()=>{const S=sg();const p=ret(S,11);return p.length===1});
add('STL: SF elegida a ~11.9" de hueco → sí (límite de Range 2)',()=>{const S=sg();const p=ret(S,13);return p.length===1});
add('STL: SF elegida justo fuera de Range 2 (hueco >12") → no',()=>{const S=sg();return ret(S,13.5).length===0});
add('STL: la SF NO elegida no gana nada aunque esté cerca',()=>{const S=sg();const h=U(S,0);place(h,20,20);place(U(S,1),60,60);place(U(S,2),24,20);place(U(S,3),55,55);S.pend=[];CF.retinue(D,S,[]);return !S.pend.some(q=>q.data&&q.data.uid===U(S,2).uid)});
add('STL: líder derrotado → nada',()=>{const S=sg();return ret(S,6,{dead:true}).length===0});
add('STL: líder no desplegado → nada',()=>{const S=sg();return ret(S,6,{undep:true}).length===0});
add('STL: líder sin la carta → nada',()=>{const S=sg();return ret(S,6,{noup:true}).length===0});
add('STL: elegir Aim → +1 Aim',()=>{const S=sg();ret(S,6);S.phase='activation';S.sub='choose';S.turn=0;S.lastPass=[false,false];S.passed=[false,false];const id=U(S,1).uid;const r=E.apply(D,S,{t:'decide',p:0,choice:'aim'});return !r.error&&r.state.units[id].tokens.aim===1&&!r.state.units[id].tokens.dodge});
add('STL: elegir Dodge → +1 Dodge',()=>{const S=sg();ret(S,6);S.phase='activation';S.sub='choose';S.turn=0;S.lastPass=[false,false];S.passed=[false,false];const id=U(S,1).uid;const r=E.apply(D,S,{t:'decide',p:0,choice:'dodge'});return !r.error&&r.state.units[id].tokens.dodge===1&&!r.state.units[id].tokens.aim});
// Backup: la SF elegida puede dar Backup al líder (Backup = ficha a Range 1 del defensor; ver attack.js)
// Mechanical Carnage (mejora): IG-11 Empire id 106 con upgrade 495
const gM=()=>G([{id:106,upgrades:[MC]},{id:ui('Stormtroopers')}],[{id:ui('Rebel Troopers')},{id:ui('Rebel Troopers')}]);
add('MC setup: 1 ficha Advantage en la carta y Self-Destruct 4',()=>{const S=gM();S.pend=[];CF.upSetup(D,S,null);const u=U(S,0);return u.mcAdv===1&&(u.kwAdd||[]).filter(k=>k==='Self-Destruct 4').length===1&&At.ukw(D,u).includes('Self-Destruct 4')});
add('MC: Self-Destruct 4 una sola vez (no duplicado) y una sola acción Self-Destruct',()=>{const S=gM();S.pend=[];CF.upSetup(D,S,null);const u=U(S,0);u.minis.forEach(m=>{m.wounds=9});place(u,20,20);const acts=E.ucardActions(D,S,u.uid);return At.ukw(D,u).filter(k=>/^Self-Destruct/.test(k)).length===1&&(acts===null||acts.filter(o=>o.name==='Self-Destruct').length===1)});
add('MC: sin la carta no hay Advantage',()=>{const S=G([{id:106},{id:ui('Stormtroopers')}],[{id:ui('Rebel Troopers')}]);S.pend=[];CF.upSetup(D,S,null);return !U(S,0).mcAdv});
const startPd=(S,u)=>{S.pend=[];S.adv=[null,null];S.cur={uid:u.uid,actions:2,done:[]};const ev=[];CF.startActivation(D,S,null,u.uid,ev);return S.pend.find(q=>q.eff==='mcSpend')};
add('MC: al inicio de la Activación con Advantage → ofrece gastarlo',()=>{const S=gM();S.pend=[];CF.upSetup(D,S,null);const u=U(S,0);place(u,20,20);const pd=startPd(S,u);return !!pd&&pd.p===0&&pd.opts.join()==='use,no'});
add('MC: sin Advantage → no se ofrece',()=>{const S=gM();const u=U(S,0);place(u,20,20);u.mcAdv=0;return !startPd(S,u)});
const spend=(ch)=>{const S=gM();S.pend=[];CF.upSetup(D,S,null);const u=U(S,0);place(u,20,20);place(S.units[S.players[1].units[0]],30,20);place(S.units[S.players[1].units[1]],32,26);S.phase='activation';S.sub='acting';S.turn=0;S.round=1;S.lastPass=[false,false];S.passed=[false,false];S.cur={uid:u.uid,actions:2,done:[],attacked:[]};S.pend=[];S.pend.push({k:'choice',p:0,eff:'mcSpend',opts:['use','no'],data:{uid:u.uid}});const r=E.apply(D,S,{t:'decide',p:0,choice:ch});const S2=r.state||S;return{S:S2,u:S2.units[u.uid],r}};
add('MC: gastar → Advantage 0 y 1 acción más (3 en total)',()=>{const {S,u,r}=spend('use');return !r.error&&u.mcAdv===0&&r.state.cur.actions===3&&r.state.cur.mcNoRe===true});
add('MC: no gastar → conserva la ficha y 2 acciones',()=>{const {S,u,r}=spend('no');return !r.error&&u.mcAdv===1&&r.state.cur.actions===2&&!r.state.cur.mcNoRe});
add('MC: tras gastar no puede atacar a una unidad ya atacada este Turno',()=>{const {S,u}=spend('use');const t0=S.players[1].units[0];S.cur.attacked=[t0];const r=E.apply(D,S,{t:'attack',p:0,uid:u.uid,target:t0});return !!r.error&&/Mechanical Carnage/.test(r.error)});
add('MC: tras gastar sí puede atacar a otra unidad',()=>{const {S,u}=spend('use');const t0=S.players[1].units[0],t1=S.players[1].units[1];S.cur.attacked=[t0];const r=E.apply(D,S,{t:'attack',p:0,uid:u.uid,target:t1});return !(r.error&&/Mechanical Carnage/.test(r.error))});
add('MC: sin gastar la ficha, puede repetir ataque a la misma unidad (límite general de acciones)',()=>{const {S,u}=spend('no');const t0=S.players[1].units[0];S.cur.attacked=[t0];S.cur.done=[];const r=E.apply(D,S,{t:'attack',p:0,uid:u.uid,target:t0});return !(r.error&&/Mechanical Carnage/.test(r.error))});
const kill=(bounty,withMC,hasB)=>{const S=withMC?gM():G([{id:106},{id:ui('Stormtroopers')}],[{id:ui('Rebel Troopers')}]);const u=U(S,0);u.mcAdv=0;const t=S.players[1].units[0],B=S.units[t];B.tokens.bounty=bounty;for(const id of Object.keys(S.units))S.units[id].deployed=true;
 u.minis.forEach(m=>{m.x=30;m.y=30;m.ang=0});B.minis.forEach((m,i)=>{m.x=36;m.y=30+i*1.5;m.ang=0;if(i<B.minis.length-1)m.dead=true});S.round=1;S.cur={uid:u.uid,actions:2,done:[]};
 const po=At.poolOptions(D,S,u.uid,t,false);if(!po.ok)return null;const e=po.eligible[0];const ch=[{mini:e.mini,weapon:e.weapons[0]}];let n=0;const rnd=()=>(n++<20?0:0.95);
 const r=At.resolve(D,S,rnd,u.uid,t,ch,{noAsk:true,autoWound:true});return{u,B,r}};
add('MC: derrotar a una unidad con Bounty → +1 Advantage en la carta',()=>{const k=kill(1,true);return k&&k.B.defeated&&k.u.mcAdv===1});
add('MC: derrotar a una unidad SIN Bounty → no gana Advantage',()=>{const k=kill(0,true);return k&&k.B.defeated&&!k.u.mcAdv});
add('MC: sin la mejora no hay Advantage aunque haya Bounty',()=>{const k=kill(1,false);return k&&k.B.defeated&&!k.u.mcAdv});
let ok=0;for(const c of cases){let p=false,x='';try{p=!!c[1]()}catch(e){p=false;x=' EXC '+e.message}tick('Q');chk(c[0]+x,p)}
chk('cobertura '+JSON.stringify(cnt),cnt.Q===cases.length);
console.log('ORÁCULO 733 (Strike Team Leader, Mechanical Carnage): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,14).forEach(x=>console.log('  '+x));
