// ORÁCULO 834 (Come and Prove It en ATAQUES reales: dado de defensa extra, Dodge de Seventh Sister, Indomitable)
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
const card=D.commands.find(c=>c.name==='Come and Prove It');
const atk=nm('Stormtroopers');
const run=(seed,defName,withCard,order)=>{const dd=nm(defName);const S=E.newGame(D,[{faction:'Empire',units:[{id:atk}],hand:[]},{faction:'Empire',units:[{id:dd}],hand:[]}],seed,{});S.format='standard';S.round=2;S.adv=[null,null];
 const X=S.players[0].units[0],Z=S.players[1].units[0];S.units[X].minis.forEach((m,i)=>{m.x=20;m.y=20+i*1.2;m.ang=Math.PI/2;m.dead=false});S.units[Z].minis.forEach((m,i)=>{m.x=20;m.y=30+i*1.2;m.ang=-Math.PI/2;m.dead=false});S.units[X].deployed=S.units[Z].deployed=true;
 if(withCard){S.players[1].played=card.i;CC.onReveal(D,S,{rnd:Math.random},[])}if(order)S.units[Z].order={rank:String(D.units[dd].rank),faceup:order==='up'};
 S.phase='activation';S.sub='acting';S.turn=0;S.lastPass=[false,false];S.units[X].order={rank:'Corps',faceup:true};S.cur={uid:X,actions:2,done:[],suppressed:false,needRally:false};
 const ch=AT.autoChoices(D,S,X,Z,true);if(!ch||!ch.length)return null;let r=E.apply(D,S,{t:'attack',p:0,uid:X,target:Z,choices:ch});if(r.error)return {err:r.error};let S2=r.state,g=0,evs=(r.events||[]).slice();
 while(S2.pend&&S2.pend.length&&g++<12){const pd=S2.pend[0];r=E.apply(D,S2,{t:'decide',p:pd.p,choice:pd.opts&&pd.opts[pd.opts.length-1],uids:pd.cand?pd.cand.slice(0,pd.min||0):undefined});if(r.error)break;S2=r.state;evs.push(...(r.events||[]))}
 const def=evs.find(e=>e.t==='defense');return {n:def?def.dice.length:0,dodgeEv:evs.some(e=>e.t==='cmdfx'&&e.card==='Come and Prove It'&&/Esquiva/.test(e.txt)),dieEv:evs.some(e=>e.t==='cmdfx'&&e.card==='Come and Prove It'&&/dado de defensa/.test(e.txt)),S:S2,Z}};
let extraSeen=0;
for(const [dn,ord] of [['Seventh Sister','up'],['Seventh Sister','down'],['Seventh Sister',null],['Fifth Brother','up'],['Stormtroopers','up']]){
 for(let seed=1;seed<=10;seed++){const ctl=run(seed,dn,false,ord),w=run(seed,dn,true,ord);tick('cpi');if(!ctl||!w||ctl.err||w.err){chk('Come and Prove It '+dn+' seed '+seed+': ataque posible '+((ctl&&ctl.err)||(w&&w.err)||''),false);continue}
  const special=/Seventh Sister|Fifth Brother/.test(dn);const want=special&&ctl.n>0?1:0;if(want&&w.n===ctl.n+1)extraSeen++;
  chk('Come and Prove It · '+dn+(ord?' ('+ord+')':'')+' seed '+seed+': dados de defensa '+ctl.n+'→'+w.n+' (esperado +'+want+')',w.n===ctl.n+want);
  const wantDodge=dn==='Seventh Sister'&&ord==='up';chk('Come and Prove It · '+dn+(ord?' ('+ord+')':'')+' seed '+seed+': Dodge al ser objetivo '+(wantDodge?'sí':'no'),w.dodgeEv===wantDodge);
  chk('Come and Prove It · '+dn+' seed '+seed+': sin carta no hay efectos',!ctl.dodgeEv&&!ctl.dieEv)}}
chk('sensibilidad: se vio el dado extra en alguna partida ('+extraSeen+')',extraSeen>0);
// Indomitable al revelar la carta (solo Fifth Brother y Seventh Sister), no a otras unidades
{const S=E.newGame(D,[{faction:'Empire',units:[{id:nm('Seventh Sister')},{id:nm('Fifth Brother')},{id:atk}],hand:[]},{faction:'Rebel',units:[{id:7}],hand:[]}],3,{});S.players[0].played=card.i;CC.onReveal(D,S,{rnd:Math.random},[]);
 const [A,B,C]=S.players[0].units;const has=u=>(S.units[u].kwAdd||[]).some(k=>/^indomitable/i.test(k));chk('Come and Prove It: Seventh Sister gana Indomitable',has(A));chk('Come and Prove It: Fifth Brother gana Indomitable',has(B));chk('Come and Prove It: otras unidades no',!has(C))}
console.log('ORÁCULO 834 (Come and Prove It en ataques reales): '+nchk+' comprobaciones',JSON.stringify(cnt));
console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,25).join('\n'):'SIN VIOLACIONES');
