// ORÁCULO 838 (cartas PERMANENT: efecto en la Ronda en que se juegan y en las siguientes)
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

const ui=n=>nm(n),ci=n=>cardOf(n).i;
const mk=(fac,us,hand)=>({faction:fac,units:us.map(n=>({id:typeof n==='number'?n:ui(n)})),hand:hand||[]});
const place=(S,uid,x,y)=>S.units[uid].minis.forEach((m,i)=>{m.x=x;m.y=y+i*1.2;m.dead=false});
// --- You Would Question Me?: espejo Aim/Dodge en la Ronda en que se juega Y en las siguientes (PERMANENT)
for(const mode of ['played','perm','none']){for(const tok of ['aim','dodge']){
  const S0=E.newGame(D,[mk('Empire',['Fifth Brother','Seventh Sister']),mk('Rebel',['Luke Skywalker'])],4,{});for(const id of Object.keys(S0.units))S0.units[id].deployed=true;
  if(mode==='played')S0.players[0].played=ci('You Would Question Me?');if(mode==='perm')S0.players[0].perm=[ci('You Would Question Me?')];
  const S=JSON.parse(JSON.stringify(S0));const [f,sv]=S.players[0].units;S.units[f].tokens[tok]=1;CC.questionCheck(D,S0,S,[]);tick('ywqm');
  const mir=tok==='aim'?'dodge':'aim';
  chk('You Would Question Me? ['+mode+'] Fifth gana '+tok+' → Seventh gana '+mir,mode==='none'?(S.units[sv].tokens[mir]||0)===0:S.units[sv].tokens[mir]===1);
  chk('You Would Question Me? ['+mode+'] '+tok+': popup Immobilize '+(mode==='none'?'no':'sí'),mode==='none'?!(S.pend||[]).some(x=>x.eff==='questionImm'):(S.pend||[]).some(x=>x.eff==='questionImm'))}}
// --- A Beautiful Friendship: el Commander (Ewok/Rebel) emite una Orden extra a una unidad Rebel/Ewok a Range 1
{const c=cardOf('A Beautiful Friendship');
 const mkg=(cmdName,friend,mode)=>{const S=E.newGame(D,[mk('Rebel',[cmdName,friend,'Rebel Troopers','Ewok Skirmishers']),mk('Empire',['Stormtroopers'])],5,{});S.format='standard';S.round=2;S.adv=[null,null];
  const [C,F,R,K]=S.players[0].units;for(const id of Object.keys(S.units))S.units[id].deployed=true;S.players[0].commander=C;
  place(S,C,20,20);place(S,F,24,20);place(S,R,60,20);place(S,K,50,40);place(S,S.players[1].units[0],20,60);
  if(mode==='played')S.players[0].played=c.i;if(mode==='perm'){S.players[0].perm=[c.i];S.players[0].played=null}return {S,C,F,R,K}};
 for(const mode of ['played','perm','none'])for(const [cn,fr] of [['Wicket','Rebel Troopers'],['Wicket','Ewok Skirmishers'],['Leia Organa','Ewok Skirmishers']]){
  const t=mkg(cn,fr,mode);const fid=t.F;const card=cardOf('Standing Orders');issue(t.S,card,t.C);tick('bf');
  const pd=(t.S.pend||[]).find(q=>q.eff==='bfOrder');
  if(mode==='none'){chk('Beautiful Friendship ['+mode+'] '+cn+'+'+fr+': sin la carta no hay popup',!pd);continue}
  chk('Beautiful Friendship ['+mode+'] '+cn+'+'+fr+': popup con la unidad a Range 1 ('+(pd?pd.cand.length:0)+')',!!pd&&pd.cand.includes(fid)&&pd.cand.length===(cn==='Leia Organa'&&fr==='Ewok Skirmishers'?1:1)&&!pd.cand.includes(t.R)&&!pd.cand.includes(t.C));
  if(pd){const r=E.apply(D,t.S,{t:'decide',p:0,uids:[fid]});const S2=r.state||t.S;chk('Beautiful Friendship ['+mode+'] '+cn+': la unidad elegida recibe Orden',!!(S2.units[fid].order&&S2.units[fid].order.faceup))}}
 // Wicket (Ewok) con un Rebel que NO es Ewok a Range 1 y uno Ewok: ambos válidos; un Rebel Commander no-Ewok (Leia) solo elige Ewoks
 {const t=mkg('Leia Organa','Rebel Troopers','played');issue(t.S,cardOf('Standing Orders'),t.C);chk('Beautiful Friendship: Commander Rebel no-Ewok (Leia) NO puede elegir una unidad Rebel que no es Ewok',!(t.S.pend||[]).some(q=>q.eff==='bfOrder'))}
 {const t=mkg('Wicket','Rebel Troopers','played');t.S.units[t.F].order={rank:'Corps',faceup:true};issue(t.S,cardOf('Standing Orders'),t.C);chk('Beautiful Friendship: unidad que ya tiene Orden no es elegible',!(t.S.pend||[]).some(q=>q.eff==='bfOrder'))}
 {const t=mkg('Wicket','Rebel Troopers','played');place(t.S,t.F,29,20);issue(t.S,cardOf('Standing Orders'),t.C);chk('Beautiful Friendship: unidad a más de Range 1 no es elegible',!(t.S.pend||[]).some(q=>q.eff==='bfOrder'))}}
console.log('ORÁCULO 838 (cartas PERMANENT en la Ronda en que se juegan): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,25).join('\n'):'SIN VIOLACIONES');
