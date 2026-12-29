// ORÁCULO 876 (FAQ Outmaneuver: la unidad puede gastar Dodge para cancelar resultados crit en Aplicar Esquiva y Cobertura)
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),AT=require(J+'attack.js'),Dice=require(J+'dice.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let QA=[],QD=[],ca=0,cd=0;const _rd=Dice.rollDie;Dice.rollDie=(r,k,c)=>{if(k==='atk'){if(ca<QA.length)return {color:c,face:QA[ca++]};ca++}else{if(cd<QD.length)return {color:c,face:QD[cd++]};cd++}return _rd(r,k,c)};Dice.rollPool=(r,k,cs)=>cs.map(c=>Dice.rollDie(r,k,c));
const nm=n=>D.units.findIndex(u=>u.name===n&&!u.dup_of);
const FAC={EMPIRE:'Empire',REBEL:'Rebel',REPUBLIC:'Republic',SEPARATIST:'Separatist'};
const run=(defName,kwAdd,face,sup,atkName)=>{const did=nm(defName);const S=E.newGame(D,[{faction:FAC[String(D.units[nm(atkName||'Stormtroopers')].faction).toUpperCase()],units:[{id:nm(atkName||'Stormtroopers')}],hand:[]},{faction:FAC[String(D.units[did].faction).toUpperCase()],units:[{id:did}],hand:[]}],3,{});
 for(const k in S.units)S.units[k].deployed=true;const X=S.players[0].units[0],Z=S.players[1].units[0];
 S.units[X].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=20;m.dead=false;m.ang=Math.PI/2});S.units[Z].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=20+(global.DY||6)+i*0;m.dead=false});
 S.units[X].tokens.aim=global.AIM||0;S.units[Z].kwAdd=(kwAdd||[]).slice();S.units[Z].tokens.suppression=sup||0;S.phase='activation';S.sub='acting';S.turn=0;S.units[X].order={rank:'Corps',faceup:true};S.cur={uid:X,actions:2,done:[],suppressed:false,needRally:false};
 QA=Array(40).fill(face).map((f,i)=>global.NHIT&&i>=global.NHIT?'blank':f);QD=Array(40).fill(global.DF||'blank');ca=0;cd=0;
 const ch=AT.autoChoices(D,S,X,Z,true);let r=E.apply(D,S,{t:'attack',p:0,uid:X,target:Z,choices:ch,longShot:!!global.LS});let g=0,asked=[];let evs=(r.events||[]).slice();
 while(r.state&&r.state.pend&&r.state.pend.length&&g++<20){const pd=r.state.pend[0];const k=pd.data&&pd.data.kind;asked.push(k);let c=pd.opts&&pd.opts[0];r=E.apply(D,r.state,{t:'decide',p:pd.p,choice:c!==undefined?c:pd.opts&&pd.opts[0]});evs=evs.concat(r.events||[])}
 if(r.error)return {err:r.error,asked};const st=r.state;const u=st.units[Z];const w=u.minis.reduce((s,m)=>s+(m.wounds||0)+(m.dead?1:0),0);const cv=evs.filter(e=>e.t==='cover').map(e=>e.cover);return {poison:u.tokens.poison||0,ion:u.tokens.ion||0,aimLeft:st.units[X].tokens.aim||0,w,asked,cv:cv.join(',')||'-',sup:u.tokens.suppression||0,imm:u.tokens.immobilize||0,dead:u.minis.filter(m=>m.dead).length}};
global.DF='blank';global.DY=8;global.AIM=0;global.LS=false;global.NHIT=2;
const PS='Savage Opress';
const t=run('Lando Calrissian',[],'hit',0,PS),dr=run('Imperial Probe Droid',[],'hit',0,PS),ve=run('A-A5 Speeder Truck',[],'hit',0,PS);
global.NHIT=3;const t3=run('Lando Calrissian',[],'hit',0,PS);
global.DF='block';global.NHIT=2;const bl=run('Lando Calrissian',[],'hit',0,PS);
chk('Poison 1: Trooper no Droid herido gana 1 ficha Poison ('+(t.err||t.w+'/'+t.poison)+')',!t.err&&t.w>0&&t.poison===1);tick('trooper');
chk('Poison 1: Droid Trooper NO gana Poison ('+(dr.err||dr.w+'/'+dr.poison)+')',!dr.err&&dr.w>0&&dr.poison===0);tick('droid');
chk('Poison 1: Vehículo NO gana Poison ('+(ve.err||ve.w+'/'+ve.poison)+')',!ve.err&&ve.poison===0);tick('vehicle');
chk('Poison 1 con más heridas sigue siendo 1 ficha (X, no por herida) ('+(t3.err||t3.poison)+')',!t3.err&&t3.poison===1);tick('X');
chk('Poison sin Heridas (todo bloqueado): sin ficha ('+(bl.err||bl.w+'/'+bl.poison)+')',!bl.err&&bl.w===0&&bl.poison===0);tick('nowound');
/* final de Activación: sufre 1 Herida por ficha y las retira */
const end=(p)=>{const id=nm('Lando Calrissian');const S=E.newGame(D,[{faction:'Rebel',units:[{id}],hand:[]},{faction:'Empire',units:[{id:nm('Stormtroopers')}],hand:[]}],3,{});for(const k in S.units)S.units[k].deployed=true;const uid=S.players[0].units[0];const u=S.units[uid];u.minis.forEach((m,i)=>{m.x=30;m.y=20;m.dead=false;m.ang=Math.PI/2});S.units[S.players[1].units[0]].minis.forEach((m,i)=>{m.x=30+i;m.y=60;m.dead=false});
 u.tokens.poison=p;S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid,actions:0,done:[],suppressed:false,needRally:false};u.order={rank:'Operative',faceup:true};
 const r=E.apply(D,S,{t:'endActivation',p:0,uid});if(r.error)return {err:r.error};const v=r.state.units[uid];return {w:v.minis.reduce((s,m)=>s+(m.wounds||0),0),poison:v.tokens.poison||0}};
const e0=end(0),e1=end(1),e2=end(2);
chk('fin de Activación sin Poison: 0 heridas ('+JSON.stringify(e0)+')',e0.w===0&&e0.poison===0);tick('end0');
chk('fin de Activación con 1 Poison: 1 herida y se retira ('+JSON.stringify(e1)+')',e1.w===1&&e1.poison===0);tick('end1');
chk('fin de Activación con 2 Poison: 2 heridas y se retiran ('+JSON.stringify(e2)+')',e2.w===2&&e2.poison===0);tick('end2');
console.log('ORÁCULO 884 (Poison X) : '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.join('\n'):'SIN VIOLACIONES');
