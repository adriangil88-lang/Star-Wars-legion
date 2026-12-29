// ORÁCULO 850 (UPACT: Agent Kallus, Wedge Antilles Pivot, Din's Amban Rifle)
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),CF=require(J+'cardfx.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let seed=13572468;const rnd=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
const CC=require(J+'cardcmd.js');
const FAC={EMPIRE:'Empire',REBEL:'Rebel',REPUBLIC:'Republic',SEPARATIST:'Separatist'};
const facOf=i=>FAC[String(D.units[i].faction).toUpperCase()]||'Empire';
const cmd=n=>D.commands.find(c=>c.name===n);
// parser INDEPENDIENTE del texto de la carta
const parse=c=>{const t=c.txt||c.text||'';const o={tok:{},kw:[],only:null,perAlly:false,perDef:false};
 const m=/When an? (allied )?(Trooper |Vehicle )?unit is issued an Order with this card/i.exec(t);o.only=m&&m[2]?m[2].trim().toLowerCase():null;
 const per=/for each other allied unit within Range 1/i.test(t),perD=/for each of your opponent's defeated units/i.test(t);o.perAlly=per;o.perDef=perD;
 for(const x of t.matchAll(/(\d) (Dodge|Aim|Standby|Surge|Observation) tokens?/gi))o.tok[x[2].toLowerCase()]=+x[1];
 const g=/gains ([A-Z0-9 ]+?(?: and [A-Z0-9 ]+?)?) this Round/.exec(t);if(g&&/[A-Z]{4}/.test(g[1]))o.kw=g[1].split(' and ').map(s=>s.trim().toLowerCase());
 o.nimbleAll=/Allied Vehicle units gain Nimble this Round/i.test(t);return o};
const mkG=(id,nAllies,nEnemy)=>{const units=[];for(let k=0;k<1+nAllies;k++)units.push({id});const S=E.newGame(D,[{faction:facOf(id),units,hand:[]},{faction:'Rebel',units:Array.from({length:nEnemy||1},()=>({id:7})),hand:[]}],3,{});S.format='standard';S.round=2;S.adv=[null,null];
 S.players[0].units.forEach((uid,k)=>{const U=S.units[uid];U.minis.forEach((m,i)=>{m.x=20+k*(+process.env.GAP||3);m.y=20+i*1.2;m.ang=Math.PI/2;m.dead=false});U.deployed=true});
 S.players[1].units.forEach((uid,k)=>{const U=S.units[uid];U.minis.forEach((m,i)=>{m.x=70+k*3;m.y=5+i;m.dead=false});U.deployed=true});return S};
const issue=(S,card,uid)=>{const ev=[];CC.onIssue(D,S,{rnd:Math.random},0,card,[uid],ev);return ev};
const kwHas=(U,k)=>[...(U.kwAdd||[]),...(U.kwRound||[])].some(x=>String(x).toLowerCase().startsWith(k));

const nm=n=>D.units.findIndex(u=>u.name===n&&!u.dup_of);
const cardOf=n=>D.commands.find(c=>c.name===n);
const near=(S,Z)=>S.units[Z].minis.forEach((m,i)=>{m.x=20;m.y=21.06+i*1.2});
// ataque real genérico: atacante propietario 0, defensor propietario 1; setup(S,X,Z) ajusta estado; devuelve eventos
const attack=(seed,aId,dId,fa,fd,setup)=>{const S=E.newGame(D,[{faction:fa,units:[{id:aId}].concat(global.EXTRA!=null?[{id:global.EXTRA}]:[]),hand:[]},{faction:fd,units:[{id:dId}],hand:[]}],seed,{});S.format='standard';S.round=2;S.adv=[null,null];
 const X=S.players[0].units[0],Z=S.players[1].units[0];S.units[X].minis.forEach((m,i)=>{m.x=20;m.y=20+i*1.2;m.ang=Math.PI/2;m.dead=false});S.units[Z].minis.forEach((m,i)=>{m.x=20;m.y=30+i*1.2;m.ang=-Math.PI/2;m.dead=false});if(global.EXTRA!=null){const Y=S.players[0].units[1];S.units[Y].minis.forEach((m,i)=>{m.x=26;m.y=20+i*1.2;m.dead=false});S.units[Y].deployed=true}S.units[X].deployed=S.units[Z].deployed=true;
 setup&&setup(S,X,Z);S.phase='activation';S.sub='acting';S.turn=0;S.lastPass=[false,false];S.units[X].order={rank:'Corps',faceup:true};S.cur={uid:X,actions:2,done:[],suppressed:false,needRally:false};
 const ch=AT.autoChoices(D,S,X,Z,true);if(!ch||!ch.length){const po=AT.poolOptions(D,S,X,Z,true);return {noch:true,reason:String((po&&po.reason)||''),S,X,Z}}let r=E.apply(D,S,{t:'attack',p:0,uid:X,target:Z,choices:ch});if(r.error)return {err:r.error,S,X,Z};let S2=r.state,g=0,evs=(r.events||[]).slice();
 while(S2.pend&&S2.pend.length&&g++<12){const pd=S2.pend[0];r=E.apply(D,S2,{t:'decide',p:pd.p,choice:pd.opts&&(global.PICKUSE&&pd.opts.includes('use')?'use':pd.opts[pd.opts.length-1]),uids:pd.cand?pd.cand.slice(0,pd.min||0):undefined});if(r.error)break;S2=r.state;evs.push(...(r.events||[]))}
 return {S:S2,evs,X,Z,roll:(evs.find(e=>e.t==='roll')||{dice:[]}).dice.length,def:(evs.find(e=>e.t==='defense')||{dice:[]}).dice.length}};

const ui=n=>nm(n),ci=n=>cardOf(n).i;
const mk=(fac,us,hand)=>({faction:fac,units:us.map(n=>({id:typeof n==='number'?n:ui(n)})),hand:hand||[]});
const AT=require(J+'attack.js');
const ukw=(S,uid)=>AT.ukw(D,S.units[uid]).map(String);
const hasKw=(S,uid,k)=>ukw(S,uid).some(x=>x.toLowerCase().startsWith(k.toLowerCase()));
const sp=(S,uid)=>{try{return AT.speedOf?E.speedOf(D,S.units[uid]):null}catch(e){return null}};
const place=(S,uid,x,y)=>S.units[uid].minis.forEach((m,i)=>{m.x=x;m.y=y+i*1.2;m.dead=false});
const game=(names,card,fac)=>{const S=E.newGame(D,[mk(fac,names,card?[ci(card)]:[]),mk('Rebel',['Rebel Troopers'])],7,{});S.format='standard';S.round=2;S.adv=[null,null];for(const id of Object.keys(S.units))S.units[id].deployed=true;
 S.players[0].units.forEach((u,k)=>S.units[u].minis.forEach((m,i)=>{m.x=20+k*8;m.y=20+i*1.2;m.dead=false}));S.players[1].units.forEach(u=>S.units[u].minis.forEach((m,i)=>{m.x=20;m.y=55+i*1.2;m.dead=false}));
 if(card){S.players[0].played=ci(card);S.players[0].hand=S.players[0].hand.filter(x=>x!==ci(card))}return S};
const activate=(S,uid,rank)=>{S.phase='activation';S.sub='choose';S.turn=0;S.lastPass=[false,false];S.units[uid].order={rank:rank||'Corps',faceup:true};return E.apply(D,S,{t:'activate',p:0,uid})};
const up=n=>D.upgrades.findIndex(u=>u.name===n);
const sp2=(S,uid)=>E.speedOf(D,S.units[uid]);
const act=(S,uid,rank)=>{S.phase='activation';S.sub='choose';S.turn=0;S.lastPass=[false,false];S.units[uid].order={rank:rank||'Corps',faceup:true};return E.apply(D,S,{t:'activate',p:0,uid})};
const g2=(unitName,ups,card)=>{const S=E.newGame(D,[{faction:facOf(nm(unitName)),units:[{id:nm(unitName),upgrades:ups}],hand:card?[cardOf(card).i]:[]},mk('Rebel',['Rebel Troopers'])],7,{});S.format='standard';S.round=2;S.adv=[null,null];for(const id of Object.keys(S.units))S.units[id].deployed=true;
 S.players[0].units.forEach((u,k)=>place(S,u,20+k*8,20));place(S,S.players[1].units[0],20,55);S.units[S.players[1].units[0]].order={rank:'Corps',faceup:true};if(card)S.players[0].played=cardOf(card).i;return S};
const resolve=(S,r,ch)=>{let g=0;while(r&&r.state&&r.state.pend&&r.state.pend.length&&g++<6){const pd=r.state.pend[0];r=E.apply(D,r.state,{t:'decide',p:pd.p,choice:ch&&pd.opts&&pd.opts.includes(ch)?ch:(pd.opts&&pd.opts[0])})}return r};



// juego con N aliadas (nombre, mejoras) y enemigos en posiciones dadas
const g3=(allies,enemies,fac)=>{const S=E.newGame(D,[{faction:fac,units:allies.map(a=>({id:typeof a[0]==='number'?a[0]:nm(a[0]),upgrades:(a[1]||[]).map(up)})),hand:[]},{faction:'Rebel',units:enemies.map(e=>({id:nm('Rebel Troopers')})),hand:[]}],(global.GSEED||7),{});S.format='standard';S.round=2;S.adv=[null,null];
 for(const id of Object.keys(S.units))S.units[id].deployed=true;S.players[0].units.forEach((u,k)=>place(S,u,20+(k>0?+(allies[0][2]||0):0),20));enemies.forEach((e,k)=>{const u=S.players[1].units[k];place(S,u,e[0],e[1]);S.units[u].order={rank:'Corps',faceup:true}});return S};
const popAll=(r,pick)=>{let g=0;while(r&&r.state&&r.state.pend&&r.state.pend.length&&g++<8){const pd=r.state.pend[0];const o=pd.opts||[];const ch=pick(pd,o);r=E.apply(D,r.state,pd.k==='place'?{t:'decide',p:pd.p,skip:true}:pd.cand?{t:'decide',p:pd.p,uids:ch}:{t:'decide',p:pd.p,choice:ch});if(r.error)break}return r};
const start=(S,uid)=>{let r=act(S,uid,'Corps');if(r.error)return null;r=resolve(S,r,'skip');return r.state||S};





const g5=(allies,enemies,card,fac)=>{const S=E.newGame(D,[{faction:fac||'Rebel',units:allies.map(a=>({id:a[0]})),hand:[]},{faction:'Empire',units:enemies.map(e=>({id:e[0]})),hand:[]}],7,{});S.format='standard';S.round=2;S.adv=[null,null];for(const id of Object.keys(S.units))S.units[id].deployed=true;
 S.players[0].units.forEach((u,k)=>place(S,u,20+allies[k][1],20+allies[k][2]));S.players[1].units.forEach((u,k)=>{place(S,u,20+enemies[k][1],20+enemies[k][2]);S.units[u].tokens.suppression=enemies[k][3]||0;S.units[u].order={rank:'Corps',faceup:true}});
 S.players[0].played=cardOf(card).i;return S};
const stormId=nm('Stormtroopers');const vaderId=74,leiaE=nm('Darth Vader');


// juego: aliadas P0 (ids) con la carta jugada; enemigos P1 (ids)
const gm=(fac0,a,card,fac1,e,secs)=>{const S=E.newGame(D,[{faction:fac0,units:a.map(id=>({id})),hand:card?[cardOf(card).i]:[]},{faction:fac1,units:e.map(id=>({id})),hand:[]}],7,{});S.format='standard';S.round=2;S.adv=[null,null];for(const id of Object.keys(S.units))S.units[id].deployed=true;
 S.players[0].units.forEach((u,k)=>place(S,u,20,20+k*10));S.players[1].units.forEach((u,k)=>place(S,u,60,20+k*10));if(card){S.players[0].played=cardOf(card).i;S.players[0].hand=S.players[0].hand.filter(x=>x!==cardOf(card).i)}return S};
// --- Delaying Tactics: el rival elige entre sus unidades NO Comandante con Orden faceup
{const S=gm('Rebel',[47],'Delaying Tactics','Empire',[74,103,99,103,53]);const [cmd,c1,sf,c2,op]=S.players[1].units;
 S.units[cmd].order={rank:'Commander',faceup:true};S.units[c1].order={rank:'Corps',faceup:true};S.units[sf].order={rank:'Special Forces',faceup:true};S.units[c2].order={rank:'Corps',faceup:false};S.units[op].order={rank:'Operative',faceup:true};S.pend=[];
 const ev=[];CC.actStart(D,S,{rnd:()=>0.5},ev);tick('dt');const pd=S.pend&&S.pend[0];chk('Delaying: se abre elección del rival',!!pd&&pd.p===1);
 if(pd){const cs=pd.cand.slice().sort();chk('Delaying: candidatos = faceup no Comandante ('+JSON.stringify(cs)+')',JSON.stringify(cs)===JSON.stringify([c1,sf,op].sort()));
  const pool0=S.players[1].pool.length;const r=E.apply(D,S,{t:'decide',p:1,uids:[sf]});const S2=r.state||S;chk('Delaying: la Orden vuelve a la reserva ('+pool0+'→'+S2.players[1].pool.length+')',S2.players[1].pool.length===pool0+1&&S2.units[sf].order===null);
  chk('Delaying: solo 1 unidad afectada',S2.units[c1].order&&S2.units[op].order&&S2.units[cmd].order)}}
// sin candidatos (solo Comandante faceup) no hay elección
{const S=gm('Rebel',[47],'Delaying Tactics','Empire',[74]);S.units[S.players[1].units[0]].order={rank:'Commander',faceup:true};S.pend=[];CC.actStart(D,S,{rnd:()=>0.5},[]);tick('dt');chk('Delaying: solo Comandante → sin elección',!(S.pend&&S.pend.length))}
// --- New Ways To Motivate Them
{const S=gm('Empire',[103,74,19,84],'New Ways To Motivate Them','Rebel',[47]);const [tr,vad,veh,sno]=S.players[0].units;
 const offer=uid=>{const T=JSON.parse(JSON.stringify(S));T.pend=[];T.cur={uid,actions:2,done:[]};CC.onAct(D,T,{rnd:()=>0.5},uid,'start',[]);return T.pend&&T.pend.length?T.pend[0]:null};
 S.units[tr].order={rank:'Corps',faceup:true};S.units[vad].order={rank:'Commander',faceup:true};S.units[veh].order={rank:'Corps',faceup:true};S.units[sno].order={rank:'Corps',faceup:false};tick('nw');
 const p1=offer(tr);chk('NewWays: Trooper con Orden faceup ofrece Herida opcional ('+(p1&&p1.opts)+')',!!p1&&p1.opts.includes('woundAct')&&p1.opts.includes('skip'));
 chk('NewWays: Darth Vader (74) no la ofrece',!offer(vad));chk('NewWays: Vehículo no la ofrece',!offer(veh));chk('NewWays: Orden facedown no la ofrece',!offer(sno));
 const Vb=S.units[S.players[0].units[1]];
 // Darth Vader Operative (107) tampoco
 const S2=gm('Empire',[107],'New Ways To Motivate Them','Rebel',[47]);const v2=S2.players[0].units[0];S2.units[v2].order={rank:'Operative',faceup:true};S2.pend=[];S2.cur={uid:v2,actions:2,done:[]};CC.onAct(D,S2,{rnd:()=>0.5},v2,'start',[]);chk('NewWays: Darth Vader Operative (107) tampoco',!(S2.pend&&S2.pend.length));
 // efecto en activación real: 1 Herida y 1 acción adicional
 const S3=gm('Empire',[103],'New Ways To Motivate Them','Rebel',[47]);const t3=S3.players[0].units[0];S3.units[S3.players[1].units[0]].order={rank:'Corps',faceup:true};
 const w0=S3.units[t3].minis.filter(m=>!m.dead).length;let r=act(S3,t3,'Corps');chk('NewWays real: pend de elección ('+(r.state&&r.state.pend&&r.state.pend[0]&&r.state.pend[0].opts)+')',!!(r.state&&r.state.pend&&r.state.pend[0]&&r.state.pend[0].opts.includes('woundAct')));
 if(r.state&&r.state.pend&&r.state.pend[0]){const A=r.state.cur.actions;const r2=E.apply(D,r.state,{t:'decide',p:0,choice:'woundAct'});const St=r2.state||r.state;chk('NewWays real: +1 acción ('+A+'→'+St.cur.actions+')',St.cur.actions===A+1);
  let St2=St,gg=0;while(St2.pend&&St2.pend.length&&gg++<4){const pw=St2.pend[0];const rw=E.apply(D,St2,pw.cand?{t:'decide',p:pw.p,uids:pw.cand.slice(0,pw.min||0)}:{t:'decide',p:pw.p,choice:pw.opts[0]});if(rw.error)break;St2=rw.state}const w1=St2.units[t3].minis.filter(m=>!m.dead).length;chk('NewWays real: sufre 1 Herida ('+w0+'→'+w1+' minis)',w1<w0||Attack_woundsOn(St2,t3)>0);
  const r3=E.apply(D,r.state,{t:'decide',p:0,choice:'skip'});const Ss=r3.state||r.state;chk('NewWays real: skip no cambia acciones ni Heridas',Ss.cur.actions===A&&Ss.units[t3].minis.filter(m=>!m.dead).length===w0)}}
function Attack_woundsOn(S,u){return AT.woundsOn?AT.woundsOn(S.units[u]):0}
// --- Trust Goes Both Ways: Jyn Inspire 2; Trooper no-Jyn gana Teamwork: Jyn Erso; Jyn y vehículos no
{const mkS=()=>{const S0=gm('Rebel',[58,47,19,1],'Trust Goes Both Ways','Empire',[103]);CC.onReveal(D,S0,{rnd:()=>0.5},[]);return S0};
 const S=mkS();const [jyn,rt,veh,cm]=S.players[0].units;tick('tg');
 const ev=[];
 const iss=(S_,u)=>{const e=[];CC.onIssue(D,S_,{rnd:Math.random},0,cardOf('Trust Goes Both Ways'),[u],e);return S_};
 const A=iss(mkS(),mkS().players[0].units[0]);
 const sA=mkS();const [jA,rA,vA,cA]=sA.players[0].units;
 CC.onIssue(D,sA,{rnd:Math.random},0,cardOf('Trust Goes Both Ways'),[rA],[]);chk('Trust: Trooper no-Jyn gana Teamwork: Jyn Erso ('+JSON.stringify(sA.units[rA].kwRound||sA.units[rA].kwAdd)+')',kwHas(sA.units[rA],'teamwork'));
 const sB=mkS();CC.onIssue(D,sB,{rnd:Math.random},0,cardOf('Trust Goes Both Ways'),[sB.players[0].units[0]],[]);chk('Trust: Jyn no gana Teamwork',!kwHas(sB.units[sB.players[0].units[0]],'teamwork'));
 const sC=mkS();CC.onIssue(D,sC,{rnd:Math.random},0,cardOf('Trust Goes Both Ways'),[sC.players[0].units[2]],[]);chk('Trust: vehículo no gana Teamwork',!kwHas(sC.units[sC.players[0].units[2]],'teamwork'));
 const sD=mkS();CC.onIssue(D,sD,{rnd:Math.random},0,cardOf('Trust Goes Both Ways'),[sD.players[0].units[3]],[]);chk('Trust: otro Trooper (Rebel Commandos) gana Teamwork',kwHas(sD.units[sD.players[0].units[3]],'teamwork'));
 const sE=mkS();const jj=sE.players[0].units[0];chk('Trust: Jyn gana Inspire 2 al revelar ('+ukw(sE,jj).filter(x=>/inspire/i.test(x))+')',hasKw(sE,jj,'inspire'))}
// --- We Must Wait and Watch (perm del jugador 1): unidad enemiga termina Activación → unidades aliadas cercanas
{const S=gm('Rebel',[47],null,'Empire',[103,103,103,103,103,103]);const [a,b,c,d,e,f]=S.players[1].units;const X=S.players[0].units[0];S.players[1].perm=[ci('We Must Wait and Watch')];
 place(S,X,40,40);place(S,a,40,46);place(S,b,40,50.5);place(S,c,40,54);place(S,d,40,80);place(S,e,40,47);place(S,f,40,61);S.units[d].order={rank:'Corps',faceup:true};
 S.units[e].tokens.suppression=1;S.pend=[];const ev=[];CC.actEndP(D,S,X,ev);tick('wm');const pd=S.pend&&S.pend[0];chk('WMWW: pregunta de descarte al terminar su Activación el enemigo',!!pd&&pd.eff==='wmwDiscard');
 if(pd){const r=E.apply(D,S,{t:'decide',p:1,choice:'use'});const S2=r.state||S;const p2=S2.pend&&S2.pend[0];chk('WMWW: elección de unidad aliada',!!p2&&p2.eff==='wmwPick');
  if(p2){const cs=p2.cand.slice().sort();const got=JSON.stringify(cs);
   chk('WMWW: candidatos cercanos no suprimidos a Range 2 ('+got+')',!cs.includes(d)&&cs.includes(a)&&cs.includes(b));
   chk('WMWW: unidad a >Range 2 (≈26") excluida',!cs.includes(d));chk('WMWW: unidad a ~15" (>Range 2) excluida',!cs.includes(f));
   chk('WMWW: unidad a ~10" desde la miniatura más cercana incluida',cs.includes(c));
   chk('WMWW: carta descartada de la perm',!(S2.players[1].perm||[]).includes(ci('We Must Wait and Watch')));
   /* Texto literal: "non-Suppressed or non-Panicked" = cumple si NO está Suppressed O NO está Panicked: solo queda excluida la unidad Panicked (que además es Suppressed). */
   chk('WMWW (texto literal «non-Suppressed or non-Panicked»): unidad Suppressed pero no Panicked incluida',cs.includes(e));
   {const S3=gm('Rebel',[47],null,'Empire',[103,103]);const [a3,e3]=S3.players[1].units;const X3=S3.players[0].units[0];S3.players[1].perm=[ci('We Must Wait and Watch')];place(S3,X3,40,40);place(S3,a3,40,46);place(S3,e3,40,47);S3.units[a3].tokens.suppression=30;S3.units[e3].tokens.suppression=1;S3.pend=[];CC.actEndP(D,S3,X3,[]);const r3=E.apply(D,S3,{t:'decide',p:1,choice:'use'});const p3=(r3.state||S3).pend&&(r3.state||S3).pend[0];const c3=p3&&p3.cand?p3.cand:[];
    chk('WMWW: unidad Panicked excluida y no Panicked incluida ('+c3+')',!c3.includes(a3)&&c3.includes(e3));tick('wm')}}}}
// solo una unidad aliada a ~15" (>Range 2): no se ofrece ni la pregunta
{const S=gm('Rebel',[47],null,'Empire',[103]);const a=S.players[1].units[0];S.players[1].perm=[ci('We Must Wait and Watch')];const X=S.players[0].units[0];place(S,X,40,40);place(S,a,40,61);S.pend=[];CC.actEndP(D,S,X,[]);tick('wm');chk('WMWW: sin unidad a Range 2 no hay pregunta',!(S.pend&&S.pend.length))}
console.log('ORÁCULO 855 (Delaying Tactics / New Ways To Motivate Them / Trust Goes Both Ways / We Must Wait and Watch): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,30).join('\n'):'SIN VIOLACIONES');