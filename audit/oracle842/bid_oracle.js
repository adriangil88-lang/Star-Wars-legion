// ORÁCULO 842 (efectos concedidos durante el ataque: Impact 1 y Suppressive de Bring It Down!)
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

const sid=nm('Stormtroopers'),ct=nm('Phase II Clone Troopers'),atst=nm('AT-ST');const bid=cardOf('Bring It Down!');
const reveal2=(S)=>{S.players[0].played=bid.i;CC.onReveal(D,S,{rnd:Math.random},[])};
const ev1=(r,t)=>(r.evs||[]).find(e=>e.t===t);
for(let seed=1;seed<=8;seed++){
 const run=(dId,fd,obs,card)=>{global.PICKUSE=true;const r=attack(seed,ct,dId,'Republic',fd,(S,X,Z)=>{S.units[Z].tokens.observation=obs;if(card)reveal2(S)});global.PICKUSE=false;return r};
 const w=run(atst,'Empire',1,true),c=run(atst,'Empire',1,false),z=run(atst,'Empire',0,true);tick('impact');
 if([w,c,z].some(r=>r.noch||r.err)){chk('Impact seed '+seed+': ataque posible',false);continue}
 const h=(ev1(w,'afterSurge')||{hits:0}).hits,aw=ev1(w,'armor'),ac=ev1(c,'armor'),az=ev1(z,'armor');
 if(h>0&&aw){chk('Bring It Down! seed '+seed+': Impact 1 vs Vehicle con Armor (impact='+aw.impact+', hits '+h+')',aw.impact===1);chk('Bring It Down! seed '+seed+': control sin carta no tiene Impact',(ac&&ac.impact)===0);chk('Bring It Down! seed '+seed+': sin Observation no tiene Impact',(az&&az.impact)===0);tick('impactSeen')}}
for(let seed=1;seed<=8;seed++){
 const run=(obs,card)=>{global.PICKUSE=true;const r=attack(seed,ct,sid,'Republic','Empire',(S,X,Z)=>{S.units[Z].tokens.observation=obs;if(card)reveal2(S)});global.PICKUSE=false;return r};
 const w=run(1,true),c=run(1,false);tick('supp');if(w.noch||c.noch||w.err||c.err){chk('Suppressive seed '+seed+': ataque posible',false);continue}
 const sup=r=>r.S.units[r.Z].defeated?null:(r.S.units[r.Z].tokens.suppression||0);
 if(sup(w)!==null&&sup(c)!==null){tick('suppSeen');chk('Bring It Down! seed '+seed+': Suppressive da +1 Supresión extra al Trooper defensor ('+sup(c)+'→'+sup(w)+')',sup(w)===sup(c)+1)}}
// Sneaky Scouting: el SURGE convertido cuenta como HIT (no CRIT) → afterSurge.hits = hits+surges, crits = crits
{const sn=cardOf('Sneaky Scouting'),rt=nm('Rebel Troopers');let seen=0;
 for(let seed=1;seed<=10;seed++){global.PICKUSE=true;const w=attack(seed,rt,sid,'Rebel','Empire',(S,X,Z)=>{S.units[Z].tokens.observation=2;S.players[0].played=sn.i});global.PICKUSE=false;tick('sneaky2');
  if(w.noch||w.err){chk('Sneaky seed '+seed+': ataque posible',false);continue}
  const roll=(w.evs.find(e=>e.t==='roll')||{dice:[]}).dice,af=ev1(w,'afterSurge'),n=k=>roll.filter(x=>x===k).length;
  if(af&&n('surge')>0){seen++;chk('Sneaky Scouting seed '+seed+': surge→HIT (dados h'+n('hit')+' c'+n('crit')+' s'+n('surge')+' → '+JSON.stringify(af)+')',af.hits===n('hit')+n('surge')&&af.crits===n('crit'))}}
 chk('sensibilidad Sneaky con surge visto ('+seen+')',seen>0)}
chk('sensibilidad Impact visto',(cnt.impactSeen||0)>0);chk('sensibilidad Suppressive visto',(cnt.suppSeen||0)>0);
console.log('ORÁCULO 842 (efectos concedidos durante el ataque): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,25).join('\n'):'SIN VIOLACIONES');
