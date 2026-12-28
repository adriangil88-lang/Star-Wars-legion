// ORÁCULO 685: Emergency Transponder («al inicio de la Activación, si se activó con una ficha de Orden de la RESERVA, puedes GASTAR esta carta: la unidad gana 1 Aim, 1 Dodge o quita 1 Supresión»). E.apply 'activate' con S.sub='drawn' (reserva) y 'choose' (orden boca arriba), luego 'decide'.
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
 const u=S.units[a];return{offered,sup:u.tokens.suppression||0,noSupp:!!(S.cur&&S.cur.noSupp),curSup:!!(S.cur&&S.cur.suppressed),kwR:(u.kwRound||[]).join(),kwA:(u.kwAct||[]).join(),spR:u.speedRound||0,burst:!!u.burst,upx:JSON.stringify(u.upx||{}),spent:!!(u.upx&&u.upx[o.up]),mk:u.upx&&u.upx[o.up]||''}}
if(process.env.DBG){for(const o of [{id:103,up:'Stormtrooper Captain',pre:2,choice:'use'},{id:103,up:'Stormtrooper Captain',pre:2,choice:'skip'}])console.log(JSON.stringify(run(o)))}
const C=[
 ['Stormtrooper Captain con 2 Supresión: se ofrece usar/saltar',{id:103,up:'Stormtrooper Captain',pre:2},x=>x.offered&&x.offered.join()==='use,skip'],
 ['Stormtrooper Captain sin Supresión: no se ofrece',{id:103,up:'Stormtrooper Captain',pre:0},x=>x.offered===null],
 ['Stormtrooper Captain usado: noSupp y mantiene sus 2 Supresión (no la quita); carta agotada',{id:103,up:'Stormtrooper Captain',pre:2,choice:'use'},x=>x.noSupp&&x.sup===2&&x.mk==='x'&&x.spent],
 ['Stormtrooper Captain saltado: sin noSupp y carta lista',{id:103,up:'Stormtrooper Captain',pre:2,choice:'skip'},x=>!x.noSupp&&!x.spent],
 ['Weequay Captain (Weequay Pirates 6) usado: noSupp, 2 Supresión mantenidas',{id:6,up:'Weequay Captain',pre:2,choice:'use',fac:'Mercenary'},x=>x.noSupp&&x.sup===2&&x.mk==='x'&&x.spent],
 ['Rebel Trooper Captain (Rebel Troopers 47) usado: noSupp, mantiene',{id:47,fac:'Rebel',up:'Rebel Trooper Captain',pre:2,choice:'use'},x=>x.noSupp&&x.sup===2&&x.mk==='x'&&x.spent],
 ['Force Agility usado: Disengage esta Ronda y carta GASTADA (expend)',{id:103,up:'Force Agility',choice:'use'},x=>/Disengage/.test(x.kwR)&&x.mk==='X'&&x.spent],
 ['Force Agility saltado: sin Disengage y lista',{id:103,up:'Force Agility',choice:'skip'},x=>!/Disengage/.test(x.kwR)&&!x.spent],
 ['Burst Of Speed usado: velocidad 3 esta Ronda y gastada',{id:103,up:'Burst Of Speed',choice:'use'},x=>x.spR===3&&x.burst&&x.mk==='X'&&x.spent],
 ['Burst Of Speed saltado: sin cambio',{id:103,up:'Burst Of Speed',choice:'skip'},x=>x.spR===0&&!x.burst&&!x.spent]];
for(const[nm,o,f] of C){tick('Q');const x=run(o);chk(nm+': '+JSON.stringify(x),!x.err&&f(x))}
chk('cobertura '+JSON.stringify(cnt),cnt.Q===C.length);
console.log('ORÁCULO 685 (mejoras de inicio de Activación): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,400)));
console.log('UNVERIFIED: Beskad Duelist (Clan Wren), Unorthodox Tactician, Inmovilización de Burst Of Speed en Fase Final, enderezado de cartas agotadas/gastadas, Weequay Captain con Coraje.');
