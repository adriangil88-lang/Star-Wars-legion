// ORÁCULO 837 (cartas de mando en ATAQUES reales III: Let the Executions Begin!, Focused on the Kill, Bring It Down!)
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

const sid=nm('Stormtroopers'),b1=nm('B1 Battle Droids'),pog=nm('Poggle the Lesser'),dk=nm('Droidekas');
const evHas=(r,card,re)=>(r.evs||[]).some(e=>e.t==='cmdfx'&&e.card===card&&(!re||re.test(e.txt||'')));
const reveal=(S,c,p)=>{S.players[p||0].played=c.i;CC.onReveal(D,S,{rnd:Math.random},[])};
// --- Let the Executions Begin!: Corps Trooper aliado gana SURGE: CRIT si el defensor está a Range 2 y en LOS de Poggle
{const c=cardOf('Let the Executions Begin!');chk('LEB: existen B1, Poggle, Droidekas',b1>=0&&pog>=0&&dk>=0);
 const run=(aId,card,py,seed)=>{global.EXTRA=pog;const r=attack(seed||1,aId,sid,'Separatist','Empire',(S,X,Z)=>{const Y=S.players[0].units[1];S.units[Y].minis.forEach((m,i)=>{m.x=22;m.y=py+i*1.2});if(card)reveal(S,c)});global.EXTRA=null;return r};
 for(let seed=1;seed<=3;seed++){
  const near2=run(b1,true,27,seed),far=run(b1,true,2,seed),nocard=run(b1,false,27,seed),heavy=run(dk,true,27,seed);tick('leb');
  if([near2,far,nocard,heavy].some(r=>r.noch||r.err)){chk('LEB seed '+seed+': ataque posible '+[near2,far,nocard,heavy].map(r=>r.err||r.reason||'').join('|'),false);continue}
  chk('LEB seed '+seed+': B1 con Poggle a ≤Range 2 del defensor gana Surge: Crit',evHas(near2,'Let the Executions Begin!',/CRIT/));
  const edge=run(b1,true,20,seed);if(!edge.noch&&!edge.err)chk('LEB seed '+seed+': Poggle a ~9" (dentro de Range 2) sí concede Surge: Crit',evHas(edge,'Let the Executions Begin!',/CRIT/));
  const mid=run(b1,true,13,seed);if(!mid.noch&&!mid.err)chk('LEB seed '+seed+': Poggle a ~16" (>Range 2, <24") no concede Surge: Crit',!evHas(mid,'Let the Executions Begin!'));
  {const dc=(r,k)=>((r.evs||[]).find(e=>e.t==='roll')||{dice:[]}).dice.filter(x=>x===k).length,af=r=>(r.evs||[]).find(e=>e.t==='afterSurge');
   if(af(near2)&&af(nocard)){chk('LEB seed '+seed+': el SURGE se convierte en CRIT ('+JSON.stringify(af(near2))+' dados h'+dc(near2,'hit')+' c'+dc(near2,'crit')+' s'+dc(near2,'surge')+')',af(near2).crits===dc(near2,'crit')+dc(near2,'surge')&&af(near2).hits===dc(near2,'hit'));tick('lebSurge')}}
  chk('LEB seed '+seed+': Poggle lejos (>Range 2) no concede Surge: Crit',!evHas(far,'Let the Executions Begin!'));
  chk('LEB seed '+seed+': sin la carta no hay Surge: Crit',!evHas(nocard,'Let the Executions Begin!'));
  chk('LEB seed '+seed+': Droidekas (no Corps) no ganan Surge: Crit',!evHas(heavy,'Let the Executions Begin!'))}}
// --- Focused on the Kill: IG-88 ataca a unidad con Bounty y el defensor no puede gastar fichas
{const c=cardOf('Focused on the Kill'),ig=nm('IG-88');let spentCtl=0,seen=0;
 for(let seed=1;seed<=8;seed++){const set=(card,bounty)=>(S,X,Z)=>{S.units[Z].tokens.dodge=2;S.units[Z].tokens.bounty=bounty;if(card)reveal(S,c)};
  const w=attack(seed,ig,sid,'Empire','Empire',set(true,1)),nb=attack(seed,ig,sid,'Empire','Empire',set(true,0)),ctl=attack(seed,ig,sid,'Empire','Empire',set(false,1));tick('fok');
  if([w,nb,ctl].some(r=>r.noch||r.err)){chk('FoK seed '+seed+': ataque posible '+[w,nb,ctl].map(r=>r.err||r.reason||'').join('|'),false);continue}
  const dg=r=>r.S.units[r.Z].defeated?2:(r.S.units[r.Z].tokens.dodge||0);
  chk('FoK seed '+seed+': con Bounty y carta el defensor conserva sus 2 Dodge ('+dg(w)+')',dg(w)===2);
  if(dg(nb)<2)seen++;if(dg(ctl)<2)spentCtl++}
 for(let seed=1;seed<=4;seed++){const pm=attack(seed,ig,sid,'Empire','Empire',(S,X,Z)=>{S.units[Z].tokens.dodge=2;S.units[Z].tokens.bounty=1;reveal(S,c);S.players[0].perm=[c.i];S.players[0].played=null});tick('fok2');
  if(pm.noch||pm.err){chk('FoK perm: ataque posible',false);continue}chk('FoK (en perm, otra Ronda) seed '+seed+': el defensor conserva sus 2 Dodge',(pm.S.units[pm.Z].defeated?2:(pm.S.units[pm.Z].tokens.dodge||0))===2)}
 chk('FoK sensibilidad: sin Bounty el defensor sí gasta Dodge en algún ataque (visto '+seen+')',seen>0);chk('FoK sensibilidad: sin la carta el defensor gasta Dodge ('+spentCtl+')',spentCtl>0)}
// --- Bring It Down!: gastar 1 Observation del defensor → SUPPRESSIVE (Trooper) / Impact 1 (Vehicle)
{const c=cardOf('Bring It Down!'),ct=nm('Phase II Clone Troopers'),atst=D.units.findIndex(u=>u.name==='AT-ST'&&!u.dup_of);
 const run=(seed,dId,fd,obs,card)=>{global.PICKUSE=true;const r=attack(seed,ct,dId,'Republic',fd,(S,X,Z)=>{S.units[Z].tokens.observation=obs;if(card)reveal(S,c)});global.PICKUSE=false;return r};
 for(let seed=1;seed<=4;seed++){
  const tr=run(seed,sid,'Empire',2,true),tr0=run(seed,sid,'Empire',0,true),trc=run(seed,sid,'Empire',2,false),ve=run(seed,atst,'Empire',2,true);tick('bid');
  if([tr,tr0,trc,ve].some(r=>r.noch||r.err)){chk('BID seed '+seed+': ataque posible '+[tr,tr0,trc,ve].map(r=>r.err||r.reason||'').join('|'),false);continue}
  const ob=r=>r.S.units[r.Z].tokens.observation||0;
  chk('BID seed '+seed+': Trooper defensor → Suppressive y −1 Observation ('+ob(tr)+')',evHas(tr,'Bring It Down!',/Suppressive/i)&&ob(tr)===1);
  chk('BID seed '+seed+': sin Observation no hay efecto',!evHas(tr0,'Bring It Down!'));
  chk('BID seed '+seed+': sin la carta no se gasta Observation',!evHas(trc,'Bring It Down!')&&ob(trc)===2);
  chk('BID seed '+seed+': Vehicle defensor → Impact 1 y −1 Observation ('+ob(ve)+')',evHas(ve,'Bring It Down!',/Impact 1/i)&&ob(ve)===1)}}
console.log('ORÁCULO 837 (cartas de mando en ataques reales III): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,25).join('\n'):'SIN VIOLACIONES');
