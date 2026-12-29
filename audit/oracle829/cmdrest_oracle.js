// ORÁCULO 829 (Rebellions Are Built on Hope en activación real, Defiance, For the Tribe, Unexpected but not Unwelcome, Inexorable Advance, We Are Mandalorians)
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

const ids=D.units.map((u,i)=>i).filter(i=>!D.units[i].dup_of);
const isTr=id=>/Trooper/.test(String(D.units[id].type)),isV=id=>/Vehicle/.test(String(D.units[id].type));
// ACTIVACIÓN REAL con Rebellions Are Built on Hope: «mientras una unidad Trooper aliada tiene Orden boca arriba … no puede ser Suprimida ni Entrar en Pánico»
const activ=(id,sup,card)=>{const S=mkG(id,0,1);const uid=S.players[0].units[0],U=S.units[uid];U.order={rank:'Corps',faceup:true};U.tokens.suppression=sup;
 if(card)S.cmdRound=[{p:0,card:'Rebellions Are Built on Hope',noSupp:true}];S.phase='activation';S.sub='choose';S.turn=0;S.lastPass=[false,false];
 let r=E.apply(D,S,{t:'activate',p:0,uid});if(r.error)return {err:r.error};let S2=r.state,g=0;while(S2.pend&&S2.pend.length&&g++<6){const pd=S2.pend[0];r=E.apply(D,S2,{t:'decide',p:pd.p,choice:pd.opts&&pd.opts[0],uids:pd.cand?pd.cand.slice(0,pd.min||0):undefined});if(r.error)break;S2=r.state}
 return {S:S2,uid,cur:S2.cur||{}}};
for(const id of ids){const cou=D.units[id].courage;if(typeof cou!=='number'||!isTr(id)||/Droid/.test(String(D.units[id].type)))continue;
 for(const card of [false,true]){const a=activ(id,2*cou+3,card);tick('rebel');if(a.err){chk('Rebellions activación '+D.units[id].name+': '+a.err,false);continue}
  const pan=!!a.cur.panicked;if(!card){globalThis.basePan=(globalThis.basePan||0)+(pan?1:0);continue}chk('Rebellions · '+D.units[id].name+' CON carta: no entra en Pánico',pan===false);
  chk('Rebellions · '+D.units[id].name+': conserva sus 2 acciones (no Suprimida ni Pánico)',a.cur.actions===2);
  chk('Rebellions · '+D.units[id].name+': el Rally sí se hace (tokens < inicial)',a.S.units[a.uid].tokens.suppression<2*cou+3)}}
chk('Rebellions: la prueba base (sin carta) sí produce Pánico en muchas unidades ('+globalThis.basePan+')',globalThis.basePan>=50);
// Sin Orden boca arriba la carta no protege
{const id=ids.find(i=>D.units[i].name==='Stormtroopers'),S=mkG(id,0,1),uid=S.players[0].units[0],U=S.units[uid];U.order={rank:'Corps',faceup:true};
 chk('Rebellions: noSupp false con Orden boca arriba pero sin carta',CC.noSupp(D,S,uid)===false);S.cmdRound=[{p:0,card:'Rebellions Are Built on Hope',noSupp:true}];chk('Rebellions: noSupp true con carta+Orden boca arriba',CC.noSupp(D,S,uid)===true);U.order.faceup=false;chk('Rebellions: noSupp false con Orden boca abajo',CC.noSupp(D,S,uid)===false);U.order=null;chk('Rebellions: noSupp false sin Orden',CC.noSupp(D,S,uid)===false)}
// Defiance: solo si el Comandante es un Wookiee Trooper y la unidad ordenada tiene Heridas o bajas → 1 Aim, 1 Dodge, 1 Surge
{const c=cmd('Defiance');const chew=ids.filter(i=>/Wookiee Trooper/.test(String(D.units[i].type))&&/Commander/i.test(String(D.units[i].rank)));chk('Defiance: hay Comandantes Wookiee Trooper',chew.length>0);
 for(const cm of chew)for(const tgt of ['wound','dead','none'])for(const cmdOk of [true,false]){const S=E.newGame(D,[{faction:facOf(cm),units:[{id:cmdOk?cm:ids.find(i=>/Trooper/.test(String(D.units[i].type))&&/Commander/i.test(String(D.units[i].rank))&&!/Wookiee/.test(String(D.units[i].type))&&facOf(i)===facOf(cm))||ids[0]},{id:ids.find(i=>D.units[i].name==='Stormtroopers')}],hand:[]},{faction:'Rebel',units:[{id:7}],hand:[]}],3,{});S.format='standard';S.round=2;
  S.players[0].units.forEach((uid,k)=>{S.units[uid].minis.forEach((m,i)=>{m.x=20+k*3;m.y=20+i*1.2;m.dead=false});S.units[uid].deployed=true});S.players[1].units.forEach(uid=>{S.units[uid].minis.forEach((m,i)=>{m.x=70;m.y=5+i});S.units[uid].deployed=true});
  const cmdr=S.players[0].units[0];S.players[0].commander=cmdr;const uid=S.players[0].units[1],U=S.units[uid];
  if(tgt==='wound')U.minis[0].wounds=1;if(tgt==='dead'&&U.minis.length>1)U.minis[1].dead=true;else if(tgt==='dead')U.minis[0].wounds=0;
  const hurt=U.minis.some(m=>m.dead||m.wounds>0);const isCmdWook=/Wookiee Trooper/.test(String(D.units[S.units[cmdr].def].type));
  const b=Object.assign({},U.tokens);issue(S,c,uid);tick('defiance');const want=isCmdWook&&hurt?1:0;
  for(const t of ['aim','dodge','surge'])chk('Defiance · cmdr '+D.units[S.units[cmdr].def].name+' · '+tgt+': +'+want+' '+t,(U.tokens[t]||0)-(b[t]||0)===want)}}
// For the Tribe: Dauntless y Relentless a toda unidad ordenada; Recover opcional (popup)
{const c=cmd('For the Tribe');for(const id of ids.filter((x,k)=>k%2===0)){const S=mkG(id,0,1),uid=S.players[0].units[0],U=S.units[uid];U.tokens.suppression=1;issue(S,c,uid);tick('tribe');
  for(const k of ['dauntless','relentless'])chk('For the Tribe · '+D.units[id].name+': gana '+k,kwHas(U,k));
  const pd=(S.pend||[])[0];chk('For the Tribe · '+D.units[id].name+': Recover como popup {recover,skip}',!!pd&&pd.opts.slice().sort().join()==='recover,skip')}}
// Unexpected, but not Unwelcome: la unidad ordenada hace Recover (obligatorio: sin skip)
{const c=cmd('Unexpected, but not Unwelcome');for(const id of ids.filter((x,k)=>k%2===1)){const S=mkG(id,0,1),uid=S.players[0].units[0],U=S.units[uid];U.tokens.suppression=2;issue(S,c,uid);tick('unexp');
  const pd=(S.pend||[])[0];const auto=(U.tokens.suppression<2);chk('Unexpected · '+D.units[id].name+': hace Recover (automático o decisión sin skip)',auto||(pd&&!(pd.opts||[]).includes('skip')))}}
// Inexorable Advance: Suppressive a armas Ranged de Trooper con icono Corps (nunca a Melee ni a otros rangos)
{const c=cmd('Inexorable Advance');for(const id of ids){const S=mkG(id,0,1),uid=S.players[0].units[0],U=S.units[uid];issue(S,c,uid);tick('inex');const want=isTr(id)&&String(D.units[id].rank)==='Corps';
  const has=(U.wkRound||[]).some(k=>/^suppressive/i.test(k));chk('Inexorable Advance · '+D.units[id].name+' ('+D.units[id].rank+'): Suppressive '+(want?'sí':'no'),has===want)}}
// We Are Mandalorians: Inspire 2 esta Ronda + Move Speed-1 opcional
{const c=cmd('We Are Mandalorians');for(const id of ids.filter((x,k)=>k%2===0)){const S=mkG(id,0,1),uid=S.players[0].units[0],U=S.units[uid];issue(S,c,uid);tick('wam');
  chk('We Are Mandalorians · '+D.units[id].name+': Inspire 2',kwHas(U,'inspire 2'));const pd=(S.pend||[])[0];chk('We Are Mandalorians · '+D.units[id].name+': Move opcional {move,skip}',!!pd&&pd.opts.slice().sort().join()==='move,skip')}}
console.log('ORÁCULO 829 (cartas restantes y Rebellions en activación real): '+nchk+' comprobaciones',JSON.stringify(cnt));
console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,25).join('\n'):'SIN VIOLACIONES');
