// Turning Point Missions en partida (Tours of Duty)
const D=require('../data/data.json'),E=require('./state.js'),M=require('./mission.js'),assert=require('assert');
const f=n=>D.units.findIndex(u=>u.name===n&&u.img&&!u.dup_of);
const mk=(name,blue)=>{const sp=[{faction:'Empire',units:[{id:f('Stormtroopers')},{id:f('Stormtroopers')}],hand:[]},{faction:'Rebel',units:[{id:f('Rebel Troopers')},{id:f('Rebel Troopers')}],hand:[]}];
 const S=E.newGame(D,sp,7,{mission:name,tpOwner:blue,cards:false});Object.values(S.units).forEach(u=>{u.deployed=true});return S};
const put=(S,uid,x,y)=>{S.units[uid].minis.forEach((m,i)=>{m.x=x+i*1.3;m.y=y;m.ang=0})};
for(const tp of D.tours.turning_points){const S=mk('tp:'+tp.name.toUpperCase(),0);assert.strictEqual(S.blue,0,tp.name);assert.strictEqual(S.mission.poi.length,tp.setup.length,tp.name);assert.ok(S.mission.poi.every((q,i)=>q.type===tp.setup[i].type),tp.name+' tipos')}
// Wipe Them Out: 1 VP por POI asegurado (+1 el Azul) y el Azul retira los que asegura
{const S=mk('tp:WIPE THEM OUT',0);Object.values(S.units).forEach(u=>put(S,u.uid,2,2));const q=S.mission.poi[0];put(S,'u1',q.x+2.5,q.y);S.round=2;const ev=[];M.scoreEndPhase(D,S,ev);assert.strictEqual(S.vp[0],2,'azul 2 VP');assert.ok(q.destroyed,'retirado')}
{const S=mk('tp:WIPE THEM OUT',0);Object.values(S.units).forEach(u=>put(S,u.uid,2,2));const q=S.mission.poi[0];put(S,'u3',q.x+2.5,q.y);S.round=2;M.scoreEndPhase(D,S,[]);assert.strictEqual(S.vp[1],1,'rojo 1 VP');assert.ok(!q.destroyed)}
// The Big One: Command Center 2 VP, Supply Stockpile 1 VP; Azul +1 cada uno
{const S=mk('tp:THE BIG ONE',0);Object.values(S.units).forEach(u=>put(S,u.uid,2,2));const cc=S.mission.poi.find(q=>q.type==='Command Center');put(S,'u1',cc.x+2.5,cc.y);S.round=2;M.scoreEndPhase(D,S,[]);assert.strictEqual(S.vp[0],3,'CC azul 3 VP');assert.ok(!cc.destroyed,'el Command Center no se retira')}
{const S=mk('tp:CAUGHT IN THE ACT',0);S.round=2;Object.values(S.units).forEach(u=>put(S,u.uid,2,2));const P=S.mission.poi;put(S,'u1',P[0].x+2.5,P[0].y);put(S,'u2',P[1].x+2.5,P[1].y);put(S,'u3',P[2].x+2.5,P[2].y);S.round=2;M.scoreEndPhase(D,S,[]);assert.strictEqual(S.vp[0]+S.vp[1],1,'2 Caches contestadas = 1 VP')}
console.log('tpmission ok');
{const S=mk('tp:RUNNING OUT OF TIME',0);const P=S.mission.poi;assert.strictEqual(P.filter(q=>q.type==='Stockpile').map(q=>q.supp).sort().join(),'4,4,5');console.log('ruot setup ok')}
{const S=mk('tp:SEIZE YOUR DESTINY',0);Object.values(S.units).forEach(u=>put(S,u.uid,2,2));const P=S.mission.poi.filter(q=>q.type==='Landmark');put(S,'u1',P[0].x+9,P[0].y);S.round=2;const ev=[];M.scoreEndPhase(D,S,ev);assert.strictEqual(S.vp[0]+S.vp[1],2,'Landmark a Range 2 = 2 VP');console.log('syd ok')}
{const S=mk('tp:GOLDEN OPPORTUNITY',0);Object.values(S.units).forEach(u=>put(S,u.uid,2,2));const P=S.mission.poi;P[0].destroyed=true;S.round=2;M.scoreEndPhase(D,S,[]);assert.strictEqual(S.vp[S.blue],1,'Azul 1 VP por equipo retirado');console.log('go ok')}
{const S=mk('tp:STAKE YOUR CLAIM',0);Object.values(S.units).forEach(u=>put(S,u.uid,2,2));const P=S.mission.poi;const q=P.find(q=>S.mission&&true&&Math.abs(q.x-36)<13&&Math.abs(q.y-18)<1)||P[2];put(S,'u1',q.x+2.5,q.y);S.round=2;M.scoreEndPhase(D,S,[]);assert.ok(S.vp[0]+S.vp[1]>=1);q.rubble=1;const t=S.vp[0]+S.vp[1];S.vp=[0,0];M.scoreEndPhase(D,S,[]);assert.ok(S.vp[0]+S.vp[1]<=t);console.log('syc ok')}
{const S=mk('tp:BLOCK BY BLOCK',0);Object.values(S.units).forEach(u=>put(S,u.uid,2,2));const q=S.mission.poi[2];put(S,'u1',q.x+2.5,q.y);S.round=2;M.scoreEndPhase(D,S,[]);assert.ok(S.vp[0]+S.vp[1]>=1);console.log('bbb ok')}
{const S=mk('tp:DARING RESCUE',0);assert.strictEqual(S.mission.poi.length,5);const HC=S.mission.poi.filter(q=>q.type==='Holding Cell');assert.strictEqual(HC.length,4);assert.ok(HC.every(q=>q.wounds>=0&&q.wounds<=3&&q.prisoner));Object.values(S.units).forEach(u=>put(S,u.uid,2,2));S.mission.poi.find(q=>q.type==='VIP').holder='u1';S.round=2;M.scoreEndPhase(D,S,[]);assert.strictEqual(S.vp[S.units.u1.owner],1);console.log('dr ok');
 {const S2=mk('tp:DARING RESCUE',0);Object.values(S2.units).forEach(u=>put(S2,u.uid,2,2));const cell=S2.mission.poi.find(q=>q.type==='Holding Cell');const bl=S2.blue;const bu=Object.values(S2.units).find(u=>u.owner===bl);put(S2,bu.uid,cell.x+2.5,cell.y);const ac=M.actions(D,S2,bu.uid);assert.ok(ac.some(a=>a.name==='m:rescue'&&a.obj===cell.id),'Rescue');const ev=[];M.actionRun(D,S2,{name:'m:rescue',obj:cell.id,uid:bu.uid},ev);assert.ok(bu.prisoner&&!cell.prisoner);S2.round=2;S2.vp=[0,0];M.scoreEndPhase(D,S2,[]);assert.ok(S2.vp[bl]>=1);M.endRoundFx(D,S2,[],()=>{},()=>0.5);assert.ok(!bu.prisoner&&cell.prisoner);console.log('rescue ok')}}
{const S=mk('tp:STAKE YOUR CLAIM',0);Object.values(S.units).forEach(u=>put(S,u.uid,2,2));const q=S.mission.poi[2];q.rubble=2;put(S,'u1',q.x+2.5,q.y);
 const acts=M.actions(D,S,'u1');assert.ok(acts.some(a=>a.name==='m:clearRubble'&&a.obj===q.id),'Clear Rubble disponible');
 const ev=[];M.actionRun(D,S,{name:'m:clearRubble',obj:q.id},ev);assert.strictEqual(q.rubble,1);
 const CF=require('./cardfx.js');assert.ok(CF.cardActions(D,S,'u1').length>=1);
 q.rubble=0;let hurt=0;M.endRoundFx(D,S,ev,id=>{hurt++},()=>0.0);assert.ok(q.rubble>=3&&hurt>=1,'Escombros caen y hieren');console.log('rubble ok')}
{const S=mk('tp:RUNNING OUT OF TIME',0);Object.values(S.units).forEach(u=>put(S,u.uid,2,2));const st=S.mission.poi.find(q=>q.type==='Stockpile');const cc=S.mission.poi.find(q=>q.type==='Cargo Container');put(S,'u1',st.x+2.5,st.y);
 let ac=M.actions(D,S,'u1');assert.ok(ac.some(a=>a.name==='m:seize'&&a.cost===0));const ev=[];M.actionRun(D,S,{name:'m:seize',obj:st.id,uid:'u1'},ev);assert.strictEqual(S.units.u1.treasure,1);assert.ok(st.supp>=3);
 put(S,'u1',cc.x+2.5,cc.y);S.cur={uid:'u1',done:[]};ac=M.actions(D,S,'u1');assert.ok(ac.some(a=>a.name==='m:stash'));M.actionRun(D,S,{name:'m:stash',obj:cc.id,uid:'u1'},ev);assert.strictEqual(cc.supp,1);
 const S0=JSON.parse(JSON.stringify(S));S0.units.u2.treasure=1;S.units.u2.defeated=true;S0.units.u2.defeated=false;const v0=S.vp.slice();M.afterAction(D,S0,S,[]);assert.strictEqual(S.vp[1-S.units.u2.owner],v0[1-S.units.u2.owner]+1);console.log('root actions ok')}
{const S=mk('tp:BLOCK BY BLOCK',0);Object.values(S.units).forEach(u=>put(S,u.uid,2,2));const P=S.mission.poi;const site=P.find(q=>q.type==='Evacuation Site');P.push({id:'e0',x:site.x+2,y:site.y,wounds:0,destroyed:false,type:'Evacuee'});
 const bu=Object.values(S.units).find(u=>u.owner===S.blue);put(S,bu.uid,site.x+2.5,site.y);
 const ac=M.actions(D,S,bu.uid);assert.ok(ac.some(a=>a.name==='m:guide'&&a.obj==='e0'&&a.cost===0),'Guide Evacuee');
 S.round=2;const ev=[];M.scoreEndPhase(D,S,ev);assert.ok(site.destroyed&&P.find(q=>q.id==='e0').destroyed,'sitio y evacuado retirados');assert.ok(S.vp[S.blue]>=3,'1+ VP del sitio y 2 del evacuado');console.log('bbb mech ok')}
{const S=mk('tp:GOLDEN OPPORTUNITY',0);Object.values(S.units).forEach(u=>put(S,u.uid,2,2));const ramp=S.mission.poi.find(q=>q.type==='Cargo Ramp');const bu=Object.values(S.units).find(u=>u.owner===S.blue);put(S,bu.uid,ramp.x+2.5,ramp.y);
 const ac=M.actions(D,S,bu.uid);assert.ok(ac.some(a=>a.name==='m:escape'),'Escape');S.round=2;const ev=[];M.actionRun(D,S,{name:'m:escape',obj:ramp.id,uid:bu.uid},ev);assert.ok(bu.escaped&&bu.defeated);S.vp=[0,0];M.scoreEndPhase(D,S,[]);assert.ok(S.vp[S.blue]>=1,'1 VP por Escape');console.log('go escape ok')}
{const S=mk('tp:CAUGHT IN THE ACT',0);S.round=2;Object.values(S.units).forEach(u=>put(S,u.uid,2,2));const red=1-S.blue;assert.ok(Object.values(S.units).filter(u=>u.owner===red).every(u=>u.bomb===1),'bombas rojas');
 const ru=Object.values(S.units).find(u=>u.owner===red),bu=Object.values(S.units).find(u=>u.owner===S.blue);
 const S0=JSON.parse(JSON.stringify(S));S.units[ru.uid].defeated=true;M.afterAction(D,S0,S,[]);assert.strictEqual(S.mission.bombs.length,1,'bomba suelta');const b=S.mission.bombs[0];
 put(S,bu.uid,b.x+2,b.y);let ac=M.actions(D,S,bu.uid);assert.ok(ac.some(a=>a.name==='m:claimBomb'&&a.cost===0));M.actionRun(D,S,{name:'m:claimBomb',obj:b.id,uid:bu.uid},[]);assert.strictEqual(bu.bomb,1);
 ac=M.actions(D,S,bu.uid);assert.ok(ac.some(a=>a.name==='m:protect'));M.actionRun(D,S,{name:'m:protect',uid:bu.uid},[]);assert.strictEqual(bu.bomb,0);S.vp=[0,0];M.scoreEndPhase(D,S,[]);assert.ok(S.vp[S.blue]>=1,'1 VP bomba retirada');console.log('cia ok')}
{const S=mk('tp:THE HAMMER FALLS',0);S.round=2;Object.values(S.units).forEach(u=>put(S,u.uid,2,2));const civ=S.mission.poi.find(q=>q.type==='Civilian');
 const tr=Object.values(S.units).find(u=>/Trooper$/.test(String(D.units[u.def].type).trim()));put(S,tr.uid,civ.x+2.5,civ.y);
 assert.ok(M.actions(D,S,tr.uid).some(a=>a.name==='m:claimCiv'&&a.cost===0),'Claim Civilian');M.actionRun(D,S,{name:'m:claimCiv',obj:civ.id,uid:tr.uid},[]);S.vp=[0,0];M.scoreEndPhase(D,S,[]);assert.ok(S.vp[tr.owner]>=1,'1 VP por civil');
 assert.ok(Object.values(S.units).filter(u=>u.owner===S.blue).every(u=>(u.kwAdd||[]).includes('Reinforcements')),'Azul: Reinforcements');console.log('hf ok')}
{const S=mk('tp:WIPE THEM OUT',0);Object.values(S.units).forEach(u=>put(S,u.uid,2,2));const bu=Object.values(S.units).find(u=>u.owner===S.blue),ru=Object.values(S.units).find(u=>u.owner!==S.blue);
 assert.ok((ru.kwAdd||[]).includes('Prepared Position')&&ru.ppForced,'Rojo: Prepared Position forzado');
 put(S,bu.uid,10,10);put(S,ru.uid,12,10);S.cur={uid:bu.uid,done:[]};const S0=JSON.parse(JSON.stringify(S));S.units[ru.uid].defeated=true;S.units[ru.uid].minis.forEach(m=>m.dead=true);M.afterAction(D,S0,S,[]);assert.ok(!(S.mission.capt&&S.mission.capt[S.round]),'sin ataque no hay captura');M.afterAction(D,S0,S,[{t:'roll'}]);assert.strictEqual(S.mission.capt[S.round],1,'captura');
 S.vp=[0,0];M.scoreEndPhase(D,S,[]);assert.strictEqual(S.vp[S.blue],1,'Azul 1 VP por captura');console.log('wto ok')}
{const S=mk('tp:THE BIG ONE',0);S.round=2;Object.values(S.units).forEach(u=>put(S,u.uid,2,2));const bu=Object.values(S.units).filter(u=>u.owner===S.blue),ru=Object.values(S.units).find(u=>u.owner!==S.blue);
 const M0=S.mission;M0.holos.push({id:'h0',owner:S.blue,holder:bu[0].uid,x:null,y:null});
 put(S,bu[0].uid,10,10);put(S,ru.uid,13,10);const rk=D.units[ru.def].rank;
 const keep=D.units[ru.def].rank;D.units[ru.def].rank='Commander';S.vp=[0,0];M.holoActivationEnd(D,S,bu[0].uid,[]);D.units[ru.def].rank=keep;assert.strictEqual(S.vp[S.blue],2,'Identify the Leaders 2 VP');
 S.vp=[0,0];M.holoActivationEnd(D,S,bu[0].uid,[]);D.units[ru.def].rank='Commander';M.holoActivationEnd(D,S,bu[0].uid,[]);D.units[ru.def].rank=keep;assert.strictEqual(S.vp[S.blue],0,'máx 2 VP');
 M.finalize(D,S,[]);assert.strictEqual(S.spBonus[S.blue],2,'2 SP');
 S.players[S.blue].commander=bu[1]?bu[1].uid:bu[0].uid;if(bu[1]){put(S,bu[1].uid,10,12);put(S,bu[0].uid,10,10);put(S,ru.uid,10,14);const d1=M.rallyDelta(D,S,bu[0].uid),d2=M.rallyDelta(D,S,ru.uid);assert.ok(d1===1&&d2===-1,'Rally +1/-1 '+d1+' '+d2)}console.log('big ok')}
