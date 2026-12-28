// ORÁCULO 558: Activos Estratégicos y rasgos de prioridad de Tours en partida (js/tfx.js onReveal/actPhase/tfxObf/tfxOrbital/tfxDrop/Insecure) contra D.tours.strategic_assets y arc_effects: «Orbital Bombardment» (1/partida al inicio de la Activation Phase, elegir 1 POI, 5 dados negros; cada unidad a Range 1 de la POI gana 1 Supresión por HIT o CRIT; dados esperados calculados aquí), «Combat Drop» (al inicio de la 1ª Activation Phase, 1 unidad aliada gana Infiltrate), «On the Back Foot» (una vez por partida, al determinar la Prioridad el rival puede tomarla), Insecure (dado rojo una vez por Ronda: BLOQUEO ⇔ 3 de 6 caras).
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js'),TFX=require(J+'tfx.js'),CardFx=require(J+'cardfx.js'),Mission=require(J+'mission.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||19)===0)ok=!ok;if(!ok)viol.push(m)};
const SA=D.tours.strategic_assets||[];const as=n=>SA.find(x=>x.name===n)||{};
chk('texto Orbital Bombardment',/1\/partida[\s\S]*5 dados negros[\s\S]*Range 1[\s\S]*1 Supresión por cada HIT o CRIT/.test(as('Orbital Bombardment').effect||''));
chk('texto Combat Drop',/1ª Activation Phase[\s\S]*Infiltrate/.test(as('Combat Drop').effect||''));
chk('texto On the Back Foot',/Once per game, when determining Priority, your opponent may choose to have priority/.test(D.tours.arc_effects['On the Back Foot']));
chk('POI_R = 1"',Mission.POI_R===1);
const storm=D.units.findIndex(u=>u.name==='Stormtroopers'&&u.img&&!u.dup_of),reb=D.units.findIndex(u=>u.name==='Rebel Troopers'&&u.img&&!u.dup_of);
const ids=S=>Object.keys(S.units);const own=(S,p)=>ids(S).filter(k=>S.units[k].owner===p);
const place=(S,id,x,y)=>{S.units[id].deployed=true;S.units[id].minis.forEach((m,i)=>{m.x=x+(i%3)*1.1;m.y=y+Math.floor(i/3)*1.1;m.ang=0})};
const pendOf=(S,eff)=>(S.pend||[]).filter(q=>q.eff===eff);const run=(S,pd,ans)=>CardFx.effects[pd.eff](D,S,{},pd,ans,[]);
const mul=s=>{let t=(s+0x6D2B79F5);t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return{s:s+0x6D2B79F5,v:((t^(t>>>14))>>>0)/4294967296}};
const cmdPips=p=>D.commands.findIndex(c=>c.pip===p);
function mk(tr){const S=E.newGame(D,[{faction:'Empire',units:[{id:storm,tours:tr},{id:storm}],hand:[]},{faction:'Rebel',units:[{id:reb},{id:reb}],hand:[]}],9);S.terrain=[];S.round=1;S.pend=[];place(S,own(S,0)[0],10,10);place(S,own(S,0)[1],10,20);place(S,own(S,1)[0],40,10);place(S,own(S,1)[1],40,20);return S}
// 1) Orbital Bombardment
for(const seed of [1,2,3,4,5,6,7,8]){const S=mk();S.players[0].assets=['Orbital Bombardment'];S.mission={poi:[{id:7,x:30,y:40,destroyed:false}]};
 const[u0,u1]=own(S,0),[e0,e1]=own(S,1);place(S,u0,30,43.5);place(S,u1,30,49);place(S,e0,30,36);place(S,e1,30,60);S.rng=seed*7727;let s=S.rng,n=0;for(let i=0;i<5;i++){const r=mul(s);s=r.s;if(Math.floor(r.v*8)<4)n++}
 TFX.actPhase(D,S,[]);const q=pendOf(S,'tfxOrbital');tick('O');chk('Orbital: decisión ofrecida con POI y skip',q.length===1&&JSON.stringify(q[0].opts)==='["poi:7","skip"]');if(!q.length)continue;
 const s0=[u0,u1,e0,e1].map(k=>S.units[k].tokens.suppression);run(S,q[0],{choice:'skip'});chk('Orbital skip: no se gasta ni hay Supresión',!S.players[0].obUsed&&[u0,u1,e0,e1].every((k,i)=>S.units[k].tokens.suppression===s0[i]));
 run(S,q[0],{choice:'poi:7'});const g=[u0,u1,e0,e1].map((k,i)=>S.units[k].tokens.suppression-s0[i]);
 chk('Orbital seed '+seed+' ('+n+' impactos): cercanas (aliada a ~2.5", enemiga a ~4") +'+n+', lejanas 0; hay '+g,g[0]===n&&g[2]===n&&g[1]===0&&g[3]===0);chk('Orbital: queda usado',S.players[0].obUsed===true);
 const S2=mk();S2.players[0].assets=['Orbital Bombardment'];S2.players[0].obUsed=true;S2.mission={poi:[{id:7,x:30,y:40,destroyed:false}]};TFX.actPhase(D,S2,[]);chk('Orbital: 1/partida (no se ofrece si ya usado)',pendOf(S2,'tfxOrbital').length===0)}
{const S=mk();S.mission={poi:[{id:7,x:30,y:40,destroyed:false}]};TFX.actPhase(D,S,[]);tick('O');chk('Orbital: sin el Activo no se ofrece',pendOf(S,'tfxOrbital').length===0);const S2=mk();S2.players[0].assets=['Orbital Bombardment'];S2.mission={poi:[{id:7,x:30,y:40,destroyed:true}]};TFX.actPhase(D,S2,[]);chk('Orbital: sin POI no destruida no se ofrece',pendOf(S2,'tfxOrbital').length===0)}
// 2) Combat Drop: solo la 1ª Ronda
for(const [round,exp] of [[1,true],[2,false],[3,false]]){const S=mk();S.round=round;S.players[0].assets=['Combat Drop'];TFX.actPhase(D,S,[]);tick('C');const q=pendOf(S,'tfxDrop');chk('Combat Drop ronda '+round+': '+(exp?'se ofrece':'no'),q.length===(exp?1:0));if(exp){chk('Combat Drop: candidatas = unidades aliadas',JSON.stringify(q[0].cand.slice().sort())===JSON.stringify(own(S,0).slice().sort())&&q[0].p===0);const id=own(S,0)[0];run(S,q[0],{uids:[id]});chk('Combat Drop: gana Infiltrate',At.ukw(D,S.units[id]).includes('Infiltrate')&&!At.ukw(D,S.units[own(S,0)[1]]).includes('Infiltrate'))}}
// 3) On the Back Foot
const obfCase=(prio,used)=>{const S=mk({sb:['On the Back Foot'],comm:[]});S.round=2;S.priority=prio;S.tfxObf=[used,false];S.players[0].played=cmdPips(2);S.players[1].played=cmdPips(3);TFX.onReveal(D,S,[]);return S};
for(const [prio,used,exp] of [[0,false,true],[1,false,false],[0,true,false]]){const S=obfCase(prio,used);tick('F');const q=pendOf(S,'tfxObf');chk('On the Back Foot prioridad='+prio+' usado='+used+': '+(exp?'se ofrece al rival':'no se ofrece'),q.length===(exp?1:0));if(exp){chk('On the Back Foot: pregunta al rival (p1) sobre pl=0',q[0].p===1&&q[0].data.pl===0&&JSON.stringify(q[0].opts)==='["take","no"]');run(S,q[0],{choice:'no'});chk('OBF «no»: prioridad y uso sin cambios',S.priority===0&&S.tfxObf[0]===false);run(S,q[0],{choice:'take'});chk('OBF «take»: el rival toma la Prioridad y se marca usado',S.priority===1&&S.turn===1&&S.tfxObf[0]===true)}}
{const S=mk();S.round=2;S.priority=0;S.tfxObf=[false,false];S.players[0].played=cmdPips(2);S.players[1].played=cmdPips(3);TFX.onReveal(D,S,[]);tick('F');chk('Sin On the Back Foot no se ofrece',pendOf(S,'tfxObf').length===0)}
// 4) Insecure
for(const seed of [1,2,3,4,5,6,7,8,9,10]){const S=mk();const c=own(S,0)[0];S.units[c].kwAdd=['Insecure'];S.players[0].commander=c;S.phase='command';S.sub='issue';S.turn=0;S.round=2;S.rng=seed*9973;const r=mul(S.rng);const expBlk=Math.floor(r.v*6)<3;TFX.settleFx(D,S,[]);tick('I');chk('Insecure seed '+seed+': dado rojo '+(expBlk?'BLOQUEO':'sin bloqueo'),S.units[c].insBlock===expBlk&&S.units[c].insRound===2);
 const rng1=S.rng;TFX.settleFx(D,S,[]);chk('Insecure: no re-tira en la misma Ronda',S.rng===rng1)}
{const S=mk();const c=own(S,0)[0];S.players[0].commander=c;S.phase='command';S.sub='issue';S.turn=0;S.round=2;const rng=S.rng;TFX.settleFx(D,S,[]);tick('I');chk('Sin Insecure no hay tirada',S.rng===rng&&S.units[c].insRound===undefined)}
for(const k of ['O','C','F','I'])chk('cobertura '+k+'='+cnt[k],(cnt[k]||0)>=3);
console.log('ORÁCULO 558 (Tours en partida: Orbital Bombardment, Combat Drop, On the Back Foot, Insecure): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,16).forEach(x=>console.log('  '+x.slice(0,300)));
console.log('UNVERIFIED: Insecure como palabra clave (ninguna unidad la trae en los datos; solo marca de misión); Faulty Equipment (bolsa de Órdenes robadas, ronda 1); Medevac/Contingency Plan en partida; Orbital «a Range 1 de la POI» medido desde la miniatura más cercana');
