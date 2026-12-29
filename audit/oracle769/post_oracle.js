// ORÁCULO 769 (decisiones tras puntuar: recolocación de Priority Targets y Bomb Carts, fichas Intel de Intercept Signals)
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),Mission=require(J+'mission.js'),Geo=require(J+'geometry.js'),CF=require(J+'cardfx.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let seed=13572468;const rnd=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
// Territorio esperado desde la carta de mapa (convención de oráculo 7: jugador 0 en la mitad de y pequeña)
const bTop=name=>{const m=D.maps[name];let sy=0,n=0;m.t.forEach((r,j)=>{for(const c of r)if(c==='B'){sy+=j*3+1.5;n++}});return n?sy/n<m.H/2:true};
const rawCell=(name,x,y,blue)=>{const m=D.maps[name];const flip=(blue===0)!==bTop(name);const X=flip?m.W-x:x,Y=flip?m.H-y:y;const i=Math.min(Math.max(Math.floor(X/3),0),m.t[0].length-1),j=Math.min(Math.max(Math.floor(Y/3),0),m.t.length-1);return m.t[j][i]};
const allied=(name,x,y,p,blue)=>{const c=rawCell(name,x,y,blue);return c!=='.'&&((c==='B')===(p===blue))};
const mkS=(name,blue)=>{const arm=f=>({faction:f,units:[60,60,60,60,60,60].map(id=>({id,upgrades:[]})),hand:[]});const S=E.newGame(D,[arm('Empire'),arm('Empire')],3,{});S.format='standard';S.blue=blue;S.round=2;S.mission=Mission.setup(D,S,rnd,name,false);for(const k in S.units){S.units[k].deployed=true;S.units[k].minis.forEach((m,i)=>{m.x=2+i*1.2;m.y=2;m.ang=0;m.dead=false})}return S};
const put=(S,uid,x,y)=>{S.units[uid].minis.forEach((m,i)=>{m.x=x;m.y=y;m.ang=0});S.units[uid].minis.slice(1).forEach(m=>{m.dead=true})};
const cellsOf=(name,q,blue)=>{const set=new Set();for(let i=0;i<24;i++)for(let j=0;j<12;j++){const cx=Math.max(i*3,Math.min(q.x,i*3+3)),cy=Math.max(j*3,Math.min(q.y,j*3+3));if(Math.hypot(cx-q.x,cy-q.y)<1)set.add(rawCell(name,i*3+1.5,j*3+1.5,blue))}return [...set]};
const terrX=(name,q,p,blue)=>{const cs=cellsOf(name,q,blue),col=p===blue?'B':'R';if(cs.includes(col))return 'ally';if(cs.some(x=>x!=='.'))return 'enemy';return 'contested'};
const NAMES=['SHIFTING PRIORITIES','PAYLOAD','INTERCEPT SIGNALS'];
for(const name of NAMES)for(let it=0;it<260;it++){const blue=it%2;const S=mkS(name,blue);S.round=it%8===0?1:2+(it%3);const poi=S.mission.poi,uids=Object.keys(S.units);S.pend=[];if(name==='PAYLOAD')poi.forEach(q=>{if(rnd()<0.8){q.x=3+rnd()*66;q.y=3+rnd()*30}});
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 for(const uid of uids){const u=S.units[uid],r=rnd();const dn=rnd()<0.5?1.8:4.2,df=rnd()<0.5?6.5:5.0;u.intel=rnd()<0.3;
  if(r<0.75){const k=Math.floor(rnd()*poi.length),a=rnd()*6.28;put(S,uid,poi[k].x+Math.cos(a)*dn,poi[k].y+Math.sin(a)*dn)}else if(r<0.9){const k=Math.floor(rnd()*poi.length),a=rnd()*6.28;put(S,uid,poi[k].x+Math.cos(a)*df,poi[k].y+Math.sin(a)*df)}else put(S,uid,1+rnd()*3,1+rnd()*3);
  if(rnd()<0.12)u.tokens.suppression=9}
 const rb=27/2/25.4;let skip=false;
 const contest=(uid,q)=>{const u=S.units[uid];if(u.tokens.suppression>=9)return false;const m=u.minis.find(m=>!m.dead);const g=dist(m,q)-rb-1;if(Math.abs(g-3)<0.12)skip=true;return g<=3};
 const cont=poi.map(q=>[0,1].map(p=>uids.filter(id=>S.units[id].owner===p&&contest(id,q))));
 const sec=cont.map(c=>c[0].length>c[1].length?0:c[1].length>c[0].length?1:null);
 if(skip)continue;
 const expP=[];const expI=[];
 if(S.round>=2&&name!=='INTERCEPT SIGNALS'){const L=[[],[]];poi.forEach((q,k)=>{const w=sec[k];if(w===null)return;if(name==='SHIFTING PRIORITIES')L[1-w].push(q.id);else if(terrX(name,q,w,blue)!=='enemy')L[w].push(q.id)});
  const ps=[blue,1-blue],n=Math.max(L[0].length,L[1].length);for(let i=0;i<n;i++)for(const p of ps)if(L[p][i])expP.push(p+':'+L[p][i])}
 if(name==='INTERCEPT SIGNALS')for(const p of [blue,1-blue]){const room=2-uids.filter(id=>S.units[id].owner===p&&S.units[id].intel).length;if(room<=0)continue;const cand=new Set();poi.forEach((q,k)=>{if(sec[k]===p)cont[k][p].forEach(id=>{if(!S.units[id].intel)cand.add(id)})});if(cand.size)expI.push(p+':'+[...cand].sort().join(',')+':'+Math.min(room,cand.size))}
 CF.primaryAfter(D,S,{},[]);
 const gotP=S.pend.filter(x=>x.eff==='poiMove').map(x=>x.p+':'+x.data.poi),gotI=S.pend.filter(x=>x.eff==='intelGain').map(x=>x.p+':'+[...x.cand].sort().join(',')+':'+x.max);
 tick(name);if(expP.length||expI.length)tick('pos_'+name);
 chk(name+' it'+it+' ronda '+S.round+' recolocaciones '+gotP+' esperado '+expP,JSON.stringify(gotP.map(x=>x.split(':')[0]))===JSON.stringify(expP.map(x=>x.split(':')[0]))&&JSON.stringify([...gotP].sort())===JSON.stringify([...expP].sort()));
 chk(name+' it'+it+' ronda '+S.round+' Intel '+gotI+' esperado '+expI,JSON.stringify(gotI)===JSON.stringify(expI))}
for(const n of NAMES){chk('cobertura '+n,(cnt[n]||0)>50);chk('cobertura pos '+n,(cnt['pos_'+n]||0)>20)}
console.log('ORÁCULO 769 (decisiones post-puntuación):',nchk,'comprobaciones',JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,8).forEach(v=>console.log(v))
