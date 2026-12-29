// ORÁCULO 833 (No Escape en ATAQUES reales: el defensor no gasta Dodge/Surge; Orden con la carta; Engaged)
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
const atkId=nm('Stormtroopers'),defId=nm('Rebel Troopers');
const card=D.commands.find(c=>c.name==='No Escape');
const scene=(seed,withCard,ordered,defTok)=>{const S=E.newGame(D,[{faction:'Empire',units:[{id:atkId},{id:atkId}],hand:[]},{faction:'Rebel',units:[{id:defId}],hand:[]}],seed,{});S.format='standard';S.round=2;S.adv=[null,null];
 const [X,Y]=S.players[0].units,[Z]=S.players[1].units;
 S.units[X].minis.forEach((m,i)=>{m.x=20;m.y=20+i*1.2;m.ang=Math.PI/2;m.dead=false});S.units[Y].minis.forEach((m,i)=>{m.x=40;m.y=20+i*1.2;m.ang=Math.PI/2;m.dead=false});S.units[Z].minis.forEach((m,i)=>{m.x=20;m.y=30+i*1.2;m.ang=-Math.PI/2;m.dead=false});[X,Y,Z].forEach(u=>S.units[u].deployed=true);
 if(withCard){S.players[0].played=card.i;S.players[0].commander=null;const ev=[];CC.onIssue(D,S,{rnd:Math.random},0,card,ordered?[X]:[Y],ev)}
 S.units[Z].tokens.dodge=defTok;S.units[Z].tokens.surge=defTok;
 S.phase='activation';S.sub='acting';S.turn=0;S.lastPass=[false,false];S.units[X].order={rank:'Corps',faceup:true};S.cur={uid:X,actions:2,done:[],suppressed:false,needRally:false};return {S,X,Y,Z}};
const run=(seed,withCard,ordered)=>{const {S,X,Z}=scene(seed,withCard,ordered,3);const ch=AT.autoChoices(D,S,X,Z,true);if(!ch||!ch.length)return null;let r=E.apply(D,S,{t:'attack',p:0,uid:X,target:Z,choices:ch});if(r.error)return {err:r.error};let S2=r.state,g=0;
 while(S2.pend&&S2.pend.length&&g++<12){const pd=S2.pend[0];r=E.apply(D,S2,{t:'decide',p:pd.p,choice:pd.opts&&(pd.opts.includes('skip')?pd.opts[pd.opts.length-1]:pd.opts[0]),uids:pd.cand?pd.cand.slice(0,pd.min||0):undefined});if(r.error)break;S2=r.state}
 return {d:S2.units[Z].tokens.dodge,s:S2.units[Z].tokens.surge,ev:r.events||[]}};
let spentCtl=0;
for(let seed=1;seed<=20;seed++){const ctl=run(seed,false,false),a=run(seed,true,true),b=run(seed,true,false);tick('atk');
 if(!ctl||!a||!b){chk('No Escape seed '+seed+': el ataque se pudo realizar',false);continue}if(ctl.err||a.err||b.err){chk('No Escape seed '+seed+': error '+(ctl.err||a.err||b.err),false);continue}
 if(ctl.d<3||ctl.s<3)spentCtl++;
 chk('No Escape seed '+seed+': atacante CON la carta → el defensor conserva sus 3 Dodge y 3 Surge ('+a.d+'/'+a.s+')',a.d===3&&a.s===3);
 chk('No Escape seed '+seed+': carta en juego pero el atacante NO fue ordenado con ella → el defensor puede gastarlos (como el control: '+b.d+'/'+b.s+' vs '+ctl.d+'/'+ctl.s+')',b.d===ctl.d&&b.s===ctl.s)}
chk('control sensible: sin carta el defensor gasta Dodge o Surge en alguna partida ('+spentCtl+')',spentCtl>0);
// Engaged: unidad enemiga trabada con una unidad ordenada con la carta no puede gastar Aim/Dodge/Surge
{const {S,X,Y,Z}=scene(3,true,true,0);const U=S.units[X],V=S.units[Z];V.minis.forEach((m,i)=>{m.x=20;m.y=21.2+i*0.3});S.units[Z].tokens.aim=1;
 chk('No Escape engaged: precondición Engaged',AT.isEngaged(D,S,U)===true);chk('No Escape engaged: el enemigo trabado está bloqueado (tokLocked)',CC.tokLocked(D,S,Z)===true);
 chk('No Escape engaged: una unidad aliada no trabada no está bloqueada',CC.tokLocked(D,S,Y)===false);
 const W=scene(3,true,false,0);W.S.units[W.Z].minis.forEach((m,i)=>{m.x=20;m.y=21.2+i*0.3});chk('No Escape engaged: la trabada con una unidad NO ordenada con la carta no está bloqueada',CC.tokLocked(D,W.S,W.Z)===false)}
// El bloqueo solo afecta al enemigo trabado CON la unidad ordenada, no a otro enemigo cercano
{const S=E.newGame(D,[{faction:'Empire',units:[{id:atkId}],hand:[]},{faction:'Rebel',units:[{id:defId},{id:defId}],hand:[]}],3,{});S.format='standard';S.round=2;S.adv=[null,null];
 const X=S.players[0].units[0],[Z1,Z2]=S.players[1].units;S.units[X].minis.forEach((m,i)=>{m.x=20;m.y=20+i*1.2;m.dead=false});S.units[Z1].minis.forEach((m,i)=>{m.x=20;m.y=21.2+i*0.3;m.dead=false});S.units[Z2].minis.forEach((m,i)=>{m.x=20;m.y=26+i*1.2;m.dead=false});[X,Z1,Z2].forEach(u=>S.units[u].deployed=true);
 S.players[0].played=card.i;CC.onIssue(D,S,{rnd:Math.random},0,card,[X],[]);
 chk('No Escape engaged: Z1 (trabado) bloqueado',CC.tokLocked(D,S,Z1)===true);chk('No Escape engaged: Z2 (cercano pero NO trabado con la unidad ordenada) no bloqueado',CC.tokLocked(D,S,Z2)===false)}
// Unexpected, but not Unwelcome: Seventh Sister al atacar Special Forces/Corps con Orden boca abajo puede ganar hasta 2 Supresión y 1 Aim por cada una (popup 0|1|2)
{const ss=nm('Seventh Sister'),uc=D.commands.find(c=>c.name==='Unexpected, but not Unwelcome');chk('Unexpected: existe Seventh Sister',ss>=0);
 const trial=(defRank,faceup,hasOrder)=>{const dd=D.units.findIndex((u,i)=>!u.dup_of&&String(u.rank)===defRank&&String(u.faction).toUpperCase()==='REBEL'&&/Trooper$/.test(String(u.type)));
  const S=E.newGame(D,[{faction:'Empire',units:[{id:ss}],hand:[]},{faction:'Rebel',units:[{id:dd}],hand:[]}],3,{});S.format='standard';S.round=2;S.adv=[null,null];const X=S.players[0].units[0],Z=S.players[1].units[0];
  S.units[X].minis.forEach((m,i)=>{m.x=20;m.y=20+i*1.2;m.ang=Math.PI/2;m.dead=false});S.units[Z].minis.forEach((m,i)=>{m.x=20;m.y=30+i*1.2;m.ang=-Math.PI/2;m.dead=false});[X,Z].forEach(u=>S.units[u].deployed=true);
  S.players[0].played=uc.i;S.units[X].order={rank:'Commander',faceup:true};if(hasOrder)S.units[Z].order={rank:defRank,faceup};S.phase='activation';S.sub='acting';S.turn=0;S.lastPass=[false,false];S.cur={uid:X,actions:2,done:[],suppressed:false,needRally:false};
  const ch=AT.autoChoices(D,S,X,Z,true);if(!ch||!ch.length)return {noatk:true};let r=E.apply(D,S,{t:'attack',p:0,uid:X,target:Z,choices:ch});if(r.error)return {err:r.error};let S2=r.state,asked=null,g=0;
  while(S2.pend&&S2.pend.length&&g++<12){const pd=S2.pend[0];if(pd.eff==='ssUnx'||(pd.data&&/^ssUnx/.test(pd.data.kind||pd.data.key||''))){asked=pd.opts.slice();r=E.apply(D,S2,{t:'decide',p:pd.p,choice:'2'});}else r=E.apply(D,S2,{t:'decide',p:pd.p,choice:pd.opts&&pd.opts[pd.opts.length-1],uids:pd.cand?pd.cand.slice(0,pd.min||0):undefined});if(r.error)break;S2=r.state}
  return {asked,sup:S2.units[X].tokens.suppression,aim:S2.units[X].tokens.aim,S:S2,X}};
 for(const [rk,fu,ho,want] of [['Corps',false,true,true],['Corps',true,true,false],['Corps',false,false,false],['Commander',false,true,false],['Special Forces',false,true,true]]){const t=trial(rk,fu,ho);tick('unx');if(t.noatk){chk('Unexpected '+rk+': no hay unidad rebelde de ese rango para la prueba',rk==='Special Forces'||rk==='Commander');continue}if(t.err){chk('Unexpected '+rk+': '+t.err,false);continue}
  chk('Unexpected · defensor '+rk+(fu?' boca arriba':ho?' boca abajo':' sin Orden')+': popup '+(want?'sí':'no'),!!t.asked===want);if(want){chk('Unexpected: opciones 0|1|2',(t.asked||[]).slice().sort().join()==='0,1,2');chk('Unexpected: elige 2 → +2 Supresión y +2 Aim (obtenidos '+t.sup+'/'+t.aim+')',t.sup>=2&&t.aim>=2)}}}
console.log('ORÁCULO 833 (No Escape en ataques reales): '+nchk+' comprobaciones',JSON.stringify(cnt));
console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,25).join('\n'):'SIN VIOLACIONES');
