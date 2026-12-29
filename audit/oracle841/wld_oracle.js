// ORÁCULO 841 (Wookiee Life Debt en ataque real; Independent Programming por issue real)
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

const AT=require(J+'attack.js');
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

const sid=nm('Stormtroopers'),hc=nm('Han & Chewie'),chw=D.units.findIndex(u=>u.name==='Chewbacca'&&!u.dup_of&&String(u.faction).toUpperCase()==='REBEL'),leia=nm('Leia Organa'),luke=nm('Luke Skywalker');
const evs=(r,card)=>(r.evs||[]).filter(e=>e.t==='cmdfx'&&e.card===card);
chk('WLD: existen Han & Chewie, Chewbacca, Leia, Luke',hc>=0&&chw>=0&&leia>=0&&luke>=0);
const atkG=(seed,defName,mode,o)=>{o=o||{};const ci=cardOf('Wookiee Life Debt').i;
 const defIds=[nm(defName),o.noHan?nm('Han Solo'):hc,o.noChew?nm('Rebel Troopers'):chw];
 let S=E.newGame(D,[{faction:'Empire',units:[{id:sid}],hand:[]},{faction:'Rebel',units:defIds.filter((x,i)=>!(i===1&&defName==='Han & Chewie')).map(id=>({id})),hand:[]}],seed,{});
 S.format='standard';S.round=2;S.adv=[null,null];for(const id of Object.keys(S.units))S.units[id].deployed=true;
 const X=S.players[0].units[0],ds=S.players[1].units,Z=ds[0],H=defName==='Han & Chewie'?Z:ds[1],C=ds[ds.length-1];
 S.units[X].minis.forEach((m,i)=>{m.x=20;m.y=20+i*1.2;m.ang=Math.PI/2;m.dead=false});
 S.units[Z].minis.forEach((m,i)=>{m.x=20;m.y=30+i*1.2;m.ang=-Math.PI/2;m.dead=false});
 if(H!==Z)S.units[H].minis.forEach((m,i)=>{m.x=o.far?29:25;m.y=30+i*1.2;m.dead=false});
 S.units[C].minis.forEach((m,i)=>{m.x=60;m.y=50+i*1.2;m.dead=false});
 if(mode==='played')S.players[1].played=ci;if(mode==='perm')S.players[1].perm=[ci];
 S.phase='activation';S.sub='acting';S.turn=0;S.lastPass=[false,false];S.units[X].order={rank:'Corps',faceup:true};S.cur={uid:X,actions:2,done:[],suppressed:false,needRally:false};
 const ch=AT.autoChoices(D,S,X,Z,true);if(!ch||!ch.length)return {noch:true,S,X,Z,H};
 global.PICKUSE=true;let r=E.apply(D,S,{t:'attack',p:0,uid:X,target:Z,choices:ch});if(r.error){global.PICKUSE=false;return {err:r.error}}let S2=r.state,g=0,evs=(r.events||[]).slice();
 while(S2.pend&&S2.pend.length&&g++<14){const pd=S2.pend[0];r=E.apply(D,S2,{t:'decide',p:pd.p,choice:pd.opts&&(pd.opts.includes('use')?'use':pd.opts[pd.opts.length-1]),uids:pd.cand?pd.cand.slice(0,pd.min||0):undefined});if(r.error)break;S2=r.state;evs.push(...(r.events||[]))}
 global.PICKUSE=false;return {S:S2,evs,X,Z,H}};
for(const [dn,label] of [['Han & Chewie','Han & Chewie'],['Leia Organa','Leia (a Range 1 de Han & Chewie)'],['Luke Skywalker','Luke (a Range 1 de Han & Chewie)']])for(const mode of ['played','perm','none'])for(let seed=1;seed<=3;seed++){
 const r=atkG(seed,dn,mode);tick('wld');if(r.noch||r.err){chk('WLD '+label+' ['+mode+']: ataque posible '+(r.err||'sin pool'),false);continue}
 const used=evs(r,'Wookiee Life Debt').length>0;const sup0=(r.S.units[r.Z].tokens.suppression||0);
 chk('WLD '+label+' ['+mode+'] seed '+seed+': '+(mode==='none'?'sin carta no se ofrece':'se ofrece y se aplica'),mode==='none'?!used:used);
 if(mode!=='none'&&used){chk('WLD '+label+' ['+mode+']: el defensor gana 1 Supresión',(r.S.units[r.Z].defeated)||sup0>=1);
  {const hitsAfter=((r.evs||[]).find(e=>e.t==='afterSurge')||{hits:0}).hits;const arm=(r.evs||[]).find(e=>e.t==='armor');
   if(dn==='Han & Chewie'&&hitsAfter>0)chk('WLD Han & Chewie ['+mode+'] seed '+seed+': Armor 1 cancela 1 impacto (evento armor '+JSON.stringify(arm)+')',!!arm&&arm.cut===1);
   if(dn==='Han & Chewie'&&hitsAfter>0)tick('wldArmor');
   const sup=(r.evs||[]).filter(e=>e.t==='suppress'&&e.unit===r.Z).length;chk('WLD '+label+' ['+mode+'] seed '+seed+': evento de Supresión del defensor al usar la carta',sup>=1);
   if(dn!=='Han & Chewie')chk('WLD '+label+' ['+mode+'] seed '+seed+': Han & Chewie usa Guardian 2 (popup guardián)',(r.evs||[]).some(e=>e.t==='atkAsk'&&/^guard/.test(e.kind||''))||hitsAfter===0||(!!arm&&arm.cut>=hitsAfter))}
  const guard=evs(r,'Wookiee Life Debt')[0].txt;chk('WLD '+label+' ['+mode+']: texto '+(dn==='Han & Chewie'?'solo Armor 1':'Armor 1 + Guardian 2 de Han & Chewie'),dn==='Han & Chewie'?!/Guardian/.test(guard):/Guardian 2/.test(guard));
  const kt=(u)=>((r.S.units[u]||{}).kwTmp||[]);chk('WLD '+label+' ['+mode+']: tras resolver el ataque no quedan keywords temporales',!kt(r.Z).includes('Armor 1')&&!kt(r.H).includes('Guardian 2'))}}
// restricciones: sin Chewbacca en el campo, Luke lejos de Han & Chewie
for(const [lab,dn,o] of [['sin Chewbacca','Han & Chewie',{noChew:true}],['Luke a más de Range 1 de Han & Chewie','Luke Skywalker',{far:true}]]){const r=atkG(2,dn,'played',o);tick('wldx');if(r.noch||r.err){chk('WLD '+lab+': ataque posible',false);continue}chk('WLD '+lab+': no se ofrece',evs(r,'Wookiee Life Debt').length===0)}
console.log('ORÁCULO 841 (Wookiee Life Debt): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,25).join('\n'):'SIN VIOLACIONES');
