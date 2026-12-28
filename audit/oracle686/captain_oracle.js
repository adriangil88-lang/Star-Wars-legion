// ORÁCULO 686: Emergency Transponder («al inicio de la Activación, si se activó con una ficha de Orden de la RESERVA, puedes GASTAR esta carta: la unidad gana 1 Aim, 1 Dodge o quita 1 Supresión»). E.apply 'activate' con S.sub='drawn' (reserva) y 'choose' (orden boca arriba), luego 'decide'.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const UPI=n=>D.upgrades.findIndex(u=>u.name===n);
function run(o){let S=E.newGame(D,[{faction:o.fac||'Empire',units:[{id:o.id,upgrades:o.up?[UPI(o.up)]:[]}],hand:[]},{faction:o.fac==='Rebel'?'Empire':'Rebel',units:[{id:o.fac==='Rebel'?103:47}],hand:[]}],5);
 const a=S.players[0].units[0];for(const id of Object.keys(S.units))S.units[id].deployed=true;
 S.units[a].minis.forEach((m,i)=>{m.x=30;m.y=30+i*2;m.ang=0});S.units[S.players[1].units[0]].minis.forEach((m,i)=>{m.x=30;m.y=60+i*2;m.ang=0});
 S.units[a].tokens.suppression=o.pre||0;S.round=1;S.phase='activation';S.turn=0;S.lastPass=[false,false];
 S.sub='choose';S.units[a].order={rank:D.units[o.id].rank,faceup:true};
 let r=E.apply(D,S,{t:'activate',p:0,uid:a});if(r.error)return{err:'activate '+r.error};S=r.state;
 const pd=S.pend&&S.pend[0];const offered=(pd&&pd.eff==='upStart'&&pd.data.up===o.up)?pd.opts.slice():null;
 if(offered&&o.choice){r=E.apply(D,S,{t:'decide',p:0,choice:o.choice});if(r.error)return{err:'decide '+r.error};S=r.state}
 const u=S.units[a];return{offered,act:S.cur&&S.cur.actions,pan:!!(S.cur&&S.cur.panicked),sup:u.tokens.suppression||0,noSupp:!!(S.cur&&S.cur.noSupp),curSup:!!(S.cur&&S.cur.suppressed),kwR:(u.kwRound||[]).join(),kwA:(u.kwAct||[]).join(),spR:u.speedRound||0,burst:!!u.burst,upx:JSON.stringify(u.upx||{}),spent:!!(u.upx&&u.upx[o.up]),mk:u.upx&&u.upx[o.up]||''}}
const C=[
 ['Stormtrooper Captain usado con 4 Supresión (Coraje 1): no hace Rally ni queda Suprimida ni en Pánico: 2 acciones, 4 fichas',{id:103,up:'Stormtrooper Captain',pre:4,choice:'use'},x=>x.noSupp&&x.sup===4&&x.act===2&&!x.pan],
 ['Stormtrooper Captain saltado con 4 Supresión: el Rally no basta; sufre Supresión/Pánico: <2 acciones',{id:103,up:'Stormtrooper Captain',pre:4,choice:'skip'},x=>!x.noSupp&&x.act<2&&x.sup>=2],
 ['Rebel Trooper Captain usado con 4 Supresión: 2 acciones, 4 fichas',{id:47,fac:'Rebel',up:'Rebel Trooper Captain',pre:4,choice:'use'},x=>x.noSupp&&x.sup===4&&x.act===2&&!x.pan],
 ['Beskad Duelist (Clan Wren Veterans 39) usado: Charge esta Activación y carta AGOTADA (x)',{id:39,fac:'Mercenary',up:'Beskad Duelist',choice:'use'},x=>x.kwA==='Charge'&&x.mk==='x'],
 ['Beskad Duelist saltado: sin Charge y lista',{id:39,fac:'Mercenary',up:'Beskad Duelist',choice:'skip'},x=>x.kwA===''&&!x.spent]];
for(const[nm,o,f] of C){tick('Q');const x=run(o);chk(nm+': '+JSON.stringify(x),!x.err&&f(x))}
chk('cobertura '+JSON.stringify(cnt),cnt.Q===C.length);
console.log('ORÁCULO 686 (Captain durante la Activación, Beskad Duelist): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,400)));
console.log('UNVERIFIED: Unorthodox Tactician (A-A5 Speeder Truck), Weequay Captain en Pánico, Charge de Beskad Duelist efectivo en el movimiento, Force Absorb/Mission Objective enderezar.');
