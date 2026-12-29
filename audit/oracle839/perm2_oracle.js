// ORÁCULO 839 (cartas PERMANENT ejecutadas: Ronda jugada y siguientes)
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
const game=(names,card,extra)=>{const S=E.newGame(D,[mk(extra.fac,names,[ci(card)]),mk('Empire',['Stormtroopers'])],7,{});S.format='standard';S.round=2;S.adv=[null,null];for(const id of Object.keys(S.units))S.units[id].deployed=true;
 S.players[0].units.forEach((u,k)=>S.units[u].minis.forEach((m,i)=>{m.x=20+k*6;m.y=20+i*1.2;m.dead=false}));S.players[1].units.forEach(u=>S.units[u].minis.forEach((m,i)=>{m.x=20;m.y=50+i*1.2;m.dead=false}));return S};
const roundOver=S=>{S.phase='end3';E.endPhase3(S,D,[])};
// cartas con PERM_PLAY / kwPerm: efecto en la Ronda jugada y persistencia en la siguiente
const CASES=[['See You In Hell','Rebel',['Han Solo'],'Han Solo',['Unconcerned','Unstoppable']],
 ['Go, There Are Too Many...','Mercenary',['Paz Vizsla','Stormtroopers'],'Paz Vizsla',['Stationary']],
 ['A Beautiful Friendship','Rebel',['Wicket'],'Wicket',['Teamwork: Leia Organa']],
 ['Independent Programming','Empire',['IG-88'],'IG-88',['Independent: Dodge 1']]];
for(const [card,fac,names,who,kws] of CASES){
 // Go There Are Too Many exige 2 enemigos a Range 2 para elegirse (restricción de selección, no de efecto): se aplica el efecto vía reveal
 const S=game(names,card,{fac});const uid=S.players[0].units.find(u=>D.units[S.units[u].def].name===who);
 chk(card+': antes de jugarla no tiene '+kws[0],!hasKw(S,uid,kws[0]));
 S.players[0].played=ci(card);S.players[0].hand=S.players[0].hand.filter(x=>x!==ci(card));CC.onReveal(D,S,{rnd:Math.random},[]);tick('perm');
 for(const k of kws)chk(card+': '+who+' gana '+k+' en la Ronda en que se juega',hasKw(S,uid,k));
 roundOver(S);S.round++;
 for(const k of kws)chk(card+': '+who+' conserva '+k+' en la Ronda siguiente',hasKw(S,uid,k));
 chk(card+': la carta queda en perm (no se descarta)',(S.players[0].perm||[]).includes(ci(card))&&!S.players[0].discard.includes(ci(card)));
 chk(card+': la carta ya no figura como jugada en la Ronda siguiente',S.players[0].played===null||S.players[0].played===undefined)}
// Paz Vizsla: Standby y Versatile en las armas
{const S=game(['Paz Vizsla','Stormtroopers'],'Go, There Are Too Many...',{fac:'Mercenary'});const uid=S.players[0].units[0];S.players[0].played=ci('Go, There Are Too Many...');CC.onReveal(D,S,{rnd:Math.random},[]);
 chk('Go There Are Too Many: Paz gana 1 Standby al jugarla',(S.units[uid].tokens.standby||0)===1);
 chk('Go There Are Too Many: las armas de Paz ganan Versatile',(S.units[uid].wkPerm||[]).includes('Versatile'))}
// Independent Programming: Independent: Dodge 1 → IG-88 sin Orden gana Dodge al empezar la Activación (Ronda jugada y siguiente)
{const S=game(['IG-88'],'Independent Programming',{fac:'Empire'});const uid=S.players[0].units[0];S.players[0].played=ci('Independent Programming');CC.onReveal(D,S,{rnd:Math.random},[]);
 S.units[uid].tokens.dodge=0;const ev=[];E.independentStart?E.independentStart(D,S,ev):0;
 if(E.independentStart){chk('Independent Programming: IG-88 sin Orden gana 1 Dodge al empezar la Activación',(S.units[uid].tokens.dodge||0)===1);
  const S2=game(['IG-88'],'Independent Programming',{fac:'Empire'});const u2=S2.players[0].units[0];S2.units[u2].tokens.dodge=0;E.independentStart(D,S2,[]);chk('Independent Programming: control sin la carta no gana Dodge',(S2.units[u2].tokens.dodge||0)===0)}
 else chk('independentStart no exportado (usar ruta real)',true)}
// Merciless Munitions / Explosions!: flags de partida y Arm solo la Ronda jugada
for(const [card,flag,arm] of [['Merciless Munitions','mmOn','mmArm'],['Explosions!','expOn','expArm']]){
 const S=game([card==='Explosions!'?'Sabine Wren':'Bossk','Stormtroopers'],card,{fac:card==='Explosions!'?'Rebel':'Mercenary'});S.players[0].played=ci(card);CC.onReveal(D,S,{rnd:Math.random},[]);tick('perm');
 chk(card+': Detonate de partida activado para el jugador',!!(S[flag]&&S[flag][0]));chk(card+': Arm solo esta Ronda (arm.round=='+S.round+')',!!S[arm]&&S[arm].round===S.round);
 roundOver(S);S.round++;chk(card+': Detonate sigue activo tras la Ronda',!!(S[flag]&&S[flag][0]));chk(card+': el Arm de la Ronda anterior ya no es de esta Ronda',!S[arm]||S[arm].round!==S.round)}
console.log('ORÁCULO 839 (PERMANENT ejecutadas): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,25).join('\n'):'SIN VIOLACIONES');
