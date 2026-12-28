// ORÁCULO 684: Emergency Transponder («al inicio de la Activación, si se activó con una ficha de Orden de la RESERVA, puedes GASTAR esta carta: la unidad gana 1 Aim, 1 Dodge o quita 1 Supresión»). E.apply 'activate' con S.sub='drawn' (reserva) y 'choose' (orden boca arriba), luego 'decide'.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const UP=D.upgrades.findIndex(u=>u.name==='Emergency Transponder');
function run(o){let S=E.newGame(D,[{faction:'Rebel',units:[{id:47,upgrades:o.noup?[]:[UP]}],hand:[]},{faction:'Empire',units:[{id:103}],hand:[]}],5);
 const a=S.players[0].units[0];for(const id of Object.keys(S.units))S.units[id].deployed=true;
 S.units[a].minis.forEach((m,i)=>{m.x=30;m.y=30+i*2;m.ang=0});S.units[S.players[1].units[0]].minis.forEach((m,i)=>{m.x=30;m.y=60+i*2;m.ang=0});
 S.units[a].tokens.suppression=o.pre||0;if(o.gast)S.units[a].upx={'Emergency Transponder':'x'};S.round=1;S.phase='activation';S.turn=0;S.lastPass=[false,false];
 if(o.pool){S.sub='drawn';S.drawn=D.units[47].rank}else{S.sub='choose';S.units[a].order={rank:D.units[47].rank,faceup:true}}
 let r=E.apply(D,S,{t:'activate',p:0,uid:a});if(r.error)return{err:'activate '+r.error};S=r.state;
 const offered=(S.pend&&S.pend[0]&&S.pend[0].eff==='upStart'&&S.pend[0].data.up==='Emergency Transponder')?S.pend[0].opts.slice():null;
 if(offered&&o.choice){r=E.apply(D,S,{t:'decide',p:0,choice:o.choice});if(r.error)return{err:'decide '+r.error};S=r.state}
 const u=S.units[a];return{offered,aim:u.tokens.aim||0,dod:u.tokens.dodge||0,sup:u.tokens.suppression||0,spent:!At.upReady(D,u,'Emergency Transponder')}}
const C=[
 ['Reserva, sin Supresión: opciones skip/aim/dodge (sin quitar Supresión)',{pool:1},x=>x.offered&&x.offered.join()==='skip,aim,dodge'&&!x.spent],
 ['Reserva + aim: +1 Aim y carta gastada',{pool:1,choice:'aim'},x=>x.aim===1&&x.dod===0&&x.spent],
 ['Reserva + dodge: +1 Dodge y carta gastada',{pool:1,choice:'dodge'},x=>x.dod===1&&x.aim===0&&x.spent],
 ['Reserva con 2 Supresión: ofrece quitar; quita exactamente 1',{pool:1,pre:2,choice:'unsupp'},x=>x.offered.includes('unsupp')&&x.sup===1&&x.spent],
 ['Reserva + skip: nada y NO se gasta',{pool:1,pre:1,choice:'skip'},x=>x.aim===0&&x.dod===0&&x.sup===1&&!x.spent],
 ['Orden boca arriba propia (no de la reserva): no se ofrece',{pool:0},x=>x.offered===null&&!x.spent],
 ['Carta ya gastada: no se vuelve a ofrecer',{pool:1,gast:1},x=>x.offered===null],
 ['Sin la mejora: no se ofrece',{pool:1,noup:1},x=>x.offered===null]];
for(const[nm,o,f] of C){tick('Q');const x=run(o);chk(nm+': '+JSON.stringify(x),!x.err&&f(x))}
chk('cobertura '+JSON.stringify(cnt),cnt.Q===C.length);
console.log('ORÁCULO 684 (Emergency Transponder): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,360)));
console.log('UNVERIFIED: orden Armor vs Guardian en attack.js (el FAQ solo dice que ambos ocurren en Modify Attack Dice), carta gastada se endereza en la Fase Final, unidad con Order de Imperial Orders.');
