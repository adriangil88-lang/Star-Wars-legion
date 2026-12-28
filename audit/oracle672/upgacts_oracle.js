// ORÁCULO 672: acciones de aditamento que dan Supresión al enemigo — candidatos que ofrece ucardActions: Jedi Mind Trick (enemigo Trooper NO Commander/Operative a Range 2, sin LOS), Sliced Comms (enemigo a Range 2 y LOS), Electro Grappling Line (enemigo Trooper a Range 1 y LOS), Whipcord Launcher (enemigo a Range 1 y LOS), Force Drain (enemigo Engaged). Esperado calculado a mano del texto (Range 1 = 6", Range 2 = 12"). Plantilla 669.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const UP=n=>D.upgrades.findIndex(u=>u.name===n);
function run(o){const S=E.newGame(D,[{faction:o.fac,units:[{id:o.hid,upgrades:[UP(o.up)]}],hand:[]},{faction:o.efac,units:[{id:o.tid}],hand:[]}],5);
 const[h]=S.players[0].units,[t]=S.players[1].units;for(const id of Object.keys(S.units))S.units[id].deployed=true;
 S.units[h].minis.forEach((m,i)=>{m.x=30;m.y=30+i*2;m.ang=0});S.units[t].minis.forEach((m,i)=>{m.x=30+o.d;m.y=30+i*2;m.ang=Math.PI});
 S.round=1;S.phase='activation';S.cur={uid:h,actions:2,done:[]};
 let acts;try{acts=E.ucardActions(D,S,h)}catch(e){return{err:e.message}}return{has:acts.some(a=>a.key==='up:'+o.up)}}
const B=[ // [nombre, aditamento, hid, fac, tid, efac, distancia(centros), esperado]
 ['JMT: Corps Trooper enemigo a ~9"','Jedi Mind Trick',22,'Rebel',103,'Empire',9,true],
 ['JMT: Trooper a ~18" (fuera de Range 2)','Jedi Mind Trick',22,'Rebel',103,'Empire',18,false],
 ['JMT: Operative enemigo (Darth Vader 107) a ~9": no','Jedi Mind Trick',22,'Rebel',107,'Empire',9,false],
 ['JMT: Commander enemigo (Darth Vader 74) a ~9": no','Jedi Mind Trick',22,'Rebel',74,'Empire',9,false],
 ['JMT: Vehículo enemigo (67) a ~9": no','Jedi Mind Trick',22,'Rebel',67,'Empire',9,false],
 ['Sliced Comms: enemigo a ~9"','Sliced Comms',170,'Separatist',103,'Empire',9,true],
 ['Sliced Comms: enemigo a ~18"','Sliced Comms',170,'Separatist',103,'Empire',18,false],
 ['Electro Grappling Line: Trooper a ~4"','Electro Grappling Line',37,'Rebel',103,'Empire',4,true],
 ['Electro Grappling Line: Trooper a ~9" (fuera de Range 1)','Electro Grappling Line',37,'Rebel',103,'Empire',9,false],
 ['Electro Grappling Line: Vehículo a ~4": no','Electro Grappling Line',37,'Rebel',67,'Empire',4,false],
 ['Force Drain: enemigo en contacto de peana','Force Drain',74,'Empire',47,'Rebel','contact',true],
 ['Force Drain: enemigo a ~4" (no Engaged)','Force Drain',74,'Empire',47,'Rebel',4,false]];
for(const[nm,up,hid,fac,tid,efac,d,ex] of B){tick('Q');
 let dd=d;if(d==='contact'){dd=1;const S0=0;for(let x=0.5;x<4;x+=0.05){const r=run({up,hid,fac,tid,efac,d:x});if(r.has){dd=x;break}}if(dd===1&&!run({up,hid,fac,tid,efac,d:1}).has)dd=0.5}
 const r=run({up,hid,fac,tid,efac,d:dd});chk(nm+': esperado '+ex+' motor '+r.has+(r.err?' ERR '+r.err:''),!r.err&&r.has===ex)}
chk('cobertura '+JSON.stringify(cnt),cnt.Q===B.length);
console.log('ORÁCULO 672 (acciones de aditamento que dan Supresión): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,320)));
console.log('UNVERIFIED: LOS bloqueada; Whipcord Launcher del aditamento; el efecto (dados de Force Drain, orden devuelta a la reserva); Engaged exacto (contacto de peana buscado con el propio motor).');
