// ORÁCULO 876 (FAQ Outmaneuver: la unidad puede gastar Dodge para cancelar resultados crit en Aplicar Esquiva y Cobertura)
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),AT=require(J+'attack.js'),Dice=require(J+'dice.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let QA=[],QD=[],ca=0,cd=0;const _rd=Dice.rollDie;Dice.rollDie=(r,k,c)=>{if(k==='atk'){if(ca<QA.length)return {color:c,face:QA[ca++]};ca++}else{if(cd<QD.length)return {color:c,face:QD[cd++]};cd++}return _rd(r,k,c)};Dice.rollPool=(r,k,cs)=>cs.map(c=>Dice.rollDie(r,k,c));
const nm=n=>D.units.findIndex(u=>u.name===n&&!u.dup_of);
const FAC={EMPIRE:'Empire',REBEL:'Rebel',REPUBLIC:'Republic',SEPARATIST:'Separatist'};
const run=(defName,kwAdd,face,sup,atkName,upName)=>{const did=nm(defName);const S=E.newGame(D,[{faction:FAC[String(D.units[nm(atkName||'Stormtroopers')].faction).toUpperCase()],units:[{id:nm(atkName||'Stormtroopers'),upgrades:upName?[D.upgrades.findIndex(u=>u.name===upName)]:[]}],hand:[]},{faction:FAC[String(D.units[did].faction).toUpperCase()],units:[{id:did}],hand:[]}],3,{});
 for(const k in S.units)S.units[k].deployed=true;const X=S.players[0].units[0],Z=S.players[1].units[0];
 S.units[X].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=20;m.dead=false;m.ang=Math.PI/2});S.units[Z].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=20+(global.DY||6)+i*0;m.dead=false});
 S.units[X].tokens.aim=global.AIM||0;S.units[Z].kwAdd=(kwAdd||[]).slice();S.units[Z].tokens.suppression=sup||0;S.phase='activation';S.sub='acting';S.turn=0;S.units[X].order={rank:'Corps',faceup:true};S.cur={uid:X,actions:2,done:[],suppressed:false,needRally:false};
 QA=Array(40).fill(face).map((f,i)=>global.NHIT&&i>=global.NHIT?'blank':f);if(global.QSEQ)QA=global.QSEQ.slice();QD=Array(40).fill(global.DF||'blank');ca=0;cd=0;
 const ch=AT.autoChoices(D,S,X,Z,true);let r=E.apply(D,S,{t:'attack',p:0,uid:X,target:Z,choices:ch,longShot:!!global.LS});let g=0,asked=[];let evs=(r.events||[]).slice();
 while(r.state&&r.state.pend&&r.state.pend.length&&g++<20){const pd=r.state.pend[0];const k=pd.data&&pd.data.kind;if(process.env.DBG2)console.log('PEND',JSON.stringify(pd.opts),JSON.stringify(pd.data).slice(0,200));asked.push(k);let c=pd.opts&&pd.opts[0];ca=0;cd=0;r=E.apply(D,r.state,{t:'decide',p:pd.p,choice:c!==undefined?c:pd.opts&&pd.opts[0]});evs=evs.concat(r.events||[])}
 if(r.error)return {err:r.error,asked};const st=r.state;const u=st.units[Z];const w=u.minis.reduce((s,m)=>s+(m.wounds||0)+(m.dead?1:0),0);global.LASTEV=evs;const cv=evs.filter(e=>e.t==='cover').map(e=>e.cover);return {nd:(r.events.find(e=>e.t==='roll')||{dice:[]}).dice.length,poison:u.tokens.poison||0,ion:u.tokens.ion||0,aimLeft:st.units[X].tokens.aim||0,w,asked,cv:cv.join(',')||'-',sup:u.tokens.suppression||0,imm:u.tokens.immobilize||0,dead:u.minis.filter(m=>m.dead).length}};
const RK='Rook Kast',BL=Array(4).fill('blank').concat(Array(40).fill('hit'));
const Q=(atk,aim,seq)=>{global.DF='blank';global.DY=3;global.AIM=aim;global.LS=false;global.NHIT=0;global.QSEQ=seq;const r=run('Luke Skywalker',[],'blank',0,atk);global.QSEQ=null;return r};
const a0=Q(RK,0,BL),a1=Q(RK,1,BL),a2=Q(RK,2,BL),h1=Q(RK,1,Array(40).fill('hit')),h0=Q(RK,0,Array(40).fill('hit')),b1=Q(RK,1,Array(40).fill('blank')),c1=Q('Lando Calrissian',1,BL),c0=Q('Lando Calrissian',0,BL);
chk('sanidad ('+[a0,a1,a2,h1,h0,b1,c1,c0].map(x=>x.err||x.sup).join(',')+')',![a0,a1,a2,h1,h0,b1,c1,c0].some(x=>x.err));tick('sane');
chk('sin Aim y todo blank: sin impactos → 0 Supresión ('+a0.sup+')',a0.sup===0);tick('a0');
chk('Overwhelm + 1 Aim gastado en relanzar (blank→hit): 1 base + 1 = 2 Supresión ('+a1.sup+', aim '+a1.aimLeft+')',a1.sup===2);tick('a1');
chk('Overwhelm + 2 Aim: sólo gasta 1 (el 2.º ya no tiene dados que relanzar): sigue 2 Supresión ('+a2.sup+', aim '+a2.aimLeft+')',a2.sup===2);tick('a2');
chk('Overwhelm con Aim sin gastarlo (todo hit, no hay nada que relanzar): 1 Supresión ('+h1.sup+', aim '+h1.aimLeft+')',h1.sup===1);tick('h1');
chk('Overwhelm sin Aim, todo hit: 1 Supresión ('+h0.sup+')',h0.sup===1);tick('h0');
chk('Overwhelm con Aim gastado pero sin impacto tras relanzar: 0 Supresión ('+b1.sup+')',b1.sup===0);tick('b1');
chk('control: arma sin Overwhelm gastando Aim → sólo 1 Supresión ('+c1.sup+', aim '+c1.aimLeft+', c0 '+c0.sup+')',c1.sup===1&&c0.sup===0);tick('ctl');
console.log('ORÁCULO 887 (Overwhelm) : '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.join('\n'):'SIN VIOLACIONES');
