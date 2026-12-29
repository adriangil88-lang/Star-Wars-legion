const GEO=require('/home/claude/star-wars-legion/js/geometry.js');
// 
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),CF=require(J+'cardfx.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let seed=13572468;const rnd=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
// Territorio esperado desde la carta de mapa (convención de oráculo 7: jugador 0 en la mitad de y pequeña)
const bTop=name=>{const m=D.maps[name];let sy=0,n=0;m.t.forEach((r,j)=>{for(const c of r)if(c==='B'){sy+=j*3+1.5;n++}});return n?sy/n<m.H/2:true};
const rawCell=(name,x,y,blue)=>{const m=D.maps[name];const flip=(blue===0)!==bTop(name);const X=flip?m.W-x:x,Y=flip?m.H-y:y;const i=Math.min(Math.max(Math.floor(X/3),0),m.t[0].length-1),j=Math.min(Math.max(Math.floor(Y/3),0),m.t.length-1);return m.t[j][i]};
const allied=(name,x,y,p,blue)=>{const c=rawCell(name,x,y,blue);return c!=='.'&&((c==='B')===(p===blue))};
// STRAFING RUN: «measure from that token to any position within Range 2 of it, note the miniatures overlapped by the Range Tool. Roll 4 black dice. Each unit containing 1+ miniatures overlapped by the tool or overlapping the token gains 1 Suppression per crit and hit. Remove the token.»
const rm=27/2/25.4*0+0.5; // radio de la ficha de Aire = 0.5
const segD=(p,A,B)=>{const dx=B.x-A.x,dy=B.y-A.y,l=dx*dx+dy*dy;let t=l?((p.x-A.x)*dx+(p.y-A.y)*dy)/l:0;t=Math.max(0,Math.min(1,t));return Math.hypot(p.x-A.x-t*dx,p.y-A.y-t*dy)};
const mk=()=>{const arm=f=>({faction:f,units:[60,60,60].map(id=>({id,upgrades:[]})),hand:[]});const S=E.newGame(D,[arm('Rebel'),arm('Empire')],3,{});S.format='standard';S.round=2;S.adv=[{name:'STRAFING RUN'},{name:'STRAFING RUN'}];return S};
let used=0;
for(let it=0;it<150;it++){const S=mk();const tx=20+rnd()*30,ty=10+rnd()*20;S.objs=[{id:'air1',name:'Air Support',kind:'adv',owner:0,x:tx,y:ty,r:0.5}];S.adv[0].tokObj='air1';
 const ang=rnd()*6.2832,len=1+rnd()*11,B={x:tx+Math.cos(ang)*len,y:ty+Math.sin(ang)*len},A={x:tx,y:ty};
 const rr=[];const ids=Object.keys(S.units);
 for(const k of ids){const u=S.units[k];u.deployed=true;u.defeated=false;u.minis.forEach((m,i)=>{m.dead=false;const a2=rnd()*6.2832,d=rnd()*14;m.x=tx+Math.cos(a2)*d;m.y=ty+Math.sin(a2)*d;m.ang=0})}
 const R=D.units[S.units[ids[0]].def];
 S.pend=[{k:'place',p:0,eff:'strafeDir',r:0,c:{},data:{tok:'air1'}}];
 const radius=u=>{const sh=GEO.baseShape(GEO.baseKey(D.units[u.def]),0,0,0);return sh.r};
 const sup0={};for(const k of ids)sup0[k]=S.units[k].tokens.suppression||0;
 const exp=new Set();let edge=false;
 for(const k of ids){const u=S.units[k];const rad=radius(u);for(const m of u.minis){const dT=Math.hypot(m.x-tx,m.y-ty)-rad-0.5,dS=segD(m,A,B)-rad;if(Math.abs(dT)<0.05||Math.abs(dS-0.5)<0.05||Math.abs(dS)<0.05)edge=true;if(dT<=0||dS<=0.5)exp.add(k)}}
 if(edge)continue;
 const r=E.apply(D,S,{t:'decide',p:0,x:B.x,y:B.y});tick('run');if(r.error){chk('strafe error '+r.error,false);continue}
 const ev=(r.events||[]).find(e=>e.t==='strafe');chk('it'+it+' evento strafe',!!ev);if(!ev)continue;
 const got=new Set(ev.units);chk('it'+it+' unidades esperadas '+[...exp]+' obtenidas '+[...got],[...exp].sort().join()===[...got].sort().join());
 if(exp.size)tick('hit+');
 const n=ev.hits+ev.crits;
 for(const k of ids){const g=(r.state.units[k].tokens.suppression||0)-sup0[k];const e=exp.has(k)?n:0;chk('it'+it+' supresión '+k+' '+g+' esperado '+e,g===e)}
 chk('it'+it+' ficha retirada',!r.state.objs.some(o=>o.id==='air1'));chk('it'+it+' 4 dados negros: hits+crits ≤4 ('+n+')',n<=4);
 if(n>0)tick('supp+')}
for(const k of ['run','hit+','supp+'])chk('cobertura '+k,(cnt[k]||0)>10);
console.log('ORÁCULO 776 (Strafing Run):',nchk,'comprobaciones',JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,8).forEach(v=>console.log(v))
