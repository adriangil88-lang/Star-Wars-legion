(function(root){
const cbase=(D,u)=>{const c_=D.units[u.def].courage,T_=u.tours;if(c_==null||c_==='-'||c_==='')return T_&&T_.dsc?1:c_;return c_+((T_&&T_.cour)||0)}; // Coraje base (+Tours); Scrambled: un Droid Trooper puede estar Suprimido (Coraje 1)
const req=n=>typeof require!=='undefined'?require(n):null;
const Geo=req('./geometry.js')||root.Geo,Mission=req('./mission.js')||root.Mission,C=req('./cards.js')||root.Cards,Attack=req('./attack.js')||root.Attack;
const {alive,rankOf,hasKw,isTrooper,typeOf,push,unshiftMany,samplePlace,mini0,dist,allObjs}=C;
// =====================================================================================
// Cartas Secundarias (Objective cards "secondary" del mazo estándar). Estado en S.sec={name,st}.
// Activos (Scanner, Bomb, Supply Cache, Prisoner, Comms Relay, Data Core) y POIs propios (Base, Exchange) viven en S.objs.
// Una ficha sostenida por una unidad tiene holder=uid y se ignora en el tablero (allObjs). Una ficha soltada que espera
// ser colocada por el rival tiene holder='drop'.
// =====================================================================================
const order=S=>[S.blue,1-S.blue];
const WH=S=>Geo.FIELD[S.format];
const vp=(S,ev,p,n,why)=>{if(n>0){S.vp[p]+=n;ev.push({t:'vp',p,n,why})}};
const hasIncog=(D,u)=>!u.incogLost&&hasKw(D,u,/^Incognito$/);
const NAMES=['RECON MISSION','ALIGN THE RELAY','DESTROY ENEMY BASE','SUPPLY RUN','SWEEP AND CLEAR','MARKED TARGETS','BRING THEM TO HEEL','FAILED NEGOTIATIONS','SURFACE SCAN','RETRIEVE THE DATA'];
const AR=0.5; // radio de las fichas de activo
const mkObj=(S,name,owner,x,y,r,extra)=>{S.objSeq=(S.objSeq||0)+1;const o={id:'s'+S.objSeq,name,kind:'sec',owner,x,y,r:r||AR,holder:null,...extra};S.objs.push(o);return o};
const objById=(S,id)=>S.objs.find(o=>o.id===id);
const cx=S=>WH(S)[0]/2,cy=S=>WH(S)[1]/2;
const nameOf=S=>S.sec&&S.sec.name;
// ---------- unidades: posesión de activos ----------
function give(D,S,uid,o){o.holder=uid;const u=S.units[uid];(u.holds=u.holds||[]).push(o.id);fixCourage(S,u)}
function fixCourage(S,u){u.cbonus=(u.holds||[]).some(id=>{const o=objById(S,id);return o&&o.name==='Prisoner'})?1:0}
function holding(S,u,name){return (u.holds||[]).map(id=>objById(S,id)).filter(o=>o&&(!name||o.name===name))}
// Contest de una ficha/POI arbitrario: líder (no en Pánico, sin Incognito) a Half-Range o menos del círculo
function contest(D,S,x,y,r){const res=[[],[]];
 for(const id in S.units){const u=S.units[id];if(!u.deployed||u.defeated||Mission.panicked(D,u,S)||hasIncog(D,u))continue;
  const m=mini0(u);if(!m)continue;const sh=Geo.baseShape(Geo.baseKey(D.units[u.def]),m.x,m.y,m.ang);
  if(Geo.gap(sh,{t:'c',x,y,r})<=Geo.HALF+0.001)res[u.owner].push(id)}
 return res}
const secured=c=>c[0].length>c[1].length?0:c[1].length>c[0].length?1:null;
const contestsObj=(D,S,uid,o)=>contest(D,S,o.x,o.y,o.r)[S.units[uid].owner].includes(uid);
function terrAt(S,p,x,y){const c=Mission.cell(S,x,y);return c==='.'?'contested':c===Mission.colorOf(S,p)?'allied':'enemy'}
function leaderPos(S,uid){const u=S.units[uid];const m=mini0(u)||u.minis[0];return {x:m.x,y:m.y}}
function poiList(S){return (S.mission&&S.mission.poi?S.mission.poi.filter(q=>!q.destroyed):[]).map(q=>({x:q.x,y:q.y,r:1,mission:true,id:q.id})).concat((S.objs||[]).filter(o=>o.poi&&!o.holder))}
// ---------- soltar activos (Pánico o derrota): el rival coloca cada uno a Half-Range del líder ----------
function dropAll(D,S,uid,ev){const u=S.units[uid];if(!u||!u.holds||!u.holds.length)return;const pos=leaderPos(S,uid),p=1-u.owner;const ids=u.holds.slice();u.holds=[];fixCourage(S,u);
 for(const id of ids){const o=objById(S,id);if(!o)continue;ev.push({t:'drop',obj:o.name,unit:uid});
  const ok=samplePlace(D,S,()=>0,o.r,{within:{x:pos.x,y:pos.y,d:Geo.HALF}},1);
  if(ok){o.holder='drop';push(S,{k:'place',p,eff:'secDrop',r:o.r,c:{within:{x:pos.x,y:pos.y,d:Geo.HALF}},data:{obj:o.id}})}
  else{o.holder=null;o.x=pos.x;o.y=pos.y}}}
// ---------- colocar / elegir ----------
const pushUnits=(S,p,eff,cand,min,max,data)=>{if(cand.length)push(S,{k:'units',p,eff,cand,min:Math.min(min,cand.length),max:Math.min(max,cand.length),data:data||{}})};
function pushPlace(D,S,p,eff,r,c,data){if(samplePlace(D,S,()=>0.5,r,c,1))push(S,{k:'place',p,eff,r,c,data:data||{}})}
// ---------- setup por secundaria ----------
function setup(D,S,X){const st=S.sec.st,nm=S.sec.name;st.vpMax={};
 const ps=order(S);
 const pickOwn=(eff,pred)=>{for(const p of ps)pushUnits(S,p,eff,alive(S,p).filter(id=>!pred||pred(S.units[id])),1,1)};
 switch(nm){
  case 'RECON MISSION':case 'SURFACE SCAN':{const n=nm==='SURFACE SCAN'?2:1;for(const p of ps)pushUnits(S,p,'secScanner',alive(S,p),n,n);break}
  case 'ALIGN THE RELAY':{mkObj(S,'Comms Relay',null,cx(S),cy(S),AR);
   for(const p of ps)for(let i=0;i<2;i++)pushPlace(D,S,p,'secRelay',AR,{shortEdge:6,longEdgeWithin:18,near:{names:['Comms Relay'],d:6}})
   st.ctrl={};break}
  case 'DESTROY ENEMY BASE':{for(const p of ps)pushPlace(D,S,p,'secBase',1,{edge:6});
   for(const p of ps)pushUnits(S,p,'secBomb',alive(S,p),1,1);st.dest=[];break}
  case 'SUPPLY RUN':{for(const p of ps)for(let i=0;i<2;i++)pushPlace(D,S,p,'secCache',AR,{terr:'contested',edge:12,near:{names:['Supply Cache'],d:6}});break}
  case 'SWEEP AND CLEAR':{st.marks=[{},{}];st.used=[0,0];break}
  case 'MARKED TARGETS':{chainMarked(D,S,ps,0,'A');break}
  case 'BRING THEM TO HEEL':{st.chart=[{},{}];st.used=[0,0];break}
  case 'FAILED NEGOTIATIONS':{mkObj(S,'Exchange',null,cx(S),cy(S),1,{poi:true});
   for(const p of ps)pushUnits(S,p,'secPrisoner',alive(S,p).filter(id=>{const x=S.units[id];return isTrooper(D,x)&&['Corps','Special Forces'].includes(rankOf(D,x))}),1,1);break}
  case 'RETRIEVE THE DATA':{mkObj(S,'Data Core',null,cx(S),cy(S),AR,{supp:0});
   for(const p of ps)for(let i=0;i<2;i++)pushPlace(D,S,p,'secCore',AR,{terr:'contested',edge:12,near:{names:['Data Core'],d:6}});break}
 }}
// Marked Targets: cada jugador elige 2 aliadas y 2 enemigas distintas de las ya elegidas (cadena de decisiones)
function chainMarked(D,S,ps,i,step){if(i>=ps.length)return;const p=ps[i];
 const free=q=>alive(S,q).filter(id=>!S.units[id].marked);
 if(step==='A')pushUnits(S,p,'secMtA',free(p),2,2,{i,ps});
 else pushUnits(S,p,'secMtE',free(1-p),2,2,{i,ps})}
// ---------- efectos de las decisiones ----------
const effects={
 secScanner:(D,S,X,pd,ans)=>{ans.uids.forEach(id=>give(D,S,id,mkObj(S,'Scanner',pd.p,0,0,AR)))},
 secPrisoner:(D,S,X,pd,ans)=>{ans.uids.forEach(id=>give(D,S,id,mkObj(S,'Prisoner',pd.p,0,0,AR)))},
 secBomb:(D,S,X,pd,ans)=>{ans.uids.forEach(id=>give(D,S,id,mkObj(S,'Bomb',pd.p,0,0,AR)))},
 secRelay:(D,S,X,pd,ans)=>{mkObj(S,'Comms Relay',null,ans.x,ans.y,AR)},
 secBase:(D,S,X,pd,ans)=>{mkObj(S,'Base',pd.p,ans.x,ans.y,1,{poi:true})},
 secCache:(D,S,X,pd,ans)=>{mkObj(S,'Supply Cache',null,ans.x,ans.y,AR)},
 secCore:(D,S,X,pd,ans)=>{mkObj(S,'Data Core',null,ans.x,ans.y,AR,{supp:0})},
 secDrop:(D,S,X,pd,ans)=>{const o=objById(S,pd.data.obj);if(!o)return;o.holder=null;o.x=ans.x;o.y=ans.y},
 secMtA:(D,S,X,pd,ans)=>{ans.uids.forEach(id=>{S.units[id].marked=true});const {i,ps}=pd.data;chainMarkedNext(D,S,ps,i,'E')},
 secMtE:(D,S,X,pd,ans)=>{ans.uids.forEach(id=>{S.units[id].marked=true});const {i,ps}=pd.data;chainMarked(D,S,ps,i+1,'A')},
 secSupply:(D,S,X,pd,ans,ev)=>{if(ans.choice==='skip')return;const u=S.units[pd.data.uid];const o=holding(S,u,'Supply Cache')[0];if(!o||u.defeated)return;
  u.holds=u.holds.filter(id=>id!==o.id);S.objs=S.objs.filter(q=>q!==o);vp(S,ev,pd.p,S.round>=4?2:1,'SUPPLY RUN')},
 secSweep:(D,S,X,pd,ans,ev)=>{if(ans.choice==='skip')return;const st=S.sec.st;const v=ans.choice==='enemy'?2:1;st.marks[pd.p][ans.choice]=true;st.used[pd.p]=S.round;vp(S,ev,pd.p,v,'SWEEP AND CLEAR')},
 secHeel:(D,S,X,pd,ans,ev)=>{if(ans.choice==='skip')return;const st=S.sec.st;st.chart[pd.p][ans.choice]=true;st.used[pd.p]=S.round;vp(S,ev,pd.p,2,'BRING THEM TO HEEL')}};
function chainMarkedNext(D,S,ps,i,step){chainMarked(D,S,ps,i,step)}
// ---------- acciones de carta ([card action]) ----------
const CLAIM={'RECON MISSION':{asset:'Scanner',cost:1,own:true},'SURFACE SCAN':{asset:'Scanner',cost:2,own:true,max:1},'DESTROY ENEMY BASE':{asset:'Bomb',cost:2,max:1},
 'SUPPLY RUN':{asset:'Supply Cache',cost:1,max:1,trooper:true},'FAILED NEGOTIATIONS':{asset:'Prisoner',cost:1,csf:true}};
function claimOk(D,S,u,o,cl){if(o.holder||o.x===undefined)return false;if(o.name!==cl.asset)return false;if(cl.own&&o.owner!==u.owner)return false;
 if(cl.trooper&&!isTrooper(D,u))return false;if(cl.csf&&!(isTrooper(D,u)&&['Corps','Special Forces'].includes(rankOf(D,u))))return false;
 if(cl.max&&holding(S,u,cl.asset).length>=cl.max)return false;return true}
// Lista de acciones de carta disponibles para la unidad (para la UI y la IA)
function cardActions(D,S,uid){const u=S.units[uid],nm=nameOf(S),out=[];if(!nm||!u||u.defeated||!u.deployed||Mission.panicked(D,u,S)||hasIncog(D,u))return out;
 const cl=CLAIM[nm];if(cl)for(const o of S.objs)if(claimOk(D,S,u,o,cl)&&contestsObj(D,S,uid,o))out.push({name:'claim',obj:o.id,cost:cl.cost,label:'Claim ('+cl.asset+')'});
 if(nm==='ALIGN THE RELAY')for(const o of S.objs)if(o.name==='Comms Relay'&&!o.holder&&S.sec.st.ctrl[o.id]!==u.owner&&contestsObj(D,S,uid,o))out.push({name:'align',obj:o.id,cost:1,label:'Align Relay'});
 if(nm==='RETRIEVE THE DATA')for(const o of S.objs)if(o.name==='Data Core'&&!o.holder&&contestsObj(D,S,uid,o))out.push({name:'recover',obj:o.id,cost:1,label:'Data Recovery'});
 return out}
function card(D,S,X,a){const u=S.units[a.uid];const av=cardActions(D,S,a.uid).find(x=>x.name===a.name&&x.obj===a.obj);if(!av)return {error:'acción de carta no disponible'};
 return {cost:av.cost,key:'card:'+a.name,run:ev=>{const o=objById(S,a.obj);
  if(a.name==='claim'){o.holder=a.uid;(u.holds=u.holds||[]).push(o.id);fixCourage(S,u);ev.push({t:'claim',uid:a.uid,obj:o.name})}
  else if(a.name==='align'){S.sec.st.ctrl[o.id]=u.owner;ev.push({t:'align',uid:a.uid,obj:o.id})}
  else if(a.name==='recover'){o.supp=(o.supp||0)+1;ev.push({t:'dataSupp',uid:a.uid,obj:o.id,n:o.supp})}}}}
// ---------- Observation / vista ----------
function losBand(D,S,aid,bid){const po=Attack.poolOptions(D,S,aid,bid);return po&&po.band!==undefined?po.band:null}
// ---------- hooks ----------
function firstActivation(D,S,X,ev){if(nameOf(S)==='FAILED NEGOTIATIONS'){for(const id in S.units){const u=S.units[id];if(u.defeated||!holding(S,u,'Prisoner').length)continue;
  (u.kwAdd=u.kwAdd||[]).push('Incognito');(u.kwRound=u.kwRound||[]).push('Incognito');u.incogLost=false}}}
function startActivation(D,S,X,uid,ev){const nm=nameOf(S);if(nm!=='SUPPLY RUN'||S.round<2)return;const u=S.units[uid];
 if(!holding(S,u,'Supply Cache').length)return;const m=mini0(u);if(!m||Mission.panicked(D,u,S)||hasIncog(D,u))return;
 const sh=Geo.baseShape(Geo.baseKey(D.units[u.def]),m.x,m.y,m.ang);
 if(poiList(S).some(q=>Geo.gap(sh,{t:'c',x:q.x,y:q.y,r:q.r})<=Geo.HALF+0.001))push(S,{k:'choice',p:u.owner,eff:'secSupply',opts:['use','skip'],data:{uid}})}
function endActivation(D,S,X,uid,ev){if(nameOf(S)!=='RECON MISSION')return;const u=S.units[uid],p=u.owner;if(!holding(S,u,'Scanner').length||u.defeated||!u.deployed||!mini0(u))return;
 const seen=[];for(const id in S.units){const o=S.units[id];if(o.owner===p||o.defeated||!o.deployed)continue;const b=losBand(D,S,uid,id);if(b!==null&&b<=2)seen.push(id)}
 if(S.round>=2&&seen.length>=2&&S.sec.st.vpMax[p]!==S.round){S.sec.st.vpMax[p]=S.round;vp(S,ev,p,1,'RECON MISSION')}
 for(const id of seen){const o=S.units[id];o.tokens.observation=(o.tokens.observation||0)+1;ev.push({t:'observation',unit:id})}}
function startEnd(D,S,X,ev){if(nameOf(S)!=='DESTROY ENEMY BASE')return;const st=S.sec.st;st.dest=[];
 for(const p of order(S))for(const b of S.objs.filter(o=>o.name==='Base'&&o.owner===1-p)){const c=contest(D,S,b.x,b.y,b.r);if(secured(c)!==p)continue;
  const carriers=c[p].filter(id=>holding(S,S.units[id],'Bomb').length);if(!carriers.length)continue;
  for(const id of carriers){const u=S.units[id];for(const o of holding(S,u,'Bomb')){u.holds=u.holds.filter(h=>h!==o.id);S.objs=S.objs.filter(q=>q!==o)}}
  S.objs=S.objs.filter(q=>q!==b);st.dest.push(p);ev.push({t:'baseDestroyed',owner:b.owner,by:p})}}
function endScore(D,S,X,ev){const nm=nameOf(S);if(!nm)return;const st=S.sec.st,ps=order(S),late=S.round>=2;
 switch(nm){
  case 'DESTROY ENEMY BASE':for(const p of st.dest||[])vp(S,ev,p,4,nm);st.dest=[];break;
  case 'ALIGN THE RELAY':if(late)for(const p of ps){const n=S.objs.filter(o=>o.name==='Comms Relay'&&st.ctrl[o.id]===p).length;vp(S,ev,p,(n>=2?1:0)+(n>=4?1:0),nm)}break;
  case 'BRING THEM TO HEEL':if(late){const cnt=q=>alive(S,q).filter(id=>{const u=S.units[id],c=(u.courDash?'-':cbase(D,u));return c!==null&&c!==undefined&&c!==''&&c!=='-'&&u.tokens.suppression>=c+(u.cbonus||0)}).length;
   const n=[cnt(0),cnt(1)];for(const p of ps)if(n[1-p]>n[p])vp(S,ev,p,1,nm)}break;
  case 'FAILED NEGOTIATIONS':if(late){const ex=S.objs.find(o=>o.name==='Exchange');if(ex)for(const p of ps){let n=0;
   for(const id of alive(S,p)){const u=S.units[id];if(!holding(S,u,'Prisoner').length||!u.deployed)continue;const m=mini0(u);if(!m)continue;
    if(Geo.gap(Geo.baseShape(Geo.baseKey(D.units[u.def]),m.x,m.y,m.ang),{t:'c',x:ex.x,y:ex.y,r:ex.r})<=6+0.001)n++}vp(S,ev,p,n,nm)}}break;
  case 'SURFACE SCAN':{st.scanVp=st.scanVp||[0,0]; // el 1 VP de «2 Scanners» empieza en la 2ª Ronda; los 2 VP por Scanner enemigo sin reclamar puntúan en cualquier Fase Final (el texto no los limita)
   for(const p of ps){const sc=alive(S,p).filter(id=>{const u=S.units[id];if(!u.deployed||!holding(S,u,'Scanner').length)return false;const m=mini0(u);if(!m)return false;
     if(u.minis.some(q=>!q.dead&&q.x!=null&&Mission.baseTerr(S,p,Geo.baseShape(Geo.baseKey(D.units[u.def]),q.x,q.y,q.ang||0)).any))return false; /* «not within» (p.12): TODAS las miniaturas enteramente fuera; basta una peana con alguna parte dentro para estar «within» */
     const sh=Geo.baseShape(Geo.baseKey(D.units[u.def]),m.x,m.y,m.ang);
     const poiAllied=(S.mission.poi||[]).filter(q=>!q.destroyed&&Mission.terrOfPoi(S,q,p)==='ally');
     return !poiAllied.some(q=>Geo.gap(sh,{t:'c',x:q.x,y:q.y,r:1})<=Geo.HALF+0.001&&!Mission.panicked(D,u,S)&&!hasIncog(D,u))});
    if(late&&sc.length>=2)vp(S,ev,p,1,nm);
    if(st.scanVp[p]<2){const hit=alive(S,p).some(id=>{const u=S.units[id];if(!holding(S,u,'Scanner').length||!u.deployed)return false;return S.objs.some(o=>o.name==='Scanner'&&!o.holder&&o.x!==undefined&&o.owner!==p&&contestsObj(D,S,id,o))});
     if(hit){st.scanVp[p]=2;vp(S,ev,p,2,nm)}}}}break;
  case 'RETRIEVE THE DATA':if(late){const gone=[];for(const o of S.objs.filter(q=>q.name==='Data Core'&&!q.holder)){const w=secured(contest(D,S,o.x,o.y,o.r));if(w!==null&&(o.supp||0)>=2){vp(S,ev,w,1,nm);gone.push(o)}}
   S.objs=S.objs.filter(o=>!gone.includes(o))}break;
 }}
function onSuppressed(D,S,uid,ev){const nm=nameOf(S),u=S.units[uid];if(!nm)return;
 if(u.holds&&u.holds.length&&Mission.panicked(D,u,S))dropAll(D,S,uid,ev);
 if(nm==='BRING THEM TO HEEL'){const st=S.sec.st,p=1-u.owner;if(st.used[p]===S.round)return;const mine=st.chart[p];
  const foes=alive(S,u.owner);const sup=foes.filter(id=>{const x=S.units[id],c=D.units[x.def].courage;return c!==null&&c!==undefined&&c!==''&&c!=='-'&&!/Vehicle$/.test(typeOf(D,x))});
  const opts=[];
  if(!mine.panic&&foes.some(id=>Mission.panicked(D,S.units[id],S)))opts.push('panic');
  if(!mine.allsupp&&sup.length&&sup.every(id=>S.units[id].tokens.suppression>=1))opts.push('allsupp');
  if(opts.length&&!(S.pend||[]).some(d=>d.eff==='secHeel'&&d.p===p))push(S,{k:'choice',p,eff:'secHeel',opts:opts.concat(['skip']),data:{}})}}
function onPanic(D,S,uid,ev){const u=S.units[uid];if(u&&u.holds&&u.holds.length)dropAll(D,S,uid,ev)}
function onDefeated(D,S,uid,by,ev){const nm=nameOf(S),u=S.units[uid];if(!nm)return;
 if(u.holds&&u.holds.length)dropAll(D,S,uid,ev);
 if(nm==='MARKED TARGETS'&&u.marked)vp(S,ev,1-u.owner,1,nm);
 if(nm==='SWEEP AND CLEAR'&&by!==null&&by!==undefined&&S.units[by]){const st=S.sec.st,a=S.units[by],p=a.owner;if(p===u.owner||st.used[p]===S.round)return;
  const m=mini0(a)||a.minis[0];const t=terrAt(S,p,m.x,m.y);const mk=st.marks[p];
  const opts=['any',t].filter((x,i,arr)=>arr.indexOf(x)===i&&!mk[x]);
  if(opts.length)push(S,{k:'choice',p,eff:'secSweep',opts:opts.concat(['skip']),data:{}})}}
const API={setup,firstActivation,startActivation,endActivation,startEnd,endScore,onSuppressed,onPanic,onDefeated,cardActions,card,effects,contest,secured,hasIncog,NAMES,objById,holding};
{const CF=req('./cardfx.js')||root.CardFx;if(CF&&CF.effects)Object.assign(CF.effects,effects)}
if(typeof module!=='undefined'){module.exports=API}else root.CardsSec=API;
})(this);
