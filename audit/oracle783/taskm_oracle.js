// 
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),CF=require(J+'cardfx.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let seed=13572468;const rnd=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
// Territorio esperado desde la carta de mapa (convención de oráculo 7: jugador 0 en la mitad de y pequeña)
const bTop=name=>{const m=D.maps[name];let sy=0,n=0;m.t.forEach((r,j)=>{for(const c of r)if(c==='B'){sy+=j*3+1.5;n++}});return n?sy/n<m.H/2:true};
const rawCell=(name,x,y,blue)=>{const m=D.maps[name];const flip=(blue===0)!==bTop(name);const X=flip?m.W-x:x,Y=flip?m.H-y:y;const i=Math.min(Math.max(Math.floor(X/3),0),m.t[0].length-1),j=Math.min(Math.max(Math.floor(Y/3),0),m.t.length-1);return m.t[j][i]};
const allied=(name,x,y,p,blue)=>{const c=rawCell(name,x,y,blue);return c!=='.'&&((c==='B')===(p===blue))};
// TYRANNICAL TASKMASTER: «At the end of this unit's Activation, ready up to 1 of its exhausted Programming Upgrade Cards.» (el jugador ELIGE cuál si hay varias)
const PROG=[15,23,32,38,42,161,185];const NM=i=>D.upgrades[i].name;
for(let it=0;it<400;it++){const arm=(f,ids,ups)=>({faction:f,units:ids.map(id=>({id,upgrades:ups})),hand:[]});
 const n=2+Math.floor(rnd()*3);const ups=[80,...PROG.slice().sort(()=>rnd()-0.5).slice(0,n)];
 const S=E.newGame(D,[arm('Separatist',[170,170],ups),arm('Empire',[60],[])],3,{});S.format='standard';S.round=2;S.rng=Math.floor(rnd()*4294967296);
 for(const k in S.units){const u=S.units[k];u.deployed=true;u.minis.forEach((m,i)=>{m.dead=false;m.wounds=0;m.x=10+i*1.2;m.y=10+(+k.slice(1))*3});u.order={rank:'Corps',faceup:true}}
 const uid=S.players[0].units[0],U=S.units[uid];const progs=ups.slice(1);const ex=progs.filter(()=>rnd()<0.6);U.upx={};ex.forEach(i=>U.upx[NM(i)]='x');
 S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid,actions:0,done:[],suppressed:false,needRally:false};
 const r=E.apply(D,S,{t:'endActivation',p:0,uid});if(r.error){chk('error '+r.error,false);continue}
 let st=r.state;const top=st.pend&&st.pend.find(p=>p.eff==='tmReady');tick('ex'+Math.min(ex.length,2));
 if(ex.length===0){chk('it'+it+' sin agotadas: sin decisión',!top);continue}
 if(ex.length===1){chk('it'+it+' 1 agotada: se endereza sola',!top&&!st.units[uid].upx[NM(ex[0])]);continue}
 chk('it'+it+' '+ex.length+' agotadas: el jugador elige (decisión tmReady)',!!top);if(!top)continue;
 chk('it'+it+' opciones = agotadas + skip',[...top.opts].sort().join()===[...ex.map(NM),'skip'].sort().join());
 const pick=rnd()<0.2?'skip':NM(ex[Math.floor(rnd()*ex.length)]);const rr=E.apply(D,st,{t:'decide',p:0,choice:pick});if(rr.error){chk('decide '+rr.error,false);continue}
 const u2=rr.state.units[uid];tick(pick==='skip'?'skip':'elige');
 for(const i of ex){const should=NM(i)!==pick;chk('it'+it+' '+NM(i)+' agotada esperada '+should+' (elegida '+pick+')',(u2.upx[NM(i)]==='x')===should)}}
for(const k of ['ex0','ex1','ex2','skip','elige'])chk('cobertura '+k,(cnt[k]||0)>20);
console.log('ORÁCULO 783 (Tyrannical Taskmaster):',nchk,'comprobaciones',JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,8).forEach(v=>console.log(v))
