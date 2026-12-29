// ORÁCULO 873 (FAQ Enrage X: con >= X Heridas gana Charge y su Coraje es «-»; si baja de X pierde el beneficio hasta volver a >= X)
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),AT=require(J+'attack.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const FAC={EMPIRE:'Empire',REBEL:'Rebel',REPUBLIC:'Republic',SEPARATIST:'Separatist'};
const ids=[];D.units.forEach((u,i)=>{if(!u.dup_of&&(u.kw||[]).some(x=>/^Enrage \d+$/.test(x)))ids.push(i)});
const game=(id)=>{const S=E.newGame(D,[{faction:FAC[String(D.units[id].faction).toUpperCase()],units:[{id}],hand:[]},{faction:'Rebel',units:[{id:D.units.findIndex(u=>u.name==='Rebel Troopers'&&!u.dup_of)}],hand:[]}],3,{});
 for(const k in S.units)S.units[k].deployed=true;return S};
for(const id of ids){const d=D.units[id];const X=+/^Enrage (\d+)$/.exec(d.kw.find(x=>/^Enrage \d+$/.test(x)))[1];
 const S=game(id);const uid=S.players[0].units[0];const u=S.units[uid];const hasCharge=()=>AT.hasK(D,u,/^Charge$/);
 const seq=[0,X-1,X,X+1,X-1,X];
 for(const w of seq){u.minis[0].wounds=w;const exp=w>=X;
  chk(d.name+' Enrage '+X+' con '+w+' heridas: Charge='+exp,!!hasCharge()===exp);tick('charge');
  chk(d.name+' Enrage '+X+' con '+w+' heridas: enraged()='+exp,!!AT.enraged(D,u)===exp);tick('enr')}
 /* Coraje «-»: con Supresión máxima no hay pánico ni Suprimido al activarse si está enfurecido */
 for(const w of [0,X]){const S2=game(id);const uid2=S2.players[0].units[0];const u2=S2.units[uid2];u2.minis[0].wounds=w;u2.tokens.suppression=9;
  S2.phase='activation';S2.sub='choose';S2.turn=0;S2.passed=[false,false];S2.lastPass=[false,false];S2.priority=0;S2.round=2;S2.format='standard';S2.adv=[null,null];u2.order={rank:'Operative',faceup:true};
  const r=E.apply(D,S2,{t:'activate',p:0,uid:uid2});const st=r.state||S2;const sup=!!(st.cur&&(st.cur.suppressed||st.cur.panicked||st.cur.needRally));
  chk(d.name+' con '+w+' heridas y 9 Supresión: '+(w>=X?'sin Supresión/pánico (Coraje -)':'Suprimido/pánico')+' ('+(r.error||sup)+')',!r.error&&sup===(w<X));tick('cour')}}
console.log('ORÁCULO 873 (Enrage) : '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.join('\n'):'SIN VIOLACIONES');
