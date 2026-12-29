// ORÁCULO 849 (UPACT: Hatred, Caught in a Web, C-3PO Distract, Backworld Medic)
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

const wnd=(S,uid)=>S.units[uid].minis.reduce((a,m)=>a+(m.wounds||0),0);
// --- Hatred (Vader): puede sufrir hasta 3 Heridas
for(const [ch,n] of [['w1',1],['w2',2],['w3',3],['skip',0]]){const S=g3([['Darth Vader',['Hatred']]],[[20,60]],'Empire');const uid=S.players[0].units[0];const S1=start(S,uid);tick('hat');if(!S1){chk('Hatred arranque',false);continue}
 const a=E.ucardActions(D,S1,uid).find(x=>x.name==='Hatred');chk('Hatred: ofrece la acción',!!a);if(!a)continue;const w0=wnd(S1,uid);
 let r=E.apply(D,S1,{t:'ucard',p:0,uid,name:'Hatred'});chk('Hatred: acción '+(r.error||''),!r.error);const pd=(r.state||S1).pend&&(r.state||S1).pend[0];chk('Hatred: ofrece 0–3 Heridas',!!pd&&['w1','w2','w3','skip'].every(x=>(pd.opts||[]).includes(x)));
 if(pd){r=popAll(r,()=>ch);const S2=r.state||S1;chk('Hatred ['+ch+']: sufre '+n+' Herida(s) ('+w0+'→'+wnd(S2,uid)+')',wnd(S2,uid)===w0+n)}}
// --- Caught in a Web (Admiral Trench): 2 veces por Activación, hasta 2 enemigos a Range 5 y LOS ganan Ploy
{const S=g3([['Admiral Trench',['Caught in a Web']]],[[20,40],[20,45],[20,80]],'Separatist');const uid=S.players[0].units[0];const S1=start(S,uid);tick('web');chk('Caught in a Web: arranque',!!S1);if(S1){const [e1,e2,e3]=S1.players[1].units;
 const a=E.ucardActions(D,S1,uid).find(x=>x.name==='Caught in a Web');chk('Caught in a Web: ofrece la acción',!!a);if(a){
  let r=E.apply(D,S1,{t:'ucard',p:0,uid,name:'Caught in a Web'});chk('Caught in a Web: 1ª vez '+(r.error||''),!r.error);let cs=null;r=popAll(r,(p,o)=>{if(p.cand){cs=p.cand.slice();return p.cand.filter(x=>x!==e3).slice(0,2)}return o[0]});chk('Caught in a Web: el enemigo a 60" no es candidato',!!cs&&!cs.includes(e3));let S2=r.state||S1;
  chk('Caught in a Web: enemigos a Range 5 ganan Ploy',(S2.units[e1].tokens.ploy||0)>=1&&(S2.units[e2].tokens.ploy||0)>=1);chk('Caught in a Web: enemigo a 60" (fuera de Range 5) sin Ploy',!(S2.units[e3].tokens.ploy||0));
  const a2=E.ucardActions(D,S2,uid).find(x=>x.name==='Caught in a Web');chk('Caught in a Web: puede repetirse (2 veces por Activación)',!!a2);
  if(a2){let r2=E.apply(D,S2,{t:'ucard',p:0,uid,name:'Caught in a Web'});chk('Caught in a Web: 2ª vez '+(r2.error||''),!r2.error);r2=popAll(r2,(p,o)=>p.cand?p.cand.filter(x=>x!==e3).slice(0,2):o[0]);const S3=r2.state||S2;
   const a3=E.ucardActions(D,S3,uid).find(x=>x.name==='Caught in a Web');const r3=a3?E.apply(D,S3,{t:'ucard',p:0,uid,name:'Caught in a Web'}):{error:'no'};chk('Caught in a Web: 3ª vez rechazada',!!r3.error||!a3)}}}}
// --- C-3PO Distract (acción gratuita): enemigo a Range 2 y LOS debe atacar a la unidad hasta el final de la Ronda
{const S=g3([['Rebel Troopers',['C-3PO']]],[[20,31],[20,45]],'Rebel');const uid=S.players[0].units[0];const S1=start(S,uid);tick('c3');chk('C-3PO: arranque',!!S1);if(S1){const [e1,e2]=S1.players[1].units;const a=E.ucardActions(D,S1,uid).find(x=>x.name==='C-3PO');chk('C-3PO: ofrece Distract',!!a);
 if(a){let r=E.apply(D,S1,{t:'ucard',p:0,uid,name:'C-3PO'});chk('C-3PO: acción '+(r.error||''),!r.error);let cs3=null;r=popAll(r,(p,o)=>{if(p.cand){cs3=p.cand.slice();return [p.cand.includes(e1)?e1:p.cand[0]]}return o[0]});const S2=r.state||S1;chk('C-3PO: candidatos solo el cercano',!!cs3&&cs3.includes(e1)&&!cs3.includes(e2));chk('C-3PO: Distract registrado sobre el enemigo cercano',(S2.distract||[]).some(d=>d.tgt===e1&&d.src===uid));chk('C-3PO: el enemigo a ~25" (Range >2) no es elegible',!(S2.distract||[]).some(d=>d.tgt===e2))}}}
// --- Backworld Medic (A-A5 Speeder Truck): quita Veneno/Herida o restaura miniatura a Trooper no droide aliado a Range 1 y LOS
{const S=g3([['A-A5 Speeder Truck',['Backworld Medic'],5],['Rebel Troopers',[],0]],[[20,60]],'Rebel');const [uid,al]=S.players[0].units;const S1=start(S,uid);tick('med');chk('Backworld Medic: arranque',!!S1);if(S1){S1.units[al].tokens.poison=1;const a=E.ucardActions(D,S1,uid).find(x=>x.name==='Backworld Medic');chk('Backworld Medic: ofrece la acción',!!a);
 if(a){let r=E.apply(D,S1,{t:'ucard',p:0,uid,name:'Backworld Medic'});chk('Backworld Medic: acción '+(r.error||''),!r.error);r=popAll(r,(p,o)=>p.cand?[al]:o[0]);const S2=r.state||S1;chk('Backworld Medic: quita el Veneno ('+(S2.units[al].tokens.poison||0)+')',(S2.units[al].tokens.poison||0)===0);
  chk('Backworld Medic: Supresión de 0 a 2 según dados',(S2.units[al].tokens.suppression||0)<=2)}}
 {const S5=g3([['A-A5 Speeder Truck',['Backworld Medic'],5],['B1 Battle Droids',[],0]],[[20,60]],'Rebel');const [u5,d5]=S5.players[0].units;const S6=start(S5,u5);if(S6){S6.units[d5].tokens.poison=1;tick('med');chk('Backworld Medic: Trooper droide aliado no es elegible',!E.ucardActions(D,S6,u5).some(x=>x.name==='Backworld Medic'))}}
 const S3=g3([['A-A5 Speeder Truck',['Backworld Medic'],12],['Rebel Troopers',[],0]],[[20,60]],'Rebel');const [u3,a3]=S3.players[0].units;const S4=start(S3,u3);if(S4){S4.units[a3].tokens.poison=1;chk('Backworld Medic: aliado a >Range 1 no es elegible',!E.ucardActions(D,S4,u3).some(x=>x.name==='Backworld Medic'))}}
console.log('ORÁCULO 849 (UPACT restantes): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,30).join('\n'):'SIN VIOLACIONES');
