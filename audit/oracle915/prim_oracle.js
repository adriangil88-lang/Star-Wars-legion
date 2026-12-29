// ORÁCULO 915: Primitive (FAQ): si el ataque tiene Primitive y el defensor Armor X, tras Impact los críticos pasan a impactos (Armor X los anula); sin Primitive los críticos esquivan Armor. Sin Armor no cambia nada.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),AT=require(J+'attack.js'),Dice=require(J+'dice.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let QA=[],QD=[],ca=0,cd=0;const _rd=Dice.rollDie;Dice.rollDie=(r,k,c)=>{if(k==='atk'){if(ca<QA.length)return {color:c,face:QA[ca++]};ca++}else{if(cd<QD.length)return {color:c,face:QD[cd++]};cd++}return _rd(r,k,c)};Dice.rollPool=(r,k,cs)=>cs.map(c=>Dice.rollDie(r,k,c));
const nm=n=>typeof n==='string'&&n[0]==='#'?+n.slice(1):D.units.findIndex(u=>u.name===n&&!u.dup_of);
const FAC={EMPIRE:'Empire',REBEL:'Rebel',REPUBLIC:'Republic',SEPARATIST:'Separatist'};
const run=(defName,kwAdd,face,sup,atkName,upName)=>{const did=nm(defName);const S=E.newGame(D,[{faction:FAC[String(D.units[nm(atkName||'Stormtroopers')].faction).toUpperCase()],units:[{id:nm(atkName||'Stormtroopers'),upgrades:upName?[D.upgrades.findIndex(u=>u.name===upName)]:[]}],hand:[]},{faction:FAC[String(D.units[did].faction).toUpperCase()],units:[{id:did}],hand:[]}],3,{});
 for(const k in S.units)S.units[k].deployed=true;const X=S.players[0].units[0],Z=S.players[1].units[0];
 S.units[X].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=20;m.dead=false;m.ang=Math.PI/2});S.units[Z].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=20+(global.DY||6)+i*0;m.dead=false;if(global.DANG!==undefined)m.ang=global.DANG});
 S.units[X].tokens.aim=global.AIM||0;if(global.AKW)S.units[X].kwAdd=global.AKW.slice();S.units[Z].kwAdd=(kwAdd||[]).slice();S.units[Z].tokens.suppression=sup||0;S.phase='activation';S.sub='acting';S.turn=0;S.units[X].order={rank:'Corps',faceup:true};S.cur={uid:X,actions:2,done:[],suppressed:false,needRally:false};
 QA=Array(40).fill(face).map((f,i)=>global.NHIT&&i>=global.NHIT?'blank':f);if(global.QSEQ)QA=global.QSEQ.slice();QD=Array(40).fill(global.DF||'blank');ca=0;cd=0;
 const ch=global.CH?global.CH.map((w,i)=>({mini:i,weapon:w})):AT.autoChoices(D,S,X,Z,true);let r=E.apply(D,S,{t:'attack',p:0,uid:X,target:Z,choices:ch,longShot:!!global.LS});let g=0,asked=[];let evs=(r.events||[]).slice();
 while(r.state&&r.state.pend&&r.state.pend.length&&g++<20){const pd=r.state.pend[0];const k=pd.data&&pd.data.kind;if(process.env.DBG2)console.log('PEND',JSON.stringify(pd.opts),JSON.stringify(pd.data).slice(0,200));asked.push(k);let c=pd.opts&&pd.opts[0];ca=0;cd=0;r=E.apply(D,r.state,{t:'decide',p:pd.p,choice:c!==undefined?c:pd.opts&&pd.opts[0]});evs=evs.concat(r.events||[])}
 if(r.error)return {err:r.error,asked};const st=r.state;const u=st.units[Z];const w=u.minis.reduce((s,m)=>s+(m.wounds||0)+(m.dead?1:0),0);global.LASTEV=evs;const cv=evs.filter(e=>e.t==='cover').map(e=>e.cover);return {aw:st.units[X].minis.reduce((q,m)=>q+(m.wounds||0)+(m.dead?1:0),0),dsurge:null,nd:(r.events.find(e=>e.t==='roll')||{dice:[]}).dice.length,poison:u.tokens.poison||0,ion:u.tokens.ion||0,aimLeft:st.units[X].tokens.aim||0,w,asked,cv:cv.join(',')||'-',sup:u.tokens.suppression||0,imm:u.tokens.immobilize||0,dead:u.minis.filter(m=>m.dead).length}};
const go=(atk,ws,def,seq)=>{global.DY=4;global.AIM=0;global.LS=false;global.NHIT=null;global.QSEQ=seq.concat(Array(40).fill('blank'));global.CH=ws;global.AKW=null;global.DF='blank';const r=run('#'+def,[],'crit',0,'#'+atk);global.CH=null;if(r.err)return {err:r.err};const e=(global.LASTEV||[]).find(e=>e.t==='defense');return {d:e?e.dice.length:0}};
const ART=26,SLING=12,WICKET=56,TROOP=D.units.findIndex(u=>u.name==='Rebel Troopers'&&!u.dup_of),RT=D.units.findIndex(u=>u.name==='Chewbacca'&&!u.dup_of);
const AR=+D.units[ART].kw.find(k=>/^Armor \d/.test(k)).match(/\d+/)[0];
const NOAR=D.units.findIndex(u=>u.name==='Rebel Troopers'&&!u.dup_of);
const ws=[1,1,1,1,1,1];/* 6 miniaturas Ewok Slingers con Slings (Primitive) */
for(const seq of [['crit'],['crit','hit'],['crit','crit'],['hit','hit'],['crit','crit','crit','hit'],['hit','crit','crit','crit','crit','crit'],['crit','crit','crit','crit','crit','crit']]){
 const g=go(SLING,ws,ART,seq);if(g.err){chk('error '+g.err,false);continue}
 const n=seq.length,hits=n;/* Primitive: todos los críticos pasan a impacto; Armor 2 los anula hasta 2 */
 const exp=Math.max(0,hits-AR);
 chk('Primitive '+seq.join('+')+' vs Armor '+AR+': '+exp+' dados de defensa (motor '+g.d+')',g.d===exp);tick('prim')}
/* control: Wicket con Pierce 1 + Primitive: 1 sola mini */
for(const seq of [['crit'],['hit']]){const g=go(WICKET,[1],ART,seq);const exp=0;chk('Wicket (Sling Primitive) '+seq+' vs Armor: '+exp+' (motor '+g.d+')',g.d===exp);tick('wick')}
/* control sin Primitive: Chewbacca (rojos) con críticos contra Armor: los críticos no se anulan */
{const g=go(TROOP,[1,1,1],ART,['crit','crit','crit']);chk('control sin Primitive: 3 críticos vs Armor 2 -> 3 dados (motor '+g.d+')',g.d===3);tick('ctl')}
/* sin Armor, Primitive no altera el número de dados */
{const g=go(SLING,ws,TROOP,['crit','crit','hit']);chk('Primitive vs unidad sin Armor: 3 dados (motor '+g.d+')',g.d===3);tick('noarm')}
console.log('ORÁCULO 915 (Primitive) : '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,20).join('\n'):'SIN VIOLACIONES');
