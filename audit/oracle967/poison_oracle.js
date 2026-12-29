// ORÁCULO 967: Poison X (reglamento: «A non-Droid Trooper Trooper unit that suffers 1 or more Wounds caused by an Attack Pool that has the Poison X keyword gains X Poison tokens. When a unit with 1 or more Poison tokens ends its Activation, it suffers 1 Wound for each Poison token it has, then removes all of its Poison tokens.» + «Droid Troopers cannot gain or resolve Poison tokens»). Savage Opress #185 (Dark Fury, Poison 1) contra Stormtroopers #103, IG-11 #10, Droidekas #181, AT-RT #26 (Vehículo).
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),A=require(J+'attack.js'),Dice=require(J+'dice.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let AF='crit';Dice.rollPool=(r,k,cs)=>cs.map(c=>({color:c,face:k==='atk'?AF:'blank'}));Dice.rollDie=(r,k,c)=>({color:c,face:k==='atk'?AF:'blank'});
const SAV=185;const FAC={103:'Empire',10:'Rebel',181:'Separatist',26:'Rebel'};
const go=(tid,o)=>{o=o||{};const NOSH=1;const S=E.newGame(D,[{faction:'Separatist',units:[{id:SAV}],hand:[]},{faction:FAC[tid],units:[{id:tid}],hand:[]}],3,{});for(const k in S.units)S.units[k].deployed=true;
 const X=S.players[0].units[0],Z=S.players[1].units[0];S.units[X].minis.forEach((m,i)=>{m.x=30;m.y=10;m.ang=Math.PI/2;m.dead=false});S.units[Z].minis.forEach((m,i)=>{m.x=30+i*(tid===181?5:1.2);m.y=10+(o.dy||8);m.ang=-Math.PI/2;m.dead=false});
 if(tid===181)S.units[Z].sh=0; S.phase='activation';S.sub='acting';S.turn=0;S.units[X].order={rank:'Corps',faceup:true};S.cur={uid:X,actions:2,done:[],suppressed:false,needRally:false};
 const po=A.poolOptions(D,S,X,Z,false);if(!po.ok)return {err:'no atacable '+JSON.stringify(po).slice(0,150)};
 const wi=A.weaponsOf(D,S.units[X]).findIndex(w=>(w.kw||[]).some(k=>/Poison/.test(k)));const ch=po.eligible.filter(e=>e.weapons.includes(wi)).map(e=>({mini:e.mini,weapon:wi}));if(!ch.length)return {err:'arma sin elegir'};
 let r=E.apply(D,S,{t:'attack',p:0,uid:X,target:Z,choices:ch});if(r.error)return {err:r.error};let g=0;while(r.state&&r.state.pend&&r.state.pend.length&&g++<30){r=E.apply(D,r.state,{t:'decide',p:r.state.pend[0].p,choice:r.state.pend[0].opts[0]});if(r.error)return {err:r.error}}
 const st=r.state,u=st.units[Z];const w=u.minis.reduce((s,m)=>s+(m.dead?(D.units[tid].w||1):(m.wounds||0)),0);return {err:null,w,poison:u.tokens.poison||0,defeated:!!u.defeated,S:st,Z}};
const endAct=(tid,pois)=>{const S=E.newGame(D,[{faction:FAC[tid],units:[{id:tid}],hand:[]},{faction:'Empire',units:[{id:103}],hand:[]}],3,{});for(const k in S.units)S.units[k].deployed=true;
 const X=S.players[0].units[0],Z=S.players[1].units[0];S.units[X].minis.forEach((m,i)=>{m.x=30+i*(tid===181?5:1.2);m.y=10;m.ang=Math.PI/2;m.dead=false});S.units[Z].minis.forEach((m,i)=>{m.x=60+i*1.2;m.y=70;m.ang=-Math.PI/2;m.dead=false});
 S.units[X].tokens.poison=pois;S.phase='activation';S.sub='acting';S.turn=0;S.units[X].order={rank:'Corps',faceup:true};S.cur={uid:X,actions:0,done:[],suppressed:false,needRally:false};
 let r=E.apply(D,S,{t:'endActivation',p:0,uid:X});if(r.error)return {err:r.error};let g=0;while(r.state&&r.state.pend&&r.state.pend.length&&g++<20){r=E.apply(D,r.state,{t:'decide',p:r.state.pend[0].p,choice:r.state.pend[0].opts[0]})}
 const u=r.state.units[X];return {err:null,w:u.minis.reduce((s,m)=>s+(m.dead?(D.units[tid].w||1):(m.wounds||0)),0),poison:u.tokens.poison||0}};
let a=go(103);chk('Trooper no Droid herido por Poison 1: gana 1 ficha de Poison (err '+a.err+', heridas '+a.w+', poison '+a.poison+')',!a.err&&a.w>0&&a.poison===1);tick('trooper');
a=go(10);chk('Droid Trooper herido por Poison 1: NO gana Poison (heridas '+a.w+', poison '+a.poison+')',!a.err&&a.w>0&&a.poison===0);tick('droid');
a=go(181,{dy:8});chk('Heavy Droid Trooper herido: NO gana Poison (err '+a.err+', heridas '+a.w+', poison '+a.poison+')',!a.err&&a.w>0&&a.poison===0);tick('hdroid');
a=go(26);chk('Vehículo herido (no es Trooper): NO gana Poison (err '+a.err+', heridas '+a.w+', poison '+a.poison+')',!a.err&&a.w>0&&a.poison===0);tick('vehicle');
AF='blank';a=go(103);chk('Sin Heridas: no gana Poison (heridas '+a.w+', poison '+a.poison+')',!a.err&&a.w===0&&a.poison===0);tick('nowound');
/* fin de Activación: sufre 1 Herida por ficha y las retira */
let e=endAct(103,2);chk('Trooper con 2 Poison al terminar su Activación: sufre 2 Heridas y se quedan 0 fichas (heridas '+e.w+', poison '+e.poison+', err '+e.err+')',!e.err&&e.w===2&&e.poison===0);tick('end_trooper');
e=endAct(103,0);chk('Sin Poison: no sufre Heridas (heridas '+e.w+')',!e.err&&e.w===0);tick('end_none');
e=endAct(10,2);chk('Droid Trooper no puede RESOLVER Poison: sin Heridas al terminar la Activación aunque tenga fichas (heridas '+e.w+', poison '+e.poison+', err '+e.err+')',!e.err&&e.w===0);tick('end_droid');
console.log('ORÁCULO 967 (Poison X) : '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,20).join('\n'):'SIN VIOLACIONES');
