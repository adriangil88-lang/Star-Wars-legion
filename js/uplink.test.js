const D=require('../data/data.json'),E=require('./testprio.js')(require('./state.js'));
const ui=n=>D.units.findIndex(u=>u.name===n&&!u.dup_of);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FALLO',m)}};
const x=D.upgrades.find(u=>u.name==='Command and Control Uplink'&&!u.retired);
const so=D.commands.find(c=>c.name==='Standing Orders').i;
const two=D.commands.filter(c=>c.pip===2&&!E.parseOrders(c.units).named.length&&!E.cardNeed(D,c)&&c.i!==so).slice(0,2);
console.log('cartas pip2',two.map(c=>c.name));
const mk=()=>E.newGame(D,[{faction:'Empire',units:[{id:ui('Darth Vader')},{id:ui('Imperial Officer'),upgrades:[x.i]}],hand:[two[0].i,so]},{faction:'Rebel',units:[{id:ui('Luke Skywalker')}],hand:[two[1].i,so]}],5,{});
let S=mk();
for(const [p,c] of [[1,two[1].i],[0,two[0].i]]){const R=E.apply(D,S,{t:'selectCard',p,card:c});ok(!R.error,'selectCard '+(R.error||''));S=R.state}
ok(S.sub==='uplinkWait'&&S.pend&&S.pend[0]&&S.pend[0].eff==='uplink','Uplink: se ofrece tras revelar y antes de la prioridad ('+S.sub+')');
let R=E.apply(D,S,{t:'decide',p:0,choice:'use'});ok(!R.error,'Uplink decide '+(R.error||''));S=R.state;
ok(S.priority===0&&S.sub==='nominate','Uplink: la carta cuenta 1 pip menos y el jugador gana la prioridad ('+S.priority+','+S.sub+')');
let S2=mk();for(const [p,c] of [[1,two[1].i],[0,two[0].i]]){S2=E.apply(D,S2,{t:'selectCard',p,card:c}).state}
R=E.apply(D,S2,{t:'decide',p:0,choice:'skip'});ok(!R.error&&(R.state.priority===0||R.state.priority===1),'Uplink: «no» sigue con el desempate normal');
console.log(fails?'FALLO':'ok');process.exit(fails?1:0)
