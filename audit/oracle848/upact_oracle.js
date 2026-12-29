// ORÁCULO 848 (UPACT: Lok Durd, Targeting Relay, Specialists, Ki-Adi-Mundi)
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
const g3=(allies,enemies,fac)=>{const S=E.newGame(D,[{faction:fac,units:allies.map(a=>({id:typeof a[0]==='number'?a[0]:nm(a[0]),upgrades:(a[1]||[]).map(up)})),hand:[]},{faction:'Rebel',units:enemies.map(e=>({id:nm('Rebel Troopers')})),hand:[]}],7,{});S.format='standard';S.round=2;S.adv=[null,null];
 for(const id of Object.keys(S.units))S.units[id].deployed=true;S.players[0].units.forEach((u,k)=>place(S,u,20+(k>0?+(allies[0][2]||0):0),20));enemies.forEach((e,k)=>{const u=S.players[1].units[k];place(S,u,e[0],e[1]);S.units[u].order={rank:'Corps',faceup:true}});return S};
const popAll=(r,pick)=>{let g=0;while(r&&r.state&&r.state.pend&&r.state.pend.length&&g++<8){const pd=r.state.pend[0];const o=pd.opts||[];const ch=pick(pd,o);r=E.apply(D,r.state,pd.cand?{t:'decide',p:pd.p,uids:ch}:{t:'decide',p:pd.p,choice:ch});if(r.error)break}return r};
const start=(S,uid)=>{let r=act(S,uid,'Corps');if(r.error)return null;r=resolve(S,r,'skip');return r.state||S};
// --- Lok Durd (AAT Battle Tank): sus armas ganan Suppressive hasta el final de su Activación
{const S=g3([['AAT Battle Tank',['Lok Durd']]],[[20,60]],'Separatist');const uid=S.players[0].units[0];const S1=start(S,uid);tick('lok');chk('Lok Durd: arranque',!!S1);if(S1){
 const a=E.ucardActions(D,S1,uid).find(x=>x.name==='Lok Durd');chk('Lok Durd: ofrece la acción gratuita',!!a);
 if(a){const r=E.apply(D,S1,{t:'ucard',p:0,uid,name:'Lok Durd'});chk('Lok Durd: acción '+(r.error||''),!r.error);const S2=r.state||S1;chk('Lok Durd: armas ganan Suppressive durante la Activación',(S2.cur.wkw||[]).includes('Suppressive'));
  chk('Lok Durd: agotada tras usarla',!E.ucardActions(D,S2,uid).some(x=>x.name==='Lok Durd'));
  const e=E.apply(D,S2,{t:'endActivation',p:0});const S3=e.state||S2;chk('Lok Durd: tras la Activación ya no hay Suppressive concedido',!(S3.cur&&(S3.cur.wkw||[]).includes('Suppressive'))&&!(S3.units[uid].wkRound||[]).includes('Suppressive')&&!(S3.units[uid].wkPerm||[]).includes('Suppressive'))}}}
// --- Targeting Relay: cada unidad enemiga a Range 4 (24") y con LOS gana 1 Observación
{const S=g3([['Super Tactical Command Droid',['Targeting Relay']]],[[20,40],[20,52],[20,20+32]],'Separatist');const uid=S.players[0].units[0];const S1=start(S,uid);tick('relay');chk('Targeting Relay: arranque',!!S1);if(S1){
 const [e1,e2,e3]=S1.players[1].units;const o0=[e1,e2,e3].map(x=>S1.units[x].tokens.observation||0);
 const a=E.ucardActions(D,S1,uid).find(x=>x.name==='Targeting Relay');chk('Targeting Relay: ofrece la acción',!!a);
 if(a){const r=E.apply(D,S1,{t:'ucard',p:0,uid,name:'Targeting Relay'});chk('Targeting Relay: acción '+(r.error||''),!r.error);const S2=r.state||S1;const o1=[e1,e2,e3].map(x=>S2.units[x].tokens.observation||0);
  chk('Targeting Relay: enemigo a ~19" (Range 4) gana 1 Observación ('+o0[0]+'→'+o1[0]+')',o1[0]===o0[0]+1);chk('Targeting Relay: enemigo a ~31" (más allá de Range 4) no gana ('+o1[1]+')',o1[1]===o0[1]);chk('Targeting Relay: enemigo a ~32" no gana ('+o1[2]+')',o1[2]===o0[2]);
  chk('Targeting Relay: agotada',!E.ucardActions(D,S2,uid).some(x=>x.name==='Targeting Relay'))}}}
// --- Stormtrooper / Rebel Trooper Specialist: 1 Aim o 1 Surge / 1 Dodge o 1 Surge
for(const [unit,upn,fac,toks] of [['Stormtroopers','Stormtrooper Specialist','Empire',['aim','surge']],['Rebel Troopers','Rebel Trooper Specialist','Rebel',['dodge','surge']]])for(const tk of toks){
 const S=g3([[unit,[upn]]],[[20,60]],fac);const uid=S.players[0].units[0];const S1=start(S,uid);tick('spec');if(!S1){chk(upn+' arranque',false);continue}
 const a=E.ucardActions(D,S1,uid).find(x=>x.name===upn);chk(upn+': ofrece la acción',!!a);if(!a)continue;const t0=S1.units[uid].tokens[tk]||0;const oth=toks.find(x=>x!==tk);const o0=S1.units[uid].tokens[oth]||0;
 let r=E.apply(D,S1,{t:'ucard',p:0,uid,name:upn});chk(upn+': acción '+(r.error||''),!r.error);const pd=(r.state||S1).pend&&(r.state||S1).pend[0];chk(upn+': ofrece elegir entre '+toks.join('/'),!!pd&&toks.every(x=>(pd.opts||[]).includes(x)));
 if(pd){r=popAll(r,(p,o)=>tk);const S2=r.state||S1;chk(upn+': elegir '+tk+' da 1 '+tk,(S2.units[uid].tokens[tk]||0)===t0+1);chk(upn+': y no da '+oth,(S2.units[uid].tokens[oth]||0)===o0)}}
// --- Ki-Adi-Mundi: este y otro aliado a Range 1 quitan hasta 1 Supresión; +1 Surge por cada ficha quitada
for(const [lbl,mine,his,ch,exp] of [['ambas',1,1,'both',2],['solo ésta',1,1,'me',1],['solo la elegida',1,1,'tgt',1],['ninguna',1,1,'none',0]]){
 const S=g3([['Phase II Clone Troopers',['Ki-Adi-Mundi'],5],['Phase II Clone Troopers',[],0]],[[20,60]],'Republic');const [uid,al]=S.players[0].units;
 const S1=start(S,uid);tick('kiadi');if(!S1){chk('Ki-Adi arranque',false);continue}S1.units[uid].tokens.suppression=mine;S1.units[al].tokens.suppression=his;const sg0=S1.units[uid].tokens.surge||0;
 const a=E.ucardActions(D,S1,uid).find(x=>x.name==='Ki-Adi-Mundi');chk('Ki-Adi ['+lbl+']: ofrece la acción',!!a);if(!a)continue;
 let r=E.apply(D,S1,{t:'ucard',p:0,uid,name:'Ki-Adi-Mundi'});if(r.error){chk('Ki-Adi ['+lbl+'] acción '+r.error,false);continue}
 r=popAll(r,(p,o)=>p.cand?[al]:(o.includes(ch)?ch:o[0]));const S2=r.state||S1;
 const su=(S2.units[uid].tokens.suppression||0),sa=(S2.units[al].tokens.suppression||0),sg=(S2.units[uid].tokens.surge||0)-sg0;
 const rm=(ch==='both'?[1,1]:ch==='me'?[1,0]:ch==='tgt'?[0,1]:[0,0]);
 chk('Ki-Adi ['+lbl+']: Supresión propia '+(mine-rm[0]),su===mine-rm[0]);chk('Ki-Adi ['+lbl+']: Supresión de la elegida '+(his-rm[1]),sa===his-rm[1]);chk('Ki-Adi ['+lbl+']: gana '+exp+' Surge (+'+sg+')',sg===exp)}
// Ki-Adi: aliado a más de Range 1 no es elegible
{const S=g3([['Phase II Clone Troopers',['Ki-Adi-Mundi'],12],['Phase II Clone Troopers',[],0]],[[20,60]],'Republic');const [uid,al]=S.players[0].units;const S1=start(S,uid);tick('kiadi');if(S1){S1.units[al].tokens.suppression=1;const a=E.ucardActions(D,S1,uid).find(x=>x.name==='Ki-Adi-Mundi');chk('Ki-Adi: sin aliado a Range 1 no se ofrece la acción',!a)}}
console.log('ORÁCULO 848 (UPACT con objetivo/opciones): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,30).join('\n'):'SIN VIOLACIONES');
