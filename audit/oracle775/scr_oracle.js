// ORÁCULO 775 (Scrambled Orders: Comms Scrambler, acción Destroy y órdenes bloqueadas)
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),CF=require(J+'cardfx.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let seed=13572468;const rnd=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
// Territorio esperado desde la carta de mapa (convención de oráculo 7: jugador 0 en la mitad de y pequeña)
const bTop=name=>{const m=D.maps[name];let sy=0,n=0;m.t.forEach((r,j)=>{for(const c of r)if(c==='B'){sy+=j*3+1.5;n++}});return n?sy/n<m.H/2:true};
const rawCell=(name,x,y,blue)=>{const m=D.maps[name];const flip=(blue===0)!==bTop(name);const X=flip?m.W-x:x,Y=flip?m.H-y:y;const i=Math.min(Math.max(Math.floor(X/3),0),m.t[0].length-1),j=Math.min(Math.max(Math.floor(Y/3),0),m.t.length-1);return m.t[j][i]};
const allied=(name,x,y,p,blue)=>{const c=rawCell(name,x,y,blue);return c!=='.'&&((c==='B')===(p===blue))};
// Carta SCRAMBLED ORDERS: «Enemy units within Range 1 of 1 or more allied Comms Scramblers cannot be issued Orders. Enemy units gain [card action] Destroy Comms Scrambler (Remove an enemy Comms Scrambler within Range 1/2 from the battlefield)».
const rb=27/2/25.4;
const mk=()=>{const arm=f=>({faction:f,units:[60,60,60].map(id=>({id,upgrades:[]})),hand:[]});const S=E.newGame(D,[arm('Rebel'),arm('Empire')],3,{});S.format='standard';S.round=2;S.adv=[{name:'SCRAMBLED ORDERS'},null];
 for(const k in S.units){const u=S.units[k];u.deployed=true;u.minis.forEach((m,i)=>{m.x=60+i*1.5;m.y=30;m.ang=0;m.dead=false});u.minis.slice(1).forEach(m=>m.dead=true)}return S};
for(let it=0;it<400;it++){const S=mk();const owner=rnd()<0.8?0:1;const sx=15+rnd()*40,sy=8+rnd()*20;S.objs=[{id:'sc1',name:'Comms Scrambler',kind:'adv',owner,x:sx,y:sy,r:0.5}];
 const uid=S.players[rnd()<0.5?0:1].units[Math.floor(rnd()*3)];const u=S.units[uid];const d=[1,2.5,3.3,3.9,5.5,6.4,7.5,9][Math.floor(rnd()*8)];const ang=rnd()*6.28;const m=u.minis[0];m.x=sx+Math.cos(ang)*(d+rb+0.5);m.y=sy+Math.sin(ang)*(d+rb+0.5);
 if(rnd()<0.15)u.tokens.suppression=9;const pan=u.tokens.suppression>=9;
 const enemy=u.owner!==owner;const gap=d;if(Math.abs(gap-3)<0.15||Math.abs(gap-6)<0.15)continue;
 // acción Destroy
 const acts=CF.cardActions(D,S,uid).filter(x=>x.name==='destroyScr');const expA=enemy&&!pan&&gap<=3;tick('act');if(expA)tick('act+');
 chk('Destroy it'+it+' d='+d+' enemigo='+enemy+' pánico='+pan+' acciones '+acts.length+' esperado '+(expA?1:0),acts.length===(expA?1:0));
 // órdenes: unidades enemigas a Range 1 de un Scrambler no pueden recibir Órdenes
 const expI=!(enemy&&gap<=6);const gotI=CF.canBeIssued(D,S,uid,uid);tick('ord');if(!expI)tick('ord-');
 chk('Órdenes it'+it+' d='+d+' enemigo='+enemy+' puede recibir '+gotI+' esperado '+expI,gotI===expI)}
// aplicación real por el motor: activar una unidad enemiga cerca, usar la acción y comprobar retirada y coste
for(let it=0;it<60;it++){const S=mk();S.objs=[{id:'sc1',name:'Comms Scrambler',kind:'adv',owner:0,x:30,y:15,r:0.5},{id:'sc2',name:'Comms Scrambler',kind:'adv',owner:0,x:50,y:20,r:0.5}];
 const uid=S.players[1].units[0],u=S.units[uid];u.minis[0].x=30+2+rb+0.5;u.minis[0].y=15;
 S.phase='activation';S.sub='acting';S.turn=1;S.cur={uid,actions:2,done:[],suppressed:false,needRally:false};
 let r=E.apply(D,S,{t:'card',p:1,uid,name:'destroyScr',obj:'sc1'});tick('app');const before=r.state&&r.state.cur?r.state.cur.actions:null;
 chk('Aplicar it'+it+' error '+r.error,!r.error);if(r.error)continue;const S2=r.state;
 chk('Aplicar it'+it+' sc1 retirado y sc2 intacto',!S2.objs.some(o=>o.id==='sc1')&&S2.objs.some(o=>o.id==='sc2'));
 chk('Aplicar it'+it+' cuesta 1 acción ('+S2.cur.actions+')',S2.cur.actions===1);
 const r2=E.apply(D,S2,{t:'card',p:1,uid,name:'destroyScr',obj:'sc2'});chk('Aplicar it'+it+' sc2 fuera de Range 1/2: rechazado ('+r2.error+')',!!r2.error)}
for(const k of ['act','act+','ord','ord-','app'])chk('cobertura '+k,(cnt[k]||0)>20);
console.log('ORÁCULO 775 (Scrambled Orders):',nchk,'comprobaciones',JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,8).forEach(v=>console.log(v))
