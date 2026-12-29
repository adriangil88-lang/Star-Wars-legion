// ORÁCULO 876 (FAQ Outmaneuver: la unidad puede gastar Dodge para cancelar resultados crit en Aplicar Esquiva y Cobertura)
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),AT=require(J+'attack.js'),Dice=require(J+'dice.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let QA=[],QD=[],ca=0,cd=0;const _rd=Dice.rollDie;Dice.rollDie=(r,k,c)=>{if(k==='atk'){if(ca<QA.length)return {color:c,face:QA[ca++]};ca++}else{if(cd<QD.length)return {color:c,face:QD[cd++]};cd++}return _rd(r,k,c)};Dice.rollPool=(r,k,cs)=>cs.map(c=>Dice.rollDie(r,k,c));
const nm=n=>D.units.findIndex(u=>u.name===n&&!u.dup_of);
const FAC={EMPIRE:'Empire',REBEL:'Rebel',REPUBLIC:'Republic',SEPARATIST:'Separatist'};
const run=(defName,kwAdd,face,sup,atkName,upName)=>{const did=nm(defName);const S=E.newGame(D,[{faction:FAC[String(D.units[nm(atkName||'Stormtroopers')].faction).toUpperCase()],units:[{id:nm(atkName||'Stormtroopers'),upgrades:upName?[D.upgrades.findIndex(u=>u.name===upName)]:[]}],hand:[]},{faction:FAC[String(D.units[did].faction).toUpperCase()],units:[{id:did}],hand:[]}],3,{});
 for(const k in S.units)S.units[k].deployed=true;const X=S.players[0].units[0],Z=S.players[1].units[0];
 S.units[X].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=20;m.dead=false;m.ang=(global.AANG!==undefined?global.AANG:Math.PI/2)});S.units[Z].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=20+(global.DY||6)+i*0;m.dead=false});
 S.units[X].tokens.aim=global.AIM||0;if(global.AKW)S.units[X].kwAdd=global.AKW.slice();S.units[Z].kwAdd=(kwAdd||[]).slice();S.units[Z].tokens.suppression=sup||0;S.phase='activation';S.sub='acting';S.turn=0;S.units[X].order={rank:'Corps',faceup:true};S.cur={uid:X,actions:2,done:[],suppressed:false,needRally:false};
 QA=Array(40).fill(face).map((f,i)=>global.NHIT&&i>=global.NHIT?'blank':f);if(global.QSEQ)QA=global.QSEQ.slice();QD=Array(40).fill(global.DF||'blank');ca=0;cd=0;
 const ch=global.CH?global.CH.map(w=>({mini:0,weapon:w})):AT.autoChoices(D,S,X,Z,true);let r=E.apply(D,S,{t:'attack',p:0,uid:X,target:Z,choices:ch,longShot:!!global.LS});let g=0,asked=[];let evs=(r.events||[]).slice();
 while(r.state&&r.state.pend&&r.state.pend.length&&g++<20){const pd=r.state.pend[0];const k=pd.data&&pd.data.kind;if(process.env.DBG2)console.log('PEND',JSON.stringify(pd.opts),JSON.stringify(pd.data).slice(0,200));asked.push(k);let c=pd.opts&&(k==='towPivot'&&global.PIDX!==undefined?pd.opts[Math.min(global.PIDX,pd.opts.length-1)]:pd.opts[0]);ca=0;cd=0;r=E.apply(D,r.state,{t:'decide',p:pd.p,choice:c!==undefined?c:pd.opts&&pd.opts[0]});evs=evs.concat(r.events||[])}
 if(r.error)return {err:r.error,asked};const st=r.state;const u=st.units[Z];const w=u.minis.reduce((s,m)=>s+(m.wounds||0)+(m.dead?1:0),0);global.LASTEV=evs;const cv=evs.filter(e=>e.t==='cover').map(e=>e.cover);return {ang:st.units[Z].minis[0].ang,opts:asked,aw:st.units[X].minis.reduce((q,m)=>q+(m.wounds||0)+(m.dead?1:0),0),dsurge:null,nd:(r.events.find(e=>e.t==='roll')||{dice:[]}).dice.length,poison:u.tokens.poison||0,ion:u.tokens.ion||0,aimLeft:st.units[X].tokens.aim||0,w,asked,cv:cv.join(',')||'-',sup:u.tokens.suppression||0,imm:u.tokens.immobilize||0,dead:u.minis.filter(m=>m.dead).length}};
const T='T-47 Airspeeder',HN='MO/DK Power Harpoon',UPI=D.upgrades.findIndex(u=>u.name===HN);
const hw=D.units[D.units.findIndex(u=>u.name===T&&!u.dup_of)].weapons.length;
const P=(def,dy,nh,df,pidx)=>{global.DF=df||'blank';global.DY=dy;global.AIM=0;global.LS=false;global.NHIT=nh;global.QSEQ=null;global.CH=[hw];global.AANG=-Math.PI/2;global.PIDX=pidx;const r=run(def,[],'hit',0,T,HN);global.CH=null;global.AANG=undefined;global.PIDX=undefined;return r};

const veh=P('AT-RT',5,3),veh1=P('AT-RT',5,3,'blank',1),veh2=P('AT-RT',5,3,'blank',2),lan=P('Lando Calrissian',5,3),blk=P('AT-RT',5,3,'block');
chk('sanidad ('+[veh,veh1,veh2,lan,blk].map(x=>x.err||(x.w+'/'+x.imm)).join(' ')+')',![veh,veh1,veh2,lan,blk].some(x=>x.err));tick('sane');
chk('Tow Cable: vehículo herido gana 1 Immobilize ('+veh.imm+', w '+veh.w+')',veh.w>0&&veh.imm===1);tick('imm');
chk('Tow Cable: se ofrece el Pivot ('+veh.opts.join(',')+')',veh.opts.includes('towPivot'));tick('ask');
chk('Tow Cable: elegir otra opción de Pivot gira al vehículo ('+(veh.ang)+' vs '+(veh1.ang)+')',veh1.ang!==veh.ang||veh2.ang!==veh.ang);tick('turn');
chk('Tow Cable: máximo 90° ('+Math.abs(veh1.ang-veh.ang)+','+Math.abs(veh2.ang-veh.ang)+')',Math.abs(veh1.ang-veh.ang)<=Math.PI/2+1e-6&&Math.abs(veh2.ang-veh.ang)<=Math.PI/2+1e-6);tick('max');
chk('Tow Cable: contra una unidad que no es Vehículo no hay Immobilize ('+lan.imm+', w '+lan.w+')',lan.imm===0);tick('nov');
chk('Tow Cable: sin Heridas (todo bloqueado) no hay Pivot ni Immobilize ('+blk.imm+', w '+blk.w+')',blk.w===0&&blk.imm===0);tick('nowound');
console.log('ORÁCULO 892 (Tow Cable) : '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.join('\n'):'SIN VIOLACIONES');
