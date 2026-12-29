// ORÁCULO 937: Djem So Mastery y Shien Mastery (FAQ) con ataques reales y dados forzados.
// Djem So (Anakin #157): «defends against a Melee attack, during Compare Results, the attacking unit suffers 1 Wound if the attack roll contains 1 or more Blank results.»
// Shien (Plo Koon #120): Deflect: el atacante sufre 1 Herida por cada resultado de Surge del dado de defensa en vez de cualquier otra Herida de Deflect; y si defiende un ataque a distancia y no sufre Heridas, no gana Supresión. Control: Shaak Ti #152 (Deflect sin Shien).
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),Dice=require(J+'dice.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let QA=[],ca=0,DF='blank';const _rd=Dice.rollDie;Dice.rollDie=(r,k,c)=>{if(k==='atk'){return {color:c,face:ca<QA.length?QA[ca++]:'blank'}}return {color:c,face:DF}};Dice.rollPool=(r,k,cs)=>{if(k==='atk')ca=0;return cs.map(c=>Dice.rollDie(r,k,c))};
const ST=103,AN=157,PL=120,SH=152,AH=116;
const go=(def,melee,atkFaces,defFace,nm)=>{const S=E.newGame(D,[{faction:'Empire',units:[{id:ST}],hand:[]},{faction:'Republic',units:[{id:def}],hand:[]}],3,{});for(const k in S.units)S.units[k].deployed=true;
 const X=S.players[0].units[0],Z=S.players[1].units[0];const dy=melee?1:4;S.units[X].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=10;m.ang=Math.PI/2;m.dead=false});S.units[Z].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=10+dy;m.ang=-Math.PI/2;m.dead=false});
 S.phase='activation';S.sub='acting';S.turn=0;S.units[X].order={rank:'Corps',faceup:true};S.cur={uid:X,actions:2,done:[],suppressed:false,needRally:false};
 const N0a=S.units[X].minis.length,N0b=S.units[Z].minis.length;QA=atkFaces;ca=0;DF=defFace;const nm_=melee?[0]:S.units[X].minis.map((m,i)=>i);const w=melee?0:1;
 let r=E.apply(D,S,{t:'attack',p:0,uid:X,target:Z,choices:nm_.map(i=>({mini:i,weapon:w}))});let g=0;while(!r.error&&r.state&&r.state.pend&&r.state.pend.length&&g++<30){const pd=r.state.pend[0];if(process.env.DBG)console.log(JSON.stringify(pd).slice(0,300));r=E.apply(D,r.state,{t:'decide',p:pd.p,choice:pd.opts[0]})}
 if(r.error)return {err:r.error};const st=r.state;const A=st.units[X],B=st.units[Z];if(process.env.DBG2)console.log(JSON.stringify(A.minis),A.defeated);const cntW=(U,n0)=>n0-U.minis.filter(m=>!m.dead).length+U.minis.filter(m=>!m.dead).reduce((s,m)=>s+(m.wounds||0),0);const wa=cntW(A,N0a),wb=cntW(B,N0b);return {wa,wb,sup:B.tokens.suppression||0,err:null}};
/* Djem So */
let a=go(AN,true,['blank'],'blank');chk('Djem So: ataque melé con 1 Blank: el atacante sufre 1 Herida (wa '+a.wa+', err '+a.err+')',!a.err&&a.wa===1);tick('djBlank');
a=go(AN,true,['hit'],'blank');chk('Djem So: ataque melé sin Blank: el atacante no sufre Heridas (wa '+a.wa+')',!a.err&&a.wa===0);tick('djNone');
a=go(SH,true,['blank'],'blank');chk('control (Shaak Ti sin Djem So) con Blank: atacante sin Heridas (wa '+a.wa+')',!a.err&&a.wa===0);tick('djCtl');
a=go(AN,false,['blank','blank','blank','blank'],'blank');chk('Djem So no actúa contra ataques a distancia (wa '+a.wa+', err '+a.err+')',!a.err&&a.wa===0);tick('djRanged');
/* Shien */
a=go(PL,false,['hit','hit','hit','hit'],'surge');const c=go(SH,false,['hit','hit','hit','hit'],'surge');
chk('Shien (Plo Koon): 4 Surge en defensa → el atacante sufre 4 Heridas (wa '+a.wa+', err '+a.err+')',!a.err&&a.wa===4);tick('shDefl');
chk('control Deflect sin Shien: el atacante sufre 1 Herida (wa '+c.wa+', err '+c.err+')',!c.err&&c.wa===1);tick('shCtl');
a=go(PL,false,['hit','hit','hit','hit'],'block');const c2=go(SH,false,['hit','hit','hit','hit'],'block');
chk('Shien: defiende a distancia sin sufrir Heridas → no gana Supresión (wb '+a.wb+', sup '+a.sup+')',!a.err&&a.wb===0&&a.sup===0);tick('shNoSup');
chk('control sin Shien: defiende a distancia, golpes bloqueados → gana 1 Supresión (wb '+c2.wb+', sup '+c2.sup+')',!c2.err&&c2.wb===0&&c2.sup===1);tick('shCtlSup');
a=go(PL,false,['hit','hit','hit','hit'],'blank');chk('Shien: si sí sufre Heridas sí gana Supresión (wb '+a.wb+', sup '+a.sup+')',!a.err&&a.wb>0&&a.sup===1);tick('shWounded');
console.log('ORÁCULO 937 (Djem So y Shien) : '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,20).join('\n'):'SIN VIOLACIONES');
if(process.env.DBG){const S=E.newGame(D,[{faction:'Empire',units:[{id:ST}],hand:[]},{faction:'Republic',units:[{id:PL}],hand:[]}],3,{});console.log(JSON.stringify(S.units[S.players[0].units[0]].minis[0]),Object.keys(S.units[S.players[0].units[0]]).join(','))}
