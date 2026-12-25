// ORÁCULO 162: Whipcord Launcher (CARTA DE MANDO de Boba Fett, distinta del aditamento homónimo): free card action: enemigo Trooper a Alcance 1 y LOS gana 2 Inmovilización y 2 Supresión
const path=require('path'),fs=require('fs');const J=path.join(__dirname,'../../js/');const D=JSON.parse(fs.readFileSync(J+'../data/data.json'));
const E=require(J+'testprio.js')(require(J+'state.js'));const CF=require(J+'cardfx.js');
let V=[],N=0;const c=D.commands.find(x=>x.name==='Whipcord Launcher'),so=D.commands.find(x=>x.name==='Standing Orders').i;
if(!/The chosen unit gains 2 Immobilize tokens and 2 Suppression tokens/.test(c.txt)||!/Choose an enemy Trooper unit within Range 1 and in LOS/.test(c.txt))V.push('TXT cambió');
const bf=D.units.findIndex(u=>u.name==='Boba Fett'&&!u.dup_of),st=D.units.findIndex(u=>u.name==='Stormtroopers'&&!u.dup_of),at=D.units.findIndex(u=>/^AT-ST$/.test(u.name)&&!u.dup_of);
function run(card,dx,tgt,doIt){const S=E.newGame(D,[{faction:'Mercenary',units:[{id:bf}],hand:[card,so]},{faction:'Empire',units:[{id:tgt}],hand:[so]}],5,{format:'standard'});
 const b=S.units[S.players[0].units[0]],t=S.units[S.players[1].units[0]],tid=S.players[1].units[0];[b,t].forEach(u=>u.deployed=true);b.minis.forEach(m=>{m.x=20;m.y=20});t.minis.forEach((m,k)=>{m.x=20+dx;m.y=20+k*1.2});
 S.players[0].played=card;S.turn=0;S.cur={uid:S.players[0].units[0],actions:2,done:[]};
 const offered=E.ucardActions(D,S,S.players[0].units[0]).some(o=>/Whipcord Launcher/.test(o.name)&&o.key==='ucard:WCL');
 if(!doIt||!offered)return {offered};
 const ev=[];const pd={p:0,data:{card:'Whipcord Launcher'}};CF.effects.wclTgt(D,S,{rnd:()=>0.5},pd,{uids:[tid]},ev);return {offered,imm:t.tokens.immobilize||0,sup:t.tokens.suppression||0}}
for(const [card,dx,tgt,wo,wi,ws] of [[c.i,4,st,true,2,2],[c.i,9,st,false],[c.i,4,at,false],[so,4,st,false]]){N++;let r=run(card,dx,tgt,true);let off=r.offered;if(process.env.MUT==='w')off=!off;
 if(off!==wo)V.push('dx '+dx+' tgt '+D.units[tgt].name+(card===so?' sin carta':'')+': acción ofrecida '+off+', esperado '+wo);
 if(wo&&(r.imm!==wi||r.sup!==ws))V.push('fichas: inmovilización '+r.imm+' supresión '+r.sup+' (esperado 2/2)')}
// primera cláusula: Boba Enganchado puede mover si la unidad con la que está Enganchado tiene Inmovilización
{const A=require(J+'attack.js');const mv=(card,imm,dx)=>{const S=E.newGame(D,[{faction:'Mercenary',units:[{id:bf}],hand:[card,so]},{faction:'Empire',units:[{id:st}],hand:[so]}],5,{format:'standard'});
 const b=S.units[S.players[0].units[0]],t=S.units[S.players[1].units[0]];[b,t].forEach(u=>u.deployed=true);b.minis.forEach(m=>{m.x=20;m.y=20});t.minis.forEach((m,k)=>{m.x=20+dx;m.y=20+k*1.2});S.players[0].played=card;t.tokens.immobilize=imm;
 return {eng:A.isEngaged(D,S,b),free:A.gauntMove(D,S,b)}};
 for(const [card,imm,want] of [[c.i,1,true],[c.i,0,false],[so,1,false]]){N++;const r=mv(card,imm,0.9);let g=r.eng&&r.free;if(process.env.MUT==='w2')g=!g;if(!r.eng)V.push('escena: no Enganchado');else if(g!==want)V.push('Enganchado, inmov '+imm+(card===so?' sin carta':'')+': puede mover '+g+', esperado '+want)}}
console.log('ORÁCULO 162 (Whipcord Launcher, carta de mando): '+N+' escenas');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: 0');
