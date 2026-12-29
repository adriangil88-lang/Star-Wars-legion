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
 if(r.error)return {err:r.error,asked};const st=r.state;const u=st.units[Z];const w=u.minis.reduce((s,m)=>s+(m.wounds||0)+(m.dead?1:0),0);const cv=evs.filter(e=>e.t==='cover').map(e=>e.cover);return {ion:u.tokens.ion||0,aimLeft:st.units[X].tokens.aim||0,w,asked,cv:cv.join(',')||'-',sup:u.tokens.suppression||0,imm:u.tokens.immobilize||0,dead:u.minis.filter(m=>m.dead).length}};
global.DF='blank';global.DY=8;global.AIM=0;global.LS=false;
const PT='Persuader-Class Tank Droid';
global.NHIT=2;const d=run('Imperial Probe Droid',[],'hit',0,PT);global.NHIT=2;const w=run('Lando Calrissian',[],'hit',0,PT),sp=run('A-A5 Speeder Truck',[],'hit',0,PT);
chk('sanidad: el ataque Ion hiere al droide ('+(d.err||d.w)+')',!d.err&&d.w>0);tick('sane');
chk('Ion 1: Droid Trooper herido (Imperial Probe Droid) gana 1 ficha Ion ('+(d.ion)+')',d.ion===1);tick('droid');
chk('Ion 1: Trooper no Droid herido NO gana Ion ('+(w.err||w.ion)+')',!w.err&&w.w>0&&w.ion===0);tick('trooper');
global.DF='block';const bl=run('Imperial Probe Droid',[],'hit',0,PT);
chk('Ion sin Heridas (todo bloqueado): sin fichas ('+(bl.err||bl.w+'/'+bl.ion)+')',!bl.err&&bl.w===0&&bl.ion===0);tick('nowound');
/* inicio de Activación con fichas Ion: 1 dado blanco de defensa por ficha (1 block, 1 surge, 4 blank); cualquier blank → 1 acción menos (máximo 1) */
const act=(ion,seed,name)=>{global.LASTR=null;const id=nm(name);const S=E.newGame(D,[{faction:FAC[String(D.units[id].faction).toUpperCase()],units:[{id}],hand:[]},{faction:'Rebel',units:[{id:nm('Rebel Troopers')}],hand:[]}],seed,{});
 for(const k in S.units)S.units[k].deployed=true;const uid=S.players[0].units[0];const u=S.units[uid];u.minis.forEach((m,i)=>{m.x=30+i;m.y=20;m.dead=false});S.units[S.players[1].units[0]].minis.forEach((m,i)=>{m.x=30+i;m.y=60;m.dead=false});
 u.tokens.ion=ion;S.phase='activation';S.sub='choose';S.turn=0;S.passed=[false,false];S.lastPass=[false,false];S.priority=0;S.round=2;S.format='standard';S.adv=[null,null];u.order={rank:'Operative',faceup:true};
 const r=E.apply(D,S,{t:'activate',p:0,uid});if(r.error)return {err:r.error};global.LASTR=r;return {actions:r.state.cur.actions,cur:JSON.stringify(r.state.cur),pend:JSON.stringify(r.state.pend||[]).slice(0,150)}};
const cnt0={},cnt1={},cnt3={};for(let sd=1;sd<=120;sd++){const x0=act(0,sd,'Stormtroopers').actions,x1=act(1,sd,'Stormtroopers').actions,x3=act(3,sd,'Stormtroopers').actions;cnt0[x0]=(cnt0[x0]||0)+1;cnt1[x1]=(cnt1[x1]||0)+1;cnt3[x3]=(cnt3[x3]||0)+1}
chk('sin Ion: siempre 2 acciones ('+JSON.stringify(cnt0)+')',cnt0[2]===120);tick('act0');
chk('1 Ion: 1 o 2 acciones, nunca otra cosa; ocurren ambas ('+JSON.stringify(cnt1)+')',(cnt1[1]||0)+(cnt1[2]||0)===120&&cnt1[1]>0&&cnt1[2]>0);tick('act1');
chk('3 Ion: nunca menos de 1 acción (solo 1 menos) ('+JSON.stringify(cnt3)+')',(cnt3[1]||0)+(cnt3[2]||0)===120&&cnt3[1]>cnt1[1]);tick('act3');
console.log('ORÁCULO 883 (Ion X) : '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.join('\n'):'SIN VIOLACIONES');
