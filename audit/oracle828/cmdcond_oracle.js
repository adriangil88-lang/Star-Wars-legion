// ORÁCULO 828 (cartas de mando condicionales ejecutadas: Last Stand, Flexible Strategy, A New Beginning, Flow of the Force)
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

const ids=D.units.map((u,i)=>i).filter(i=>!D.units[i].dup_of);const rk=id=>String(D.units[id].rank);
// Last Stand: solo Commander/Operative; Indomitable; 1 ficha (Aim/Dodge/Suppression a elegir) por cada Herida, máx 3
{const c=cmd('Last Stand');for(const id of ids){const isCO=/Commander|Operative/i.test(rk(id));for(const w of [0,1,2,4]){const S=mkG(id,0,1),uid=S.players[0].units[0],U=S.units[uid];
  const live=U.minis.filter(m=>!m.dead);let left=w;for(const m of live){const k=Math.min(left,Math.max(0,(D.units[id].w||1)-1));m.wounds=k;left-=k}const real=live.reduce((a,m)=>a+(m.wounds||0),0);
  issue(S,c,uid);tick('laststand');const pend=(S.pend||[]).filter(p=>p.eff==='cmdOpt');const wantN=isCO?Math.min(3,real):0;
  chk('Last Stand · '+D.units[id].name+' ('+rk(id)+', '+real+' heridas): '+wantN+' popups de ficha (obtenidos '+pend.length+')',pend.length===wantN);
  if(pend.length)chk('Last Stand · '+D.units[id].name+': opciones aim|dodge|suppression',pend[0].opts.slice().sort().join()==='aim,dodge,suppression');
  if(w===0)chk('Last Stand · '+D.units[id].name+': Indomitable '+(isCO?'sí':'no'),kwHas(U,'indomitable')===isCO)}}}
// Flexible Strategy: Trooper → quitar 1 Supresión o Move Speed 1 (+skip); Vehicle → Aim o Dodge (+skip)
{const c=cmd('Flexible Strategy');for(const id of ids){const type=String(D.units[id].type),S=mkG(id,0,1),uid=S.players[0].units[0];S.units[uid].tokens.suppression=1;issue(S,c,uid);tick('flex');
  const pd=(S.pend||[])[0],opts=pd?pd.opts.map(o=>o==='movefull'?'move':o).sort().join():'';const want=/Vehicle/.test(type)?'aim,dodge,skip':/Trooper/.test(type)?'move,skip,unsupp':'';
  chk('Flexible Strategy · '+D.units[id].name+' ('+type+'): opciones {'+want+'} obtenidas {'+opts+'}',opts===want)}}
// A New Beginning: solo Trooper de base pequeña; elige Aim o Dodge
{const c=cmd('A New Beginning');for(const id of ids){const type=String(D.units[id].type),small=D.units[id].size==='small',S=mkG(id,0,1),uid=S.players[0].units[0];issue(S,c,uid);tick('anb');
  const want=/Trooper/.test(type)&&small;const pd=(S.pend||[]).find(p=>p.eff==='cmdOpt');
  chk('A New Beginning · '+D.units[id].name+' ('+type+', '+D.units[id].size+'): popup '+(want?'sí':'no'),!!pd===want);
  if(pd)chk('A New Beginning · opciones aim|dodge',pd.opts.slice().sort().join()==='aim,dodge')}}
// Flow of the Force: puede hacer Recover; después gana 1 Aim, 1 Dodge y 1 Standby
{const c=cmd('Flow of the Force');for(const id of ids){const S=mkG(id,0,1),uid=S.players[0].units[0],U=S.units[uid];U.tokens.suppression=1;const b=Object.assign({},U.tokens);issue(S,c,uid);tick('flow');
  for(const t of ['aim','dodge','standby'])chk('Flow of the Force · '+D.units[id].name+': +1 '+t,(U.tokens[t]||0)-(b[t]||0)===1);
  chk('Flow of the Force · '+D.units[id].name+': Recover como decisión del jugador',(S.pend||[]).some(p=>p.eff==='recoverN'||(p.opts||[]).includes('recover')))}}
console.log('ORÁCULO 828 (cartas condicionales ejecutadas): '+nchk+' comprobaciones',JSON.stringify(cnt));
console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,25).join('\n'):'SIN VIOLACIONES');
