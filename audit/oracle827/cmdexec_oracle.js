// ORÁCULO 827 (cartas de mando EJECUTADAS: onIssue/onReveal sobre todas las unidades del juego vs texto de la carta)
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
const CARDS=['My Ally Is the Force','Hold at Any Cost','Evasive Maneuvers','Preservation Protocols','A Machine Made For Killing','Diversionary Tactics'];
const ids=D.units.map((u,i)=>i).filter(i=>!D.units[i].dup_of);
for(const cn of CARDS){const c=cmd(cn),ex=parse(c);
 chk(cn+': el parser encuentra al menos un token o keyword',Object.keys(ex.tok).length+ex.kw.length>0);
 for(const id of ids){const S=mkG(id,0,1),uid=S.players[0].units[0],U=S.units[uid];const type=String(D.units[id].type);
  const before=Object.assign({},U.tokens);issue(S,c,uid);tick('issue');
  const applies=!ex.only||(ex.only==='trooper'?/Trooper/.test(type):/Vehicle/.test(type));
  for(const t in ex.tok){const got=(U.tokens[t]||0)-(before[t]||0);chk(cn+' · '+D.units[id].name+' ('+type+'): '+t+' esperado '+(applies?ex.tok[t]:0)+' obtenido '+got,got===(applies?ex.tok[t]:0))}
  for(const k of ex.kw)chk(cn+' · '+D.units[id].name+': keyword '+k+(applies?' debe':' no debe')+' ganarse',kwHas(U,k)===applies);
  chk(cn+' · '+D.units[id].name+': sin decisiones pendientes',!(S.pend&&S.pend.length))}}
// Evasive Maneuvers: Nimble a TODOS los Vehículos aliados al revelar (con o sin Orden), nunca a no-Vehículos ni enemigos
{const c=cmd('Evasive Maneuvers');for(const id of ids){const S=mkG(id,1,1);S.players[0].played=c.i;const ev=[];CC.onReveal(D,S,{rnd:Math.random},ev);tick('reveal');const isV=/Vehicle/.test(String(D.units[id].type));
  for(const uid of S.players[0].units)chk('Evasive Maneuvers reveal · '+D.units[id].name+': Nimble '+(isV?'sí':'no'),kwHas(S.units[uid],'nimble')===isV);
  for(const uid of S.players[1].units)chk('Evasive Maneuvers reveal: enemigo sin Nimble',!kwHas(S.units[uid],'nimble')||/Nimble/i.test(JSON.stringify(D.units[7].kw)))}}
// General Kenobi: 1 Surge por cada OTRA unidad aliada a Range 1 (6"); aliados lejanos no cuentan
{const c=cmd('General Kenobi');for(const id of ids.filter((x,k)=>k%3===0)){for(let near=0;near<=2;near++)for(let far=0;far<=1;far++){const S=mkG(id,near+far,1);S.players[0].units.forEach((uid,k)=>{if(k===0)return;const U=S.units[uid];const isNear=k<=near;U.minis.forEach((m,i)=>{m.x=20+(isNear?4:14)+k*0.01;m.y=20+i*1.2})});
  const uid=S.players[0].units[0],U=S.units[uid],b=U.tokens.surge||0;issue(S,c,uid);tick('kenobi');chk('General Kenobi · '+D.units[id].name+': '+near+' cercanos+'+far+' lejanos → surge '+near+' (obtenido '+((U.tokens.surge||0)-b)+')',(U.tokens.surge||0)-b===near)}}}
// Crush Them!: 1 Surge por cada unidad enemiga derrotada
{const c=cmd('Crush Them!');for(const id of ids.filter((x,k)=>k%3===1)){for(let d=0;d<=3;d++){const S=mkG(id,0,3);S.players[1].units.slice(0,d).forEach(u=>{S.units[u].defeated=true});const uid=S.players[0].units[0],U=S.units[uid],b=U.tokens.surge||0;issue(S,c,uid);tick('crush');chk('Crush Them! · '+D.units[id].name+': '+d+' derrotadas → surge '+d,(U.tokens.surge||0)-b===d)}}}
// Decisiones del jugador: cartas con «may»/«or» en la cláusula de Orden deben salir como POPUP (opciones = las del texto; «skip» solo con «may»), sin dar nada automáticamente
{const POP=['Unstoppable Advance','Speak Softly and Drive a Big Tank','Roger, Roger!','Courage of the Rebellion','Attack Of the Clones','Imperial Discipline','No Time For Sorrows','Rebellions Are Built on Hope','Aggressive Negotiations','We Protect Our Own','Death Before Defeat','Mandalore Will Survive','A New Beginning'];
 const sid=D.units.findIndex(u=>u.name==='Stormtroopers'&&!u.dup_of);
 for(const cn of POP){const c=cmd(cn),t=String(c.txt||c.text||'');const first=t.split(/\.\s/)[0].toLowerCase();const want=new Set();
  if(/dodge token/.test(first))want.add('dodge');if(/aim token/.test(first))want.add('aim');if(/surge token/.test(first))want.add('surge');
  if(/gain 1 suppression/.test(first))want.add('suppression');if(/remove 1 suppression/.test(first))want.add('unsupp');
  if(/\bmove\b/.test(first))want.add('move');if(/recover/.test(first))want.add('recover');if(/\bmay\b/.test(first))want.add('skip');
  const S=mkG(sid,0,1),uid=S.players[0].units[0],U=S.units[uid];U.tokens.suppression=1;const b=JSON.stringify(U.tokens);issue(S,c,uid);tick('popup');
  const pd=(S.pend||[])[0];const got=new Set(pd&&pd.opts?pd.opts.map(o=>o==='movefull'?'move':o):[]);
  chk(cn+': sale como popup de decisión del jugador',!!pd&&pd.p===0);
  chk(cn+': opciones esperadas {'+[...want].sort()+'} obtenidas {'+[...got].sort()+'}',[...want].sort().join()===[...got].sort().join());
  chk(cn+': no da fichas automáticamente antes de elegir',JSON.stringify(U.tokens)===b)}}
console.log('ORÁCULO 827 (cartas de mando ejecutadas): '+nchk+' comprobaciones',JSON.stringify(cnt));
console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,25).join('\n'):'SIN VIOLACIONES');
