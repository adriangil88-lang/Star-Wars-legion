// 
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),CF=require(J+'cardfx.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let seed=13572468;const rnd=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
// Territorio esperado desde la carta de mapa (convención de oráculo 7: jugador 0 en la mitad de y pequeña)
const bTop=name=>{const m=D.maps[name];let sy=0,n=0;m.t.forEach((r,j)=>{for(const c of r)if(c==='B'){sy+=j*3+1.5;n++}});return n?sy/n<m.H/2:true};
const rawCell=(name,x,y,blue)=>{const m=D.maps[name];const flip=(blue===0)!==bTop(name);const X=flip?m.W-x:x,Y=flip?m.H-y:y;const i=Math.min(Math.max(Math.floor(X/3),0),m.t[0].length-1),j=Math.min(Math.max(Math.floor(Y/3),0),m.t.length-1);return m.t[j][i]};
const allied=(name,x,y,p,blue)=>{const c=rawCell(name,x,y,blue);return c!=='.'&&((c==='B')===(p===blue))};
// WAXER: «Add 1 Waxer miniature... Once per Turn, when a miniature in this unit is defeated, after the effect is resolved, this unit gains 1 Surge token.»
const AT=require(J+'attack.js');
const mk=()=>{const arm=(f,ids,up)=>({faction:f,units:ids.map(id=>({id,upgrades:up}) ),hand:[]});const S=E.newGame(D,[arm('Republic',[244,244],[55]),arm('Empire',[60],[])],3,{});for(const k in S.units){const u=S.units[k];u.deployed=true;u.minis.forEach((m,i)=>{m.dead=false;m.wounds=0;m.x=10+i;m.y=10})}return S};
for(let it=0;it<300;it++){const S=mk();const uid=S.players[0].units[0];const U=S.units[uid];U.tokens.surge=0;U.waxUsed=false;
 const ev=[];if(rnd()<0.5)ev.push({t:'down',unit:uid,fake:true}); // un 'down' viejo de un Turno anterior en el mismo ev
 const n0=U.minis.length;let used=false,exp=0;
 for(let step=0;step<8&&!U.defeated;step++){
  if(rnd()<0.3){U.waxUsed=false;used=false} // nuevo Turno
  const dead0=U.minis.filter(m=>m.dead).length,s0=U.tokens.surge||0;
  const w=rnd()<0.3?0:1+Math.floor(rnd()*2);AT.woundUnit(D,U,w,ev,uid,null);
  const dead1=U.minis.filter(m=>m.dead).length;const killed=dead1>dead0;const defeated=U.defeated;
  const expG=(killed&&!used&&!defeated)?1:0;if(killed&&!defeated)used=true;tick(killed?'kill':'nokill');if(killed&&expG===0)tick('kill-sin');
  const g=(U.tokens.surge||0)-s0;chk('it'+it+' paso'+step+' heridas '+w+' derrotadas '+(dead1-dead0)+' surge ganado '+g+' esperado '+expG,g===expG)}}
for(const k of ['kill','nokill','kill-sin'])chk('cobertura '+k,(cnt[k]||0)>5);
console.log('ORÁCULO 778 (Waxer):',nchk,'comprobaciones',JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,8).forEach(v=>console.log(v))
