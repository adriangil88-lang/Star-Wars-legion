// ORÁCULO 830 (See You In Hell y That's Just Good Business en activación real: no Suprimido ni Pánico, pero el Rally NO se salta)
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
const CASES=[['See You In Hell','Han Solo'],["That's Just Good Business",'Hondo Ohnaka']];
const activ=(id,sup,seed,card)=>{const S=E.newGame(D,[{faction:facOf(id),units:[{id}],hand:[]},{faction:'Rebel',units:[{id:7}],hand:[]}],seed,{});S.format='standard';S.round=2;S.adv=[null,null];
 for(const p of [0,1])S.players[p].units.forEach(u=>{S.units[u].minis.forEach((m,i)=>{m.x=20+p*50;m.y=20+i;m.dead=false});S.units[u].deployed=true});
 const uid=S.players[0].units[0],U=S.units[uid];U.order={rank:String(D.units[id].rank)==='Commander'?'Commander':'Corps',faceup:true};U.tokens.suppression=sup;
 if(card)S.cmdRound=[{p:0,card,noSuppWho:D.units[id].name}];S.phase='activation';S.sub='choose';S.turn=0;S.lastPass=[false,false];
 let r=E.apply(D,S,{t:'activate',p:0,uid});if(r.error)return {err:r.error};let S2=r.state,g=0;while(S2.pend&&S2.pend.length&&g++<6){const pd=S2.pend[0];r=E.apply(D,S2,{t:'decide',p:pd.p,choice:pd.opts&&pd.opts[0],uids:pd.cand?pd.cand.slice(0,pd.min||0):undefined});if(r.error)break;S2=r.state}
 return {S:S2,uid,cur:S2.cur||{}}};
for(const [card,nm] of CASES){const id=ids.find(i=>D.units[i].name===nm);chk(card+': existe la unidad '+nm,id!==undefined);if(id===undefined)continue;
 const cou=D.units[id].courage;let rallied=0,runs=0;
 for(let seed=1;seed<=24;seed++){const a=activ(id,2*(+cou||1)+4,seed,card);tick('act');if(a.err){chk(card+': activación '+a.err,false);continue}runs++;
  chk(card+' ('+nm+') seed '+seed+': no entra en Pánico',!a.cur.panicked);chk(card+' ('+nm+') seed '+seed+': conserva sus 2 acciones',a.cur.actions===2);
  if(a.S.units[a.uid].tokens.suppression<2*(+cou||1)+4)rallied++}
 chk(card+': el Rally SÍ se hace (la carta no lo salta): se quitó Supresión en alguna de '+runs+' partidas ('+rallied+')',rallied>0)}
console.log('ORÁCULO 830 (cannot be Suppressed or Panicked sin saltar el Rally): '+nchk+' comprobaciones',JSON.stringify(cnt));
console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,25).join('\n'):'SIN VIOLACIONES');
