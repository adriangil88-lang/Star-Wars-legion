// ORÁCULO 968: Ion X (reglamento: «When a Vehicle or Droid Trooper unit suffers 1 or more Wounds from an attack that has the Ion X keyword in the Attack Pool, after the attack is resolved, it gains X Ion tokens»). Persuader-Class Tank Droid #172 (Ion Cannons, Ion 1) contra Stormtroopers #103, X-34 #25 (Vehículo), IG-11 #10 (Droid Trooper), Droidekas #181 (Heavy Droid, escudos a 0).
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),A=require(J+'attack.js'),Dice=require(J+'dice.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let AF='crit';Dice.rollPool=(r,k,cs)=>cs.map(c=>({color:c,face:k==='atk'?AF:'blank'}));Dice.rollDie=(r,k,c)=>({color:c,face:k==='atk'?AF:'blank'});
const PER=172;const FAC={103:'Empire',25:'Rebel',10:'Rebel',181:'Separatist'};
const go=(tid,o)=>{o=o||{};const S=E.newGame(D,[{faction:'Separatist',units:[{id:PER}],hand:[]},{faction:FAC[tid],units:[{id:tid}],hand:[]}],3,{});for(const k in S.units)S.units[k].deployed=true;
 const X=S.players[0].units[0],Z=S.players[1].units[0];S.units[X].minis.forEach(m=>{m.x=30;m.y=10;m.ang=Math.PI/2;m.dead=false});S.units[Z].minis.forEach((m,i)=>{m.x=30+i*(tid===181?5:1.2);m.y=10+(o.dy||14);m.ang=-Math.PI/2;m.dead=false});if(tid===181)S.units[Z].sh=0;
 S.phase='activation';S.sub='acting';S.turn=0;S.units[X].order={rank:'Corps',faceup:true};S.cur={uid:X,actions:2,done:[],suppressed:false,needRally:false};
 const po=A.poolOptions(D,S,X,Z,false);if(!po.ok)return {err:'no atacable '+JSON.stringify(po).slice(0,120)};
 const wi=A.weaponsOf(D,S.units[X]).findIndex(w=>(w.kw||[]).some(k=>/^Ion/.test(k)));const ch=po.eligible.filter(e=>e.weapons.includes(wi)).map(e=>({mini:e.mini,weapon:wi}));if(!ch.length)return {err:'arma Ion no elegible'};
 let r=E.apply(D,S,{t:'attack',p:0,uid:X,target:Z,choices:ch});if(r.error)return {err:r.error};let g=0;while(r.state&&r.state.pend&&r.state.pend.length&&g++<30){r=E.apply(D,r.state,{t:'decide',p:r.state.pend[0].p,choice:r.state.pend[0].opts[0]});if(r.error)return {err:r.error}}
 const u=r.state.units[Z];return {err:null,w:u.minis.reduce((s,m)=>s+(m.dead?(D.units[tid].w||1):(m.wounds||0)),0),ion:u.tokens.ion||0,def:!!u.defeated}};
let a=go(25);chk('Vehículo herido por un ataque Ion 1: gana 1 Ion (err '+a.err+', heridas '+a.w+', ion '+a.ion+')',!a.err&&a.w>0&&!a.def&&a.ion===1);tick('vehicle');
a=go(10);chk('Droid Trooper herido por Ion 1: gana 1 Ion (err '+a.err+', heridas '+a.w+', ion '+a.ion+', derrotado '+a.def+')',!a.err&&a.w>0&&(a.def||a.ion===1));tick('droid');
a=go(181);chk('Heavy Droid Trooper herido por Ion 1: gana 1 Ion (err '+a.err+', heridas '+a.w+', ion '+a.ion+')',!a.err&&a.w>0&&a.ion===1);tick('hdroid');
a=go(103);chk('Trooper no Droid herido por Ion: NO gana Ion (err '+a.err+', heridas '+a.w+', ion '+a.ion+')',!a.err&&a.w>0&&a.ion===0);tick('trooper');
AF='blank';a=go(25);chk('Vehículo sin Heridas: no gana Ion (heridas '+a.w+', ion '+a.ion+')',!a.err&&a.w===0&&a.ion===0);tick('nowound');
console.log('ORÁCULO 968 (Ion X) : '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,20).join('\n'):'SIN VIOLACIONES');
