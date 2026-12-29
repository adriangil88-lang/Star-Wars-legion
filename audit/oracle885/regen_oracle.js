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
 if(r.error)return {err:r.error,asked};const st=r.state;const u=st.units[Z];const w=u.minis.reduce((s,m)=>s+(m.wounds||0)+(m.dead?1:0),0);const cv=evs.filter(e=>e.t==='cover').map(e=>e.cover);return {poison:u.tokens.poison||0,ion:u.tokens.ion||0,aimLeft:st.units[X].tokens.aim||0,w,asked,cv:cv.join(',')||'-',sup:u.tokens.suppression||0,imm:u.tokens.immobilize||0,dead:u.minis.filter(m=>m.dead).length}};
const end=(o,seed)=>{const id=nm('Lando Calrissian');const S=E.newGame(D,[{faction:'Rebel',units:[{id}],hand:[]},{faction:'Empire',units:[{id:nm('Stormtroopers')}],hand:[]}],seed||3,{});for(const k in S.units)S.units[k].deployed=true;const uid=S.players[0].units[0];const u=S.units[uid];u.minis.forEach((m,i)=>{m.x=30;m.y=20;m.dead=false;m.ang=Math.PI/2});S.units[S.players[1].units[0]].minis.forEach((m,i)=>{m.x=30+i;m.y=60;m.dead=false});
 u.kwAdd=(o.kw||[]).slice();u.minis[0].wounds=o.wounds||0;u.tokens.ion=o.ion||0;u.tokens.immobilize=o.imm||0;u.tokens.jink=o.jink||0;
 S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid,actions:0,done:[],suppressed:false,needRally:false};u.order={rank:'Operative',faceup:true};
 const r=E.apply(D,S,{t:'endActivation',p:0,uid});if(r.error)return {err:r.error};const v=r.state.units[uid];return {w:v.minis[0].wounds||0,ion:v.tokens.ion||0,imm:v.tokens.immobilize||0,jink:v.tokens.jink||0}};
/* retirada de fichas al final de la Activación */
const t=end({ion:2,imm:2,jink:1});
chk('fin de Activación retira Ion, Immobilize y Jink ('+JSON.stringify(t)+')',!t.err&&t.ion===0&&t.imm===0&&t.jink===0);tick('tokens');
/* Regenerate X: 1 dado blanco por herida hasta X; cada block/surge quita 1 herida */
const R1={},R2={};for(let sd=1;sd<=300;sd++){const a=end({kw:['Regenerate 2'],wounds:4},sd);R1[4-a.w]=(R1[4-a.w]||0)+1;const b=end({kw:['Regenerate 3'],wounds:1},sd);R2[1-b.w]=(R2[1-b.w]||0)+1}
const mean=Object.entries(R1).reduce((s,[k,v])=>s+k*v,0)/300;
chk('Regenerate 2 con 4 heridas: quita 0, 1 o 2 (nunca más), aparecen los tres ('+JSON.stringify(R1)+')',Object.keys(R1).every(k=>+k<=2)&&R1[0]>0&&R1[1]>0&&R1[2]>0);tick('rg2');
chk('Regenerate 2: media ≈ 2×(2/6)=0.67 ('+mean.toFixed(2)+')',mean>0.5&&mean<0.85);tick('mean');
chk('Regenerate 3 con 1 herida: tira 1 dado (máx. heridas) → quita 0 o 1 ('+JSON.stringify(R2)+')',Object.keys(R2).every(k=>+k<=1)&&R2[1]>0&&R2[0]>0);tick('rg3');
chk('Regenerate 3 con 1 herida: 1 solo dado → P(quitar)≈1/3 ('+((R2[1]||0)/300).toFixed(2)+')',(R2[1]||0)/300>0.25&&(R2[1]||0)/300<0.42);tick('p1');
const none=end({wounds:3});chk('sin Regenerate no se curan heridas ('+JSON.stringify(none)+')',none.w===3);tick('none');
console.log('ORÁCULO 885 (Regenerate / fin de Activación) : '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.join('\n'):'SIN VIOLACIONES');
