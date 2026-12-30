// ORÁCULO 1006: cartas de mando sin caso previo: Full Throttle, Death Before Defeat, We Protect Our Own, Close Call, Close Formation.
const J=require('path').resolve(__dirname,'../../js');const fs=require('fs');
const D=JSON.parse(fs.readFileSync(J+'/../data/data.json'));
const E=require(J+'/testprio.js')(require(J+'/state.js')),CC=require(J+'/cardcmd.js'),At=require(J+'/attack.js');
const MUT=process.env.MUT==='a';let nchk=0;const viol=[];const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const ui=n=>D.units.findIndex(u=>u.name===n&&!u.dup_of&&u.img);const ci=n=>D.commands.find(c=>c.name===n).i;const so=ci('Standing Orders');
const place=(S,id,x,y)=>{const u=S.units[id];u.deployed=true;u.minis.forEach((m,i)=>{m.x=x+(i%4)*1.1;m.y=y+Math.floor(i/4)*1.1;m.ang=0})};
function game(fac,names,card,opp){const S=E.newGame(D,[{faction:fac,units:names.map(n=>({id:ui(n)})),hand:[ci(card),so]},{faction:'Rebel',units:(opp||['Luke Skywalker','Rebel Troopers','Rebel Troopers','Rebel Troopers']).map(n=>({id:ui(n)})),hand:[so]}],3,{});
  S.players[0].played=ci(card);return S}
const ids=S=>Object.keys(S.units);
const issue=(S,uids)=>{const ev=[];CC.onIssue(D,S,{rnd:Math.random},0,D.commands[S.players[0].played],uids,ev);return ev};
const OP=['Rebel Troopers','Rebel Troopers','Rebel Troopers'];
const tk=(S,i,k)=>S.units[i].tokens[k]||0;
const reveal=(fac,names,card,opp,pre)=>{const S=game(fac,names,card,opp||['Stormtroopers']);const u=ids(S);S.players[0].played=ci(card);S.players[1].played=so;u.forEach((i,k)=>place(S,i,10+k*5,10+(S.units[i].owner?20:0)));if(pre)pre(S,u);CC.onReveal(D,S,{rnd:Math.random},[]);return [S,u]};
const startPhase=S=>{S.pend=[];S.phase='activation';S.turn=0;S.sub='choose';CC.actStart(D,S,{rnd:Math.random},[])};
/* Full Throttle: «When a unit is issued an Order with this card, it gains 1 Dodge token» */
{const [S,u]=reveal('Separatist',['General Grievous','B1 Battle Droids','B1 Battle Droids'],'Full Throttle',['Rebel Troopers']);S.pend=[];issue(S,[u[1]]);chk('Full Throttle: la unidad con Orden gana 1 Dodge',tk(S,u[1],'dodge')===1);chk('Full Throttle: otra sin Orden no',tk(S,u[2],'dodge')===0)}
/* Death Before Defeat y We Protect Our Own: «it gains 1 X token or 1 Y token» → decisión entre las dos opciones */
for(const [card,names,opts] of [['Death Before Defeat',['Super Commandos','Super Commandos','Super Commandos'],'aim,surge'],['We Protect Our Own',['Clan Wren Veterans','Clan Wren Veterans','Clan Wren Veterans'],'aim,dodge']]){
 const [S,u]=reveal('Mercenary',names,card,['Rebel Troopers']);S.pend=[];issue(S,[u[0]]);const o=(S.pend||[]).filter(p=>p.eff==='cmdOpt'&&p.opts.slice(0,2).join()===opts);
 chk(card+': la unidad con Orden elige entre '+opts+' (ofertas '+o.length+')',o.length===1&&o[0].data.uid===u[0]);
 if(o[0]){const r=E.apply(D,S,{t:'decide',p:0,choice:opts.split(',')[0]});const T=r.state||S;chk(card+': elegir «'+opts.split(',')[0]+'» da exactamente 1 ficha',tk(T,u[0],opts.split(',')[0])===1&&tk(T,u[0],opts.split(',')[1])===0)}}
/* Close Call: «At the start of the next Activation Phase, Wicket gains 1 Dodge token» */
{const [S,u]=reveal('Rebel',['Wicket','Rebel Troopers'],'Close Call',['Stormtroopers']);place(S,u[0],10,10);S.units[u[0]].tokens.dodge=0;startPhase(S);chk('Close Call: Wicket gana 1 Dodge al inicio de la Fase de Activación ('+tk(S,u[0],'dodge')+')',tk(S,u[0],'dodge')===1);chk('Close Call: la otra unidad no',tk(S,u[1],'dodge')===0)}
/* Close Formation: unidades [Clan Kryze] a Range 1 entre sí ganan Precise 1 y Outmaneuver; las lejanas no */
for(const [dy,want] of [[6,true],[8,false],[40,false]]){const [S,u]=reveal('Mercenary',['Clan Kryze Veterans','Clan Kryze Veterans','Super Commandos'],'Close Formation',['Rebel Troopers']);place(S,u[0],10,10);place(S,u[1],10,10+dy);place(S,u[2],10,16);S.units[u[0]].minis.forEach((m,i)=>{m.x=10+i*1.1;m.y=10});S.units[u[1]].minis.forEach((m,i)=>{m.x=10+i*1.1;m.y=10+dy});
 S.pend=[];S.phase='activation';S.turn=0;S.sub='choose';CC.refreshDyn&&CC.refreshDyn(D,S);const kw=i=>At.ukw(D,S.units[i]).join('|');
 chk('Close Formation: Kryze a '+(want?'Range 1':'>Range 1')+(want?' ganan Precise 1 y Outmaneuver':' no ganan nada')+' ('+kw(u[0])+')',want?(/Precise 1/.test(kw(u[0]))&&/Outmaneuver/.test(kw(u[0]))&&/Precise 1/.test(kw(u[1]))):!/Outmaneuver/.test(kw(u[0])));
 chk('Close Formation: unidad no Kryze (Super Commandos) no gana Precise/Outmaneuver',!/Outmaneuver/.test(kw(u[2])))}
console.log('ORÁCULO 1006 (cartas de mando sin caso previo): '+nchk+' comprobaciones');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,10).join('\n'):'SIN VIOLACIONES');
