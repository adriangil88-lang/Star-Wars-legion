// ORÁCULO 159: Let the Executions Begin! (Poggle): Corps Trooper aliado gana SURGE: CRIT si el defensor está a Alcance 2 y con LOS de Poggle
const path=require('path'),fs=require('fs');const J=path.join(__dirname,'../../js/');const D=JSON.parse(fs.readFileSync(J+'../data/data.json'));
const E=require(J+'testprio.js')(require(J+'state.js'));const At=require(J+'attack.js');
let V=[],N=0,unv=0;const c=D.commands.find(x=>x.name==='Let the Executions Begin!'),so=D.commands.find(x=>x.name==='Standing Orders').i;
if(!/the attacking unit gains SURGE: CRIT during that attack/.test(c.txt))V.push('TXT cambió');
const pg=D.units.findIndex(u=>u.name==='Poggle the Lesser'&&!u.dup_of),b1=D.units.findIndex(u=>u.name==='B1 Battle Droids'&&!u.dup_of),sp=D.units.findIndex(u=>u.name==='Wookiee Warriors'&&!u.dup_of);
function run(card,rng,att){const S=E.newGame(D,[{faction:'Separatist',units:[{id:pg},{id:att}],hand:[card,so]},{faction:'Rebel',units:[{id:D.units.findIndex(u=>u.name==='Rebel Troopers'&&!u.dup_of)}],hand:[so]}],5,{});
 const [p,a]=S.players[0].units.map(i=>S.units[i]),t=S.units[S.players[1].units[0]];[p,a,t].forEach(u=>u.deployed=true);S.players[0].played=card;
 p.minis.forEach(m=>{m.x=20;m.y=20});a.minis.forEach(m=>{m.x=20;m.y=24});t.minis.forEach(m=>{m.x=20;m.y=24+rng});
 try{const r=At.resolve(D,S,()=>0.5,S.players[0].units[1],S.players[1].units[0],[{mini:0,weapon:1}],{noAsk:true});if(r.error)return 'ERR '+r.error;const ev=r.events||r.ev||[];return ev.some(x=>x.t==='cmdfx'&&x.card==='Let the Executions Begin!')}catch(e){return 'ERR '+String(e&&e.message||e).slice(0,60)}}
for(const [rng,att,want] of [[3,b1,true],[6,b1,true],[14,b1,false],[3,sp,false]]){N++;let g=run(c.i,rng,att);if(String(g).startsWith('ERR')){unv++;V.push('escena no montable: '+g);continue}
 if(process.env.MUT==='x')g=!g;if(g!==want)V.push('defensor a '+rng+'″, atacante '+D.units[att].name+': esperado '+want+', motor '+g);
 if(run(so,rng,att)===true)V.push('SURGE: CRIT sin la carta')}
console.log('ORÁCULO 159 (Let the Executions Begin!): '+N+' escenas');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv);
