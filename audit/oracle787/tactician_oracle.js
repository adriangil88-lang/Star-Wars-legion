// 
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),CF=require(J+'cardfx.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let seed=13572468;const rnd=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
// Territorio esperado desde la carta de mapa (convención de oráculo 7: jugador 0 en la mitad de y pequeña)
const bTop=name=>{const m=D.maps[name];let sy=0,n=0;m.t.forEach((r,j)=>{for(const c of r)if(c==='B'){sy+=j*3+1.5;n++}});return n?sy/n<m.H/2:true};
const rawCell=(name,x,y,blue)=>{const m=D.maps[name];const flip=(blue===0)!==bTop(name);const X=flip?m.W-x:x,Y=flip?m.H-y:y;const i=Math.min(Math.max(Math.floor(X/3),0),m.t[0].length-1),j=Math.min(Math.max(Math.floor(Y/3),0),m.t.length-1);return m.t[j][i]};
const allied=(name,x,y,p,blue)=>{const c=rawCell(name,x,y,blue);return c!=='.'&&((c==='B')===(p===blue))};
// UNORTHODOX TACTICIAN: «At the start of this unit's Activation, roll 3 red defense dice. For each block or surge result, choose a different allied unit within Range 3. Each chosen unit gains 1 Aim token.»
// Dado rojo de defensa: 3 block, 1 surge, 2 blancos (6 caras). Range 3 = 18".
const GEO=require(J+'geometry.js');
let nrun=0;
for(let it=0;it<500;it++){const arm=(f,ids,ups)=>({faction:f,units:ids.map((id,j)=>({id,upgrades:j===0?[76]:[]})),hand:[]});
 const na=1+Math.floor(rnd()*4);const S=E.newGame(D,[arm('Rebel',[15,...Array(na).fill(3)],[]),arm('Empire',[60],[])],3,{});S.format='standard';S.round=2;S.rng=Math.floor(rnd()*4294967296);
 const ids=S.players[0].units;const tid=ids[0];const T=S.units[tid];
 for(const k in S.units){const u=S.units[k];u.deployed=true;u.minis.forEach(m=>{m.dead=false;m.ang=0});}
 T.minis.forEach((m,i)=>{m.x=30+i;m.y=18});
 const rT=GEO.baseShape(GEO.baseKey(D.units[T.def]),0,0,0);
 let skip=false;const near=[];
 ids.slice(1).forEach(k=>{const u=S.units[k];const dist=[3,9,15,17,22,30][Math.floor(rnd()*6)];const a=rnd()*6.28;u.minis.forEach((m,i)=>{m.x=30+Math.cos(a)*dist+i*0.3;m.y=18+Math.sin(a)*dist;m.dead=false});
  // hueco ≈ distancia de centros − radios (aprox.), se excluyen casos cerca de 18"
  const rA=GEO.baseShape(GEO.baseKey(D.units[u.def]),0,0,0);const rr=(s=>s.r!==undefined?s.r:Math.max(...(s.pts||[[1,0]]).map(p=>Math.hypot(p[0],p[1]))))
  const gap=dist-rr(rT)-rr(rA);if(Math.abs(gap-18)<2.5)skip=true;if(gap<=18)near.push(k)});
 if(skip)continue;
 S.units[S.players[1].units[0]].deployed=true;S.units[S.players[1].units[0]].minis.forEach((m,i)=>{m.x=60;m.y=30});
 T.order={rank:'Heavy',faceup:true};S.phase='activation';S.sub='choose';S.turn=0;S.lastPass=[false,false];
 const r=E.apply(D,S,{t:'activate',p:0,uid:tid});if(r.error){chk('activate error '+r.error,false);continue}nrun++;
 const ev=r.events.find(e=>e.t==='upfx'&&e.up==='Unorthodox Tactician');chk('it'+it+' evento de dados',!!ev);if(!ev)continue;
 const faces=ev.txt.replace('dados ','').split(', ');chk('it'+it+' 3 dados',faces.length===3);
 const n=faces.filter(f=>f==='block'||f==='surge').length;tick('n'+n);
 const top=r.state.pend&&r.state.pend.find(p=>p.eff==='cmdPick');
 const expMax=Math.min(n,near.length);
 if(expMax===0){chk('it'+it+' sin resultados/aliados: sin decisión (n='+n+', cercanos '+near.length+')',!top);continue}
 chk('it'+it+' decisión cmdPick (n='+n+', cercanos '+near.length+')',!!top);if(!top)continue;tick('pick');
 chk('it'+it+' candidatos '+top.cand+' esperados '+near,[...top.cand].sort().join()===[...near].sort().join());
 chk('it'+it+' elige exactamente '+expMax+' (min '+top.min+' max '+top.max+')',top.min===expMax&&top.max===expMax);
 const rr=E.apply(D,r.state,{t:'decide',p:0,uids:top.cand.slice(0,expMax)});if(rr.error){chk('decide '+rr.error,false);continue}
 for(const k of top.cand.slice(0,expMax))chk('it'+it+' '+k+' gana 1 Aim',(rr.state.units[k].tokens.aim||0)===1)}
for(const k of ['n0','n1','n2','n3','pick'])chk('cobertura '+k,(cnt[k]||0)>5);
console.log('ORÁCULO 787 (Unorthodox Tactician):',nchk,'comprobaciones',JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,8).forEach(v=>console.log(v))
