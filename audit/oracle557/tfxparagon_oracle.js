// ORÁCULO 557: cartas de Mando del Paragon y Fighting Retreat de Tours (js/tfx.js onCardPlayed/bestOfUs/tfxBest/tfxSO/tfxToken/tfxRetreat/endRound) contra el texto de D.commands y D.tours.arc_effects: «The Best of Us» (elige y resuelve 2 de 5: 2 Aim, 2 Dodge, Relentless esta Ronda, Coraje «-» esta Ronda, quitar hasta 2 Heridas; todas las parejas), «Standing Orders (Paragon)» (Aim/Dodge/Mov. Vel. 1), «Objective Complete!» (1 Aim, Dodge o Surge), «Fighting Retreat» (3 dados blancos; 1 Herida por bloqueo o surge; dados esperados calculados aquí con el generador del estado) y la caducidad de los efectos de Ronda en endRound.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js'),TFX=require(J+'tfx.js'),CardFx=require(J+'cardfx.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||29)===0)ok=!ok;if(!ok)viol.push(m)};
const cmd=n=>D.commands.findIndex(c=>c.name===n);
const BU=D.commands[cmd('The Best of Us')],SO=D.commands[cmd('Standing Orders (Paragon)')],OC=D.commands[cmd('Objective Complete!')];
chk('texto Best of Us: 2 de 5 efectos',/Choose and resolve 2 of the following/.test(BU.txt)&&/2 Aim/.test(BU.txt)&&/2 Dodge/.test(BU.txt)&&/Relentless/.test(BU.txt)&&/Courage is "-"/.test(BU.txt)&&/up to 2 Wound/.test(BU.txt));
chk('texto Standing Orders',/Speed-1 Move or gain 1 Aim token or 1 Dodge token/.test(SO.txt));chk('texto Objective Complete!',/1 Aim token, 1 Dodge token, or 1 Surge token/.test(OC.txt));
chk('texto Fighting Retreat',/roll 3 white defense dice[\s\S]*1 wound for each block or surge/.test(D.tours.arc_effects['Fighting Retreat']||JSON.stringify(D.tours)));
const storm=D.units.findIndex(u=>u.name==='Stormtroopers'&&u.img&&!u.dup_of),reb=D.units.findIndex(u=>u.name==='Rebel Troopers'&&u.img&&!u.dup_of);
const ids=S=>Object.keys(S.units);const own=(S,p)=>ids(S).filter(k=>S.units[k].owner===p);
const place=(S,id,x,y)=>{S.units[id].deployed=true;S.units[id].minis.forEach((m,i)=>{m.x=x+(i%3)*1.1;m.y=y+Math.floor(i/3)*1.1;m.ang=0})};
function mk(par){const S=E.newGame(D,[{faction:'Empire',units:[{id:storm,tours:{paragon:par}},{id:storm}],hand:[]},{faction:'Rebel',units:[{id:reb,tours:{paragon:par}}],hand:[]}],9);S.terrain=[];S.round=2;S.pend=[];const[p,a]=own(S,0);place(S,p,10,10);place(S,a,18,10);place(S,own(S,1)[0],10,45);return{S,p,a}}
const pendOf=(S,eff)=>(S.pend||[]).filter(q=>q.eff===eff);const run=(S,pd,ans)=>CardFx.effects[pd.eff](D,S,{},pd,ans,[]);
const mul=s=>{let t=(s+0x6D2B79F5);t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return{s:s+0x6D2B79F5,v:((t^(t>>>14))>>>0)/4294967296}};
// 1) Best of Us: se ofrece al Paragon del jugador que la juega
{const{S,p}=mk(true);S.players[0].played=cmd('The Best of Us');S.players[1].played=null;TFX.onCardPlayed(D,S,[]);tick('B');const q=pendOf(S,'tfxBest');chk('Best of Us: 1 decisión para el jugador 0',q.length===1&&q[0].p===0&&q[0].data.uid===p&&q[0].data.left===2&&q[0].opts.length===5);
 chk('Best of Us: opciones '+(q[0]&&q[0].opts),q.length&&JSON.stringify(q[0].opts)==='["aim2","dodge2","relentless","nocourage","heal2"]')}
{const{S}=mk(false);S.players[0].played=cmd('The Best of Us');TFX.onCardPlayed(D,S,[]);tick('B');chk('Best of Us sin Paragon: sin decisión',pendOf(S,'tfxBest').length===0)}
{const{S}=mk(true);S.players[0].played=cmd('Standing Orders (Paragon)');TFX.onCardPlayed(D,S,[]);tick('B');chk('Otra carta no dispara Best of Us',pendOf(S,'tfxBest').length===0)}
// 2) todas las parejas ordenadas de efectos
const EF=['aim2','dodge2','relentless','nocourage','heal2'];
for(const c1 of EF)for(const c2 of EF){if(c1===c2)continue;const{S,p}=mk(true);const U=S.units[p];U.minis[0].wounds=1;if(U.minis.length>1)U.minis[1].wounds=1;if(U.minis.length>2)U.minis[2].wounds=1;const wt0=U.minis.reduce((t,m)=>t+m.wounds,0);const dash0=!!U.courDash;
 S.players[0].played=cmd('The Best of Us');TFX.onCardPlayed(D,S,[]);const q1=pendOf(S,'tfxBest')[0];S.pend=[];run(S,q1,{choice:c1});const q2=pendOf(S,'tfxBest')[0];tick('P');
 chk('Best of Us '+c1+'→'+c2+': 2ª decisión excluye '+c1+' (opciones '+(q2&&q2.opts)+')',!!q2&&q2.opts.length===4&&!q2.opts.includes(c1)&&q2.data.left===1);if(!q2)continue;S.pend=[];run(S,q2,{choice:c2});chk('Best of Us: tras la 2ª no hay más decisiones',pendOf(S,'tfxBest').length===0);
 const t=U.tokens,has=c=>c===c1||c===c2;
 chk('Best of Us '+c1+'+'+c2+': Aim '+(has('aim2')?2:0),(t.aim||0)===(has('aim2')?2:0));chk('Best of Us '+c1+'+'+c2+': Dodge '+(has('dodge2')?2:0),(t.dodge||0)===(has('dodge2')?2:0));
 chk('Best of Us '+c1+'+'+c2+': Relentless '+has('relentless'),(At.ukw(D,U).includes('Relentless'))===has('relentless'));
 chk('Best of Us '+c1+'+'+c2+': Coraje «-» '+has('nocourage'),has('nocourage')?(At.courOf(D,U)==='-'):(!U.courDash===!dash0));
 const w1=U.minis.reduce((tt,m)=>tt+m.wounds,0);chk('Best of Us '+c1+'+'+c2+': Heridas '+wt0+'→'+(has('heal2')?Math.max(0,wt0-2):wt0)+' (hay '+w1+')',w1===(has('heal2')?Math.max(0,wt0-2):wt0));
 TFX.endRound(D,S);chk('endRound: Relentless caduca',!At.ukw(D,U).includes('Relentless'));chk('endRound: Coraje restaurado',!!U.courDash===dash0);chk('endRound: tfxRound limpio',U.tfxRound===undefined)}
// 3) Standing Orders y Objective Complete!
for(const ch of ['aim','dodge','skip','move']){const{S,p}=mk(true);S.players[0].played=cmd('Standing Orders (Paragon)');TFX.onIssue(D,S,0,{name:'Standing Orders (Paragon)'},[p],[]);const q=pendOf(S,'tfxSO');tick('S');chk('Standing Orders: decisión con 4 opciones',q.length===1&&JSON.stringify(q[0].opts)==='["move","aim","dodge","skip"]');S.pend=[];run(S,q[0],{choice:ch});
 chk('Standing Orders '+ch+': fichas',(S.units[p].tokens.aim||0)===(ch==='aim'?1:0)&&(S.units[p].tokens.dodge||0)===(ch==='dodge'?1:0));chk('Standing Orders move: mov. Velocidad 1',ch!=='move'||(pendOf(S,'cmdMove').length===1&&pendOf(S,'cmdMove')[0].data.speed===1))}
for(const ch of ['aim','dodge','surge']){const{S,a}=mk(true);TFX.onIssue(D,S,0,{name:'Objective Complete!'},[a],[]);const q=pendOf(S,'tfxToken');tick('S');chk('Objective Complete!: opciones aim/dodge/surge',q.length===1&&JSON.stringify(q[0].opts)==='["aim","dodge","surge"]');S.pend=[];run(S,q[0],{choice:ch});chk('Objective Complete! '+ch+': +1 de ese tipo',(S.units[a].tokens[ch]||0)===1&&['aim','dodge','surge'].filter(x=>x!==ch).every(x=>(S.units[a].tokens[x]||0)===0))}
// 4) Fighting Retreat: dados esperados
for(const seed of [1,2,3,4,5,6,7,8,9,10,11,12]){const{S,a}=mk(true);S.units[a].tours={comm:['x'],sb:['Fighting Retreat']};const U=S.units[a];S.rng=seed*104729;let s=S.rng,n=0;for(let i=0;i<3;i++){const r=mul(s);s=r.s;if(Math.floor(r.v*6)<2)n++}
 const w0=U.minis.reduce((t,m)=>t+(m.dead?1:m.wounds||0),0);run(S,{eff:'tfxRetreat',p:0,data:{uid:a}},{choice:'use'});tick('R');const w1=U.minis.reduce((t,m)=>t+(m.dead?(D.units[U.def].w||1):m.wounds||0),0);
 chk('Fighting Retreat seed '+seed+': '+n+' bloqueo(s)/surge → '+n+' Herida(s) (hay '+(w1-w0)+')',w1-w0===n);chk('Fighting Retreat: marca retreat de la Ronda',U.retreat===S.round);
 const S2=mk(true);S2.S.units[S2.a].tours={comm:[],sb:['Fighting Retreat']};const wx=S2.S.units[S2.a].minis.reduce((t,m)=>t+(m.wounds||0),0);run(S2.S,{eff:'tfxRetreat',p:0,data:{uid:S2.a}},{choice:'no'});chk('Fighting Retreat «no»: sin tirada ni Heridas',S2.S.units[S2.a].minis.reduce((t,m)=>t+(m.wounds||0),0)===wx&&S2.S.units[S2.a].retreat===undefined)}
for(const k of ['B','P','S','R'])chk('cobertura '+k+'='+cnt[k],(cnt[k]||0)>=3);
console.log('ORÁCULO 557 (Tours: The Best of Us, Standing Orders, Objective Complete!, Fighting Retreat, caducidad de Ronda): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,16).forEach(x=>console.log('  '+x.slice(0,300)));
console.log('UNVERIFIED: «The Best of Us» solo cuando se revela (no en cada Ronda posterior); Standing Orders «vuelve a la mano al final de la Fase de Mando»; Objective Complete! 2º efecto (token en Agenda aliada → 1 Experience y 1 SP) sin automatizar; Fighting Retreat: Withdraw tras atacar (u.retreat) y «Trooper VR3»; Heridas como fichas Wound en Vehicle');
