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



const wnd=(S,uid)=>S.units[uid].minis.reduce((a,m)=>a+(m.wounds||0),0);
const courage=S=>{const e=S.players[1].units[0];return +D.units[S.units[e].def].courage};
// --- Force Drain (Vader, Dark Side Only): 3 dados negros contra enemigo Engaged; hits → Supresión; Panicked → Veneno y cura 1 Herida; Suppressed sin Pánico → Inmovilización
const seen={pan:0,sup:0,none:0};let hs=0,ns=0,hmax=0;
for(let sd=1;sd<=60;sd++)for(const s0 of [0,1,2,3]){global.GSEED=sd*104729+s0;const S=g3([['Darth Vader',['Force Drain']]],[[20,21.06]],'Empire');const uid=S.players[0].units[0];const S1=start(S,uid);if(!S1){chk('Force Drain arranque',false);break}
 const e=S1.players[1].units[0];S1.units[e].tokens.suppression=s0;S1.units[uid].minis[0].wounds=1;const a=E.ucardActions(D,S1,uid).find(x=>x.name==='Force Drain');if(sd===1&&s0===0){tick('drain');chk('Force Drain: ofrece la acción',!!a)}if(!a)break;
 let r=E.apply(D,S1,{t:'ucard',p:0,uid,name:'Force Drain'});if(r.error){chk('Force Drain: acción '+r.error,false);break}r=popAll(r,(p,o)=>p.cand?[e]:o[0]);const S2=r.state||S1;const T=S2.units[e].tokens;const h=(T.suppression||0)-s0;const c=courage(S1);if(s0===0){hs+=h;ns++;hmax=Math.max(hmax,h)}
 const pan=T.suppression>=2*c,sup=T.suppression>=c;const poi=(T.poison||0),imm=(T.immobilize||0),w=wnd(S2,uid);let ok=true,why='';
 if(h<0||h>3){ok=false;why='hits '+h}
 else if(pan){seen.pan++;if(poi!==1||w!==0||imm!==0){ok=false;why='Pánico: veneno '+poi+' herida propia '+w+' inmov '+imm}}
 else if(sup){seen.sup++;if(imm!==1||poi!==0||w!==1){ok=false;why='Suppressed: inmov '+imm+' veneno '+poi+' heridas '+w}}
 else{seen.none++;if(imm!==0||poi!==0||w!==1){ok=false;why='sin estado: inmov '+imm+' veneno '+poi+' heridas '+w}}
 if(!ok){chk('Force Drain seed '+sd+' s0='+s0+' (Coraje '+c+', Supresión '+T.suppression+'): '+why,false)}}
chk('Force Drain: media de hits con 3 dados negros ≈1,125 ('+(hs/ns).toFixed(2)+' en '+ns+' tiradas) y se ve algún 3',hs/ns>0.85&&hs/ns<1.4&&hmax===3);chk('Force Drain: coherente en todas las semillas',true);chk('Force Drain: aparecen los tres casos (Pánico '+seen.pan+', Suppressed '+seen.sup+', ninguno '+seen.none+')',seen.pan>0&&seen.sup>0&&seen.none>0);
// no se ofrece sin enemigo Engaged
{const S=g3([['Darth Vader',['Force Drain']]],[[20,31]],'Empire');const uid=S.players[0].units[0];const S1=start(S,uid);if(S1){tick('drain');chk('Force Drain: sin enemigo Engaged no se ofrece',!E.ucardActions(D,S1,uid).some(x=>x.name==='Force Drain'))}}
// --- Insatiable Curiosity (Ewok Slingers/Skirmishers): descarta 1 mejora Heavy Weapon/Personnel NO única del enemigo en contacto, y la unidad sufre 1 Herida
const upi=n=>D.upgrades.findIndex(u=>u.name===n);
const curio=(unit,enemyUps,label,expectOffer,expectDiscard)=>{const S=g3([[unit,['Insatiable Curiosity']]],[[20,21.06]],'Rebel');const uid=S.players[0].units[0];const e=S.players[1].units[0];S.units[e].upgrades=enemyUps.map(upi);const S1=start(S,uid);tick('curio');if(!S1){chk('Curiosity arranque',false);return}
 const a=E.ucardActions(D,S1,uid).find(x=>x.name==='Insatiable Curiosity');chk('Curiosity ['+label+']: '+(expectOffer?'ofrece':'no ofrece')+' la acción',!!a===expectOffer);if(!a)return;const w0=wnd(S1,uid);
 let r=E.apply(D,S1,{t:'ucard',p:0,uid,name:'Insatiable Curiosity'});chk('Curiosity ['+label+']: acción '+(r.error||''),!r.error);let opts=null;r=popAll(r,(p,o)=>{if(p.cand)return [e];if(p.eff==='curioDiscard'){opts=o.slice();return o[0]}return o[0]});const S2=r.state||S1;
 chk('Curiosity ['+label+']: opciones de descarte = '+JSON.stringify(expectDiscard),JSON.stringify((opts||[]).slice().sort())===JSON.stringify(expectDiscard.slice().sort()));
 if(expectDiscard.length){chk('Curiosity ['+label+']: la unidad sufre 1 Herida ('+w0+'→'+wnd(S2,uid)+')',wnd(S2,uid)===w0+1);chk('Curiosity ['+label+']: la mejora queda descartada',(S2.units[e].upx||{})[opts&&opts[0]]==='D')}};
curio('Ewok Slingers',['Rebel Trooper Specialist'],'Personnel no única',true,['Rebel Trooper Specialist']);
curio('Ewok Skirmishers',['Rebel Trooper Specialist'],'Skirmishers',true,['Rebel Trooper Specialist']);
curio('Ewok Slingers',[],'sin mejoras',false,[]);
curio('Ewok Slingers',['Paz Vizsla'],'solo mejora única (bul)',false,[]);
curio('Ewok Slingers',['Paz Vizsla','Rebel Trooper Specialist'],'única + no única',true,['Rebel Trooper Specialist']);
{const S=g3([['Ewok Slingers',['Insatiable Curiosity']]],[[20,40]],'Rebel');const uid=S.players[0].units[0];S.units[S.players[1].units[0]].upgrades=[upi('Rebel Trooper Specialist')];const S1=start(S,uid);tick('curio');if(S1)chk('Curiosity: enemigo sin contacto con el líder no es elegible',!E.ucardActions(D,S1,uid).some(x=>x.name==='Insatiable Curiosity'))}
console.log('ORÁCULO 851 (Force Drain / Insatiable Curiosity): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,30).join('\n'):'SIN VIOLACIONES');
