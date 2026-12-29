// ORÁCULO 876 (FAQ Outmaneuver: la unidad puede gastar Dodge para cancelar resultados crit en Aplicar Esquiva y Cobertura)
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),AT=require(J+'attack.js'),Dice=require(J+'dice.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let QA=[],QD=[],ca=0,cd=0;const _rd=Dice.rollDie;Dice.rollDie=(r,k,c)=>{if(k==='atk'){if(ca<QA.length)return {color:c,face:QA[ca++]};ca++}else{if(cd<QD.length)return {color:c,face:QD[cd++]};cd++}return _rd(r,k,c)};Dice.rollPool=(r,k,cs)=>cs.map(c=>Dice.rollDie(r,k,c));
const nm=n=>n[0]==='#'?+n.slice(1):D.units.findIndex(u=>u.name===n&&!u.dup_of);
const FAC={EMPIRE:'Empire',REBEL:'Rebel',REPUBLIC:'Republic',SEPARATIST:'Separatist'};
const run=(defName,kwAdd,face,sup,atkName,upName)=>{const did=nm(defName);const S=E.newGame(D,[{faction:FAC[String(D.units[nm(atkName||'Stormtroopers')].faction).toUpperCase()],units:[{id:nm(atkName||'Stormtroopers'),upgrades:upName?[D.upgrades.findIndex(u=>u.name===upName)]:[]}],hand:[]},{faction:FAC[String(D.units[did].faction).toUpperCase()],units:[{id:did}],hand:[]}],3,{});
 for(const k in S.units)S.units[k].deployed=true;const X=S.players[0].units[0],Z=S.players[1].units[0];
 S.units[X].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=20;m.dead=false;m.ang=(global.AANG!==undefined?global.AANG:Math.PI/2)});S.units[Z].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=20+(global.DY||6)+i*0;m.dead=false});
 S.units[X].tokens.aim=global.AIM||0;if(global.AKW)S.units[X].kwAdd=global.AKW.slice();S.units[Z].kwAdd=(kwAdd||[]).slice();S.units[Z].tokens.suppression=sup||0;S.phase='activation';S.sub='acting';S.turn=0;S.units[X].order={rank:'Corps',faceup:true};S.cur={uid:X,actions:2,done:[],suppressed:false,needRally:false};
 QA=Array(40).fill(face).map((f,i)=>global.NHIT&&i>=global.NHIT?'blank':f);if(global.QSEQ)QA=global.QSEQ.slice();QD=Array(40).fill(global.DF||'blank');ca=0;cd=0;
 const ch=global.CH?global.CH.map(w=>({mini:0,weapon:w})):AT.autoChoices(D,S,X,Z,true);let r=E.apply(D,S,{t:'attack',p:0,uid:X,target:Z,choices:ch,longShot:!!global.LS});let g=0,asked=[];let evs=(r.events||[]).slice();
 while(r.state&&r.state.pend&&r.state.pend.length&&g++<20){const pd=r.state.pend[0];const k=pd.data&&pd.data.kind;if(process.env.DBG2)console.log('PEND',JSON.stringify(pd.opts),JSON.stringify(pd.data).slice(0,200));asked.push(k);let c=pd.opts&&(k==='towPivot'&&global.PIDX!==undefined?pd.opts[Math.min(global.PIDX,pd.opts.length-1)]:pd.opts[0]);ca=0;cd=0;r=E.apply(D,r.state,{t:'decide',p:pd.p,choice:c!==undefined?c:pd.opts&&pd.opts[0]});evs=evs.concat(r.events||[])}
 if(r.error)return {err:r.error,asked};const st=r.state;const u=st.units[Z];const w=u.minis.reduce((s,m)=>s+(m.wounds||0)+(m.dead?1:0),0);global.LASTEV=evs;const cv=evs.filter(e=>e.t==='cover').map(e=>e.cover);return {ang:st.units[Z].minis[0].ang,opts:asked,aw:st.units[X].minis.reduce((q,m)=>q+(m.wounds||0)+(m.dead?1:0),0),dsurge:null,nd:(r.events.find(e=>e.t==='roll')||{dice:[]}).dice.length,poison:u.tokens.poison||0,ion:u.tokens.ion||0,aimLeft:st.units[X].tokens.aim||0,w,asked,cv:cv.join(',')||'-',sup:u.tokens.suppression||0,imm:u.tokens.immobilize||0,dead:u.minis.filter(m=>m.dead).length}};
const G='#107';
const PS=(def,nh)=>{global.DF='blank';global.DY=4;global.AIM=0;global.LS=false;global.NHIT=nh;global.QSEQ=null;global.CH=[1];global.AANG=undefined;global.PIDX=undefined;global.LASTEV=null;const r=run(def,[],'hit',0,G);global.CH=null;r.sc=(global.LASTEV||[]).filter(e=>e.t==='scatterOk').length;return r};
const st=PS('Stormtroopers',1),ar=PS('AT-RT',1),la=PS('Lando Calrissian',1),dk=PS('Aqua Droids',1);
chk('sanidad Scatter ('+[st,ar,la,dk].map(x=>x.err||x.sc).join(',')+')',![st,ar,la,dk].some(x=>x.err));tick('ssane');
chk('Scatter: contra unidad Trooper de peana pequeña con varias miniaturas se ofrece reposicionar ('+st.sc+')',st.sc===1);tick('s1');
chk('Scatter: contra un Vehículo no ('+ar.sc+')',ar.sc===0);tick('s2');
chk('Scatter: contra una unidad de 1 miniatura (sólo líder) no ('+la.sc+')',la.sc===0);tick('s3');
chk('Scatter: contra Trooper de peana no pequeña (Aqua Droids) no ('+dk.sc+')',dk.sc===0);tick('s4');
/* Versatile: el atacante está Engaged con E (contacto) y ataca a D a distancia: sólo las armas Versatile pueden usarse */
const CH3=(atk,tgt,dyD)=>{const S=E.newGame(D,[{faction:FAC[String(D.units[nm(atk)].faction).toUpperCase()],units:[{id:nm(atk)}],hand:[]},{faction:FAC[String(D.units[nm(tgt)].faction).toUpperCase()],units:[{id:nm(tgt)},{id:nm('Rebel Troopers')}],hand:[]}],3,{});S.format='standard';S.round=2;S.adv=[null,null];for(const k in S.units)S.units[k].deployed=true;
 const X=S.players[0].units[0],Z=S.players[1].units[0],Ee=S.players[1].units[1];
 S.units[X].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=20;m.dead=false;m.ang=Math.PI/2});S.units[Z].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=20-dyD;m.dead=false});S.units[Ee].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=21.0;m.dead=false});
 S.phase='activation';S.sub='acting';S.turn=0;S.units[X].order={rank:'Corps',faceup:true};S.cur={uid:X,actions:2,done:[],suppressed:false,needRally:false};
 let ch;try{ch=AT.autoChoices(D,S,X,Z,true)}catch(e){return {err:String(e)}}return {ch:(ch||[]).map(c=>c.weapon),eng:S.units[X]&&1}};
const hv=CH3('Hondo Ohnaka','Lando Calrissian',4),bv=CH3('#91','Lando Calrissian',4),lc=CH3('Lando Calrissian','Han Solo',4),hn=CH3('#35','Lando Calrissian',4);
chk('Versatile: Hondo Engaged con otra unidad puede atacar a distancia con su arma Versatile (arma 1) ('+JSON.stringify(hv.ch||hv.err)+')',hv.ch&&hv.ch.includes(1));tick('v1');
chk('Versatile: Boba Fett Engaged puede atacar a distancia con su arma Versatile ('+JSON.stringify(bv.ch||bv.err)+')',bv.ch&&bv.ch.includes(1));tick('v2');
chk('control sin Versatile: Lando Engaged NO puede usar su arma a distancia (arma 1) ni la melee (el objetivo no está en contacto) ('+JSON.stringify(lc.ch||lc.err)+')',!lc.ch||!lc.ch.includes(1));tick('v3');
chk('Versatile: Han Solo (melee-2 Versatile) Engaged puede usarla a distancia (arma 1) ('+JSON.stringify(hn.ch||hn.err)+')',hn.ch&&hn.ch.includes(1));tick('v4');
chk('Versatile: Hondo no puede usar su arma melee (arma 0) contra un objetivo que no está en contacto ('+JSON.stringify(hv.ch)+')',hv.ch&&!hv.ch.includes(0));tick('v5');
console.log('ORÁCULO 893 (Scatter / Versatile) : '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.join('\n'):'SIN VIOLACIONES');
