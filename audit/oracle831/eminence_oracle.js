// ORÁCULO 831 (His Eminence ejecutada: revelación, activación real y "esta Ronda")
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

const nm=n=>D.units.findIndex(u=>u.name===n&&!u.dup_of);
const maul=D.units.findIndex(u=>u.name==='Maul'&&!u.dup_of&&String(u.faction).toUpperCase()==='SEPARATIST');
const ally=D.units.findIndex((u,i)=>!u.dup_of&&String(u.faction).toUpperCase()==='SEPARATIST'&&/Trooper$/.test(String(u.type))&&!/Droid/.test(String(u.type))&&typeof u.courage==='number'&&u.name!=='Maul');
const foe=nm('Rebel Troopers'),vehE=nm('AT-ST');
chk('His Eminence: unidades de la prueba existen',maul>=0&&ally>=0&&foe>=0&&vehE>=0);
const card=D.commands.find(c=>c.name==='His Eminence');
// escenario: Maul (x=20), aliado A cerca (4"), aliado B lejos (20"), enemigo cerca (3"), vehículo enemigo cerca, enemigo lejos
const build=seed=>{const S=E.newGame(D,[{faction:'Separatist',units:[{id:maul},{id:ally},{id:ally}],hand:[]},{faction:'Rebel',units:[{id:foe},{id:vehE},{id:foe}],hand:[]}],seed,{});S.format='standard';S.round=2;S.adv=[null,null];
 const pos=(uid,x,y,gap)=>S.units[uid].minis.forEach((m,i)=>{m.x=x;m.y=y+i*(gap||1.2);m.dead=false;S.units[uid].deployed=true});
 const [M,A,B]=S.players[0].units,[F1,V1,F2]=S.players[1].units;pos(M,20,20);pos(A,24,20);pos(B,40,20);pos(F1,20,24);pos(V1,20,16,3);pos(F2,60,40);return {S,M,A,B,F1,V1,F2}};
{const {S,M,A,B,F1,V1,F2}=build(5);S.players[0].played=card.i;const ev=[];CC.onReveal(D,S,{rnd:Math.random},ev);
 chk('His Eminence: Maul gana 1 Dodge',(S.units[M].tokens.dodge||0)===1);
 chk('His Eminence: Maul NO se da Supresión a sí mismo («each other»)',(S.units[M].tokens.suppression||0)===0);
 chk('His Eminence: Trooper aliado a Range 1 gana 1 Supresión',(S.units[A].tokens.suppression||0)===1);
 chk('His Eminence: Trooper enemigo a Range 1 gana 1 Supresión (cualquier bando)',(S.units[F1].tokens.suppression||0)===1);
 chk('His Eminence: Vehicle a Range 1 no gana Supresión',(S.units[V1].tokens.suppression||0)===0);
 chk('His Eminence: Trooper lejano no gana Supresión',(S.units[B].tokens.suppression||0)===0&&(S.units[F2].tokens.suppression||0)===0)}
// Activación real: el aliado cercano omite el Rally, no entra en Pánico y NO PUEDE GANAR Supresión durante el resto de la Ronda; el lejano hace Rally normal
const activ=(seed,who,sup)=>{const b=build(seed),S=b.S;S.players[0].played=card.i;const ev=[];CC.onReveal(D,S,{rnd:Math.random},ev);const uid=b[who],U=S.units[uid];U.order={rank:'Corps',faceup:true};U.tokens.suppression=sup;
 S.phase='activation';S.sub='choose';S.turn=0;S.lastPass=[false,false];let r=E.apply(D,S,{t:'activate',p:0,uid});if(r.error)return {err:r.error};let S2=r.state,g=0;while(S2.pend&&S2.pend.length&&g++<6){const pd=S2.pend[0];r=E.apply(D,S2,{t:'decide',p:pd.p,choice:pd.opts&&pd.opts[0],uids:pd.cand?pd.cand.slice(0,pd.min||0):undefined});if(r.error)break;S2=r.state}return {S:S2,uid,cur:S2.cur||{}}};
const cou=D.units[ally].courage;
for(let seed=1;seed<=12;seed++){const a=activ(seed,'A',2*cou+3);tick('act');if(a.err){chk('His Eminence activación: '+a.err,false);continue}
 chk('His Eminence seed '+seed+': el aliado cercano omite el Rally (Supresión intacta)',a.S.units[a.uid].tokens.suppression===2*cou+3+0||a.S.units[a.uid].tokens.suppression===2*cou+3);
 chk('His Eminence seed '+seed+': el aliado cercano no entra en Pánico y conserva 2 acciones',!a.cur.panicked&&a.cur.actions===2);
 const before=a.S.units[a.uid].tokens.suppression;CF.addSupp(D,a.S,a.uid,2,[]);chk('His Eminence seed '+seed+': no puede ganar Supresión el resto de la Ronda ('+before+'→'+a.S.units[a.uid].tokens.suppression+')',a.S.units[a.uid].tokens.suppression===before);
 const f=activ(seed,'B',2*cou+3);if(f.err){chk('His Eminence activación lejana: '+f.err,false);continue}
 chk('His Eminence seed '+seed+': el aliado LEJANO sí hace Rally y puede entrar en Pánico (sin protección)',f.cur.panicked===true||f.S.units[f.uid].tokens.suppression<2*cou+3)}
{const a=activ(3,'B',2*cou+3);const before=a.S.units[a.uid].tokens.suppression;CF.addSupp(D,a.S,a.uid,1,[]);chk('His Eminence: el aliado lejano sí puede ganar Supresión',a.S.units[a.uid].tokens.suppression===before+1)}
// Alcance exacto y filtro Trooper de eminence(): aliado a ~9" (gap > Range 1) y un Vehicle aliado a Range 1 NO se benefician
{const vA=D.units.findIndex(u=>!u.dup_of&&String(u.faction).toUpperCase()==='SEPARATIST'&&/Vehicle$/.test(String(u.type)));chk('His Eminence: hay Vehicle separatista para la prueba',vA>=0);
 const S=E.newGame(D,[{faction:'Separatist',units:[{id:maul},{id:ally},{id:ally},{id:vA}],hand:[]},{faction:'Rebel',units:[{id:foe}],hand:[]}],7,{});S.format='standard';S.round=2;S.adv=[null,null];
 const [M,A,C,V]=S.players[0].units;[[M,20,20],[A,24,20],[C,31,20],[V,20,14.5]].forEach(([u,x,y])=>S.units[u].minis.forEach((m,i)=>{m.x=x;m.y=y+i*3;m.dead=false;S.units[u].deployed=true}));
 S.players[1].units.forEach(u=>S.units[u].minis.forEach((m,i)=>{m.x=70;m.y=5+i;S.units[u].deployed=true}));
 S.players[0].played=card.i;CC.onReveal(D,S,{rnd:Math.random},[]);
 chk('His Eminence: eminence() true para Trooper aliado a Range 1',CC.eminence(D,S,A,[])===true);
 chk('His Eminence: eminence() false para Trooper aliado a ~9" (fuera de Range 1)',CC.eminence(D,S,C,[])===false);
 chk('His Eminence: eminence() false para un Vehicle aliado aunque esté cerca',CC.eminence(D,S,V,[])===false)}
console.log('ORÁCULO 831 (His Eminence ejecutada): '+nchk+' comprobaciones',JSON.stringify(cnt));
console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,25).join('\n'):'SIN VIOLACIONES');
