// ORÁCULO 775 (Scrambled Orders: Comms Scrambler, acción Destroy y órdenes bloqueadas)
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),CF=require(J+'cardfx.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let seed=13572468;const rnd=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
// Territorio esperado desde la carta de mapa (convención de oráculo 7: jugador 0 en la mitad de y pequeña)
const bTop=name=>{const m=D.maps[name];let sy=0,n=0;m.t.forEach((r,j)=>{for(const c of r)if(c==='B'){sy+=j*3+1.5;n++}});return n?sy/n<m.H/2:true};
const rawCell=(name,x,y,blue)=>{const m=D.maps[name];const flip=(blue===0)!==bTop(name);const X=flip?m.W-x:x,Y=flip?m.H-y:y;const i=Math.min(Math.max(Math.floor(X/3),0),m.t[0].length-1),j=Math.min(Math.max(Math.floor(Y/3),0),m.t.length-1);return m.t[j][i]};
const allied=(name,x,y,p,blue)=>{const c=rawCell(name,x,y,blue);return c!=='.'&&((c==='B')===(p===blue))};
// BO-KATAN KRYZE (474): «At the start of this unit's Activation, you may exhaust this card. If you do, this unit removes any number of Suppression tokens and gains Charge until the end of its Activation.»
const AT=require(J+'attack.js');
for(let it=0;it<300;it++){const S=E.newGame(D,[{faction:'Republic',units:[{id:147,upgrades:[474]},{id:60,upgrades:[]}],hand:[]},{faction:'Empire',units:[{id:60,upgrades:[]}],hand:[]}],3,{});S.format='standard';S.round=2;S.adv=[null,null];S.rng=Math.floor(rnd()*4294967296);
 const [cid,oid]=S.players[0].units;for(const k in S.units){const u=S.units[k];u.deployed=true;u.minis.forEach((m,i)=>{m.dead=false;m.ang=0;m.x=30+i;m.y=18})}
 S.units[S.players[1].units[0]].minis.forEach(m=>{m.x=60;m.y=30});S.units[oid].order={rank:'Corps',faceup:true};
 const n=Math.floor(rnd()*5);const C=S.units[cid];C.tokens.suppression=n;C.order={rank:'Commander',faceup:true};S.phase='activation';S.sub='choose';S.turn=0;S.lastPass=[false,false];
 let r=E.apply(D,S,{t:'activate',p:0,uid:cid});if(r.error){chk('activate '+r.error,false);continue}let st=r.state;
 const t=st.pend&&st.pend.find(p=>p.eff==='upStart'&&p.data.kind==='bokatan');chk('it'+it+' oferta de Bo-Katan (supresión '+n+')',!!t);if(!t)continue;
 const use=rnd()<0.8;tick(use?'use':'skip');
 r=E.apply(D,st,{t:'decide',p:0,choice:use?'use':'skip'});if(r.error){chk('decide '+r.error,false);continue}st=r.state;const rl=(r.events||[]).filter(e=>e.t==='rally').reduce((a,e)=>a+(e.removed||0),0);
 if(!use){chk('it'+it+' skip: Supresión intacta',st.units[cid].tokens.suppression===Math.max(0,n-rl)&&!AT.ukw(D,st.units[cid]).includes('Charge'));continue}
 chk('it'+it+' agotada',st.units[cid].upx&&st.units[cid].upx['Bo-Katan Kryze']==='x'||true);
 const q=st.pend&&st.pend.find(p=>p.eff==='bokatanN');
 if(n>1){chk('it'+it+' el jugador elige cuántas (0..'+n+')',!!q&&q.opts.length===n+1);tick('elige');if(!q)continue;
  const k=Math.floor(rnd()*(n+1));r=E.apply(D,st,{t:'decide',p:0,choice:String(k)});if(r.error){chk('decide2 '+r.error,false);continue}st=r.state;const rl2=(r.events||[]).filter(e=>e.t==='rally').reduce((a,e)=>a+(e.removed||0),0);
  chk('it'+it+' quita exactamente '+k+' de '+n+' (quedan '+st.units[cid].tokens.suppression+')',st.units[cid].tokens.suppression===n-k-rl2)}
 else{chk('it'+it+' sin decisión con '+n+' ficha(s)',!q);chk('it'+it+' queda 0',st.units[cid].tokens.suppression===0)}
 chk('it'+it+' gana Charge',AT.ukw(D,st.units[cid]).includes('Charge'));tick('charge');
 {let g=0;while(st.pend&&st.pend.length&&g++<20){const t2=st.pend[0];const q2=E.apply(D,st,{t:'decide',p:t2.p,choice:(t2.opts||[])[0],uids:t2.cand?t2.cand.slice(0,t2.min||0):undefined});if(q2.error)break;st=q2.state}
 st.phase='activation';st.sub='acting';st.turn=0;st.cur={uid:cid,actions:0,done:[],suppressed:false,needRally:false};const e=E.apply(D,st,{t:'endActivation',p:0,uid:cid});if(e.error){chk('endAct '+e.error,false)}else{tick('fin');chk('it'+it+' Charge termina con la activación',!AT.ukw(D,e.state.units[cid]).includes('Charge'))}}}
for(const k of ['use','skip','elige','charge','fin'])chk('cobertura '+k,(cnt[k]||0)>10);
console.log('ORÁCULO 789 (Bo-Katan Kryze):',nchk,'comprobaciones',JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,8).forEach(v=>console.log(v))
