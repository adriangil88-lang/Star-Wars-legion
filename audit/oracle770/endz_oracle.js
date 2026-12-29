// ORÁCULO 770 (bono de Payload y Cauldron: una Supresión menos al quitar fichas)
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),Mission=require(J+'mission.js'),Geo=require(J+'geometry.js');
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
const place=(S,poi,uids,rnd2)=>{const info={skip:false};const rb=27/2/25.4;
 for(const uid of uids){const u=S.units[uid],r=rnd2(),dn=rnd2()<0.5?1.8:4.2,df=rnd2()<0.5?6.5:5.0;
  if(r<0.75){const k=Math.floor(rnd2()*poi.length),a=rnd2()*6.28;put(S,uid,poi[k].x+Math.cos(a)*dn,poi[k].y+Math.sin(a)*dn)}else if(r<0.9){const k=Math.floor(rnd2()*poi.length),a=rnd2()*6.28;put(S,uid,poi[k].x+Math.cos(a)*df,poi[k].y+Math.sin(a)*df)}else put(S,uid,1+rnd2()*3,1+rnd2()*3)}
 return rb};
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
// (a) PAYLOAD: 2 VP por cada Bomb Cart dentro de Territorio enemigo (tras recolocar), solo desde la 2.ª ronda
for(let it=0;it<300;it++){const blue=it%2;const S=mkS('PAYLOAD',blue);S.round=it%6===0?1:2+(it%3);const poi=S.mission.poi;poi.forEach(q=>{if(rnd()<0.85){q.x=3+rnd()*66;q.y=3+rnd()*30}});if(it%11===0&&poi[0])poi[0].destroyed=true;
 const exp=[0,0];if(S.round>=2)for(const p of [0,1])poi.forEach(q=>{if(!q.destroyed&&terrX('PAYLOAD',q,p,blue)==='enemy')exp[p]+=2});
 const bef=S.vp.slice();Mission.payloadBonus(D,S,[]);const got=[S.vp[0]-bef[0],S.vp[1]-bef[1]];tick('pay');if(exp[0]+exp[1]>0)tick('pay+');
 chk('Payload it'+it+' ronda '+S.round+' bono '+got+' esperado '+exp,got[0]===exp[0]&&got[1]===exp[1])}
// (b) CAULDRON: unidades que Contestan un Waypoint quitan 1 Supresión menos en la Fase Final
for(let it=0;it<300;it++){const blue=it%2;const S=mkS('CAULDRON',blue);S.round=2+(it%2);S.vp=[0,0];const poi=S.mission.poi,uids=Object.keys(S.units);
 place(S,poi,uids,rnd);const rb=27/2/25.4;let skip=false;const sup={};
 for(const uid of uids){const u=S.units[uid];u.tokens.suppression=Math.floor(rnd()*4);if(rnd()<0.1)u.tokens.suppression=9;sup[uid]=u.tokens.suppression;u.order={faceup:false,rank:D.units[u.def].rank}}
 const contests=uid=>{const u=S.units[uid];if(sup[uid]>=9)return false;const m=u.minis.find(m=>!m.dead);return poi.some(q=>{const g=dist(m,q)-rb-1;if(Math.abs(g-3)<0.12)skip=true;return g<=3})};
 const c={};for(const uid of uids)c[uid]=contests(uid);if(skip)continue;
 S.phase='end3';E.endPhase3(S,D,[]);tick('cau');
 for(const uid of uids){const exp=Math.max(0,sup[uid]-(c[uid]?0:1));const got=S.units[uid].tokens.suppression;if(c[uid]&&sup[uid]>0)tick('cau+');
  chk('Cauldron it'+it+' '+uid+' contesta='+c[uid]+' Supresión '+sup[uid]+'→'+got+' esperado '+exp,got===exp)}}
for(const k of ['pay','pay+','cau','cau+'])chk('cobertura '+k,(cnt[k]||0)>20);
console.log('ORÁCULO 770 (Payload bono, Cauldron Supresión):',nchk,'comprobaciones',JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,8).forEach(v=>console.log(v))
