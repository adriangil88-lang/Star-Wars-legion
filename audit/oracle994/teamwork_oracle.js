// ORÁCULO 994: Teamwork: NOMBRE (reglamento): «While a unit with Teamwork is within 2 of an allied unit that has the unit name specified, if either unit gains 1 or more Aim tokens or 1 or more Dodge tokens, the other unit gains 1 token of the same type.» → SIEMPRE 1 ficha por tipo, aunque la unidad haya ganado varias.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const clone=o=>JSON.parse(JSON.stringify(o));
const mk=(ida,idb)=>{const S=E.newGame(D,[{faction:'Rebel',units:[{id:ida,upgrades:[]},{id:idb,upgrades:[]},{id:47,upgrades:[]}],hand:[]},{faction:'Empire',units:[{id:103,upgrades:[]}],hand:[]}],3,{});S.format='standard';for(const id in S.units){S.units[id].deployed=true;S.units[id].tokens=S.units[id].tokens||{}}
 const put=(id,x,y)=>S.units[id].minis.forEach((m,i)=>{m.x=x+i*1.2;m.y=y;m.ang=0});put('u1',20,10);put('u2',23,10);put('u3',60,30);put('u4',60,2);return S};
const run=(S0,edit)=>{const S=clone(S0);edit(S);const ev=[];E.teamCheck(D,S0,S,ev);return S};
const tk=(S,id,t)=>(S.units[id].tokens[t]||0);
/* Chewbacca (33, Teamwork: Han Solo) y Han Solo (17); Han no lleva Teamwork propio pero está nombrado */
for(const [ida,idb,na,nb] of [[33,17,'Chewbacca','Han Solo'],[33,35,'Chewbacca','Han Solo']]){const S0=mk(ida,idb);
 for(const tok of ['aim','dodge']){
  let S=run(S0,q=>{q.units.u1.tokens[tok]=2});chk(na+' gana 2 '+tok+' junto a '+nb+': '+nb+' gana EXACTAMENTE 1 ('+tk(S,'u2',tok)+')',tk(S,'u2',tok)===1);
  S=run(S0,q=>{q.units.u1.tokens[tok]=1});chk(na+' gana 1 '+tok+': '+nb+' gana 1 ('+tk(S,'u2',tok)+')',tk(S,'u2',tok)===1);
  S=run(S0,q=>{q.units.u2.tokens[tok]=3});chk(nb+' gana 3 '+tok+' (nombrado por Teamwork): '+na+' gana EXACTAMENTE 1 ('+tk(S,'u1',tok)+')',tk(S,'u1',tok)===1);
  S=run(S0,q=>{q.units.u2.tokens[tok]=1});chk(nb+' gana 1 '+tok+': '+na+' gana 1 ('+tk(S,'u1',tok)+')',tk(S,'u1',tok)===1);
  S=run(S0,q=>{q.units.u1.tokens[tok]=2});chk('la tercera unidad lejana no recibe nada ('+tk(S,'u3',tok)+')',tk(S,'u3',tok)===0);
 }
 const S=run(S0,q=>{q.units.u1.tokens.aim=2;q.units.u1.tokens.dodge=2});chk('gana Aim y Dodge a la vez: 1 de cada tipo para el otro ('+tk(S,'u2','aim')+'/'+tk(S,'u2','dodge')+')',tk(S,'u2','aim')===1&&tk(S,'u2','dodge')===1);
 const F=run(S0,q=>{q.units.u2.minis.forEach(m=>{m.x=60;m.y=20})});/* sin cambio de fichas: nada */chk('sin ganancia no hay efecto ('+tk(F,'u1','aim')+')',tk(F,'u1','aim')===0&&tk(F,'u2','aim')===0);
 const Far=run(S0,q=>{q.units.u2.minis.forEach((m,i)=>{m.x=40+i;m.y=10});q.units.u1.tokens.aim=2});chk('a más de Range 2 no se comparte ('+tk(Far,'u2','aim')+')',tk(Far,'u2','aim')===0);
 const Mid=run(S0,q=>{q.units.u2.minis.forEach((m,i)=>{m.x=35+i;m.y=10});q.units.u1.tokens.aim=2});chk('a ~14″ (más de Range 2, menos de Range 3) no se comparte ('+tk(Mid,'u2','aim')+')',tk(Mid,'u2','aim')===0);
 const Near=run(S0,q=>{q.units.u2.minis.forEach((m,i)=>{m.x=20+i*1.2+0.1;m.y=10+1+11.5});q.units.u1.tokens.aim=1});chk('justo dentro de Range 2 (12″ de peana a peana) se comparte ('+tk(Near,'u2','aim')+')',tk(Near,'u2','aim')===1);
}
/* sin Teamwork con nombre: Rebel Troopers (47) junto a Chewbacca no comparte */
{const S0=mk(33,17);const S=run(S0,q=>{q.units.u3.minis.forEach((m,i)=>{m.x=26+i*1.2;m.y=10});q.units.u1.tokens.aim=2});chk('unidad sin el nombre indicado no recibe ('+tk(S,'u3','aim')+')',tk(S,'u3','aim')===0)}
console.log('ORÁCULO 994 (Teamwork: 1 ficha por tipo): '+nchk+' comprobaciones');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,10).join('\n'):'SIN VIOLACIONES');
