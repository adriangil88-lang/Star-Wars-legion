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
const start=(S,uid)=>{let r=act(S,uid,'Commander');if(r.error)return null;r=resolve(S,r,'skip');return r.state||S};





const g5=(allies,enemies,card,fac)=>{const S=E.newGame(D,[{faction:fac||'Rebel',units:allies.map(a=>({id:a[0]})),hand:[]},{faction:'Empire',units:enemies.map(e=>({id:e[0]})),hand:[]}],7,{});S.format='standard';S.round=2;S.adv=[null,null];for(const id of Object.keys(S.units))S.units[id].deployed=true;
 S.players[0].units.forEach((u,k)=>place(S,u,20+allies[k][1],20+allies[k][2]));S.players[1].units.forEach((u,k)=>{place(S,u,20+enemies[k][1],20+enemies[k][2]);S.units[u].tokens.suppression=enemies[k][3]||0;S.units[u].order={rank:'Corps',faceup:true}});
 S.players[0].played=cardOf(card).i;return S};
const stormId=nm('Stormtroopers');const vaderId=74,leiaE=nm('Darth Vader');



const gm=(fac0,a,card,fac1,e)=>{const S=E.newGame(D,[{faction:fac0,units:a.map(x=>typeof x==='number'?{id:x}:x),hand:card?[cardOf(card).i]:[]},{faction:fac1,units:e.map(id=>({id})),hand:[]}],7,{});S.format='standard';S.round=2;S.adv=[null,null];for(const id of Object.keys(S.units))S.units[id].deployed=true;
 S.players[0].units.forEach((u,k)=>place(S,u,20,20+k*10));S.players[1].units.forEach((u,k)=>place(S,u,60,20+k*10));if(card){S.players[0].played=cardOf(card).i;S.players[0].hand=S.players[0].hand.filter(x=>x!==cardOf(card).i)}return S};
const ID10=31,IDEN=64;
// --- Incapacitate: candidatos medidos desde el Seeker Droid (no desde Iden)
{const S=gm('Empire',[{id:IDEN,upgrades:[ID10]}],'Incapacitate','Rebel',[47,47,47,99,19]);const iden=S.players[0].units[0];const [eDroid,eIden,eFar,eSF,eVeh]=S.players[1].units;
 const dm=S.units[iden].minis.findIndex(m=>m.cp);tick('inc');chk('Incapacitate: existe la miniatura del ID10 ('+dm+')',dm>=0);
 if(dm>=0){S.units[iden].minis.forEach((m,i)=>{m.dead=false;if(i===dm){m.x=20;m.y=30}else{m.x=20;m.y=20}});
  place(S,eDroid,20,33.2);place(S,eIden,20,14);place(S,eFar,20,48);place(S,eSF,29.5,30);place(S,eVeh,15,30);
  for(const u of S.players[1].units)S.units[u].order={rank:'Corps',faceup:true};
  const a=E.ucardActions(D,S,iden).find(x=>x.name==='Incapacitate');chk('Incapacitate: acción libre ofrecida',!!a&&a.free!==false);
  if(a){const S1=start(S,iden);const r=E.apply(D,S1||S,{t:'ucard',p:0,uid:iden,name:'Incapacitate'});chk('Incapacitate: acción '+(r.error||''),!r.error);const pd=r.state&&r.state.pend&&r.state.pend[0];const cs=pd&&pd.cand?pd.cand.slice().sort():null;
   chk('Incapacitate: candidatos = a Range 1 del Droid ('+JSON.stringify(cs)+') excluye el cercano solo a Iden y los lejanos',!!cs&&cs.includes(eDroid)&&!cs.includes(eIden)&&!cs.includes(eFar)&&!cs.includes(eSF)&&!cs.includes(eVeh))}}}
// --- efecto de incapTgt
const eff=(mk)=>{const S=gm('Empire',[{id:IDEN,upgrades:[ID10]}],'Incapacitate','Rebel',[47,99,47,47]);const T=S.players[1].units;mk(S,T);const ev=[];return {S,T,ev}};
const run=(S,id,ev)=>CF.effects.incapTgt(D,S,{},{data:{card:'Incapacitate'}},{uids:[id]},ev);
{const {S,T,ev}=eff((S,T)=>{S.units[T[0]].order={rank:'Corps',faceup:true};S.units[T[0]].activated=false});run(S,T[0],ev);tick('inc');chk('Incapacitate: +3 Supresión',S.units[T[0]].tokens.suppression>=3);chk('Incapacitate: Corps no activado con Orden faceup → facedown',S.units[T[0]].order&&S.units[T[0]].order.faceup===false)}
{const {S,T,ev}=eff((S,T)=>{S.units[T[1]].order={rank:'Special Forces',faceup:true};S.units[T[1]].activated=false});run(S,T[1],ev);chk('Incapacitate: no Corps → +3 Supresión pero Orden sigue faceup',S.units[T[1]].tokens.suppression>=3&&S.units[T[1]].order.faceup===true)}
{const {S,T,ev}=eff((S,T)=>{S.units[T[2]].order={rank:'Corps',faceup:true};S.units[T[2]].activated=true});run(S,T[2],ev);chk('Incapacitate: Corps ya activado → Orden intacta',S.units[T[2]].order.faceup===true&&S.units[T[2]].tokens.suppression>=3)}
{const {S,T,ev}=eff((S,T)=>{S.units[T[3]].order=null;S.units[T[3]].activated=false;S.players[1].pool=['Corps','Special Forces']});run(S,T[3],ev);const n=S.players[1].pool.length;chk('Incapacitate: sin Orden → recibe Orden Corps facedown de la reserva (pool '+S.players[1].pool+')',S.units[T[3]].order&&S.units[T[3]].order.rank==='Corps'&&S.units[T[3]].order.faceup===false&&S.players[1].pool.length===1&&S.players[1].pool[0]==='Special Forces')}
{const {S,T,ev}=eff((S,T)=>{S.units[T[3]].order=null;S.units[T[3]].activated=false;S.players[1].pool=['Special Forces']});run(S,T[3],ev);chk('Incapacitate: sin ficha Corps en la reserva → no se asigna otra',S.units[T[3]].order===null&&S.players[1].pool.length===1)}
// --- Unseen Saboteur (Setup): candidatas = otra Trooper aliada ni Commander ni Operative
{const S=E.newGame(D,[{faction:'Rebel',units:[{id:59,upgrades:[71]},{id:47},{id:18},{id:44},{id:19},{id:1}],hand:[]},{faction:'Empire',units:[{id:103}],hand:[]}],7,{});S.format='standard';
 for(const id of Object.keys(S.units))S.units[id].deployed=true;S.players[0].units.forEach((u,k)=>place(S,u,20,20+k*8));S.pend=[];S.setupStage=1;
 const ev=[];CF.upSetup(D,S,{});tick('us');const pd=(S.pend||[]).find(x=>x.eff==='upSetupKw');chk('Unseen Saboteur: elección en Setup',!!pd);
 if(pd){const [ag,rt,off,cas,veh,cm]=S.players[0].units;const cs=pd.cand.slice().sort();chk('Unseen Saboteur: candidatas = Corps/Special Forces Trooper aliados ('+JSON.stringify(cs)+')',JSON.stringify(cs)===JSON.stringify([rt,cm].sort()));
  chk('Unseen Saboteur: excluye al Commander (Rebel Officer), Operative (Cassian), vehículo y a sí misma',!cs.includes(off)&&!cs.includes(cas)&&!cs.includes(veh)&&!cs.includes(ag))}
 const ag=S.players[0].units[0];chk('Unseen Saboteur: la propia unidad gana Low Profile y Prepared Position',hasKw(S,ag,'Low Profile')&&hasKw(S,ag,'Prepared Position'))}
console.log('ORÁCULO 856 (Incapacitate / Unseen Saboteur): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,30).join('\n'):'SIN VIOLACIONES');
