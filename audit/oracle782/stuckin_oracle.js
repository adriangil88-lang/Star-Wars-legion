// 
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),Mission=require(J+'mission.js'),Geo=require(J+'geometry.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let seed=13572468;const rnd=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
// Territorio esperado desde la carta de mapa (convención de oráculo 7: jugador 0 en la mitad de y pequeña)
const bTop=name=>{const m=D.maps[name];let sy=0,n=0;m.t.forEach((r,j)=>{for(const c of r)if(c==='B'){sy+=j*3+1.5;n++}});return n?sy/n<m.H/2:true};
const rawCell=(name,x,y,blue)=>{const m=D.maps[name];const flip=(blue===0)!==bTop(name);const X=flip?m.W-x:x,Y=flip?m.H-y:y;const i=Math.min(Math.max(Math.floor(X/3),0),m.t[0].length-1),j=Math.min(Math.max(Math.floor(Y/3),0),m.t.length-1);return m.t[j][i]};
const allied=(name,x,y,p,blue)=>{const c=rawCell(name,x,y,blue);return c!=='.'&&((c==='B')===(p===blue))};
const mkS=(name,blue)=>{const arm=f=>({faction:f,units:[60,60,60,60,60,60].map(id=>({id,upgrades:[63]})),hand:[]});const S=E.newGame(D,[arm('Empire'),arm('Empire')],3,{});S.format='standard';S.blue=blue;S.round=2;S.mission=Mission.setup(D,S,rnd,name,false);for(const k in S.units){S.units[k].deployed=true;S.units[k].minis.forEach((m,i)=>{m.x=2+i*1.2;m.y=2;m.ang=0;m.dead=false})}return S};
const put=(S,uid,x,y)=>{S.units[uid].minis.forEach((m,i)=>{m.x=x;m.y=y;m.ang=0});S.units[uid].minis.slice(1).forEach(m=>{m.dead=true})};
const cellsOf=(name,q,blue)=>{const set=new Set();for(let i=0;i<24;i++)for(let j=0;j<12;j++){const cx=Math.max(i*3,Math.min(q.x,i*3+3)),cy=Math.max(j*3,Math.min(q.y,j*3+3));if(Math.hypot(cx-q.x,cy-q.y)<1)set.add(rawCell(name,i*3+1.5,j*3+1.5,blue))}return [...set]};
// STUCK IN: «At the end of this unit's Activation, if it is Contesting 1 or more POIs, this unit gains 1 Dodge token.»
const rb=27/2/25.4;const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const MISS=['BREAKTHROUGH','CONTACT, CONTACT!','SHIFTING PRIORITIES','INTERCEPT SIGNALS','CAULDRON'];
for(let it=0;it<500;it++){const name=MISS[it%5],blue=it%2;const S=mkS(name,blue);S.rng=Math.floor(rnd()*4294967296);S.round=2;const poi=S.mission.poi;const uids=Object.keys(S.units);
 const uid=S.players[rnd()<0.5?0:1].units[0];const u=S.units[uid];
 const k=Math.floor(rnd()*poi.length),a=rnd()*6.28,dn=[1.8,2.8,4.2,5.0,6.5,9][Math.floor(rnd()*6)];put(S,uid,poi[k].x+Math.cos(a)*dn,poi[k].y+Math.sin(a)*dn);
 if(rnd()<0.2)u.tokens.suppression=9;
 let skip=false;const m=u.minis.find(m=>!m.dead);
 // contacto con cualquier POI (independiente del motor): hueco entre la base del líder y el círculo del POI ≤ 3
 let cont=false;for(const q of poi){const g=dist(m,q)-rb-1;if(Math.abs(g-3)<0.12)skip=true;if(g<=3&&u.tokens.suppression<9)cont=true}
 if(skip)continue;
 // otras unidades: para que el empate no cambie nada se dejan lejos
 for(const id of uids)if(id!==uid)put(S,id,1+rnd()*3,1+rnd()*3);
 const has=rnd()<0.7;if(!has)u.upgrades=[];for(const id of uids)if(id!==uid){S.units[id].order={rank:'Corps',faceup:true};S.units[id].activated=false}
 u.tokens.dodge=0;S.phase='activation';S.sub='acting';S.turn=u.owner;S.cur={uid,actions:0,done:[],suppressed:false,needRally:false};
 const r=E.apply(D,S,{t:'endActivation',p:u.owner,uid});if(r.error){chk('error '+r.error,false);continue}
 let st=r.state,g=0;while(st.pend&&st.pend.length&&g++<20){const t=st.pend[0];const rr=E.apply(D,st,{t:'decide',p:t.p,choice:(t.opts||[])[0]});if(rr.error)break;st=rr.state}
 const evs=[...(r.events||[])];const got=evs.filter(e=>e.t==='upfx'&&e.up==='Stuck In'&&e.unit===uid).length;const dg=st.units[uid].tokens.dodge||0;const ex=(cont&&has)?1:0;tick(ex?'con':'sin');chk(name+' it'+it+' ficha Dodge '+dg+' esperado '+ex+' (ronda '+st.round+')',dg===ex);
 chk(name+' it'+it+' dist '+dn.toFixed(1)+' panico '+(u.tokens.suppression>=9)+' eventos Stuck In '+got+' esperado '+ex,got===ex)}
for(const k of ['con','sin'])chk('cobertura '+k,(cnt[k]||0)>50);
console.log('ORÁCULO 782 (Stuck In):',nchk,'comprobaciones',JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,8).forEach(v=>console.log(v))
