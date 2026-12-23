// ORÁCULO 23 — Cartas Secundarias (10 objetivos secundarios estándar). Expectativas escritas desde el TEXTO de la carta (D.battle kind 'objective' i=10..19).
const J='/home/claude/star-wars-legion/js',D=require('/home/claude/star-wars-legion/data/data.json');
const E=require(J+'/state.js'),CF=require(J+'/cardfx.js'),CS=require(J+'/cardsec.js'),Mi=require(J+'/mission.js');
let checks=0;const V=[];const viol=(r,m)=>V.push(r+': '+m);const ok=(c,r,m)=>{checks++;if(!c)viol(r,m)};
const ui=n=>D.units.findIndex(u=>u.name===n&&!u.dup_of);const clone=o=>JSON.parse(JSON.stringify(o));
const W=72,H=36;
const card=n=>D.battle.find(b=>b.kind==='objective'&&b.mode==='standard'&&b.i>=10&&b.i<=19&&b.name===n);
const NAMES=['RECON MISSION','ALIGN THE RELAY','DESTROY ENEMY BASE','SUPPLY RUN','SWEEP AND CLEAR','MARKED TARGETS','BRING THEM TO HEEL','FAILED NEGOTIATIONS','SURFACE SCAN','RETRIEVE THE DATA'];
ok(NAMES.every(n=>card(n)),'SEC-DATA','faltan cartas secundarias en D.battle');
ok(NAMES.every(n=>CS.NAMES.includes(n))&&CS.NAMES.length===10,'SEC-DATA','el motor debe implementar exactamente las 10 secundarias');
// ---- construcción
const TROOP=['Rebel Troopers','Rebel Troopers','Rebel Commandos','Luke Skywalker','Rebel Troopers'],TROOP2=['Stormtroopers','Stormtroopers','Imperial Special Forces','Darth Vader','Stormtroopers'];
function fresh(sec,seed,n0,n1){const sp=[{faction:'Rebel',units:(n0||TROOP).map(n=>({id:typeof n==='number'?n:ui(n)})),hand:[]},{faction:'Empire',units:(n1||TROOP2).map(n=>({id:typeof n==='number'?n:ui(n)})),hand:[]}];
 return E.newGame(D,sp,seed,{mission:'BREAKTHROUGH',secondary:sec,advantage:[null,null],blue:0})}
// responde las decisiones de preparación: unidades = primeras candidatas; colocación = primer punto válido de una rejilla
function setupDrive(S,pick){let g=0;const log=[];while(S.pend&&S.pend.length&&g++<60){const pd=S.pend[0];let a;
  if(pd.k==='units'){a={uids:(pick?pick(pd):pd.cand.slice(0,pd.min))}}
  else if(pd.k==='place'){a=null;const nth=S.objs.length;for(let y=3;y<H&&!a;y+=3)for(let xi=0;xi<W/3&&!a;xi++){const x=pd.p===1?W-3-xi*3:3+xi*3;if(x<1||x>W-1)continue;const R=E.apply(D,clone(S),{t:'decide',p:pd.p,x,y});if(!R.error)a={x,y}}if(!a)return {S,err:'sin punto válido para '+pd.eff,pd}}
  else a={choice:pd.opts[0]};
  const R=E.apply(D,S,Object.assign({t:'decide',p:pd.p},a));if(R.error)return {S,err:R.error,pd};log.push([pd.eff,pd.p,a]);S=R.state}
 return {S,log}}
const place=(S,id,x,y)=>{const u=S.units[id];u.deployed=true;u.minis.forEach((m,i)=>{m.x=x+i*1.4;m.y=y;m.ang=0})};
const farAll=S=>{let k=0;for(const id in S.units){place(S,id,3+(k%12)*5,S.units[id].owner?34.5:1.5);k++}};
const vps=S=>S.vp.slice();
// ---- el motor define el reparto de Territorio; el oráculo solo lo usa para colocar unidades
const terr=(S,p,x,y)=>{const c=Mi.cell(S,x,y);return c==='.'?'contested':c===Mi.colorOf(S,p)?'allied':'enemy'};
const findTerr=(S,p,t)=>{for(let x=3;x<W;x+=3)for(let y=6;y<H-6;y+=3)if(terr(S,p,x,y)===t&&!(S.mission.poi||[]).some(q=>Math.hypot(q.x-x,q.y-y)<9))return {x,y};return null};
// ===== 0) Setup de cada secundaria
for(const nm of NAMES){const S0=fresh(nm,3);ok(S0.sec&&S0.sec.name===nm,'SEC-SETUP','«'+nm+'» no se asignó');
 const r=setupDrive(S0);ok(!r.err,'SEC-SETUP','«'+nm+'»: '+(r.err||''));if(r.err)continue;const S=r.S;
 const cnt=n=>S.objs.filter(o=>o.name===n).length;const hold=n=>Object.values(S.units).filter(u=>(u.holds||[]).some(id=>(S.objs.find(o=>o.id===id)||{}).name===n)).length;
 if(nm==='RECON MISSION'){ok(cnt('Scanner')===2&&hold('Scanner')===2,'RECON-SETUP','cada jugador elige 1 unidad que gana un Scanner (2 en total)');ok([0,1].every(p=>Object.values(S.units).filter(u=>u.owner===p&&(u.holds||[]).length).length===1),'RECON-SETUP','1 unidad por jugador')}
 if(nm==='SURFACE SCAN'){ok(cnt('Scanner')===4&&hold('Scanner')===4,'SCAN-SETUP','cada jugador elige 2 unidades (4 Scanners)');ok(r.log.filter(x=>x[0]==='secScanner'&&x[1]===0)[0][2].uids.length===2,'SCAN-SETUP','2 unidades por jugador')}
 if(nm==='ALIGN THE RELAY'){const rs=S.objs.filter(o=>o.name==='Comms Relay');ok(rs.length===5,'RELAY-SETUP','1 central + 2 por jugador = 5 (hay '+rs.length+')');ok(rs.some(o=>o.x===W/2&&o.y===H/2),'RELAY-SETUP','un Comms Relay en el centro');
  for(const a of rs)for(const b of rs)if(a!==b)ok(Math.hypot(a.x-b.x,a.y-b.y)>=6+2*0.5-1e-6||false,'RELAY-SETUP','Relays a menos de Range 1 entre sí');
  for(const o of rs.filter(o=>!(o.x===W/2&&o.y===H/2)))ok(o.x>=6&&o.x<=W-6,'RELAY-SETUP','no a Range 1 de un borde corto')}
 if(nm==='DESTROY ENEMY BASE'){const bs=S.objs.filter(o=>o.name==='Base');ok(bs.length===2&&bs.some(b=>b.owner===0)&&bs.some(b=>b.owner===1),'BASE-SETUP','1 Base por jugador');ok(bs.every(b=>b.x>=6&&b.x<=W-6&&b.y>=6&&b.y<=H-6),'BASE-SETUP','no a Range 1 de ningún borde');ok(hold('Bomb')===2,'BASE-SETUP','cada jugador elige 1 unidad con Bomb')}
 if(nm==='SUPPLY RUN'){const cs=S.objs.filter(o=>o.name==='Supply Cache');ok(cs.length===4,'SUPPLY-SETUP','2 Supply Caches por jugador');ok(cs.every(o=>terr(S,0,o.x,o.y)==='contested'),'SUPPLY-SETUP','en Territorio Contested');ok(cs.every(o=>o.x>=12&&o.x<=W-12&&o.y>=12&&o.y<=H-12),'SUPPLY-SETUP','no a Range 2 de ningún borde');
  for(const a of cs)for(const b of cs)if(a!==b)ok(Math.hypot(a.x-b.x,a.y-b.y)>=6+1-1e-6,'SUPPLY-SETUP','Caches a menos de Range 1')}
 if(nm==='MARKED TARGETS'){const ms=Object.values(S.units).filter(u=>u.marked);ok(ms.length===8&&ms.filter(u=>u.owner===0).length===4&&ms.filter(u=>u.owner===1).length===4,'MARKED-SETUP','cada jugador elige 2 aliadas y 2 enemigas sin repetir → 8 marcadas, 4 por bando (hay '+ms.length+')')}
 if(nm==='FAILED NEGOTIATIONS'){const ex=S.objs.find(o=>o.name==='Exchange');ok(ex&&ex.x===W/2&&ex.y===H/2,'NEG-SETUP','Exchange en el centro');ok(hold('Prisoner')===2,'NEG-SETUP','cada jugador elige 1 unidad con un Prisoner')}
 if(nm==='RETRIEVE THE DATA'){const cs=S.objs.filter(o=>o.name==='Data Core');ok(cs.length===5,'DATA-SETUP','1 central + 2 por jugador = 5');ok(cs.some(o=>o.x===W/2&&o.y===H/2),'DATA-SETUP','un Data Core en el centro');const o2=cs.filter(o=>!(o.x===W/2&&o.y===H/2));ok(o2.every(o=>terr(S,0,o.x,o.y)==='contested'&&o.x>=12&&o.x<=W-12&&o.y>=12&&o.y<=H-12),'DATA-SETUP','Contested y no a Range 2 de los bordes')}
 if(nm==='SWEEP AND CLEAR'||nm==='BRING THEM TO HEEL')ok(S.objs.length===0&&!(S.pend&&S.pend.length),'SEC-SETUP','«'+nm+'» no tiene Setup')}
// Prisoner solo a Corps o SF Trooper; Marked Targets: no repetir
{const S=fresh('FAILED NEGOTIATIONS',2);const pd=S.pend.find(p=>p.eff==='secPrisoner');ok(pd&&pd.cand.every(id=>{const u=S.units[id],d=D.units[u.def];return /Trooper/.test(d.type)&&(d.rank==='Corps'||d.rank==='Special Forces')}),'NEG-SETUP','solo Corps / Special Forces Trooper pueden elegirse para el Prisoner')}
{let S=fresh('MARKED TARGETS',2);let g=0;const seen=[];while(S.pend.length&&g++<8){const pd=S.pend[0];ok(pd.cand.every(id=>!S.units[id].marked),'MARKED-SETUP','no puede elegirse una unidad ya marcada');const a={uids:pd.cand.slice(0,2)};const R=E.apply(D,S,Object.assign({t:'decide',p:pd.p},a));if(R.error){viol('MARKED-SETUP',R.error);break}S=R.state}}
// ===== 1) RECON MISSION
function reconSetup(seed){const S=setupDrive(fresh('RECON MISSION',seed)).S;farAll(S);return S}
for(let seed=1;seed<=10;seed++){const S=reconSetup(seed);const a0=Object.keys(S.units).find(id=>S.units[id].owner===0&&(S.units[id].holds||[]).length),a1=Object.keys(S.units).find(id=>S.units[id].owner===1&&(S.units[id].holds||[]).length);
 const foes=Object.keys(S.units).filter(id=>S.units[id].owner===1);
 // escena: a0 en (20,18); enemigos 1 y 2 a 8" y a la vista (sin terreno)
 S.terrain=[];place(S,a0,20,18);place(S,foes[0],28,18);place(S,foes[1],20,26);if(foes[2])place(S,foes[2],60,5);
 const T=(round)=>{const q=clone(S);q.round=round;const ev=[];CS.endActivation(D,q,{},a0,ev);return q};
 let q=T(1);ok(vps(q)[0]===0,'RECON','en la Ronda 1 no se puntúa');ok(foes.slice(0,2).every(id=>q.units[id].tokens.observation===1),'RECON','Observation a cada enemigo a Range 2 con LOS también en Ronda 1');
 ok(!q.units[foes[2]]||!q.units[foes[2]].tokens.observation,'RECON','enemigo lejano no gana Observation');
 q=T(2);ok(vps(q)[0]===1,'RECON','Ronda 2: 1 VP (2 enemigos a Range 2 con LOS) [VP='+vps(q)[0]+']');
 { // máx 1 VP por ronda
  const q2=clone(S);q2.round=2;CS.endActivation(D,q2,{},a0,[]);const other=Object.keys(q2.units).find(id=>q2.units[id].owner===0&&id!==a0);q2.units[other].holds=(q2.units[other].holds||[]);CS.endActivation(D,q2,{},a0,[]);ok(vps(q2)[0]===1,'RECON','máximo 1 VP por jugador y Ronda ('+vps(q2)[0]+')');q2.round=3;CS.endActivation(D,q2,{},a0,[]);ok(vps(q2)[0]===2,'RECON','otra Ronda → otro VP')}
 { // solo 1 enemigo a la vista: sin VP
  const q2=clone(S);q2.round=2;place(q2,foes[1],60,30);CS.endActivation(D,q2,{},a0,[]);ok(vps(q2)[0]===0,'RECON','con solo 1 enemigo a la vista no hay VP');ok(q2.units[foes[0]].tokens.observation===1,'RECON','pero el enemigo sí gana Observation')}
 { // enemigo a más de Range 2 (12") con LOS: ni VP ni Observation
  const q2=clone(S);q2.round=2;place(q2,foes[0],20+15,18);place(q2,foes[1],20,18+15);CS.endActivation(D,q2,{},a0,[]);ok(vps(q2)[0]===0&&!q2.units[foes[0]].tokens.observation,'RECON','a más de Range 2 no cuenta')}
 { // unidad sin Scanner: nada
  const nz=Object.keys(S.units).find(id=>S.units[id].owner===0&&!(S.units[id].holds||[]).length);const q2=clone(S);q2.round=2;place(q2,nz,20,18);place(q2,a0,40,5);CS.endActivation(D,q2,{},nz,[]);ok(vps(q2)[0]===0&&!q2.units[foes[0]].tokens.observation,'RECON','la unidad sin Scanner no puntúa ni da Observation')}}
// Claim / reglas de acción
{const S=reconSetup(2);const a0=Object.keys(S.units).find(id=>S.units[id].owner===0&&(S.units[id].holds||[]).length),a1=Object.keys(S.units).find(id=>S.units[id].owner===1&&(S.units[id].holds||[]).length);
 const sc1=S.objs.find(o=>o.name==='Scanner'&&o.owner===1);const hold=S.units[a1];hold.holds=[];sc1.holder=null;sc1.x=40;sc1.y=18;
 const u0=Object.keys(S.units).find(id=>S.units[id].owner===0&&id!==a0);const q=clone(S);place(q,u0,40,18);
 ok(!CS.cardActions(D,q,u0).some(x=>x.name==='claim'),'RECON-CLAIM','las unidades no pueden reclamar Scanners enemigos');
 const own=q.objs.find(o=>o.name==='Scanner'&&o.owner===0);q.units[a0].holds=[];own.holder=null;own.x=42;own.y=18;
 ok(CS.cardActions(D,q,u0).some(x=>x.name==='claim'),'RECON-CLAIM','sí puede reclamar un Scanner aliado a Half-Range');
 const q2=clone(q);place(q2,u0,50,30);ok(!CS.cardActions(D,q2,u0).some(x=>x.name==='claim'),'RECON-CLAIM','lejos del Scanner no puede reclamar');
 const cl=CS.cardActions(D,q,u0).find(x=>x.name==='claim');ok(cl&&cl.cost===1,'RECON-CLAIM','Claim es [card action] (1 acción)')}
// ===== 2) ALIGN THE RELAY
function relaySetup(seed){const S=setupDrive(fresh('ALIGN THE RELAY',seed)).S;farAll(S);return S}
for(let seed=1;seed<=10;seed++){const S=relaySetup(seed);const rs=S.objs.filter(o=>o.name==='Comms Relay');
 const sc=(S0,round)=>{const q=clone(S0);q.round=round;const ev=[];CS.endScore(D,q,{},ev);return vps(q)};
 for(const [ctrl0,ctrl1,e0,e1] of [[0,0,0,0],[1,0,0,0],[2,0,1,0],[3,0,1,0],[4,0,2,0],[5,0,2,0],[2,2,1,1],[3,2,1,1],[4,1,2,0]]){
  const q=clone(S);q.sec.st.ctrl={};rs.slice(0,ctrl0).forEach(o=>q.sec.st.ctrl[o.id]=0);rs.slice(ctrl0,ctrl0+ctrl1).forEach(o=>q.sec.st.ctrl[o.id]=1);
  const a=sc(q,2);ok(a[0]===e0&&a[1]===e1,'RELAY-SCORE','Controla '+ctrl0+'/'+ctrl1+' → VP esperados '+e0+'/'+e1+' (hay '+a+')');
  const b=sc(q,1);ok(b[0]===0&&b[1]===0,'RELAY-SCORE','en la Ronda 1 no se puntúa')}
 // Align Relay: la unidad elige un Relay que Contest; controla; sigue controlado hasta que otro lo controle
 const u0=Object.keys(S.units).find(id=>S.units[id].owner===0),u1=Object.keys(S.units).find(id=>S.units[id].owner===1);const R0=rs[0];
 const q=clone(S);place(q,u0,R0.x,R0.y+1.2);let act=CS.cardActions(D,q,u0).find(x=>x.name==='align'&&x.obj===R0.id);ok(!!act,'RELAY-ALIGN','Align Relay disponible con el Relay a Half-Range');
 if(act){const r=CS.card(D,q,{},{uid:u0,name:'align',obj:R0.id});r.run([]);ok(q.sec.st.ctrl[R0.id]===0,'RELAY-ALIGN','tras alinear lo controla el jugador');place(q,u0,5,30);ok(q.sec.st.ctrl[R0.id]===0,'RELAY-ALIGN','sigue controlado al alejarse');
  place(q,u1,R0.x,R0.y+1.2);const a1=CS.cardActions(D,q,u1).find(x=>x.name==='align'&&x.obj===R0.id);ok(!!a1,'RELAY-ALIGN','el rival puede alinearlo');if(a1){CS.card(D,q,{},{uid:u1,name:'align',obj:R0.id}).run([]);ok(q.sec.st.ctrl[R0.id]===1,'RELAY-ALIGN','el rival lo controla ahora')}}
 const q3=clone(S);place(q3,u0,R0.x+20,R0.y+1.2);ok(!CS.cardActions(D,q3,u0).some(x=>x.name==='align'&&x.obj===R0.id),'RELAY-ALIGN','lejos no puede alinear')}
// ===== 3) DESTROY ENEMY BASE
function baseSetup(seed){const S=setupDrive(fresh('DESTROY ENEMY BASE',seed)).S;farAll(S);return S}
for(let seed=1;seed<=10;seed++){const S=baseSetup(seed);const b1=S.objs.find(o=>o.name==='Base'&&o.owner===1),b0=S.objs.find(o=>o.name==='Base'&&o.owner===0);
 const carr=Object.keys(S.units).filter(id=>S.units[id].owner===0&&(S.units[id].holds||[]).length)[0];const aux=Object.keys(S.units).filter(id=>S.units[id].owner===0&&id!==carr);
 const run=(q)=>{q.round=2;const ev=[];CS.startEnd(D,q,{},ev);CS.endScore(D,q,{},ev);return q};
 { const q=clone(S);place(q,carr,b1.x,b1.y+1.5);run(q);ok(vps(q)[0]===4,'BASE','destruye la Base enemiga: 4 VP ('+vps(q)[0]+')');ok(!q.objs.some(o=>o.id===b1.id),'BASE','la Base destruida se retira');ok(!q.objs.some(o=>o.name==='Bomb'&&o.owner===0),'BASE','las Bombs de las unidades que Contestan se retiran');ok(vps(q)[1]===0,'BASE','el rival no puntúa')}
 { const q=clone(S);place(q,carr,b1.x,b1.y+1.5);const e=Object.keys(q.units).filter(id=>q.units[id].owner===1);place(q,e[0],b1.x+1.5,b1.y);place(q,e[1],b1.x-1.5,b1.y);run(q);ok(vps(q)[0]===0&&q.objs.some(o=>o.id===b1.id),'BASE','si el rival asegura la Base (más unidades Contestando) no se destruye')}
 { const q=clone(S);place(q,aux[0],b1.x,b1.y+1.5);run(q);ok(vps(q)[0]===0,'BASE','sin Bomb no se destruye')}
 { const q=clone(S);place(q,carr,b0.x,b0.y+1.5);run(q);ok(vps(q)[0]===0&&q.objs.some(o=>o.id===b0.id),'BASE','la Base propia no puede destruirse con su propia Bomb')}
 { const q=clone(S);place(q,carr,b1.x,b1.y+1.5);q.round=1;const ev=[];CS.startEnd(D,q,{},ev);CS.endScore(D,q,{},ev);ok(vps(q)[0]===4,'BASE','también puntúa en la Ronda 1 («during each End Phase»)')}
 { // empate: una de cada lado Contesta → nadie asegura
  const q=clone(S);place(q,carr,b1.x,b1.y+1.5);const e=Object.keys(q.units).filter(id=>q.units[id].owner===1);place(q,e[0],b1.x+1.5,b1.y);run(q);ok(vps(q)[0]===0,'BASE','empate de Contest: nadie asegura, no hay destrucción')}
 { // las dos Bombs de los dos jugadores a la vez: ambas bases se destruyen
  const c1=Object.keys(S.units).filter(id=>S.units[id].owner===1&&(S.units[id].holds||[]).length)[0];const q=clone(S);place(q,carr,b1.x,b1.y+1.5);place(q,c1,b0.x,b0.y+1.5);run(q);ok(vps(q)[0]===4&&vps(q)[1]===4,'BASE','ambas Bases pueden destruirse en la misma Fase Final: 4 VP cada uno ('+vps(q)+')')}
 { // Claim: 2 acciones; solo 1 Bomb por unidad
  const q=clone(S);const bomb0=q.objs.find(o=>o.name==='Bomb'&&o.owner===0);q.units[carr].holds=[];bomb0.holder=null;bomb0.x=30;bomb0.y=18;place(q,aux[0],30,18);const cl=CS.cardActions(D,q,aux[0]).find(x=>x.name==='claim');ok(cl&&cl.cost===2,'BASE-CLAIM','Claim (Bomb) cuesta 2 acciones ([card action x2])');
  const bomb1=q.objs.find(o=>o.name==='Bomb'&&o.owner===1);if(bomb1){const h=q.units[bomb1.holder];h.holds=[];bomb1.holder=null;bomb1.x=30;bomb1.y=19;ok(CS.cardActions(D,q,aux[0]).filter(x=>x.name==='claim').length===2,'BASE-CLAIM','«Each unit gains Claim (Bomb)»: se puede reclamar cualquier Bomb (también la enemiga)')}
  if(cl){CS.card(D,q,{},{uid:aux[0],name:'claim',obj:cl.obj}).run([]);ok((q.units[aux[0]].holds||[]).length===1,'BASE-CLAIM','tras Claim sostiene 1 Bomb');ok(!CS.cardActions(D,q,aux[0]).some(x=>x.name==='claim'),'BASE-CLAIM','una unidad solo puede sostener 1 Bomb')}}}
// ===== 4) SUPPLY RUN
function supplySetup(seed){const S=setupDrive(fresh('SUPPLY RUN',seed)).S;farAll(S);return S}
for(let seed=1;seed<=10;seed++){const S=supplySetup(seed);const cache=S.objs.find(o=>o.name==='Supply Cache');const u0=Object.keys(S.units).find(id=>S.units[id].owner===0&&/Trooper/.test(D.units[S.units[id].def].type));
 const poi=S.mission.poi.filter(q=>!q.destroyed)[0];
 const give=q=>{cache.holder;const o=q.objs.find(x=>x.id===cache.id);o.holder=u0;q.units[u0].holds=[o.id]};
 for(const round of [1,2,3,4,5]){const q=clone(S);give(q);place(q,u0,poi.x,poi.y+1.5);q.round=round;q.pend=[];CS.startActivation(D,q,{},u0,[]);const pd=q.pend.find(p=>p.eff==='secSupply');
  if(round===1){ok(!pd,'SUPPLY','Ronda 1: no se puede (empieza en la 2ª)');continue}
  ok(!!pd&&pd.opts.includes('use')&&pd.opts.includes('skip'),'SUPPLY','Ronda '+round+': se ofrece (puede elegir)');
  if(pd){const q2=clone(q);const r=CF.resolve(D,q2,E.mkX(q2),q2.pend[0],{choice:'use'},[]);ok(!r.error&&vps(q2)[0]===(round>=4?2:1),'SUPPLY','Ronda '+round+': VP esperados '+(round>=4?2:1)+' (hay '+vps(q2)[0]+')');ok(!q2.objs.some(o=>o.id===cache.id),'SUPPLY','el Cache se retira del juego');
   const q3=clone(q);CF.resolve(D,q3,E.mkX(q3),q3.pend[0],{choice:'skip'},[]);ok(vps(q3)[0]===0&&q3.objs.some(o=>o.id===cache.id),'SUPPLY','omitir no puntúa ni retira')}}
 { // sin POI cerca / sin Cache
  const q=clone(S);give(q);place(q,u0,2,2);q.round=3;q.pend=[];CS.startActivation(D,q,{},u0,[]);ok(!q.pend.some(p=>p.eff==='secSupply'),'SUPPLY','sin Contestar un POI no se ofrece');
  const q2=clone(S);place(q2,u0,poi.x,poi.y+1.5);q2.round=3;q2.pend=[];CS.startActivation(D,q2,{},u0,[]);ok(!q2.pend.some(p=>p.eff==='secSupply'),'SUPPLY','sin Cache no se ofrece')}
 { // Claim: solo Trooper, 1 acción, solo 1 Cache a la vez
  const veh=Object.keys(S.units).find(id=>S.units[id].owner===0&&/Vehicle/.test(D.units[S.units[id].def].type));const q=clone(S);const c=q.objs.find(o=>o.name==='Supply Cache');place(q,u0,c.x,c.y+1.2);const cl=CS.cardActions(D,q,u0).find(x=>x.name==='claim');ok(cl&&cl.cost===1,'SUPPLY-CLAIM','Trooper reclama el Cache (1 acción)');
  const q2=clone(q);const vid=(()=>{const sp=[{faction:'Rebel',units:[{id:ui('T-47 Airspeeder')},{id:ui('Rebel Troopers')}],hand:[]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[]}];return null})();
  const q3=clone(S);const u=q3.units[u0];const c2=q3.objs.filter(o=>o.name==='Supply Cache');c2[0].holder=u0;u.holds=[c2[0].id];place(q3,u0,c2[1].x,c2[1].y+1.2);ok(!CS.cardActions(D,q3,u0).some(x=>x.name==='claim'&&x.obj===c2[1].id),'SUPPLY-CLAIM','una unidad solo sostiene 1 Cache a la vez')}}
// Supply Run con un Vehicle: no puede reclamar
{const S=setupDrive(fresh('SUPPLY RUN',2,['Rebel Troopers','T-47 Airspeeder'],['Stormtroopers'])).S;farAll(S);const vid=Object.keys(S.units).find(id=>S.units[id].owner===0&&/Vehicle/.test(D.units[S.units[id].def].type));const c=S.objs.find(o=>o.name==='Supply Cache');
 if(vid){place(S,vid,c.x,c.y+1.5);ok(!CS.cardActions(D,S,vid).some(x=>x.name==='claim'),'SUPPLY-CLAIM','solo las unidades Trooper reciben Claim (Supply Cache)')}}
// ===== 5) SWEEP AND CLEAR
function sweepSetup(seed){const S=setupDrive(fresh('SWEEP AND CLEAR',seed)).S;farAll(S);return S}
{const S=sweepSetup(1);const att=Object.keys(S.units).find(id=>S.units[id].owner===0),vic=Object.keys(S.units).find(id=>S.units[id].owner===1);
 const tp={allied:findTerr(S,0,'allied'),contested:findTerr(S,0,'contested'),enemy:findTerr(S,0,'enemy')};ok(tp.allied&&tp.contested&&tp.enemy,'SWEEP','el mapa debe tener los 3 tipos de Territorio');
 for(const t of ['allied','contested','enemy']){
  const q=clone(S);place(q,att,tp[t].x,tp[t].y);q.round=2;q.pend=[];CS.onDefeated(D,q,vic,att,[]);const pd=q.pend.find(p=>p.eff==='secSweep');
  ok(!!pd&&pd.opts.includes('any')&&pd.opts.includes(t)&&pd.opts.includes('skip'),'SWEEP','atacante en Territorio '+t+': se ofrece «any» y «'+t+'» ('+(pd&&pd.opts)+')');
  const ot=['allied','contested','enemy'].filter(x=>x!==t);ok(!pd||!ot.some(x=>pd.opts.includes(x)),'SWEEP','solo la casilla del Territorio del líder atacante');
  for(const ch of ['any',t]){const q2=clone(q);CF.resolve(D,q2,E.mkX(q2),q2.pend[0],{choice:ch},[]);const exp=ch==='enemy'?2:1;ok(vps(q2)[0]===exp,'SWEEP','casilla «'+ch+'» en '+t+': '+exp+' VP (hay '+vps(q2)[0]+')')}
  // una vez por Ronda por jugador
  const q3=clone(q);CF.resolve(D,q3,E.mkX(q3),q3.pend[0],{choice:'any'},[]);q3.pend=[];CS.onDefeated(D,q3,Object.keys(q3.units).filter(id=>q3.units[id].owner===1)[1],att,[]);ok(!q3.pend.some(p=>p.eff==='secSweep'),'SWEEP','solo 1 casilla por Ronda y jugador');
  q3.round=3;q3.pend=[];CS.onDefeated(D,q3,Object.keys(q3.units).filter(id=>q3.units[id].owner===1)[1],att,[]);const p3=q3.pend.find(p=>p.eff==='secSweep');ok(!!p3&&!p3.opts.includes('any'),'SWEEP','una casilla marcada no se puede marcar de nuevo (3ª ronda no ofrece «any»)')}
 // derrotada por un efecto sin atacante o propia: nada
 const q=clone(S);q.round=2;q.pend=[];CS.onDefeated(D,q,vic,null,[]);ok(!q.pend.some(p=>p.eff==='secSweep'),'SWEEP','sin atacante  no puntúa');
 const q2=clone(S);q2.round=2;q2.pend=[];const mate=Object.keys(S.units).filter(id=>S.units[id].owner===0)[1];CS.onDefeated(D,q2,mate,att,[]);ok(!q2.pend.some(p=>p.eff==='secSweep'),'SWEEP','derrotar una unidad propia no puntúa');
 // Cada jugador marca por separado
 const q4=clone(S);const att1=Object.keys(S.units).find(id=>S.units[id].owner===1),vic0=Object.keys(S.units).find(id=>S.units[id].owner===0);q4.round=2;q4.pend=[];CS.onDefeated(D,q4,vic0,att1,[]);const p4=q4.pend.find(p=>p.eff==='secSweep');ok(!!p4&&p4.p===1,'SWEEP','el jugador rival también puede (la decisión la toma el dueño del atacante)')}
// ===== 6) MARKED TARGETS
{const S=setupDrive(fresh('MARKED TARGETS',2)).S;farAll(S);const ids=Object.keys(S.units);const mk=ids.filter(id=>S.units[id].marked),un=ids.filter(id=>!S.units[id].marked);
 for(const id of mk){const q=clone(S);const ev=[];CS.onDefeated(D,q,id,null,ev);const op=1-q.units[id].owner;ok(vps(q)[op]===1&&vps(q)[1-op]===0,'MARKED','unidad marcada derrotada: 1 VP al jugador opuesto (unit '+id+')')}
 for(const id of un){const q=clone(S);CS.onDefeated(D,q,id,null,[]);ok(vps(q)[0]===0&&vps(q)[1]===0,'MARKED','unidad sin ficha: sin VP')}
 // cada jugador debería tener 2 marcadas aliadas y 2 enemigas distintas (dos jugadores eligieron cada uno 2+2 → 4 marcadas en total)
 ok(mk.length===8,'MARKED','8 fichas Marked Target en total')}
// ===== 7) BRING THEM TO HEEL
function heelSetup(seed){const S=setupDrive(fresh('BRING THEM TO HEEL',seed)).S;farAll(S);return S}
{const S=heelSetup(1);const u0=Object.keys(S.units).filter(id=>S.units[id].owner===0),u1=Object.keys(S.units).filter(id=>S.units[id].owner===1);
 const cour=id=>{const c=D.units[S.units[id].def].courage;return (c===null||c==='-')?null:c};
 // Puntuación de Fase Final: más enemigas que aliadas con Supresión >= Coraje → 1 VP
 const score=(q,round)=>{q.round=round;CS.endScore(D,q,{},[]);return vps(q)};
 for(const [n0,n1] of [[0,0],[1,0],[0,1],[2,1],[1,2],[2,2],[0,3],[3,0]]){const q=clone(S);u0.slice(0,n0).forEach(id=>q.units[id].tokens.suppression=cour(id));u1.slice(0,n1).forEach(id=>q.units[id].tokens.suppression=cour(id));
  const q1=clone(q);const a=score(q,2);const e=[n1>n0?1:0,n0>n1?1:0];ok(a[0]===e[0]&&a[1]===e[1],'HEEL-SCORE','suprimidas aliadas '+n0+' / enemigas '+n1+' → VP '+e+' (hay '+a+')');
  ok(score(q1,1).every(x=>x===0),'HEEL-SCORE','Ronda 1 no puntúa')}
 { const q=clone(S);u1.slice(0,2).forEach(id=>q.units[id].tokens.suppression=cour(id)-1);ok(score(q,2).every(x=>x===0),'HEEL-SCORE','Supresión < Coraje no cuenta')}
 // casillas del gráfico
 { const q=clone(S);q.round=2;const v=u1[0];place(q,v,70,18);q.units[v].tokens.suppression=2*cour(v);q.pend=[];CS.onSuppressed(D,q,v,[]);const pd=q.pend.find(p=>p.eff==='secHeel');ok(!!pd&&pd.p===0&&pd.opts.includes('panic'),'HEEL','unidad enemiga en Pánico → el rival (dueño opuesto) puede marcar «Panicked»');
  if(pd){const q2=clone(q);CF.resolve(D,q2,E.mkX(q2),q2.pend[0],{choice:'panic'},[]);ok(vps(q2)[0]===2,'HEEL','casilla Panicked: 2 VP');q2.round=3;q2.pend=[];CS.onSuppressed(D,q2,v,[]);ok(!(q2.pend.find(p=>p.eff==='secHeel')||{opts:[]}).opts.includes('panic'),'HEEL','casilla ya marcada no se repite');
   const q3=clone(q);CF.resolve(D,q3,E.mkX(q3),q3.pend[0],{choice:'panic'},[]);u1.forEach(id=>{if(cour(id)!==null)q3.units[id].tokens.suppression=Math.max(1,q3.units[id].tokens.suppression)});q3.pend=[];CS.onSuppressed(D,q3,v,[]);ok(!q3.pend.find(p=>p.eff==='secHeel'),'HEEL','una vez por Ronda y jugador')}}
 { const q=clone(S);q.round=2;u1.forEach(id=>{if(cour(id)!==null)q.units[id].tokens.suppression=1});q.pend=[];CS.onSuppressed(D,q,u1[0],[]);const pd=q.pend.find(p=>p.eff==='secHeel');ok(!!pd&&pd.opts.includes('allsupp'),'HEEL','todas las enemigas con Supresión ≥1 → casilla «All enemy units»');if(pd){const q2=clone(q);CF.resolve(D,q2,E.mkX(q2),q2.pend[0],{choice:'allsupp'},[]);ok(vps(q2)[0]===2,'HEEL','casilla All: 2 VP')}}
 { const q=clone(S);q.round=2;u1.slice(0,u1.length-1).forEach(id=>{if(cour(id)!==null)q.units[id].tokens.suppression=1});q.pend=[];CS.onSuppressed(D,q,u1[0],[]);ok(!(q.pend.find(p=>p.eff==='secHeel')||{opts:[]}).opts.includes('allsupp'),'HEEL','si falta alguna enemiga sin Supresión no se ofrece «All»')}
 // Vehículos (no pueden ganar Supresión) se ignoran en «all»
 }
{const S=setupDrive(fresh('BRING THEM TO HEEL',2,['Rebel Troopers','Rebel Troopers'],['Stormtroopers','AT-ST'])).S;farAll(S);const e=Object.keys(S.units).filter(id=>S.units[id].owner===1);const tr=e.find(id=>!/Vehicle/.test(D.units[S.units[id].def].type));S.round=2;S.units[tr].tokens.suppression=1;S.pend=[];CS.onSuppressed(D,S,tr,[]);const pd=S.pend.find(p=>p.eff==='secHeel');ok(!!pd&&pd.opts.includes('allsupp'),'HEEL','los Vehicles (no pueden ganar Supresión) no impiden la casilla «All enemy units that can gain Suppression»')}
// ===== 8) FAILED NEGOTIATIONS
function negSetup(seed){const S=setupDrive(fresh('FAILED NEGOTIATIONS',seed)).S;farAll(S);return S}
{const S=negSetup(2);const ex=S.objs.find(o=>o.name==='Exchange');const car=p=>Object.keys(S.units).find(id=>S.units[id].owner===p&&(S.units[id].holds||[]).length);const c0=car(0),c1=car(1);
 const base=D.units[S.units[c0].def].courage;const cur=id=>{const u=S.units[id];return (D.units[u.def].courage||0)+(u.cbonus||0)};
 ok(S.units[c0].cbonus===1,'NEG','la unidad con Prisoner aumenta su Coraje en 1');const nz=Object.keys(S.units).find(id=>S.units[id].owner===0&&id!==c0);ok(!S.units[nz].cbonus,'NEG','sin Prisoner no hay bonus de Coraje');
 const sc=(q,r)=>{q.round=r;CS.endScore(D,q,{},[]);return vps(q)};
 { const q=clone(S);place(q,c0,ex.x,ex.y+4);ok(sc(q,2)[0]===1,'NEG','unidad con Prisoner a Range 1 del Exchange: 1 VP')}
 { const q=clone(S);place(q,c0,ex.x,ex.y+4);ok(sc(q,1)[0]===0,'NEG','Ronda 1 no puntúa')}
 { const q=clone(S);place(q,c0,ex.x,ex.y+12);ok(sc(q,2)[0]===0,'NEG','a más de Range 1 no puntúa')}
 { const q=clone(S);place(q,c0,ex.x,ex.y+4);place(q,c1,ex.x+3,ex.y-4);const a=sc(q,2);ok(a[0]===1&&a[1]===1,'NEG','ambos jugadores puntúan por sus unidades con Prisoners ('+a+')')}
 { // 2 unidades con prisioneros del mismo jugador → 2 VP (1 VP por unidad)
  const q=clone(S);const nz2=Object.keys(q.units).find(id=>q.units[id].owner===0&&id!==c0);const pr=q.objs.find(o=>o.name==='Prisoner'&&o.owner===1);pr.holder=nz2;q.units[nz2].holds=[pr.id];q.units[c1].holds=[];place(q,c0,ex.x,ex.y+4);place(q,nz2,ex.x,ex.y-4);ok(sc(q,2)[0]===2,'NEG','1 VP por cada unidad que controlas con Prisoner (2 unidades → 2 VP)')}
 { // Incognito al inicio de la 1ª Fase de Activación hasta fin de Ronda
  const q=clone(S);CS.firstActivation(D,q,{},[]);ok((q.units[c0].kwAdd||[]).includes('Incognito')&&(q.units[c1].kwAdd||[]).includes('Incognito'),'NEG','unidades con Prisoner ganan Incognito');ok(!(q.units[nz].kwAdd||[]).includes('Incognito'),'NEG','las demás no');ok((q.units[c0].kwRound||[]).includes('Incognito'),'NEG','solo hasta el final de la Ronda')}
 { // Claim: Corps y Special Forces Trooper
  const q=clone(S);const pr=q.objs.find(o=>o.name==='Prisoner'&&o.owner===0);q.units[c0].holds=[];pr.holder=null;pr.x=30;pr.y=18;const tgt=Object.keys(q.units).filter(id=>q.units[id].owner===0);
  for(const id of tgt){const d=D.units[q.units[id].def];place(q,id,30,18);const can=CS.cardActions(D,q,id).some(x=>x.name==='claim');const exp=/Trooper/.test(d.type)&&(d.rank==='Corps'||d.rank==='Special Forces');ok(can===exp,'NEG-CLAIM','«'+d.name+'» ('+d.rank+'/'+d.type+') puede Claim: esperado '+exp+', hay '+can);place(q,id,3,3)}}}
// ===== 9) SURFACE SCAN
function scanSetup(seed){const S=setupDrive(fresh('SURFACE SCAN',seed)).S;farAll(S);return S}
{const S=scanSetup(3);const mine=Object.keys(S.units).filter(id=>S.units[id].owner===0&&(S.units[id].holds||[]).length);const theirs=Object.keys(S.units).filter(id=>S.units[id].owner===1&&(S.units[id].holds||[]).length);
 const out=findTerr(S,0,'enemy'),al=findTerr(S,0,'allied'),ct=findTerr(S,0,'contested');const poiAl=S.mission.poi.filter(q=>Mi.terrOfPoi(S,q,0)==='ally');
 const sc=(q,r)=>{q.round=r;CS.endScore(D,q,{},[]);return vps(q)};
 { const q=clone(S);place(q,mine[0],out.x,out.y);place(q,mine[1],out.x+8,out.y);ok(sc(q,2)[0]===1,'SCAN','2 unidades con Scanner fuera del Territorio aliado y sin POI aliado: 1 VP')}
 { const q=clone(S);place(q,mine[0],out.x,out.y);place(q,mine[1],out.x+8,out.y);ok(sc(q,1)[0]===0,'SCAN','Ronda 1: la parte «Starting in the second Round» no puntúa')}
 { const q=clone(S);place(q,mine[0],out.x,out.y);place(q,mine[1],al.x,al.y);ok(sc(q,2)[0]===0,'SCAN','una en Territorio aliado: no puntúa')}
 { const q=clone(S);place(q,mine[0],out.x,out.y);const q2=clone(q);place(q2,mine[1],ct.x,ct.y);ok(sc(q2,2)[0]===1,'SCAN','en Territorio Contested sí cuenta (no es aliado)')}
 if(poiAl.length){const q=clone(S);const P=poiAl[0];place(q,mine[0],P.x+1.5,P.y);place(q,mine[1],out.x,out.y);ok(!(P.x>=0&&Mi.inAllied(q,0,P.x+1.5,P.y)===false)||sc(q,2)[0]===0,'SCAN','Contestando un POI aliado no puntúa')}
 { const q=clone(S);place(q,mine[0],out.x,out.y);ok(sc(q,2)[0]===0,'SCAN','solo 1 unidad con Scanner: no puntúa')}
 { // 2 VP por Scanner enemigo sin reclamar Contestado, máx 2 por partida
  const q=clone(S);const sc1=q.objs.find(o=>o.name==='Scanner'&&o.owner===1);q.units[theirs[0]].holds=[];sc1.holder=null;sc1.x=40;sc1.y=18;place(q,mine[0],40,18);const q0=clone(q);const a=sc(q,2);ok(a[0]===2,'SCAN','Scanner enemigo sin reclamar Contestado: 2 VP ('+a[0]+')');
  const q2=clone(q0);sc(q2,2);const b=sc(q2,3);ok(b[0]===2,'SCAN','máximo 2 VP de este tipo por partida (hay '+b[0]+')');
  const q3=clone(q0);const r1=sc(q3,1);ok(r1[0]===2,'SCAN','la cláusula de 2 VP no está limitada a «Starting in the second Round» y puntúa en la Ronda 1 (hay '+r1[0]+')')}
 { // Claim: «Units cannot claim enemy Scanners»; cost 2; max 1
  const q=clone(S);const sc1=q.objs.find(o=>o.name==='Scanner'&&o.owner===1);q.units[theirs[0]].holds=[];sc1.holder=null;sc1.x=40;sc1.y=18;const u=Object.keys(q.units).find(id=>q.units[id].owner===0&&!(q.units[id].holds||[]).length);place(q,u,40,18);ok(!CS.cardActions(D,q,u).some(x=>x.name==='claim'),'SCAN-CLAIM','no se pueden reclamar Scanners enemigos');
  const own=q.objs.find(o=>o.name==='Scanner'&&o.owner===0&&o.holder===mine[0]);q.units[mine[0]].holds=[];own.holder=null;own.x=40;own.y=19;const cl=CS.cardActions(D,q,u).find(x=>x.name==='claim');ok(cl&&cl.cost===2,'SCAN-CLAIM','Claim (Scanner) es [card action x2]')}}
// ===== 10) RETRIEVE THE DATA
function dataSetup(seed){const S=setupDrive(fresh('RETRIEVE THE DATA',seed)).S;farAll(S);return S}
{const S=dataSetup(3);const core=S.objs.filter(o=>o.name==='Data Core')[0];const u0=Object.keys(S.units).filter(id=>S.units[id].owner===0),u1=Object.keys(S.units).filter(id=>S.units[id].owner===1);
 const sc=(q,r)=>{q.round=r;CS.endScore(D,q,{},[]);return vps(q)};
 for(const supp of [0,1,2,3]){const q=clone(S);const c=q.objs.find(o=>o.id===core.id);c.supp=supp;place(q,u0[0],c.x,c.y+1.5);const a=sc(q,2);const exp=supp>=2?1:0;ok(a[0]===exp&&a[1]===0,'DATA','Data Core con '+supp+' Supresión asegurado: '+exp+' VP (hay '+a+')');ok((supp>=2)===!q.objs.some(o=>o.id===core.id),'DATA','el Core con ≥2 Supresión asegurado se retira tras puntuar (supp '+supp+')');ok(sc(clone(S),1).every(x=>x===0),'DATA','Ronda 1: nada')}
 { const q=clone(S);const c=q.objs.find(o=>o.id===core.id);c.supp=2;place(q,u0[0],c.x,c.y+1.5);ok(sc(q,1)[0]===0&&q.objs.some(o=>o.id===core.id),'DATA','Ronda 1: no puntúa ni se retira')}
 { const q=clone(S);const c=q.objs.find(o=>o.id===core.id);c.supp=2;ok(sc(q,2).every(x=>x===0)&&q.objs.some(o=>o.id===core.id),'DATA','sin asegurarlo no puntúa y no se retira')}
 { const q=clone(S);const c=q.objs.find(o=>o.id===core.id);c.supp=2;place(q,u0[0],c.x,c.y+1.5);place(q,u1[0],c.x,c.y-1.5);ok(sc(q,2).every(x=>x===0)&&q.objs.some(o=>o.id===core.id),'DATA','empate: nadie lo asegura')}
 { // 2 cores del mismo jugador → 2 VP
  const q=clone(S);const cs=q.objs.filter(o=>o.name==='Data Core').slice(0,2);cs.forEach(c=>c.supp=2);place(q,u0[0],cs[0].x,cs[0].y+1.5);place(q,u0[1],cs[1].x,cs[1].y+1.5);ok(sc(q,2)[0]===2,'DATA','1 VP por cada Data Core que aseguras con ≥2 Supresión')}
 { // Data Recovery: card action, +1 Supresión al Core Contestado
  const q=clone(S);const c=q.objs.find(o=>o.id===core.id);c.supp=0;place(q,u0[0],c.x,c.y+1.5);const a=CS.cardActions(D,q,u0[0]).find(x=>x.name==='recover'&&x.obj===c.id);ok(!!a&&a.cost===1,'DATA-ACT','Data Recovery: 1 acción de carta sobre un Core que Contestas');
  if(a){CS.card(D,q,{},{uid:u0[0],name:'recover',obj:c.id}).run([]);ok(c.supp===1,'DATA-ACT','coloca exactamente 1 Supresión en el Core')}
  place(q,u0[0],c.x+25,c.y+1.5);ok(!CS.cardActions(D,q,u0[0]).some(x=>x.name==='recover'&&x.obj===c.id),'DATA-ACT','no Contestando no se puede');
  place(q,u1[0],c.x,c.y+1.5);ok(CS.cardActions(D,q,u1[0]).some(x=>x.name==='recover'&&x.obj===c.id),'DATA-ACT','cualquier unidad (también la del rival) tiene la acción')}}
// ===== 11) Soltar activos al entrar en Pánico / ser derrotada (regla de los activos) y Contest por Pánico/Incognito
{const S=setupDrive(fresh('RECON MISSION',4)).S;farAll(S);const a0=Object.keys(S.units).find(id=>S.units[id].owner===0&&(S.units[id].holds||[]).length);const q=clone(S);q.pend=[];CS.onDefeated(D,q,a0,null,[]);ok(!(q.units[a0].holds||[]).length,'ASSET','una unidad derrotada suelta sus activos');ok(q.pend.some(p=>p.eff==='secDrop'&&p.p===1)||q.objs.some(o=>o.name==='Scanner'&&o.owner===0&&!o.holder),'ASSET','el rival coloca el activo a Half-Range, o queda en su sitio')}
// ---- UNVERIFIED
const UNVERIFIED=['Secundarias de Skirmish (RECON MISSION, SURFACE SCAN, BRING THEM TO HEEL, ids 37-39): solo remiten por nota a las estándar; su texto propio no está en D.battle.','Blitz: sin secundarias en D.battle.','LOS bloqueada por terreno en RECON MISSION (oráculo 5 cubre la LOS; aquí solo escenas sin terreno).','Reglas generales de «activo» (Asset): soltar al entrar en Pánico/derrota y colocación por el rival a Half-Range; solo se comprueba que se suelta.','Posición exacta de los Comms Relays «within Range 3 of both long edges» (texto probablemente erróneo en la carta: se comprueba solo no-bordes cortos y separación).','Interacción con Mission cards específicas del tipo «Intel/Cache» y con Turning Points.']
console.log('ORÁCULO 23 — Cartas Secundarias: '+checks+' comprobaciones');
if(process.env.LIST){console.log('UNVERIFIED:');UNVERIFIED.forEach(x=>console.log(' - '+x))}
if(V.length){const g={};V.forEach(v=>{const k=v.split(':')[0];(g[k]=g[k]||[]).push(v)});console.log('VIOLACIONES '+V.length);for(const k in g){console.log(' ['+k+'] '+g[k].length);g[k].slice(0,4).forEach(x=>console.log('   '+x))}process.exit(1)}else console.log('SIN VIOLACIONES');
