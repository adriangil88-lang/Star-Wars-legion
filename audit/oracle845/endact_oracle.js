// ORÁCULO 845 (restauración al final de la Activación: speedAct, kwAct)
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
// Tactical Strike: velocidad 1 durante la Activación y restaurada al terminarla (Special Forces y Commander)
for(const [n,rank] of [['Imperial Death Troopers','Special Forces'],['Iden Versio','Commander'],['Imperial Special Forces','Special Forces']]){
 const S=g2(n,[],'Tactical Strike');const uid=S.players[0].units[0];const base=sp2(S,uid);const kw0=ukw(S,uid).slice().sort().join(',');
 let r=act(S,uid,rank);tick('ts');if(r.error){chk('TS '+n+' '+r.error,false);continue}r=resolve(S,r,'use');const S2=r.state||S;
 chk('TS '+n+': durante la Activación Velocidad 1 ('+sp2(S2,uid)+')',sp2(S2,uid)===1&&base>1);
 const e=E.apply(D,S2,{t:'endActivation',p:0});tick('ts');const S3=e.state||S2;
 chk('TS '+n+': al terminar la Activación vuelve la Velocidad '+base+' ('+sp2(S3,uid)+') '+(e.error||''),!e.error&&sp2(S3,uid)===base&&!(S3.units[uid].speedAct));
 chk('TS '+n+': al terminar pierde Steady/Tactical 1 de la Activación',ukw(S3,uid).slice().sort().join(',')===kw0)}
// Mejoras con acción gratuita que dan keyword hasta el final de la Activación
for(const [n,upn,kw] of [['Rebel Commandos','Ascension Cables','Scale']]){
 const u=up(upn);if(u<0){chk('mejora '+upn+' existe',false);continue}
 const S=g2(n,[u],null);const uid=S.players[0].units[0];const kw0=hasKw(S,uid,kw);let r=act(S,uid,'Corps');tick('up');if(r.error){chk(upn+' activar '+r.error,false);continue}r=resolve(S,r,'skip');
 const S2=r.state||S;const acts=E.ucardActions(D,S2,uid);const a=acts.find(x=>x.name===upn);if(!a){chk(upn+': la unidad ofrece la acción',false);continue}
 const r2=E.apply(D,S2,{t:'ucard',p:0,uid,name:upn});if(r2.error){chk(upn+': acción '+r2.error,false);continue}const S3=r2.state||S2;
 chk(upn+': durante la Activación gana '+kw,hasKw(S3,uid,kw)&&!kw0);
 const e=E.apply(D,S3,{t:'endActivation',p:0});const S4=e.state||S3;chk(upn+': al terminar la Activación pierde '+kw+' '+(e.error||''),!e.error&&!hasKw(S4,uid,kw)&&!(S4.units[uid].kwAct||[]).length)}
console.log('ORÁCULO 845 (restauración fin de Activación): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,25).join('\n'):'SIN VIOLACIONES');
