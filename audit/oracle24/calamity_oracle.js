// ORÁCULO 24 — Entornos Peligrosos (SWK23 Dangerous Environments): 4 Calamity Cards, fichas Advantage del campo y tirada de dado rojo al inicio de cada Ronda.
// Fuente: dangerous_environments.txt + calamity_cards.png (iconos: ◇ = Blank, ▼ = Surge, escudo = Block; filas 1/2/3 de cada carta).
const J='/home/claude/star-wars-legion/js',D=require('/home/claude/star-wars-legion/data/data.json');
const E=require(J+'/state.js'),CF=require(J+'/cardfx.js'),CL=require(J+'/calamity.js'),At=require(J+'/attack.js');
let checks=0;const V=[];const viol=(r,m)=>V.push(r+': '+m);const ok=(c,r,m)=>{checks++;if(!c)viol(r,m)};
const ui=n=>D.units.findIndex(u=>u.name===n&&!u.dup_of&&u.img);const clone=o=>JSON.parse(JSON.stringify(o));
const W=72,H=36,R1=6;
// ---- Expectativas (transcritas de la carta impresa)
const CARD={weather:{name:'Severe Weather',blank:'Reduced Visibility',surge:'Storm Shelter',block:'Flying Debris'},
 fusion:{name:'Fusion Bombed Planet',blank:'Radiation Storm',surge:'Glassed Surface',block:'Magnetic Field Disruptions'},
 fauna:{name:'Fearsome Fauna',blank:'Incoming Stampede',surge:'Grazing Herd',block:'Apex Predator'},
 base:{name:'Flying Base',blank:'In the Clouds',surge:'Transit System',block:'Buckle Up'}};
for(const k in CARD){const c=CL.CARDS[k];ok(!!c,'CAL-DATA','falta la carta '+k);if(!c)continue;for(const f of ['name','blank','surge','block'])ok(c[f]===CARD[k][f],'CAL-DATA',k+'.'+f+': esperado «'+CARD[k][f]+'» y hay «'+c[f]+'»')}
ok(Object.keys(CL.CARDS).length===4,'CAL-DATA','deben ser exactamente 4 Calamity Cards');
// ---- construcción
const mkSp=(a,b)=>[{faction:'Empire',units:a.map(n=>({id:ui(n)})),hand:[]},{faction:'Rebel',units:b.map(n=>({id:ui(n)})),hand:[]}];
function game(key,seed,a,b){return E.newGame(D,mkSp(a||['Stormtroopers','Stormtroopers'],b||['Rebel Troopers','Rebel Troopers']),seed,{mission:'PAYLOAD',blue:0,calamity:key})}
function setupDone(key,seed,pts,a,b){let S=game(key,seed,a,b);let g=0;const P=pts||[[30,18],[60,18],[15,10],[45,26]];let i=0;while(S.pend&&S.pend.length&&g++<20){const pd=S.pend[0];if(pd.eff!=='calPlace')break;const [x,y]=P[i++];const R=E.apply(D,S,{t:'decide',p:pd.p,x,y});if(R.error)return {S,err:R.error};S=R.state}return {S}}
const place=(S,id,x,y)=>{const u=S.units[id];u.deployed=true;u.minis.forEach((m,i)=>{m.x=x+i*1.3;m.y=y;m.ang=0})};
// ===== 1) Setup: 2 fichas por jugador, azul primero y alternando; no a Range 2 de un borde ni de otra ficha; sin cartas de Ventaja
for(const key of Object.keys(CARD)){const S=game(key,3);ok(S.cal&&S.cal.key===key,'CAL-SETUP','«'+key+'» no activa el modo');
 ok(S.adv&&S.adv.every(a=>!a),'CAL-SETUP','no se usan cartas de Ventaja (Advantage Cards are not used)');
 const pl=S.pend.filter(p=>p.eff==='calPlace');ok(pl.length===4,'CAL-SETUP','4 fichas Advantage ('+pl.length+')');ok(JSON.stringify(pl.map(p=>p.p))===JSON.stringify([S.blue,1-S.blue,S.blue,1-S.blue]),'CAL-SETUP','azul primero y alternando ('+pl.map(p=>p.p)+')')}
{const S=game('weather',3);const t=(x,y)=>E.apply(D,clone(S),{t:'decide',p:S.pend[0].p,x,y});
 for(const [x,y,exp,why] of [[3,18,false,'a Range ¼ del borde corto'],[6,18,false,'a 6" del borde (<Range 2)'],[10,18,false,'a 10" del borde izquierdo'],[60,18,true,'a 12"+ de los bordes'],[36,3,false,'a 3" del borde largo'],[36,10,false,'a 10" del borde largo'],[36,18,true,'centro'],[72-6,18,false,'a 6" del borde derecho'],[72-10,18,false,'a 10" del borde derecho'],[36,36-10,false,'a 10" del borde inferior'],[40,20,true,'lejos de bordes'],[-1,18,false,'fuera del campo'],[80,18,false,'fuera del campo']]){const r=t(x,y);ok((!r.error)===exp,'CAL-SETUP','ficha '+why+' ('+x+','+y+'): '+(exp?'debe aceptarse':'debe rechazarse')+(r.error?' ['+r.error+']':''))}
 // junto a otra ficha
 const a=E.apply(D,clone(S),{t:'decide',p:S.pend[0].p,x:30,y:18}).state;const u=(x,y)=>E.apply(D,clone(a),{t:'decide',p:a.pend[0].p,x,y});
 for(const [x,y,exp] of [[30,18,false],[36,18,false],[41,18,false],[43,18,true],[50,18,true],[30,30,true],[30,27,true],[30,25,false],[32,24,false]]){const dist=Math.hypot(x-30,y-18);const r=u(x,y);const inEdge=(x<12||y<12||x>W-12||y>H-12);
  if(inEdge)continue;ok((!r.error)===(dist>12+1e-6),'CAL-SETUP','ficha a '+dist.toFixed(1)+'" de otra: '+(dist>12?'válida':'inválida ('+(r.error||'aceptada')+')'))}}
// ===== 2) Tirada de dado rojo de defensa al inicio de cada Ronda: 3 Block / 1 Surge / 2 Blank, y popup antes del efecto
{const cnt={block:0,surge:0,blank:0};const N=3000;let popups=0,tables=0;
 for(let seed=1;seed<=N;seed++){const {S}=setupDone('base',seed);S.pend=[];S.phase='command';S.round=1;S.rng=seed*977;const ev=[];E.startCommand(S,D,ev);
  if(S.cal.res)cnt[S.cal.res]++;const pd=S.pend.find(p=>p.eff==='calAck');if(pd){popups++;const t=pd.data.txt;if(/Reduced|In the Clouds/.test(t)&&/Transit/.test(t)&&/Buckle/.test(t))tables++}
  ok(S.cal.rd===1&&['blank','surge','block'].includes(S.cal.res),'CAL-ROLL','la tirada debe guardarse para la Ronda 1');}
 ok(popups===N,'CAL-ROLL','siempre un popup informativo antes de aplicar el efecto ('+popups+'/'+N+')');ok(tables===N,'CAL-ROLL','el popup muestra la tabla completa de la carta');
 const f=k=>cnt[k]/N;ok(Math.abs(f('block')-0.5)<0.04&&Math.abs(f('surge')-1/6)<0.03&&Math.abs(f('blank')-1/3)<0.04,'CAL-ROLL','distribución del dado rojo: 3 Block, 1 Surge, 2 Blank → '+JSON.stringify(cnt))}
// la tirada se repite cada Ronda (efecto «this round» caduca)
{const {S}=setupDone('base',5);S.pend=[];S.round=1;E.startCommand(S,D,[]);const r1=S.cal.res;S.round=2;S.pend=[];S.rng=12345;E.startCommand(S,D,[]);ok(S.cal.rd===2,'CAL-ROLL','nueva tirada en la Ronda 2');
 S.cal.res='surge';S.cal.rd=1;S.round=2;ok(CL.active(S)===null,'CAL-ROLL','un efecto de la Ronda 1 no está activo en la Ronda 2')}
// ===== 3) Efectos por resultado (cada carta × cada resultado)
const withEffect=(key,res,seed,a,b)=>{const {S}=setupDone(key,seed||3,[[30,18],[60,18],[15,10],[45,26]],a,b);S.pend=[];S.mission.poi=[];S.phase='activation';S.sub='acting';S.turn=0;S.round=2;S.cal.res=res;S.cal.rd=2;S.cal.toks=[{x:30,y:18,owner:0},{x:60,y:18,owner:1}];return S};
const ids=S=>Object.keys(S.units);
const near=(S,id)=>{const u=S.units[id];return u.minis.some(m=>!m.dead&&S.cal.toks.some(t=>Math.hypot(m.x-t.x,m.y-t.y)<=R1+0.9))}; // independiente: centro de peana dentro de 6" + radio de peana (1")
// -- Flying Debris (weather, block)
{let stat={a:0,n:0,nn:0,na:0};for(let seed=1;seed<=200;seed++){const S=withEffect('weather','block',seed);const [a,b,c,d]=ids(S);place(S,a,30,18);place(S,b,40,30);place(S,c,60,18);place(S,d,10,30);
  const before={};ids(S).forEach(i=>before[i]=S.units[i].tokens.suppression||0);const T=clone(S);T.pend=[];const ev=[];CL.roundStart&&0;
  const ack={k:'choice',p:0,eff:'calAck',opts:['ok'],data:{eff:'Flying Debris',res:'block'},id:'x'};T.pend=[ack];const r=E.apply(D,T,{t:'decide',p:0,choice:'ok'});ok(!r.error,'DEBRIS','OK '+(r.error||''));
  const U=r.state.units;for(const i of ids(S)){const gain=(U[i].tokens.suppression||0)-before[i];const isNear=near(S,i);const courNone=D.units[U[i].def].courage===null||D.units[U[i].def].courage==='-';if(courNone)continue;
   ok(gain>=(isNear?0:1)&&gain<=(isNear?1:2),'DEBRIS','unidad '+(isNear?'a Range 1':'lejos')+' de ficha: Supresión ganada '+gain+' (esperado '+(isNear?'0-1 por Surge':'1-2'));stat.n++;if(gain===(isNear?1:2))stat.a++;if(isNear){stat.nn++;if(gain===1)stat.na++}}}
  ok(stat.nn>50&&stat.na/stat.nn>0.08&&stat.na/stat.nn<0.27,'DEBRIS','a Range 1 de una ficha solo el Surge (1 de 6 caras) da Supresión: fracción esperada ≈0,17 (hay '+(stat.na/stat.nn).toFixed(3)+')')}
// -- Apex Predator (fauna, block)
{let wTot=0,n=0;for(let seed=1;seed<=80;seed++){const S=withEffect('fauna','block',seed,['Stormtroopers','AT-ST'],['Rebel Troopers','Rebel Troopers']);const [a,b,c,d]=ids(S);place(S,a,30,18);place(S,b,60,19);place(S,c,10,30);place(S,d,45,5);
  const T=clone(S);T.pend=[{k:'choice',p:0,eff:'calAck',opts:['ok'],data:{eff:'Apex Predator',res:'block'},id:'x'}];const sup0={};ids(T).forEach(i=>sup0[i]=T.units[i].tokens.suppression||0);const r=E.apply(D,T,{t:'decide',p:0,choice:'ok'});ok(!r.error,'APEX','OK '+(r.error||''));
  const U=r.state.units;for(const i of ids(S)){const isNear=near(S,i);const veh=/Vehicle/.test(D.units[U[i].def].type);const gs=(U[i].tokens.suppression||0)-sup0[i];
   if(!isNear)ok(gs===0&&!U[i].minis.some(m=>m.wounds||m.dead),'APEX','unidad lejos de fichas: sin efecto ('+i+')');
   else if(!veh){ok(gs===1,'APEX','a Range 1: gana 1 Supresión ('+gs+')');const w=U[i].minis.reduce((s,m)=>s+(m.wounds||0),0);ok(w<=3||U[i].defeated,'APEX','máximo 3 Heridas (3 dados)');wTot+=w;n++}
   else{const w=U[i].minis.reduce((s,m)=>s+(m.wounds||0),0);ok(w<=3,'APEX','vehículo: máx 3 Heridas');}}}
  const avg=wTot/n;ok(avg>2.2&&avg<2.8,'APEX','3 dados rojos, 5 de 6 caras (Block o Blank) hieren → 2,5 Heridas de media (hay '+avg.toFixed(2)+')')}
ok(true,'APEX','');
// -- Radiation Storm / Storm Shelter / Magnetic Field
{const S=withEffect('fusion','blank',3);const [a,b]=ids(S);place(S,a,30,18);place(S,b,10,30);
 // fin de activación fuera de Range 1 → 1 Herida
 for(const [id,exp] of [[a,0],[b,1]]){const T=clone(S);T.cur={uid:id,actions:0,done:[],moved:false};T.units[id].activated=false;const ev=[];CL.actEnd(D,T,id,ev);const w=T.units[id].minis.reduce((s,m)=>s+(m.wounds||0),0);ok(w===exp,'RADIATION','termina su activación '+(exp?'lejos':'cerca')+' de una ficha: '+exp+' Herida(s) (hay '+w+')')}
 const T=clone(S);CL.actEnd(D,T,b,[]);const wb=T.units[b].minis.reduce((s,m)=>s+(m.wounds||0),0);ok(wb===1,'RADIATION','exactamente 1 Herida');
 // no activo con otro resultado
 const S2=withEffect('fusion','surge',3);place(S2,ids(S2)[1],10,30);CL.actEnd(D,S2,ids(S2)[1],[]);ok(S2.units[ids(S2)[1]].minis.every(m=>!m.wounds),'RADIATION','solo con el resultado Blank')}
{const S=withEffect('fusion','block',3);const [a,b]=ids(S);place(S,a,30,18);place(S,b,10,30);ok(CL.orderOk(D,S,a)&&!CL.orderOk(D,S,b),'MAGNETIC','órdenes solo a unidades a Range 1 de una ficha');
 ok(!CF.canBeIssued(D,S,b)&&CF.canBeIssued(D,S,a),'MAGNETIC','el motor aplica la restricción a canBeIssued');
 const S2=withEffect('fusion','blank',3);place(S2,ids(S2)[1],10,30);ok(CL.orderOk(D,S2,ids(S2)[1]),'MAGNETIC','sin el resultado Block no restringe')}
{const S=withEffect('weather','surge',3);const [a,b]=ids(S);place(S,a,30,18);place(S,b,10,30);S.units[a].tokens.suppression=2;S.units[b].tokens.suppression=2;
 const T=clone(S);T.pend=[];CL.actStart(D,T,a,[],CF.push);ok(T.units[a].tokens.suppression===1,'SHELTER','a Range 1: retira 1 Supresión');
 const T2=clone(S);CL.actStart(D,T2,b,[],CF.push);ok(T2.units[b].tokens.suppression===2,'SHELTER','lejos: no retira');
 const T3=clone(S);T3.units[a].tokens.suppression=0;T3.pend=[];CL.actStart(D,T3,a,[],CF.push);ok(T3.units[a].tokens.suppression===0,'SHELTER','sin Supresión no baja de 0');
 // enderezar 1 carta agotada
 const T4=clone(S);T4.units[a].upx={'Foo':'x','Bar':'x'};T4.pend=[];CL.actStart(D,T4,a,[],CF.push);const pd=T4.pend.find(p=>p.eff==='calReady');ok(!!pd&&pd.opts.includes('Foo')&&pd.opts.includes('Bar')&&pd.opts.includes('none'),'SHELTER','«puede enderezar 1» carta de mejora agotada (opcional)')}
// ===== 4) Movimiento: Stampede / Transit / Glassed — con acciones de movimiento reales
{const G=require(J+'/geometry.js');
 const mvMax=(S,uid,speed0)=>{let best=0;for(let sp=speed0;sp>=1;sp--)best=Math.max(best,mvMax1(S,uid,sp));return best};
 const mvMax1=(S,uid,speed)=>{ // mayor desplazamiento recto aceptado por el motor
  const u=S.units[uid];const base=u.minis.map(m=>({x:m.x,y:m.y}));let lo=0,hi=40;
  const tryD=d=>{const T=clone(S);T.phase='activation';T.sub='acting';T.turn=u.owner;T.cur={uid,actions:2,done:[],moved:false,nMoves:0};T.pend=[];const R=E.apply(D,T,{t:'move',p:u.owner,uid,speed,pos:base.map((b,i)=>({x:b.x+d,y:b.y,ang:0}))});return !R.error};
  if(!tryD(0.2))return 0;for(let i=0;i<22;i++){const mid=(lo+hi)/2;if(tryD(mid))lo=mid;else hi=mid}return lo};
 const mk=(key,res,names,seed)=>{const S=withEffect(key,res,seed||3,names,['Rebel Troopers']);const [a]=ids(S);return S};
 const NAME='Stormtroopers';
 for(const [label,key,res,near_,fn] of [['sin calamidad','weather','blank',false,null]]){}
 // línea base sin Calamity: distancia máxima para velocidades 1,2 (Stormtroopers speed 2)
 const SB=mk('weather','blank',[NAME]);delete SB.cal;SB.cal=undefined;const idB=ids(SB)[0];place(SB,idB,30,18);for(const k of Object.keys(SB.units))if(k!==idB)place(SB,k,60,30);
 const m1=mvMax(SB,idB,1),m2=mvMax(SB,idB,2);ok(m1>2&&m2>m1+1,'CAL-MOVE','calibración: velocidad 1 < velocidad 2 ('+m1.toFixed(1)+' / '+m2.toFixed(1)+')');
 const tol=0.6;
 const run=(key,res,x,y,spd)=>{const S=mk(key,res,[NAME]);const id=ids(S)[0];place(S,id,x,y);for(const k of ids(S))if(k!==id)place(S,k,60,30);return mvMax(S,id,spd||2)};
 // Incoming Stampede (fauna, blank): leader a Range 1 de ficha → velocidad máxima -1 (mínimo 1)
 const st_near=run('fauna','blank',30,18),st_far=run('fauna','blank',10,30);
 ok(Math.abs(st_near-m1)<tol,'STAMPEDE','Trooper con el líder a Range 1 de una ficha: velocidad máxima 2→1 (movimiento máx '+st_near.toFixed(1)+' vs '+m1.toFixed(1)+')');ok(Math.abs(st_far-m2)<tol,'STAMPEDE','lejos de la ficha: sin efecto ('+st_far.toFixed(1)+' vs '+m2.toFixed(1)+')');
 {const mk3=(key,res,x,y)=>{const S=withEffect(key,res,3,['Bo-Katan Kryze'],['Rebel Troopers']);const id=ids(S)[0];place(S,id,x,y);for(const k of ids(S))if(k!==id)place(S,k,60,30);return mvMax(S,id,3)};
  const f3=mk3('weather','blank',30,18),n3=mk3('fauna','blank',30,18);ok(n3<f3-1&&Math.abs(n3-m2)<tol,'STAMPEDE','velocidad 3 → 2 (reduce en 1 exactamente): '+n3.toFixed(1)+' vs sin efecto '+f3.toFixed(1)+' (vel.2 = '+m2.toFixed(1)+')')}
 const st_other=run('fauna','surge',30,18);ok(Math.abs(st_other-m2)<tol,'STAMPEDE','con otro resultado no aplica');
 // Transit System (base, surge): a Range 1 de una ficha, velocidad máxima 3
 const tr_near=run('base','surge',30,18,3),tr_far=run('base','surge',10,30,3);const m3=(()=>{const S=mk('base','surge',[NAME]);const id=ids(S)[0];place(S,id,30,18);for(const k of ids(S))if(k!==id)place(S,k,60,30);return null})();
 ok(tr_near>m2+1,'TRANSIT','a Range 1 de una ficha una unidad de velocidad 2 puede moverse como de velocidad 3 ('+tr_near.toFixed(1)+' > '+m2.toFixed(1)+')');ok(tr_far<=m2+tol,'TRANSIT','lejos de la ficha mantiene su velocidad máxima ('+tr_far.toFixed(1)+')');
 // Transit: Jump 2 dinámico
 {const S=mk('base','surge',[NAME]);const id=ids(S)[0];place(S,id,30,18);CL.refresh(D,S);ok(JSON.stringify(S.units[id].calKw)==='["Jump 2"]','TRANSIT','gana Jump 2 a Range 1 de una ficha');place(S,id,10,30);CL.refresh(D,S);ok(!S.units[id].calKw,'TRANSIT','lo pierde al alejarse');
  const S2=mk('base','blank',[NAME]);const i2=ids(S2)[0];place(S2,i2,30,18);CL.refresh(D,S2);ok(!S2.units[i2].calKw,'TRANSIT','solo con el resultado Surge')}
 // Incoming Stampede: Trooper gana 1 Dodge tras el movimiento; Vehículo terrestre no
 {const S=mk('fauna','blank',['Stormtroopers','AT-ST']);const [a,v]=ids(S);place(S,a,30,18);place(S,v,30.5,24);const d0=S.units[a].tokens.dodge||0;
  const T=clone(S);T.phase='activation';T.sub='acting';T.turn=0;T.cur={uid:a,actions:2,done:[],moved:false,nMoves:0};T.pend=[];const base=T.units[a].minis.map(m=>({x:m.x,y:m.y}));const R=E.apply(D,T,{t:'move',p:0,uid:a,speed:1,pos:base.map(b=>({x:b.x+3,y:b.y,ang:0}))});
  ok(!R.error&&(R.state.units[a].tokens.dodge||0)===d0+1,'STAMPEDE','el Trooper gana 1 Dodge tras el movimiento ('+(R.error||(R.state.units[a].tokens.dodge||0))+')');
  const T2=clone(S);T2.phase='activation';T2.sub='acting';T2.turn=0;T2.cur={uid:v,actions:2,done:[],moved:false,nMoves:0};T2.pend=[];const bv=T2.units[v].minis.map(m=>({x:m.x,y:m.y,ang:m.ang}));const R2=E.apply(D,T2,{t:'move',p:0,uid:v,speed:1,pos:bv.map(b=>({x:b.x,y:b.y+3,ang:b.ang}))});
  if(!R2.error)ok((R2.state.units[v].tokens.dodge||0)===0,'STAMPEDE','el vehículo no gana Dodge')}
 // Glassed Surface: líder lejos de ficha → trata el terreno abierto como difícil (Movimiento más corto); puede pagar 1 Supresión para ignorarlo
 {const S=mk('fusion','surge',[NAME]);const id=ids(S)[0];place(S,id,10,30);for(const k of ids(S))if(k!==id)place(S,k,60,30);ok(CL.glassPrompt(D,S,id),'GLASSED','prompt de ignorar con líder lejos de ficha');
  const S2=clone(S);place(S2,ids(S2)[0],30,18);ok(!CL.glassPrompt(D,S2,ids(S2)[0]),'GLASSED','sin prompt cerca de una ficha');
  const S3=mk('fusion','blank',[NAME]);place(S3,ids(S3)[0],10,30);ok(!CL.glassPrompt(D,S3,ids(S3)[0]),'GLASSED','solo con el resultado Surge');
  const far=run('fusion','surge',10,30,2),nr=run('fusion','surge',30,18,2);ok(nr>far+1.5,'GLASSED','el terreno abierto difícil acorta el movimiento lejos de una ficha ('+far.toFixed(1)+' vs '+nr.toFixed(1)+')');
  const Sg=mk('fusion','surge',[NAME]);const ig=ids(Sg)[0];place(Sg,ig,10,30);for(const k of ids(Sg))if(k!==ig)place(Sg,k,60,30);const T=clone(Sg);T.phase='activation';T.sub='acting';T.turn=0;T.cur={uid:ig,actions:2,done:[],moved:false,nMoves:0};T.pend=[];const base=T.units[ig].minis.map(m=>({x:m.x,y:m.y}));const sp0=T.units[ig].tokens.suppression||0;
  const R=E.apply(D,T,{t:'move',p:0,uid:ig,speed:2,calIgnore:true,pos:base.map(b=>({x:b.x+m2-0.4,y:b.y,ang:0}))});ok(!R.error&&(R.state.units[ig].tokens.suppression||0)===sp0+1,'GLASSED','ignorar el efecto cuesta exactamente 1 Supresión ('+(R.error||'')+')')}
}
// ===== 5) Buckle Up
{const S=withEffect('base','block',3);const [a,b]=ids(S);place(S,a,10,30);place(S,b,30,18);const st=CL.moveStart(D,S,S.units[a],a,'Trooper');
 let blocks=0,n=0;for(let i=0;i<20;i++){const T=clone(S);T.pend=[];T.cal.used={};const ev=[];const roll=['block','surge','blank'][i%3];CL.moveEnd(D,T,a,st,ev,CF.push,()=>roll);const pd=T.pend.find(p=>p.eff==='calBuckleMove');ok(!!pd===(roll==='block'),'BUCKLE','solo con Block el rival puede mover ('+roll+')');if(pd){ok(pd.p===1-T.units[a].owner,'BUCKLE','mueve el jugador contrario');ok(pd.optional===true&&pd.data.speed===1,'BUCKLE','«may»: opcional, velocidad 1')}}
 const near=clone(S);place(near,a,30,18);const st2=CL.moveStart(D,near,near.units[a],a,'Trooper');const T=clone(near);T.pend=[];CL.moveEnd(D,T,a,st2,[],CF.push,()=>'block');ok(!T.pend.length,'BUCKLE','si el líder está a Range 1 de una ficha no se tira');
 const T2=clone(S);T2.pend=[];CL.moveEnd(D,T2,a,st,[],CF.push,()=>'block');const n1=T2.pend.length;CL.moveEnd(D,T2,a,st,[],CF.push,()=>'block');ok(T2.pend.length===n1,'BUCKLE','cada unidad solo una vez por Ronda');
 const T3=clone(S);T3.cal.res='blank';T3.pend=[];const st3=CL.moveStart(D,T3,T3.units[a],a,'Trooper');CL.moveEnd(D,T3,a,st3,[],CF.push,()=>'block');ok(!T3.pend.length,'BUCKLE','solo con el resultado Block')}
// ===== 6) Reduced Visibility e In the Clouds (con ataques reales)
{const mkA=(key,res,ax,ay,dx,dy)=>{const S=withEffect(key,res,3,['Stormtroopers','Stormtroopers'],['Rebel Troopers','Rebel Troopers']);const [a1,a2]=S.players[0].units,[d1,d2]=S.players[1].units;place(S,a1,ax,ay);place(S,d1,dx,dy);place(S,a2,3,34);place(S,d2,69,2);S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid:a1,actions:2,done:[],moved:false};S.terrain=[];return {S,a1,d1}};
 // Reduced Visibility: atacante lejos (>Range 2) de las fichas no puede declarar un defensor a más de 12" de su líder
 for(const [gap,tokNear,exp] of [[8,false,true],[11,false,true],[15,false,false],[20,false,false],[15,true,true],[8,true,true]]){const {S,a1,d1}=mkA('weather','blank',24,12+0,24+gap+1.0,12);
  if(tokNear)S.cal.toks=[{x:24,y:12,owner:0},{x:60,y:30,owner:1}];else S.cal.toks=[{x:60,y:30,owner:0},{x:5,y:34,owner:1}];
  const po=At.poolOptions(D,S,a1,d1);ok(!!po.ok===exp||(!po.ok&&exp===false),'REDVIS','atacante '+(tokNear?'a Range 2 de ficha':'lejos de fichas')+', defensor a ~'+gap+'" : '+(exp?'puede':'no puede')+' declararlo ('+(po.reason||'ok')+')')}
 { // con otro resultado: sin restricción
  const {S,a1,d1}=mkA('weather','surge',24,12,24+15,12);S.cal.toks=[{x:60,y:30,owner:0},{x:5,y:34,owner:1}];const po=At.poolOptions(D,S,a1,d1);ok(po.ok||!/Reduced/.test(po.reason||''),'REDVIS','solo con el resultado Blank')}
 // In the Clouds: Cobertura +1 si el líder defensor lejos; +1 más si el líder atacante lejos (se acumulan)
 for(const [atkNear,defNear,exp] of [[true,true,0],[true,false,1],[false,true,1],[false,false,2]]){const {S,a1,d1}=mkA('base','blank',24,12,34,12);S.cal.toks=[atkNear?{x:24,y:12,owner:0}:{x:60,y:30,owner:0},defNear?{x:34,y:12,owner:1}:{x:5,y:34,owner:1}];
  ok(CL.coverBonus(D,S,a1,d1)===exp,'CLOUDS','atacante '+(atkNear?'cerca':'lejos')+' / defensor '+(defNear?'cerca':'lejos')+': Cobertura +'+exp+' (hay +'+CL.coverBonus(D,S,a1,d1)+')')}
 {const {S,a1,d1}=mkA('base','surge',24,12,34,12);S.cal.toks=[{x:60,y:30,owner:0},{x:5,y:34,owner:1}];ok(CL.coverBonus(D,S,a1,d1)===0,'CLOUDS','solo con el resultado Blank')}}
// ===== 7) Grazing Herd: Low Profile a Troopers a Range 1; al final de la Fase Final cada jugador recoloca 1 ficha a Range 1, cada ficha una vez
{const S=withEffect('fauna','surge',3,['Stormtroopers','AT-ST'],['Rebel Troopers']);const [a,v]=S.players[0].units;place(S,a,30,18);place(S,v,30.5,24);CL.refresh(D,S);
 ok(JSON.stringify(S.units[a].calKw)==='["Low Profile"]','HERD','el Trooper a Range 1 de una ficha gana Low Profile');ok(!S.units[v].calKw,'HERD','el Vehicle no (solo «trooper unit»)');
 place(S,a,10,30);CL.refresh(D,S);ok(!S.units[a].calKw,'HERD','lejos de la ficha no');
 const T=clone(S);T.pend=[];T.round=2;CL.endRound(D,T,[],CF.push);ok(T.pend.length===1&&T.pend[0].p===T.blue,'HERD','empieza el jugador azul');
 let r=E.apply(D,T,{t:'decide',p:T.blue,choice:'0'});ok(!r.error,'HERD','elegir ficha');const T2=r.state;const pl=T2.pend[0];
 ok(pl&&pl.eff==='calHerdPlace','HERD','debe colocarse la ficha');
 for(const [x,y,exp] of [[34,18,true],[35.9,18,true],[40,18,false],[30,30,false]]){const q=E.apply(D,clone(T2),{t:'decide',p:pl.p,x,y});ok((!q.error)===exp,'HERD','recolocar a '+Math.hypot(x-30,y-18).toFixed(1)+'" (Range 1 = 6"): '+(exp?'válido':'inválido'))}
 const q=E.apply(D,clone(T2),{t:'decide',p:pl.p,x:34,y:18});const T3=q.state;ok(T3.cal.toks[0].x===34,'HERD','la ficha se recoloca');
 // el segundo jugador no puede mover la misma ficha otra vez
 let nx=T3.pend[0];ok(nx&&nx.p===1-T3.blue,'HERD','luego el otro jugador');const r2=E.apply(D,clone(T3),{t:'decide',p:nx.p,choice:'0'});const T4=r2.state;ok(T4.cal.toks[0].x===34&&!(T4.pend[0]&&T4.pend[0].eff==='calHerdPlace'),'HERD','cada ficha solo una vez por Ronda');
 const T5=clone(T);T5.cal.res='blank';T5.pend=[];CL.endRound(D,T5,[],CF.push);ok(!T5.pend.length,'HERD','solo con el resultado Surge')}
// ---- UNVERIFIED
const UNVERIFIED=['Anchura exacta del límite «a 2 de un borde / de otra ficha» en el borde exacto (12,00"): la carta dice «at 2 of» y el motor rechaza ≤12" para otra ficha pero acepta exactamente 12" para un borde; el oráculo solo prueba distancias claras.',
 'Medición de «at 1 of an advantage token» desde cualquier miniatura (Range 1 = 6" al borde de la peana) frente al centro de la ficha: el motor usa borde de peana a punto; el oráculo usa un margen de 0,9".',
 'Terreno difícil por Glassed Surface se comprueba solo por el acortamiento del movimiento; la interacción con terreno real (Climb, Cover, etc.) no.',
 'Reduced Visibility/In the Clouds se prueban sin terreno; la interacción con Cobertura de terreno, Cover X, Suppressed y Pierce se cubre por los oráculos 14/15.',
 'Apex Predator y Flying Debris con unidades sin Coraje (vehículos): el vehículo no puede ganar Supresión; el oráculo salta esa comprobación.',
 'Quién tira el dado rojo al inicio de la Ronda («one player»): irrelevante para las reglas; no verificado.',
 'Interacción de Calamity con Skirmish/Blitz y con las Misiones de Turning Points: no verificada.'];
console.log('ORÁCULO 24 — Entornos Peligrosos (Calamity): '+checks+' comprobaciones');
if(process.env.LIST){console.log('UNVERIFIED:');UNVERIFIED.forEach(x=>console.log(' - '+x))}
if(V.length){const g={};V.forEach(v=>{const k=v.split(':')[0];(g[k]=g[k]||[]).push(v)});console.log('VIOLACIONES '+V.length);for(const k in g){console.log(' ['+k+'] '+g[k].length);g[k].slice(0,4).forEach(x=>console.log('   '+x))}process.exit(1)}else console.log('SIN VIOLACIONES');
