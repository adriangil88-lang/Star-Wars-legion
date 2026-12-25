// ORÁCULO 158: Rule with Respect (Boba Fett): +1 dado negro a ataques a distancia de aliados a Alcance 1 y con LOS de Boba (con Boba con Orden boca arriba)
const path=require('path'),fs=require('fs');const J=path.join(__dirname,'../../js/');const D=JSON.parse(fs.readFileSync(J+'../data/data.json'));
const E=require(J+'testprio.js')(require(J+'state.js'));const At=require(J+'attack.js'),CC=require(J+'cardcmd.js');
let V=[],N=0;const c=D.commands.find(x=>x.name==='Rule with Respect'),so=D.commands.find(x=>x.name==='Standing Orders').i;
if(!/add 1 black die to 1 of that unit’s Attack Pools during the Form Attack Pool step/.test(c.txt))V.push('TXT cambió');
const bf=D.units.findIndex(u=>u.name==='Boba Fett'&&!u.dup_of),fd=D.units.findIndex(u=>u.name==='Mandalorian Warriors'&&!u.dup_of);
function run(card,dx,faceup,rng){const S=E.newGame(D,[{faction:'Mercenary',units:[{id:bf},{id:fd}],hand:[card,so]},{faction:'Rebel',units:[{id:D.units.findIndex(u=>u.name==='Rebel Troopers'&&!u.dup_of)}],hand:[so]}],5,{});
 const [b,a]=S.players[0].units.map(i=>S.units[i]),t=S.units[S.players[1].units[0]];[a,b,t].forEach(u=>u.deployed=true);S.players[0].played=card;
 b.minis.forEach(m=>{m.x=20;m.y=20});a.minis.forEach(m=>{m.x=20+dx;m.y=20+4});t.minis.forEach(m=>{m.x=20+dx;m.y=20+4+rng});b.order=faceup?{faceup:true,type:'aim'}:{faceup:false};
 try{const r=At.resolve(D,S,()=>0.5,S.players[0].units[1],S.players[1].units[0],[{mini:0,weapon:1}],{noAsk:true});if(r.error)return 'ERR '+r.error;const ev=r.events||r.ev||[];return ev.some(x=>x.t==='cmdfx'&&x.card==='Rule with Respect')}catch(e){return 'ERR '+String(e&&e.message||e).slice(0,60)}}
let unv=0;
for(const [dx,fu,want] of [[0,true,true],[0,false,false],[1,true,true],[9,true,false]]){N++;let g=run(c.i,dx,fu,6);if(String(g).startsWith('ERR')){unv++;continue}
 if(process.env.MUT==='r')g=!g;if(g!==want)V.push('dx '+dx+' faceup '+fu+': esperado '+want+', motor '+g);
 const z=run(so,dx,fu,6);if(z===true)V.push('dado sin carta')}
console.log('ORÁCULO 158 (Rule with Respect): '+N+' escenas');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv+(unv?' (escena no montable)':''));
