// ORÁCULO 850 (UPACT: Agent Kallus, Wedge Antilles Pivot, Din's Amban Rifle)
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
const AT=require(J+'attack.js');
const ukw=(S,uid)=>AT.ukw(D,S.units[uid]).map(String);
const hasKw=(S,uid,k)=>ukw(S,uid).some(x=>x.toLowerCase().startsWith(k.toLowerCase()));
const sp=(S,uid)=>{try{return AT.speedOf?E.speedOf(D,S.units[uid]):null}catch(e){return null}};
const place=(S,uid,x,y)=>S.units[uid].minis.forEach((m,i)=>{m.x=x;m.y=y+i*1.2;m.dead=false});
const game=(names,card,fac)=>{const S=E.newGame(D,[mk(fac,names,card?[ci(card)]:[]),mk('Rebel',['Rebel Troopers'])],7,{});S.format='standard';S.round=2;S.adv=[null,null];for(const id of Object.keys(S.units))S.units[id].deployed=true;
 S.players[0].units.forEach((u,k)=>S.units[u].minis.forEach((m,i)=>{m.x=20+k*8;m.y=20+i*1.2;m.dead=false}));S.players[1].units.forEach(u=>S.units[u].minis.forEach((m,i)=>{m.x=20;m.y=55+i*1.2;m.dead=false}));
 if(card){S.players[0].played=ci(card);S.players[0].hand=S.players[0].hand.filter(x=>x!==ci(card))}return S};
const activate=(S,uid,rank)=>{S.phase='activation';S.sub='choose';S.turn=0;S.lastPass=[false,false];S.units[uid].order={rank:rank||'Corps',faceup:true};return E.apply(D,S,{t:'activate',p:0,uid})};
const up=n=>D.upgrades.findIndex(u=>u.name===n);
const sp2=(S,uid)=>E.speedOf(D,S.units[uid]);
const act=(S,uid,rank)=>{S.phase='activation';S.sub='choose';S.turn=0;S.lastPass=[false,false];S.units[uid].order={rank:rank||'Corps',faceup:true};return E.apply(D,S,{t:'activate',p:0,uid})};
const g2=(unitName,ups,card)=>{const S=E.newGame(D,[{faction:facOf(nm(unitName)),units:[{id:nm(unitName),upgrades:ups}],hand:card?[cardOf(card).i]:[]},mk('Rebel',['Rebel Troopers'])],7,{});S.format='standard';S.round=2;S.adv=[null,null];for(const id of Object.keys(S.units))S.units[id].deployed=true;
 S.players[0].units.forEach((u,k)=>place(S,u,20+k*8,20));place(S,S.players[1].units[0],20,55);S.units[S.players[1].units[0]].order={rank:'Corps',faceup:true};if(card)S.players[0].played=cardOf(card).i;return S};
const resolve=(S,r,ch)=>{let g=0;while(r&&r.state&&r.state.pend&&r.state.pend.length&&g++<6){const pd=r.state.pend[0];r=E.apply(D,r.state,{t:'decide',p:pd.p,choice:ch&&pd.opts&&pd.opts.includes(ch)?ch:(pd.opts&&pd.opts[0])})}return r};



// juego con N aliadas (nombre, mejoras) y enemigos en posiciones dadas
const g3=(allies,enemies,fac)=>{const S=E.newGame(D,[{faction:fac,units:allies.map(a=>({id:typeof a[0]==='number'?a[0]:nm(a[0]),upgrades:(a[1]||[]).map(up)})),hand:[]},{faction:'Rebel',units:enemies.map(e=>({id:nm('Rebel Troopers')})),hand:[]}],(global.GSEED||7),{});S.format='standard';S.round=2;S.adv=[null,null];
 for(const id of Object.keys(S.units))S.units[id].deployed=true;S.players[0].units.forEach((u,k)=>place(S,u,20+(k>0?+(allies[0][2]||0):0),20));enemies.forEach((e,k)=>{const u=S.players[1].units[k];place(S,u,e[0],e[1]);S.units[u].order={rank:'Corps',faceup:true}});return S};
const popAll=(r,pick)=>{let g=0;while(r&&r.state&&r.state.pend&&r.state.pend.length&&g++<8){const pd=r.state.pend[0];const o=pd.opts||[];const ch=pick(pd,o);r=E.apply(D,r.state,pd.k==='place'?{t:'decide',p:pd.p,skip:true}:pd.cand?{t:'decide',p:pd.p,uids:ch}:{t:'decide',p:pd.p,choice:ch});if(r.error)break}return r};
const start=(S,uid)=>{let r=act(S,uid,'Commander');if(r.error)return null;r=resolve(S,r,'skip');return r.state||S};





const g5=(allies,enemies,card,fac)=>{const S=E.newGame(D,[{faction:fac||'Rebel',units:allies.map(a=>({id:a[0]})),hand:[]},{faction:'Empire',units:enemies.map(e=>({id:e[0]})),hand:[]}],7,{});S.format='standard';S.round=2;S.adv=[null,null];for(const id of Object.keys(S.units))S.units[id].deployed=true;
 S.players[0].units.forEach((u,k)=>place(S,u,20+allies[k][1],20+allies[k][2]));S.players[1].units.forEach((u,k)=>{place(S,u,20+enemies[k][1],20+enemies[k][2]);S.units[u].tokens.suppression=enemies[k][3]||0;S.units[u].order={rank:'Corps',faceup:true}});
 S.players[0].played=cardOf(card).i;return S};
const stormId=nm('Stormtroopers');const vaderId=74,leiaE=nm('Darth Vader');



const gm=(fac0,a,card,fac1,e)=>{const S=E.newGame(D,[{faction:fac0,units:a.map(x=>typeof x==='number'?{id:x}:x),hand:card?[cardOf(card).i]:[]},{faction:fac1,units:e.map(id=>({id})),hand:[]}],7,{});S.format='standard';S.round=2;S.adv=[null,null];for(const id of Object.keys(S.units))S.units[id].deployed=true;
 S.players[0].units.forEach((u,k)=>place(S,u,20,20+k*10));S.players[1].units.forEach((u,k)=>place(S,u,60,20+k*10));if(card){S.players[0].played=cardOf(card).i;S.players[0].hand=S.players[0].hand.filter(x=>x!==cardOf(card).i)}return S};
const PLO=120,CTI=149;
// --- Vader's Might: dados blancos de defensa por miniatura enemiga; Herida por cada block o surge
const Dc=require(J+'dice.js');
const vm=(owner1,seed)=>{const S=gm('Empire',[74],"Vader's Might",'Rebel',[47]);const T=owner1?S.players[1].units[0]:null;let tgt=T;if(!owner1){const S2=gm('Empire',[74,103],"Vader's Might",'Rebel',[47]);return {S:S2,tgt:S2.players[0].units[1],ally:true}}return {S,tgt}};
{let tot=0,N=400,n0=0;let sd=987654321;const rr=()=>{sd=(sd*1664525+1013904223)%4294967296;return sd/4294967296};
 for(let k=0;k<N;k++){const {S,tgt}=vm(true);place(S,tgt,23,20);const L=S.units[tgt].minis[0];const nm0=S.units[tgt].minis.filter(m=>!m.dead).length;n0=nm0;
  const pd={p:0,uid:tgt,data:{card:"Vader's Might"}};const ev=[];CF.effects.vmPlace(D,S,{rnd:rr},pd,{x:L.x+1,y:L.y},ev);const w=S.units[tgt].minis.reduce((s_,m)=>s_+(m.wounds||0),0)+S.units[tgt].minis.filter(m=>m.dead).length*0;
  const txt=(ev.find(e=>/dados blancos/.test(e.txt||''))||{}).txt||'';const m=/: (\d+) Herida/.exec(txt);tot+=m?+m[1]:0}
 tick('vm');const mean=tot/N;const exp=n0*2/6;chk('Vader\'s Might: Heridas medias por unidad enemiga de '+n0+' minis = '+mean.toFixed(2)+' (esperado '+exp.toFixed(2)+': block o surge = 2/6 por dado)',Math.abs(mean-exp)<0.2)}
// aliada: no tira dados
{const {S,tgt}=vm(false);place(S,tgt,23,20);const L=S.units[tgt].minis[0];const pd={p:0,uid:tgt,data:{card:"Vader's Might"}};const ev=[];CF.effects.vmPlace(D,S,{rnd:()=>0.0},pd,{x:L.x+1,y:L.y},ev);tick('vm');chk('Vader\'s Might: unidad aliada recolocada sin dados ni Heridas',!ev.some(e=>/dados blancos/.test(e.txt||''))&&S.units[tgt].minis.every(m=>!m.wounds))}
// colocación: líder dentro de Range ½ (3"), el resto en cohesión alrededor del líder
{const {S,tgt}=vm(true);place(S,tgt,23,20);const L=S.units[tgt].minis[0];const pd={p:0,uid:tgt,data:{card:"Vader's Might"}};
 const chkp=(dx,dy)=>CF.placeCheck(D,S,{testFree:()=>true},{...pd,eff:'vmPlace'},{x:L.x+dx,y:L.y+dy});tick('vm');
 chk('Vader\'s Might: a 2,5" del líder se acepta ('+chkp(2.5,0)+')',chkp(2.5,0)===null);chk('Vader\'s Might: a 3,5" (>Range ½) se rechaza',chkp(3.5,0)!==null);chk('Vader\'s Might: a 4,5" se rechaza',chkp(0,4.5)!==null);
 const L0={x:L.x,y:L.y};const r=CF.effects.vmPlace(D,S,{rnd:()=>0.5},pd,{x:L0.x,y:L0.y+2},[]);const Ln=S.units[tgt].minis.find(m=>!m.dead);if(process.env.DBG)console.log(L.x,L.y,Ln.x,Ln.y);chk('Vader\'s Might: el líder queda en el punto elegido',Math.abs(Ln.y-(L0.y+2))<0.06&&Math.abs(Ln.x-L0.x)<0.06);
 const live=S.units[tgt].minis.filter(m=>!m.dead);chk('Vader\'s Might: el resto en cohesión (≤ 3" del líder)',live.every(m=>Math.hypot(m.x-Ln.x,m.y-Ln.y)<=3.001))}
// --- I Don't Believe in Chance
const mkC=()=>{const S=gm('Republic',[PLO,CTI,CTI,CTI,CTI],"I Don't Believe in Chance",'Separatist',[ui('B1 Battle Droids')]);const [plo,a,b,c,d]=S.players[0].units;place(S,plo,20,20);place(S,a,20,24);place(S,b,20,47);place(S,c,20,34);place(S,d,20,30.5);CC.onReveal(D,S,{rnd:()=>0.5},[]);return {S,plo,a,b,c,d}};
{const {S,plo,a,b,c,d}=mkC();tick('ch');const card=cardOf("I Don't Believe in Chance");
 S.pend=[];CC.onIssue(D,S,{rnd:Math.random},0,card,[plo],[]);const dp=S.pend.find(x=>x.eff==='distractN');chk('Chance: al emitir la Orden a Plo Koon ofrece 2 Distract ('+(dp&&dp.data.n)+')',!!dp&&dp.data.n===2);
 S.pend=[];CC.onIssue(D,S,{rnd:Math.random},0,card,[a],[]);chk('Chance: a otra unidad no le da Distract',!S.pend.some(x=>x.eff==='distractN'));
 CC.onIssue(D,S,{rnd:Math.random},0,card,[b],[]);CC.onIssue(D,S,{rnd:Math.random},0,card,[c],[]);CC.onIssue(D,S,{rnd:Math.random},0,card,[d],[]);
 const mv=u=>{S.pend=[];CC.chanceStart(D,S,u,[]);return S.pend.some(x=>x.eff==='cmdMove'&&x.uid===plo&&x.data.speed===1)};
 chk('Chance: aliada emitida a ~3" de Plo → Plo puede mover Speed 1',mv(a));chk('Chance: aliada emitida a ~10" (Range 2) → sí',mv(d));chk('Chance: aliada emitida a ~13" (>Range 2) → no',!mv(c));chk('Chance: aliada emitida a ~26" → no',!mv(b));
 const S2=mkC();const st=S2.S;CC.onIssue(D,st,{rnd:Math.random},0,card,[S2.a],[]);st.pend=[];CC.chanceStart(D,st,S2.d,[]);chk('Chance: unidad no emitida con la carta no activa el Move',!st.pend.some(x=>x.eff==='cmdMove'));
 const S3=mkC();CC.onIssue(D,S3.S,{rnd:Math.random},0,card,[S3.plo],[]);S3.S.pend=[];CC.chanceStart(D,S3.S,S3.plo,[]);chk('Chance: Plo Koon emitido no se mueve por sí mismo',!S3.S.pend.some(x=>x.eff==='cmdMove'))}
console.log('ORÁCULO 857 (Vader\'s Might efecto / I Don\'t Believe in Chance): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,30).join('\n'):'SIN VIOLACIONES');
