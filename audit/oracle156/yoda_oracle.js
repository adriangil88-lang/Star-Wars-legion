// ORÁCULO 157: Luminous Beings Are We (parte automatizable): Yoda +2 Aim/Dodge/Surge, no ataca esta Ronda
const path=require('path'),fs=require('fs');const J=path.join(__dirname,'../../js/');const D=JSON.parse(fs.readFileSync(J+'../data/data.json'));
const E=require(J+'testprio.js')(require(J+'state.js'));const At=require(J+'attack.js'),CC=require(J+'cardcmd.js');
let V=[],N=0;const c=D.commands.find(x=>x.name==='Luminous Beings Are We'),so=D.commands.find(x=>x.name==='Standing Orders').i;
if(!/Yoda gains 2 Aim tokens, 2 Dodge tokens, and 2 Surge tokens\. Yoda cannot make attacks this Round/.test(c.txt))V.push('TXT cambió');
const yo=D.units.findIndex(u=>u.name==='Yoda'&&!u.dup_of);
function run(card){const S=E.newGame(D,[{faction:'Republic',units:[{id:yo}],hand:[card,so]},{faction:'Separatist',units:[{id:D.units.findIndex(u=>/Battle Droids/.test(u.name)&&!u.dup_of)}],hand:[so]}],5,{});
 const Y=S.units[S.players[0].units[0]],B=S.units[S.players[1].units[0]];Y.deployed=B.deployed=true;Y.minis.forEach(m=>{m.x=20;m.y=20});B.minis.forEach(m=>{m.x=20.9;m.y=20});S.players[0].played=card;
 const t0={...Y.tokens};CC.onReveal(D,S,{rnd:()=>0.5},[]);const bl=CC.atkBlocked?CC.atkBlocked(D,S,S.players[0].units[0],S.players[1].units[0]):null;return {Y,t0,bl,S}}
let a=run(c.i),b=run(so);N+=2;
for(const k of ['aim','dodge','surge']){let g=(a.Y.tokens[k]||0)-(a.t0[k]||0);if(process.env.MUT==='y')g=1;if(g!==2)V.push(k+': esperado +2, motor +'+g);if((b.Y.tokens[k]||0)-(b.t0[k]||0)!==0)V.push(k+' sin carta')}
if(!a.bl)V.push('Yoda puede atacar con la carta revelada');if(b.bl)V.push('Yoda bloqueado sin la carta');
console.log('ORÁCULO 157 (Luminous Beings Are We): '+N+' escenas');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');
console.log('UNVERIFIED: 2 (gasto de fichas de Yoda por aliados a Alcance 3; retorno de Size Matters Not en la Fase Final)');
