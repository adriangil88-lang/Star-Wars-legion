// ORÁCULO 835 (cartas de mando en ATAQUES reales: I Am No Jedi, Full of Surprises, The Phantom Menace, Pincer Attack)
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
const attack=(seed,aId,dId,fa,fd,setup)=>{const S=E.newGame(D,[{faction:fa,units:[{id:aId}],hand:[]},{faction:fd,units:[{id:dId}],hand:[]}],seed,{});S.format='standard';S.round=2;S.adv=[null,null];
 const X=S.players[0].units[0],Z=S.players[1].units[0];S.units[X].minis.forEach((m,i)=>{m.x=20;m.y=20+i*1.2;m.ang=Math.PI/2;m.dead=false});S.units[Z].minis.forEach((m,i)=>{m.x=20;m.y=30+i*1.2;m.ang=-Math.PI/2;m.dead=false});S.units[X].deployed=S.units[Z].deployed=true;
 setup&&setup(S,X,Z);S.phase='activation';S.sub='acting';S.turn=0;S.lastPass=[false,false];S.units[X].order={rank:'Corps',faceup:true};S.cur={uid:X,actions:2,done:[],suppressed:false,needRally:false};
 const ch=AT.autoChoices(D,S,X,Z,true);if(!ch||!ch.length){const po=AT.poolOptions(D,S,X,Z,true);return {noch:true,reason:String((po&&po.reason)||''),S,X,Z}}let r=E.apply(D,S,{t:'attack',p:0,uid:X,target:Z,choices:ch});if(r.error)return {err:r.error,S,X,Z};let S2=r.state,g=0,evs=(r.events||[]).slice();
 while(S2.pend&&S2.pend.length&&g++<12){const pd=S2.pend[0];r=E.apply(D,S2,{t:'decide',p:pd.p,choice:pd.opts&&pd.opts[pd.opts.length-1],uids:pd.cand?pd.cand.slice(0,pd.min||0):undefined});if(r.error)break;S2=r.state;evs.push(...(r.events||[]))}
 return {S:S2,evs,X,Z,roll:(evs.find(e=>e.t==='roll')||{dice:[]}).dice.length,def:(evs.find(e=>e.t==='defense')||{dice:[]}).dice.length}};
// --- I Am No Jedi: +1 dado blanco por ficha de Dodge de Ahsoka (máx. 3) en el ataque
{const ah=nm('Ahsoka Tano'),sid=nm('Stormtroopers'),c=cardOf('I Am No Jedi');chk('I Am No Jedi: existe Ahsoka Tano',ah>=0);
 for(let dg=0;dg<=4;dg++)for(let seed=1;seed<=4;seed++){const ctl=attack(seed,ah,sid,'Republic','Empire',(S,X,Z)=>{near(S,Z);S.units[X].tokens.dodge=dg}),w=attack(seed,ah,sid,'Republic','Empire',(S,X,Z)=>{near(S,Z);S.units[X].tokens.dodge=dg;S.players[0].played=c.i;CC.onReveal(D,S,{rnd:Math.random},[])});tick('ahsoka');
  if(ctl.noch||w.noch||ctl.err||w.err){chk('I Am No Jedi dodge '+dg+': ataque posible '+(ctl.err||w.err||'sin pool'),false);continue}
  chk('I Am No Jedi · '+dg+' Dodge seed '+seed+': dados de ataque '+ctl.roll+'→'+w.roll+' (esperado +'+Math.min(3,dg)+')',w.roll===ctl.roll+Math.min(3,dg))}}
// --- Full of Surprises: Luke defiende con dados blancos adicionales = Coraje − Supresión (mín. 0)
{const lk=nm('Luke Skywalker'),sid=nm('Stormtroopers'),c=cardOf('Full of Surprises'),cou=+D.units[lk].courage;chk('Full of Surprises: Luke con Coraje numérico ('+cou+')',cou>0);let seen=0;
 for(let sup=0;sup<=cou+1;sup++)for(let seed=1;seed<=5;seed++){const set=(S,X,Z)=>{S.units[Z].tokens.suppression=sup};const ctl=attack(seed,sid,lk,'Empire','Rebel',set),w=attack(seed,sid,lk,'Empire','Rebel',(S,X,Z)=>{set(S,X,Z);S.players[1].played=c.i;CC.onReveal(D,S,{rnd:Math.random},[])});tick('luke');
  if(ctl.noch||w.noch||ctl.err||w.err){chk('Full of Surprises sup '+sup+': ataque posible '+(ctl.err||w.err||''),false);continue}
  const want=ctl.def>0?Math.max(0,cou-sup):0;if(want>0&&w.def===ctl.def+want)seen++;
  chk('Full of Surprises · Supresión '+sup+' seed '+seed+': dados de defensa '+ctl.def+'→'+w.def+' (esperado +'+want+')',w.def===ctl.def+want)}
 chk('Full of Surprises: sensibilidad (se vio el aumento)',seen>0)}
// --- The Phantom Menace: Maul no puede atacar; solo atacan a Maul las unidades enemigas a Range 2
{const ml=D.units.findIndex(u=>u.name==='Maul'&&!u.dup_of&&String(u.faction).toUpperCase()==='SEPARATIST'),sid=nm('Stormtroopers'),c=cardOf('The Phantom Menace');
 const A=attack(2,ml,sid,'Separatist','Empire',(S,X,Z)=>{near(S,Z);S.players[0].played=c.i});chk('Phantom Menace: Maul NO puede atacar ('+(A.reason||A.err||'sin bloqueo')+')',!!A.noch&&/Phantom Menace/.test(A.reason));
 const B=attack(2,ml,sid,'Separatist','Empire',(S,X,Z)=>{near(S,Z)});chk('Phantom Menace: sin carta Maul sí puede atacar',!B.err&&!B.noch);
 const F=attack(2,sid,ml,'Empire','Separatist',(S,X,Z)=>{S.players[1].played=c.i;S.units[Z].minis.forEach((m,i)=>{m.y=38.5+i*1.2})});chk('Phantom Menace: un enemigo a más de Range 2 no puede atacar a Maul ('+(F.reason||F.err||'sin bloqueo')+')',!!F.noch&&/Phantom Menace/.test(F.reason));chk('Phantom Menace: el ataque lejano existía sin la carta (control)',(()=>{const q=attack(2,sid,ml,'Empire','Separatist',(S,X,Z)=>{S.units[Z].minis.forEach((m,i)=>{m.y=38.5+i*1.2})});return !q.err&&!q.noch})());
 const N=attack(2,sid,ml,'Empire','Separatist',(S,X,Z)=>{S.players[1].played=c.i;S.units[Z].minis.forEach((m,i)=>{m.y=24+i*1.2})});chk('Phantom Menace: un enemigo a Range 2 sí puede atacar a Maul ('+(N.reason||N.err||'ok')+')',!N.err&&!N.noch);
 const O=attack(2,sid,nm('Rebel Troopers'),'Empire','Rebel',(S)=>{S.players[1].played=c.i});chk('Phantom Menace: otra unidad que no es Maul no queda protegida',!O.err&&!O.noch)}
// --- Pincer Attack: Vehicle atacante; el defensor pierde Cobertura si otro Vehicle aliado está a Range 1 y en LOS del defensor
{const at=nm('AT-ST'),sid=nm('Stormtroopers'),c=cardOf('Pincer Attack');
 const mk=(withCard,ally,dist,atkId)=>{const S=E.newGame(D,[{faction:'Empire',units:[{id:atkId||at},{id:at}],hand:[]},{faction:'Rebel',units:[{id:nm('Rebel Troopers')}],hand:[]}],3,{});S.format='standard';S.round=2;
  const [X,Y]=S.players[0].units,[Z]=S.players[1].units;S.units[X].minis.forEach((m,i)=>{m.x=20;m.y=10+i*3;m.dead=false});S.units[Z].minis.forEach((m,i)=>{m.x=20;m.y=30+i*1.2;m.dead=false});S.units[Y].minis.forEach((m,i)=>{m.x=20+dist;m.y=32;m.dead=false});[X,Y,Z].forEach(u=>S.units[u].deployed=true);if(withCard)S.players[0].played=c.i;return {S,X,Y,Z}};
 let t=mk(true,true,4);chk('Pincer Attack: Vehicle aliado a ~4" del defensor → sin Cobertura',CC.pincer(D,t.S,t.X,t.Z)===true);
 t=mk(true,true,12);chk('Pincer Attack: Vehicle aliado a ~12" (fuera de Range 1) → conserva Cobertura',CC.pincer(D,t.S,t.X,t.Z)===false);
 t=mk(false,true,4);chk('Pincer Attack: sin la carta → conserva Cobertura',CC.pincer(D,t.S,t.X,t.Z)===false);
 t=mk(true,true,4,sid);chk('Pincer Attack: atacante que no es Vehicle → conserva Cobertura',CC.pincer(D,t.S,t.X,t.Z)===false)}
console.log('ORÁCULO 835 (cartas de mando en ataques reales): '+nchk+' comprobaciones',JSON.stringify(cnt));
console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,25).join('\n'):'SIN VIOLACIONES');
