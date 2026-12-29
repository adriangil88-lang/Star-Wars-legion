// ORÁCULO 775 (Scrambled Orders: Comms Scrambler, acción Destroy y órdenes bloqueadas)
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),CF=require(J+'cardfx.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let seed=13572468;const rnd=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
// Territorio esperado desde la carta de mapa (convención de oráculo 7: jugador 0 en la mitad de y pequeña)
const bTop=name=>{const m=D.maps[name];let sy=0,n=0;m.t.forEach((r,j)=>{for(const c of r)if(c==='B'){sy+=j*3+1.5;n++}});return n?sy/n<m.H/2:true};
const rawCell=(name,x,y,blue)=>{const m=D.maps[name];const flip=(blue===0)!==bTop(name);const X=flip?m.W-x:x,Y=flip?m.H-y:y;const i=Math.min(Math.max(Math.floor(X/3),0),m.t[0].length-1),j=Math.min(Math.max(Math.floor(Y/3),0),m.t.length-1);return m.t[j][i]};
const allied=(name,x,y,p,blue)=>{const c=rawCell(name,x,y,blue);return c!=='.'&&((c==='B')===(p===blue))};
// FAQ Observe: «can choose an enemy unit within 3 and in LOS. It gains X Observation tokens.» FAQ Calculate Odds: «chooses an allied Trooper unit within 2 and in LOS. Gains 1 Aim, 1 Dodge, 1 Suppression.»
const F=n=>n[0]+n.slice(1).toLowerCase();const find=(fac,f)=>D.units.findIndex(u=>u.faction===fac&&f(u));
const CASES=[[61,'Observe',1],[104,'Observe',2],[93,'Observe',3],[122,'Observe',2],[193,'Observe',3],[48,'Calculate Odds',0],[110,'Calculate Odds',0]];
for(let it=0;it<500;it++){const [id,name,X]=CASES[it%CASES.length];const fac=D.units[id].faction;
 const veh=find(fac,u=>/Vehicle/.test(u.type));const troop=find(fac,u=>u.type.trim()==='Trooper'&&u.rank==='Corps');
 const S=E.newGame(D,[{faction:F(fac),units:[{id,upgrades:[]},{id:troop,upgrades:[]},{id:veh,upgrades:[]}],hand:[]},{faction:F(fac==='EMPIRE'?'REBEL':'EMPIRE'),units:[{id:fac==='EMPIRE'?47:60,upgrades:[]}],hand:[]}],3,{});
 S.format='standard';S.round=2;S.rng=Math.floor(rnd()*4294967296);const [uid,a1,a2]=S.players[0].units;const en=S.players[1].units[0];
 for(const k in S.units){const u=S.units[k];u.deployed=true;u.activated=false;u.minis.forEach(m=>{m.dead=false;m.ang=0})}
 const place=(k,x,y)=>S.units[k].minis.forEach((m,i)=>{m.x=x+i*1.2;m.y=y});place(uid,10,18);
 const dd=rnd()<0.3?2+Math.floor(rnd()*10):Math.floor(rnd()*30);place(a1,10+dd+1,18);place(a2,10+dd+1,26);place(en,10+dd+1,10);
 const U=S.units[uid];U.tokens.suppression=0;U.tokens.standby=0;S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid,actions:2,done:[],suppressed:false,needRally:false};U.order={rank:'Commander',faceup:true};
 const r=E.apply(D,S,{t:'ucard',p:0,uid,name});if(r.error){chk('ucard '+name+' '+r.error,false);continue}tick(name);const st=r.state;const pd=st.pend&&st.pend[0];
 const g=k=>{let m_=1e9;for(const m of S.units[uid].minis)for(const n of S.units[k].minis)m_=Math.min(m_,Math.hypot(m.x-n.x,m.y-n.y));return m_};
 const rng=name==='Observe'?18:12;
 const tgt=name==='Observe'?[en]:[a1,a2];const exp=k=>g(k)<=rng-3&&(name==='Observe'||k===a1);
 const clear=tgt.every(k=>g(k)<=rng-3||g(k)>=rng+1.5);if(!clear){continue}
 const want=tgt.filter(exp);
 if(!want.length){chk('it'+it+' '+name+' sin candidatos válidos (dist '+tgt.map(k=>g(k).toFixed(1))+')',!pd||pd.cand.length===0);tick('nocand');continue}
 if(!pd){chk('it'+it+' '+name+' debe haber decisión',false);continue}
 chk('it'+it+' '+name+' candidatos '+JSON.stringify(pd.cand)+' esperado '+JSON.stringify(want),pd.cand.length===want.length&&want.every(k=>pd.cand.includes(k)));tick('cand');
 chk('it'+it+' '+name+' máx 1',pd.max===1);
 const b=S.units[want[0]].tokens;const b0=[b.observation||0,b.aim||0,b.dodge||0,b.suppression||0];
 const r2=E.apply(D,st,{t:'decide',p:0,uids:[want[0]]});if(r2.error){chk('dec '+r2.error,false);continue}const t=r2.state.units[want[0]].tokens;const a_=[t.observation||0,t.aim||0,t.dodge||0,t.suppression||0];
 const e=name==='Observe'?[b0[0]+X,b0[1],b0[2],b0[3]]:[b0[0],b0[1]+1,b0[2]+1,b0[3]+1];
 chk('it'+it+' '+name+' fichas '+a_+' esperado '+e,a_.join()===e.join());tick('gain')}
for(const k of ['Observe','Calculate Odds','cand','gain','nocand'])chk('cobertura '+k,(cnt[k]||0)>10);
console.log('ORÁCULO 801 (Observe/Calculate Odds):',nchk,'comprobaciones',JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,8).forEach(v=>console.log(v))
