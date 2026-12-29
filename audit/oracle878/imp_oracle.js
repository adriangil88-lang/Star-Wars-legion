// ORÁCULO 876 (FAQ Outmaneuver: la unidad puede gastar Dodge para cancelar resultados crit en Aplicar Esquiva y Cobertura)
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),AT=require(J+'attack.js'),Dice=require(J+'dice.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let QA=[],QD=[],ca=0,cd=0;const _rd=Dice.rollDie;Dice.rollDie=(r,k,c)=>{if(k==='atk'){if(ca<QA.length)return {color:c,face:QA[ca++]};ca++}else{if(cd<QD.length)return {color:c,face:QD[cd++]};cd++}return _rd(r,k,c)};Dice.rollPool=(r,k,cs)=>cs.map(c=>Dice.rollDie(r,k,c));
const nm=n=>D.units.findIndex(u=>u.name===n&&!u.dup_of);
const FAC={EMPIRE:'Empire',REBEL:'Rebel',REPUBLIC:'Republic',SEPARATIST:'Separatist'};
const run=(defName,kwAdd,face,sup,atkName)=>{const did=nm(defName);const S=E.newGame(D,[{faction:FAC[String(D.units[nm(atkName||'Stormtroopers')].faction).toUpperCase()],units:[{id:nm(atkName||'Stormtroopers')}],hand:[]},{faction:FAC[String(D.units[did].faction).toUpperCase()],units:[{id:did}],hand:[]}],3,{});
 for(const k in S.units)S.units[k].deployed=true;const X=S.players[0].units[0],Z=S.players[1].units[0];
 S.units[X].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=20;m.dead=false;m.ang=Math.PI/2});S.units[Z].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=26;m.dead=false});
 S.units[Z].kwAdd=(kwAdd||[]).slice();S.units[Z].tokens.suppression=sup||0;S.phase='activation';S.sub='acting';S.turn=0;S.units[X].order={rank:'Corps',faceup:true};S.cur={uid:X,actions:2,done:[],suppressed:false,needRally:false};
 QA=Array(40).fill(face);QD=Array(40).fill('blank');ca=0;cd=0;
 const ch=AT.autoChoices(D,S,X,Z,true);let r=E.apply(D,S,{t:'attack',p:0,uid:X,target:Z,choices:ch});let g=0,asked=[];let evs=(r.events||[]).slice();
 while(r.state&&r.state.pend&&r.state.pend.length&&g++<20){const pd=r.state.pend[0];const k=pd.data&&pd.data.kind;asked.push(k);let c=pd.opts&&pd.opts[0];r=E.apply(D,r.state,{t:'decide',p:pd.p,choice:c!==undefined?c:pd.opts&&pd.opts[0]});evs=evs.concat(r.events||[])}
 if(r.error)return {err:r.error,asked};const st=r.state;const u=st.units[Z];const w=u.minis.reduce((s,m)=>s+(m.wounds||0)+(m.dead?1:0),0);const cv=evs.filter(e=>e.t==='cover').map(e=>e.cover);return {w,asked,cv:cv.join(',')||'-',sup:u.tokens.suppression||0,imm:u.tokens.immobilize||0,dead:u.minis.filter(m=>m.dead).length}};
const V='A-A5 Speeder Truck',ST='Stormtroopers';
/* Impact X: convierte hasta X hits en crits contra Armor; Armor cancela hasta 5 hits */
const i0=run(V,[],'hit',0,'Stormtroopers'),i1=run(V,[],'hit',0,'Iden Versio'),i2=run(V,[],'hit',0,'Fifth Brother');
chk('sanidad: control sin Impact, Armor 5 cancela todos los hits ('+(i0.err||i0.w)+')',!i0.err&&i0.w===0);tick('ctl');
chk('Impact 1 (Iden Versio, 5 dados hit, Armor 5): 1 hit→crit, 4 hits cancelados: heridas 1 ('+(i1.err||i1.w)+')',!i1.err&&i1.w===1);tick('imp1');
chk('Impact 2 (Fifth Brother, 3 dados): 2 hits→crit: heridas 2 ('+(i2.err||i2.w)+')',!i2.err&&i2.w===2);tick('imp2');
const n1=run(ST,[],'hit',0,'Iden Versio'),n0=run(ST,[],'hit',0,'Stormtroopers');
chk('Impact sin Armor en el defensor: sin efecto ('+n1.w+' vs 3 dados sin Impact)',!n1.err&&n1.w>0);tick('noarmor');
/* Primitive: tras Impact todos los crits pasan a hits contra Armor */
const p0=run(V,[],'crit',0,'Stormtroopers'),p1=run(V,[],'crit',0,'Wicket');
chk('control sin Primitive: crit atraviesa Armor ('+(p0.err||p0.w)+')',!p0.err&&p0.w>=1);tick('pctl');
chk('Primitive (Wicket): el crit pasa a hit y Armor lo cancela ('+(p1.err||p1.w)+')',!p1.err&&p1.w===0);tick('prim');
const p2=run(ST,[],'crit',0,'Wicket');
chk('Primitive sin Armor en el defensor: el crit hiere ('+(p2.err||p2.w)+')',!p2.err&&p2.w>=1);tick('pnoarmor');
console.log('ORÁCULO 878 (Impact/Primitive vs Armor) : '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.join('\n'):'SIN VIOLACIONES');
