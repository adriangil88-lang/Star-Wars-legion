(function(root){
const cbase=(D,u)=>{const c_=D.units[u.def].courage,T_=u.tours;if(c_==null||c_==='-'||c_==='')return T_&&T_.dsc?1:c_;return c_+((T_&&T_.cour)||0)}; // Coraje base (+Tours); Scrambled: un Droid Trooper puede estar Suprimido (Coraje 1)
const C=(typeof require!=='undefined')?require('./cards.js'):root.Cards;
const Attack=(typeof require!=='undefined')?require('./attack.js'):null;const AttackL=()=>Attack||root.Attack;const CCx=()=>(typeof require!=='undefined')?require('./cardcmd.js'):root.CardCmd;
const Geo=(typeof require!=='undefined')?require('./geometry.js'):root.Geo;
const Dice=(typeof require!=='undefined')?require('./dice.js'):root.Dice;
const Mission=(typeof require!=='undefined')?require('./mission.js'):root.Mission;
const {alive,rankOf,kwList,hasKw,typeOf,isTrooper,isVehicle,FAC,ADV,SECONDARIES,advAllowed,dist,push,unshiftMany,placeOk,samplePlace,formation,gapUnitTo,mini0,allObjs}=C;
const order=S=>[S.blue,1-S.blue];
const pickR=(r,a)=>a[Math.floor(r()*a.length)];
const facOf=(S,p)=>FAC[(S.players[p].faction||'').toUpperCase()];
const unitFac=(D,u)=>FAC[(u.facOv||D.units[u.def].faction||'').toUpperCase()];
const rankIs=(D,u,x)=>rankOf(D,u)===x;
const nmini=(D,u)=>D.units[u.def].nmini||u.minis.length;
const ev0=(ev,e)=>{if(ev)ev.push(e)};
// ---------- daño / supresión / derrota (compartidos con las cartas) ----------
function wound(D,S,uid,n,ev,by){const u=S.units[uid];if(!u)return;const At=AttackL();let rem=n;const dead0=u.minis.filter(m=>m.dead).length;
 // p.35: el jugador elige la miniatura (la de más Heridas es obligatoria; el líder solo si es la única no-Counterpart; Noncombatant solo si no hay otra con tantas; la Counterpart puede recibir la Herida). Cada elección real se pregunta (decisión woundPick) y la Herida restante continúa tras responder
 while(rem>0){const pool=At.woundOptions(D,u);if(!pool.length)break;
  let i=pool[0];
  if(pool.length>1){const optl={};pool.forEach(j=>{optl[j]=At.optLabel(u,j)});
   push(S,{k:'choice',p:u.owner,eff:'woundPick',opts:pool.map(String),data:{uid,rem,by:by||null,optl,name:D.units[u.def].name+': asigna una Herida, elige la miniatura'}});return}
  const m=u.minis[i],wt=At.wThr(D,u,i);const take=u.minis.some(x=>x.cp&&!x.dead)?Math.min(1,rem):Math.min(wt-(m.wounds||0),rem);if(take<=0){rem=0;break}m.wounds=(m.wounds||0)+take;rem-=take;if(m.wounds>=wt&&!At.upHas(D,u,'Focused on the Kill')){m.dead=true;u.lastDown={x:m.x,y:m.y,ang:m.ang};ev0(ev,{t:'down',unit:uid,mini:i})}}
 At.yodaReady(D,u,uid,ev,dead0);
 if(u.minis.every(m=>m.dead)){u.defeated=true;u.order=null;ev0(ev,{t:'defeated',unit:uid});onDefeated(null,D,S,uid,by,ev)}else if(AttackL().replaceLeader(u))ev0(ev,{t:'newLeader',unit:uid})}
function addSupp(D,S,uid,n,ev){D=D||curD;const u=S.units[uid];if(u.defeated||n<=0)return;{const CC=CCx();if(CC&&CC.noSupp&&CC.noSupp(D,S,uid)){ev0(ev,{t:'cmdfx',card:'Rebellions Are Built on Hope',unit:uid,txt:'no puede ser Suprimida'});return}}const def=D.units[u.def];if(((def.courage==='-'||def.courage===null)&&!(u.tours&&u.tours.dsc))||/Vehicle$/.test((def.type||'').trim()))return;
 u.tokens.suppression+=n;u.tokens.standby=0;ev0(ev,{t:'suppress',unit:uid});onSuppressed(null,D,S,uid,ev)}
const roll3=(r)=>{let h=0,c=0;return (n=>{for(let i=0;i<n;i++){const k=Math.floor(r()*8);if(k<3)h++;else if(k===3)c++}return {h,c}})};
// ---------- configuración inicial ----------
function setup(D,S,X,opts){const r=X.rnd;S.objs=[];S.adv=[null,null];S.sec=null;S.pend=[];S.setupStage=0;
 if(S.cal){for(let k=1;k<=2;k++)for(const p of [S.blue,1-S.blue])push(S,{k:'place',p,eff:'calPlace',r:0,c:{},data:{txt:'Entornos Peligrosos: coloca tu ficha Advantage '+k+'/2 (no a Range 2 de un borde ni de otra ficha Advantage)'}})}
 const secs=opts.secondary===false?[]:SECONDARIES;
 if(secs.length){const nm=(opts.secondary&&opts.secondary!==true)?String(opts.secondary).toUpperCase():pickR(r,secs);S.sec={name:nm,st:{}}}
 for(const p of [0,1]){let nm=opts.advantage?opts.advantage[p]:undefined;if(nm===null||nm===false)continue;
  const allowed=Object.keys(ADV).filter(k=>advAllowed(k,S.players[p].faction));
  nm=(nm&&nm!==true)?String(nm).toUpperCase():pickR(r,allowed);S.adv[p]={name:nm,tok:0,used:false}}
 S.phase='setup';S.sub=null;
 // Regla (p.19): tras construir la misión, el jugador azul elige uno de los bordes largos; el rojo, el opuesto. Su Territorio aliado es el que toca ese borde.
 S.edgeChoice=!!opts.edgeChoice;
 S.ground=opts.ground||null;
 if(opts.terrainPreset)terrPreset(D,S);
 if(opts.terrainSetup){const cn={};(S.terrain||[]).forEach(t=>{if(t.key){const k=String(t.key).replace(/^S_/,'');cn[k]=(cn[k]||0)+1}});S.terrSetup={done:[false,false],n:[0,0],cnt:cn};terrPick(D,S,0);return}
 if(opts.edgeChoice&&S.mission){push(S,{k:'choice',p:S.blue,eff:'edge',opts:['keep','swap'],data:{txt:'Jugador azul: elige tu borde largo. El Territorio azul (el de tu lado ahora) o el opuesto (rojo)',optl:{keep:'Quedarme con el Territorio azul (mi lado actual)',swap:'Elegir el borde opuesto (Territorio rojo)'}}});return}
 stage0(D,S,X)}

// Distribución predefinida por mapa: simétrica por rotación de 180º (justa para ambos bandos), determinista según el mapa y el campo.
function terrPreset(D,S){const T=Terr(),[W,H]=Geo.FIELD[S.format];const pois=terrPois(S);let h=2166136261;const key=String((S.mission&&S.mission.name)||'')+'|'+(S.ground||'');for(let i=0;i<key.length;i++){h^=key.charCodeAt(i);h=Math.imul(h,16777619)}
 let a=h>>>0;const rnd=()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};
S.terrain=S.terrain||[];{const Mp=(typeof require!=='undefined')?require('./maps.js'):root.Maps,m=Mp&&Mp.MAPS[S.ground];if(m){let n=0;for(const p of m.p)S.terrain.push(T.makeMap(p,0,'tm'+(++n)));S.terrPreset=true;return}}
if(S.ground==='bespin'){let n=0;for(const [k,x,y,ad,hull,h] of T.BESPIN)S.terrain.push(T.make(k,x,y,ad*Math.PI/180,'tb'+(++n),undefined,{hull,h}));S.terrPreset=true;return}
 // el terreno generado debe casar con el suelo: ciudad/hangar = piezas urbanas/industriales; el resto = rocas y repisas
 const URB=/^(city1|city2|hangar)$/.test(S.ground||'');const plan=URB?['container','bridge','sandbags','container','pipe2','sandbags','pipe1','container']:['rock_l3','rock_l4','container','sandbags','shelf1','bridge','rock_s1'];let n=0;
 for(const k of plan){for(let tr=0;tr<500;tr++){const x=Math.round((7+rnd()*(W-14))*10)/10,y=Math.round((4+rnd()*(H-8))*10)/10,ang=Math.floor(rnd()*24)*15*Math.PI/180;
   if(T.checkPlace(S,k,x,y,ang,W,H,pois))continue;const t1=T.make(k,x,y,ang,'tp'+(++n));S.terrain.push(t1);
   const t2=T.make(k,Math.round((W-x)*10)/10,Math.round((H-y)*10)/10,ang+Math.PI,'tp'+(++n));
   if(T.checkPlace(S,k,t2.cx,t2.cy,ang+Math.PI,W,H,pois)){S.terrain.pop();n--;continue}
   S.terrain.push(t2);break}}
 S.terrPreset=true}
// ---------- Declarar y colocar terreno (p.19) ----------
const Terr=()=>(typeof require!=='undefined')?require('./terrain.js'):root.Terrain;
function terrPois(S){const [W,H]=Geo.FIELD[S.format];const o=[];for(const q of (S.mission&&S.mission.poi)||[]){o.push([q.x,q.y]);o.push([W-q.x,H-q.y])}return o}
const TY={scatter:'Dispersa',area:'De área',obstacle:'Obstáculo'},MV={open:'abierto',difficult:'difícil',impassable:'impasable'},CV={light:'cobertura ligera',heavy:'cobertura pesada',none:'sin cobertura'};
function terrDesc(c){return c.name+' — '+TY[c.type]+', '+MV[c.mv]+', '+CV[c.cover]+', altura '+c.h+'"'}
function terrPick(D,S,p){const T=Terr(),ts=S.terrSetup,opts=[],optl={};const tot=ts.n[0]+ts.n[1];
 if(tot<T.MAX_PIECES&&ts.n[p]<T.MAX_PIECES/2&&(ts.sk||0)<=8)for(const c of T.CAT){if(c.hid)continue;const left=c.max-(ts.cnt[c.k]||0);if(left>0){opts.push(c.k);optl[c.k]=terrDesc(c)+' (quedan '+left+')'}}
 opts.push('done');optl.done=ts.done[1-p]?'Terminar de colocar terreno (tu rival ya está conforme)':'Estoy conforme: terminar de colocar terreno';
 push(S,{k:'choice',p,eff:'terrPick',opts,data:{txt:'Declarar terreno: elige una pieza para declararla y colocarla en el campo (los jugadores colocan por turnos). Piezas colocadas: '+tot+'.',optl}})}
function terrEnd(D,S,X){delete S.terrSetup;if(S.edgeChoice&&S.mission)push(S,{k:'choice',p:S.blue,eff:'edge',opts:['keep','swap'],data:{txt:'Jugador azul: elige tu borde largo. El Territorio azul (el de tu lado ahora) o el opuesto (rojo)',optl:{keep:'Quedarme con el Territorio azul (mi lado actual)',swap:'Elegir el borde opuesto (Territorio rojo)'}}})}
// ---------- extras de los Objetivos (primarias) ----------
const unitsDec=(S,p,eff,cand,min,max,data)=>{if(cand.length)push(S,{k:'units',p,eff,cand,min:Math.min(min,cand.length),max:Math.min(max,cand.length),data:data||{}})};
function setupPrimary(D,S,X){const nm=S.mission&&S.mission.name;
 if(nm==='tp:THE BIG ONE'){for(const p of [S.blue,1-S.blue]){const cand=alive(S,p).filter(id=>rankOf(D,S.units[id])!=='Commander');unitsDec(S,p,'holoPick',cand,1,1,{txt:'The Big One: elige una unidad aliada que no sea Commander; ganará un Holorecorder aliado'})}}
 if(nm==='tp:BLOCK BY BLOCK'){const b=S.blue;[b,b,1-b].forEach((p,i)=>push(S,{k:'place',p,eff:'evacPlace',r:1,c:{},data:{n:i,txt:'Block by Block: coloca un Evacuado a Range 3 de ambos bordes largos y a más de Range '+(S.format==='recon'?1:2)+' de otro Evacuado'}}))}
 if(nm==='tp:GOLDEN OPPORTUNITY'){const b=S.blue;
  unitsDec(S,b,'goPick',alive(S,b).filter(id=>rankOf(D,S.units[id])==='Commander'),0,1,{txt:'Golden Opportunity (ventaja Azul): elige hasta 1 unidad con icono Commander; su líder se coloca a Range ½ de la Rampa de Carga y gana Incognito al inicio de la primera Fase de Activación'});
  unitsDec(S,b,'goPick',alive(S,b).filter(id=>rankOf(D,S.units[id])==='Special Forces'),0,1,{txt:'Golden Opportunity (ventaja Azul): elige hasta 1 unidad Special Forces; su líder se coloca a Range ½ de la Rampa de Carga y gana Incognito al inicio de la primera Fase de Activación'});
  S.goTok={aim:1,dodge:1,surge:1}}
 if(nm==='tp:STAKE YOUR CLAIM'){for(const [p,t,nmz] of [[1-S.blue,'ppe','Personal Protective Equipment (no sufre heridas de las Reglas Especiales de la misión)'],[S.blue,'dig','Digging Equipment (puede hacer Clear Rubble como acción gratuita de carta)']])
   unitsDec(S,p,'assetGive',alive(S,p).filter(id=>isTrooper(D,S.units[id])),0,2,{kw:t,txt:'Stake Your Claim (ventaja): elige hasta 2 unidades Trooper; ganan una ficha '+nmz})}
 if(nm==='tp:RUNNING OUT OF TIME'){for(const id in S.units){const u=S.units[id];if(/Trooper$/.test((D.units[u.def].type||'').trim())&&!hasKw(D,u,/^Scout \d$/))(u.kwAdd=u.kwAdd||[]).push('Scout 1')}
  const spc=(id)=>['Special Forces','Corps'].includes(rankOf(D,S.units[id]));
  unitsDec(S,1-S.blue,'kwGive',alive(S,1-S.blue).filter(spc),0,2,{kw:'Prepared Position',txt:'Running Out of Time (ventaja Roja): elige hasta 2 unidades Special Forces o Corps; ganan Prepared Position'});
  unitsDec(S,S.blue,'kwGive',alive(S,S.blue).filter(spc),0,1,{kw:'Infiltrate',txt:'Running Out of Time (ventaja Azul): elige hasta 1 unidad Special Forces o Corps; gana Infiltrate'})}
 if(nm==='OUTFLANK')for(const p of order(S))unitsDec(S,p,'vanguard',alive(S,p).filter(id=>rankOf(D,S.units[id])!=='Commander'),0,3);
 if(nm==='INTERCEPT SIGNALS')unitsDec(S,order(S)[0],'icChoose',alive(S,order(S)[0]),3,3,{step:0});}
function intelCount(S,p){return alive(S,p).filter(id=>S.units[id].intel).length}
// Tras puntuar (Fase Final): recolocar POIs (Shifting Priorities / Payload) y ganar fichas Intel (Intercept Signals)
function dropFx(D,S,X,ev){const M=S.mission;if(!M||!M.dropQ||!M.dropQ.length)return;const L=M.dropQ;M.dropQ=[];for(const d of L)push(S,{k:'place',p:d.p,eff:'tokDrop',r:1,optional:false,c:{},data:{tok:{kind:d.kind,id:d.id},from:d.from,max:3,txt:'Una unidad soltó una ficha (Pánico o derrota): colócala a Range ½ del líder de esa unidad (la coloca el oponente del controlador)'}})}
function drAdvFx(D,S,X,ev){const M=S.mission;if(!M||M.name!=='tp:DARING RESCUE'||!M.drEv||!M.drEv.length)return;const R=1-S.blue,L=M.drEv;M.drEv=[];
 for(const e of L){const k=S.units[e.killer];if(!k)continue;const cand=alive(S,R).filter(id=>id===e.killer||gapUnits(D,S.units[id],k)<=12.001);const cells=M.poi.filter(q=>q.type==='Holding Cell'&&!q.destroyed);if(!cand.length||!cells.length)continue;
  push(S,{k:'units',p:R,eff:'drAdv',cand,min:1,max:1,data:{txt:'Daring Rescue (ventaja Roja): una unidad aliada derrotó a una unidad con Prisionero. Elige una unidad aliada a Range 2 (ganará 1 Aim y 1 Dodge) y luego una Celda de Detención (recibe 1 Herida)'}})}}
function bbEndFx(D,S,X,ev){const M=S.mission;if(!M||M.name!=='tp:BLOCK BY BLOCK')return;if(M.reinf===undefined)M.reinf=2;if(M.reinf<=0)return;const R=1-S.blue;
 const cand=Object.keys(S.units).filter(id=>S.units[id].owner===R&&!D.units[S.units[id].def].title&&!S.units[id].escaped);if(!cand.length)return;
 push(S,{k:'choice',p:R,eff:'bbUse',opts:['use','skip'],data:{txt:'Block by Block (ventaja Roja): ¿quitar 1 ficha de Refuerzo de la carta (quedan '+M.reinf+') para devolver al juego a una de tus unidades no únicas (aunque esté derrotada)? Volverá sin desplegar, con Infiltrate, y hará tirada de bajas post-batalla',optl:{use:'Usar ficha de Refuerzo',skip:'No'}}})}
function cmdEndAdv(D,S,X,ev){const M=S.mission;if(M&&M.name==='tp:CAUGHT IN THE ACT')unitsDec(S,S.blue,'caSelf',alive(S,S.blue).filter(id=>!S.units[id].order),0,1,{txt:'Caught in the Act (ventaja Azul): elige una unidad aliada sin Orden bocarriba; se emite una Orden a sí misma (no activa Coordinate)'})}
function actPhaseStart(D,S,X,ev){bfActStart(D,S,ev);for(const p of order(S))for(const id of alive(S,p)){const u=S.units[id];if(u.deployed&&AttackL().upReady(D,u,'Onward to Victory'))push(S,{k:'choice',p,eff:'otvUse',opts:['skip','use'],data:{uid:id,txt:'Onward to Victory: ¿agotar la carta al inicio de la Fase de Activación? (se descartará al inicio de la Fase Final)'}})}const M=S.mission;Mission.cacheRefill(S);if(M&&M.name==='tp:CAUGHT IN THE ACT'){const R=1-S.blue,cid=S.players[R].commander;if(cid&&S.units[cid]&&!S.units[cid].defeated&&S.units[cid].deployed)push(S,{k:'choice',p:R,eff:'caSup',opts:['0','1','2','3'],data:{cid,txt:'Caught in the Act (ventaja Roja): el Commander nominado puede ganar hasta 3 Supresión; por cada una, una unidad aliada a Range 3 puede recibir una Orden de él o hacer un Movimiento de Velocidad 1',optl:{'0':'Ninguna','1':'1 Supresión','2':'2 Supresión','3':'3 Supresión'}}})}
 if(M&&M.name==='tp:GOLDEN OPPORTUNITY'){if(S.round===1)for(const id in S.units){const u=S.units[id];if(u.goInc&&!u.defeated){(u.kwAdd=u.kwAdd||[]).push('Incognito');u.goInc=false}}
  S.goChosen=[];const R=1-S.blue,T=S.goTok;if(T&&(T.aim||T.dodge||T.surge)){const al=alive(S,R);for(const k of ['aim','dodge','surge'])if(T[k]>0)push(S,{k:'units',p:R,eff:'goTok',cand:al,min:0,max:1,data:{tok:k,txt:'Golden Opportunity (ventaja Roja): puedes retirar la ficha '+k+' de la carta y dársela a una unidad aliada (distinta por cada ficha retirada)'}})}}
 if(M&&M.name==='tp:SEIZE YOUR DESTINY'&&S.round===1)for(const p of [S.blue,1-S.blue])unitsDec(S,p,'seizePick',alive(S,p).filter(id=>rankOf(D,S.units[id])==='Commander'&&!D.units[S.units[id].def].title),0,1,{txt:'Seize Your Destiny (ventaja): elige una unidad aliada no única con icono Commander; gana Infiltrate y una palabra clave a elegir'});
 if(M&&M.name==='tp:WIPE THEM OUT'){const k=M.poi.filter(q=>q.type==='Defensive Position'&&q.destroyed).length;if(k)unitsDec(S,S.blue,'wtoMove',alive(S,S.blue),0,k,{txt:'Wipe Them Out: elige una unidad aliada distinta por cada Posición Defensiva retirada; cada una hace un Movimiento de Velocidad 2'})}
 if(M&&M.name==='tp:THE HAMMER FALLS')push(S,{k:'place',p:1-S.blue,eff:'bombPlace',r:1,optional:true,c:{},data:{txt:'Bombardeo (ventaja Roja): coloca el token de Bombardeo en el campo; en la Fase Final se tirará 1 dado negro por cada Cañón de Defensa que el Azul no asegure y las unidades a Range 1 ganarán Supresión'}})}
function primaryAfter(D,S,X,ev){const M=S.mission;if(!M)return;const nm=M.name;
 if(nm==='tp:GOLDEN OPPORTUNITY'){const ramp=M.poi.find(q=>q.type==='Cargo Ramp');
  for(const q of M.poi)if(!q.destroyed&&q.type==='Military Equipment'&&q.moved!==S.round){const c_=Mission.contesting(D,S,q);if(c_[0].length+c_[1].length>0&&Mission.securedBy(c_)!==S.blue)push(S,{k:'place',p:S.blue,eff:'mtPlace',r:1,optional:true,c:{},data:{poi:q.id,from:{x:q.x,y:q.y},max:3,goal:ramp?{x:ramp.x,y:ramp.y}:null,txt:'Moving Equipment: el equipo Disputado que no aseguras puede colocarse hasta Range ½ de su posición'}})}}
 if((nm==='SHIFTING PRIORITIES'||nm==='PAYLOAD')&&S.round>=2){const L=[[],[]];
  for(const q of M.poi){if(q.destroyed)continue;const w=Mission.securedBy(Mission.contesting(D,S,q));if(w===null)continue;
   if(nm==='SHIFTING PRIORITIES')L[1-w].push(q);else if(Mission.terrOfPoi(S,q,w)!=='enemy')L[w].push(q)}
  const ps=order(S),n=Math.max(L[0].length,L[1].length);
  for(let i=0;i<n;i++)for(const p of ps)if(L[p][i])push(S,{k:'place',p,eff:'poiMove',r:1,optional:true,c:{},data:{poi:L[p][i].id,from:{x:L[p][i].x,y:L[p][i].y}}})}
 if(nm==='INTERCEPT SIGNALS')for(const p of order(S)){const room=2-intelCount(S,p);if(room<=0)continue;const cand=new Set();
  for(const q of M.poi){if(q.destroyed)continue;const c=Mission.contesting(D,S,q);if(Mission.securedBy(c)===p)c[p].forEach(id=>{if(!S.units[id].intel)cand.add(id)})}
  unitsDec(S,p,'intelGain',[...cand],0,room)}}
function stage0(D,S,X){ // setup del Objetivo, de la Secundaria y luego de las Ventajas (azul primero)
 setupPrimary(D,S,X);
 if(S.sec)sec().setup(D,S,X);
 for(const p of order(S)){const a=S.adv[p];if(!a)continue;const u=alive(S,p);
  switch(a.name){
   case 'GARRISON':{const cand=u.filter(id=>rankIs(D,S.units[id],'Corps')&&!hasKw(D,S.units[id],/^Prepared Position$/));if(cand.length)push(S,{k:'units',p,eff:'garrison',cand,min:0,max:1});break}
   case 'FORTIFIED POSITION':for(let i=0;i<3;i++)push(S,{k:'place',p,eff:'barricade',r:1.5,optional:true,c:{terr:'alliedOrContested',p},data:{}});break;
   case 'COORDINATED STRIKE':a.tok=1;break;
   case 'COMMAND OVERRIDE':case 'EXTREME DISCIPLINE':a.tok=2;break;
   case 'SCRAMBLED ORDERS':push(S,{k:'place',p,eff:'scrambler',r:0.5,c:{},data:{}});break;
  }}
 divulgePush(D,S,X);
 S.setupStage=0.5}
/* Aggression / Discretion: al emitir Órdenes con la carta se puede renunciar a emitir hasta N; por cada Orden no emitida, una unidad aliada Mercenary distinta a Range 3 del Commander nominado gana 1 Aim (Aggression) / 1 Dodge (Discretion) */
function afterNominate(D,S,X,p,card,ev){const n=card.name==='Aggression'?2:card.name==='Discretion'?3:0;if(!n)return;S.ordersCut=S.ordersCut||[0,0];S.ordersCut[p]=0;
 const opts=[];for(let k=0;k<=n;k++)opts.push(String(k));
 push(S,{k:'choice',p,eff:'ordCut',opts,data:{card:card.name,tok:card.name==='Aggression'?'aim':'dodge',txt:card.name+': ¿a cuántas Órdenes renuncias? (máx. '+n+'). Por cada una, una unidad aliada Mercenary distinta a Range 3 del Commander gana 1 '+(card.name==='Aggression'?'Aim':'Dodge')}})}
/* Ploy / Voracious Ambition: al inicio de la Fase de Activación fichas de Orden de la reserva se colocan boca abajo en la carta; al sacar ficha el jugador puede usar una de ellas */
function cardOrderTokens(D,S,X,ev){for(const p of order(S)){const P=S.players[p];P.ctok=[];if(P.played===null)continue;const n=D.commands[P.played].name;
  if(n==='Ploy'&&P.pool.length){push(S,{k:'choice',p,eff:'ployPick',opts:[...new Set(P.pool)],data:{txt:'Ploy: elige 1 ficha de Orden de tu reserva para colocarla boca abajo en esta carta (rango)'}})}
  if(n==='Voracious Ambition'&&P.pool.length){const k=Math.min(3,P.pool.length);for(let i=0;i<k;i++)P.ctok.push(P.pool.splice(Math.floor(X.rnd()*P.pool.length),1)[0]);ev.push({t:'cmdfx',card:n,unit:null,txt:'coloca '+k+' fichas de Orden aleatorias boca abajo en la carta'})}}}
/* Divulge (glosario): en «Resolve Setup Effects» el jugador azul y luego el rojo pueden revelar sus cartas Divulge; si rechaza, ya no podrá divulgarla */
function divulgePush(D,S,X){const CC=CCx();for(const p of order(S)){for(const i of CC.divulgeList(D,S,p)){const n=D.commands[i].name,d=CC.DIV[n];
  push(S,{k:'choice',p,eff:'divulge',opts:d.forced?['divulge']:['divulge','skip'],data:{card:i,name:n,optl:{divulge:'Divulgar',skip:'No divulgar'},txt:'Divulge: '+n+(d.forced?' (debes divulgarla; se queda en juego)':'. ¿Revelar esta carta ahora? Se devuelve a tu mano al acabar el paso'+(d.perm?', salvo que es Permanent y se queda en juego':''))}})}}}
/* Mejoras "During Setup": Unseen Saboteur, Platoon Commander, You're Not All the Same to Me, Strike Team Leader (elige el jugador) */
function upSetup(D,S,X){const A_=AttackL();ctSetup(D,S);irrSetup(D,S);for(const id in S.units){const u=S.units[id];if(!u.defeated&&AttackL().upHas(D,u,'Mechanical Carnage')){u.mcAdv=1;if(!(u.kwAdd=u.kwAdd||[]).includes('Self-Destruct 4'))u.kwAdd.push('Self-Destruct 4')}} /* Mechanical Carnage: 1 ficha Advantage en la carta (primera Fase de Mando) */ for(const id in S.units){const u=S.units[id];if(u.defeated||!AttackL().hasK(D,u,/^Hunted$/i))continue;if(alive(S,1-u.owner).some(x=>AttackL().hasK(D,S.units[x],/^Bounty$/i))){u.tokens.bounty=(u.tokens.bounty||0)+1}} // Hunted: 1 ficha Bounty si algún enemigo tiene Bounty
 for(const p of order(S))for(const id of alive(S,p)){const u=S.units[id];
  {const sp_=AttackL().kwVal(AttackL().ukw(D,u),'Scouting Party');if(sp_){const sx=AttackL().kwVal(AttackL().ukw(D,u),'Scout')||1;const dU=D.units[u.def],afU=u.aff||dU.aff;const cand=alive(S,p).filter(x=>{if(x===id)return false;const V=S.units[x],dV=D.units[V.def];return /Trooper$/.test((dV.type||'').trim())&&!AttackL().hasK(D,V,/^Scout( \d+)?$/i)&&(dV.faction===dU.faction||(afU&&afU===(V.aff||dV.aff)))});
   if(cand.length)push(S,{k:'units',p,eff:'scoutParty',cand,min:0,max:Math.min(sp_,cand.length),data:{src:id,x:sx,txt:'Scouting Party '+sp_+': elige hasta '+sp_+' unidades Trooper aliadas sin Scout (misma Facción o Afiliación) que ganan Scout '+sx}})}}
  if(AttackL().hasK(D,u,/^Bounty$/i)){const cand=alive(S,1-p).filter(x=>['Corps','Special Forces'].includes(rankOf(D,S.units[x])));if(cand.length)push(S,{k:'units',p,eff:'bountyPick',cand,min:1,max:1,data:{src:id,txt:'Bounty: elige una unidad enemiga Corps o Special Forces; gana 1 ficha Bounty'}})}
  if(AttackL().hasK(D,u,/^Complete the Mission$/i))push(S,{k:'place',p,eff:'cmTok',r:0.5,c:{terr:'contested'},data:{src:id}});
  if(A_.upHas(D,u,'Squadron Leader'))for(const x of alive(S,p))if(D.units[S.units[x].def].name===D.units[u.def].name)S.units[x].squadron=true; // Setup: cada unidad aliada con el mismo nombre gana una ficha Squadron
  if(hasKw(D,u,/^Transport$/)){const wlo=S.players[p].bf==='ohnaka'&&D.units[u.def].name==='WLO-5 Speeder Tank';const taken=alive(S,p).map(x=>S.units[x].transport).filter(Boolean);const txOk=x=>{for(const i of (S.units[x].upgrades||[])){const t=(D.upgrades[i]&&D.upgrades[i].txt)||'';if(/cannot be Deployed or issued Orders using the Transport keyword/i.test(t)){if(!/unless the unit with Transport has the same Affiliation as this unit/i.test(t))return false;const ha=S.units[x].aff||D.units[S.units[x].def].aff;if(ha&&(u.aff||D.units[u.def].aff)!==ha)return false}}return true};let cand=alive(S,p).filter(x=>x!==id&&txOk(x)&&!S.units[x].vanguard&&/Trooper$/.test((D.units[S.units[x].def].type||'').trim())&&(!wlo||(D.units[S.units[x].def].name==='Weequay Pirates'&&!taken.includes(x))));if(cand.length)push(S,{k:'units',p,eff:'transportPick',cand,min:wlo?1:0,max:1,data:{src:id,txt:'Transport: elige la unidad Trooper aliada que transporta '+D.units[u.def].name}})}const oth=alive(S,p).filter(x=>x!==id);const rk=x=>rankOf(D,S.units[x]);
  if(A_.upHas(D,u,'Unseen Saboteur')){const cand=oth.filter(x=>isTrooper(D,S.units[x])&&rk(x)!=='Commander'&&rk(x)!=='Operative'&&!hasKw(D,S.units[x],/^Prepared Position$/));if(cand.length)push(S,{k:'units',p,eff:'upSetupKw',cand,min:1,max:1,data:{kw:'Prepared Position',up:'Unseen Saboteur',txt:'Unseen Saboteur: elige otra unidad Trooper aliada (no Commander ni Operative) que gana Prepared Position'}})}
  if(A_.upHas(D,u,'Platoon Commander')){const cand=alive(S,p).filter(x=>isTrooper(D,S.units[x])&&rk(x)==='Corps');if(cand.length)push(S,{k:'units',p,eff:'upSetupKw',cand,min:1,max:1,data:{kw:'Retinue: Imperial Agent',up:'Platoon Commander',txt:'Platoon Commander: elige 1 unidad Corps Trooper aliada que gana Retinue: Imperial Agent'}})}
  if(A_.upHas(D,u,"You're Not All the Same to Me")){const cand=alive(S,p).filter(x=>D.units[S.units[x].def].name==='Clone Trooper Infantry');if(cand.length)push(S,{k:'units',p,eff:'upSetupKw',cand,min:1,max:1,data:{kw:'Retinue: Plo Koon',up:"You're Not All the Same to Me",txt:"You're Not All the Same to Me: elige 1 unidad Clone Trooper Infantry aliada que gana Retinue: Plo Koon"}})}
  if(A_.upHas(D,u,'Strike Team Leader')){const af=u.aff||D.units[u.def].aff,fc=u.facOv||D.units[u.def].faction;const cand=oth.filter(x=>rk(x)==='Special Forces'&&((af&&(S.units[x].aff||D.units[S.units[x].def].aff)===af)||D.units[S.units[x].def].faction===fc));if(cand.length)push(S,{k:'units',p,eff:'upSetupKw',cand,min:0,max:1,data:{stl:id,up:'Strike Team Leader',txt:'Strike Team Leader: puedes elegir una unidad Special Forces aliada (misma Afiliación o Facción): ganará 1 Aim o 1 Dodge al inicio de cada Fase de Activación si está a Range 2'}})}}}
/* Inicio de la Fase de Activación: Retinue (p.54) y Strike Team Leader: 1 Aim o 1 Dodge, elige el jugador */
function retinue(D,S,ev){const A_=AttackL();for(const id in S.units){const u=S.units[id];if(u.defeated||!u.deployed)continue;let n=0;const names=[];
  for(const k of kwList(D,u).filter(k=>/^Retinue:/i.test(k))){const spec=k.replace(/^Retinue:\s*/i,'');if(alive(S,u.owner).some(x=>x!==id&&S.units[x].deployed&&coordMatch(D,S.units[x],spec)&&gapUnits(D,u,S.units[x])<=12.001)){n++;names.push(k)}}
  if(u.stl&&S.units[u.stl]&&!S.units[u.stl].defeated&&S.units[u.stl].deployed&&A_.upHas(D,S.units[u.stl],'Strike Team Leader')&&gapUnits(D,u,S.units[u.stl])<=12.001){n++;names.push('Strike Team Leader')}
  for(const nm of names)push(S,{k:'choice',p:u.owner,eff:'upActOpt',opts:['aim','dodge'],data:{uid:id,name:nm,txt:nm+': elige 1 ficha',optl:{aim:'Ganar 1 Aim',dodge:'Ganar 1 Dodge'}}})}}
function trenchCover(D,S,u){if(!(S.trench||[]).length||u.defeated)return false;const live=u.minis.filter(m=>!m.dead&&m.x!=null);if(!live.length)return false;const key=Geo.baseKey(D.units[u.def]);return S.trench.some(q=>q.owner===u.owner&&live.every(m=>Geo.gap(Geo.baseShape(key,m.x,m.y,m.ang),{t:'c',x:q.x,y:q.y,r:q.r})<=3.001))}
function trenchDeployOk(D,S,u,pos){return !(S.trench||[]).some(q=>q.owner===u.owner)||(S.trench||[]).some(q=>q.owner===u.owner&&pos.every(p=>Geo.gap(Geo.baseShape(Geo.baseKey(D.units[u.def]),p.x,p.y,p.ang||0),{t:'c',x:q.x,y:q.y,r:q.r})<=3.001))}
function stage1(D,S,X){ // Desplegar en Posiciones Preparadas (alternando, azul primero)
 if(!S.creedAsked){S.creedAsked=true;for(const p of order(S)){const P=S.players[p];if(P.bf!=='mando'||P.armyAff!=='Creedless'||!(P.creed||[]).length)continue;const cl=alive(S,p).filter(id=>affOf(D,S.units[id])==='Creedless');
  if(P.creed.includes('Veterans')&&cl.length)push(S,{k:'units',p,eff:'creedDaunt',cand:cl,min:Math.min(2,cl.length),max:2,data:{txt:'Veterans: elige 2 unidades Creedless aliadas; cada una gana Dauntless'}});
  if(P.creed.includes('Rapid Deployment')&&cl.length)push(S,{k:'units',p,eff:'tempestSet',cand:cl,min:0,max:2,data:{txt:'Rapid Deployment: aparta hasta 2 unidades Creedless (ficha Advantage); la primera vez que se activen se despliegan en cohesión a más de Range 2 de enemigos'}})}if(S.pend.length)return}
 if(!S.a224Asked){S.a224Asked=true;S.trench=S.trench||[];for(const p of order(S)){if(S.players[p].bf!=='a224')continue;for(let k=1;k<=2;k++)push(S,{k:'place',p,eff:'trenchPlace',r:0,c:{},data:{txt:'224th Armored Division (Trincheras): coloca la ficha Trench '+k+'/2 en tu Territorio aliado (ficha Advantage; cobertura pesada para Troopers completamente a Range ½)'}});const cand=alive(S,p).filter(id=>isTrooper(D,S.units[id]));if(cand.length)push(S,{k:'units',p,eff:'a224PP',cand,min:0,max:Math.min(2,cand.length),data:{txt:'224th Armored Division (Prepared Positions): elige hasta 2 unidades Trooper aliadas; al desplegarse, si ya tienen Prepared Positions ganan 1 Aim; si no, la ganan'}})}if(S.pend.length)return}
 if(!S.tempestAsked){S.tempestAsked=true;for(const p of order(S)){if(S.players[p].bf!=='tempest')continue;const cand=alive(S,p).filter(id=>['Special Forces','Support'].includes(D.units[S.units[id].def].rank));if(cand.length){push(S,{k:'units',p,eff:'tempestSet',cand,min:0,max:1,data:{txt:'Tempest Force: puedes apartar 1 unidad Special Forces o Support (recibe una ficha Advantage); se desplegará en cohesión la primera vez que se active'}})}}if(S.pend.length)return}

 if(S.mission&&S.mission.name==='tp:THE BIG ONE'&&!S.ppStaged){S.ppStaged=true;const red=1-S.blue,tr=alive(S,red).filter(id=>isTrooper(D,S.units[id]));if(tr.length){unitsDec(S,red,'bigOnePP',tr,0,Math.ceil(tr.length/2));return}}

 // Detachment (reglamento): en el paso «Deploy in Prepared Positions», la unidad con Detachment gana Infiltrate o Prepared Position el resto de la partida si su unidad base (nombre o tipo indicado, sin Detachment, una por destacamento) la tiene
 if(!S.detInh){S.detInh=true;for(const p of [0,1]){const ids=alive(S,p),used=new Set(),detKw=id=>((D.units[S.units[id].def].kw||[]).map(k=>/^Detachment: (.+)$/i.exec(k)).filter(Boolean).map(m=>m[1]));
  const hostOk=(h,x)=>{const d=D.units[S.units[h].def];return !detKw(h).length&&(d.name===x||d.type===x)};const has=h=>hasKw(D,S.units[h],/^(Prepared Position|Infiltrate)$/);
  for(const id of ids){const xs=detKw(id);if(!xs.length||S.units[id].deployed)continue;const hs=ids.filter(h=>h!==id&&!used.has(h)&&xs.some(x=>hostOk(h,x)));hs.sort((q,r)=>(has(r)?1:0)-(has(q)?1:0));const h=hs[0];if(h===undefined)continue;used.add(h);
   for(const k of ['Prepared Position','Infiltrate'])if(hasKw(D,S.units[h],new RegExp('^'+k+'$'))&&!hasKw(D,S.units[id],new RegExp('^'+k+'$'))){(S.units[id].kwAdd=S.units[id].kwAdd||[]).push(k)}}}}
 const lists=order(S).map(p=>alive(S,p).filter(id=>!S.units[id].deployed&&hasKw(D,S.units[id],/^Prepared Position$/)));
 const n=Math.max(lists[0].length,lists[1].length);
 for(let i=0;i<n;i++)for(let k=0;k<2;k++)if(lists[k][i])push(S,{k:'place',p:order(S)[k],eff:'prepDeploy',uid:lists[k][i],r:1,optional:!S.units[lists[k][i]].ppForced,c:{terr:'allied',p:order(S)[k]},data:{}});
 S.setupStage=2}
// Llamado por el motor cuando la cola queda vacía
function afterPend(D,S,X){
 if(S.phase==='setup'){
  if(S.setupStage===0)stage0(D,S,X);
  if(!S.pend.length&&S.setupStage===0.5){S.setupStage=1;upSetup(D,S,X)}
  if(!S.pend.length&&S.setupStage===1)stage1(D,S,X);
  if(!S.pend.length&&S.setupStage===2){S.setupStage=3;return 'startGame'}}
 return null}
// ---------- hooks del motor ----------
// Al crear los Pools: fin de la Fase de Mando + inicio de la 1ª Fase de Activación
function afterPools(D,S,X,ev){
 for(const p of order(S)){const a=S.adv[p];if(!a)continue;
  if((a.name==='ORDNANCE'||a.name==='STRAFING RUN')&&!a.used)push(S,{k:'place',p,eff:a.name==='ORDNANCE'?'ordnanceTok':'airTok',r:0.5,optional:true,c:{},data:{}})}
 if(S.round===1){
  for(const p of order(S)){const a=S.adv[p];if(!a)continue;const u=alive(S,p);
   switch(a.name){
    case 'CUNNING DEPLOYMENT':{const n=Math.min(3,u.length);if(n)push(S,{k:'units',p,eff:'cunning',cand:u,min:n,max:n});break}
    case 'BLACK OPS':{const cand=u.filter(id=>{const x=S.units[id];return isTrooper(D,x)&&['Corps','Special Forces'].includes(rankOf(D,x))&&x.minis.filter(m=>!m.dead).length<=6});if(cand.length)push(S,{k:'units',p,eff:'blackops',cand,min:1,max:1});break}
    case 'RAPID DEPLOYMENT':{const cand=u.filter(id=>{const x=S.units[id];return rankOf(D,x)==='Corps'&&/Clone Trooper/.test(typeOf(D,x))});if(cand.length)push(S,{k:'units',p,eff:'rapid',cand,min:0,max:2});break}
    case 'ARMORED ASSAULT':{const cand=u.filter(id=>isVehicle(D,S.units[id]));if(cand.length)push(S,{k:'units',p,eff:'armored',cand,min:0,max:3});break}
    case 'ADVANCED INTEL':S.players[p].pass++;ev0(ev,{t:'advIntel',p});break;
   }}
  sec().firstActivation(D,S,X,ev)}}
// Empieza el turno de emitir órdenes de p
function beginIssue(D,S,X,p,ev){const a=S.adv[p];if(!a||a.tok<=0)return;
 if(a.name==='COORDINATED STRIKE'){const cand=alive(S,p).filter(id=>unitFac(D,S.units[id])==='GAR');if(cand.length)push(S,{k:'choice',p,eff:'advIssue',opts:['use','skip'],data:{}})}
 if(a.name==='COMMAND OVERRIDE'){const cand=alive(S,p).filter(id=>!S.units[id].order&&canBeIssued(D,S,id,id)&&hasKw(D,S.units[id],/^AI(:|$)/));if(cand.length)push(S,{k:'choice',p,eff:'advIssue',opts:['use','skip'],data:{}})}}
// ¿puede esta unidad recibir una Orden? (Scrambled Orders enemigo)
function gapUnits(D,a,b){let g=1e9;const A=AttackL();a.minis.forEach((m,i)=>{if(m.dead)return;const sa=A.miniShape(D,a,i).shape;b.minis.forEach((n,j)=>{if(n.dead)return;g=Math.min(g,Geo.gap(sa,A.miniShape(D,b,j).shape))})});return g}
function canBeIssued(D,S,uid,issuer){const u=S.units[uid];{const CL=(typeof require!=='undefined')?require('./calamity.js'):root.Calamity;if(CL&&S.cal&&!CL.orderOk(D,S,uid))return false}
 if(u&&irrOn(S,u.owner)&&issuer!==uid&&!(issuer===undefined&&S.players[u.owner].commander===uid)&&!(u.deployed&&alive(S,u.owner).some(x=>x!==uid&&S.units[x].deployed&&!S.units[x].defeated&&D.units[S.units[x].def].rank==='Operative'&&gapUnits(D,u,S.units[x])<=6.001)))return false; // Irregulars: solo se emiten Órdenes a unidades a Range 1 de un Operative aliado (o a sí mismas)
 if(u&&u.tours&&AttackL().tfx(u,'Disillusioned'))return false; // Disillusioned: la unidad no puede recibir Órdenes
 if(CCx().issueBlocked(D,S,uid,issuer))return false;
 if(u&&u.baneHold)return false;
 if(u&&u.faulty&&issuer===uid)return false; // Faulty Equipment: solo Órdenes de una Carta de Mando (no auto-emisiones de mejoras/keywords)
 {const C=S.players[u.owner]&&S.players[u.owner].commander;if(u&&C===uid&&u.insBlock&&u.insRound===S.round&&(!issuer||issuer===uid)&&S.phase==='command'&&S.sub==='issue'&&alive(S,u.owner).some(x=>x!==uid&&!S.units[x].order))return false} // Insecure
 // p.41 Afiliación (excepción: A Beautiful Friendship, S.bfOk): una unidad con Afiliación solo puede recibir órdenes de una unidad aliada con la misma Afiliación
 /* Comms Jammer: unidades enemigas a Range 1 de quien la lleva no reciben órdenes salvo de sí mismas */
 {const is0=issuer||(S.players[u.owner]&&S.players[u.owner].commander);if(is0!==uid&&u.deployed)for(const id in S.units){const J=S.units[id];if(J.owner===u.owner||J.defeated||!J.deployed||!AttackL().upHas(D,J,'Comms Jammer'))continue;if(gapUnits(D,u,J)<=6.001)return false}}
 {const is1=issuer||(S.players[u.owner]&&S.players[u.owner].commander);if(AttackL().upHas(D,u,'Programmed Loyalty')&&is1&&S.units[is1]&&is1!==uid&&(S.units[is1].rank||D.units[S.units[is1].def].rank)!=='Commander')return false}
 {const C=S.players[u.owner]&&S.players[u.owner].commander; // Imperial Remnant: el Commander solo puede emitir Órdenes a unidades aliadas a Range 2
  if(S.players[u.owner].bf==='remnant'&&!issuer&&C&&C!==uid&&S.units[C]&&(!u.deployed||gapUnits(D,u,S.units[C])>12.001))return false}
 if(u.anyOrders===true)return true;
 if(u.anyOrders&&typeof u.anyOrders==='object'){const is_=issuer||(S.players[u.owner]&&S.players[u.owner].commander),I_=is_&&S.units[is_];if(I_&&is_!==uid&&((u.anyOrders.rank&&(I_.rank||D.units[I_.def].rank)===u.anyOrders.rank)||(u.anyOrders.fac&&(I_.facOv||D.units[I_.def].faction)===(u.facOv||D.units[u.def].faction))))return true} // anyOrders con restricción (Tristan Wren: Corps; Shaak Ti: misma Facción): si el emisor no cumple, se aplica la regla normal de Afiliación
 {const af=u.aff||D.units[u.def].aff;const is=issuer||(S.players[u.owner]&&S.players[u.owner].commander);if(af&&is&&S.units[is]&&is!==uid&&S.bfOk!==uid&&!(S.players[u.owner].bf==='shadow'&&S.units[is].transport===uid)&&(S.units[is].aff||D.units[S.units[is].def].aff)!==af&&!(AttackL().ukw(D,S.units[is]).some(k=>/^Allies of Convenience$/i.test(k))&&(AttackL().ukw(D,u).some(k=>/^Mercenary/i.test(k))||D.units[u.def].faction==='MERCENARY')))return false} // Allies of Convenience: puede dar Órdenes a unidades Mercenary aliadas sin importar su Afiliación
 for(const o of S.objs||[])if(o.name==='Comms Scrambler'&&o.owner!==u.owner&&gapUnitTo(D,u,o.x,o.y,o.r)<=6)return false;return true}
function coordMatch(D,u,spec){const def=D.units[u.def];const t=typeOf(D,u).toLowerCase(),nm=(def.name||'').toLowerCase();
 return spec.split(',').map(s=>s.trim().toLowerCase()).some(x=>{if(!x)return false;if(x===nm||x===t||t.endsWith(' '+x)||t===x)return true;
  {const fu=/^(republic|imperial|rebel|separatist|mercenary) unit$/.exec(x);if(fu){const fw=fu[1]==='imperial'?'empire':fu[1];return String(u.facOv||def.faction||'').toLowerCase()===fw}} // «Separatist unit»: unidades de esa Facción
  {const ic=/^(.+?) icon \+ (.+?) icon$/.exec(x);if(ic){const okI=w=>w==='mandalorian'?/mandalorian/i.test(t):String(u.rank||def.rank||'').toLowerCase()===w;return okI(ic[1])&&okI(ic[2])}} // «Mandalorian icon + Commander icon»: ambos iconos (tipo y rango)
  {const bx=x.replace(/ unit$/,'').replace(/-icon$/,'');if(bx==='ai'&&/ unit$/.test(x))return kwList(D,u).some(k=>/^AI\b/i.test(k)); // «AI Unit»: unidad con keyword AI
   {const rt=/^(corps|operative|commander|special forces|support|heavy) trooper$/.exec(bx);if(rt&&/ unit$/.test(x))return /trooper$/.test(t)&&String(u.rank||def.rank||'').toLowerCase()===rt[1]} // «Corps Trooper Unit»
   if(bx==='mercenary trooper')return /trooper$/.test(t)&&String(u.facOv||def.faction||'').toLowerCase()==='mercenary';
   if(/ unit$/.test(x)&&/^(clone trooper|droid trooper|trooper|vehicle)$/.test(bx))return bx==='trooper'?/trooper$/.test(t):bx==='vehicle'?/vehicle$/.test(t):t.endsWith(bx)} // «Trooper/Clone Trooper/Droid Trooper Unit»: tipo
  const m=/^(republic|imperial|rebel|separatist|mandalorian|droid|clone)\s+(.*)$/.exec(x);if(m&&m[2]!=='unit'){const f=m[1]==="imperial"?"empire":m[1];const okF=f==='mandalorian'?/mandalorian/i.test(def.name+t):f==='droid'?/droid/i.test(t):f==='clone'?/clone/i.test(t):(((u.facOv||def.faction)||'').toLowerCase().startsWith(f.slice(0,4)));return okF&&(t.endsWith(m[2])||nm===m[2]||String(u.rank||def.rank||'').toLowerCase()===m[2])}
  {const mr=/^(?:(.*?)\s+)?(commander|operative|corps|special forces|support|heavy)$/.exec(x);if(mr){const rk_=String(u.rank||def.rank||'').toLowerCase();const af_=String(u.aff||def.aff||'').toLowerCase();if(rk_===mr[2]&&(!mr[1]||mr[1]===af_||mr[1]===(def.faction||'').toLowerCase()))return true}} // Rango (y Afiliación/Facción opcional): p. ej. «Clan Saxon Commander»
  if(/ unit$/.test(x)){const k=x.replace(/ unit$/,'').replace(/-icon$/,'');return nm.includes(k)||t.includes(k)}return nm.includes(x)})}
// Tras emitir una Orden a uid: Coordinate
/* Efectos de recibir una Orden (emitida, Coordinate o a sí misma): Defend, Fire Support, Target, Disciplined, Tip of the Spear */
function orderFx(D,S,id,ev){const A_=AttackL(),u=S.units[id],p=u.owner;
 bfOrder(D,S,id,ev); // reglas de Battle Force al ser emitida una Orden (Stormtrooper Battalion: Surge): TODA Orden emitida (carta de mando, Coordinate/Direct, a sí misma, mejoras), no solo las de carta de mando
 if(A_.upHas(D,u,'Tip of the Spear')&&u.deployed){const c=alive(S,p).filter(x=>S.units[x].deployed&&S.units[x].tokens.suppression>0&&(x===id||gapUnits(D,u,S.units[x])<=6.001)); /* «an allied unit within Range 1»: sin «other» → incluye a la propia unidad (p.12: un objeto siempre está dentro de cualquier Range de sí mismo) */if(c.length)push(S,{k:'choice',p,eff:'upGive',opts:c.concat(['skip']),data:{tok:'unsupp',up:'Tip of the Spear',txt:'Tip of the Spear: elige una unidad aliada a Range 1 (puede ser la propia) que quita 1 Supresión'}})}
 const K=A_.ukw(D,u);const dx=A_.kwVal(K,'Defend');if(dx)u.tokens.dodge+=dx;
 if(K.some(k=>/^Fire Support$/i.test(k))&&/Trooper$|Ground Vehicle$/.test(D.units[u.def].type.trim())){u.tokens.standby=1;ev.push({t:'kwtok',unit:id,kw:'Fire Support',n:1,tok:'Standby'})}
 const tx=A_.kwVal(K,'Target');if(tx){u.tokens.aim+=tx;ev.push({t:'kwtok',unit:id,kw:'Target',n:tx,tok:'Aim'})}
 const ds=A_.kwVal(K,'Disciplined');if(ds&&u.tokens.suppression>0){const mx=Math.min(ds,u.tokens.suppression);push(S,{k:'choice',p,eff:'disciplined',opts:Array.from({length:mx+1},(_,i)=>String(mx-i)),data:{uid:id}})}}
const SELFTXT={'HQ Uplink':'HQ Uplink: ¿AGOTAR la carta para que esta unidad se emita una Orden a sí misma?','Seize The Initiative':'Seize The Initiative: ¿GASTAR la carta para que esta unidad se emita una Orden a sí misma?','Hacked Comms Unit':'Hacked Comms Unit: una unidad enemiga a Range 1 ha recibido una Orden. ¿Esta unidad se emite una Orden a sí misma?','Infantry Support':'Infantry Support: un Trooper aliado a Range 1 ha recibido una Orden. ¿Este vehículo se emite una Orden a sí mismo?'};
// Annul: cuando una unidad enemiga a Range 2 usa una mejora de Fuerza que no es Annul, si la unidad con Annul no está Suprimida puede ganar hasta 3 Supresión; tira 1 dado rojo de defensa por ficha y con algún block/surge cancela el efecto
const isForceUp=(D,name)=>AttackL().isForceUp(D,name);
function annulGate(D,S,userId,upName,cont,ev){const q=AttackL().annulCands(D,S,userId,upName);if(!q.length)return false;pushAnnul(D,S,q,userId,upName,cont);return true}
function pushAnnul(D,S,q,userId,upName,cont){const id=q[0],opts=['0'],optl={'0':'No usar Annul'};const inq=!AttackL().upHas(D,S.units[id],'Annul');for(let n=1;n<=(inq?1:3);n++){opts.push(String(n));optl[n]=inq?'Inquisitorius Training: tirar 1 dado rojo (sin Supresión)':'Ganar '+n+' Supresión y tirar '+n+' dado(s) rojo(s)'}
 push(S,{k:'choice',p:S.units[id].owner,eff:'annul',opts,data:{an:id,rest:q.slice(1),user:userId,up:upName,cont,txt:'Annul: «'+upName+'» de '+D.units[S.units[userId].def].name+' puede ser cancelada. ¿Cuántas fichas de Supresión ganar? (hasta 3)',optl}})}
function impOrdersAsk(D,S,p){const id=alive(S,p).find(x=>AttackL().upReady(D,S.units[x],'Improvised Orders'));if(!id||!S.players[p].pool.length)return;
 push(S,{k:'choice',p,eff:'impOrd',opts:['use','skip'],data:{uid:id,txt:'Improvised Orders: ¿AGOTAR la carta para sacar un segundo token de Orden y elegir uno de los dos?',optl:{use:'Agotar y sacar otro',skip:'No'}}})}
function selfAsk(S,id,up,ex){const u=S.units[id];if((S.pend||[]).some(q=>q.eff==='upSelfOrder'&&q.data.uid===id))return;push(S,{k:'choice',p:u.owner,eff:'upSelfOrder',opts:['use','skip'],data:{uid:id,up,ex:ex||null,txt:SELFTXT[up],optl:{use:'Emitirse una Orden',skip:'No'}}})}
/* Tras emitir sus órdenes el jugador p (paso Issue Orders): HQ Uplink, Seize The Initiative, Trusted Agent */
function issueStep(D,S,X,p,ev){const A_=AttackL();
 for(const id of alive(S,p)){const u=S.units[id];if(u.issKwRound===S.round)continue; // Direct / Entourage / Transport: durante el paso Issue Orders puede emitir una Orden a la unidad indicada (FAQ/Keywords)
  const ks=kwList(D,u);const dk=ks.filter(k=>/^Direct: /i.test(k)).map(k=>k.replace(/^Direct:\s*/i,'')),ek=ks.filter(k=>/^Entourage: /i.test(k)).map(k=>k.replace(/^Entourage:\s*/i,''));
  const cand=[];for(const x of alive(S,p)){if(x===id)continue;const V=S.units[x];if(V.order||!canBeIssued(D,S,x,id))continue;
   const near=V.deployed&&u.deployed&&gapUnits(D,u,V)<=12.001;
   if(near&&dk.some(sp=>coordMatch(D,V,sp)))cand.push(x);else if(near&&ek.some(sp=>D.units[V.def].name.toLowerCase()===sp.toLowerCase().trim()))cand.push(x);
   else if(u.transport===x&&(S.round||1)===1)cand.push(x)}
  if(cand.length){u.issKwRound=S.round;push(S,{k:'units',p,eff:'coordinate',cand:[...new Set(cand)],min:0,max:1,data:{src:id,txt:D.units[u.def].name+': puede emitir una Orden a una unidad aliada (Direct / Entourage / Transport)'}})}}
 for(const id of alive(S,p)){const u=S.units[id];
  if(!u.order&&canBeIssued(D,S,id,id)){if(A_.upReady(D,u,'HQ Uplink'))selfAsk(S,id,'HQ Uplink','x');else if(A_.upReady(D,u,'Seize The Initiative'))selfAsk(S,id,'Seize The Initiative','X')}
  if(A_.upReady(D,u,'Trusted Agent')){const cand=alive(S,p).filter(x=>!S.units[x].order&&rankOf(D,S.units[x])==='Commander'&&(x===id||(()=>{const sv=S.units[x].anyOrders;S.units[x].anyOrders=true;const ok=canBeIssued(D,S,x,id);S.units[x].anyOrders=sv;return ok})()));
   if(cand.length)push(S,{k:'choice',p,eff:'upTrusted',opts:cand.concat(['skip']),data:{uid:id,txt:'Trusted Agent: ¿GASTAR la carta? Elige un Commander aliado: recibe una Orden de esta unidad (sin importar la Afiliación)'}})}}}
/* Fase Final, inicio del paso Quitar fichas: Vigilance, Defend in Depth, Go for Broke (elige el jugador) */
function keepTokens(D,S,X,ev){const A_=AttackL();for(let p=0;p<S.players.length;p++){if(S.players[p].armyAff!=='Clan Kryze')continue;const opts=[];for(const id of alive(S,p)){const u=S.units[id];if(!u.deployed)continue;for(const t of ['aim','dodge','standby','surge'])if((u.tokens[t]||0)>0)opts.push(id+':'+t)}if(opts.length)for(let i=0;i<3;i++)push(S,{k:'choice',p,eff:'kryzeKeep',opts:opts.concat(['skip']),data:{txt:'Clan Kryze: elige hasta 3 fichas verdes de unidades aliadas que NO se retiran ('+(i+1)+'/3)'}})}
for(const id in S.units){const u=S.units[id];if(u.defeated||!u.deployed)continue;const p=u.owner;
  const near=(d,tok)=>alive(S,p).filter(x=>{const V=S.units[x];return V.deployed&&isTrooper(D,V)&&(V.tokens[tok]||0)>0&&(x===id||gapUnits(D,u,V)<=d+0.001)});
  if(A_.upHas(D,u,'Vigilance')){const cand=near(12,'dodge');const corps=cand.filter(x=>rankOf(D,S.units[x])==='Corps');
   if(cand.length){if(corps.length>=2&&corps.length<cand.length)push(S,{k:'choice',p,eff:'upVig',opts:['corps','one','skip'],data:{uid:id,cand,corps,txt:'Vigilance: ¿qué unidades conservan 1 Dodge?',optl:{corps:'Hasta 2 unidades Corps',one:'1 unidad Trooper',skip:'Ninguna'}}});
    else push(S,{k:'units',p,eff:'upKeep',cand,min:0,max:corps.length===cand.length?2:1,data:{tok:'dodge',up:'Vigilance',txt:'Vigilance: elige '+(corps.length===cand.length?'hasta 2 unidades Corps':'1 unidad Trooper')+' a Range 2 que conserva 1 Dodge'}})}}
  if(A_.upHas(D,u,'Defend in Depth')){const cand=near(6,'aim');if(cand.length)push(S,{k:'units',p,eff:'upKeep',cand,min:0,max:1,data:{tok:'aim',up:'Defend in Depth',txt:'Defend in Depth: elige 1 Trooper aliado a Range 1 que conserva 1 Aim'}})}
  if(A_.upHas(D,u,'Go for Broke')&&u.tokens.suppression>0){const g=['aim','dodge','standby','surge'].filter(t=>(u.tokens[t]||0)>0);if(g.length)push(S,{k:'choice',p,eff:'upBroke',opts:g.concat(['skip']),data:{uid:id,txt:'Go for Broke: ¿NO quitar Supresión esta ronda y conservar 1 ficha verde? Elige la ficha',optl:{aim:'Conservar 1 Aim',dodge:'Conservar 1 Dodge',standby:'Conservar Standby',surge:'Conservar 1 Surge',skip:'No (quitar fichas normal)'}}})}}}
/* Final de la Activación: Extra Supplies, Emergency Stims */
function upEndAct(D,S,X,uid,ev){const A_=AttackL(),u=S.units[uid];if(!u)return;
 if(!u.defeated&&u.deployed&&A_.hasK(D,u,/^Latent Power$/i)&&!/Vehicle$/.test((D.units[u.def].type||'').trim())&&D.units[u.def].courage!=='-'&&D.units[u.def].courage!==null)push(S,{k:'choice',p:u.owner,eff:'latent',opts:['use','skip'],data:{uid,txt:'Latent Power: ¿ganar 1 ficha de Supresión para tirar 1 dado rojo de defensa? (Surge: 2 Supresión y 2 Immobilize a un enemigo a Alcance 1; Blank: quita 1 Herida o 1 Veneno a un aliado)'}});
 if(u.stims&&!u.stimsWait){const n=u.stims;delete u.stims;if(!u.defeated){ev.push({t:'upfx',unit:uid,up:'Emergency Stims',txt:'sufre las '+n+' Heridas aplazadas'});wound(D,S,uid,n,ev,null)}}
 delete u.stimsWait;
 if(!u.defeated&&A_.upReady(D,u,'Extra Supplies')&&u.upx){const L=(u.upgrades||[]).map(i=>D.upgrades[i]).filter(x=>x&&x.type!=='Force'&&u.upx[x.name]==='x').map(x=>x.name);
  if(L.length)push(S,{k:'choice',p:u.owner,eff:'upSupplies',opts:L.concat(['skip']),data:{uid,txt:'Extra Supplies: ¿GASTAR la carta para enderezar 1 mejora (no de la Fuerza)?',optl:{skip:'No'}}})}
 if(!u.defeated&&u.deployed&&A_.upReady(D,u,'Unstable Astromech')){const opts=[];for(const id in S.units){const E_=S.units[id];if(E_.owner===u.owner||E_.defeated||!E_.deployed)continue;if(A_.autoChoices(D,S,uid,id))opts.push('atk:'+id);if(opts.length>=6)break}
  push(S,{k:'choice',p:u.owner,eff:'upAstro',opts:opts.concat(['move','skip']),data:{uid,txt:'Unstable Astromech: ¿GASTAR la carta para hacer un ataque o un Movimiento? Después tiras 3 dados negros: 1 Herida por cada impacto o crítico',optl:{move:'Gastar: Movimiento',skip:'No'}}})}}
// Tras emitir una Orden a uid: Hacked Comms Unit, Infantry Support, Coordinate
function afterIssued(D,S,X,uid,ev){const u=S.units[uid];{const CC=(typeof require!=='undefined')?require('./cardcmd.js'):root.CardCmd;if(CC&&CC.chainIssued)CC.chainIssued(D,S,uid,false)}{const A_=AttackL();if(u.deployed&&!u.defeated)for(const id in S.units){const H=S.units[id];if(id===uid||H.defeated||!H.deployed||H.order)continue;
   if(H.owner!==u.owner&&S.phase==='command'&&A_.upHas(D,H,'Hacked Comms Unit')&&canBeIssued(D,S,id,id)&&gapUnits(D,u,H)<=6.001)selfAsk(S,id,'Hacked Comms Unit');
   if(H.owner===u.owner&&isTrooper(D,u)&&A_.upHas(D,H,'Infantry Support')&&canBeIssued(D,S,id,id)&&gapUnits(D,u,H)<=6.001)selfAsk(S,id,'Infantry Support')}}
 if(u.deployed&&!u.defeated){const tw=kwList(D,u).filter(k=>/^This Is the Way:/i.test(k)).map(k=>k.replace(/^This Is the Way:\s*/i,'')).join(' or ').split(/\s+or\s+/i).map(x=>/^(Aim|Dodge|Move|Recover|Standby)\s*(\d+)?/i.exec(x.trim())).filter(Boolean).map(m=>({act:m[1].toLowerCase(),x:+(m[2]||1)}));
  if(tw.length){const seen=new Set(),O=tw.filter(o=>!seen.has(o.act+o.x)&&seen.add(o.act+o.x));
   const near_=alive(S,u.owner).filter(id=>id!==uid&&S.units[id].deployed&&gapUnits(D,u,S.units[id])<=12.001);
   if(near_.length){if(O.length>1)push(S,{k:'choice',p:u.owner,eff:'twOpt',opts:O.map(o=>o.act+o.x).concat(['skip']),data:{uid,txt:'This Is the Way: elige la acción que realizarán unidades aliadas a Range 2 de '+D.units[u.def].name+' (acción gratuita)',optl:Object.fromEntries(O.map(o=>[o.act+o.x,o.act[0].toUpperCase()+o.act.slice(1)+' (hasta '+o.x+' unidades)']).concat([['skip','Ninguna']])),O}});
    else push(S,{k:'units',p:u.owner,eff:'twAct',cand:near_,min:0,max:Math.min(O[0].x,near_.length),data:{uid,act:O[0].act}})}}}
 const ks=kwList(D,u).filter(k=>/^Coordinate:/i.test(k));if(!ks.length||u.defeated)return;
 const cand=alive(S,u.owner).filter(id=>id!==uid&&!S.units[id].order&&canBeIssued(D,S,id,uid)&&gapUnitTo(D,S.units[id],...(()=>{const m=mini0(u);return [m.x,m.y,1]})())<=(AttackL().upHas(D,u,'Command Control Array')||AttackL().upHas(D,u,'OOM-Series Battle Droid')?12:6)+0.01&&ks.some(k=>coordMatch(D,S.units[id],k.replace(/^Coordinate:\s*/i,''))));
 if(cand.length)push(S,{k:'units',p:u.owner,eff:'coordinate',cand,min:0,max:1,data:{src:uid}})}
// Inicio de la Fase Final (antes de puntuar). Devuelve true si quedan decisiones.
function goRecover(D,S,X){if(S.mission&&S.mission.name==='tp:GOLDEN OPPORTUNITY'&&S.goTok){const R=1-S.blue;unitsDec(S,R,'goRec',alive(S,R).filter(id=>['aim','dodge','surge'].some(k=>S.units[id].tokens[k]>0)),0,3,{txt:'Golden Opportunity (ventaja Roja): elige hasta 3 unidades aliadas; cada una puede quitar 1 ficha verde y se pone 1 ficha equivalente en la carta'})}}
function startEnd(D,S,X,ev){const r=X.rnd;

 if(S.mission&&S.mission.name==='tp:WIPE THEM OUT'){const M=S.mission,red=1-S.blue,ev_=M.poi.find(q=>q.type==='Evacuation Point'&&!q.destroyed);
  if(ev_){const cs=Mission.contesting(D,S,ev_);if(Mission.securedBy(cs)===red&&cs[red].length){const opts=['skip'],optl={skip:'No evacuar ninguna unidad'};for(const id of cs[red]){opts.push(id);optl[id]='Evacuar '+D.units[S.units[id].def].name}
   push(S,{k:'choice',p:red,eff:'transport',opts,data:{txt:'Get to Your Transports: aseguras el Punto de Evacuación. Puedes elegir una unidad aliada que lo Contesta: ganas 2 VP y se retira del campo (+1 VP en la ronda 3, +2 en las rondas 4-5 si es Commander u Operative)',optl}})}}}
 if(S.mission&&S.mission.name==='tp:THE HAMMER FALLS'&&S.mission.bomb){const M=S.mission,bb=M.bomb;M.bomb=null;let n=0;
  for(const q of M.poi)if(!q.destroyed&&q.type==='Defense Cannon'&&Mission.securedBy(Mission.contesting(D,S,q))!==S.blue)n++;
  const faces=[];let hits=0;for(let i=0;i<n;i++){const f=Dice.rollDie(X.rnd,'atk','black').face;faces.push(f);if(f==='hit'||f==='crit')hits++}
  const hitU=[];if(hits)for(const id in S.units){const u=S.units[id];if(u.defeated||!u.deployed)continue;if(u.minis.some(mm=>!mm.dead&&mm.x!=null&&Geo.gap(Geo.baseShape(Geo.baseKey(D.units[u.def]),mm.x,mm.y,mm.ang),{t:'c',x:bb.x,y:bb.y,r:0})<=6.001)){addSupp(D,S,id,hits,ev);hitU.push(id)}}
  ev.push({t:'bombard',x:bb.x,y:bb.y,faces,units:hitU})}
 if(S.mission&&S.mission.name==='tp:CAUGHT IN THE ACT'&&S.round>=2){const M=S.mission,red=1-S.blue,opts=['skip'],optl={skip:'No destruir ningún Material Cache'};
  for(const q of M.poi){if(q.destroyed||q.type!=='Material Cache')continue;const cs=Mission.contesting(D,S,q);if(Mission.securedBy(cs)!==red)continue;
   for(const id of cs[red])if(S.units[id].bomb){const k=q.id+':'+id;opts.push(k);optl[k]='Usar la bomba de '+D.units[S.units[id].def].name+' en el Material Cache '+q.id}}
  if(opts.length>1)push(S,{k:'choice',p:red,eff:'cacheBomb',opts,data:{txt:'Caught in the Act: puedes elegir un Material Cache que aseguras y contestado por una unidad con Bomba: se retira la bomba y se tira 1 dado rojo de defensa por cada unidad enemiga que lo contesta; sin Bloqueos, el caché se destruye',optl}})}

 if(S.mission&&S.mission.name==='tp:GOLDEN OPPORTUNITY'){const M=S.mission,ramp=M.poi.find(q=>q.type==='Cargo Ramp');
  for(const q of M.poi)if(!q.destroyed&&q.type==='Military Equipment'&&q.moved!==S.round&&Mission.securedBy(Mission.contesting(D,S,q))===S.blue)push(S,{k:'place',p:S.blue,eff:'mtPlace',r:1,optional:true,c:{},data:{poi:q.id,from:{x:q.x,y:q.y},max:6,goal:ramp?{x:ramp.x,y:ramp.y}:null,ramp:true,txt:'Moving Equipment: puedes colocar el equipo que aseguras hasta Range 1 de su posición (si queda a Range ½ de la Cargo Ramp, se retira)'}})}
 // Ordnance / Strafing Run
 for(const p of order(S)){const a=S.adv[p];if(!a)continue;
  if(a.name==='ORDNANCE'&&a.tokObj){const o=S.objs.find(x=>x.id===a.tokObj);a.tokObj=null;S.objs=S.objs.filter(x=>x!==o&&x.id!==o.id);if(o){const R=roll3(r)(3);ev0(ev,{t:'ordnance',p,hits:R.h,crits:R.c});
    for(const id of Object.keys(S.units)){const u=S.units[id];if(u.defeated||!u.deployed)continue;if(gapUnitTo(D,u,o.x,o.y,o.r)>6)continue;
     if(hasKw(D,u,/^Armor( \d+)?$/)||isVehicle(D,u))wound(D,S,id,2*R.c+R.h,ev,null);else addSupp(D,S,id,R.c+R.h,ev)}}}
  if(a.name==='STRAFING RUN'&&a.tokObj){const o=S.objs.find(x=>x.id===a.tokObj);if(o)push(S,{k:'place',p,eff:'strafeDir',r:0,c:{},data:{tok:o.id}})}}
 if(S.round===1)for(const p of order(S))for(const id of alive(S,p)){const u=S.units[id];if(u.deployed&&(hasKw(D,u,/^Reinforcements$/)||(rankOf(D,u)==='Corps'&&alive(S,p).some(v=>v!==id&&S.units[v].deployed&&AttackL().upHas(D,S.units[v],'Proven Tactician')&&gapUnits(D,u,S.units[v])<=6))))push(S,{k:'place',p,eff:'reinf',uid:id,r:0,optional:true,c:{},data:{}})}
 bbEndFx(D,S,X,ev);
 sec().startEnd(D,S,X,ev);
 return S.pend&&S.pend.length>0}
const sec=()=>Sec||NOOP;
// Inicio de la activación de uid (antes de Rally): decisiones opcionales
const speedOf0=(D,u)=>u.speedRound||Math.max(0,D.units[u.def].speed+(u.speedAdd||0));
function startActivation(D,S,X,uid,ev){const u=S.units[uid],p=u.owner,a=S.adv[p];
 if(a&&a.name==='NO TIME TO LOSE'&&S.players[p].pass>0)push(S,{k:'choice',p,eff:'ntl',opts:['aimdodge','recover','skip'],data:{uid}});
 {const A_=AttackL();if(u.deployed&&!u.defeated){
  ctUnitStart(D,S,uid,ev);
  wbcStart(D,S,uid,ev);
  if(A_.upHas(D,u,'Mechanical Carnage')&&(u.mcAdv||0)>0)push(S,{k:'choice',p,eff:'mcSpend',opts:['use','no'],data:{uid,txt:'Mechanical Carnage: ¿gastar 1 ficha Advantage de la carta para hacer una acción de Ataque adicional? (hasta el fin del Turno no podrá atacar a una unidad a la que ya haya atacado este Turno)',optl:{use:'Gastar Advantage: Ataque adicional',no:'No'}}});
  {const PP=S.players[p],cn=PP.played!==null&&D.commands[PP.played].name;if(cn==='Tactical Strike'&&u.order&&u.order.faceup&&(D.units[u.def].name==='Iden Versio'||rankOf(D,u)==='Special Forces')&&speedOf0(D,u)>=1)push(S,{k:'choice',p,eff:'upStart',opts:['skip','use'],data:{uid,up:'Tactical Strike',kind:'tactstrike',txt:'Tactical Strike: ¿reducir tu Velocidad máxima a 1 hasta el final de esta Activación para ganar Steady y Tactical 1?',optl:{use:'Velocidad 1: Steady y Tactical 1',skip:'No'}}})}
  if(A_.hasK(D,u,/^Attack Run$/i)){const sp=speedOf0(D,u);const o=['skip','plus'].concat(sp>1?['minus']:[]);push(S,{k:'choice',p,eff:'upStart',opts:o,data:{uid,up:'Attack Run',kind:'attackrun',txt:'Attack Run: ¿aumentar o reducir en 1 la Velocidad hasta el final de esta Activación?',optl:{skip:'No cambiar',plus:'Velocidad +1',minus:'Velocidad -1'}}})}
  if(A_.hasK(D,u,/^Wheel Mode$/i)&&!u.wheel)push(S,{k:'choice',p,eff:'upStart',opts:['skip','use'],data:{uid,up:'Wheel Mode',kind:'wheel',txt:'Wheel Mode: ¿cambiar la Velocidad a 3 hasta el final de la Activación? Hasta el final de la Ronda pierde Unconcerned, gana AI: Move y Cover 2, y no puede atacar ni voltear sus fichas de Escudo.',optl:{use:'Modo rueda',skip:'No'}}})}}
 sec().startActivation(D,S,X,uid,ev);cachePush(D,S,uid)}
function onSuppressed(ctx,D,S,uid,ev){const u=S.units[uid],a=S.adv&&S.adv[u.owner];
 if(a&&a.name==='EXTREME DISCIPLINE'&&a.tok>0&&!u.defeated)push(S,{k:'choice',p:u.owner,eff:'xd',opts:['use','skip'],data:{uid}});
 sec().onSuppressed(D,S,uid,ev)}
function endActivation(D,S,X,uid,ev){if(S.units[uid]){S.units[uid].advSpd=0;S.units[uid].advDice=0}if(S.sec)sec().endActivation(D,S,X,uid,ev);cachePush(D,S,uid);Mission.holoActivationEnd(D,S,uid,ev)}
function cachePush(D,S,uid){const M=S.mission;if(!M||M.name!=='tp:CAUGHT IN THE ACT')return;const u=S.units[uid];if(!u||u.defeated||!u.deployed||Mission.panicked(D,u,S))return;u.cacheUsed=u.cacheUsed||{};
 const opts=['skip'],optl={skip:'No tomar ficha'};for(const q of M.poi){if(q.destroyed||q.type!=='Material Cache'||u.cacheUsed[q.id]===S.round)continue;if(!Mission.contesting(D,S,q)[u.owner].includes(uid))continue;for(const t of ['aim','dodge','surge'])if(q.tok[t]>0){const k=q.id+':'+t;opts.push(k);optl[k]='Quitar 1 ficha de '+({aim:'Aim',dodge:'Dodge',surge:'Surge'})[t]+' del Material Cache '+q.id+' y ganarla'}}
 if(opts.length>1)push(S,{k:'choice',p:u.owner,eff:'cacheTok',opts,data:{uid,txt:'Material Cache: esta unidad contesta un Material Cache; puede quitar 1 ficha verde y ganar la correspondiente (1 por caché y Fase de Activación)',optl}})}
// Scrambled Orders (Ventaja Rebel): «Enemy units gain [card action] Destroy Comms Scrambler (Remove an enemy Comms Scrambler within Range 1/2 from the battlefield)»
function advCardActions(D,S,uid){const u=S.units[uid];if(!u||u.defeated||!u.deployed||Mission.panicked(D,u,S))return [];const out=[];
 for(const o of S.objs||[])if(o.name==='Comms Scrambler'&&o.owner!==u.owner&&gapUnitTo(D,u,o.x,o.y,o.r)<=3+0.001)out.push({name:'destroyScr',obj:o.id,cost:1,label:'Destroy Comms Scrambler'});return out}
function cardActions(D,S,uid){return (S.sec?sec().cardActions(D,S,uid):[]).concat(Mission.actions(D,S,uid)).concat(advCardActions(D,S,uid))}
function card(D,S,X,a){if(a.name==='destroyScr'){const av=advCardActions(D,S,a.uid).find(x=>x.obj===a.obj);if(!av)return {error:'acción de carta no disponible'};return {cost:av.cost,key:'card:'+a.name,run:ev=>{S.objs=S.objs.filter(o=>o.id!==a.obj);ev.push({t:'destroyScr',uid:a.uid,obj:a.obj})}}}if(/^m:/.test(a.name)){const av=Mission.actions(D,S,a.uid).find(x=>x.name===a.name&&x.obj===a.obj);if(!av)return {error:'acción de misión no disponible'};return {cost:av.cost,key:'card:'+a.name,run:ev=>{const pd=Mission.actionRun(D,S,a,ev);if(pd)push(S,Object.assign({k:'place',eff:'mtPlace',r:1,optional:true,c:{}},pd))}}}return sec().card(D,S,X,a)}
function endScore(D,S,X,ev){sec().endScore(D,S,X,ev)}
function onPanic(D,S,uid,ev){sec().onPanic(D,S,uid,ev)}
function otvTrig(D,S,uid,ev){const d=S.units[uid];if(!d)return;for(const id in S.units){const u=S.units[id];if(u.defeated||u.owner===d.owner||!u.upx||u.upx['Onward to Victory']!=='x')continue;
 const c=alive(S,u.owner).filter(v=>{const V=S.units[v],T=D.units[V.def];return V.deployed&&T.aff==='Bright Tree'&&/Trooper$/.test(T.type.trim())});
 if(c.length)push(S,{k:'units',p:u.owner,eff:'otvPick',cand:c,min:0,max:1,data:{txt:'Onward to Victory: una unidad aliada Ewok Trooper puede hacer un Move de Velocidad 1 (elige o no elijas ninguna)'}})}}
function onDefeated(ctx,D,S,uid,by,ev){otvTrig(D,S,uid,ev);sec().onDefeated(D,S,uid,by,ev)}
// ---------- resolución de una decisión ----------
function validUnits(S,pd,uids){if(!Array.isArray(uids))return false;if(uids.length<pd.min||uids.length>pd.max)return false;if(new Set(uids).size!==uids.length)return false;return uids.every(id=>pd.cand.includes(id))}
function resolve(D,S,X,pd,ans,ev){
 if(pd.k==='units'&&!validUnits(S,pd,ans.uids))return {error:'selección no válida'};
 if(pd.k==='choice'&&!pd.opts.includes(ans.choice))return {error:'opción no válida'};
 if(pd.k==='place'&&!ans.skip){const e=placeCheck(D,S,X,pd,ans);if(e)return {error:e}}
 if(pd.k==='place'&&ans.skip&&!pd.optional&&!(pd.eff==='asideDeploy'&&!asideAble(D,S,pd)))return {error:'no se puede omitir'};
 S.pend=S.pend.filter(x=>x.id!==pd.id);
 const eff=effects[pd.eff];if(!eff)return {error:'efecto desconocido '+pd.eff};
 eff(D,S,X,pd,ans,ev);
 if(pd.k==='place'&&pd.uid&&!ans.skip&&S.units[pd.uid]&&CCx().baneMove)CCx().baneMove(D,S,X,pd.uid,null,ev);return {}}

/* Restore (reglamento «RESTORE»): el JUGADOR elige la miniatura derrotada esta Ronda (si difieren) y la coloca en Cohesión con el líder; recibe Wound tokens = umbral − 1 */
function restErr(D,S,V,mi,x,y){const li=V.minis.findIndex(q=>!q.dead);if(li<0)return 'unidad sin líder';const key=Geo.baseKey(D.units[V.def]),L=V.minis[li];const sh=Geo.baseShape(key,x,y,L.ang||0);if(!Geo.inField(sh,S.format))return 'fuera del campo';
 if(!(Geo.cohFull(D,V)?Geo.withinRange(Geo.baseShape(key,L.x,L.y,L.ang||0),sh,1):Geo.withinHalf(Geo.baseShape(key,L.x,L.y,L.ang||0),sh)))return 'debe quedar en Cohesión con el líder';
 for(const id in S.units){const O=S.units[id];if(O.defeated||!O.deployed)continue;const ok=Geo.baseKey(D.units[O.def]);for(let j=0;j<O.minis.length;j++){const q=O.minis[j];if(q.dead||q.x===null||q.x===undefined||(id===undefined))continue;if(Geo.overlap(sh,Geo.baseShape(ok,q.x,q.y,q.ang)))return 'solapa otra miniatura'}}return null}
function restCands(D,S,V,mi){const li=V.minis.findIndex(q=>!q.dead),L=V.minis[li],m=V.minis[mi],key=Geo.baseKey(D.units[V.def]);const R=(Geo.baseShape(key,0,0,0).r||1)*2+0.1;const t=[];if(m.x!==null&&m.x!==undefined)t.push([m.x,m.y]);for(let ring=1;ring<=2;ring++)for(let k=0;k<12;k++)t.push([L.x+Math.cos(k*Math.PI/6)*R*ring,L.y+Math.sin(k*Math.PI/6)*R*ring]);return t.filter(([x,y])=>!restErr(D,S,V,mi,x,y))}
function restPlaceAsk(D,S,p,uid,mi,left,name,rs,ev,nw){const V=S.units[uid];const c=restCands(D,S,V,mi);if(!c.length){ev.push({t:'upfx',unit:uid,up:name,txt:'no hay hueco válido en Cohesión: restaura '+rs+' miniatura(s)'});return}
 push(S,{k:'place',p,eff:'restPlace',uid,r:0,optional:false,c:{},data:{mi,left,name,rs,nw,cand:c[0],txt:(name||'Restore')+': coloca la miniatura restaurada en Cohesión con el líder (recibirá Heridas = umbral − 1)'}})}
function restNext(D,S,p,uid,left,name,rs,ev,nw){const V=S.units[uid];if(!V||V.defeated||left<=0){if(V)ev.push({t:'upfx',unit:uid,up:name,txt:'restaura '+rs+' miniatura(s)'});return}
 const el=[];V.minis.forEach((m,i)=>{if(m.dead&&(nw||!m.old))el.push(i)});if(!el.length){ev.push({t:'upfx',unit:uid,up:name,txt:'restaura '+rs+' miniatura(s)'});return}
 const kinds=new Set(el.map(i=>(V.minis[i].up||0)+'/'+(V.minis[i].wt||0)));
 if(el.length>1&&kinds.size>1){push(S,{k:'choice',p,eff:'restPick',opts:el.map(String),data:{uid,left,name,rs,nw,optl:Object.fromEntries(el.map(i=>[String(i),'Miniatura '+(i+1)+(V.minis[i].up!==undefined&&V.minis[i].up!==null?' (con mejora)':'')])),txt:(name||'Restore')+': elige la miniatura derrotada esta Ronda que restauras'}});return}
 restPlaceAsk(D,S,p,uid,el[0],left,name,rs,ev,nw)}
function placeCheck(D,S,X,pd,ans){const x=ans.x,y=ans.y;if(typeof x!=='number'||typeof y!=='number')return 'posición';
 if(pd.eff==='restPlace')return restErr(D,S,S.units[pd.uid],pd.data.mi,x,y);
 if(pd.eff==='calHerdPlace'){const [W,H]=Geo.FIELD[S.format];if(x<0||y<0||x>W||y>H)return 'fuera del campo';if(Math.hypot(x-pd.data.ox,y-pd.data.oy)>6+1e-6)return 'debe quedar a Range 1 de su posición actual';return null}
 if(pd.eff==='calPlace'){const [W,H]=Geo.FIELD[S.format];const CL=(typeof require!=='undefined')?require('./calamity.js'):root.Calamity;return CL.placeErr(S,x,y,W,H)}
 if(pd.eff==='trenchPlace'){const [W,H]=Geo.FIELD[S.format];if(x<.5||y<.5||x>W-.5||y>H-.5)return 'fuera del campo';if(S.mission&&!Mission.inAllied(S,pd.p,x,y))return 'fuera del Territorio aliado';return null}
 if(pd.eff==='chgPlace')return CCx().chgCheck(D,S,pd,ans);
 if(pd.eff==='bnPlace')return CCx().bnCheck(D,S,pd,ans);
 if(pd.eff==='poiMove'){const [W,H]=Geo.FIELD[S.format];const f=pd.data.from;if(dist(f,{x,y})>3.001)return 'fuera de Range 1/2';if(x<1||y<1||x>W-1||y>H-1)return 'fuera del campo';
  if(S.mission.poi.some(z=>!z.destroyed&&z.id!==pd.data.poi&&dist(z,{x,y})<2))return 'solapa otro POI';return null}
 if(pd.eff==='terrPlace'){const [W,H]=Geo.FIELD[S.format];return Terr().checkPlace(S,pd.data.piece,x,y,ans.ang||0,W,H,terrPois(S))}
 if(pd.eff==='prepDeploy'){return prepDeployCheck(D,S,pd,ans)}
 if(pd.eff==='asideDeploy'){return prepDeployCheck(D,S,pd,ans,true)}
  if(pd.eff==='goDeploy'){return goDeployCheck(D,S,pd,ans)}
 if(pd.eff==='vmPlace'){return vmCheck(D,S,pd,ans)}
 if(pd.eff==='yhPlace'){return vmCheck(D,S,pd,ans,true)}
 if(pd.eff==='strafeDir'){const o=S.objs.find(q=>q.id===pd.data.tok);return dist(o,{x,y})<=12.01?null:'fuera de Range 2'}
 if(pd.eff==='evacPlace'){const [W,H]=Geo.FIELD[S.format];if(x<1||x>W-1)return 'fuera del campo';if(y-1>3*6+0.001||H-y-1>3*6+0.001||y<1||y>H-1)return 'debe estar a Range 3 de ambos bordes largos (medido hasta el borde de la ficha)';
  const rg=S.format==='recon'?6:12;if(S.mission.poi.some(z=>z.type==='Evacuee'&&dist(z,{x,y})-2<=rg+0.001))return 'a Range '+(rg/6)+' o menos de otro Evacuado';return null}
 if(pd.eff==='bombPlace'){const [W,H]=Geo.FIELD[S.format];return(x<0||y<0||x>W||y>H)?'fuera del campo':null}
 if(pd.eff==='cbSmoke'){const U=S.units[pd.data.uid],SR=0.5;const li=U.minis.findIndex(m=>!m.dead);if(li<0)return 'unidad sin miniaturas';const lead=AttackL().miniShape(D,U,li);const LosM=(typeof require!=='undefined')?require('./los.js'):root.Los;
  if(!Geo.inField({t:'c',x,y,r:SR},S.format))return 'la ficha de Humo debe estar dentro del campo';
  if(Geo.gap(lead.shape,{t:'c',x,y,r:0.01})+SR>12.001)return 'la ficha de Humo debe estar completamente a Range 2 del líder';
  if(!LosM.hasLOS(lead,{shape:{t:'c',x,y,r:SR},id:'smoke'},{terrain:S.terrain,blockers:[]}))return 'la ficha de Humo debe estar en LOS del líder';
  if(Terr().overlapHeights({terrain:S.terrain},{t:'c',x,y,r:SR}).length)return 'la ficha de Humo debe colocarse sobre una superficie plana';
  for(const o of S.objs||[])if(Math.hypot(o.x-x,o.y-y)<(o.r||0.5)+SR-1e-9)return 'no puede solaparse con una ficha de Objetivo/Ventaja';
  for(const q of (S.smoke||[]))if(Math.hypot(q.x-x,q.y-y)<2*SR-1e-9)return 'no puede solaparse con otra ficha de Humo';return null}
 if(pd.eff==='mtPlace'||pd.eff==='tokDrop'){const [W,H]=Geo.FIELD[S.format];if(dist(pd.data.from,{x,y})>pd.data.max+0.001)return 'fuera del alcance permitido';if(x<0||y<0||x>W||y>H)return 'fuera del campo';return null}
 if(pd.eff==='reinf'){return X.testFree(D,S,pd.uid,{x,y},1)?null:'movimiento no válido'}
 if(pd.eff==='sbMove'||pd.eff==='calBuckleMove'||pd.eff==='cmdMove'||pd.eff==='upActMove'||pd.eff==='ocMove'||pd.eff==='irrMove'){return X.testFree(D,S,pd.uid,{x,y},pd.data.speed,pd.data.withdraw?{withdraw:true}:null)?null:'movimiento no válido'}
 if(pd.eff==='flMove'){const t=(S.terrain||[]).find(q=>q.id===pd.data.bar);if(!t)return 'barricada inexistente';if(dist({x:t.cx,y:t.cy},{x,y})>6.001)return 'fuera de Range 1 de su posición';const ang=ans.ang||0,c=Math.cos(ang),s_=Math.sin(ang);
  const S2=Object.assign({},S,{terrain:(S.terrain||[]).filter(q=>q.id!==t.id)});{const T_=Terr(),bp=(px,py,a_)=>({t:'p',x:px,y:py,pts:[[-1.5,-.5],[1.5,-.5],[1.5,.5],[-1.5,.5]].map(([qx,qy])=>[px+qx*Math.cos(a_)-qy*Math.sin(a_),py+qx*Math.sin(a_)+qy*Math.cos(a_)])});const z0=T_.elev(S2,{t:'p',x:t.cx,y:t.cy,pts:t.poly}),z1=T_.elev(S2,bp(x,y,ans.ang||0));if(Math.abs(z1-z0)>1.001)return 'Force Lift: la altura de destino difiere más de 1 de la actual'}return placeOk(D,S2,x,y,1.5,{...pd.c,near:{names:['Barricade'],d:6}})?null:'posición no válida'}
 if(pd.eff==='flBar'){const U=S.units[pd.data.uid];const ang=ans.ang||0,c=Math.cos(ang),s_=Math.sin(ang);const pts=[[-1.5,-.5],[1.5,-.5],[1.5,.5],[-1.5,.5]].map(([px,py])=>[x+px*c-py*s_,y+px*s_+py*c]);
  if(!U||!U.minis.some((m,i)=>!m.dead&&m.x!==null&&Geo.gap(AttackL().miniShape(D,U,i).shape,{t:'p',pts})<=6.001))return 'fuera de Range 1 de la unidad';
  return placeOk(D,S,x,y,1.5,{...pd.c,near:{names:['Barricade'],d:6}})?null:'posición no válida'}
 if(pd.eff==='barricade'){const ang=ans.ang||0,c=Math.cos(ang),s_=Math.sin(ang);const pts=[[-1.5,-.5],[1.5,-.5],[1.5,.5],[-1.5,.5]].map(([px,py])=>[x+px*c-py*s_,y+px*s_+py*c]);
  if((S.terrain||[]).some(t=>t.barricade&&t.owner===pd.p&&Geo.gap({t:'p',pts:t.poly},{t:'p',pts})<=6.001))return 'Fortified Position: no a Range 1 de otra barricada colocada con esta Ventaja';
  return placeOk(D,S,x,y,1.5,pd.c)?null:'posición no válida'}
 if(pd.eff==='drop'){return placeOk(D,S,x,y,pd.r||1,pd.c)?null:'posición no válida'}
 return placeOk(D,S,x,y,pd.r,pd.c)?null:'posición no válida'}
function vmCheck(D,S,pd,ans,yh){const u=S.units[pd.uid];const li=u.minis.findIndex(m=>!m.dead);const L=u.minis[li];if(!yh&&dist(L,{x:ans.x,y:ans.y})>3.001)return 'fuera de Range 1/2';
 const [W,H]=Geo.FIELD[S.format];const pos=(ans.pos&&ans.pos.length===u.minis.length)?ans.pos:formation(D,u,ans.x,ans.y,L.ang||0);const key=Geo.baseKey(D.units[u.def]);
 if(Math.hypot(pos[li].x-ans.x,pos[li].y-ans.y)>0.05)return 'el líder debe quedar en el punto elegido';
 if(!pos.every((q,i)=>u.minis[i].dead||(q.x>1&&q.y>1&&q.x<W-1&&q.y<H-1)))return 'fuera del campo';
 const sh=pos.map((q,i)=>u.minis[i].dead?null:Geo.baseShape(key,q.x,q.y,q.ang));const T=Terr();
 if(Math.abs(T.elev({terrain:S.terrain||[]},sh[li])-T.elev({terrain:S.terrain||[]},Geo.baseShape(key,L.x,L.y,L.ang)))>2.001)return 'más de Height 1 de diferencia';
 if(!Geo.cohesionOk(sh[li],sh.filter((x,i)=>x&&i!==li),Geo.cohFull(D,u)))return 'cohesión';
 for(const id in S.units){if(id===pd.uid)continue;const o=S.units[id];if(!o.deployed)continue;for(const m of o.minis){if(m.dead)continue;const t=Geo.baseShape(Geo.baseKey(D.units[o.def]),m.x,m.y,m.ang);if(sh.some(z=>z&&Geo.overlap(z,t)))return 'solape'}}
 if(yh){for(const id in S.units){const o=S.units[id];if(o.owner===u.owner||o.defeated||!o.deployed)continue;for(const m of o.minis){if(m.dead)continue;const t=Geo.baseShape(Geo.baseKey(D.units[o.def]),m.x,m.y,m.ang);if(sh.some(z=>z&&Geo.gap(z,t)<=12.001))return 'a Range 2 de una unidad enemiga'}}}
 return null}
function goDeployCheck(D,S,pd,ans){const u=S.units[pd.uid];const ramp=S.mission.poi.find(q=>q.type==='Cargo Ramp');if(!ramp)return null;
 const pos=formation(D,u,ans.x,ans.y,pd.p===0?Math.PI/2:-Math.PI/2);const L=pos.findIndex((q,i)=>!u.minis[i].dead);
 if(L<0||Math.hypot(pos[L].x-ramp.x,pos[L].y-ramp.y)>3.001)return 'el líder debe quedar a Range ½ de la Rampa de Carga';
 const [W,H]=Geo.FIELD[S.format];if(!pos.every(q=>q.x>1&&q.y>1&&q.x<W-1&&q.y<H-1))return 'fuera del campo';
 const key=Geo.baseKey(D.units[u.def]);
 for(const id in S.units){if(id===pd.uid)continue;const o=S.units[id];if(!o.deployed)continue;for(const m of o.minis){if(m.dead)continue;const sh=Geo.baseShape(Geo.baseKey(D.units[o.def]),m.x,m.y,m.ang);
  if(pos.some((q,i)=>!u.minis[i].dead&&Geo.gap(Geo.baseShape(key,q.x,q.y,q.ang),sh)<=0.001))return 'solape'}}
 return null}
function asideAble(D,S,pd){const [W,H]=Geo.FIELD[S.format];for(let x=1.1;x<=W-1.1;x+=0.25)for(let y=1.1;y<=H-1.1;y+=0.25)if(!prepDeployCheck(D,S,pd,{x,y},true))return true;return false} /* rejilla de 0,25″ hasta el borde del campo: «omitir» solo es legal si de verdad no cabe en ningún sitio */
function prepDeployCheck(D,S,pd,ans,free){const u=S.units[pd.uid];const pos=formation(D,u,ans.x,ans.y,pd.p===0?Math.PI/2:-Math.PI/2);
 if(!free){const k_=Geo.baseKey(D.units[u.def]);const li=u.minis.findIndex(m=>!m.dead);if(!pos.every((q,i)=>{if(u.minis[i].dead)return true;const t_=Mission.baseTerr(S,pd.p,Geo.baseShape(k_,q.x,q.y,q.ang||0));return i===li?t_.all:t_.any}))return 'fuera del Territorio aliado (Prepared Position: el líder COMPLETAMENTE dentro; el resto, alguna parte de la peana dentro)'}
 if(free){const key0=Geo.baseKey(D.units[u.def]);for(const id in S.units){const o=S.units[id];if(o.owner===u.owner||o.defeated||!o.deployed)continue;for(const m of o.minis){if(m.dead)continue;const sh=Geo.baseShape(Geo.baseKey(D.units[o.def]),m.x,m.y,m.ang);if(pos.some((q,i)=>!u.minis[i].dead&&Geo.gap(Geo.baseShape(key0,q.x,q.y,q.ang),sh)<=12.001))return 'a Range 2 o menos de una unidad enemiga'}}}
 const [W,H]=Geo.FIELD[S.format];if(!pos.every(q=>q.x>1&&q.y>1&&q.x<W-1&&q.y<H-1))return 'fuera del campo';
 // sin solape con otras unidades / fichas
 const key=Geo.baseKey(D.units[u.def]);
 for(const id in S.units){if(id===pd.uid)continue;const o=S.units[id];if(!o.deployed)continue;for(const m of o.minis){if(m.dead)continue;const sh=Geo.baseShape(Geo.baseKey(D.units[o.def]),m.x,m.y,m.ang);
  if(pos.some((q,i)=>!u.minis[i].dead&&Geo.gap(Geo.baseShape(key,q.x,q.y,q.ang),sh)<=0.001))return 'solape'}}
 for(const o of allObjs(S)){if(o.holder||o.x===undefined)continue;if(pos.some((q,i)=>!u.minis[i].dead&&Geo.gap(Geo.baseShape(key,q.x,q.y,q.ang),{t:'c',x:o.x,y:o.y,r:o.r})<=0.001))return 'solape con ficha'}
 return null}
// ataque gratuito: el jugador puede elegir armas (ans.choices, como en la acción de Ataque); si no las da o no son válidas, selección automática
/* ataque gratuito usando solo el arma de una carta de Mejora (Door Gunners): elecciones posibles o null */
function onlyUpChoices(D,S,uid,tr,upName){const A_=AttackL(),u=S.units[uid];const W=A_.weaponsOf(D,u);const wi=W.findIndex(w=>w.upName===upName);if(wi<0)return null;
 for(let mi=0;mi<u.minis.length;mi++){if(u.minis[mi].dead)continue;if(W[wi].minis&&!W[wi].minis.includes(mi))continue;const ch=[{mini:mi,weapon:wi}];
  try{const r=A_.resolve(D,JSON.parse(JSON.stringify(S)),()=>0.5,uid,tr,ch,{});if(!r.error)return ch}catch(e){if(e&&e.ask)return ch}}return null}
// Melé: tras un ataque cuerpo a cuerpo las miniaturas que pierden el contacto avanzan (Advance); `prevC` = contactos antes del ataque. Ruta única (ataque básico y ataques gratuitos).
function meleeAfter(D,S,X,uid,tid,r,ev){const pc=r&&r.prevC;if(!pc||!X||!X.meleeAdvance)return;const live=id=>S.units[id]&&!S.units[id].defeated;
 if(r.events.some(e=>e.t==='newLeader')&&[uid,tid].some(id=>live(id)&&S.units[id].minis.filter(m=>!m.dead).length>1&&r.events.some(e=>e.t==='newLeader'&&e.unit===id))){(S.advDefer=S.advDefer||[]).push({uid,prev:pc[uid]},{uid:tid,prev:pc[tid]})}
 else{X.meleeAdvance(D,S,uid,pc[uid],ev);X.meleeAdvance(D,S,tid,pc[tid],ev)}}
// Cold Blooded: objetivos de ataques Ranged hechos durante la Activación (cualquier ataque Ranged, también gratuito)
// Scatter (FAQ): «cuando una unidad ataca a un Trooper de peana pequeña con una reserva con Scatter, tras el ataque puede colocar las miniaturas no líder en Cohesión» — cualquier ataque
function scatterAsk(S,uid,r){const u=S.units[uid];if(!u||!r||!r.events)return;for(const e of r.events)if(e.t==='scatterOk')push(S,{k:'choice',p:u.owner,eff:'scatter',opts:['place','skip'],data:{uid,tr:e.unit}})}
function rngNote(S,uid,tid,r){if(r&&r.ranged&&S.cur&&S.cur.uid===uid)(S.cur.rngTgt=S.cur.rngTgt||[]).includes(tid)||S.cur.rngTgt.push(tid)}
const meleePre=(D,S,X,uid,tr,bm)=>{try{const po=AttackL().poolOptions(D,S,uid,tr,false,false,!!bm);return po&&po.melee&&X&&X.meleeContacts?X.meleeContacts(D,S):null}catch(e){return null}};
// Restricciones de OBJETIVO de un ataque («cuando una unidad hace un ataque, debe atacar a…, si puede»): Distract, Inconspicuous (FAQ) y Reckless Diversion; valen para TODO ataque (básico y gratuitos), no solo la Acción de ataque.
let curD=null;const setD=D=>{curD=D};
function atkBlocked(D,S,uid,tid){const A=S.units[uid],T=S.units[tid];if(!A||!T)return false;const At=AttackL();
 const alt=id=>{const E_=S.units[id];return E_&&E_.owner!==A.owner&&!E_.defeated&&E_.deployed&&id!==tid&&!!At.autoChoices(D,S,uid,id)};
 if(CCx().mustTarget(D,S,uid,[tid]))return true;
 for(const dd of S.distract||[]){if(dd.tgt!==uid||dd.src===tid)continue;const L_=S.units[dd.src];if(L_&&!L_.defeated&&L_.deployed&&At.autoChoices(D,S,uid,dd.src))return true}
 if(At.hasK(D,T,/^Inconspicuous$/i)&&(T.tokens.suppression||0)>0&&Object.keys(S.units).some(alt))return true;
 return false}
function atkOptFilter(S,d){if(!curD||d.k!=='choice'||!Array.isArray(d.opts)||!d.opts.some(o=>/^atk:/.test(o)))return;const uid=d.data&&d.data.uid;if(!uid||!S.units[uid])return;
 let keep;try{keep=d.opts.filter(o=>{const m=/^atk:(.+)$/.exec(o);return !m||!atkBlocked(curD,S,uid,m[1])})}catch(e){return}
 if(keep.some(o=>/^atk:/.test(o)))d.opts=keep}
C.setPushFilter&&C.setPushFilter(atkOptFilter);
function freeRes(D,S,X,ans,uid,tr,steady,only){const pc=meleePre(D,S,X,uid,tr);const r=freeRes0(D,S,X,ans,uid,tr,steady,only);if(r&&pc)r.prevC=pc;return r}
function freeRes0(D,S,X,ans,uid,tr,steady,only){if(only){const ch=onlyUpChoices(D,S,uid,tr,only);if(!ch)return null;const r=AttackL().resolve(D,S,X.rnd,uid,tr,ch,{});return r.error?null:r}const fix=ch=>ch&&steady&&X.rangedOnly?X.rangedOnly(D,S,uid,ch):ch;const auto=fix(AttackL().autoChoices(D,S,uid,tr));
 if(Array.isArray(ans.choices)&&ans.choices.length){const ch=fix(ans.choices);if(ch&&ch.length){const r=AttackL().resolve(D,S,X.rnd,uid,tr,ch,{});if(!r.error)return r}}
 if(!auto)return null;const r=AttackL().resolve(D,S,X.rnd,uid,tr,auto,{});return r.error?null:r}
const effects={
 edge:(D,S,X,pd,ans,ev)=>{if(ans.choice==='swap')X.reorient(D,S,true);ev.push({t:'edge',p:pd.p,swap:ans.choice==='swap'})},
 standby:(D,S,X,pd,ans,ev)=>{if(ans.choice==='skip')return;const sb=pd.data.sb,tr=pd.data.trig,E=S.units[sb],T=S.units[tr];if(!E||E.defeated||!(E.tokens.standby>0))return;if(CCx().standbyGone)CCx().standbyGone(D,S,sb,ev);E.tokens.standby=0;
  if(ans.choice==='attack'){if(T.defeated)return;const r=freeRes(D,S,X,ans,sb,tr);if(!r)return;ev.push({t:'standby',unit:sb,target:tr,mode:'attack'},...r.events);
   killHooks(D,S,sb,r,ev,X);for(const e of r.events){if(e.t==='suppress')onSuppressed(null,D,S,e.unit,ev);else if(e.t==='defeated')onDefeated(null,D,S,e.unit,sb,ev)}}
  else if(ans.choice==='move')push(S,{k:'place',p:pd.p,eff:'sbMove',uid:sb,r:0,optional:true,c:{},data:{speed:D.units[E.def].speed}})},
 charge:(D,S,X,pd,ans,ev)=>{if(ans.choice!=='attack')return;const A=S.units[pd.data.uid],T=S.units[pd.data.tr];if(!A||A.defeated||!T||T.defeated)return;
  const r=freeRes(D,S,X,ans,pd.data.uid,pd.data.tr);if(!r)return;ev.push({t:'charge',unit:pd.data.uid,target:pd.data.tr},...r.events);
  killHooks(D,S,pd.data.uid,r,ev,X);if(S.adv)for(const e of r.events){if(e.t==='suppress')onSuppressed(null,D,S,e.unit,ev);else if(e.t==='defeated')onDefeated(null,D,S,e.unit,pd.data.uid,ev)}},
 wingType:(D,S,X,pd,ans,ev)=>{if(!pd.data.cand.length||!['aim','dodge'].includes(ans.choice))return;CardFx.push(S,{k:'units',p:pd.p,eff:'wingman',cand:pd.data.cand,min:1,max:1,data:{uid:pd.data.uid,tok:ans.choice,txt:'Wingman: elige la unidad aliada que gana 1 ficha de '+ans.choice}})},
 wingman:(D,S,X,pd,ans,ev)=>{const id=(ans.uids||[])[0],V=S.units[id];if(!V||V.defeated)return;V.tokens[pd.data.tok]=(V.tokens[pd.data.tok]||0)+1;if(S.wmSnap&&S.wmSnap[id])S.wmSnap[id][pd.data.tok]=V.tokens[pd.data.tok];ev.push({t:'kwtok',unit:id,kw:'Wingman',n:1,tok:'gana 1 ficha de '+pd.data.tok})},
 overrun:(D,S,X,pd,ans,ev)=>{if(ans.choice!=='attack')return;const A=S.units[pd.data.uid],T=S.units[pd.data.tr];if(!A||A.defeated||!T||T.defeated||!S.cur)return;
  const ch=AttackL().autoChoices(D,S,pd.data.uid,pd.data.tr,false,true);if(!ch)return;const r=AttackL().resolve(D,S,X.rnd,pd.data.uid,pd.data.tr,ch,{overrun:true});if(r.error)return;S.cur.overruns=(S.cur.overruns||0)+1;ev.push({t:'overrun',unit:pd.data.uid,target:pd.data.tr},...r.events);
  killHooks(D,S,pd.data.uid,r,ev,X);if(S.adv)for(const e of r.events){if(e.t==='suppress')onSuppressed(null,D,S,e.unit,ev);else if(e.t==='defeated')onDefeated(null,D,S,e.unit,pd.data.uid,ev)}},
 woundPick:(D,S,X,pd,ans,ev)=>{const u=S.units[pd.data.uid];if(!u||u.defeated)return;const i=+ans.choice,w=AttackL().wThr(D,u,i);if(!u.minis[i]||u.minis[i].dead)return;const m=u.minis[i];const take=u.minis.some(x=>x.cp&&!x.dead)?Math.min(1,pd.data.rem):Math.min(w-(m.wounds||0),pd.data.rem);if(take<=0)return;{const d0=u.minis.filter(x=>x.dead).length;m.wounds=(m.wounds||0)+take;if(m.wounds>=w&&!AttackL().upHas(D,u,'Focused on the Kill')){m.dead=true;u.lastDown={x:m.x,y:m.y,ang:m.ang};ev0(ev,{t:'down',unit:pd.data.uid,mini:i})}AttackL().yodaReady(D,u,pd.data.uid,ev,d0)}wound(D,S,pd.data.uid,pd.data.rem-take,ev,pd.data.by)},
 newLeader:(D,S,X,pd,ans,ev)=>{const U=S.units[pd.data.uid],j=+ans.choice;if(U&&!U.defeated&&j>0&&U.minis[j]&&!U.minis[j].dead&&!U.minis[j].cp&&!(U.minis[j].nc&&U.minis.some((m,q)=>q>0&&!m.dead&&!m.cp&&!m.nc))){const t=U.minis[0];U.minis[0]=U.minis[j];U.minis[j]=t;ev.push({t:'newLeader',unit:pd.data.uid,chosen:j,done:true})}
  if(!S.pend.some(x=>x.eff==='newLeader')&&S.advDefer&&S.advDefer.length&&X.meleeAdvance){const L=S.advDefer;S.advDefer=[];L.forEach(e=>X.meleeAdvance(D,S,e.uid,e.prev,ev))}},
 scatter:(D,S,X,pd,ans,ev)=>{if(ans.choice!=='place')return;const T=S.units[pd.data.tr];if(!T||T.defeated)return;const L=T.minis.findIndex(m=>!m.dead);if(L<0)return;const key=Geo.baseKey(D.units[T.def]);
  for(const da of[0,0.9,1.8,2.7,3.6,4.5,5.4]){const pos=formation(D,T,T.minis[L].x,T.minis[L].y,(T.minis[L].ang||0)+da);let ok=true;
   T.minis.forEach((m,i)=>{if(m.dead||i===L)return;const sh=Geo.baseShape(key,pos[i].x,pos[i].y,0);if(!Geo.inField(sh,S.format))ok=false;for(const id in S.units){const O=S.units[id];if(O.defeated||!O.deployed)continue;O.minis.forEach((mm,j)=>{if(mm.dead||(O===T&&(j===i||j===L)))return;if(O===T&&pos[j]&&!T.minis[j].dead&&j!==L)return;const os=Geo.baseShape(Geo.baseKey(D.units[O.def]),mm.x,mm.y,mm.ang);if(Geo.overlap(sh,os))ok=false})}});
   // las minis de la propia unidad entre sí
   const sh2=T.minis.map((m,i)=>m.dead?null:Geo.baseShape(key,i===L?m.x:pos[i].x,i===L?m.y:pos[i].y,0));for(let i=0;i<sh2.length;i++)for(let j=i+1;j<sh2.length;j++)if(sh2[i]&&sh2[j]&&Geo.overlap(sh2[i],sh2[j]))ok=false;
   if(ok){T.minis.forEach((m,i)=>{if(!m.dead&&i!==L){m.x=pos[i].x;m.y=pos[i].y}});ev.push({t:'scatter',unit:pd.data.tr});return}}},
 ptsAct:(D,S,X,pd,ans,ev)=>{const id=pd.data.uid,u=S.units[id];if(!u||u.defeated)return;const c=ans.choice;if(c==='move')push(S,{k:'place',p:pd.p,eff:'cmdMove',uid:id,r:0,optional:true,c:{},data:{speed:D.units[u.def].speed,card:'Pulling the Strings'}});else if(c==='atk')push(S,{k:'choice',p:pd.p,eff:'freeatk',opts:pd.data.atk,data:{uid:id,txt:'Pulling the Strings: elige el objetivo del Ataque gratuito de '+D.units[u.def].name}})},
 freeatk:(D,S,X,pd,ans,ev)=>{const m=/^atk:(.+)$/.exec(String(ans.choice||''));if(!m)return;const A=S.units[pd.data.uid],T=S.units[m[1]];if(!A||A.defeated||!T||T.defeated)return;
  if(pd.data.melee){const A_=AttackL();const ch=A_.autoChoices(D,S,pd.data.uid,m[1]);const W=A_.weaponsOf(D,A);const mc=(ch||[]).filter(c=>W[c.weapon]&&/^melee/.test(String(W[c.weapon].rng)));if(!mc.length)return;const r=A_.resolve(D,S,X.rnd,pd.data.uid,m[1],mc,{});if(r.error)return;ev.push({t:'freeAttack',unit:pd.data.uid,target:m[1]},...r.events);return}
  const r=freeRes(D,S,X,ans,pd.data.uid,m[1],pd.data.steady,pd.data.only);if(!r)return;ev.push({t:'freeAttack',unit:pd.data.uid,target:m[1]},...r.events);
  killHooks(D,S,pd.data.uid,r,ev,X);if(S.adv)for(const e of r.events){if(e.t==='suppress')onSuppressed(null,D,S,e.unit,ev);else if(e.t==='defeated')onDefeated(null,D,S,e.unit,pd.data.uid,ev)}},
 ploySpend:(D,S,X,pd,ans,ev)=>{if(String(ans.choice)!=='spend')return;const V=S.units[pd.data.uid];if(!V||V.defeated||!(V.tokens.ploy>0))return;V.tokens.ploy--;addSupp(D,S,pd.data.uid,2,ev);ev.push({t:'upfx',unit:pd.data.uid,up:'Caught in a Web',txt:'se gasta 1 Ploy: gana 2 Supresión tras el ataque'})},
 tempted:(D,S,X,pd,ans,ev)=>{const c=String(ans.choice||'skip');if(c==='skip')return;const u=S.units[pd.data.uid];if(!u||u.defeated||!u.deployed)return;u.temptRd=S.round;
  if(c==='move'){u.ignoreDiffOnce=true;ev.push({t:'upfx',unit:pd.data.uid,up:'Tempted',txt:'hace un Movimiento de Velocidad 2 ignorando terreno difícil'});push(S,{k:'place',p:pd.p,eff:'cmdMove',uid:pd.data.uid,r:0,optional:true,c:{},data:{speed:2,card:'Tempted'}});return}
  ev.push({t:'upfx',unit:pd.data.uid,up:'Tempted',txt:'hace un ataque gratuito'});effects.freeatk(D,S,X,pd,ans,ev)},
 sbMove:(D,S,X,pd,ans,ev)=>{if(ans.skip)return;ev.push({t:'standby',unit:pd.uid,mode:'move'});X.moveFree(D,S,pd.uid,ans,pd.data.speed,ev)},
 bountyPick:(D,S,X,pd,ans,ev)=>{for(const id of ans.uids||[]){const V=S.units[id];if(!V)continue;V.tokens.bounty=(V.tokens.bounty||0)+1;ev.push({t:'upfx',unit:id,up:'Bounty',txt:'gana 1 ficha Bounty'})}},
 flawPlay:(D,S,X,pd,ans,ev)=>{if(ans.choice!=='play')return;const P=S.players[pd.p],fl=(P.flaws||[]).find(x=>x.id===pd.data.fid&&x.src===pd.data.src);if(!fl||fl.used)return;fl.used=true;const U=S.units[fl.src],n=pd.data.fname;
  if(n==='Not A Story The Jedi Would Tell')U.noOrderRd=S.round;else if(n==='Developing Sympathies')U.flawKal=S.round;else S.players[U.owner].noLando=S.round;
  ev.push({t:'cmdfx',card:n,unit:fl.src,txt:'Carta Flaw jugada: '+D.upgrades[fl.id].txt})},
 divulge:(D,S,X,pd,ans,ev)=>{if(ans.choice!=='divulge')return;const CC=CCx(),p=pd.p,P=S.players[p],n=pd.data.name,d=CC.DIV[n];(P.divd=P.divd||[]).push(n);
  if(d.perm){P.hand=P.hand.filter(x=>x!==pd.data.card);(P.perm=P.perm||[]).push(pd.data.card)}
  if(d.who&&(d.kw||[]).length)for(const id of CC.byName(D,S,p,d.who)){(S.units[id].kwAdd=S.units[id].kwAdd||[]).push(...d.kw);ev.push({t:'cmdfx',card:n,unit:id,txt:'Divulge: gana '+d.kw.join(' y ')+' esta partida'})}
  const al=alive(S,p);
  if(d.pend==='ots'){const cl=al.filter(id=>(S.units[id].aff||D.units[S.units[id].def].aff)==='Children of the Watch'&&!hasKw(D,S.units[id],/^Infiltrate$/));if(cl.length)push(S,{k:'units',p,eff:'kwAll',cand:cl,min:0,max:Math.min(2,cl.length),data:{kw:'Infiltrate',card:n,txt:'Out of the Shadows: elige hasta 2 unidades [Children of the Watch] aliadas; ganan Infiltrate esta partida'}})}
  if(d.pend==='sneak'){const cl=al.filter(id=>/Clone Trooper/.test(D.units[S.units[id].def].type)&&rankOf(D,S.units[id])==='Corps'&&!hasKw(D,S.units[id],/^Infiltrate$/));if(cl.length)push(S,{k:'units',p,eff:'sneakA',cand:cl,min:0,max:Math.min(2,cl.length),data:{card:n,txt:'Sneak Attack: elige hasta 2 unidades Corps Clone Trooper; ganan Infiltrate esta partida'}})}
  if(d.pend==='bane')CC.baneDivulge(D,S,p);
  if(d.pend==='dnuom'){const ai=al.filter(id=>AttackL().ukw(D,S.units[id]).some(k=>/^AI: /i.test(k)));if(ai.length)push(S,{k:'units',p,eff:'kwAll',cand:ai,min:0,max:Math.min(3,ai.length),data:{kw:'Reinforcements',card:n,txt:n+': elige hasta 3 unidades aliadas con AI; ganan Reinforcements esta partida'}})}
  if(d.pend==='ventress')push(S,{k:'choice',p,eff:'ventress',opts:['a','b'],data:{optl:{a:'Bounty y Reinforcements',b:'Demoralize 1, Makashi Mastery y Outmaneuver'},card:n,txt:'Yes, My Master: elige 1 efecto Permanent para Asajj Ventress'}});
  if(d.pend==='wmw'||d.pend==='wss')CC.divPend(D,S,p,d.pend,n)},
 sneakA:(D,S,X,pd,ans,ev)=>{const p=pd.p;for(const id of ans.uids||[]){(S.units[id].kwAdd=S.units[id].kwAdd||[]).push('Infiltrate');ev.push({t:'cmdfx',card:'Sneak Attack',unit:id,txt:'gana Infiltrate esta partida'})}
  const sf=alive(S,p).filter(id=>rankOf(D,S.units[id])==='Special Forces').length,vh=alive(S,p).filter(id=>/Vehicle$/.test((D.units[S.units[id].def].type||'').trim()));if(sf&&vh.length)push(S,{k:'units',p,eff:'kwAll',cand:vh,min:0,max:Math.min(sf,vh.length),data:{kw:'Scout 1',card:'Sneak Attack',txt:'Sneak Attack: por cada unidad Special Forces de tu ejército, elige una Vehículo distinta; gana Scout 1 esta partida (hasta '+sf+')'}})},
 kwAll:(D,S,X,pd,ans,ev)=>{for(const id of ans.uids||[]){(S.units[id].kwAdd=S.units[id].kwAdd||[]).push(pd.data.kw);ev.push({t:'cmdfx',card:pd.data.card,unit:id,txt:'gana '+pd.data.kw+' esta partida'})}},
 ventress:(D,S,X,pd,ans,ev)=>{const kws=ans.choice==='a'?['Bounty','Reinforcements']:['Demoralize 1','Makashi Mastery','Outmaneuver'];for(const id of CCx().byName(D,S,pd.p,'Asajj Ventress')){(S.units[id].kwAdd=S.units[id].kwAdd||[]).push(...kws);ev.push({t:'cmdfx',card:'Yes, My Master',unit:id,txt:'Permanent: gana '+kws.join(', ')})}},
 ployPick:(D,S,X,pd,ans,ev)=>{const P=S.players[pd.p],i=P.pool.indexOf(ans.choice);if(i<0)return;P.ctok.push(P.pool.splice(i,1)[0]);for(let j=P.pool.length-1;j>0;j--){const k=Math.floor(X.rnd()*(j+1));[P.pool[j],P.pool[k]]=[P.pool[k],P.pool[j]]}ev.push({t:'cmdfx',card:'Ploy',unit:null,txt:'coloca 1 ficha de Orden boca abajo en la carta y baraja tu reserva'})},
 ordCut:(D,S,X,pd,ans,ev)=>{const k=+ans.choice||0,p=pd.p;if(!k)return;S.ordersCut[p]=k;const cm=S.units[S.players[p].commander];const AT=AttackL();const cand=alive(S,p).filter(id=>id!==S.players[p].commander&&S.units[id].deployed&&AT.ukw(D,S.units[id]).some(x=>/^Mercenary/i.test(x))&&gapUnits(D,S.units[id],cm)<=18.001);
  ev.push({t:'cmdfx',card:pd.data.card,unit:S.players[p].commander,txt:'renuncia a emitir '+k+' Orden(es)'});if(cand.length)push(S,{k:'units',p,eff:'ordCutGive',cand,min:Math.min(k,cand.length),max:Math.min(k,cand.length),data:{tok:pd.data.tok,card:pd.data.card,txt:pd.data.card+': elige '+Math.min(k,cand.length)+' unidad(es) Mercenary aliadas distintas a Range 3 del Commander; cada una gana 1 '+(pd.data.tok==='aim'?'Aim':'Dodge')}})},
 ordCutGive:(D,S,X,pd,ans,ev)=>{for(const id of ans.uids||[]){S.units[id].tokens[pd.data.tok]=(S.units[id].tokens[pd.data.tok]||0)+1;ev.push({t:'cmdfx',card:pd.data.card,unit:id,txt:'gana 1 '+(pd.data.tok==='aim'?'Aim':'Dodge')})}},
 scoutParty:(D,S,X,pd,ans,ev)=>{for(const id of ans.uids||[]){const V=S.units[id];if(!V)continue;(V.kwAdd=V.kwAdd||[]).push('Scout '+pd.data.x);ev.push({t:'upfx',unit:id,up:'Scouting Party',txt:'gana Scout '+pd.data.x})}},
 cmTok:(D,S,X,pd,ans)=>{if(ans.skip)return;S.objs.push({id:'pm'+(S.objs.length+1)+'_'+pd.data.src,name:'Priority Mission',kind:'adv',pm:true,owner:pd.p,x:ans.x,y:ans.y,r:0.5})},
 vanguard:(D,S,X,pd,ans)=>{ans.uids.forEach(id=>{S.units[id].vanguard=true})},
 // Intercept Signals: 4 pasos encadenados (azul elige 3, rojo elige 3, azul marca 2 del rival, rojo marca 2 del rival)
 icChoose:(D,S,X,pd,ans)=>{S.ic=S.ic||{};S.ic[pd.p]=ans.uids;const o=order(S);
  if(pd.data.step===0)unitsDec(S,o[1],'icChoose',alive(S,o[1]),3,3,{step:1});
  else unitsDec(S,o[0],'icMark',(S.ic[o[1]]||[]).filter(id=>!S.units[id].defeated),2,2,{});},
 icMark:(D,S,X,pd,ans)=>{const o=order(S);ans.uids.forEach(id=>{S.units[id].intel=true});
  if(pd.p===o[0])unitsDec(S,o[1],'icMark',(S.ic[o[0]]||[]).filter(id=>!S.units[id].defeated),2,2,{})},
 intelGain:(D,S,X,pd,ans)=>{ans.uids.forEach(id=>{S.units[id].intel=true})},
 evacPlace:(D,S,X,pd,ans)=>{S.mission.poi.push({id:'e'+pd.data.n,x:ans.x,y:ans.y,wounds:0,destroyed:false,owner:null,type:'Evacuee'})},
 cacheTok:(D,S,X,pd,ans,ev)=>{if(ans.choice==='skip')return;const [qid,t]=String(ans.choice).split(':');const q=S.mission.poi.find(z=>z.id===qid),u=S.units[pd.data.uid];if(!q||!u||!(q.tok[t]>0))return;q.tok[t]--;u.tokens[t]=(u.tokens[t]||0)+1;u.cacheUsed=u.cacheUsed||{};u.cacheUsed[qid]=S.round;ev.push({t:'cacheTok',unit:pd.data.uid,tok:t,poi:qid})},
 cacheBomb:(D,S,X,pd,ans,ev)=>{if(ans.choice==='skip')return;const [qid,uid]=String(ans.choice).split(':');const q=S.mission.poi.find(z=>z.id===qid),u=S.units[uid];if(!q||!u||!u.bomb)return;u.bomb=0;const red=1-S.blue,cs=Mission.contesting(D,S,q);const n=cs[S.blue].length;let blocked=false;const faces=[];for(let i=0;i<n;i++){const f=Dice.rollDie(X.rnd,'def','red').face;faces.push(f);if(f==='block')blocked=true}
  ev.push({t:'cacheBomb',poi:qid,faces,destroyed:!blocked});if(!blocked){q.destroyed=true;S.mission.cdest[S.round]=(S.mission.cdest[S.round]||0)+1}},
 bombPlace:(D,S,X,pd,ans)=>{if(ans.skip)return;S.mission.bomb={x:ans.x,y:ans.y}},
 tokDrop:(D,S,X,pd,ans,ev)=>{const M=S.mission,t=pd.data.tok;const o=t.kind==='poi'?M.poi.find(z=>z.id===t.id):t.kind==='holo'?(M.holos||[]).find(z=>z.id===t.id):t.kind==='bomb'?(M.bombs||[]).find(z=>z.id===t.id):t.kind==='prisoner'?(M.prisoners||[]).find(z=>z.id===t.id):(M.assets||[]).find(z=>z.id===t.id);if(o&&ans.x!=null){o.x=ans.x;o.y=ans.y}},
 cbSmoke:(D,S,X,pd,ans,ev)=>{if(ans.skip)return;S.smoke=S.smoke||[];S.smoke.push({x:ans.x,y:ans.y,r:0.5,owner:pd.p});ev.push({t:'cmdfx',card:'Creeping Barrage',unit:pd.data.uid,txt:'coloca 1 ficha de Humo'})},
 cbSupp:(D,S,X,pd,ans,ev)=>{const id=(ans.uids||[])[0];if(!id||!S.units[id]||S.units[id].defeated)return;addSupp(D,S,id,1,ev);ev.push({t:'cmdfx',card:'Creeping Barrage',unit:id,txt:'gana 1 Supresión (elegida por '+D.units[S.units[pd.data.uid].def].name+')'})},
 mtPlace:(D,S,X,pd,ans,ev)=>{if(ans.skip)return;const q=S.mission.poi.find(z=>z.id===pd.data.poi);if(q){q.x=ans.x;q.y=ans.y;q.moved=S.round;if(pd.data.ramp){const rp=S.mission.poi.find(z=>z.type==='Cargo Ramp');if(rp&&Math.hypot(q.x-rp.x,q.y-rp.y)-2<=3.001){q.destroyed=true;if(ev)ev.push({t:'poiRemoved',poi:q.id,why:'Moving Equipment'})}}}},
 poiMove:(D,S,X,pd,ans)=>{const q=S.mission.poi.find(z=>z.id===pd.data.poi);if(q&&!ans.skip){q.x=ans.x;q.y=ans.y}},
 upAstro:(D,S,X,pd,ans,ev)=>{const c_=String(ans.choice||'skip');if(c_==='skip')return;const uid=pd.data.uid,u=S.units[uid];if(!u||u.defeated)return;AttackL().upExhaust(u,'Unstable Astromech',true);ev.push({t:'upfx',unit:uid,up:'Unstable Astromech',txt:'se gasta'});
  const m=/^atk:(.+)$/.exec(c_);if(m){const r=freeRes(D,S,X,ans,uid,m[1]);if(r){ev.push({t:'freeAttack',unit:uid,target:m[1]},...r.events);killHooks(D,S,uid,r,ev,X);if(S.adv)for(const e of r.events){if(e.t==='suppress')onSuppressed(null,D,S,e.unit,ev);else if(e.t==='defeated')onDefeated(null,D,S,e.unit,uid,ev)}}}
  else push(S,{k:'place',p:pd.p,eff:'cmdMove',uid,r:0,optional:true,c:{},data:{speed:D.units[u.def].speed,card:'Unstable Astromech'}});
  push(S,{k:'choice',p:pd.p,eff:'upAstroRoll',opts:['ok'],data:{uid,txt:'Unstable Astromech: se tiran 3 dados negros de ataque; la unidad sufre 1 Herida por cada impacto o crítico',optl:{ok:'Tirar'}}})},
 upAstroRoll:(D,S,X,pd,ans,ev)=>{const uid=pd.data.uid,u=S.units[uid];if(!u||u.defeated)return;const F=['hit','hit','hit','crit','surge','blank','blank','blank'];const faces=[0,1,2].map(()=>F[Math.floor(X.rnd()*8)]);const n=faces.filter(f=>f==='hit'||f==='crit').length;ev.push({t:'upfx',unit:uid,up:'Unstable Astromech',txt:'tira '+faces.join(', ')+': sufre '+n+' Herida(s)'});if(n)wound(D,S,uid,n,ev,null)},
 vod:(D,S,X,pd,ans,ev)=>{if(ans.choice==='skip')return;const u=S.units[pd.data.uid];if(!u||u.defeated)return;const s0=u.tokens.suppression||0;addSupp(D,S,pd.data.uid,1,ev);ev.push({t:'upfx',unit:pd.data.uid,up:'Victory or Death',txt:'gana 1 Supresión'+(ans.choice==='skip'||ans.choice==='supp'?'':' y 1 '+ans.choice)});if((u.tokens.suppression||0)>s0){if(ans.choice==='aim')aimFx(D,S,pd.data.uid,ev);else if(ans.choice==='dodge')dodgeFx(D,S,pd.data.uid,ev)}},
 aid:(D,S,X,pd,ans,ev)=>{if(ans.choice==='keep')return;const u=S.units[pd.data.uid],V=S.units[ans.choice],t=pd.data.tok;if(!u||!V||V.defeated||!(u.tokens[t]>0))return;u.tokens[t]--;V.tokens[t]=(V.tokens[t]||0)+1;V.aidRecv=V.aidRecv||{};V.aidRecv[t]=(V.aidRecv[t]||0)+1;ev.push({t:'upfx',unit:pd.data.uid,up:'Aid',txt:'cede 1 '+t+' a '+D.units[V.def].name+' y gana 1 Supresión'});addSupp(D,S,pd.data.uid,1,ev)},
 smRemove:(D,S,X,pd,ans,ev)=>{if(ans.choice!=='remove')return;const u=S.units[pd.data.uid];if(!u||!u.smTok)return;u.smTok=0;S.vp[u.owner]+=1;ev.push({t:'vp',p:u.owner,n:1,why:'Secret Mission'})},
 upFlip:(D,S,X,pd,ans,ev)=>{if(ans.choice!=='flip')return;const u=S.units[pd.data.uid];if(!u||u.defeated)return;const n=X.flipUp(D,u,pd.data.up);if(n)ev.push({t:'upfx',unit:pd.data.uid,up:pd.data.up,txt:'se voltea a «'+n+'»'})},
 upSetupKw:(D,S,X,pd,ans,ev)=>{(ans.uids||[]).forEach(id=>{const u=S.units[id];if(pd.data.kw)(u.kwAdd=u.kwAdd||[]).push(pd.data.kw);if(pd.data.stl)u.stl=pd.data.stl;if(ev)ev.push({t:'upfx',unit:id,up:pd.data.up,txt:pd.data.kw?'gana '+pd.data.kw:'es la unidad elegida'})})},
 transport:(D,S,X,pd,ans,ev)=>{if(ans.choice==='skip')return;const u=S.units[ans.choice],M=S.mission,red=1-S.blue;if(!u||u.defeated)return;let n=2;const rk=D.units[u.def].rank;if(rk==='Commander'||rk==='Operative')n+=S.round===3?1:S.round>=4?2:0;
  u.escaped=true;u.tfxDefSeen=true;u.defeated=true;u.order=null;u.minis.forEach(mm=>{mm.dead=true});S.vp[red]+=n;M.secVp=M.secVp||[0,0];M.secVp[red]+=n;if(M.secVp[red]>=3){S.spBonus=S.spBonus||[0,0];S.spBonus[red]=2}ev.push({t:'transport',uid:ans.choice},{t:'vp',p:red,n,why:'WIPE THEM OUT (Get to Your Transports)'})},
 wtoMove:(D,S,X,pd,ans)=>{ans.uids.forEach(id=>push(S,{k:'place',p:pd.p,eff:'cmdMove',uid:id,r:0,optional:true,c:{},data:{speed:2,card:'Wipe Them Out'}}))},
 holoPick:(D,S,X,pd,ans)=>{const M=S.mission;ans.uids.forEach(id=>{M.holos.push({id:'h'+M.holos.length+'_'+pd.p,owner:pd.p,holder:id,x:null,y:null})})},
 bigOnePP:(D,S,X,pd,ans)=>{ans.uids.forEach(id=>{const u=S.units[id];(u.kwAdd=u.kwAdd||[]).push('Prepared Position');u.ppForced=true})},
 mcSpend:(D,S,X,pd,ans,ev)=>{if(ans.choice!=='use')return;const u=S.units[pd.data.uid];if(!u||!(u.mcAdv>0)||!S.cur)return;u.mcAdv--;S.cur.actions=(S.cur.actions||0)+1;S.cur.mcNoRe=true;ev.push({t:'cmdfx',card:'Mechanical Carnage',unit:pd.data.uid,txt:'gasta 1 Advantage: una acción de Ataque adicional'})},
 irrPick:(D,S,X,pd,ans,ev)=>{const p=pd.p,id=(ans.uids||[])[0];if(id)(S.irrSel=S.irrSel||[]).push(id);
  if(id&&pd.data.n===1){const rk0=D.units[S.units[id].def].rank,cand=alive(S,p).filter(x=>x!==id&&!(S.units[x].order&&S.units[x].order.faceup)&&D.units[S.units[x].def].rank!==rk0);if(cand.length){push(S,{k:'units',p,eff:'irrPick',cand,min:0,max:1,data:{n:2,txt:'Undisciplined: elige una 2ª unidad de Rango distinto (opcional)'}});return}}
  irrResolve(D,S,X,ev,p)},
 bokatanN:(D,S,X,pd,ans,ev)=>{const u=S.units[pd.data.uid];if(!u||u.defeated)return;const n=Math.max(0,Math.min(u.tokens.suppression||0,parseInt(ans.choice,10)||0));u.tokens.suppression-=n;ev.push({t:'upfx',unit:pd.data.uid,up:pd.data.up,txt:'quita '+n+' ficha(s) de Supresión'})},
 wbcPick:(D,S,X,pd,ans,ev)=>{const u=S.units[pd.data.uid];if(!u||u.defeated)return;const k=ans.choice;
  if(k==='rally'||k==='howl'){{const kw_=k==='rally'?'Inspire 2':'Demoralize 2';(u.kwAdd=u.kwAdd||[]).push(kw_);(u.kwRound=u.kwRound||[]).push(kw_)}ev.push({t:'upfx',unit:pd.data.uid,up:'Wookiee Battle Cries',txt:k==='rally'?'Rallying Cry: gana Inspire 2 hasta el final de la Ronda':'Terrible Howl: gana Demoralize 2 hasta el final de la Ronda'})}
  else if(k==='call'){const cand=pd.data.cand||[];push(S,{k:'units',p:u.owner,eff:'wbcCall',cand,min:1,max:1,data:{uid:pd.data.uid,txt:'Call to Battle: elige la unidad Wookiee Trooper aliada a Range 1 que hará un Move de Velocidad 1'}})}},
 wbcCall:(D,S,X,pd,ans,ev)=>{const id=(ans.uids||[])[0];if(!id||!S.units[id]||S.units[id].defeated)return;ev.push({t:'upfx',unit:pd.data.uid,up:'Wookiee Battle Cries',txt:'Call to Battle: '+D.units[S.units[id].def].name+' hace un Move de Velocidad 1'});push(S,{k:'place',p:S.units[id].owner,eff:'irrMove',uid:id,r:0,optional:true,c:{},data:{speed:1,name:'Wookiee Battle Cries'}})},
 cbRemove:(D,S,X,pd,ans,ev)=>{const u=S.units[pd.data.uid];if(!u||u.defeated)return;let rm=+ans.choice||0;const tot=rm;for(const m of u.minis){if(m.dead||!rm)continue;const t=Math.min(rm,m.wounds||0);m.wounds-=t;rm-=t}if(tot-rm>0)ev.push({t:'cmdfx',card:'Cold Blooded',unit:pd.data.uid,txt:'retira '+(tot-rm)+' ficha(s) de Herida'})},
 ccPick:(D,S,X,pd,ans,ev)=>{const id=pd.data.uid,u=S.units[id],p=pd.p,k=ans.choice;if(!u||u.defeated||k==='skip')return;
  const atk=()=>{const op=['skip'];for(const eid in S.units){const E_=S.units[eid];if(E_.owner===u.owner||E_.defeated||!E_.deployed)continue;const ch=AttackL().autoChoices(D,S,id,eid);if(!ch)continue;const W=AttackL().weaponsOf(D,u);if(ch.some(c=>W[c.weapon]&&/^melee/.test(String(W[c.weapon].rng))))op.push('atk:'+eid)}if(op.length>1)push(S,{k:'choice',p,eff:'freeatk',opts:op,data:{uid:id,melee:true,txt:'Crashing Counterattack: ataque con solo armas Melee'}})};
  const mv=()=>push(S,{k:'place',p,eff:'irrMove',uid:id,r:0,optional:true,c:{},data:{speed:speedOf0(D,u),name:'Crashing Counterattack'}});
  if(k==='move'||k==='both')mv();if(k==='attack'||k==='both')atk()},
 irrMove:(D,S,X,pd,ans,ev)=>{const V=S.units[pd.uid];if(!V||V.defeated||ans.skip)return;ev.push({t:'upfx',unit:pd.uid,up:'Undisciplined',txt:'hace un Move de Velocidad 1'});X.moveFree(D,S,pd.uid,ans,1,ev)},
 irrTok:(D,S,X,pd,ans,ev)=>{const u=S.units[pd.data.uid];if(!u||u.defeated)return;if(ans.choice==='dodge'||ans.choice==='surgedodge'){u.tokens.dodge=(u.tokens.dodge||0)+1;if(ans.choice==='surgedodge')u.tokens.surge=(u.tokens.surge||0)+1;ev.push({t:'upfx',unit:pd.data.uid,up:'Undisciplined',txt:'gana '+(ans.choice==='dodge'?'1 Dodge':'1 Surge y 1 Dodge')})}},
 irrCorps:(D,S,X,pd,ans,ev)=>{const u=S.units[pd.data.uid];if(!u||u.defeated)return;const k=ans.choice;if(k==='both'||k==='dodge'){u.tokens.dodge=(u.tokens.dodge||0)+1;ev.push({t:'upfx',unit:pd.data.uid,up:'Undisciplined',txt:'gana 1 Dodge'})}if(k==='both'||k==='recover'){CCx().recoverU(D,S,pd.data.uid,ev,'Undisciplined')}},
 irrPoi:(D,S,X,pd,ans,ev)=>{const q=((S.mission&&S.mission.poi)||[]).find(z=>String(z.id)===String(ans.choice));if(!q)return;let hits=0,crits=0;const faces=[];for(let i=0;i<5;i++){const f=Dice.rollDie(X.rnd,'atk','black').face;faces.push(f);if(f==='hit')hits++;else if(f==='crit')crits++}
  ev.push({t:'upfx',unit:pd.data.uid,up:'Undisciplined',txt:'POI '+q.id+': 5 dados negros → '+hits+' impacto(s) y '+crits+' crítico(s)'});
  for(const id in S.units){const V=S.units[id];if(V.defeated||!V.deployed||!IRR_POI(D,S,V,q,3.001))continue;const s=hits+crits;if(s>0)addSupp(D,S,id,s,ev);if(crits>0)wound(D,S,id,crits,ev,pd.data.uid)}},
 ctGarrison:(D,S,X,pd,ans,ev)=>{ans.uids.forEach(id=>{S.units[id].tokens.standby=1;ev.push({t:'cmdfx',card:'Custom Clone Battalion: Garrison',unit:id,txt:'gana 1 ficha Standby'})})},
 ctWise:(D,S,X,pd,ans,ev)=>{const u=S.units[pd.data.uid],k=ans.choice;if(!u||!['aim','dodge','surge'].includes(k)||(u.wiseGot||[]).includes(k))return;(u.wiseGot=u.wiseGot||[]).push(k);u.tokens[k]=(u.tokens[k]||0)+1;ev.push({t:'cmdfx',card:'Custom Clone Battalion: Wise',unit:pd.data.uid,txt:'gana 1 ficha de '+k})},
 ctPat:(D,S,X,pd,ans,ev)=>{if(ans.choice!=='use')return;const u=S.units[pd.data.uid];if(!u||(u.tokens.patience||0)<3||!S.cur)return;u.tokens.patience-=3;S.cur.actions=(S.cur.actions||0)+1;ev.push({t:'cmdfx',card:'Custom Clone Battalion: Patient',unit:pd.data.uid,txt:'gasta 3 Patience: una acción adicional esta Activación'});for(const x of ctLive(S,u.owner))if(D.units[S.units[x].def].name==='Jedi Knight'&&gapUnits(D,u,S.units[x])<=12.001)push(S,{k:'choice',p:u.owner,eff:'ctPatTok',opts:['aim','dodge'],data:{uid:x,txt:'Patient: '+D.units[S.units[x].def].name+' gana 1 Aim o 1 Dodge',optl:{aim:'Aim',dodge:'Dodge'}}})},
 ctPatTok:(D,S,X,pd,ans,ev)=>{const u=S.units[pd.data.uid],k=ans.choice;if(!u||!['aim','dodge'].includes(k))return;u.tokens[k]=(u.tokens[k]||0)+1;ev.push({t:'cmdfx',card:'Custom Clone Battalion: Patient',unit:pd.data.uid,txt:'gana 1 '+k})},
 ctObs:(D,S,X,pd,ans,ev)=>{if(ans.choice!=='use')return;const cand=(pd.data.cand||[]).filter(x=>S.units[x]&&!S.units[x].defeated&&S.units[x].deployed);if(cand.length)push(S,{k:'units',p:pd.p,eff:'ucardTgt',cand,min:1,max:1,data:{name:'Observe',x:1,src:pd.data.uid,txt:'Scout: Observe 1; elige una unidad enemiga'}})},
 baneUp:(D,S,X,pd,ans,ev)=>{const k=ans.choice;if(!k||k==='none')return;const u=S.units[pd.data.uid];if(!u||u.defeated||!(u.baneT||[]).includes(k))return;u.baneT.splice(u.baneT.indexOf(k),1);u.baneSpent=(u.baneSpent||[]).concat(k);
  if(k==='here'){(u.kwAdd=u.kwAdd||[]).push('Gunslinger');u.baneGS=1;ev.push({t:'cmdfx',card:'I Make the Rules Now',unit:pd.data.uid,txt:'Here I Am: gana Gunslinger hasta el fin de la Ronda'})}
  else if(k==='smoke'){ev.push({t:'cmdfx',card:'I Make the Rules Now',unit:pd.data.uid,txt:'Smoke and Mirrors: hace un Movimiento de Velocidad 2'});push(S,{k:'place',p:pd.p,eff:'cmdMove',uid:pd.data.uid,r:0,optional:true,c:{},data:{speed:2,card:'I Make the Rules Now'}})}
  else if(k==='kab'){const A_=AttackL();const cand=Object.keys(S.units).filter(i=>{const t=S.units[i];return t.owner!==u.owner&&!t.defeated&&t.deployed&&A_.standbyOk(D,S,pd.data.uid,i,12.001)});ev.push({t:'cmdfx',card:'I Make the Rules Now',unit:pd.data.uid,txt:'Kablamo!: 1 acción de Ataque gratuita inmediata'});if(cand.length)push(S,{k:'units',p:pd.p,eff:'kabAtk',cand,min:1,max:1,data:{uid:pd.data.uid,txt:'Kablamo!: elige el objetivo de tu acción de Ataque gratuita'}})}},
 kabAtk:(D,S,X,pd,ans,ev)=>{const A=S.units[pd.data.uid],id=(ans.uids||[])[0],T=S.units[id];if(!A||A.defeated||!T||T.defeated)return;const r=freeRes(D,S,X,ans,pd.data.uid,id);if(!r)return;ev.push({t:'charge',unit:pd.data.uid,target:id},...r.events);killHooks(D,S,pd.data.uid,r,ev,X);for(const e of r.events){if(e.t==='suppress')onSuppressed(null,D,S,e.unit,ev);else if(e.t==='defeated')onDefeated(null,D,S,e.unit,pd.data.uid,ev)}},
 calPlace:(D,S,X,pd,ans,ev)=>{S.cal.toks.push({x:ans.x,y:ans.y,owner:pd.p});ev.push({t:'cmdfx',card:'Entornos Peligrosos',txt:'coloca una ficha Advantage'})},
 trenchPlace:(D,S,X,pd,ans,ev)=>{(S.trench=S.trench||[]).push({x:ans.x,y:ans.y,owner:pd.p,r:.5});ev.push({t:'cmdfx',card:'224th Armored Division',txt:'coloca una ficha Trench'})},
 a224PP:(D,S,X,pd,ans,ev)=>{for(const id of ans.uids||[]){const u=S.units[id];if(!u)continue;u.trenchDep=1;if(hasKw(D,u,/^Prepared Position$/)){u.tokens.aim=(u.tokens.aim||0)+1;ev.push({t:'cmdfx',card:'224th Armored Division',unit:id,txt:'ya tiene Prepared Positions: gana 1 Aim'})}else{(u.kwAdd=u.kwAdd||[]).push('Prepared Position');ev.push({t:'cmdfx',card:'224th Armored Division',unit:id,txt:'gana Prepared Positions'})}}},
 kwGive:(D,S,X,pd,ans)=>{const k=pd.data&&pd.data.kw;ans.uids.forEach(id=>{(S.units[id].kwAdd=S.units[id].kwAdd||[]).push(k)})},
 seizePick:(D,S,X,pd,ans)=>{for(const id of ans.uids||[]){(S.units[id].kwAdd=S.units[id].kwAdd||[]).push('Infiltrate');
   push(S,{k:'choice',p:pd.p,eff:'seizeKw',opts:['Disengage','Immune: Pierce','Relentless'],data:{uid:id,txt:'Elige la palabra clave que gana la unidad (además de Infiltrate)',optl:{'Disengage':'Disengage','Immune: Pierce':'Immune: Pierce','Relentless':'Relentless'}}})}},
 seizeKw:(D,S,X,pd,ans)=>{const u=S.units[pd.data.uid];(u.kwAdd=u.kwAdd||[]).push(ans.choice)},
 goPick:(D,S,X,pd,ans)=>{for(const id of ans.uids||[]){S.units[id].goInc=true;push(S,{k:'place',p:pd.p,eff:'goDeploy',uid:id,r:1,c:{},data:{txt:'Golden Opportunity: coloca el líder a Range ½ de la Rampa de Carga; el resto de miniaturas en cohesión'}})}},
 goDeploy:(D,S,X,pd,ans)=>{const u=S.units[pd.uid];const pos=formation(D,u,ans.x,ans.y,pd.p===0?Math.PI/2:-Math.PI/2);u.minis.forEach((m,i)=>{m.x=pos[i].x;m.y=pos[i].y;m.ang=pos[i].ang});u.deployed=true},
 goTok:(D,S,X,pd,ans)=>{const k=pd.data.tok;if(!ans.uids||!ans.uids.length||!S.goTok||!S.goTok[k])return;if((S.goChosen||[]).includes(ans.uids[0]))return;(S.goChosen=S.goChosen||[]).push(ans.uids[0]);const u=S.units[ans.uids[0]];S.goTok[k]--;u.tokens[k]=(u.tokens[k]||0)+1},
 goRec:(D,S,X,pd,ans)=>{for(const id of ans.uids||[]){const o=['aim','dodge','surge'].filter(k=>S.units[id].tokens[k]>0);if(o.length)push(S,{k:'choice',p:pd.p,eff:'goRec2',opts:o.concat(['skip']),data:{uid:id,txt:'Elige la ficha verde que quita la unidad (o ninguna)',optl:{aim:'Aim',dodge:'Dodge',surge:'Surge',skip:'Ninguna'}}})}},
 goRec2:(D,S,X,pd,ans)=>{const k=ans.choice;if(k==='skip')return;const u=S.units[pd.data.uid];if(u.tokens[k]>0){u.tokens[k]--;S.goTok[k]=(S.goTok[k]||0)+1}},
 caSup:(D,S,X,pd,ans,ev)=>{const n0=+ans.choice;if(!n0)return;const c=S.units[pd.data.cid];const s0=c.tokens.suppression||0;addSupp(D,S,pd.data.cid,n0,ev||[]);const n=Math.min(n0,(c.tokens.suppression||0)-s0);if(n<=0)return;
   const cand=alive(S,pd.p).filter(id=>gapUnits(D,S.units[id],S.units[pd.data.cid])<=18.001&&id!==pd.data.cid);if(cand.length)push(S,{k:'units',p:pd.p,eff:'caPick',cand,min:0,max:Math.min(n,cand.length),data:{cid:pd.data.cid,txt:'Elige '+n+' unidad(es) aliadas a Range 3 del Commander (una por Supresión ganada)'}})},
 caPick:(D,S,X,pd,ans)=>{for(const id of ans.uids||[]){const u=S.units[id];const o=['move'];if(!u.order&&canBeIssued(D,S,id,pd.data.cid))o.unshift('order');o.push('skip');
   push(S,{k:'choice',p:pd.p,eff:'caAct',opts:o,data:{uid:id,cid:pd.data.cid,txt:'¿Qué hace '+D.units[u.def].name+'?',optl:{order:'Recibir una Orden del Commander',move:'Movimiento de Velocidad 1',skip:'Nada'}}})}},
 caAct:(D,S,X,pd,ans,ev)=>{const id=pd.data.uid,u=S.units[id];if(ans.choice==='order'){u.order={rank:rankOf(D,u),faceup:true};orderFx(D,S,id,ev);afterIssued(D,S,X,id,ev)}else if(ans.choice==='move')push(S,{k:'place',p:pd.p,eff:'cmdMove',uid:id,r:0,optional:true,c:{},data:{speed:1,card:'Caught in the Act'}})},
 caSelf:(D,S,X,pd,ans,ev)=>{for(const id of ans.uids||[]){const u=S.units[id];if(!u||u.order)continue;u.order={rank:rankOf(D,u),faceup:true};ev.push({t:'cmdfx',card:'Caught in the Act',unit:id,txt:'se emite una Orden a sí misma (sin Coordinate)'});orderFx(D,S,id,ev)}},
 assetGive:(D,S,X,pd,ans)=>{ans.uids.forEach(id=>{(S.units[id].assets=S.units[id].assets||[]).push(pd.data.kw)})},
 drAdv:(D,S,X,pd,ans)=>{const id=(ans.uids||[])[0];if(!id)return;const u=S.units[id];u.tokens.aim++;u.tokens.dodge++;const cells=S.mission.poi.filter(q=>q.type==='Holding Cell'&&!q.destroyed);
   push(S,{k:'choice',p:pd.p,eff:'drCell',opts:cells.map(q=>q.id),data:{txt:'Elige la Celda de Detención que recibe 1 Herida',optl:Object.fromEntries(cells.map(q=>[q.id,'Celda '+q.id+' (Heridas: '+(q.wounds||0)+')']))}})},
 drCell:(D,S,X,pd,ans,ev)=>{const q=S.mission.poi.find(x=>x.id===ans.choice);if(q){q.wounds=(q.wounds||0)+1;ev.push({t:'cellWound',poi:q.id,n:q.wounds})}},
 bbUse:(D,S,X,pd,ans)=>{if(ans.choice!=='use')return;const R=pd.p,M=S.mission;const cand=Object.keys(S.units).filter(id=>S.units[id].owner===R&&!D.units[S.units[id].def].title&&!S.units[id].escaped);push(S,{k:'units',p:R,eff:'bbPick',cand,min:1,max:1,data:{txt:'Block by Block: elige la unidad no única que vuelve al juego'}})},
 bbPick:(D,S,X,pd,ans,ev)=>{const id=(ans.uids||[])[0];if(!id)return;const u=S.units[id],M=S.mission;M.reinf=(M.reinf===undefined?2:M.reinf)-1;
   u.tokens={suppression:0,aim:0,dodge:0,surge:0,standby:0};u.minis.forEach(m=>{m.dead=false;m.wounds=0;m.x=null;m.y=null});u.defeated=false;u.deployed=false;u.order=null;u.activated=false;(u.kwAdd=u.kwAdd||[]).push('Infiltrate');u.casualtyRoll=true;
   ev.push({t:'cmdfx',card:'Block by Block',unit:id,txt:'vuelve al juego sin desplegar (Infiltrate); fichas de Refuerzo restantes: '+M.reinf})},
 rubbleWound:(D,S,X,pd,ans,ev)=>{for(const id of ans.uids||[]){const U=S.units[id];const ppe=(U.assets||[]).includes('ppe');ev.push({t:'rubbleHit',poi:pd.data.poi,unit:id,ppe});if(!ppe&&!U.defeated)AttackL().woundUnit(D,U,1,ev,id,null,'d')}},
 garrison:(D,S,X,pd,ans)=>{ans.uids.forEach(id=>{(S.units[id].kwAdd=S.units[id].kwAdd||[]).push('Prepared Position')})},
 ucardTgt:(D,S,X,pd,ans,ev)=>{const nm=pd.data.name,x=pd.data.x;ans.uids.forEach(id=>{const t=S.units[id].tokens;
  if(nm==='Guidance'){push(S,{k:'choice',p:pd.p,eff:'guidAct',opts:['aim','dodge','standby','recover','move'],data:{uid:id,txt:'Guidance: acción gratuita (no Ataque) para '+D.units[S.units[id].def].name,optl:{aim:'Aim',dodge:'Dodge',standby:'Standby',recover:'Recover',move:'Move'}}});return}
  if(nm==='Distract'){const src=S.units[pd.data.src];(S.distract=S.distract||[]).push({src:pd.data.src,tgt:id});if(src)src.incLost=true;ev.push({t:'upfx',unit:id,up:'Distract',txt:'hasta el final de la Ronda debe atacar a '+D.units[src.def].name+' si puede'});return}
  if(nm==='Pulling the Strings'){const V=S.units[id],op=['skip'];if(!AttackL().isEngaged(D,S,V))op.unshift('move');const atk=['skip'];for(const eid in S.units){const E_=S.units[eid];if(E_.owner===V.owner||E_.defeated||!E_.deployed)continue;if(AttackL().autoChoices(D,S,id,eid))atk.push('atk:'+eid)}
   push(S,{k:'choice',p:pd.p,eff:'ptsAct',opts:(atk.length>1?['atk']:[]).concat(op),data:{uid:id,atk,txt:'Pulling the Strings: acción gratuita de Ataque o de Movimiento para '+D.units[V.def].name,optl:{atk:'Ataque gratuito',move:'Movimiento gratuito',skip:'Nada'}}});return}
  if(nm==='Observe')t.observation=(t.observation||0)+x;else if(nm==='Spotter')t.aim++;else if(nm==='Take Cover')t.dodge++;else if(nm==='Bolster')t.surge++;else if(nm==='Strategize'){t.aim++;t.dodge++}else if(nm==='Master Storyteller')t.surge+=2;else if(nm==='Calculate Odds'){if(id===pd.data.src&&AttackL().upHas(D,S.units[id],'Logistical Prowess')){t.suppression++;push(S,{k:'choice',p:pd.p,eff:'lpCalc',opts:['std','aim','dodge'],data:{uid:id,txt:'Logistical Prowess (Calculate Odds sobre sí mismo): en lugar de 1 Aim y 1 Dodge, la carta puede ganar 1 Surge y 1 Aim o 1 Dodge',optl:{std:'Ganar 1 Aim y 1 Dodge',aim:'La carta gana 1 Surge y 1 Aim',dodge:'La carta gana 1 Surge y 1 Dodge'}}})}else{t.aim++;t.dodge++;t.suppression++}}});ev.push({t:'ucardTargets',name:nm,uids:ans.uids})},
 indep:(D,S,X,pd,ans,ev)=>{const U=S.units[pd.data.uid];if(!U||!pd.opts.includes(ans.choice))return;X.applyIndep(D,S,pd.data.uid,ev,U,ans.choice);ev.push({t:'independent',unit:pd.data.uid,what:ans.choice})},
 cunning:(D,S,X,pd,ans)=>{ans.uids.forEach(id=>{S.units[id].tokens.dodge++})},
 blackops:(D,S,X,pd,ans)=>{ans.uids.forEach(id=>{const u=S.units[id];if(hasKw(D,u,/^Infiltrate$/)){u.tokens.aim++;u.tokens.dodge++}else(u.kwAdd=u.kwAdd||[]).push('Infiltrate')})},
 rapid:(D,S,X,pd,ans)=>{ans.uids.forEach(id=>{(S.units[id].kwAdd=S.units[id].kwAdd||[]).push('Reinforcements')})},
 armored:(D,S,X,pd,ans)=>{ans.uids.forEach(id=>{S.units[id].tokens.aim++})},
 terrPick:(D,S,X,pd,ans,ev)=>{const ts=S.terrSetup;if(!ts)return;const p=pd.p;
  if(ans.choice==='done'){ts.done[p]=true;ev.push({t:'terrDone',p});if(ts.done[1-p]){terrEnd(D,S,X);return}terrPick(D,S,1-p);return}
  push(S,{k:'place',p,eff:'terrPlace',r:0,optional:true,c:{},data:{piece:ans.choice,txt:'Coloca «'+Terr().CAT_BY[ans.choice].name+'»: toca el punto del campo donde quieres su centro (puedes girarla)'}})},
 terrPlace:(D,S,X,pd,ans,ev)=>{const ts=S.terrSetup;if(!ts)return;const p=pd.p;
  if(ans.skip){ts.sk=(ts.sk||0)+1;terrPick(D,S,p);return}
  const T=Terr(),c=T.CAT_BY[pd.data.piece];const t=T.make(pd.data.piece,ans.x,ans.y,ans.ang||0,'t'+((S.terrain||[]).length+1),p);(S.terrain=S.terrain||[]).push(t);
  ts.cnt[c.k]=(ts.cnt[c.k]||0)+1;ts.n[p]++;ts.done=[false,false];ev.push({t:'terrPlaced',p,piece:c.name,x:ans.x,y:ans.y,desc:terrDesc(c)});terrPick(D,S,1-p)},
 flBar:(D,S,X,pd,ans,ev)=>{effects.barricade(D,S,X,pd,ans,ev)},
 flPick:(D,S,X,pd,ans,ev)=>{const t=(S.terrain||[]).find(q=>q.id===ans.choice);if(t)push(S,{k:'place',p:pd.p,eff:'flMove',r:1.5,optional:false,c:{},data:{uid:pd.data.uid,bar:t.id,txt:'Force Lift: mueve la barricada a Range 1 de su posición actual'}})},
 flMove:(D,S,X,pd,ans,ev)=>{const t=(S.terrain||[]).find(q=>q.id===pd.data.bar);if(!t||ans.skip)return;const ang=ans.ang||0,c=Math.cos(ang),s_=Math.sin(ang);t.poly=[[-1.5,-.5],[1.5,-.5],[1.5,.5],[-1.5,.5]].map(([px,py])=>[ans.x+px*c-py*s_,ans.y+px*s_+py*c]);t.cx=ans.x;t.cy=ans.y;t.ang=ang;ev.push({t:'upfx',unit:pd.data.uid,up:'Force Lift',txt:'mueve una barricada'})},
 barricade:(D,S,X,pd,ans)=>{if(ans.skip)return;const ang=ans.ang||0,c=Math.cos(ang),s=Math.sin(ang);
  const pts=[[-1.5,-.5],[1.5,-.5],[1.5,.5],[-1.5,.5]].map(([px,py])=>[ans.x+px*c-py*s,ans.y+px*s+py*c]);
  (S.terrain=S.terrain||[]).push({id:'bar'+(S.terrain.length+1),poly:pts,h:1,type:'scatter',cover:'heavy',barricade:true,cx:ans.x,cy:ans.y,ang,owner:pd.p})},
 scrambler:(D,S,X,pd,ans)=>{S.objs.push({id:'o'+(S.objs.length+1)+'_'+pd.id,name:'Comms Scrambler',kind:'adv',owner:pd.p,x:ans.x,y:ans.y,r:0.5})},
 asideDeploy:(D,S,X,pd,ans,ev)=>{if(ans.skip)return;const u=S.units[pd.uid];const pos=formation(D,u,ans.x,ans.y,pd.p===0?Math.PI/2:-Math.PI/2);u.minis.forEach((m,i)=>{m.x=pos[i].x;m.y=pos[i].y;m.ang=pos[i].ang});u.deployed=true;ev.push({t:'cmdfx',card:pd.data.card,unit:pd.uid,txt:'se despliega en cohesión y cuenta como activada'})},
 prepDeploy:(D,S,X,pd,ans)=>{if(ans.skip)return;const u=S.units[pd.uid];const pos=formation(D,u,ans.x,ans.y,pd.p===0?Math.PI/2:-Math.PI/2);
  u.minis.forEach((m,i)=>{m.x=pos[i].x;m.y=pos[i].y;m.ang=pos[i].ang});u.deployed=true;u.tokens.dodge++},
 ordnanceTok:(D,S,X,pd,ans)=>{if(ans.skip)return;const a=S.adv[pd.p];a.used=true;const o={id:'ord'+pd.id,name:'Ordnance',kind:'adv',owner:pd.p,x:ans.x,y:ans.y,r:0.5};S.objs.push(o);a.tokObj=o.id},
 airTok:(D,S,X,pd,ans)=>{if(ans.skip)return;const a=S.adv[pd.p];a.used=true;const o={id:'air'+pd.id,name:'Air Support',kind:'adv',owner:pd.p,x:ans.x,y:ans.y,r:0.5};S.objs.push(o);a.tokObj=o.id},
 strafeDir:(D,S,X,pd,ans,ev)=>{const a=S.adv[pd.p];const o=S.objs.find(q=>q.id===pd.data.tok);a.tokObj=null;if(!o)return;
  const hit=new Set();const A={x:o.x,y:o.y},B={x:ans.x,y:ans.y};
  for(const id in S.units){const u=S.units[id];if(u.defeated||!u.deployed)continue;
   for(const m of u.minis){if(m.dead)continue;const sh=Geo.baseShape(Geo.baseKey(D.units[u.def]),m.x,m.y,m.ang);
    if(Geo.gap(sh,{t:'c',x:o.x,y:o.y,r:o.r})<=0)hit.add(id);else if(segGap(A,B,sh)<=0.5)hit.add(id)}}
  const R=roll3(X.rnd)(4);ev.push({t:'strafe',p:pd.p,hits:R.h,crits:R.c,units:[...hit]});
  for(const id of hit)addSupp(D,S,id,R.h+R.c,ev);S.objs=S.objs.filter(q=>q.id!==o.id)},
 reinf:(D,S,X,pd,ans,ev)=>{if(ans.skip)return;X.moveFree(D,S,pd.uid,ans,1,ev)},
 advIssue:(D,S,X,pd,ans,ev)=>{if(ans.choice==='skip')return;const p=pd.p,a=S.adv[p];
  if(a.name==='COORDINATED STRIKE'){a.tok--;const cand=alive(S,p).filter(id=>unitFac(D,S.units[id])==='GAR');unshiftMany(S,[{k:'units',p,eff:'csUnits',cand,min:0,max:2,data:{}}])}
  else if(a.name==='COMMAND OVERRIDE'){a.tok--;const cand=alive(S,p).filter(id=>!S.units[id].order&&canBeIssued(D,S,id,id)&&hasKw(D,S.units[id],/^AI(:|$)/));unshiftMany(S,[{k:'units',p,eff:'coUnit',cand,min:1,max:1,data:{}}])}},
 csUnits:(D,S,X,pd,ans)=>{unshiftMany(S,ans.uids.map(id=>({k:'choice',p:pd.p,eff:'csKw',opts:['Clone Trooper','Vehicle'],data:{uid:id}})))},
 csKw:(D,S,X,pd,ans)=>{const u=S.units[pd.data.uid];(u.kwAdd=u.kwAdd||[]).push('Coordinate: '+ans.choice);(u.kwRound=u.kwRound||[]).push('Coordinate: '+ans.choice)},
 coUnit:(D,S,X,pd,ans,ev)=>{const id=ans.uids[0];S.units[id].order={rank:rankOf(D,S.units[id]),faceup:true};ev.push({t:'selfOrder',uid:id});orderFx(D,S,id,ev);afterIssued(D,S,X,id,ev)},
 transportPick:(D,S,X,pd,ans,ev)=>{const id=(ans.uids||[])[0];if(!id)return;S.units[pd.data.src].transport=id;ev.push({t:'upfx',unit:pd.data.src,up:'Transport',txt:'transporta a '+D.units[S.units[id].def].name})},
 coordinate:(D,S,X,pd,ans,ev)=>{ans.uids.forEach(id=>{S.units[id].order={rank:rankOf(D,S.units[id]),faceup:true};ev.push({t:'coordOrder',uid:id,src:pd.data.src});{const CC=(typeof require!=='undefined')?require('./cardcmd.js'):root.CardCmd;if(CC&&CC.issuerHook&&pd.data.src)CC.issuerHook(D,S,pd.p,pd.data.src,id)}orderFx(D,S,id,ev);afterIssued(D,S,X,id,ev)})},
 ocMove:(D,S,X,pd,ans,ev)=>{const V=S.units[pd.uid];if(!V||V.defeated)return;if(!ans.skip){ev.push({t:'upfx',unit:pd.uid,up:pd.data.name,txt:'hace un Move de Velocidad 2'});X.moveFree(D,S,pd.uid,ans,2,ev)}V.tokens.immobilize=(V.tokens.immobilize||0)+1;ev.push({t:'upfx',unit:pd.uid,up:pd.data.name,txt:'gana 1 Inmovilización'})},
 aceSwap:(D,S,X,pd,ans,ev)=>{if(ans.choice!=='use')return;const Q=S.players[pd.p];if(!Q.hand.includes(pd.data.card)||Q.played===null)return;Q.played=pd.data.card;ev.push({t:'cmdfx',card:'Ace Up His Sleeve',txt:'se juega Ace Up His Sleeve en lugar de la carta revelada, que vuelve a la mano'})},
 changePlans:(D,S,X,pd,ans,ev)=>{if(ans.choice!=='use')return;const Q=S.players[pd.p],O=S.players[1-pd.p];if(Q.played===null||D.commands[Q.played].name!=='Change of Plans'||O.played===null)return;const cp=Q.played;Q.discard.push(cp);Q.hand=Q.hand.filter(c=>c!==cp);Q.played=null;(O.noSel=O.noSel||[]).push(O.played);const nm=D.commands[O.played].name;O.played=null;S.sub='select';S.turn=null;S.priority=null;ev.push({t:'cmdfx',card:'Change of Plans',txt:'se descarta: la carta «'+nm+'» del rival vuelve a su mano y se vuelve a elegir carta de mando; el rival no puede elegirla'})},
 uplink:(D,S,X,pd,ans,ev)=>{if(ans.choice!=='use')return;const U=S.units[pd.data.uid];if(!U||U.defeated)return;AttackL().upExhaust(U,'Command and Control Uplink',true);S.pipAdj=S.pipAdj||[0,0];S.pipAdj[U.owner]=(S.pipAdj[U.owner]||0)+1;ev.push({t:'upfx',unit:pd.data.uid,up:'Command and Control Uplink',txt:'se gasta: su carta de mando cuenta 1 pip menos hasta el final de la Ronda'})},
 limOpt:(D,S,X,pd,ans,ev)=>{const d=pd.data,V=S.units[d.uid];if(!V||V.defeated)return;const ch=ans.choice;
  if(ch==='supp'){const m=Math.min(3,V.tokens.suppression||0);if(m>1){push(S,{k:'choice',p:V.owner,eff:'limN',opts:Array.from({length:m},(_,i)=>String(m-i)),data:{uid:d.uid,name:d.name,txt:d.name+': ¿cuántas fichas de Supresión quita (hasta 3)?'}})}else{V.tokens.suppression-=m;ev.push({t:'upfx',unit:d.uid,up:d.name,txt:'quita '+m+' Supresión'})}}
  else if(ch==='immob'){V.tokens.immobilize=Math.max(0,(V.tokens.immobilize||0)-1);ev.push({t:'upfx',unit:d.uid,up:d.name,txt:'quita 1 Inmovilización'})}
  else if(ch==='aim'||ch==='dodge'){V.tokens[ch]=(V.tokens[ch]||0)+1;ev.push({t:'upfx',unit:d.uid,up:d.name,txt:'gana 1 '+(ch==='aim'?'Aim':'Dodge')})}
  else if(ch==='ready'){const ex=Object.keys(V.upx||{}).filter(k=>V.upx[k]==='x');if(ex.length===1){delete V.upx[ex[0]];ev.push({t:'upfx',unit:d.uid,up:d.name,txt:'endereza «'+ex[0]+'»'})}else if(ex.length>1)push(S,{k:'choice',p:V.owner,eff:'limReady',opts:ex,data:{uid:d.uid,name:d.name}})}},
 limN:(D,S,X,pd,ans,ev)=>{const V=S.units[pd.data.uid];if(!V||V.defeated)return;const n=Math.max(0,Math.min(3,V.tokens.suppression||0,parseInt(ans.choice,10)||0));V.tokens.suppression-=n;ev.push({t:'upfx',unit:pd.data.uid,up:pd.data.name,txt:'quita '+n+' Supresión'})},
 kiN:(D,S,X,pd,ans,ev)=>{const me=S.units[pd.data.uid],V=S.units[pd.data.tgt];if(!me||!V)return;const ch=ans.choice;let n=0;if((ch==='both'||ch==='me')&&me.tokens.suppression>0){me.tokens.suppression--;n++}if((ch==='both'||ch==='tgt')&&V.tokens.suppression>0){V.tokens.suppression--;n++}me.tokens.surge=(me.tokens.surge||0)+n;ev.push({t:'upfx',unit:pd.data.uid,up:pd.data.name,txt:'quita '+n+' Supresión y gana '+n+' Surge'})},
 capRp:(D,S,X,pd,ans,ev)=>{effects.capDo(D,S,X,{p:pd.p,data:Object.assign({},pd.data)},{choice:'heal',rp:String(ans.choice)},ev)},
 capPk:(D,S,X,pd,ans,ev)=>{effects.capDo(D,S,X,{p:pd.p,data:Object.assign({},pd.data,{pkDone:true})},{choice:'heal',pk:parseInt(ans.choice,10)||0},ev)},
 limReady:(D,S,X,pd,ans,ev)=>{const V=S.units[pd.data.uid];if(V&&V.upx&&V.upx[ans.choice]==='x'){delete V.upx[ans.choice];ev.push({t:'upfx',unit:pd.data.uid,up:pd.data.name,txt:'endereza «'+ans.choice+'»'})}},
 upActMove:(D,S,X,pd,ans,ev)=>{if(!ans.skip){ev.push({t:'upfx',unit:pd.uid,up:pd.data.name,txt:'hace un Move de Velocidad '+pd.data.speed});X.moveFree(D,S,pd.uid,ans,pd.data.speed,ev)}if(!X.upActTgt(D,S,pd.uid,pd.data.name))ev.push({t:'upfx',unit:pd.uid,up:pd.data.name,txt:'no hay unidad enemiga en LOS: sin efecto'})},
 tranq:(D,S,X,pd,ans,ev)=>{if(ans.choice==='skip')return;const V=S.units[pd.data.uid],R=S.units[pd.data.ally];if(!V||V.defeated||!R||R.defeated||(!pd.data._paid&&!AttackL().upReady(D,V,'Tranquility')))return;const red=ans.choice==='expend';
  if(!pd.data._paid){AttackL().upExhaust(V,'Tranquility',red);if(annulGate(D,S,pd.data.uid,'Tranquility',{k:'eff',eff:'tranq',pd,ans},ev))return}
  const n=(V.courDash?0:+cbase(D,V)||0)+(V.cbonus||0);let ok=0;const faces=[];for(let i=0;i<n;i++){const r=Math.floor(X.rnd()*6);const f=red?(r<3?'block':r<4?'surge':'blank'):(r<1?'block':r<2?'surge':'blank');faces.push(f);if(f!=='blank')ok++}
  const a0=V.tokens.suppression,b0=R.tokens.suppression;V.tokens.suppression=Math.max(0,a0-ok);R.tokens.suppression=Math.max(0,b0-ok);ev.push({t:'upfx',unit:pd.data.uid,up:'Tranquility',txt:(red?'se gasta':'se agota')+': dados '+(red?'rojos':'blancos')+' ['+faces.join(',')+'] → '+ok+' éxito(s): quita hasta '+ok+' Supresión a esta unidad y a la aliada'})},
 annul:(D,S,X,pd,ans,ev)=>{const n=+ans.choice||0,d=pd.data,V=S.units[d.an];let canc=false;
  if(n>0&&V&&!V.defeated){if(AttackL().upHas(D,V,'Annul'))V.tokens.suppression=(V.tokens.suppression||0)+n;const fs=[];for(let i=0;i<n;i++){const r=Math.floor(X.rnd()*6);fs.push(r<3?'block':r<4?'surge':'blank')}canc=fs.some(f=>f!=='blank');ev.push({t:'upfx',unit:d.an,up:'Annul',txt:(AttackL().upHas(D,V,'Annul')?'gana '+n+' Supresión y tira ':'tira ')+fs.join(',')+(canc?' → cancela «'+d.up+'»':' → no cancela «'+d.up+'»')})}
  if(!canc&&d.rest.length){pushAnnul(D,S,d.rest,d.user,d.up,d.cont);return}
  if(canc){ev.push({t:'upfx',unit:d.user,up:d.up,txt:'su efecto es cancelado por Annul'});return}
  const k=d.cont;if(k.k==='upAct')X.upActRun(D,S,k.uid,k.name,ev);else if(k.k==='eff'){const p2=JSON.parse(JSON.stringify(k.pd));p2.data._paid=true;effects[k.eff](D,S,X,p2,k.ans,ev)}},
 impOrd:(D,S,X,pd,ans,ev)=>{if(ans.choice!=='use')return;const P=S.players[pd.p],u=S.units[pd.data.uid];if(!u||!P.pool.length||!AttackL().upReady(D,u,'Improvised Orders'))return;AttackL().upExhaust(u,'Improvised Orders');
  const r1=S.drawn,r2=P.pool.splice(Math.floor(X.rnd()*P.pool.length),1)[0];ev.push({t:'upfx',unit:pd.data.uid,up:'Improvised Orders',txt:'se agota: saca un segundo token de Orden ('+r2+')'});
  if(r1===r2){P.pool.push(r2);return}unshiftMany(S,[{k:'choice',p:pd.p,eff:'impPick',opts:[r1,r2],data:{r1,r2,txt:'Improvised Orders: elige qué token de Orden usar (el otro vuelve a la reserva)',optl:{[r1]:'Token '+r1,[r2]:'Token '+r2}}}])},
 impPick:(D,S,X,pd,ans,ev)=>{const P=S.players[pd.p],{r1,r2}=pd.data;const ch=ans.choice===r2?r2:r1;P.pool.push(ch===r1?r2:r1);S.drawn=ch;
  const cand=alive(S,pd.p).filter(id=>!S.units[id].activated&&!S.units[id].order&&rankOf(D,S.units[id])===ch);ev.push({t:'drawn',rank:ch,candidates:cand});S.sub=cand.length?'drawn':'drawnNone'},
 upSelfOrder:(D,S,X,pd,ans,ev)=>{if(ans.choice!=='use')return;const id=pd.data.uid,u=S.units[id];if(!u||u.defeated||u.order)return;if(pd.data.ex)AttackL().upExhaust(u,pd.data.up,pd.data.ex==='X');u.order={rank:rankOf(D,u),faceup:true};ev.push({t:'upfx',unit:id,up:pd.data.up,txt:'se emite una Orden a sí misma'});orderFx(D,S,id,ev);afterIssued(D,S,X,id,ev)},
 upTrusted:(D,S,X,pd,ans,ev)=>{if(ans.choice==='skip')return;const id=ans.choice,u=S.units[id],me=S.units[pd.data.uid];if(!u||u.defeated||u.order||!me)return;AttackL().upExhaust(me,'Trusted Agent',true);u.order={rank:rankOf(D,u),faceup:true};ev.push({t:'upfx',unit:pd.data.uid,up:'Trusted Agent',txt:'se gasta: emite una Orden a '+(D.units[u.def].name)});orderFx(D,S,id,ev);afterIssued(D,S,X,id,ev)},
 upVig:(D,S,X,pd,ans,ev)=>{if(ans.choice==='skip')return;const corps=ans.choice==='corps';push(S,{k:'units',p:pd.p,eff:'upKeep',cand:corps?pd.data.corps:pd.data.cand,min:0,max:corps?2:1,data:{tok:'dodge',up:'Vigilance',txt:'Vigilance: elige '+(corps?'hasta 2 unidades Corps':'1 unidad Trooper')+' que conserva 1 Dodge'}})},
 upKeep:(D,S,X,pd,ans,ev)=>{(ans.uids||[]).forEach(id=>{const u=S.units[id];if(!u)return;u.keepTok=u.keepTok||{};u.keepTok[pd.data.tok]=(u.keepTok[pd.data.tok]||0)+1;ev.push({t:'upfx',unit:id,up:pd.data.up,txt:'conserva 1 '+(pd.data.tok==='aim'?'Aim':'Dodge')})})},
 upBroke:(D,S,X,pd,ans,ev)=>{if(ans.choice==='skip')return;const u=S.units[pd.data.uid];if(!u)return;u.keepSupp=true;u.keepTok=u.keepTok||{};u.keepTok[ans.choice]=(u.keepTok[ans.choice]||0)+1;ev.push({t:'upfx',unit:pd.data.uid,up:'Go for Broke',txt:'no quita Supresión y conserva 1 ficha ('+ans.choice+')'})},
 upSupplies:(D,S,X,pd,ans,ev)=>{if(ans.choice==='skip')return;const u=S.units[pd.data.uid];if(!u||!u.upx||u.upx[ans.choice]!=='x')return;AttackL().upExhaust(u,'Extra Supplies',true);delete u.upx[ans.choice];ev.push({t:'upfx',unit:pd.data.uid,up:'Extra Supplies',txt:'se gasta: endereza '+ans.choice})},
 ntl:(D,S,X,pd,ans,ev)=>{if(ans.choice==='skip')return;const u=S.units[pd.data.uid];S.players[pd.p].pass--;
  if(ans.choice==='aimdodge'){u.tokens.aim++;u.tokens.dodge++}else{recoverFx(D,S,pd.data.uid,ev)}ev.push({t:'ntl',uid:pd.data.uid})},
 twOpt:(D,S,X,pd,ans,ev)=>{const o=(pd.data.O||[]).find(o=>o.act+o.x===ans.choice);if(!o)return;const u=S.units[pd.data.uid];if(!u||u.defeated)return;const cand=alive(S,u.owner).filter(id=>id!==pd.data.uid&&S.units[id].deployed&&gapUnits(D,u,S.units[id])<=12.001);if(cand.length)push(S,{k:'units',p:pd.p,eff:'twAct',cand,min:0,max:Math.min(o.x,cand.length),data:{uid:pd.data.uid,act:o.act}})},
 twAct:(D,S,X,pd,ans,ev)=>{for(const id of ans.uids||[]){const u=S.units[id];if(!u||u.defeated)continue;const c=pd.data.act;
   if(AttackL().upHas(D,u,'Din Djarin')&&u.twSr!==S.round){u.twSr=S.round;u.tokens.surge++;ev.push({t:'upfx',unit:id,up:'Din Djarin',txt:'ha sido elegida por This Is the Way: gana 1 Surge'})}
   if(c==='aim')aimFx(D,S,id,ev);else if(c==='dodge')dodgeFx(D,S,id,ev);else if(c==='standby')standbyFx(D,S,id,ev);else if(c==='recover')recoverFx(D,S,id,ev);else if(c==='move')push(S,{k:'place',p:pd.p,eff:'cmdMove',uid:id,r:0,optional:true,c:{},data:{speed:D.units[u.def].speed,card:'This Is the Way'}});
   ev.push({t:'upfx',unit:id,up:'This Is the Way',txt:'realiza como acción gratuita: '+c})}},
 guidAct:(D,S,X,pd,ans,ev)=>{const id=pd.data.uid,u=S.units[id];if(!u||u.defeated)return;const c=ans.choice;if(c==='aim')aimFx(D,S,id,ev);else if(c==='dodge')dodgeFx(D,S,id,ev);else if(c==='standby')standbyFx(D,S,id,ev);else if(c==='recover')recoverFx(D,S,id,ev);else if(c==='move')push(S,{k:'place',p:pd.p,eff:'cmdMove',uid:id,r:0,optional:true,c:{},data:{speed:D.units[u.def].speed,card:'Guidance'}});ev.push({t:'upfx',unit:id,up:'Guidance',txt:'hace una acción gratuita: '+c})},
 aiOverride:(D,S,X,pd,ans,ev)=>{if(ans.choice==='skip')return;const T=S.units[ans.choice];if(!T||T.defeated)return;addSupp(D,S,ans.choice,1,ev);if(S.cur&&S.cur.uid===pd.data.uid)S.cur.aiList=null;ev.push({t:'kwtok',unit:ans.choice,kw:'Override',n:1,tok:'Supresión'});ev.push({t:'upfx',unit:pd.data.uid,up:'Override',txt:'ignora su keyword AI en esta activación'})},
 inconsp:(D,S,X,pd,ans,ev)=>{const V=S.units[pd.data.uid];if(!V||V.defeated)return;const n=Math.max(0,Math.min(pd.data.rem,+String(ans.choice||'').slice(2)));const back=pd.data.rem-n;if(back>0){V.tokens.suppression=(V.tokens.suppression||0)+back;ev.push({t:'upfx',unit:pd.data.uid,up:'Inconspicuous',txt:'no quita '+back+' ficha(s) de Supresión en el Rally'})}},
 demoralize:(D,S,X,pd,ans,ev)=>{if(ans.choice==='skip')return;const T=S.units[ans.choice];if(!T||T.defeated)return;addSupp(D,S,ans.choice,1,ev);ev.push({t:'kwtok',unit:ans.choice,kw:'Demoralize',n:1,tok:'Supresión'});
  const left=pd.data.left-1;const foes=X.withinFoes(D,S,pd.data.uid,12);if(left>0&&foes.length)push(S,{k:'choice',p:pd.p,eff:'demoralize',opts:foes.concat(['skip']),data:{uid:pd.data.uid,left}})},
 compel:(D,S,X,pd,ans,ev)=>{if(ans.choice!=='use')return;const u=S.units[pd.data.uid];addSupp(D,S,pd.data.uid,1,ev);ev.push({t:'kwtok',unit:pd.data.uid,kw:'Compel',n:1,tok:'Supresión'});
  push(S,{k:'place',p:pd.p,eff:'cmdMove',uid:pd.data.uid,r:0,optional:true,c:{},data:{speed:D.units[u.def].speed,card:'Compel'}})},
 ruthless:(D,S,X,pd,ans,ev)=>{if(ans.choice!=='use')return;const u=S.units[pd.data.uid];if(!u||u.defeated)return;wound(D,S,pd.data.uid,1,ev,null);ev.push({t:'kwtok',unit:pd.data.uid,kw:'Ruthless',n:1,tok:'Herida'});if(!u.defeated&&S.cur&&S.cur.uid===pd.data.uid)S.cur.freeGrant=(S.cur.freeGrant||0)+1},
 dauntless:(D,S,X,pd,ans,ev)=>{if(ans.choice!=='use')return;const u=S.units[pd.data.uid];addSupp(D,S,pd.data.uid,1,ev);ev.push({t:'kwtok',unit:pd.data.uid,kw:'Dauntless',n:1,tok:'Supresión'});
  push(S,{k:'place',p:pd.p,eff:'cmdMove',uid:pd.data.uid,r:0,optional:true,c:{},data:{speed:D.units[u.def].speed,card:'Dauntless'}})},
 kryzeKeep:(D,S,X,pd,ans,ev)=>{if(ans.choice==='skip')return;const [id,t]=ans.choice.split(':'),u=S.units[id];if(!u)return;u.keepTok=u.keepTok||{};if((u.keepTok[t]||0)>=(u.tokens[t]||0))return;u.keepTok[t]=(u.keepTok[t]||0)+1;ev.push({t:'cmdfx',card:'Clan Kryze',unit:id,txt:'conserva 1 ficha de '+t})},
 saxonAct:(D,S,X,pd,ans,ev)=>{const u=S.units[pd.data.uid];if(!u||u.defeated||ans.choice==='skip')return;if(ans.choice==='recover'){recoverFx(D,S,pd.data.uid,ev);ev.push({t:'cmdfx',card:'Clan Saxon',unit:pd.data.uid,txt:'hace una acción de Recover'})}else push(S,{k:'place',p:u.owner,eff:'cmdMove',uid:pd.data.uid,r:0,optional:true,c:{},data:{speed:1,card:'Clan Saxon'}})},
 valorTok:(D,S,X,pd,ans)=>{const u=S.units[pd.data.uid];if(u)u.tokens[ans.choice]=(u.tokens[ans.choice]||0)+1},
 creedDaunt:(D,S,X,pd,ans,ev)=>{for(const id of ans.uids||[]){const u=S.units[id];if(!u)continue;(u.kwAdd=u.kwAdd||[]).push('Dauntless');ev.push({t:'cmdfx',card:'Veterans',unit:id,txt:'gana Dauntless'})}},
 tempestSet:(D,S,X,pd,ans,ev)=>{for(const id of ans.uids||[]){if(!S.units[id])continue;const u=S.units[id];u.setAside=true;u.adv=1;u.deployed=false;u.minis.forEach(m=>{m.x=null;m.y=null});ev.push({t:'cmdfx',card:pd.data.txt&&/Rapid/.test(pd.data.txt)?'Rapid Deployment':'Tempest Force',unit:id,txt:'se aparta con una ficha Advantage (se desplegará la primera vez que se active)'})}},
 expAdv:(D,S,X,pd,ans,ev)=>{const id=(ans.uids||[])[0];if(!id||!S.units[id])return;S.units[id].adv=3;ev.push({t:'cmdfx',card:'Experimental Droids',unit:id,txt:'recibe 3 fichas Advantage'})},
 rifAdv:(D,S,X,pd,ans,ev)=>{for(const id of ans.uids||[]){if(!S.units[id])continue;S.units[id].adv=1;ev.push({t:'cmdfx',card:'Rapid Interdiction Force',unit:id,txt:'gana 1 ficha Advantage'})}},
 advFx:(D,S,X,pd,ans,ev)=>{const d=pd.data,u=S.units[d.uid],src=S.units[d.src];if(!u||!src||!(src.adv>0))return;src.adv--;const c=ans.choice;
  if(c==='spd'||c==='spd+')u.advSpd=1;else if(c==='spd-')u.advSpd=-1;else if(c==='aim')u.tokens.aim++;else if(c==='dodge')u.tokens.dodge++;else if(c==='dice')u.advDice=1;else if(c==='supp')u.tokens.suppression=Math.max(0,(u.tokens.suppression||0)-2);
  ev.push({t:'cmdfx',card:d.bf,unit:d.uid,txt:'gasta 1 Advantage: '+ADVL[c]})},
 capTgt:(D,S,X,pd,ans,ev)=>{const id=(ans.uids||[])[0],V=S.units[id];if(!V||V.defeated)return;const d=pd.data;const unc_=AttackL().hasK(D,V,/^Unconcerned$/);const canHeal=!(unc_&&d.kind==='Repair')&&(AttackL().woundsOn(V)>0||(d.kind==='Repair'?(V.tokens.ion>0||V.tokens.vdmg>0):V.tokens.poison>0)),canRes=!unc_&&V.minis.some(m=>m.dead&&!m.old);
  const opts=[];if(canHeal)opts.push('heal');if(canRes)opts.push('restore');if(opts.length>1)push(S,{k:'choice',p:pd.p,eff:'capDo',opts,data:Object.assign({uid:id,optl:{heal:'Quitar fichas (Heridas'+(d.kind==='Repair'?', Ion, Daño':', Veneno')+')',restore:'Restaurar miniaturas derrotadas esta ronda'}},d)});else if(opts.length)effects.capDo(D,S,X,{p:pd.p,data:Object.assign({uid:id},d)},{choice:opts[0]},ev)},
 capDo:(D,S,X,pd,ans,ev)=>{const d=pd.data,V=S.units[d.uid];if(!V||V.defeated)return;const w=D.units[V.def].w||1;
  if(d.medic&&!d.pkDone){let n=0;const fs=[];for(let i=0;i<2;i++){const r=Math.floor(X.rnd()*6);fs.push(r<1?'block':r<2?'surge':'blank');if(r<2)n++}addSupp(D,S,d.uid,n,ev);ev.push({t:'upfx',unit:d.uid,up:d.name,txt:'dados '+fs.join(', ')+': gana '+n+' Supresión'})}
  if(ans.choice==='heal'&&d.kind!=='Repair'&&ans.pk===undefined&&!d.pkDone){const wc=AttackL().woundsOn(V),pz=V.tokens.poison||0,nx=d.x,np=d.noPoison?0:pz;if(np>0&&wc>0){const kmin=Math.max(0,Math.min(nx,np+wc)-wc),kmax=Math.min(nx,np);if(kmax>kmin){const o=[],ol={};for(let k=kmax;k>=kmin;k--){o.push(String(k));ol[k]=k+' ficha(s) de Veneno y '+(Math.min(nx,wc+k)-k)+' Herida(s)'}push(S,{k:'choice',p:pd.p,eff:'capPk',opts:o,data:Object.assign({},d,{optl:ol,pkDone:true,txt:(d.name||d.kind)+': ¿cuántas fichas de Veneno quitas (el resto, Heridas)?'})});return}}}
  /* Repair X (FAQ): «Remove a total of up to X Wound, Ion, and/or Vehicle Damage tokens»: el JUGADOR elige cuántas de cada tipo (el motor no decide por él) */
  if(ans.choice==='heal'&&d.kind==='Repair'&&ans.rp===undefined){const wc=AttackL().woundsOn(V),ic=V.tokens.ion||0,vc=V.tokens.vdmg||0,nx=Math.min(d.x,wc+ic+vc),Lr=[],ol={};
   for(let a_=Math.min(nx,wc);a_>=0;a_--)for(let b_=Math.min(nx-a_,ic);b_>=0;b_--){const c_=nx-a_-b_;if(c_>=0&&c_<=vc){const k=a_+'-'+b_+'-'+c_;Lr.push(k);ol[k]=a_+' Herida(s), '+b_+' Ion, '+c_+' Daño de Vehículo'}}
   if(Lr.length>1){push(S,{k:'choice',p:pd.p,eff:'capRp',opts:Lr,data:Object.assign({},d,{optl:ol,txt:(d.name||'Repair')+': elige qué fichas quitas (en total hasta '+d.x+')'})});return}if(Lr.length===1)ans=Object.assign({},ans,{rp:Lr[0]})}
  if(ans.choice==='heal'&&d.kind==='Repair'&&ans.rp!==undefined){const [ra,rb,rc]=String(ans.rp).split('-').map(Number);let rm=0;for(const m of V.minis){if(m.dead)continue;while(ra-rm>0&&m.wounds>0){m.wounds--;rm++}}let w0=rm;while(rm-w0<rb&&V.tokens.ion>0){V.tokens.ion--;rm++}let i0=rm;while(rm-i0<rc&&V.tokens.vdmg>0){V.tokens.vdmg--;rm++}ev.push({t:'upfx',unit:d.uid,up:d.name,txt:'quita '+rm+' ficha(s)'});return}
  if(ans.choice==='heal'){let n=d.x,rm=0; /* Repair X y Treat X: quitan en total hasta X fichas (glosario p.66-67) */const pk=ans.pk!==undefined?ans.pk:null;if(pk!==null&&!d.noPoison){const q=Math.min(pk,V.tokens.poison||0,n);V.tokens.poison-=q;n-=q;rm+=q}for(const m of V.minis){if(m.dead)continue;while(n>0&&m.wounds>0){m.wounds--;n--;rm++}}
   if(d.kind==='Repair'){while(n>0&&V.tokens.ion>0){V.tokens.ion--;n--;rm++}while(n>0&&V.tokens.vdmg>0){V.tokens.vdmg--;n--;rm++}}else if(!d.noPoison)while(n>0&&V.tokens.poison>0){V.tokens.poison--;n--;rm++}
   ev.push({t:'upfx',unit:d.uid,up:d.name,txt:'quita '+rm+' ficha(s)'})}
  else{restNext(D,S,pd.p,d.uid,d.x,d.name,0,ev,d.nw)}},
 restPick:(D,S,X,pd,ans,ev)=>{const d=pd.data;restPlaceAsk(D,S,pd.p,d.uid,+ans.choice,d.left,d.name,d.rs,ev,d.nw)},
 restPlace:(D,S,X,pd,ans,ev)=>{const d=pd.data,V=S.units[pd.uid];if(!V||V.defeated)return;const m=V.minis[d.mi];let rs=d.rs;if(!ans.skip&&m&&m.dead){const li=V.minis.findIndex(q=>!q.dead),L=V.minis[li];m.dead=false;m.x=ans.x;m.y=ans.y;m.ang=L.ang||0;m.wounds=d.nw?0:Math.max(0,(m.wt||(D.units[V.def].w||1))-1);rs++}restNext(D,S,pd.p,pd.uid,d.left-1,d.name,rs,ev,d.nw)},
 upAct:(D,S,X,pd,ans,ev)=>{const nm=pd.data.name,ef=pd.data.ef;for(const id of ans.uids||[]){const V=S.units[id];if(!V||V.defeated)continue;
   if(ef==='overclock'){push(S,{k:'place',p:V.owner,eff:'ocMove',uid:id,r:0,optional:true,c:{},data:{speed:2,name:nm,from:pd.data.uid}});ev.push({t:'upfx',unit:id,up:nm,txt:'hará un Move de Velocidad 2 y ganará 1 Inmovilización'})}
   else if(ef==='immob2'){V.tokens.immobilize=(V.tokens.immobilize||0)+2;ev.push({t:'upfx',unit:id,up:nm,txt:'gana 2 Inmovilización'})}
   else if(ef==='limiter'){const opts=[],optl={};if((V.tokens.suppression||0)>0){opts.push('supp');optl.supp='Quitar hasta 3 Supresión'}if((V.tokens.immobilize||0)>0){opts.push('immob');optl.immob='Quitar 1 Inmovilización'}opts.push('aim','dodge');optl.aim='Ganar 1 Aim';optl.dodge='Ganar 1 Dodge';
    const ex=V.upx?Object.keys(V.upx).filter(k=>V.upx[k]==='x'):[];if(ex.length){opts.push('ready');optl.ready='Enderezar 1 carta de mejora agotada'}push(S,{k:'choice',p:V.owner,eff:'limOpt',opts,data:{uid:id,name:nm,optl}})}
   else    if(ef==='wound1'){ev.push({t:'upfx',unit:id,up:nm,txt:'sufre 1 Herida'});wound(D,S,id,1,ev,pd.data.uid)}
   else if(ef==='distract'){(S.distract=S.distract||[]).push({src:pd.data.uid,tgt:id});const U_=S.units[pd.data.uid];if(U_)U_.incLost=true;ev.push({t:'upfx',unit:id,up:nm,txt:'hasta el final de la Ronda debe atacar a '+D.units[U_.def].name+' si puede'})}
   else if(ef==='ploy'){V.tokens.ploy=(V.tokens.ploy||0)+1;ev.push({t:'upfx',unit:id,up:nm,txt:'gana 1 ficha Ploy'})}
   else if(ef==='supp2'){addSupp(D,S,id,2,ev);ev.push({t:'upfx',unit:id,up:nm,txt:'gana 2 Supresión'})}
   else if(ef==='immob2supp2'){V.tokens.immobilize=(V.tokens.immobilize||0)+2;addSupp(D,S,id,2,ev);ev.push({t:'upfx',unit:id,up:nm,txt:'gana 2 Inmovilización y 2 Supresión'})}
   else if(ef==='supp2order'){addSupp(D,S,id,2,ev);if(V.order&&V.order.faceup){S.players[V.owner].pool.push(V.order.rank);V.order=null}ev.push({t:'upfx',unit:id,up:nm,txt:'gana 2 Supresión'+(V.order?'':' y su ficha de Orden vuelve a la reserva')})}
   else if(ef==='surge1'){V.tokens.surge=(V.tokens.surge||0)+1;ev.push({t:'upfx',unit:id,up:nm,txt:'gana 1 Surge'})}
   else if(ef==='toks'){const d=pd.data;const parts=[];for(const k in d.tok||{}){V.tokens[k]=(V.tokens[k]||0)+d.tok[k];parts.push(d.tok[k]+' '+k)}if(d.supp){addSupp(D,S,id,d.supp,ev);parts.push(d.supp+' Supresión')}if(parts.length)ev.push({t:'upfx',unit:id,up:nm,txt:'gana '+parts.join(' y ')});
    if(d.may){const o=d.may.filter(x=>x!=='unsupp'||V.tokens.suppression>0);if(o.length>1||(o.length===1&&o[0]!=='skip'))push(S,{k:'choice',p:pd.p,eff:'upActOpt',opts:o.includes('skip')||o.length>1?o:o.concat(['skip']),data:{uid:id,name:nm,optl:{supp:'Ganar 1 Supresión',unsupp:'Quitar 1 Supresión',dodge:'Ganar 1 Dodge',skip:'Nada más'}}})}}
   else if(ef==='die'){const d=pd.data;const r=Math.floor(X.rnd()*8);const face=d.die==='red'?(r<5?'hit':r===5?'crit':r===6?'surge':'blank'):(r<3?'hit':r===3?'crit':r===4?'surge':'blank');const hit=d.on.includes(face);ev.push({t:'upfx',unit:id,up:nm,txt:'dado '+d.die+': '+face+(hit?' → '+d.wound+' Herida'+(d.supp?' y '+d.supp+' Supresión':''):' → sin efecto')});if(hit){if(d.supp)addSupp(D,S,id,d.supp,ev);wound(D,S,id,d.wound,ev,pd.data.uid)}}
   else if(ef==='medic'){const canHeal=AttackL().woundsOn(V)>0||(nm!=='Herbal Medicine'&&V.tokens.poison>0),canRes=!AttackL().hasK(D,V,/^Unconcerned$/)&&V.minis.some(m=>m.dead&&!m.old);const dd={uid:id,kind:'Treat',x:1,name:nm,medic:true,noPoison:nm==='Herbal Medicine'};if(canHeal&&canRes)push(S,{k:'choice',p:pd.p,eff:'capDo',opts:['heal','restore'],data:Object.assign({optl:{heal:'Quitar 1 Herida o Veneno',restore:'Restaurar 1 miniatura'}},dd)});else effects.capDo(D,S,X,{p:pd.p,data:dd},{choice:canRes&&!canHeal?'restore':'heal'},ev)}
   else if(ef==='curio'){const cands=(V.upgrades||[]).filter(i=>/^(Heavy Weapon|Personnel)$/.test(D.upgrades[i].type)&&!(D.upgrades[i].bul===1)&&!(V.upx&&V.upx[D.upgrades[i].name]==='D'));if(!cands.length)return;const optl={};cands.forEach(i=>{optl[D.upgrades[i].name]=D.upgrades[i].name});push(S,{k:'choice',p:pd.p,eff:'curioDiscard',opts:cands.map(i=>D.upgrades[i].name),data:{tgt:id,uid:pd.data.uid,optl,txt:'Insatiable Curiosity: elige 1 mejora Heavy Weapon/Personnel de la unidad enemiga para descartarla (esta unidad sufrirá 1 Herida)'}})}
   else if(ef==='kiadi'){const me=S.units[pd.data.uid];const hm=me.tokens.suppression>0,ht=V.tokens.suppression>0;if(hm||ht){const o=[],ol={};if(hm&&ht){o.push('both');ol.both='Ambas unidades quitan 1 Supresión (+2 Surge)'}if(hm){o.push('me');ol.me='Sólo esta unidad quita 1 (+1 Surge)'}if(ht){o.push('tgt');ol.tgt='Sólo la unidad elegida quita 1 (+1 Surge)'}o.push('none');ol.none='Ninguna';push(S,{k:'choice',p:me.owner,eff:'kiN',opts:o,data:{uid:pd.data.uid,tgt:id,name:nm,optl:ol,txt:nm+': cada unidad puede quitar hasta 1 Supresión; esta unidad gana 1 Surge por cada ficha quitada'}})}}
   else if(ef==='drain'){const me=S.units[pd.data.uid];let h=0;const faces=[];for(let i=0;i<3;i++){const r=Math.floor(X.rnd()*8);faces.push(r<3?'hit':r===3?'crit':r===4?'surge':'blank');if(r<3)h++}addSupp(D,S,id,h,ev);
    const pan=Mission.panicked(D,V,S);const sup=CCx().sState(D,S,id).sup;
    if(pan){V.tokens.poison=(V.tokens.poison||0)+1;const wm=me.minis.find(m=>!m.dead&&m.wounds>0);if(wm)wm.wounds--}else if(sup)V.tokens.immobilize=(V.tokens.immobilize||0)+1;ev.push({t:'upfx',unit:id,up:nm,txt:'dados '+faces.join(', ')+': gana '+h+' Supresión'+(pan?' y 1 Veneno':sup?' y 1 Inmovilización':'')})}
   else if(ef==='push'){push(S,{k:'place',p:pd.p,eff:'cmdMove',uid:id,r:0,optional:true,c:{},data:{speed:1,card:nm}})}}},
 upActOpt:(D,S,X,pd,ans,ev)=>{const u=S.units[pd.data.uid],c=ans.choice;if(!u||u.defeated||c==='skip')return;
  if(/^w\d$/.test(c)){ev.push({t:'upfx',unit:pd.data.uid,up:pd.data.name,txt:'sufre '+c.slice(1)+' Herida(s)'});wound(D,S,pd.data.uid,+c.slice(1),ev,null);return}
  if(c==='surge'&&pd.data.name==='Into The Fray'){u.tokens.surge=(u.tokens.surge||0)+1;ev.push({t:'upfx',unit:pd.data.uid,up:pd.data.name,txt:'gana 1 Surge'});return}
  if(c==='supp'){addSupp(D,S,pd.data.uid,1,ev);return}if(c==='unsupp'){u.tokens.suppression=Math.max(0,u.tokens.suppression-1);ev.push({t:'upfx',unit:pd.data.uid,up:pd.data.name,txt:'quita 1 Supresión'});return}if(/^pv/.test(c)){const ang=pd.data.a0+(+c.slice(2))*Math.PI/180;u.minis.forEach(m=>{if(!m.dead)m.ang=ang});ev.push({t:'upfx',unit:pd.data.uid,up:pd.data.name,txt:'pivota'});return}
  u.tokens[c]=(u.tokens[c]||0)+1;ev.push({t:'upfx',unit:pd.data.uid,up:pd.data.name,txt:'gana 1 '+c})},
 acnUse:(D,S,X,pd,ans,ev)=>{if(ans.choice!=='use')return;const u=S.units[pd.data.uid];if(!u||u.defeated||!AttackL().upReady(D,u,'Adaptive Combat Network'))return;AttackL().upExhaust(u,'Adaptive Combat Network');u.tokens.aim=(u.tokens.aim||0)+1;ev.push({t:'upfx',unit:pd.data.uid,up:'Adaptive Combat Network',txt:'se agota: gana 1 Aim'})},
 curioDiscard:(D,S,X,pd,ans,ev)=>{const V=S.units[pd.data.tgt],me=S.units[pd.data.uid];if(!V||!ans.choice)return;(V.upx=V.upx||{})[ans.choice]='D';ev.push({t:'upfx',unit:pd.data.tgt,up:'Insatiable Curiosity',txt:'descarta «'+ans.choice+'»'});if(me&&!me.defeated)wound(D,S,pd.data.uid,1,ev,null)},
 lpCalc:(D,S,X,pd,ans,ev)=>{const u=S.units[pd.data.uid];if(!u||u.defeated)return;if(ans.choice==='std'){u.tokens.aim=(u.tokens.aim||0)+1;u.tokens.dodge=(u.tokens.dodge||0)+1;return}if(!/^(aim|dodge)$/.test(ans.choice))return;u.siCard=u.siCard||{};for(const k of ['surge',ans.choice])u.siCard[k]=(u.siCard[k]||0)+1;ev.push({t:'upfx',unit:pd.data.uid,up:'Logistical Prowess',txt:'la carta gana 1 Surge y 1 '+ans.choice+' (en la carta hasta pasarlas a la unidad)'})},
 siTok:(D,S,X,pd,ans,ev)=>{const u=S.units[pd.data.uid];if(!u||u.defeated||!/^(aim|dodge)$/.test(ans.choice))return;u.siCard=u.siCard||{};u.siCard[ans.choice]=(u.siCard[ans.choice]||0)+1;ev.push({t:'upfx',unit:pd.data.uid,up:'Secret Ingredients',txt:'pone 1 ficha de '+ans.choice+' en la carta (no es de la unidad hasta el inicio de su Activación)'})}, /* Secret Ingredients no tiene Cache: las fichas de la carta no se pueden gastar hasta pasarlas a la unidad */
 siMove:(D,S,X,pd,ans,ev)=>{const u=S.units[pd.data.uid],t=pd.data.t;if(!u||u.defeated||!u.siCard)return;const n=Math.min(u.siCard[t]||0,Math.max(0,parseInt(ans.choice,10)||0));if(n<=0)return;u.siCard[t]-=n;u.tokens[t]=(u.tokens[t]||0)+n;ev.push({t:'upfx',unit:pd.data.uid,up:'Secret Ingredients',txt:'quita '+n+' ficha(s) de '+t+' de la carta y la unidad gana '+n})},
 otvUse:(D,S,X,pd,ans,ev)=>{if(ans.choice!=='use')return;const u=S.units[pd.data.uid];if(!u||u.defeated)return;AttackL().upExhaust(u,'Onward to Victory',false);ev.push({t:'upfx',unit:pd.data.uid,up:'Onward to Victory',txt:'se agota: cada vez que una unidad enemiga sea derrotada, una unidad aliada Ewok Trooper puede moverse a Velocidad 1'})},
 otvPick:(D,S,X,pd,ans,ev)=>{const id=(ans.uids||[])[0];if(!id||!S.units[id]||S.units[id].defeated)return;ev.push({t:'upfx',unit:id,up:'Onward to Victory',txt:'hace un Move de Velocidad 1'});push(S,{k:'place',p:S.units[id].owner,eff:'irrMove',uid:id,r:0,optional:true,c:{},data:{speed:1,name:'Onward to Victory'}})},
 upStart:(D,S,X,pd,ans,ev)=>{if(ans.choice==='skip')return;const u=S.units[pd.data.uid];if(!u||u.defeated)return;if(pd.data.kind==='strict'){if(S.cur&&S.cur.uid===pd.data.uid)S.cur.strict=true;return}if(pd.data.kind==='shield'){const A_=AttackL();A_.shActive(D,u);if(u.sh<A_.shMax(D,u)){u.sh++;ev.push({t:'upfx',unit:pd.data.uid,up:pd.data.up,txt:'voltea 1 ficha de Escudo'})}return}if(pd.data.kind==='halve'){if(S.cur&&S.cur.uid===pd.data.uid){(S.cur.halve=S.cur.halve||[]).push(pd.data.up);(u.kwAdd=u.kwAdd||[]).push('Gunslinger');(u.kwAct=u.kwAct||[]).push('Gunslinger');ev.push({t:'upfx',unit:pd.data.uid,up:pd.data.up,txt:'dados y valores de keyword del arma a la mitad y gana Gunslinger esta activación'})}return}if(!pd.data._paid){AttackL().upExhaust(u,pd.data.up,!!pd.data.expend);if(isForceUp(D,pd.data.up)&&annulGate(D,S,pd.data.uid,pd.data.up,{k:'eff',eff:'upStart',pd,ans},ev))return}const say=t=>ev.push({t:'upfx',unit:pd.data.uid,up:pd.data.up,txt:(pd.data.expend?'se gasta: ':'se agota: ')+t});
  if(pd.data.kind==='tactstrike'){const sp=speedOf0(D,u),d=sp-1;u.speedAdd=(u.speedAdd||0)-d;u.speedAct=(u.speedAct||0)-d;['Steady','Tactical 1'].forEach(k=>{(u.kwAdd=u.kwAdd||[]).push(k);(u.kwAct=u.kwAct||[]).push(k)});say('reduce su Velocidad máxima a 1 y gana Steady y Tactical 1 esta activación');return}
  if(pd.data.kind==='loseAI'){(u.kwLost=u.kwLost||[]).push('AI: Attack');(u.kwLostAct=u.kwLostAct||[]).push('AI: Attack');say('pierde AI: Attack hasta el final de su activación');return}
  if(pd.data.kind==='kwAct'){(u.kwAdd=u.kwAdd||[]).push(pd.data.kw);(u.kwAct=u.kwAct||[]).push(pd.data.kw);say('gana '+pd.data.kw+' esta activación')}
  if(pd.data.kind==='kwRound'){(u.kwAdd=u.kwAdd||[]).push(pd.data.kw);(u.kwRound=u.kwRound||[]).push(pd.data.kw);say('gana '+pd.data.kw+' esta ronda')}
  if(pd.data.kind==='move'){say('hace un Movimiento');push(S,{k:'place',p:pd.p,eff:'cmdMove',uid:pd.data.uid,r:0,optional:true,c:{},data:{speed:D.units[u.def].speed,card:pd.data.up}})}
  if(pd.data.kind==='attackrun'){const d=ans.choice==='plus'?1:-1;u.speedAdd=(u.speedAdd||0)+d;u.speedAct=(u.speedAct||0)+d;ev.push({t:'upfx',unit:pd.data.uid,up:'Attack Run',txt:'Velocidad '+(d>0?'+1':'-1')+' hasta el final de la Activación'});return}
  if(pd.data.kind==='wheel'){u.wheel=true;u.speedWheel=true;u.speedAct=(u.speedAct||0);const sp=D.units[u.def].speed+(u.speedAdd||0);u.speedAdd=(u.speedAdd||0)+(3-sp);u.speedAct=(u.speedAct||0)+(3-sp);ev.push({t:'upfx',unit:pd.data.uid,up:'Wheel Mode',txt:'Velocidad 3 hasta el final de la Activación; sin Unconcerned, con AI: Move y Cover 2 hasta el final de la Ronda'});return}
  if(pd.data.kind==='burst'){u.speedRound=3;u.burst=true;say('velocidad máxima 3 esta ronda')}
  if(pd.data.kind==='transponder'){if(ans.choice==='unsupp')u.tokens.suppression=Math.max(0,u.tokens.suppression-1);else u.tokens[ans.choice]=(u.tokens[ans.choice]||0)+1;say(ans.choice==='unsupp'?'quita 1 Supresión':'gana 1 '+ans.choice)}
  if(pd.data.kind==='captain'){if(S.cur&&S.cur.uid===pd.data.uid)S.cur.noSupp=true;ev.push({t:'upfx',unit:pd.data.uid,up:pd.data.up,txt:'se agota: no quita Supresión ni está Suprimida en esta activación'})}
  if(pd.data.kind==='bokatan'){const n_=u.tokens.suppression||0;if(n_>1){push(S,{k:'choice',p:u.owner,eff:'bokatanN',opts:Array.from({length:n_+1},(_,i)=>String(i)),data:{uid:pd.data.uid,up:pd.data.up,txt:'Bo-Katan Kryze: ¿cuántas fichas de Supresión quita? (cualquier número)'}})}else u.tokens.suppression=0;(u.kwAdd=u.kwAdd||[]).push('Charge');(u.kwAct=u.kwAct||[]).push('Charge');ev.push({t:'upfx',unit:pd.data.uid,up:pd.data.up,txt:'se agota: quita la Supresión y gana Charge'})}},
 upGive:(D,S,X,pd,ans,ev)=>{if(ans.choice==='skip')return;const V=S.units[ans.choice];if(!V||V.defeated)return;if(pd.data.tok==='unsupp2'){const n=Math.min(2,V.tokens.suppression);V.tokens.suppression-=n;ev.push({t:'upfx',unit:ans.choice,up:pd.data.up,txt:'quita '+n+' Supresión'});return}if(pd.data.tok==='unsupp'){V.tokens.suppression=Math.max(0,V.tokens.suppression-1);ev.push({t:'upfx',unit:ans.choice,up:pd.data.up,txt:'quita 1 Supresión'});return}V.tokens[pd.data.tok]=(V.tokens[pd.data.tok]||0)+1;ev.push({t:'upfx',unit:ans.choice,up:pd.data.up,txt:'gana 1 '+pd.data.tok})},
 recoverUp:(D,S,X,pd,ans,ev)=>{const u=S.units[pd.data.uid];if(!u||ans.choice!=='ready'||!u.upx||u.upx[pd.data.up]!=='x')return;delete u.upx[pd.data.up];ev.push({t:'upfx',unit:pd.data.uid,up:pd.data.up,txt:'se prepara (Recover)'})},
 recoverN:(D,S,X,pd,ans,ev)=>{const u=S.units[pd.data.uid];const n=Math.min(u.tokens.suppression,+String(ans.choice).slice(3)||0);u.tokens.suppression-=n;ev.push({t:'recoverN',unit:pd.data.uid,n})},
 motf:(D,S,X,pd,ans,ev)=>{if(ans.choice==='skip')return;const U=S.units[pd.data.uid];if(!U||!U.upx||U.upx[ans.choice]!=='x')return;delete U.upx[ans.choice];ev.push({t:'upfx',unit:pd.data.uid,up:ans.choice,txt:'Master of the Force: se endereza'});
  const left=pd.data.left-1;const el=pd.data.el.filter(n=>U.upx[n]==='x');if(left>0&&el.length)push(S,{k:'choice',p:pd.p,eff:'motf',opts:el.concat(['skip']),data:{uid:pd.data.uid,left,el,txt:'Master of the Force: puedes enderezar otra mejora Force agotada ('+left+' restante/s).'}})},
 latent:(D,S,X,pd,ans,ev)=>{if(ans.choice!=='use')return;const uid=pd.data.uid,u=S.units[uid];if(!u||u.defeated)return;{const CC_=CCx();if(CC_&&CC_.noSupp&&CC_.noSupp(D,S,uid))return}u.tokens.suppression++;u.tokens.standby=0;const r=Math.floor(X.rnd()*6),f=r<3?'block':r<4?'surge':'blank';
  ev.push({t:'upfx',unit:uid,up:'Latent Power',txt:'gana 1 Supresión y tira 1 dado rojo: '+(f==='surge'?'Surge':f==='block'?'Block':'Blank')});
  const ok=x=>x!==uid&&!S.units[x].defeated&&S.units[x].deployed&&gapUnits(D,u,S.units[x])<=6.001;
  if(f==='surge'){const cand=Object.keys(S.units).filter(x=>S.units[x].owner!==u.owner&&ok(x));if(cand.length)push(S,{k:'units',p:u.owner,eff:'latentSurge',cand,min:1,max:1,data:{src:uid,txt:'Latent Power: elige una unidad enemiga a Alcance 1; gana 2 Supresión y 2 Immobilize'}})}
  else if(f==='blank'){const cand=Object.keys(S.units).filter(x=>S.units[x].owner===u.owner&&ok(x)&&/Trooper$/.test((D.units[S.units[x].def].type||'').trim())&&!/Droid/.test(D.units[S.units[x].def].type)&&(AttackL().woundsOn(S.units[x])>0||S.units[x].tokens.poison>0));if(cand.length)push(S,{k:'units',p:u.owner,eff:'latentBlank',cand,min:1,max:1,data:{src:uid,txt:'Latent Power: elige una unidad Trooper aliada (no Droid) a Alcance 1; quita 1 Herida o 1 Veneno'}})}},
 latentSurge:(D,S,X,pd,ans,ev)=>{for(const id of ans.uids||[]){const V=S.units[id];if(!V)continue;addSupp(D,S,id,2,ev);V.tokens.immobilize=(V.tokens.immobilize||0)+2;ev.push({t:'upfx',unit:id,up:'Latent Power',txt:'gana 2 Supresión y 2 Immobilize'})}},
 latentRm:(D,S,X,pd,ans,ev)=>{const V=S.units[pd.data.uid];if(!V)return;if(ans.choice==='poison'&&V.tokens.poison>0){V.tokens.poison--;ev.push({t:'upfx',unit:pd.data.uid,up:'Latent Power',txt:'quita 1 Veneno'})}else{const m=V.minis.find(x=>!x.dead&&(x.wounds||0)>0);if(m){m.wounds--;ev.push({t:'upfx',unit:pd.data.uid,up:'Latent Power',txt:'quita 1 Herida'})}}},
 latentBlank:(D,S,X,pd,ans,ev)=>{for(const id of ans.uids||[]){const V=S.units[id];if(!V)continue;const w=AttackL().woundsOn(V)>0,po=V.tokens.poison>0;
   if(po&&w){push(S,{k:'choice',p:pd.p,eff:'latentRm',opts:['wound','poison'],data:{uid:id,txt:'Latent Power: ¿quitar 1 Herida o 1 Veneno?'}});continue}
   if(po&&!w){V.tokens.poison--;ev.push({t:'upfx',unit:id,up:'Latent Power',txt:'quita 1 Veneno'})}
   else if(w){const m=V.minis.find(x=>!x.dead&&(x.wounds||0)>0);if(m){m.wounds--;ev.push({t:'upfx',unit:id,up:'Latent Power',txt:'quita 1 Herida'})}}else if(po){V.tokens.poison--;ev.push({t:'upfx',unit:id,up:'Latent Power',txt:'quita 1 Veneno'})}}},
 inspire:(D,S,X,pd,ans,ev)=>{if(ans.choice==='skip')return;const V=S.units[ans.choice];if(!V||!(V.tokens.suppression>0))return;V.tokens.suppression--;ev.push({t:'inspire',unit:pd.data.uid,target:ans.choice,n:1});
  const left=pd.data.left-1;const el=pd.data.el.filter(id=>!S.units[id].defeated&&S.units[id].tokens.suppression>0);if(left>0&&el.length)push(S,{k:'choice',p:pd.p,eff:'inspire',opts:el.concat(['skip']),data:{uid:pd.data.uid,left,el}})},
 fcTok:(D,S,X,pd,ans,ev)=>{const u=S.units[ans.choice];if(!u||u.defeated)return;u.cmdTok=1;ev.push({t:'upfx',unit:ans.choice,up:'Field Commander',txt:'gana el Commander token'})},
 favRoll:(D,S,X,pd,ans,ev)=>{let ch=pd.data.chooser;if(ans.choice==='reroll'){ch=X.rollRed(S)==='block'?S.blue:1-S.blue;ev.push({t:'tiebreak',winner:ch})}S.prioPend=ch;S.priority=ch;push(S,{k:'choice',p:ch,eff:'prioChoice',opts:['me','opp'],data:{chooser:ch,txt:'Prioridad: eliges qué jugador tiene prioridad esta Ronda (activa primero)',optl:{me:'Tengo prioridad yo',opp:'Tiene prioridad el rival'}}})},
 prioChoice:(D,S,X,pd,ans,ev)=>{const ch=pd.data.chooser;const f=ans.choice==='me'?ch:1-ch;S.priority=f;S.turn=f;S.prioPend=null;ev.push({t:'reveal',priority:f})},
 mechPick:(D,S,X,pd,ans,ev)=>{const v=(ans.uids||[])[0],src=pd.data.src;if(!v||!S.units[v]||S.units[v].defeated||!S.units[src]||S.units[src].defeated)return;for(const id of [src,v])push(S,{k:'choice',p:pd.p,eff:'upActOpt',opts:['aim','dodge'],data:{uid:id,name:'Mechanized Infantry',txt:'Mechanized Infantry: '+D.units[S.units[id].def].name+' gana 1 Aim o 1 Dodge',optl:{aim:'Ganar 1 Aim',dodge:'Ganar 1 Dodge'}}})},
 osa:(D,S,X,pd,ans,ev)=>{if(ans.choice==='skip')return;const u=S.units[ans.choice];if(!u||u.defeated||!u.deployed)return;ev.push({t:'upfx',unit:ans.choice,up:'One Step Ahead',txt:'puede hacer un Movimiento de Velocidad 1'});push(S,{k:'place',p:pd.p,eff:'cmdMove',uid:ans.choice,r:0,optional:true,c:{},data:{speed:1,card:'One Step Ahead'}})},
 scout:(D,S,X,pd,ans,ev)=>{if(ans.choice!=='use')return;const u=S.units[pd.data.uid];if(u.deployed)return;u.ignoreDiffOnce=true;push(S,{k:'place',p:pd.p,eff:'cmdMove',uid:pd.data.uid,r:0,optional:true,c:{},data:{speed:pd.data.x,card:'Scout '+pd.data.x}})},
 disciplined:(D,S,X,pd,ans,ev)=>{const n=+ans.choice,u=S.units[pd.data.uid];if(n>0){u.tokens.suppression=Math.max(0,u.tokens.suppression-n);ev.push({t:'kwtok',unit:pd.data.uid,kw:'Disciplined',n:-n,tok:'Supresión'})}},
 tmReady:(D,S,X,pd,ans,ev)=>{if(ans.choice==='skip')return;const u=S.units[pd.data.uid];if(u&&u.upx&&u.upx[ans.choice]==='x'){delete u.upx[ans.choice];ev.push({t:'upfx',unit:pd.data.uid,up:'Tyrannical Taskmaster',txt:'endereza '+ans.choice})}},
 xd:(D,S,X,pd,ans,ev)=>{if(ans.choice==='skip')return;const a=S.adv[pd.p],u=S.units[pd.data.uid];if(u.defeated||a.tok<=0)return;a.tok--;u.tokens.suppression=0;ev.push({t:'xd',uid:pd.data.uid});wound(D,S,pd.data.uid,1,ev,null)}};
function segGap(A,B,sh){// distancia del segmento AB a la base
 const P={t:'p',pts:[[A.x,A.y],[B.x,B.y],[B.x+0.01,B.y+0.01],[A.x+0.01,A.y+0.01]],x:A.x,y:A.y};return Geo.gap(P,sh)}
// ---------- respuesta automática (IA / pruebas): devuelve una respuesta válida ----------
function autoAnswer(D,S,X,pd){const r=X.rnd;
 if(pd.k==='units'){const n=pd.min+Math.floor(r()*(pd.max-pd.min+1));const c=pd.cand.slice(),out=[],m=Math.min(n,c.length);while(out.length<m)out.push(c.splice(Math.floor(r()*c.length),1)[0]);return {uids:out}}
 if(pd.k==='choice'&&(pd.eff==='charge'||pd.eff==='overrun'))return {choice:'attack'};
 if(pd.k==='choice'&&pd.eff==='chgDet'){let best=null,bs=0;for(const o of pd.opts){const m=/^det:(.+)$/.exec(o);const T=m&&(S.objs||[]).find(q=>q.id===m[1]);if(!T)continue;let sc=0;for(const id in S.units){const V=S.units[id];if(V.defeated||!V.deployed)continue;if(V.minis.some((mm,i)=>!mm.dead&&Geo.gap({t:'c',x:T.x,y:T.y,r:0.5},AttackL().miniShape(D,V,i).shape)<=6.001))sc+=V.owner===pd.p?-1:1}if(sc>bs){bs=sc;best=o}}return {choice:best||'skip'}}
 if(pd.k==='choice'&&pd.eff==='freeatk')return {choice:pd.opts.find(o=>/^atk:/.test(o))||'skip'};
 if(pd.k==='choice'&&pd.eff==='ptsAct')return {choice:pd.opts.includes('atk')?'atk':pd.opts[0]};
 if(pd.k==='choice'&&pd.eff==='indep')return {choice:pd.opts[0]};
 if(pd.k==='choice'&&pd.eff==='flawPlay')return {choice:'play'};
 if(pd.k==='choice'&&pd.eff==='bnRes')return {choice:'ok'};
 if(pd.k==='choice'&&pd.eff==='upActOpt'&&pd.opts.includes('w1'))return {choice:'skip'};
 if(pd.k==='choice'&&(pd.eff==='capPk'||pd.eff==='capRp'||pd.eff==='restPick'))return {choice:pd.opts[0]};
 if(pd.k==='choice'&&pd.eff==='kiN')return {choice:pd.opts[0]};
 if(pd.k==='choice'&&pd.eff==='limN')return {choice:pd.opts[0]};
 if(pd.k==='choice'&&pd.eff==='bokatanN')return {choice:pd.opts[pd.opts.length-1]};
 if(pd.k==='choice'&&pd.eff==='upStart')return {choice:pd.opts.includes('use')?'use':pd.opts[Math.min(1,pd.opts.length-1)]};
 if(pd.k==='choice'&&(pd.eff==='atkAsk'||pd.eff==='recoverN'||pd.eff==='recoverUp'||pd.eff==='siMove'||pd.eff==='inspire'||pd.eff==='motf'))return {choice:pd.opts[0]};
 if(pd.k==='choice'&&(pd.eff==='demoralize'||pd.eff==='aiOverride'||pd.eff==='guidAct'||pd.eff==='newLeader'||pd.eff==='woundPick'))return {choice:pd.opts[0]};
 if(pd.k==='choice'&&pd.eff==='terrPick'){const ts=S.terrSetup,tot=ts.n[0]+ts.n[1],o=pd.opts.filter(x=>x!=='done');if(!o.length||tot>=6&&r()<0.35+0.1*(tot-6)||ts.done[1-pd.p]&&r()<0.5)return {choice:'done'};return {choice:pickR(r,o)}}
 if(pd.k==='choice'&&pd.eff==='scatter')return {choice:'place'};
 if(pd.k==='choice'&&pd.eff==='standby')return {choice:pd.opts.includes('attack')?'attack':'skip'};
 if(pd.k==='choice'){const o=pd.opts.filter(x=>x!=='skip');return {choice:(r()<0.7&&o.length)?pickR(r,o):pd.opts[pd.opts.length-1]}}
 if(pd.k==='place'){
  if(pd.eff==='restPlace'){return {x:pd.data.cand[0],y:pd.data.cand[1]}}
  if(pd.eff==='chgPlace'){return CCx().chgPick(D,S,r,pd)||{skip:true}}
  if(pd.eff==='vmPlace'){const u=S.units[pd.uid],L=u&&u.minis.find(m=>!m.dead&&m.x!=null);if(!L)return {skip:true};for(let k=0;k<100;k++){const a=r()*6.2832,d=Math.sqrt(r())*3,q={x:Math.round((L.x+Math.cos(a)*d)*2)/2,y:Math.round((L.y+Math.sin(a)*d)*2)/2};if(!placeCheck(D,S,X,pd,q))return q}return {x:L.x,y:L.y}}
  if(pd.eff==='bnPlace'){return CCx().bnPick(D,S,r,pd)||{skip:true}}
  if(pd.eff==='trenchPlace'){const [W,H]=Geo.FIELD[S.format];for(let t=0;t<200;t++){const q={x:Math.round((2+r()*(W-4))*2)/2,y:Math.round((2+r()*(H-4))*2)/2};if(!placeCheck(D,S,X,pd,q))return q}return {x:W/2,y:pd.p===0?3:H-3}}
  if(pd.eff==='terrPlace'){const [W,H]=Geo.FIELD[S.format],T=Terr();for(let t=0;t<150;t++){const ang=Math.floor(r()*12)*Math.PI/6,q={x:Math.round((4+r()*(W-8))*2)/2,y:Math.round((4+r()*(H-8))*2)/2,ang};if(!T.checkPlace(S,pd.data.piece,q.x,q.y,ang,W,H,terrPois(S)))return q}return {skip:true}}
  if(pd.eff==='evacPlace'){const [W,H]=Geo.FIELD[S.format];for(let t=0;t<200;t++){const q={x:Math.round((2+r()*(W-4))*2)/2,y:H/2+Math.round((r()*2-1)*2)/2};if(!placeCheck(D,S,X,pd,q))return q}return {x:W/2,y:H/2}}
  if(pd.eff==='bombPlace'){const [W,H]=Geo.FIELD[S.format];let best=null,bs=-1e9;for(let t=0;t<80;t++){const q={x:Math.round(r()*W*2)/2,y:Math.round(r()*H*2)/2};let sc=r()*0.3;for(const id in S.units){const u=S.units[id];if(u.defeated||!u.deployed)continue;const m0=u.minis.find(mm=>!mm.dead&&mm.x!=null);if(m0&&Math.hypot(m0.x-q.x,m0.y-q.y)<=7)sc+=u.owner===pd.p?-1:1}if(sc>bs){bs=sc;best=q}}return best||{skip:true}}
  if(pd.eff==='cbSmoke'){const U=S.units[pd.data.uid],m0=U&&U.minis.find(m=>!m.dead&&m.x!==null);if(!m0)return {skip:true};let best=null,bs=-1e9;for(let t=0;t<80;t++){const a=r()*6.2832,d=1+r()*10,q={x:Math.round((m0.x+Math.cos(a)*d)*2)/2,y:Math.round((m0.y+Math.sin(a)*d)*2)/2};if(placeCheck(D,S,X,pd,q))continue;let sc=r();for(const id in S.units){const E=S.units[id];if(E.owner===U.owner||E.defeated||!E.deployed)continue;const e0=E.minis.find(m=>!m.dead&&m.x!==null);if(e0)sc-=0.02*Math.hypot(e0.x-q.x,e0.y-q.y)}if(sc>bs){bs=sc;best=q}}return best||{skip:true}}
  if(pd.eff==='mtPlace'||pd.eff==='tokDrop'){const f=pd.data.from;let best=null,bs=-1e9;for(let t=0;t<60;t++){const a=r()*6.2832,d=Math.sqrt(r())*pd.data.max,q={x:Math.round((f.x+Math.cos(a)*d)*2)/2,y:Math.round((f.y+Math.sin(a)*d)*2)/2};if(placeCheck(D,S,X,pd,q))continue;
   let sc=r()*0.5;if(pd.data.goal){const g=pd.data.goal;sc-=Math.hypot(q.x-g.x,q.y-g.y)}if(sc>bs){bs=sc;best=q}}return best||{skip:true}}
  if(pd.eff==='poiMove'){const f=pd.data.from,[W,H]=Geo.FIELD[S.format];let best=null,bs=-1e9;for(let t=0;t<60;t++){const a=r()*6.2832,d=Math.sqrt(r())*3,q={x:Math.round((f.x+Math.cos(a)*d)*2)/2,y:Math.round((f.y+Math.sin(a)*d)*2)/2};
   if(placeCheck(D,S,X,pd,q))continue;let sc=r();if(S.mission.name==='PAYLOAD')sc+=(pd.p===0?q.y-f.y:f.y-q.y);if(sc>bs){bs=sc;best=q}}return best||{skip:true}}
  if(pd.eff==='strafeDir'){const o=S.objs.find(q=>q.id===pd.data.tok);let best=null,bs=-99;for(let i=0;i<24;i++){const ang=i/24*6.2832,B={x:o.x+Math.cos(ang)*12,y:o.y+Math.sin(ang)*12};let sc=0;
    for(const id in S.units){const u=S.units[id];if(u.defeated||!u.deployed)continue;if(u.minis.some(m=>!m.dead&&segGap({x:o.x,y:o.y},B,Geo.baseShape(Geo.baseKey(D.units[u.def]),m.x,m.y,m.ang))<=0.5))sc+=u.owner===pd.p?-1:1}if(sc>bs){bs=sc;best=B}}return {x:best.x,y:best.y}}
  if(pd.eff==='reinf'||pd.eff==='sbMove'||pd.eff==='calBuckleMove'||pd.eff==='cmdMove'||pd.eff==='upActMove'||pd.eff==='ocMove'||pd.eff==='irrMove'){return autoMove(D,S,X,pd)}
  if(pd.eff==='goDeploy'){const ramp=S.mission.poi.find(q=>q.type==='Cargo Ramp');if(!ramp)return {skip:true};for(let t=0;t<200;t++){const a=r()*6.2832,d=Math.sqrt(r())*3,ans={x:Math.round((ramp.x+Math.cos(a)*d)*2)/2,y:Math.round((ramp.y+Math.sin(a)*d)*2)/2};if(!goDeployCheck(D,S,pd,ans))return ans}return {x:ramp.x,y:ramp.y}}
  if(pd.eff==='calPlace'||pd.eff==='calHerdPlace'){const [W,H]=Geo.FIELD[S.format];const o=pd.data&&pd.data.ox!==undefined?{x:pd.data.ox,y:pd.data.oy}:null;for(let t=0;t<600;t++){const ans=o?{x:o.x+(r()*2-1)*6,y:o.y+(r()*2-1)*6}:{x:12+r()*(W-24),y:12+r()*(H-24)};if(!placeCheck(D,S,X,pd,ans))return ans}return o?{x:o.x,y:o.y}:{x:W/2,y:H/2}}
  if(pd.eff==='asideDeploy'){const [W,H]=Geo.FIELD[S.format];for(let t=0;t<400;t++){const ans={x:Math.round((3+r()*(W-6))*2)/2,y:Math.round((3+r()*(H-6))*2)/2};if(!prepDeployCheck(D,S,pd,ans,true))return ans}for(let x=3;x<=W-3;x+=1.5)for(let y=3;y<=H-3;y+=1.5)if(!prepDeployCheck(D,S,pd,{x,y},true))return {x,y};return {skip:true}}
  if(pd.eff==='prepDeploy'){const cells=Mission.cellsOf(S,pd.p);for(let t=0;t<80;t++){const c=cells[Math.floor(r()*cells.length)];const ans={x:c[0]+(r()-.5)*2,y:c[1]+(r()-.5)*2};if(!prepDeployCheck(D,S,pd,ans))return ans}return {skip:true}}
  if(pd.eff==='flBar'||pd.eff==='flMove'){const U=S.units[pd.data.uid],t=pd.eff==='flMove'?(S.terrain||[]).find(q=>q.id===pd.data.bar):null;const m0=U&&U.minis.find(m=>!m.dead&&m.x!==null);const o=t?{x:t.cx,y:t.cy}:(m0||{x:36,y:18});
   for(let k=0;k<120;k++){const ang=r()*Math.PI,rad=r()*(t?6:7),th=r()*6.283,ans={x:o.x+Math.cos(th)*rad,y:o.y+Math.sin(th)*rad,ang};if(!placeCheck(D,S,X,pd,ans))return ans}
   return pd.optional?{skip:true}:{x:o.x,y:o.y,ang:0}}
  if(pd.eff==='barricade'){if(r()<0.3)return {skip:true};for(let k=0;k<40;k++){const q=samplePlace(D,S,r,pd.r||0.5,pd.c,60);if(!q)break;q.ang=r()*3.14;if(!placeCheck(D,S,X,pd,q))return q}return {skip:true}}
  if(pd.eff==='ordnanceTok'||pd.eff==='airTok'){// colocar sobre el grupo enemigo más cercano; si no hay unidades visibles, omitir
   const foes=Object.values(S.units).filter(u=>u.owner!==pd.p&&u.deployed&&!u.defeated);if(!foes.length||r()<0.5)return {skip:true};const f=pickR(r,foes),m=mini0(f);const q=samplePlace(D,S,r,0.5,{within:{x:m.x,y:m.y,d:2}},60);return q||{skip:true}}
  if(pd.eff==='yhPlace'){const [W,H]=Geo.FIELD[S.format];const own=pd.p===0?[3,H/2]:[H-3,H/2];for(let t=0;t<600;t++){const q={x:Math.round((3+r()*(W-6))*2)/2,y:Math.round((3+r()*(H-6))*2)/2};if(!placeCheck(D,S,X,pd,q))return q}for(let y=2;y<H-1;y+=1.5)for(let x=2;x<W-1;x+=1.5){const q={x,y};if(!placeCheck(D,S,X,pd,q))return q}}
  const q=samplePlace(D,S,r,pd.r||0.5,pd.c,300);if(q){if(pd.eff==='barricade')q.ang=r()*3.14;return q}return pd.optional?{skip:true}:{x:0,y:0}}
 return {}}
function autoMove(D,S,X,pd){const u=S.units[pd.uid],m=mini0(u);if(!m||m.x===null){ // unidad transportada que despliega con un Movimiento de Velocidad 1 desde la peana del transporte: la IA prueba posiciones a su alrededor
  const T=u.transportFrom&&S.units[u.transportFrom],tm=T&&mini0(T);if(tm&&X.testFree)for(const d of[3,4.5,6,7.5,9])for(let a=0;a<24;a++){const ang=a*Math.PI/12,x=tm.x+Math.cos(ang)*d,y=tm.y+Math.sin(ang)*d;if(X.testFree(D,S,pd.uid,{x,y},1))return {x,y}}
  return {skip:true}}const foes=Object.values(S.units).filter(o=>o.owner!==pd.p&&o.deployed&&!o.defeated);
 if(!foes.length)return {skip:true};if(pd.data&&pd.data.withdraw){const f0=foes.reduce((b,o)=>dist(m,mini0(o))<dist(m,mini0(b))?o:b);const fm0=mini0(f0);const d0=Math.hypot(fm0.x-m.x,fm0.y-m.y)||1;for(const k of[1,0.7,0.4]){const x=m.x-(fm0.x-m.x)/d0*6*k,y=m.y-(fm0.y-m.y)/d0*6*k;if(X.testFree&&X.testFree(D,S,pd.uid,{x,y},1,{withdraw:true}))return {x,y}}return {skip:true}}
 const f=foes.reduce((b,o)=>dist(m,mini0(o))<dist(m,mini0(b))?o:b);const fm=mini0(f);const d=Math.hypot(fm.x-m.x,fm.y-m.y)||1;
 for(const k of[1,0.7,0.4]){const step=Math.min(3*k,Math.max(0,d-6));if(step<0.3)continue;const x=m.x+(fm.x-m.x)/d*step,y=m.y+(fm.y-m.y)/d*step;const t=X.testFree&&X.testFree(D,S,pd.uid,{x,y},1);if(t)return {x,y}}
 return {skip:true}}
let Sec=null;function setSec(m){Sec=m}
const NOOP={cardActions(){return []},card(){return {error:'sin carta de misión'}},endActivation(){},endScore(){},onPanic(){},setup(){},firstActivation(){},startEnd(){},startActivation(){},onSuppressed(){},onDefeated(){}};
// ===== Reglas especiales de Battle Force (documento oficial 2026): palabras clave concedidas a las unidades del ejército =====
const affOf=(D,u)=>{const d=D.units[u.def];return u.aff||d.aff||(/Mandalorian/.test(String(d.type)+' '+d.name)?'Creedless':null)};
function bfSetup(D,S){for(let p=0;p<S.players.length;p++){const bf=S.players[p].bf;if(!bf)continue;
 const armyAff=bf==='mando'?(()=>{const A=S.players[p].units.filter(id=>['Commander','Operative'].includes(D.units[S.units[id].def].rank)).map(id=>affOf(D,S.units[id]));return A.length&&A.every(x=>x&&x===A[0])?A[0]:null})():null;S.players[p].armyAff=armyAff; // Mandalorian Clans: afiliación común de Commanders/Operatives
 for(const id of S.players[p].units){const u=S.units[id],def=D.units[u.def],t=(def.type||'').trim(),nm=def.name,add=k=>{if(!(u.kwAdd||(u.kwAdd=[])).includes(k))u.kwAdd.push(k)};
  const rkn=def.rank,veh=/Vehicle$/.test(t),troop=/Trooper$/.test(t);
  if(bf==='wookiee'&&nm==='Raddaugh Gnasp Fluttercraft')add('Transport'); // Allied Raddaugh Gnasp Fluttercraft gain Transport
  if(bf==='tempest'&&veh)add('Scout 2'); // Vehicles in this army gain Scout 2
  if(bf==='stormbn'&&!def.bul&&['Commander','Operative'].includes(rkn))add('Target 2'); // non-unique units gain Target 2
  if(bf==='brighttree'&&def.faction==='REBEL'&&rkn==='Commander')add('Allies of Convenience'); // Rebel Commander units gain Allies of Convenience
  if(bf==='mando'&&armyAff==='Creedless'&&(S.players[p].creed||[]).includes('Guns for Hire')&&['A-A5 Speeder Truck','TX-225 GAVw Occupier Tank','WLO-5 Speeder Tank'].includes(nm)){u.aff='Creedless';add('Coordinate: Mandalorian Warriors');add('Independent: Surge 1')}
  if(armyAff==='Clan Wren'&&/Mandalorian/.test(t+' '+nm)&&troop)add('Guardian 1'); // Wren: los Mandalorian Trooper aliados ganan Guardian 1
  if(bf==='rrf'&&isHeavyDroid(D,u))u.adv=1; // inicio de la primera Fase de Mando: 1 ficha Advantage
  if(bf==='rrf'&&nm==='BX-Series Droid Commandos')add('Infiltrate'); // BX-Series Commando Droids gain Infiltrate
  if(bf==='ohnaka'&&troop)add('Eyes on the Prize: Relentless'); // Trooper units gain Eyes on the Prize: Relentless
  if(['blizzard','echo','sepinv'].includes(bf)&&!(u.kwLost||[]).includes('Field Commander')){(u.kwLost=u.kwLost||[]).push('Field Commander')} // The Field Commander keyword cannot be used in this army
 }}}


// ---- Battle Force: fichas Advantage (Experimental Droids / Rapid Interdiction Force)
const isHeavyDroid=(D,u)=>{const d=D.units[u.def],t=(d.type||'').trim();return d.rank==='Heavy'&&(/Droid Trooper$/.test(t)||/Vehicle$/.test(t))};
function bfActStart(D,S,ev){for(let p=0;p<S.players.length;p++){if(S.players[p].bf!=='expdroids')continue;
 for(const id of S.players[p].units)if(S.units[id].adv)S.units[id].adv=0; // las fichas no usadas se pierden al elegir otro Commander
 const cand=alive(S,p).filter(id=>S.units[id].deployed&&rankOf(D,S.units[id])==='Commander');
 if(cand.length)push(S,{k:'units',p,eff:'expAdv',cand,min:0,max:1,data:{txt:'Experimental Droids: elige hasta 1 Commander aliado; se pone 3 fichas Advantage en su carta de unidad'}})}}
function bfRevealed(D,S,pr){for(const p of [0,1]){const P=S.players[p];if(P.bf==='custclone'&&P.played!==null&&P.played!==undefined&&/^(Ambush|Push|Assault)$/.test(D.commands[P.played].name)){P.atReady=S.round;if(S.events)S.events.push({t:'cmdfx',card:'Custom Clone Battalion',txt:'At the Ready hasta el fin de la Ronda'})}} for(const p of [S.blue,1-S.blue]){if(S.players[p].bf!=='rrf'||pr[0]===null||pr[1]===null)continue;
 const n=pr[p]<pr[1-p]?3:1,cand=alive(S,p).filter(id=>{const u=S.units[id];return u.deployed&&!u.defeated&&!u.adv&&isHeavyDroid(D,u)});
 if(cand.length)push(S,{k:'units',p,eff:'rifAdv',cand,min:0,max:Math.min(n,cand.length),data:{txt:'Rapid Interdiction Force: puedes poner una ficha Advantage a hasta '+n+' unidad(es) Heavy Droid Trooper/Vehicle sin ella'}})}}
function bfAsideAct(D,S,uid){const u=S.units[uid];if(!u||!u.setAside||u.deployed||!S.cur||S.cur.uid!==uid)return false;u.setAside=false;u.adv=0;S.cur.actions=0;S.cur.needRally=false;push(S,{k:'place',p:u.owner,eff:'asideDeploy',uid,r:1,optional:S.players[u.owner].bf==='mando',c:{},data:{card:S.players[u.owner].bf==='mando'?'Rapid Deployment':'Tempest Force'}});return true}
// Efectos de mejora «cuando esta unidad ataca / hace un ataque Ranged/Melee» (NO los de «Attack action»): Veteran Operators (líder enemigo a Range 2 caído), Eyes and Ears, Despair (Melee), Up Close and Personal (Ranged a Range 2). Ruta ÚNICA para el ataque básico y los ataques gratuitos.
function atkPost(D,S,uid,r,ev){const events=(r&&r.events)||[];const sum=events.find(e=>e.t==='atkSum');if(!sum)return;const tid=sum.def,u=S.units[uid],t=S.units[tid];if(!u||!t)return;const A=AttackL(),G=Geo;
 for(const e of events){if(e.t!=='down'||e.mini!==0||e.unit!==tid)continue;const m0=t.minis[0];if(!m0||m0.x==null)continue;for(const id in S.units){const V=S.units[id];if(V.owner===t.owner||V.defeated||!V.deployed||!A.upHas(D,V,'Veteran Operators'))continue;if(V.minis.some((m,i)=>!m.dead&&G.gap(A.miniShape(D,V,i).shape,{t:'c',x:m0.x,y:m0.y,r:1.2})<=12.001)){V.voAim=(V.voAim||0)+1;ev0(ev,{t:'upfx',unit:id,up:'Veteran Operators',txt:'el líder enemigo a Range 2 ha caído: 1 Aim en la carta'})}}}
 if(!u.defeated&&!t.defeated&&S.mission&&A.upHas(D,u,'Eyes and Ears')&&Mission.objTouch(D,S,tid)&&u.minis.some((m,i)=>!m.dead&&t.minis.some((n,j)=>!n.dead&&G.gap(A.miniShape(D,u,i).shape,A.miniShape(D,t,j).shape)<=18.001))){t.tokens.observation=(t.tokens.observation||0)+2;ev0(ev,{t:'upfx',unit:uid,up:'Eyes and Ears',txt:'el defensor gana 2 fichas de Observation (Contesting o Holding fichas de Objetivo, a Range 3)'})}
 if(!sum.ranged&&!u.defeated&&A.upHas(D,u,'Despair')){const hit=[];for(const id of Object.keys(S.units)){const V=S.units[id];if(V.owner===u.owner||id===tid||V.defeated||!V.deployed)continue;let ok=false;try{ok=V.minis.some((m,i)=>!m.dead&&t.minis.some((n,j)=>n.x!==null&&n.x!==undefined&&G.gap(A.miniShape(D,V,i).shape,A.miniShape(D,t,j).shape)<=3.001))}catch(e){}if(ok)hit.push(id)}
  for(const id of hit)addSupp(D,S,id,1,ev);if(hit.length)ev0(ev,{t:'upfx',unit:uid,up:'Despair',txt:'tras el ataque cuerpo a cuerpo, '+hit.length+' unidad(es) enemiga(s) a Half-Range del defensor ganan 1 Supresión'})}
 if(sum.ranged&&!u.defeated&&A.upHas(D,u,'Up Close and Personal')){const lms=u.minis.map((m,i)=>m.dead?null:A.miniShape(D,u,i).shape).filter(Boolean);if(t.minis.some((m,i)=>lms.some(lm=>G.gap(lm,A.miniShape(D,t,i).shape)<=12.001))){u.tokens.dodge++;ev0(ev,{t:'upfx',unit:uid,up:'Up Close and Personal',txt:'gana 1 Dodge'})}}
 // Tempted (FAQ): unidad aliada derrotada por un ataque enemigo con el atacante a Range 3 → ataque gratuito o Movimiento Speed 2 (1 vez por Ronda). Cualquier ataque.
 for(const e of events){if(e.t!=='defeated'||!S.units[e.unit]||S.units[e.unit].owner===u.owner||u.defeated)continue;for(const id of alive(S,S.units[e.unit].owner)){const V=S.units[id];if(id===e.unit||!V.deployed||V.temptRd===S.round||!A.hasK(D,V,/^Tempted$/i)||gapUnits(D,u,V)>18.001)continue;
  const op=['skip','move'];for(const eid in S.units){const E_=S.units[eid];if(E_.owner===V.owner||E_.defeated||!E_.deployed)continue;if(A.autoChoices(D,S,id,eid))op.push('atk:'+eid)}
  push(S,{k:'choice',p:V.owner,eff:'tempted',opts:op,data:{uid:id,txt:'Tempted: una unidad aliada fue derrotada por un ataque cercano. Puedes hacer un ataque gratuito o un Movimiento de Velocidad 2 ignorando terreno difícil (1 vez por Ronda).',optl:{move:'Movimiento (Velocidad 2)',skip:'No'}}})}}
 // Caught in a Web (Admiral Trench): un Trooper enemigo con fichas Ploy, a Range 5 y LOS de Trench, ataca a una unidad aliada de Trench: puede gastar 1 Ploy -> tras el ataque gana 2 Supresión
 if(!u.defeated&&(u.tokens.ploy||0)>0&&/Trooper$/.test(D.units[u.def].type.trim())){const tr=Object.keys(S.units).find(id=>{const T_=S.units[id];return T_.owner===t.owner&&!T_.defeated&&T_.deployed&&A.upHas(D,T_,'Caught in a Web')&&A.standbyOk(D,S,id,uid,30.001)});
  if(tr)push(S,{k:'choice',p:t.owner,eff:'ploySpend',opts:['spend','skip'],data:{uid,trench:tr,txt:'Caught in a Web: el Trooper enemigo '+D.units[u.def].name+' tiene fichas Ploy y acaba de atacar. ¿Gastas 1 Ploy para que gane 2 Supresión?',optl:{spend:'Gastar 1 Ploy (+2 Supresión)',skip:'No'}}})}
 // Ataru Mastery (FAQ): «when this unit attacks … gains 1 Dodge; when it defends … gains 1 Aim» (cualquier ataque)
 if(A.hasK(D,u,/^Ataru Mastery$/i)&&!u.defeated){u.tokens.dodge=(u.tokens.dodge||0)+1;ev0(ev,{t:'kwtok',unit:uid,kw:'Ataru Mastery',n:1,tok:'Dodge'})}
 if(A.hasK(D,t,/^Ataru Mastery$/i)&&!t.defeated){t.tokens.aim=(t.tokens.aim||0)+1;ev0(ev,{t:'kwtok',unit:tid,kw:'Ataru Mastery',n:1,tok:'Aim'})}
 // Mandalorians Are Stronger Together (FAQ): al gastar Aim/Dodge durante un ataque, con otra unidad aliada con el keyword a Range 2
 {const MAS=/^Mandalorians Are Stronger Together$/i,near=(U,id)=>A.hasK(D,U,MAS)&&!U.defeated&&Object.keys(S.units).some(o=>{const V=S.units[o];return o!==id&&V.owner===U.owner&&!V.defeated&&V.deployed&&A.hasK(D,V,MAS)&&gapUnits(D,U,V)<=12.001});
  if(((r&&r.aimSpent)||0)>0&&near(u,uid)){u.tokens.dodge=(u.tokens.dodge||0)+1;ev0(ev,{t:'kwtok',unit:uid,kw:'Mandalorians Are Stronger Together',n:1,tok:'Dodge'})}
  if(((r&&r.dodgeSpent)||0)>0&&near(t,tid)){t.tokens.aim=(t.tokens.aim||0)+1;ev0(ev,{t:'kwtok',unit:tid,kw:'Mandalorians Are Stronger Together',n:1,tok:'Aim'})}}
 // Luke Skywalker (mejora): «when this unit attacks, after the effect is resolved…» una unidad aliada a Range 2 quita hasta 2 Supresión
 if(A.upHas(D,u,'Luke Skywalker')&&!u.defeated){const c=Object.keys(S.units).filter(x=>{const V=S.units[x];return V.owner===u.owner&&!V.defeated&&V.deployed&&V.tokens.suppression>0&&(x===uid||gapUnits(D,u,V)<=12.001)}); /* «choose an allied unit within Range 2» (sin «other»): incluye a la propia unidad (p.12) */if(c.length)push(S,{k:'choice',p:u.owner,eff:'upGive',opts:c.concat(['skip']),data:{tok:'unsupp2',up:'Luke Skywalker',txt:'Luke Skywalker: elige una unidad aliada a Range 2 que quita hasta 2 Supresión'}})}}
// Ataques gratuitos de carta: lo que ocurre cuando «esta unidad derrota a una unidad enemiga» (Clone Captain Rex: 1 acción gratuita; BF Mandalorian: Clan Saxon / Feats of Valor) igual que en el ataque básico (state.js).
function killHooks(D,S,uid,r,ev,X){const events=(r&&r.events)||[];const u=S.units[uid];if(!u)return;atkPost(D,S,uid,r,ev);
 // Tras el ataque (cualquier ataque, no solo la Acción básica): efectos de cartas de mando («makes an attack», «defeats an enemy unit»: Exterminate, Out of the Shadows, I'm Sorry Master…) y de Tours (Enemy Down!, Fighting Retreat)
 {const sm=events.find(e=>e.t==='atkSum');if(sm){scatterAsk(S,uid,r);rngNote(S,uid,sm.def,r);meleeAfter(D,S,X,uid,sm.def,r,ev)}if(sm&&X){CCx().afterAttack(D,S,X,u.owner,uid,sm.def,r,ev);((typeof require!=='undefined')?require('./tfx.js'):root.TFX).afterAttack(D,S,uid,r,ev)}}if(!(events||[]).some(e=>e.t==='defeated'&&S.units[e.unit]&&S.units[e.unit].owner!==u.owner))return;
 if(S.cur&&S.cur.uid===uid&&!u.defeated&&AttackL().upHas(D,u,'Clone Captain Rex')){S.cur.freeGrant=(S.cur.freeGrant||0)+1;ev0(ev,{t:'upfx',unit:uid,up:'Clone Captain Rex',txt:'ha derrotado a una unidad enemiga: puede hacer 1 acción gratuita (cualquier acción básica)'})}
 bfKill(D,S,uid,ev)}
function bfKill(D,S,uid,ev){const u=S.units[uid];if(!u||u.defeated)return;const P=S.players[u.owner];if(P.bf!=='mando')return;
 if(P.armyAff==='Clan Saxon')push(S,{k:'choice',p:u.owner,eff:'saxonAct',opts:['recover','move','skip'],data:{uid,txt:'Clan Saxon: has derrotado a una unidad enemiga. Puedes hacer una acción de Recover o un Movimiento de Velocidad 1',optl:{recover:'Recover',move:'Movimiento (Velocidad 1)',skip:'No'}}});
 if(P.armyAff==='Creedless'&&(P.creed||[]).includes('Feats of Valor')){u.valor=(u.valor||0)+1;const add=k=>{if(!(u.kwAdd||(u.kwAdd=[])).includes(k))u.kwAdd.push(k)};if(u.valor>=1)add('Dauntless');if(u.valor>=3)add('Exemplar');ev.push({t:'cmdfx',card:'Feats of Valor',unit:uid,txt:'gana 1 ficha de Valor ('+u.valor+')'})}}
function bfValorStart(D,S,uid){const u=S.units[uid];if(!u||(u.valor||0)<2||S.players[u.owner].bf!=='mando')return;push(S,{k:'choice',p:u.owner,eff:'valorTok',opts:['aim','dodge','surge'],data:{uid,txt:'Feats of Valor (2+ Valor): gana 1 ficha de Aim, Dodge o Surge'}})}
function bfThirdMove(D,S,uid,ev){const u=S.units[uid];if(!u||S.players[u.owner].bf!=='rrf'||u.adv||!isHeavyDroid(D,u))return;if(((S.cur&&S.cur.nMoves)||0)>=3){u.adv=1;ev.push({t:'cmdfx',card:'Rapid Interdiction Force',unit:uid,txt:'tercer Movimiento: gana 1 ficha Advantage'})}}
// acciones gratuitas de gasto de Advantage: [{src,opts}] disponibles para la unidad
function advSpendOpts(D,S,uid){const u=S.units[uid];if(!u||u.defeated||!u.deployed)return null;const bf=S.players[u.owner].bf,d=D.units[u.def];
 if(bf==='rrf'){if(!u.adv||!isHeavyDroid(D,u)||!S.cur||S.cur.uid!==uid||(S.cur.done||[]).length||S.cur.nMoves)return null;return {src:uid,bf:'Rapid Interdiction Force',opts:['spd+','spd-','dodge']}}
 if(bf==='expdroids'){if(!['Corps','Special Forces','Support'].includes(d.rank)||!AttackL().hasK(D,u,/^AI(:|$)/i))return null;
  const src=alive(S,u.owner).find(x=>S.units[x].adv>0&&S.units[x].deployed&&(x===uid||gapUnits(D,u,S.units[x])<=18.001));if(!src)return null;return {src,bf:'Experimental Droids',opts:['spd','aim','dodge','dice','supp']}}
 return null}
const ADVL={'spd':'+1 de Velocidad en su próximo Movimiento','spd+':'+1 de Velocidad en un Movimiento de esta activación','spd-':'-1 de Velocidad en un Movimiento de esta activación','aim':'1 ficha de Aim','dodge':'1 ficha de Dodge','dice':'+1 dado negro y +1 blanco en su próximo Ataque','supp':'Quitar hasta 2 Supresión'};

// Battle Force: unidades a las que NO se les quita la Supresión del paso Quitar fichas («retiran 1 menos»; la base es 1)
function bfNoSupp(D,S,id){const u=S.units[id],bf=S.players[u.owner].bf;if(!bf)return false;const def=D.units[u.def];
 if(bf==='brighttree')return (u.aff||def.aff)==='Bright Tree'&&/Trooper$/.test((def.type||'').trim()); // las unidades Ewok retiran 1 Supresión menos
 if(bf==='tempest'){if((u.upgrades||[]).some(i=>D.upgrades[i]&&D.upgrades[i].type==='Comms'))return false; // sin mejora Comms equipada y a más de Range 3 de un Commander aliado
  return !alive(S,u.owner).some(x=>x!==id&&rankOf(D,S.units[x])==='Commander'&&S.units[x].deployed&&gapUnits(D,u,S.units[x])<=18.001)}
 return false}

// Battle Force: al emitir una Orden a una unidad / al nombrar Commander
function bfOrder(D,S,id,ev){const u=S.units[id],bf=S.players[u.owner].bf;if(bf==='stormbn'&&!D.units[u.def].bul&&['Commander','Operative'].includes(rankOf(D,u))&&!u.defeated){u.tokens.surge=(u.tokens.surge||0)+1;ev.push({t:'cmdfx',card:'Stormtrooper Battalion',unit:id,txt:'unidad no única que recibe una Orden: gana 1 ficha de Surge'})}}
function bfNominate(D,S,uid,ev){const u=S.units[uid],bf=S.players[u.owner].bf;if(bf==='stormbn'&&rankOf(D,u)==='Commander'&&!(u.kwAdd||[]).includes('Compel')){(u.kwAdd=u.kwAdd||[]).push('Compel');(u.kwRound=u.kwRound||[]).push('Compel');ev.push({t:'cmdfx',card:'Stormtrooper Battalion',unit:uid,txt:'Commander nombrado: tiene Compel esta ronda'})}}


/* ===== Custom Clone Battalion: Rasgos de Battle Force (BattleForces.pdf pp.7-8) ===== */
const ctT=(S,p)=>{const P=S.players[p];return P&&P.bf==='custclone'&&P.traits?P.traits:null};
const ctHas=(S,p,n)=>{const t=ctT(S,p);return !!t&&(t.bat===n||t.jedi===n||t.vet===n)};
const ctIsJK=(D,u)=>{const n=D.units[u.def].name;return n==='Jedi Knight General'||n==='Jedi Knight'};
const ctLive=(S,p)=>alive(S,p).filter(id=>S.units[id].deployed&&!S.units[id].defeated);
function ctSetup(D,S){for(const id in S.units){const u=S.units[id];if(u.defeated||u.token)continue;const t=ctT(S,u.owner);if(!t)continue;const d=D.units[u.def],nm=d.name,add=k=>(u.kwAdd=u.kwAdd||[]).push(k),mods=[];
 if(t.jedi==='Decisive'&&ctIsJK(D,u)){mods.push('dec');if(nm==='Jedi Knight General')add('Makashi Mastery')}
 if(t.jedi==='Wise'&&ctIsJK(D,u))add('Aid: Clone Trooper');
 if(t.vet==='Armored Support'&&d.rank==='Corps'&&/Trooper$/.test(String(d.type).trim())&&(u.upgrades||[]).some(i=>D.upgrades[i]&&D.upgrades[i].type==='Personnel'))add('Mechanized Infantry');
 if(t.vet==='Elite Repulsor Crews'&&/Repulsor Vehicle$/.test(String(d.type).trim()))mods.push('a2');
 if(t.vet==='Forward Observers'&&nm==='ARF Troopers'){add('Scout 1');const o=(d.kw||[]).find(k=>/^Observe 2 \(action\)$/.test(k));if(o){(u.kwLost=u.kwLost||[]).push(o);add('Observe 3 (action)')}else add('Observe 1 (action)')}
 if(t.vet==='Hand Picked'&&nm==='Clone Commandos')add('Retinue: Commander');
 if(t.vet==='Superior ARC Training'&&nm==='Arc Troopers')add('Precise 1');
 if(mods.length)u.ctWm=mods}}
function ctActStart(D,S,ev){for(let p=0;p<S.players.length;p++){const t=ctT(S,p);if(!t)continue;const atr=atReady(S,p),mine=ctLive(S,p);
 if(t.bat==='Assault'&&atr){const L=mine.filter(id=>D.units[S.units[id].def].rank==='Corps');L.forEach(id=>{const u=S.units[id];(u.kwAdd=u.kwAdd||[]).push('Charge');(u.kwRound=u.kwRound||[]).push('Charge')});if(L.length)ev.push({t:'cmdfx',card:'Custom Clone Battalion: Assault',txt:'At the Ready: las unidades Corps aliadas ganan Charge hasta el final de la Ronda'})}
 if(t.bat==='Garrison'){const cand=mine.filter(id=>atr||(/Trooper$/.test(String(D.units[S.units[id].def].type).trim())&&D.units[S.units[id].def].rank!=='Corps'));
  if(cand.length)push(S,{k:'units',p,eff:'ctGarrison',cand,min:1,max:1,data:{txt:'Garrison: elige 1 unidad aliada'+(atr?'':' Trooper que no sea Corps')+'; gana 1 ficha Standby'}})}}}
function ctUnitStart(D,S,uid,ev){const u=S.units[uid],p=u.owner,t=ctT(S,p);if(!t||!u.deployed||u.defeated)return;const nm=D.units[u.def].name;
 if(nm==='Jedi Knight General'&&t.jedi==='Wise'){u.wiseGot=[];const near=ctLive(S,p).filter(x=>x!==uid&&gapUnits(D,u,S.units[x])<=6.001);
  near.slice(0,3).forEach(x=>push(S,{k:'choice',p,eff:'ctWise',opts:['aim','dodge','surge'],data:{uid,txt:'Wise: '+D.units[S.units[x].def].name+' está a Range 1; elige Aim, Dodge o Surge (por cada tipo elegido ganas 1 de esa ficha; solo 1 de cada tipo)',optl:{aim:'Aim',dodge:'Dodge',surge:'Surge'}}}))}
 if(nm==='Jedi Knight General'&&t.jedi==='Patient'&&(u.tokens.patience||0)>=3)push(S,{k:'choice',p,eff:'ctPat',opts:['use','no'],data:{uid,txt:'Patient: ¿gastar 3 fichas de Patience para hacer 1 acción adicional esta Activación (y que cada Jedi Knight aliado a Range 2 gane 1 Aim o 1 Dodge)?',optl:{use:'Gastar 3 Patience',no:'No'}}})}
function wbcStart(D,S,uid,ev){const u=S.units[uid],p=u.owner;if(!u.deployed||u.defeated||!AttackL().upHas(D,u,'Wookiee Battle Cries'))return;
 const cand=alive(S,p).filter(x=>x!==uid&&S.units[x].deployed&&/Wookiee Trooper/.test(String(D.units[S.units[x].def].type))&&gapUnits(D,u,S.units[x])<=6.001);
 const opts=['rally','howl'].concat(cand.length?['call']:[]);
 push(S,{k:'choice',p,eff:'wbcPick',opts,data:{uid,cand,txt:'Wookiee Battle Cries: elige y resuelve 1 efecto',optl:{rally:'Rallying Cry: ganas Inspire 2 hasta el final de la Ronda',howl:'Terrible Howl: ganas Demoralize 2 hasta el final de la Ronda',call:'Call to Battle: otra unidad Wookiee Trooper aliada a Range 1 hace un Move de Velocidad 1'}}})}
function ctActEnd(D,S,uid,ev){const u=S.units[uid];if(!u)return;const d=D.units[u.def],p=u.owner,t=ctT(S,p);
 if(t&&!u.defeated&&u.deployed){
  if(t.bat==='Assault'&&/Trooper$/.test(String(d.type).trim())&&AttackL().isEngaged(D,S,u)){u.tokens.surge=(u.tokens.surge||0)+1;ev.push({t:'cmdfx',card:'Custom Clone Battalion: Assault',unit:uid,txt:'en Melee al final de su Activación: gana 1 Surge'})}
  if(t.bat==='Scout'&&(['Special Forces','Operative'].includes(d.rank)||(atReady(S,p)&&/Vehicle$/.test(String(d.type).trim())))){const cand=Object.keys(S.units).filter(x=>{const V=S.units[x];return V.owner!==p&&V.deployed&&!V.defeated&&AttackL().standbyOk(D,S,uid,x,18.001)});if(cand.length)push(S,{k:'choice',p,eff:'ctObs',opts:['use','no'],data:{uid,cand,txt:'Scout: ¿hacer una acción gratuita de Observe 1 (Range 3) al final de la Activación?',optl:{use:'Observe 1',no:'No'}}})}}
 for(let q=0;q<S.players.length;q++){if(q===p||!ctHas(S,q,'Patient'))continue;for(const id of ctLive(S,q)){const g=S.units[id];if(D.units[g.def].name!=='Jedi Knight General'||(g.order&&!g.order.faceup))continue;if((g.tokens.patience||0)<3){g.tokens.patience=(g.tokens.patience||0)+1;ev.push({t:'cmdfx',card:'Custom Clone Battalion: Patient',unit:id,txt:'gana 1 ficha de Patience ('+g.tokens.patience+'/3)'})}}}}

/* ===== Irregulars (BattleForces.pdf p.12) ===== */
const irrOn=(S,p)=>S.players[p]&&S.players[p].bf==='irreg';
const IRR_POI=(D,S,u,poi,d)=>u.minis.some(m=>!m.dead&&m.x!=null&&Geo.gap(Geo.baseShape(Geo.baseKey(D.units[u.def]),m.x,m.y,m.ang),{t:'c',x:poi.x,y:poi.y,r:1})<=d);
function irrSetup(D,S){for(const id in S.units){const u=S.units[id];if(u.token||u.defeated||!irrOn(S,u.owner))continue;if(/^(TX-225|WLO-5|LAAT\/LE)/.test(D.units[u.def].name))u.facOv='REBEL';if(D.units[u.def].rank==='Operative'&&!((D.units[u.def].kw||[]).concat(u.kwAdd||[])).some(k=>/^Field Commander/.test(k)))(u.kwAdd=u.kwAdd||[]).push('Field Commander')}}
function irrActStart(D,S,ev){for(let p=0;p<S.players.length;p++){if(!irrOn(S,p))continue;
 const cand=alive(S,p).filter(id=>!(S.units[id].order&&S.units[id].order.faceup));if(!cand.length)continue;S.irrSel=[];
 push(S,{k:'units',p,eff:'irrPick',cand,min:0,max:1,data:{n:1,txt:'Undisciplined: elige hasta 2 unidades aliadas de Rangos distintos sin Orden boca arriba (1ª unidad)'}})}}
function irrResolve(D,S,X,ev,p){const L=(S.irrSel||[]).slice();S.irrSel=[];
 for(const id of L){const u=S.units[id];if(!u||u.defeated)continue;const rk=D.units[u.def].rank,nm=D.units[u.def].name;
  if(rk==='Special Forces'||rk==='Support'){if(u.deployed)push(S,{k:'place',p,eff:'irrMove',uid:id,r:0,optional:true,c:{},data:{speed:1,name:'Undisciplined'}});else push(S,{k:'choice',p,eff:'irrTok',opts:['dodge','no'],data:{uid:id,txt:'Undisciplined: '+nm+' no está desplegada; puede ganar 1 Dodge',optl:{dodge:'Ganar 1 Dodge',no:'No'}}})}
  else if(rk==='Corps')push(S,{k:'choice',p,eff:'irrCorps',opts:['both','dodge','recover','no'],data:{uid:id,txt:'Undisciplined: '+nm+' puede ganar 1 Dodge y/o hacer una acción gratuita de Recover',optl:{both:'Dodge y Recover',dodge:'Solo Dodge',recover:'Solo Recover',no:'Nada'}}});
  else if(rk==='Heavy'||rk==='Flier')push(S,{k:'choice',p,eff:'irrTok',opts:['surgedodge','no'],data:{uid:id,txt:'Undisciplined: '+nm+' puede ganar 1 Surge y 1 Dodge',optl:{surgedodge:'Ganar 1 Surge y 1 Dodge',no:'No'}}});
  else if(rk==='Operative'&&u.deployed){const pois=((S.mission&&S.mission.poi)||[]).filter(q=>!q.destroyed&&IRR_POI(D,S,u,q,3.001));
   if(pois.length)push(S,{k:'choice',p,eff:'irrPoi',opts:pois.map(q=>String(q.id)),data:{uid:id,txt:'Undisciplined: '+nm+' elige 1 POI a Range ½; se tiran 5 dados de ataque negros',optl:Object.fromEntries(pois.map(q=>[String(q.id),'POI '+q.id+(q.type?' ('+q.type+')':'')]))}})}}}
const atReady=(S,p)=>S.players[p].atReady===S.round;
// Acciones Aim/Dodge/Standby (ruta ÚNICA, básica o gratuita de carta): Offensive/Defensive Stance, Take That Clankers (onAim), Standby solo Trooper/Ground Vehicle/Hover, Ready X (FAQ: «makes a Standby action, it gains X Aim»).
function aimFx(D,S,uid,ev){const u=S.units[uid],A=AttackL();CCx().onAim(D,S,uid,ev);u.tokens.aim++;if(A.upHas(D,u,'Offensive Stance')){u.tokens.aim++;ev.push({t:'upfx',unit:uid,up:'Offensive Stance',txt:'gana 2 Aim en vez de 1'})}}
function dodgeFx(D,S,uid,ev){const u=S.units[uid],A=AttackL();u.tokens.dodge++;if(A.upHas(D,u,'Defensive Stance')){u.tokens.dodge++;ev.push({t:'upfx',unit:uid,up:'Defensive Stance',txt:'gana 2 Dodge en vez de 1'})}}
function standbyOk(D,u){const A=AttackL();return /Trooper$|Ground Vehicle$/.test(D.units[u.def].type.trim())||A.hasK(D,u,/^Hover: /i)}
function standbyFx(D,S,uid,ev){const u=S.units[uid],A=AttackL();if(!standbyOk(D,u))return false;u.tokens.standby=1;const rx=A.kwVal(A.ukw(D,u),'Ready');if(rx){u.tokens.aim+=rx;ev.push({t:'kwtok',unit:uid,kw:'Ready',n:rx,tok:'Aim'})}return true}
let _flipP=null;function setFlipPartner(f){_flipP=f}
// Acción de Recuperar (p.23): ruta ÚNICA para toda «Recover action» (propia, gratuita, de carta, Independent, NTL, Saxon...). Quita CUALQUIER número de Supresión (elige el jugador), endereza mejoras agotadas, Recharge X, Reconfigure y Baron Rudor.
function siAsk(S,p,uid,pre){const u=S.units[uid];if(!u||u.defeated||!u.siCard)return;for(const t_ of ['aim','dodge','surge']){const n_=u.siCard[t_]||0;if(n_>0)push(S,{k:'choice',p,eff:'siMove',opts:Array.from({length:n_+1},(_,i)=>String(n_-i)),data:{uid,t:t_,txt:pre+': ¿cuántas fichas de '+t_+' pasas de la carta a la unidad? (hay '+n_+')'}})}}
function recoverFx(D,S,uid,ev,p){const u=S.units[uid];if(!u||u.defeated)return;const A=AttackL();
 for(const k_ of Object.keys(u.upx||{}))if(u.upx[k_]==='x')push(S,{k:'choice',p:p!=null?p:u.owner,eff:'recoverUp',opts:['ready','keep'],data:{uid,up:k_,txt:'Recover: ¿preparar «'+k_+'» (agotada)?',optl:{ready:'Preparar',keep:'Dejar agotada'}}}); /* «readies any number of exhausted Upgrade Cards»: el jugador elige cuáles */
 for(const i_ of u.upgrades||[]){const x_=D.upgrades[i_];if(x_&&/(^|\s)Reconfigure/.test(x_.txt||'')&&_flipP&&_flipP(D,x_.name)>=0)push(S,{k:'choice',p:p!=null?p:u.owner,eff:'upFlip',opts:['flip','skip'],data:{uid,up:x_.name,txt:'Reconfigure: ¿voltear «'+x_.name+'» a «'+D.upgrades[_flipP(D,x_.name)].name+'»?',optl:{flip:'Voltear',skip:'No'}}})}
 if(A.upHas(D,u,'Baron Rudor')){u.tokens.aim++;ev.push({t:'upfx',unit:uid,up:'Baron Rudor',txt:'gana 1 Aim'})}
 if(u.tokens.suppression>0){const L=[];for(let k=u.tokens.suppression;k>=0;k--)L.push('sup'+k);push(S,{k:'choice',p:p!=null?p:u.owner,eff:'recoverN',opts:L,data:{uid}})}
 const rc=A.kwVal(A.ukw(D,u),'Recharge');if(rc&&A.shMax(D,u)){A.shActive(D,u);u.sh=Math.min(A.shMax(D,u),u.sh+rc)}}
const API={siAsk,setD,atkBlocked,atkOptFilter,scatterAsk,meleeAfter,rngNote,meleePre,atkPost,killHooks,aimFx,dodgeFx,standbyFx,standbyOk,recoverFx,setFlipPartner,irrSetup,irrActStart,irrOn,ctSetup,ctActStart,ctUnitStart,ctActEnd,ctHas,atReady,trenchCover,trenchDeployOk,bfKill,bfValorStart,bfAsideAct,bfActStart,bfRevealed,bfThirdMove,advSpendOpts,ADVL,bfOrder,bfNominate,bfNoSupp,bfSetup,goRecover,dropFx,bbEndFx,drAdvFx,actPhaseStart,cmdEndAdv,placeCheck,afterNominate,cardOrderTokens,isForceUp,annulGate,impOrdersAsk,onlyUpChoices,upSetup,retinue,orderFx,issueStep,keepTokens,upEndAct,push,primaryAfter,endActivation,cardActions,card,endScore,onPanic,formation,setup,afterPend,afterPools,beginIssue,canBeIssued,afterIssued,startEnd,startActivation,onSuppressed,onDefeated,resolve,autoAnswer,wound,addSupp,setSec,effects,coordMatch,roll3,unitFac,facOf};
{const _sb=effects.standby;effects.standby=(D,S,X,pd,ans,ev)=>{const had=pd&&pd.data&&S.units[pd.data.sb]&&S.units[pd.data.sb].tokens.standby>0&&ans.choice!=='skip';const r=_sb(D,S,X,pd,ans,ev);if(had&&CCx().pazStandby)CCx().pazStandby(D,S,pd.data.sb,ev);return r}}
if(typeof module!=='undefined')module.exports=API;else root.CardFx=API;
})(this);
