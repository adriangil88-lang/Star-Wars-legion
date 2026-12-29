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




const MI=require(J+'mission.js');
const mkM=()=>{const sp=[{faction:'Empire',units:[{id:103},{id:103}],hand:[]},{faction:'Rebel',units:[{id:47},{id:47}],hand:[]}];const S=E.newGame(D,sp,7,{mission:'tp:STAKE YOUR CLAIM',tpOwner:0,cards:false});S.format=S.format||'standard';Object.values(S.units).forEach(u=>{u.deployed=true;u.minis.forEach((m,i)=>{m.x=2+i*1.3;m.y=2;m.ang=0})});return S};
const dig=S=>{S.mission.assets=S.mission.assets||[];if(!S.mission.assets.some(t=>t.type==='dig'))S.mission.assets.push({id:'asX',type:'dig',x:30,y:20});return S.mission.assets.find(t=>t.type==='dig')};
const actv=(S,uid,comp)=>{S.phase='activation';S.sub='acting';S.turn=0;S.lastPass=[false,false];S.units[uid].order={rank:'Corps',faceup:true};S.cur={uid,actions:2,done:[],suppressed:false,needRally:false,comp:comp!==false};return S};
const clm=(S,uid)=>MI.actions(D,S,uid).some(a=>a.name==='m:claimAsset');
// reclamar Asset: Mobile con >1 Moves no obligatorios no puede; con 0 o 1 sí; sin Mobile siempre
{const S=mkM();const u='u1';S.units[u].kwAdd=['Speeder 1'];const t=dig(S);tick('mb');chk('Mobile: hay un Asset dig en la misión',!!t);
 if(t){place(S,u,t.x+1.2,t.y);actv(S,u);
  S.cur.nonCompMoves=0;chk('Mobile: 0 Moves no obligatorios → puede reclamar el Asset',clm(S,u));
  S.cur.nonCompMoves=1;chk('Mobile: 1 Move no obligatorio → puede reclamar',clm(S,u));
  S.cur.nonCompMoves=2;chk('Mobile: 2 Moves no obligatorios → NO puede reclamar',!clm(S,u));
  S.cur.nonCompMoves=3;chk('Mobile: 3 Moves no obligatorios → NO puede reclamar',!clm(S,u));
  const S2=mkM();dig(S2);S2.units[u].kwAdd=[];place(S2,u,t.x+1.2,t.y);actv(S2,u);S2.cur.nonCompMoves=3;chk('Sin Mobile: 3 Moves no impiden reclamar',clm(S2,u))}}
// con un Asset reclamado, Mobile solo puede hacer 1 Move no obligatorio por Activación
{const S=mkM();const u='u1';S.units[u].kwAdd=['Speeder 1'];place(S,u,20,20);S.units[u].assets=['dig'];actv(S,u);tick('mb');
 const mv=(S_,dx)=>{const m0=S_.units[u].minis.find(m=>!m.dead);const L=m0;const pos=S_.units[u].minis.map((m,i)=>({x:m.x+dx,y:m.y,ang:m.ang||0}));return E.apply(D,S_,{t:'move',p:0,uid:u,speed:1,pos})};
 const r1=mv(S,0.8);chk('Mobile+Asset: el 1.º Move no obligatorio se permite ('+(r1.error||'')+')',!r1.error);
 if(!r1.error){const S1=r1.state;S1.cur.actions=2;const r2=mv(S1,0.8);chk('Mobile+Asset: el 2.º Move no obligatorio se rechaza ('+(r2.error||'aceptado')+')',!!r2.error&&/Mobile/.test(r2.error))}
 // sin Asset, 2 Moves permitidos
 const T=mkM();T.units[u].kwAdd=['Speeder 1'];place(T,u,20,20);actv(T,u);const q1=mv(T,0.8);if(!q1.error){q1.state.cur.actions=2;const q2=mv(q1.state,0.8);chk('Mobile sin Asset: puede hacer un 2.º Move no obligatorio ('+(q2.error||'')+')',!q2.error)}else chk('Mobile sin Asset: 1.º Move '+q1.error,false)
 // sin Mobile y con Asset: 2 Moves permitidos
 const V=mkM();V.units[u].kwAdd=[];place(V,u,20,20);V.units[u].assets=['dig'];actv(V,u);const v1=mv(V,0.8);if(!v1.error){v1.state.cur.actions=2;const v2=mv(v1.state,0.8);chk('Sin Mobile con Asset: 2.º Move permitido ('+(v2.error||'')+')',!v2.error)}else chk('1.º Move '+v1.error,false)}
// el Move obligatorio no cuenta
{const S=mkM();const u='u1';S.units[u].kwAdd=['Speeder 1'];place(S,u,20,20);S.units[u].assets=['dig'];actv(S,u,false);tick('mb');
 const pos=S.units[u].minis.map(m=>({x:m.x+0.8,y:m.y,ang:m.ang||0}));const rc=E.apply(D,S,{t:'move',p:0,uid:u,speed:2,pos,compulsory:true});chk('Mobile: Move obligatorio aceptado ('+(rc.error||'')+')',!rc.error);
 if(!rc.error){const S1=rc.state;S1.cur.actions=2;const pos2=S1.units[u].minis.map(m=>({x:m.x+0.8,y:m.y,ang:m.ang||0}));const r=E.apply(D,S1,{t:'move',p:0,uid:u,speed:1,pos:pos2});chk('Mobile+Asset: tras el Move obligatorio aún cabe 1 Move no obligatorio ('+(r.error||'')+')',!r.error)}}
console.log('ORÁCULO 867 (Speeder, mismas cláusulas de Asset que Mobile) (Mobile y Asset tokens): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,30).join('\n'):'SIN VIOLACIONES');
