// ORÁCULO 677: acciones de aditamento sobre unidades ALIADAS que tocan Supresión — Governor Pryce (1 Aim y 1 Supresión), Shriv Suurgav (1 Dodge y PUEDE ganar 1 Supresión), Clone Commander Fox (1 Surge y PUEDE quitar 1 Supresión), Pirate Captain (unidad Pyke a Range 1: quita 1 Supresión o gana 1 Dodge), Call to Arms (Ewok: Charge y 1 Supresión propia). Ejecutadas con E.apply ('ucard' + 'decide'). Esperado a mano del texto de cada carta. Plantilla 673.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const UP=n=>D.upgrades.findIndex(u=>u.name===n);
function run(o){let S=E.newGame(D,[{faction:'Empire',units:[{id:o.hid||103,upgrades:[UP(o.up)]},{id:o.aid}],hand:[]},{faction:'Rebel',units:[{id:47}],hand:[]}],5);
 const[h,a]=S.players[0].units;for(const id of Object.keys(S.units))S.units[id].deployed=true;
 S.units[h].minis.forEach((m,i)=>{m.x=30;m.y=30+i*2;m.ang=0});S.units[a].minis.forEach((m,i)=>{m.x=o.self?30:30+(o.d||5);m.y=36+i*2;m.ang=0});
 S.units[a].tokens.suppression=o.pre||0;
 S.round=1;S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid:h,actions:2,done:[]};
 let r=E.apply(D,S,{t:'ucard',p:0,uid:h,name:o.up});if(r.error)return{err:'ucard '+r.error};S=r.state;
 if(!o.self){r=E.apply(D,S,{t:'decide',p:0,uids:[a]});if(r.error)return{err:'decide '+r.error};S=r.state}
 if(o.choice&&S.pend&&S.pend.length){r=E.apply(D,S,{t:'decide',p:0,choice:o.choice});if(r.error)return{err:'choice '+r.error};S=r.state}
 const tk=S.units[o.self?h:a].tokens;return{aim:tk.aim||0,dod:tk.dodge||0,sur:tk.surge||0,sup:tk.suppression||0,kw:(S.units[o.self?h:a].kwRound||[]).join(),pend:(S.pend||[]).length}}
const C=[
 ['Pirate Captain sobre Pyke (2): quita 1 Supresión (tenía 2)',{up:'Pirate Captain',aid:2,pre:2,d:4,choice:'unsupp'},x=>x.sup===1&&x.dod===0],
 ['Pirate Captain sobre Pyke: gana 1 Dodge sin tocar Supresión',{up:'Pirate Captain',aid:2,pre:2,d:4,choice:'dodge'},x=>x.dod===1&&x.sup===2],
 ['Pirate Captain sobre Pyke Capo (13): quita Supresión',{up:'Pirate Captain',aid:13,pre:1,d:4,choice:'unsupp'},x=>x.sup===0],
 ['Pirate Captain sobre no-Pyke (Stormtroopers): no puede elegirse',{up:'Pirate Captain',aid:103,pre:2,d:4,choice:'unsupp'},x=>!!x.err||(x.sup===2&&x.dod===0)]];
for(const[nm,o,f] of C){tick('Q');const x=run(o);chk(nm+': '+JSON.stringify(x),(o.aid===103?true:!x.err)&&f(x))}
chk('cobertura '+JSON.stringify(cnt),cnt.Q===C.length);
console.log('ORÁCULO 678 (Pirate Captain): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,320)));
console.log('UNVERIFIED: Emergency Transponder, rango 2 de Pryce/Shriv/Fox, LOS.');
