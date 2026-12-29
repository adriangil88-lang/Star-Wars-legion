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
 const ch=global.CH?global.CH.map(w=>({mini:0,weapon:w})):AT.autoChoices(D,S,X,Z,true);let r=E.apply(D,S,{t:'attack',p:0,uid:X,target:Z,choices:ch,longShot:!!global.LS});let g=0,asked=[];let evs=(r.events||[]).slice();
 while(r.state&&r.state.pend&&r.state.pend.length&&g++<20){const pd=r.state.pend[0];const k=pd.data&&pd.data.kind;if(process.env.DBG2)console.log('PEND',JSON.stringify(pd.opts),JSON.stringify(pd.data).slice(0,200));asked.push(k);let c=pd.opts&&pd.opts[0];ca=0;cd=0;r=E.apply(D,r.state,{t:'decide',p:pd.p,choice:c!==undefined?c:pd.opts&&pd.opts[0]});evs=evs.concat(r.events||[])}
 if(r.error)return {err:r.error,asked};const st=r.state;const u=st.units[Z];const w=u.minis.reduce((s,m)=>s+(m.wounds||0)+(m.dead?1:0),0);global.LASTEV=evs;const cv=evs.filter(e=>e.t==='cover').map(e=>e.cover);return {nd:(r.events.find(e=>e.t==='roll')||{dice:[]}).dice.length,poison:u.tokens.poison||0,ion:u.tokens.ion||0,aimLeft:st.units[X].tokens.aim||0,w,asked,cv:cv.join(',')||'-',sup:u.tokens.suppression||0,imm:u.tokens.immobilize||0,dead:u.minis.filter(m=>m.dead).length}};
const PN=(atk,def,kw,dy)=>{global.DF='blank';global.DY=dy;global.AIM=0;global.LS=false;global.NHIT=0;global.QSEQ=null;global.CH=null;return run(def,kw,'blank',0,atk)};
const CHS=(atk,def,kw,dy)=>{const S=E.newGame(D,[{faction:FAC[String(D.units[nm(atk)].faction).toUpperCase()],units:[{id:nm(atk)}],hand:[]},{faction:FAC[String(D.units[nm(def)].faction).toUpperCase()],units:[{id:nm(def)}],hand:[]}],3,{});S.format='standard';S.round=2;S.adv=[null,null];for(const k in S.units)S.units[k].deployed=true;const X=S.players[0].units[0],Z=S.players[1].units[0];
 S.units[X].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=20;m.dead=false;m.ang=Math.PI/2});S.units[Z].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=20+dy;m.dead=false});S.units[Z].kwAdd=kw.slice();
 S.phase='activation';S.sub='acting';S.turn=0;S.units[X].order={rank:'Corps',faceup:true};S.cur={uid:X,actions:2,done:[],suppressed:false,needRally:false};
 let ch;try{ch=AT.autoChoices(D,S,X,Z,true)}catch(e){return {err:String(e)}}return {ch:(ch||[]).map(c=>c.weapon),nul:!ch,S,X,Z}};
if(0){for(const dy of [0.3,0.6,0.8,1.0,1.2])console.log(dy,JSON.stringify(CHS('Hondo Ohnaka','Lando Calrissian',[],dy).ch))}
const hw=D.units[nm('Hondo Ohnaka')].weapons;
const a=CHS('Hondo Ohnaka','Lando Calrissian',[],1.0),b=CHS('Hondo Ohnaka','Lando Calrissian',['Immune: 1 Weapons'],1.0),a4=CHS('Hondo Ohnaka','Lando Calrissian',[],4),b4=CHS('Hondo Ohnaka','Lando Calrissian',['Immune: 1 Weapons'],4);
chk('sanidad ('+JSON.stringify(a.ch||a.err)+' / '+JSON.stringify(b.ch||b.err)+')',!!a.ch&&!!b.ch);tick('sane');
chk('control: sin Immune: 1 Weapons Hondo puede usar melee-1 (arma 0) ('+JSON.stringify(a.ch)+')',a.ch&&a.ch.includes(0));tick('ctl0');
chk('Immune: 1 Weapons: la reserva no contiene el arma de alcance máximo 1 (arma 0 melee-1) ('+JSON.stringify(b.ch)+')',b.ch&&!b.ch.includes(0));tick('ex0');
chk('Immune: 1 Weapons: el arma 1-2 sigue pudiendo usarse a distancia ('+JSON.stringify(b4.ch)+' control '+JSON.stringify(a4.ch)+')',b4.ch&&b4.ch.includes(1)&&a4.ch.includes(1));tick('keep1');
const c=CHS('Luke Skywalker','Lando Calrissian',[],1.0),d=CHS('Luke Skywalker','Lando Calrissian',['Immune: Melee'],1.0);
chk('control: sin Immune: Melee Luke puede atacar en melee ('+JSON.stringify(c.ch)+')',c.ch&&c.ch.includes(0));tick('mc');
chk('Immune: Melee: no puede ser objetivo de ataques Melee ('+JSON.stringify(d.ch)+')',d.ch&&!d.ch.includes(0));tick('mx');
const e=CHS('Lando Calrissian','Han Solo',[],1.0),f=CHS('Lando Calrissian','Han Solo',['Immune: Melee'],1.0);
chk('control: Lando en contacto sin Immune: Melee sólo puede usar melee ('+JSON.stringify(e.ch)+')',e.ch&&e.ch.includes(0)&&!e.ch.includes(1));tick('ec');
chk('Immune: Melee: en contacto el atacante PUEDE usar su arma a distancia y no la melee ('+JSON.stringify(f.ch)+')',f.ch&&f.ch.includes(1)&&!f.ch.includes(0));tick('ef');
console.log('ORÁCULO 889 (Immune: 1 Weapons / Immune: Melee) : '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.join('\n'):'SIN VIOLACIONES');
