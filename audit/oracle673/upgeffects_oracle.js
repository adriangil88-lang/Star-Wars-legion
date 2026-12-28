// ORÁCULO 673: EFECTOS de acciones de aditamento que dan Supresión, ejecutadas con E.apply ('ucard' + 'decide'): Jedi Mind Trick (+2 Supresión, acción libre, se agota), Sliced Comms (+2 Supresión; si el objetivo tiene Orden boca arriba vuelve a la reserva rival), Electro Grappling Line (+2 Inmovilización y +2 Supresión; cuesta una acción; Coraje «-» no gana Supresión pero sí Inmovilización). Esperado calculado a mano del texto. Plantilla 672.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const UP=n=>D.upgrades.findIndex(u=>u.name===n);
function run(o){let S=E.newGame(D,[{faction:o.fac,units:[{id:o.hid,upgrades:[UP(o.up)]}],hand:[]},{faction:o.efac,units:[{id:o.tid}],hand:[]}],5);
 const[h]=S.players[0].units,[t]=S.players[1].units;for(const id of Object.keys(S.units))S.units[id].deployed=true;
 S.units[h].minis.forEach((m,i)=>{m.x=30;m.y=30+i*2;m.ang=0});S.units[t].minis.forEach((m,i)=>{m.x=30+o.d;m.y=30+i*2;m.ang=Math.PI});
 S.round=1;S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid:h,actions:2,done:[]};
 if(o.fu){S.units[t].order={rank:'Corps',faceup:true}}
 const pool0=S.players[1].pool.length;
 let r=E.apply(D,S,{t:'ucard',p:0,uid:h,name:o.up});if(r.error)return{err:'ucard '+r.error};S=r.state;
 r=E.apply(D,S,{t:'decide',p:0,uids:[t]});if(r.error)return{err:'decide '+r.error};S=r.state;
 return{sup:S.units[t].tokens.suppression||0,imm:S.units[t].tokens.immobilize||0,acts:S.cur.actions,ord:S.units[t].order,pool:S.players[1].pool.length-pool0,ex:!E.ucardActions(D,S,h).some(a=>a.key==='up:'+o.up)}}
if(process.env.DBG)console.log(JSON.stringify(run({up:'Jedi Mind Trick',hid:22,fac:'Rebel',tid:103,efac:'Empire',d:9})));
const C=[
 ['Jedi Mind Trick: +2 Supresión, acción libre (acciones 2), se agota',{up:'Jedi Mind Trick',hid:22,fac:'Rebel',tid:103,efac:'Empire',d:9},x=>x.sup===2&&x.acts===2&&x.ex],
 ['Sliced Comms con Orden boca arriba: +2 Supresión, Orden fuera y +1 a la reserva rival',{up:'Sliced Comms',hid:170,fac:'Separatist',tid:103,efac:'Empire',d:9,fu:true},x=>x.sup===2&&x.ord===null&&x.pool===1&&x.acts===2],
 ['Sliced Comms sin Orden boca arriba: +2 Supresión y la reserva no cambia',{up:'Sliced Comms',hid:170,fac:'Separatist',tid:103,efac:'Empire',d:9},x=>x.sup===2&&x.pool===0],
 ['Electro Grappling Line: +2 Inmovilización +2 Supresión, cuesta 1 acción',{up:'Electro Grappling Line',hid:37,fac:'Rebel',tid:103,efac:'Empire',d:4},x=>x.imm===2&&x.sup===2&&x.acts===1],
 ['Electro Grappling Line sobre Coraje «-» (Imperial Dark Troopers): +2 Inmovilización, 0 Supresión',{up:'Electro Grappling Line',hid:37,fac:'Rebel',tid:76,efac:'Empire',d:4},x=>x.imm===2&&x.sup===0]];
for(const[nm,o,f] of C){tick('Q');const x=run(o);chk(nm+': '+JSON.stringify(x),!x.err&&f(x))}
chk('cobertura '+JSON.stringify(cnt),cnt.Q===C.length);
console.log('ORÁCULO 673 (efectos de aditamentos de Supresión): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,360)));
console.log('UNVERIFIED: Force Drain (dados), Whipcord Launcher del aditamento, objetivo con noSupp.');
