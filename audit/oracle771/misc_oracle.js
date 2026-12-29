// ORÁCULO 771 (Recover the Research, Bunker Assault, Close the Pocket)
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),Mission=require(J+'mission.js'),Geo=require(J+'geometry.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let seed=13572468;const rnd=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
// Territorio esperado desde la carta de mapa (convención de oráculo 7: jugador 0 en la mitad de y pequeña)
const bTop=name=>{const m=D.maps[name];let sy=0,n=0;m.t.forEach((r,j)=>{for(const c of r)if(c==='B'){sy+=j*3+1.5;n++}});return n?sy/n<m.H/2:true};
const rawCell=(name,x,y,blue)=>{const m=D.maps[name];const flip=(blue===0)!==bTop(name);const X=flip?m.W-x:x,Y=flip?m.H-y:y;const i=Math.min(Math.max(Math.floor(X/3),0),m.t[0].length-1),j=Math.min(Math.max(Math.floor(Y/3),0),m.t.length-1);return m.t[j][i]};
const allied=(name,x,y,p,blue)=>{const c=rawCell(name,x,y,blue);return c!=='.'&&((c==='B')===(p===blue))};
const mkS=(name,blue)=>{const arm=f=>({faction:f,units:[60,69,73,61,69,60].map(id=>({id,upgrades:[]})),hand:[]});const S=E.newGame(D,[arm('Empire'),arm('Empire')],3,{});S.format='standard';S.blue=blue;S.round=2;S.mission=Mission.setup(D,S,rnd,name,false);for(const k in S.units){S.units[k].deployed=true;S.units[k].minis.forEach((m,i)=>{m.x=2+i*1.2;m.y=2;m.ang=0;m.dead=false})}return S};
const put=(S,uid,x,y)=>{S.units[uid].minis.forEach((m,i)=>{m.x=x;m.y=y;m.ang=0});S.units[uid].minis.slice(1).forEach(m=>{m.dead=true})};
const cellsOf=(name,q,blue)=>{const set=new Set();for(let i=0;i<24;i++)for(let j=0;j<12;j++){const cx=Math.max(i*3,Math.min(q.x,i*3+3)),cy=Math.max(j*3,Math.min(q.y,j*3+3));if(Math.hypot(cx-q.x,cy-q.y)<1)set.add(rawCell(name,i*3+1.5,j*3+1.5,blue))}return [...set]};
const terrX=(name,q,p,blue)=>{const cs=cellsOf(name,q,blue),col=p===blue?'B':'R';if(cs.includes(col))return 'ally';if(cs.some(x=>x!=='.'))return 'enemy';return 'contested'};
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);const rb=27/2/25.4;
const NAMES=['RECOVER THE RESEARCH','BUNKER ASSAULT','CLOSE THE POCKET'];
// (0) Propietario de los Bunkers: los 2 más lejanos del Territorio aliado de un jugador son enemigos de ese jugador
for(const blue of [0,1]){const S=mkS('BUNKER ASSAULT',blue);const poi=S.mission.poi;
 const dT=(p,q)=>{let best=1e9;for(let i=0;i<24;i++)for(let j=0;j<12;j++){if(rawCell('BUNKER ASSAULT',i*3+1.5,j*3+1.5,blue)!==(p===blue?'B':'R'))continue;const cx=Math.max(i*3,Math.min(q.x,i*3+3)),cy=Math.max(j*3,Math.min(q.y,j*3+3));best=Math.min(best,Math.hypot(cx-q.x,cy-q.y))}return best};
 const enemyOf=[0,1].map(p=>{const r=poi.map((q,k)=>({k,d:dT(p,q)})).sort((a,b)=>b.d-a.d);return new Set([r[0].k,r[1].k])});
 poi.forEach((q,k)=>{const eb=enemyOf[blue].has(k),er=enemyOf[1-blue].has(k);tick('own');chk('Bunker '+k+' blue='+blue+' propietario '+q.owner+' (enemigo de azul='+eb+', de rojo='+er+')',eb!==er&&q.owner===(eb?1-blue:blue))})}
for(const name of NAMES)for(let it=0;it<260;it++){const blue=it%2;const S=mkS(name,blue);S.round=it%8===0?1:2+(it%3);S.vp=[0,0];const poi=S.mission.poi,uids=Object.keys(S.units);
 if(name==='BUNKER ASSAULT')poi.forEach(q=>{q.wounds=Math.floor(rnd()*3);if(rnd()<0.1)q.destroyed=true});
 for(const uid of uids){const u=S.units[uid],r=rnd();const dn=rnd()<0.5?1.8:4.2,df=rnd()<0.5?6.5:5.0;
  if(r<0.75){const k=Math.floor(rnd()*poi.length),a=rnd()*6.28;put(S,uid,poi[k].x+Math.cos(a)*dn,poi[k].y+Math.sin(a)*dn)}else if(r<0.9){const k=Math.floor(rnd()*poi.length),a=rnd()*6.28;put(S,uid,poi[k].x+Math.cos(a)*df,poi[k].y+Math.sin(a)*df)}else put(S,uid,1+rnd()*3,1+rnd()*3);
  if(rnd()<0.12)u.tokens.suppression=9}
 let skip=false;const contest=(uid,q)=>{const u=S.units[uid];if(u.tokens.suppression>=9)return false;const m=u.minis.find(m=>!m.dead);const g=dist(m,q)-rb-1;if(Math.abs(g-3)<0.12)skip=true;return g<=3};
 const live0=poi.filter(q=>!q.destroyed);const cont=poi.map(q=>[0,1].map(p=>uids.filter(id=>S.units[id].owner===p&&contest(id,q))));
 const sec=cont.map(c=>c[0].length>c[1].length?0:c[1].length>c[0].length?1:null);
 if(skip)continue;
 const exp=[0,0];const wnd=poi.map(q=>q.wounds||0);const dstr=[0,0];const destroyedAfter=poi.map(q=>!!q.destroyed);
 if(S.round>=2){
  if(name==='RECOVER THE RESEARCH')for(const p of [0,1]){const k=poi.filter((q,i)=>cont[i][p].length>0).length;exp[p]=k>=4?3:k===3?2:k===2?1:0}
  if(name==='CLOSE THE POCKET')for(const p of [0,1]){const cx=36,cy=18;let ci=0,bd=1e9;poi.forEach((q,i)=>{const d=Math.hypot(q.x-cx,q.y-cy);if(d<bd){bd=d;ci=i}});poi.forEach((q,i)=>{if(sec[i]===p)exp[p]+=i===ci?2:1})}
  if(name==='BUNKER ASSAULT'){for(const p of [blue,1-blue])poi.forEach((q,i)=>{if(destroyedAfter[i]||q.owner===p)return;if(sec[i]!==p)return;let w=1;if(cont[i][p].some(id=>['Commander','Operative','Special Forces'].includes(D.units[S.units[id].def].rank)))w++;wnd[i]+=w});
   poi.forEach((q,i)=>{if(!destroyedAfter[i]&&wnd[i]>=3){destroyedAfter[i]=true;dstr[1-q.owner]++}});
   for(const p of [0,1]){exp[p]=poi.filter((q,i)=>!destroyedAfter[i]&&sec[i]===p).length+3*dstr[p]}}}
 const bef=S.vp.slice();Mission.scoreEndPhase(D,S,[]);const got=[S.vp[0]-bef[0],S.vp[1]-bef[1]];tick(name);if(exp[0]+exp[1]>0)tick('pos_'+name);
 chk(name+' it'+it+' blue='+blue+' ronda '+S.round+' VP '+got+' esperado '+exp,got[0]===exp[0]&&got[1]===exp[1]);
 if(name==='BUNKER ASSAULT'&&S.round>=2){tick('wnd');chk('Bunker heridas it'+it+' '+poi.map(q=>q.wounds)+' esperado '+wnd+' destruidos '+poi.map(q=>!!q.destroyed)+' esperado '+destroyedAfter,poi.every((q,i)=>(destroyedAfter[i]?!!q.destroyed:(q.wounds||0)===wnd[i]&&!q.destroyed)))}}
for(const n of NAMES){chk('cobertura '+n,(cnt[n]||0)>50);chk('cobertura pos '+n,(cnt['pos_'+n]||0)>20)}chk('cobertura wnd',(cnt.wnd||0)>50);chk('cobertura own',(cnt.own||0)>=8);
console.log('ORÁCULO 771 (misiones restantes):',nchk,'comprobaciones',JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,8).forEach(v=>console.log(v))
