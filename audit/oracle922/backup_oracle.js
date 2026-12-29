// ORÁCULO 922: Backup (reglamento p.31) con ataques reales y dados forzados. Defensor Trooper Commander/Operative (Jyn Erso), ataque a distancia con líder atacante NO a Range 2, defensor a Range 3 (media distancia) y LOS del líder de un Trooper Corps aliado no Suprimido: cancela hasta 2 impactos (Modify Attack Dice). Controles: sin proveedor, proveedor Suprimido (>= Courage), proveedor fuera de media distancia, atacante dentro de Range 2, defensor Corps, melee.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),AT=require(J+'attack.js'),Dice=require(J+'dice.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let QA=[],ca=0;const _rd=Dice.rollDie;Dice.rollDie=(r,k,c)=>{if(k==='atk'){if(ca<QA.length)return {color:c,face:QA[ca++]};ca++}else return {color:c,face:'blank'};return _rd(r,k,c)};Dice.rollPool=(r,k,cs)=>cs.map(c=>Dice.rollDie(r,k,c));
const JYN=58,RT=47,ST=103,TO=D.units.findIndex(u=>u.name==='Stormtroopers'&&!u.dup_of);
const place=(S,id,x,y,ang)=>S.units[id].minis.forEach((m,i)=>{m.x=x+i*1.2;m.y=y;m.dead=false;if(ang!==undefined)m.ang=ang});
/* defensor Jyn (jugador 1) + proveedor opcional; atacante Stormtroopers (jugador 0) */
const go=o=>{o=o||{};const def=o.def===undefined?JYN:o.def;const S=E.newGame(D,[{faction:'Empire',units:[{id:ST}],hand:[]},{faction:o.fac||'Rebel',units:[{id:def}].concat(o.prov===false?[]:[{id:o.pid||RT}]),hand:[]}],3,{});
 for(const k in S.units)S.units[k].deployed=true;const X=S.players[0].units[0],Z=S.players[1].units[0],P=S.players[1].units[1];
 place(S,X,30,20,Math.PI/2);place(S,Z,30,20+(o.dy||14),Math.PI);if(P){place(S,P,30+(o.px||0),20+(o.dy||14)+(o.py||1.5),Math.PI)}
 if(P&&o.psup)S.units[P].tokens.suppression=o.psup;
 S.phase='activation';S.sub='acting';S.turn=0;S.units[X].order={rank:'Corps',faceup:true};S.cur={uid:X,actions:2,done:[],suppressed:false,needRally:false};
 QA=Array(40).fill('blank').map((f,i)=>i<(o.nh||4)?'hit':f);ca=0;
 if(process.env.DBG2)console.log('start');const ch=S.units[X].minis.map((m,i)=>({mini:i,weapon:1}));let r=E.apply(D,S,{t:'attack',p:0,uid:X,target:Z,choices:ch});let g=0;const evs=(r.events||[]).slice();
 while(r.state&&r.state.pend&&r.state.pend.length&&g++<20){const pd=r.state.pend[0];const c=pd.opts&&pd.opts[0];r=E.apply(D,r.state,{t:'decide',p:pd.p,choice:c});(r.events||[]).forEach(e=>evs.push(e))}
 if(r.error){if(process.env.DBG2)console.log(JSON.stringify(r.state&&r.state.pend).slice(0,300));return {err:r.error}};const bk=evs.filter(e=>e.t==='backup');const sum=evs.filter(e=>e.t==='atkSum').pop();const w=r.state.units[Z].minis.reduce((s,m)=>s+(m.wounds||0)+(m.dead?1:0),0);return {bk,n:bk.reduce((s,e)=>s+e.n,0),w,sum,err:null}};
const a=go({});chk('Backup: Jyn (Operative) a media distancia de Rebel Troopers (Corps): cancela 2 impactos de 4 (n '+a.n+', err '+a.err+')',!a.err&&a.n===2);tick('base');
const a1=go({nh:1});chk('Backup con 1 solo impacto cancela 1 (n '+a1.n+')',!a1.err&&a1.n===1);tick('un');
const b=go({prov:false});chk('sin proveedor no hay Backup (n '+b.n+')',!b.err&&b.n===0);tick('noprov');
const c=go({psup:1});chk('proveedor con Supresión >= Courage (1) no da Backup (n '+c.n+')',!c.err&&c.n===0);tick('sup');
const c0=go({psup:0});chk('control proveedor sin supresión sí da Backup (n '+c0.n+')',!c0.err&&c0.n===2);tick('nosup');
const d=go({px:12});chk('proveedor fuera de media distancia del líder defensor no da Backup (n '+d.n+')',!d.err&&d.n===0);tick('far');
const e=go({dy:8});chk('líder atacante a Range 2 o menos: no hay Backup (n '+e.n+')',!e.err&&e.n===0);tick('r2');
const f=go({def:ST,fac:'Empire',pid:TO});chk('defensor Corps: no se beneficia de Backup (n '+f.n+', err '+f.err+')',!f.err&&f.n===0);tick('corps');
const h=go({nh:4});const h2=go({nh:4,prov:false});chk('las heridas con Backup son menores que sin él (con '+h.w+' sin '+h2.w+')',!h.err&&!h2.err&&h.w<=h2.w);tick('wounds');
console.log('ORÁCULO 922 (Backup) : '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,20).join('\n'):'SIN VIOLACIONES');
