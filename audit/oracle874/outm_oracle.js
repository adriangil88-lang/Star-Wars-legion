// ORÁCULO 874 (FAQ Outmaneuver: la unidad puede gastar Dodge para cancelar resultados crit en Aplicar Esquiva y Cobertura)
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),AT=require(J+'attack.js'),Dice=require(J+'dice.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let QA=[],QD=[],ca=0,cd=0;const _rd=Dice.rollDie;Dice.rollDie=(r,k,c)=>{if(k==='atk'){if(ca<QA.length)return {color:c,face:QA[ca++]};ca++}else{if(cd<QD.length)return {color:c,face:QD[cd++]};cd++}return _rd(r,k,c)};Dice.rollPool=(r,k,cs)=>cs.map(c=>Dice.rollDie(r,k,c));
const nm=n=>D.units.findIndex(u=>u.name===n&&!u.dup_of);
const FAC={EMPIRE:'Empire',REBEL:'Rebel',REPUBLIC:'Republic',SEPARATIST:'Separatist'};
const run=(defName,dodge,face,ans)=>{const did=nm(defName);const S=E.newGame(D,[{faction:'Empire',units:[{id:nm('Stormtroopers')}],hand:[]},{faction:FAC[String(D.units[did].faction).toUpperCase()],units:[{id:did}],hand:[]}],3,{});
 for(const k in S.units)S.units[k].deployed=true;const X=S.players[0].units[0],Z=S.players[1].units[0];
 S.units[X].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=20;m.dead=false;m.ang=Math.PI/2});S.units[Z].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=26;m.dead=false});
 S.units[Z].tokens.dodge=dodge;S.phase='activation';S.sub='acting';S.turn=0;S.units[X].order={rank:'Corps',faceup:true};S.cur={uid:X,actions:2,done:[],suppressed:false,needRally:false};
 QA=Array(40).fill(face);QD=Array(40).fill('blank');ca=0;cd=0;
 const ch=AT.autoChoices(D,S,X,Z,true);let r=E.apply(D,S,{t:'attack',p:0,uid:X,target:Z,choices:ch});let g=0,asked=[];
 while(r.state&&r.state.pend&&r.state.pend.length&&g++<20){const pd=r.state.pend[0];const k=pd.data&&pd.data.kind;asked.push(k);let c=pd.opts&&pd.opts[0];if(/dodge/i.test(k||'')||(pd.data&&pd.data.opts))c=ans;r=E.apply(D,r.state,{t:'decide',p:pd.p,choice:c!==undefined?c:pd.opts&&pd.opts[0]})}
 if(r.error)return {err:r.error,asked};const st=r.state;const u=st.units[Z];const w=u.minis.reduce((s,m)=>s+(m.wounds||0)+(m.dead?1:0),0);return {w,dodge:u.tokens.dodge,asked}};
const PY='Pyke Syndicate Foot Soldiers',CT='Rebel Troopers';
const a0=run(PY,0,'crit','0'),a2=run(PY,2,'crit','2'),a1=run(PY,1,'crit','1');
chk('Outmaneuver: 2 Dodge cancelan crits (heridas '+a2.w+' < '+a0.w+')',a2.w<a0.w);tick('crit2');
chk('Outmaneuver: cada Dodge cancela un crit más (1 Dodge: '+a1.w+', entre '+a2.w+' y '+a0.w+')',a1.w<a0.w&&a1.w>a2.w);tick('crit1');
chk('Outmaneuver: se pregunta por el Dodge con crits',a2.asked.includes('dodge'));tick('ask');
chk('Outmaneuver: gasta los 2 tokens Dodge ('+a2.dodge+')',a2.dodge===0);tick('spent');
const c0=run(CT,0,'crit','0'),c2=run(CT,2,'crit','2');
chk('control sin Outmaneuver: Dodge no cancela crits ('+c2.w+' = '+c0.w+')',c2.w===c0.w);tick('ctl');
const h0=run(CT,0,'hit','0'),h2=run(CT,2,'hit','2');
chk('control: Dodge sí cancela hits ('+h2.w+' < '+h0.w+')',h2.w<h0.w);tick('hit');
const oh0=run(PY,0,'hit','0'),oh2=run(PY,2,'hit','2');
chk('Outmaneuver: Dodge sigue cancelando hits ('+oh2.w+' < '+oh0.w+')',oh2.w<oh0.w);tick('ohit');
console.log('ORÁCULO 874 (Outmaneuver) : '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.join('\n'):'SIN VIOLACIONES');
