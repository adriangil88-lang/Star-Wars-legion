// ORÁCULO 840 (Tactical Strike en activación real, Battlefield Reconnaissance, Independent Programming)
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
const sp=(S,uid)=>{try{return AT.speedOf?AT.speedOf(D,S.units[uid]):null}catch(e){return null}};
const game=(names,card,fac)=>{const S=E.newGame(D,[mk(fac,names,card?[ci(card)]:[]),mk('Rebel',['Rebel Troopers'])],7,{});S.format='standard';S.round=2;S.adv=[null,null];for(const id of Object.keys(S.units))S.units[id].deployed=true;
 S.players[0].units.forEach((u,k)=>S.units[u].minis.forEach((m,i)=>{m.x=20+k*8;m.y=20+i*1.2;m.dead=false}));S.players[1].units.forEach(u=>S.units[u].minis.forEach((m,i)=>{m.x=20;m.y=55+i*1.2;m.dead=false}));
 if(card){S.players[0].played=ci(card);S.players[0].hand=S.players[0].hand.filter(x=>x!==ci(card))}return S};
const activate=(S,uid,rank)=>{S.phase='activation';S.sub='choose';S.turn=0;S.lastPass=[false,false];S.units[uid].order={rank:rank||'Corps',faceup:true};return E.apply(D,S,{t:'activate',p:0,uid})};
// --- Tactical Strike: Iden Versio o Special Forces aliada con Orden boca arriba, al empezar su Activación, puede reducir su Velocidad máx. a 1 → Steady y Tactical 1 hasta el final de la Activación
for(const [nmx,rank,expect] of [['Iden Versio','Commander',true],['Imperial Death Troopers','Special Forces',true],['Imperial Special Forces','Special Forces',true],['Imperial Probe Droid','Special Forces',true],['Stormtroopers','Corps',false],['IG-88','Operative',false]]){
 const S=game([nmx],'Tactical Strike','Empire');const uid=S.players[0].units[0];const r=activate(S,uid,rank);tick('ts');if(r.error){chk('Tactical Strike '+nmx+': activar ('+r.error+')',false);continue}
 let S2=r.state;const pd=(S2.pend||[]).find(q=>q.eff==='upStart'&&q.data&&q.data.kind==='tactstrike');
 chk('Tactical Strike '+nmx+': '+(expect?'ofrece el popup':'no ofrece popup'),!!pd===expect);
 if(pd){const r2=E.apply(D,S2,{t:'decide',p:pd.p,choice:'use'});S2=r2.state||S2;
  chk('Tactical Strike '+nmx+': gana Steady',hasKw(S2,uid,'Steady'));chk('Tactical Strike '+nmx+': gana Tactical 1',hasKw(S2,uid,'Tactical 1'));
  {const base=+D.units[S2.units[uid].def].speed;chk('Tactical Strike '+nmx+': Velocidad máx. 1 (ajuste '+(S2.units[uid].speedAdd||0)+' sobre '+base+')',(S2.units[uid].speedAdd||0)===1-base&&(S2.units[uid].speedAct||0)===1-base)}
  if(sp(S2,uid)!==null)chk('Tactical Strike '+nmx+': Velocidad máxima 1 ('+sp(S2,uid)+')',sp(S2,uid)===1);
  const r3=E.apply(D,S2,{t:'decide',p:0,choice:'skip'});}
 {const S3=game([nmx],'Tactical Strike','Empire');const u3=S3.players[0].units[0];const q=activate(S3,u3,rank);const pd3=((q.state||S3).pend||[]).find(x=>x.eff==='upStart'&&x.data&&x.data.kind==='tactstrike');
  if(pd3){const q2=E.apply(D,q.state,{t:'decide',p:pd3.p,choice:'skip'});chk('Tactical Strike '+nmx+': si no lo usa no gana Steady',!hasKw(q2.state||q.state,u3,'Steady'))}}}
{const S=game(['Imperial Death Troopers'],null,'Empire');const uid=S.players[0].units[0];const r=activate(S,uid,'Special Forces');chk('Tactical Strike: sin la carta no hay popup',!((r.state||S).pend||[]).some(q=>q.data&&q.data.kind==='tactstrike'))}
{const S=game(['Imperial Death Troopers'],'Tactical Strike','Empire');const uid=S.players[0].units[0];S.units[uid].order={rank:'Special Forces',faceup:false};S.phase='activation';S.sub='choose';S.turn=0;S.lastPass=[false,false];const r=E.apply(D,S,{t:'activate',p:0,uid});chk('Tactical Strike: con Orden boca abajo no hay popup (activar: '+(r.error||'ok')+')',!((r.state||S).pend||[]).some(q=>q.data&&q.data.kind==='tactstrike'))}
// --- Battlefield Reconnaissance: Advantage extra = nº de Ronda al crear la reserva de Pase
{const so=cardOf('Standing Orders'),bc=cardOf('Battlefield Reconnaissance');
 const pass=(rnd,withCard)=>{let S=E.newGame(D,[mk('Rebel',['Rebel Troopers']),mk('Rebel',['Rebel Troopers'])],7,{});S.round=rnd;for(const id in S.units)S.units[id].deployed=true;
  S.players[0].played=withCard?bc.i:so.i;S.players[1].played=so.i;S.sub='issue';S.phase='command';S.turn=0;S.priority=0;
  let r=E.apply(D,S,{t:'issue',p:0,uids:[S.players[0].units[0]]});if(r.error)return null;S=r.state||S;
  r=E.apply(D,S,{t:'issue',p:1,uids:[S.players[1].units[0]]});if(r.error)return null;S=r.state||S;return S.players[0].pass};
 for(const rnd of [1,2,3,4,5]){const a=pass(rnd,true),b=pass(rnd,false);tick('bfr');chk('Battlefield Reconnaissance Ronda '+rnd+': +'+rnd+' Advantage ('+b+'→'+a+')',a!==null&&b!==null&&a===b+rnd)}}
console.log('ORÁCULO 840 (Tactical Strike/Battlefield Recon): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,25).join('\n'):'SIN VIOLACIONES');
