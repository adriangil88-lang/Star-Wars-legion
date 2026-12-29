// ORÁCULO 909: unidades sin Coraje (null o «-») nunca están Suppressed a efectos de Cobertura, por muchas fichas de Supresión que tengan; con Cover 1 siguen con Cobertura ligera (sin +1 por Supresión)
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),AT=require(J+'attack.js'),Dice=require(J+'dice.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let QA=[],QD=[],ca=0,cd=0;const _rd=Dice.rollDie;Dice.rollDie=(r,k,c)=>{if(k==='atk'){if(ca<QA.length)return {color:c,face:QA[ca++]};ca++}else{if(cd<QD.length)return {color:c,face:QD[cd++]};cd++}return _rd(r,k,c)};Dice.rollPool=(r,k,cs)=>cs.map(c=>Dice.rollDie(r,k,c));
const nm=n=>typeof n==='string'&&n[0]==='#'?+n.slice(1):D.units.findIndex(u=>u.name===n&&!u.dup_of);
const FAC={EMPIRE:'Empire',REBEL:'Rebel',REPUBLIC:'Republic',SEPARATIST:'Separatist'};
const run=(defName,kwAdd,face,sup,atkName,upName)=>{const did=nm(defName);const S=E.newGame(D,[{faction:FAC[String(D.units[nm(atkName||'Stormtroopers')].faction).toUpperCase()],units:[{id:nm(atkName||'Stormtroopers'),upgrades:upName?[D.upgrades.findIndex(u=>u.name===upName)]:[]}],hand:[]},{faction:FAC[String(D.units[did].faction).toUpperCase()],units:[{id:did}],hand:[]}],3,{});
 for(const k in S.units)S.units[k].deployed=true;const X=S.players[0].units[0],Z=S.players[1].units[0];
 S.units[X].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=20;m.dead=false;m.ang=Math.PI/2});S.units[Z].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=20+(global.DY||6)+i*0;m.dead=false});
 S.units[X].tokens.aim=global.AIM||0;if(global.AKW)S.units[X].kwAdd=global.AKW.slice();S.units[Z].kwAdd=(kwAdd||[]).slice();S.units[Z].tokens.suppression=sup||0;S.phase='activation';S.sub='acting';S.turn=0;S.units[X].order={rank:'Corps',faceup:true};S.cur={uid:X,actions:2,done:[],suppressed:false,needRally:false};
 QA=Array(40).fill(face).map((f,i)=>global.NHIT&&i>=global.NHIT?'blank':f);if(global.QSEQ)QA=global.QSEQ.slice();QD=Array(40).fill(global.DF||'blank');ca=0;cd=0;
 const ch=global.CH?global.CH.map(w=>({mini:0,weapon:w})):AT.autoChoices(D,S,X,Z,true);let r=E.apply(D,S,{t:'attack',p:0,uid:X,target:Z,choices:ch,longShot:!!global.LS});let g=0,asked=[];let evs=(r.events||[]).slice();
 while(r.state&&r.state.pend&&r.state.pend.length&&g++<20){const pd=r.state.pend[0];const k=pd.data&&pd.data.kind;if(process.env.DBG2)console.log('PEND',JSON.stringify(pd.opts),JSON.stringify(pd.data).slice(0,200));asked.push(k);let c=pd.opts&&pd.opts[0];ca=0;cd=0;r=E.apply(D,r.state,{t:'decide',p:pd.p,choice:c!==undefined?c:pd.opts&&pd.opts[0]});evs=evs.concat(r.events||[])}
 if(r.error)return {err:r.error,asked};const st=r.state;const u=st.units[Z];const w=u.minis.reduce((s,m)=>s+(m.wounds||0)+(m.dead?1:0),0);global.LASTEV=evs;const cv=evs.filter(e=>e.t==='cover').map(e=>e.cover);return {aw:st.units[X].minis.reduce((q,m)=>q+(m.wounds||0)+(m.dead?1:0),0),dsurge:null,nd:(r.events.find(e=>e.t==='roll')||{dice:[]}).dice.length,poison:u.tokens.poison||0,ion:u.tokens.ion||0,aimLeft:st.units[X].tokens.aim||0,w,asked,cv:cv.join(',')||'-',sup:u.tokens.suppression||0,imm:u.tokens.immobilize||0,dead:u.minis.filter(m=>m.dead).length}};
const go=(def,kw,sup,df)=>{global.DY=5;global.AIM=0;global.LS=false;global.NHIT=3;global.QSEQ=null;global.CH=null;global.AKW=null;global.DF=df||'surge';const r=run('#'+def,kw,'hit',sup,'Stormtroopers');if(r.err)return {err:r.err};return {cv:r.cv}};
const norm=c=>(c===''||c==='-'||c==='none'||c===undefined)?'none':c;
const BAD=/Low Profile|Unconcerned|Cover|Danger|Inconsp/;
const L=D.units.map((u,i)=>[u,i]).filter(([u])=>!u.dup_of&&(u.courage===null||u.courage==='-'||u.courage==='')&&/Trooper$/.test(String(u.type).trim())&&!(u.kw||[]).some(k=>BAD.test(k))&&['REBEL','EMPIRE','REPUBLIC','SEPARATIST'].includes(u.faction));
chk('hay unidades sin Coraje que probar ('+L.length+')',L.length>=2);tick('n');
for(const [u,i] of L.slice(0,25)){const a=go(i,[],6),b=go(i,['Cover 1'],6),c=go(i,[],0);if(a.err){chk(u.name+': error '+a.err,false);continue}
 chk(u.name+' [#'+i+'] sin Coraje con 6 Supresión y sin Cover: Cobertura «none» (motor '+norm(a.cv)+')',norm(a.cv)==='none');tick('none');
 chk(u.name+' con 6 Supresión y Cover 1: sólo «light», sin +1 por Supresión (motor '+norm(b.cv)+')',norm(b.cv)==='light');tick('light');
 chk(u.name+' con 0 Supresión y sin Cover: «none» (motor '+norm(c.cv)+')',norm(c.cv)==='none');tick('zero')}
console.log('ORÁCULO 909 (unidades sin Coraje) : '+nchk+' comprobaciones '+JSON.stringify(cnt)+' unidades '+L.length);console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,20).join('\n'):'SIN VIOLACIONES');
