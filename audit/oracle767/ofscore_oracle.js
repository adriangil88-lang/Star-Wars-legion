// ORÁCULO 767 (puntuación OUTFLANK en la Fase Final)
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),Mission=require(J+'mission.js'),Geo=require(J+'geometry.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let seed=13572468;const rnd=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
const mkS=(blue)=>{const arm=f=>({faction:f,units:[60,60,60,60,60].map(id=>({id,upgrades:[]})),hand:[]});const S=E.newGame(D,[arm('Empire'),arm('Empire')],3,{});S.format='standard';S.blue=blue;S.round=2;S.mission=Mission.setup(D,S,rnd,'OUTFLANK',false);for(const k in S.units){S.units[k].deployed=true;S.units[k].minis.forEach((m,i)=>{m.x=2+i*1.2;m.y=2;m.ang=0;m.dead=false})}return S};
const put=(S,uid,x,y)=>{S.units[uid].minis.forEach((m,i)=>{m.x=x+i*0.0;m.y=y;m.ang=0});S.units[uid].minis.slice(1).forEach(m=>{m.dead=true})};
for(let it=0;it<600;it++){const blue=it%2;const S=mkS(blue);S.round=it%7===0?1:2+(it%3);const poi=S.mission.poi;const uids=Object.keys(S.units);
 // asignación aleatoria: cada unidad a un flag (cerca: dist 1.8, o lejos)
 const at={};const fl=[[],[]];const vg=[[],[]];
 for(const uid of uids){const u=S.units[uid];const r=rnd();const dn=rnd()<0.5?1.8:4.2,df=rnd()<0.5?6.5:5.0;u.vanguard=rnd()<0.5;if(r<0.7){const k=Math.floor(rnd()*poi.length);const ang=rnd()*6.28;put(S,uid,poi[k].x+Math.cos(ang)*dn,poi[k].y+Math.sin(ang)*dn);at[uid]=k}else if(r<0.85){const k=Math.floor(rnd()*poi.length);const ang=rnd()*6.28;put(S,uid,poi[k].x+Math.cos(ang)*df,poi[k].y+Math.sin(ang)*df)}else put(S,uid,1+rnd()*3,1+rnd()*3);
  // si cae a >Half-Range de todos
  }
 // Pánico: supresión alta en algunas unidades (no contestan)
 for(const uid of uids){if(rnd()<0.15){S.units[uid].tokens.suppression=9}}
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const contest=(uid,q)=>{const u=S.units[uid];if(u.tokens.suppression>=9)return false;const m=u.minis.find(m=>!m.dead);const rb=27/2/25.4;return dist(m,q)-rb-1<=3.0};
 const cont=poi.map(q=>[0,1].map(p=>uids.filter(id=>S.units[id].owner===p&&contest(id,q))));
 const exp=[0,0];
 if(S.round>=2)for(const p of [0,1]){let n=0;const vgs=new Set();poi.forEach((q,k)=>{if(cont[k][p].length>cont[k][1-p].length){n++;cont[k][p].forEach(id=>{if(S.units[id].vanguard)vgs.add(id)})}});exp[p]=n+(vgs.size>=2?1:0)}
 const bef=S.vp.slice();Mission.scoreEndPhase(D,S,[]);const got=[S.vp[0]-bef[0],S.vp[1]-bef[1]];tick('esc');if(exp[0]+exp[1]>0)tick('pos');if(S.round<2)tick('r1');
 const nearEdge=poi.some((q,k)=>uids.some(id=>{const m=S.units[id].minis.find(m=>!m.dead);const d=dist(m,q);return Math.abs(d-1-27/2/25.4-3)<0.15}));if(nearEdge)continue;
 chk('it'+it+' ronda '+S.round+' VP '+got+' esperado '+exp,got[0]===exp[0]&&got[1]===exp[1])}
for(const k of ['esc','pos','r1'])chk('cobertura '+k,(cnt[k]||0)>0);
console.log('ORÁCULO 767 (OUTFLANK puntuación):',nchk,'comprobaciones',JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,8).forEach(v=>console.log(v))
