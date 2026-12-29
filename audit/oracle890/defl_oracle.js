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
 S.units[X].tokens.aim=global.AIM||0;if(global.AKW)S.units[X].kwAdd=global.AKW.slice();S.units[Z].kwAdd=(kwAdd||[]).slice();S.units[Z].tokens.suppression=sup||0;S.phase='activation';S.sub='acting';S.turn=0;S.units[X].order={rank:'Corps',faceup:true};S.cur={uid:X,actions:2,done:[],suppressed:false,needRally:false};
 QA=Array(40).fill(face).map((f,i)=>global.NHIT&&i>=global.NHIT?'blank':f);if(global.QSEQ)QA=global.QSEQ.slice();QD=Array(40).fill(global.DF||'blank');ca=0;cd=0;
 const ch=global.CH?global.CH.map(w=>({mini:0,weapon:w})):AT.autoChoices(D,S,X,Z,true);let r=E.apply(D,S,{t:'attack',p:0,uid:X,target:Z,choices:ch,longShot:!!global.LS});let g=0,asked=[];let evs=(r.events||[]).slice();
 while(r.state&&r.state.pend&&r.state.pend.length&&g++<20){const pd=r.state.pend[0];const k=pd.data&&pd.data.kind;if(process.env.DBG2)console.log('PEND',JSON.stringify(pd.opts),JSON.stringify(pd.data).slice(0,200));asked.push(k);let c=pd.opts&&pd.opts[0];ca=0;cd=0;r=E.apply(D,r.state,{t:'decide',p:pd.p,choice:c!==undefined?c:pd.opts&&pd.opts[0]});evs=evs.concat(r.events||[])}
 if(r.error)return {err:r.error,asked};const st=r.state;const u=st.units[Z];const w=u.minis.reduce((s,m)=>s+(m.wounds||0)+(m.dead?1:0),0);global.LASTEV=evs;const cv=evs.filter(e=>e.t==='cover').map(e=>e.cover);return {aw:st.units[X].minis.reduce((q,m)=>q+(m.wounds||0)+(m.dead?1:0),0),dsurge:null,nd:(r.events.find(e=>e.t==='roll')||{dice:[]}).dice.length,poison:u.tokens.poison||0,ion:u.tokens.ion||0,aimLeft:st.units[X].tokens.aim||0,w,asked,cv:cv.join(',')||'-',sup:u.tokens.suppression||0,imm:u.tokens.immobilize||0,dead:u.minis.filter(m=>m.dead).length}};
const I='Iden Versio';
const P=(w,dy,nh,akw,def,atk)=>{global.DF='surge';global.DY=dy;global.AIM=0;global.LS=false;global.NHIT=nh;global.QSEQ=null;global.CH=w;global.AKW=akw||null;const r=run(def||'Luke Skywalker',[],'hit',0,atk||I);global.CH=null;global.AKW=null;return r};
const nd=P([2],5,3),hv=P([1],5,3),mx=null,me=P([0],1.0,3),im=P([1],30,3,null,null,'Admiral Trench'),imc=P([1],30,3,null,'Lando Calrissian','Admiral Trench');
const hx=P([1],30,3,null,null,'Admiral Trench');const lan=P([2],5,3,null,'Lando Calrissian');
chk('sanidad ('+[nd,hv,me,im,lan].map(x=>x.err||(x.w+'/'+x.aw)).join(' ')+')',![nd,hv,me,im,lan].some(x=>x.err));tick('sane');
chk('control: sin Deflect (Lando) las defensas surge no bloquean y el atacante no sufre herida ('+lan.w+'/'+lan.aw+')',lan.w>=0&&lan.aw===0);tick('lan');
chk('Deflect a distancia sin High Velocity: el atacante sufre 1 herida ('+nd.aw+')',nd.aw===1);tick('nd');
chk('Deflect: surge→block, los 3 impactos quedan bloqueados (0 heridas al defensor) ('+nd.w+')',nd.w===0);tick('ndw');
chk('Deflect sin efecto si el ataque es sólo con armas High Velocity: atacante 0 heridas ('+hv.aw+')',hv.aw===0);tick('hv');
chk('Deflect sin efecto vs High Velocity: las surge no se convierten, el defensor sí recibe heridas ('+hv.w+')',hv.w>0);tick('hvw');

chk('Deflect no actúa en ataques Melee: atacante 0 heridas ('+me.aw+')',me.aw===0);tick('me');
chk('arma con Immune: Deflect (Orbital Strike, Trench): sanidad ('+(im.err||im.w+'/'+im.aw)+')',!im.err);tick('imsane');
chk('arma con Immune: Deflect: el atacante no sufre herida ('+im.aw+')',im.aw===0);tick('im');
chk('arma con Immune: Deflect: la conversión e:d de Deflect SIGUE aplicándose (sólo se evitan las heridas) → 3 impactos bloqueados, 0 heridas al defensor ('+im.w+')',im.w===0);tick('imw');
console.log('ORÁCULO 890 (Deflect) : '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.join('\n'):'SIN VIOLACIONES');
