// ORÁCULO 832 (efectos «esta Ronda» de TODAS las cartas de mando: tras cerrar la Ronda con endPhase3 no queda ningún keyword/estado colgado)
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
const sid=ids.find(i=>D.units[i].name==='Stormtroopers'),cid=ids.find(i=>D.units[i].name==='Darth Vader'),aid=ids.find(i=>D.units[i].name==='AT-ST');
const snap=U=>JSON.stringify({kw:(U.kwAdd||[]).slice().sort(),sp:U.speedAdd||0,wk:U.wkRound||null,kr:U.kwRound||[],em:U.emRound||null,t:U.tokens.aim+'/'+U.tokens.dodge+'/'+U.tokens.surge+'/'+U.tokens.standby+'/'+U.tokens.observation});
let nplayed=0;
for(const c of D.commands){const sp=CC.SPEC[c.name];if(!sp)continue;
 for(const uid0 of [sid,cid,aid]){const S=mkG(uid0,1,1);const uid=S.players[0].units[0],U=S.units[uid];const base=snap(U);const baseA=snap(S.units[S.players[0].units[1]]);
  try{S.players[0].played=c.i;S.players[0].commander=uid;const ev=[];CC.onReveal(D,S,{rnd:Math.random},ev);U.order={rank:'Corps',faceup:true};CC.onIssue(D,S,{rnd:Math.random},0,c,[uid,S.players[0].units[1]],ev);S.pend=[];S.cur=null;
   CC.refreshDyn&&CC.refreshDyn(D,S);const hadSomething=snap(U)!==base;
   S.phase='end3';E.endPhase3(S,D,[]);tick('end');nplayed++;
   const after=snap(U),afterA=snap(S.units[S.players[0].units[1]]);
   // no debe quedar nada de la carta al terminar la Ronda (las fichas se vacían, los keywords/velocidad vuelven a la base)
   const a=JSON.parse(after),b=JSON.parse(base);
   chk(c.name+' · '+D.units[uid0].name+': tras cerrar la Ronda no quedan keywords de la carta ('+JSON.stringify(a.kw.filter(k=>!b.kw.includes(k)))+')',a.kw.join()===b.kw.join()&&a.kr.length===0);
   chk(c.name+' · '+D.units[uid0].name+': velocidad y wkRound vuelven a la base',a.sp===b.sp&&!a.wk);
   chk(c.name+' · '+D.units[uid0].name+': emRound/tokens de carta limpios (fichas a 0)',a.t==='0/0/0/0/0'||/[1-9]/.test(b.t))
  }catch(e){chk(c.name+' · '+D.units[uid0].name+': excepción '+e.message,false)}}}
// His Eminence: la protección dura la Ronda en la que se activa y desaparece al cerrarla
{const c=D.commands.find(x=>x.name==='His Eminence');const maul=ids.find(i=>D.units[i].name==='Maul'&&String(D.units[i].faction).toUpperCase()==='SEPARATIST');const al=ids.find(i=>String(D.units[i].faction).toUpperCase()==='SEPARATIST'&&/Trooper$/.test(String(D.units[i].type))&&!/Droid/.test(String(D.units[i].type))&&typeof D.units[i].courage==='number'&&D.units[i].name!=='Maul');
 const S=E.newGame(D,[{faction:'Separatist',units:[{id:maul},{id:al}],hand:[]},{faction:'Rebel',units:[{id:7}],hand:[]}],3,{});S.format='standard';S.round=2;S.adv=[null,null];
 const [M,A]=S.players[0].units;[[M,20,20],[A,24,20]].forEach(([u,x,y])=>S.units[u].minis.forEach((m,i)=>{m.x=x;m.y=y+i*1.2;m.dead=false;S.units[u].deployed=true}));S.players[1].units.forEach(u=>S.units[u].minis.forEach((m,i)=>{m.x=70;m.y=5+i;S.units[u].deployed=true}));
 S.players[0].played=c.i;CC.onReveal(D,S,{rnd:Math.random},[]);S.cur={uid:A};CC.eminence(D,S,A,[]);chk('His Eminence ronda: protegido tras activarse',CC.noSupp(D,S,A)===true);
 S.phase='end3';E.endPhase3(S,D,[]);chk('His Eminence ronda: la ronda avanza',S.round===3);chk('His Eminence ronda: ya no está protegido en la Ronda siguiente',CC.noSupp(D,S,A)===false);chk('His Eminence ronda: cmdRound vaciado',(S.cmdRound||[]).length===0)}
chk('se jugaron cartas SPEC suficientes ('+nplayed+')',nplayed>=300);
console.log('ORÁCULO 832 («esta Ronda» de todas las cartas): '+nchk+' comprobaciones',JSON.stringify(cnt));
console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,25).join('\n'):'SIN VIOLACIONES');
