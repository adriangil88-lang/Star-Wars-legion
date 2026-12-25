// ORÁCULO 160: Sneaky Scouting (Wicket): 2 Observation a hasta 2 enemigos a Alcance 2 de Wicket; el aliado puede gastar 1 Observation para ganar SURGE: HIT
const path=require('path'),fs=require('fs');const J=path.join(__dirname,'../../js/');const D=JSON.parse(fs.readFileSync(J+'../data/data.json'));
const E=require(J+'testprio.js')(require(J+'state.js'));const At=require(J+'attack.js'),CC=require(J+'cardcmd.js'),CF=require(J+'cardfx.js');
let V=[],N=0,unv=0;const c=D.commands.find(x=>x.name==='Sneaky Scouting'),so=D.commands.find(x=>x.name==='Standing Orders').i;
if(!/gains 2 Observation tokens/.test(c.txt)||!/Attack Pool gains/.test(c.txt))V.push('TXT cambió');
const wk=D.units.findIndex(u=>u.name==='Wicket'&&!u.dup_of),sk=D.units.findIndex(u=>u.name==='Ewok Skirmishers'&&!u.dup_of),rt=D.units.findIndex(u=>u.name==='Rebel Troopers'&&!u.dup_of),st=D.units.findIndex(u=>u.name==='Stormtroopers'&&!u.dup_of);
// 1) reveal: candidatos a Alcance 2 de Wicket
function reveal(card,dists){const S=E.newGame(D,[{faction:'Rebel',units:[{id:wk}],hand:[card,so]},{faction:'Empire',units:dists.map(()=>({id:st})),hand:[so]}],5,{});
 const W=S.units[S.players[0].units[0]];W.deployed=true;W.minis.forEach(m=>{m.x=20;m.y=20});S.players[1].units.forEach((id,i)=>{const u=S.units[id];u.deployed=true;u.minis.forEach(m=>{m.x=20+dists[i];m.y=20})});S.players[0].played=card;
 CC.onReveal(D,S,{rnd:()=>0.5},[]);const q=(S.pend||S.fxq||[]);return {S}}
{const {S}=reveal(c.i,[4,8,11,20]);const pend=JSON.stringify(S).match(/"eff":"cmdGiveEnemy"[^}]*"cand":\[[^\]]*\]/);N++;
 const cand=pend?JSON.parse(pend[0].replace(/^"eff":"cmdGiveEnemy".*?("cand":\[[^\]]*\])$/,'{$1}')).cand:null;
 if(!cand)V.push('reveal: no hay elección de unidades enemigas');else{const exp=S.players[1].units.filter((id,i)=>[4,8,11,20][i]<=12-0.5&&[4,8,11,20][i]<=11).length;
  // bases ~1″: centro a ≤11″ está seguro a Alcance 2 (12″); a 20″ seguro fuera
  if(cand.length<2||cand.length>3)V.push('reveal: candidatos '+cand.length+' (esperados 3 con distancias 4, 8, 11; no el de 20)');if(cand.includes(S.players[1].units[3]))V.push('reveal: ofrece una unidad a 20″')}}
// 2) ataque: gasto de Observation
function atk(card,obs,pre){const S=E.newGame(D,[{faction:'Rebel',units:[{id:sk}],hand:[card,so]},{faction:'Empire',units:[{id:st}],hand:[so]}],5,{});
 const a=S.units[S.players[0].units[0]],t=S.units[S.players[1].units[0]];[a,t].forEach(u=>u.deployed=true);a.minis.forEach(m=>{m.x=20;m.y=20});t.minis.forEach(m=>{m.x=20.9;m.y=20});t.tokens.observation=obs;S.players[0].played=card;
 try{const r=At.resolve(D,S,()=>0.5,S.players[0].units[0],S.players[1].units[0],[{mini:0,weapon:0}],{noAsk:true});if(r.error)return 'ERR '+r.error;const ev=r.events||r.ev||[];return {use:ev.some(x=>x.t==='cmdfx'&&x.card==='Sneaky Scouting'),left:t.tokens.observation}}catch(e){return 'ERR '+String(e&&e.message||e).slice(0,60)}}
for(const [card,obs,wu,wl] of [[c.i,2,true,1],[c.i,0,false,0],[so,2,false,2]]){N++;let r=atk(card,obs);if(typeof r==='string'){unv++;V.push('escena no montable: '+r);continue}
 if(process.env.MUT==='s')r.use=!r.use;if(r.use!==wu)V.push('obs '+obs+(card===so?' sin carta':'')+': gasto esperado '+wu+', motor '+r.use);else if(wu&&r.left!==wl)V.push('Observation restantes esperadas '+wl+', motor '+r.left)}
console.log('ORÁCULO 160 (Sneaky Scouting): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv);
